#!/usr/bin/env python3
"""
Hollow Crown — Encounter Simulation Extension.

This script extends the 1v1 duel engine from `simulate.py` to evaluate squad-level 
combat (N vs M) against the reference encounters defined in `encounters.md`:
  - Encounter A: The Sunken Gate (Early game)
  - Encounter B: The Hollow Throne (Mid game - Armor & Magic)
  - Encounter C: The Carrion Run (Mid game - High Speed)

It tests both balanced 20-point squads and degenerate (cheap-unit spam) squads 
to verify that the Iteration 2 deployment economy prevents trivial degenerate wins.
"""

import argparse
import csv
import copy
import random
from dataclasses import dataclass, field
from typing import List, Dict

@dataclass
class Unit:
    id: str
    name: str
    cls: str
    attack_type: str  # "physical" or "magic"
    hp: int
    max_hp: int
    atk: int
    mag: int
    def_: int
    res: int
    spd: int
    skl: int
    lck: int
    cost: int

    @classmethod
    def from_dict(cls, d: dict):
        hp_val = int(d["hp"])
        return cls(
            id=d["id"],
            name=d["name"],
            cls=d.get("class", d.get("cls", "Unknown")),
            attack_type=d["attack_type"],
            hp=hp_val,
            max_hp=hp_val,
            atk=int(d["atk"]),
            mag=int(d["mag"]),
            def_=int(d.get("def", d.get("def_", 0))),
            res=int(d["res"]),
            spd=int(d["spd"]),
            skl=int(d["skl"]),
            lck=int(d["lck"]),
            cost=int(d.get("cost", 0))
        )

def load_units_dict(path: str) -> Dict[str, Unit]:
    units = {}
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            u = Unit.from_dict(row)
            units[u.id] = u
    return units

def clamp(x, lo, hi):
    return max(lo, min(hi, x))

def power(u: Unit) -> int:
    return u.mag if u.attack_type == "magic" else u.atk

def defense_vs(attacker: Unit, target: Unit) -> int:
    return target.res if attacker.attack_type == "magic" else target.def_

def hit_chance(attacker: Unit, target: Unit) -> int:
    return clamp(75 + attacker.skl * 2 - (target.spd * 2 + target.lck), 30, 100)

def crit_chance(attacker: Unit, target: Unit) -> int:
    return clamp(attacker.skl // 2 + attacker.lck - target.lck // 2, 0, 50)

def doubles(attacker: Unit, target: Unit) -> bool:
    return (attacker.spd - target.spd) >= 5

def strike(attacker: Unit, target: Unit, rng: random.Random) -> int:
    """Resolve a single strike on target. Updates target.hp directly and returns damage dealt."""
    if rng.uniform(0, 100) > hit_chance(attacker, target):
        return 0  # Miss
    dmg = max(1, power(attacker) - defense_vs(attacker, target))
    if rng.uniform(0, 100) <= crit_chance(attacker, target):
        dmg *= 3
    target.hp = max(0, target.hp - dmg)
    return dmg

def attack_turn(attacker: Unit, target: Unit, rng: random.Random):
    n = 2 if doubles(attacker, target) else 1
    for _ in range(n):
        if target.hp <= 0:
            break
        strike(attacker, target, rng)

def get_enemies():
    return {
        "Encounter A": [
            Unit.from_dict({"id": "wretch_1", "name": "Gate Wretch 1", "cls": "Brigand", "attack_type": "physical", "hp": 22, "atk": 11, "mag": 0, "def": 5, "res": 2, "spd": 7, "skl": 6, "lck": 3, "cost": 0}),
            Unit.from_dict({"id": "wretch_2", "name": "Gate Wretch 2", "cls": "Brigand", "attack_type": "physical", "hp": 22, "atk": 11, "mag": 0, "def": 5, "res": 2, "spd": 7, "skl": 6, "lck": 3, "cost": 0}),
            Unit.from_dict({"id": "wretch_3", "name": "Gate Wretch 3", "cls": "Brigand", "attack_type": "physical", "hp": 22, "atk": 11, "mag": 0, "def": 5, "res": 2, "spd": 7, "skl": 6, "lck": 3, "cost": 0}),
            Unit.from_dict({"id": "acolyte_1", "name": "Bog Acolyte", "cls": "Acolyte", "attack_type": "magic", "hp": 18, "atk": 0, "mag": 12, "def": 3, "res": 7, "spd": 8, "skl": 8, "lck": 5, "cost": 0}),
        ],
        "Encounter B": [
            Unit.from_dict({"id": "guard_1", "name": "Throne Guard 1", "cls": "Knight", "attack_type": "physical", "hp": 30, "atk": 15, "mag": 0, "def": 12, "res": 5, "spd": 6, "skl": 8, "lck": 4, "cost": 0}),
            Unit.from_dict({"id": "guard_2", "name": "Throne Guard 2", "cls": "Knight", "attack_type": "physical", "hp": 30, "atk": 15, "mag": 0, "def": 12, "res": 5, "spd": 6, "skl": 8, "lck": 4, "cost": 0}),
            Unit.from_dict({"id": "magus_1", "name": "Crown Magus", "cls": "Battlemage", "attack_type": "magic", "hp": 22, "atk": 0, "mag": 17, "def": 4, "res": 9, "spd": 7, "skl": 10, "lck": 6, "cost": 0}),
        ],
        "Encounter C": [
            Unit.from_dict({"id": "runner_1", "name": "Shrike Runner 1", "cls": "Skirmisher", "attack_type": "physical", "hp": 16, "atk": 18, "mag": 0, "def": 4, "res": 4, "spd": 15, "skl": 10, "lck": 6, "cost": 0}),
            Unit.from_dict({"id": "runner_2", "name": "Shrike Runner 2", "cls": "Skirmisher", "attack_type": "physical", "hp": 16, "atk": 18, "mag": 0, "def": 4, "res": 4, "spd": 15, "skl": 10, "lck": 6, "cost": 0}),
            Unit.from_dict({"id": "runner_3", "name": "Shrike Runner 3", "cls": "Skirmisher", "attack_type": "physical", "hp": 16, "atk": 18, "mag": 0, "def": 4, "res": 4, "spd": 15, "skl": 10, "lck": 6, "cost": 0}),
        ]
    }

def simulate_squad_encounter(player_units: List[Unit], enemy_units: List[Unit], rng: random.Random, max_rounds=100) -> bool:
    """
    Simulates squad-level combat N vs M.
    Turn order is determined dynamically by speed each round.
    Active units target the lowest-HP living enemy.
    Returns True if player squad wins, False if player squad is wiped out.
    """
    p_squad = copy.deepcopy(player_units)
    e_squad = copy.deepcopy(enemy_units)

    for r in range(max_rounds):
        # Gather living units
        p_alive = [u for u in p_squad if u.hp > 0]
        e_alive = [u for u in e_squad if u.hp > 0]

        if not p_alive:
            return False
        if not e_alive:
            return True

        # Combine all living combatants and sort by Speed (descending)
        # Random tie-breaker for identical spd
        all_combatants = [(u, 'p') for u in p_alive] + [(u, 'e') for u in e_alive]
        rng.shuffle(all_combatants)
        all_combatants.sort(key=lambda x: x[0].spd, reverse=True)

        for actor, side in all_combatants:
            if actor.hp <= 0:
                continue  # Defeated earlier in this round

            targets = [u for u in (e_squad if side == 'p' else p_squad) if u.hp > 0]
            if not targets:
                break

            # Target selection: prioritize lowest remaining HP
            targets.sort(key=lambda u: u.hp)
            target = targets[0]

            attack_turn(actor, target, rng)

    # If max rounds reached, player wins if they have higher total HP percentage
    p_hp_ratio = sum(u.hp for u in p_squad) / max(1, sum(u.max_hp for u in p_squad))
    e_hp_ratio = sum(u.hp for u in e_squad) / max(1, sum(u.max_hp for u in e_squad))
    return p_hp_ratio >= e_hp_ratio

def run_encounter_benchmark(units_path: str, trials: int = 10000, seed: int = 7):
    units_map = load_units_dict(units_path)
    encounters = get_enemies()
    rng = random.Random(seed)

    # Define Squad Formations (Cost budget = 20)
    squads = {
        "Balanced Squad A (Halden, Brennan, Sable)": ["halden", "brennan", "sable"],  # 8+6+6 = 20 pts
        "Balanced Squad B (Rookwood, Pyraxis, Brennan)": ["rookwood", "pyraxis", "brennan"], # 7+7+6 = 20 pts
        "Degenerate Spam 1 (Wisp x 4)": ["wisp", "wisp", "wisp", "wisp"], # 5*4 = 20 pts
        "Degenerate Spam 2 (Brennan x 3)": ["brennan", "brennan", "brennan"], # 6*3 = 18 pts
    }

    print(f"\n================================================================================")
    print(f" Hollow Crown — Encounter Simulation Benchmark (trials={trials}, seed={seed})")
    print(f" Roster file: {units_path}")
    print(f"================================================================================")

    for enc_name, enemy_list in encounters.items():
        print(f"\n--- {enc_name} ---")
        print(f"{'SQUAD COMPOSITION':<48}{'BUDGET':>8}{'WIN %':>10}{'STATUS':>18}")
        print("-" * 86)

        for sq_name, u_ids in squads.items():
            player_squad = []
            total_cost = 0
            for uid in u_ids:
                u_base = units_map[uid]
                u_clone = copy.deepcopy(u_base)
                # Assign unique ID to avoid collision
                u_clone.id = f"{u_clone.id}_{len(player_squad)}"
                player_squad.append(u_clone)
                total_cost += u_clone.cost

            wins = 0
            for _ in range(trials):
                if simulate_squad_encounter(player_squad, enemy_list, rng):
                    wins += 1

            win_rate = (wins / trials) * 100
            
            # Status classification
            if "Degenerate" in sq_name:
                status = "FAILED (Countered)" if win_rate < 40.0 else "VIABLE (Warning)"
            else:
                status = "VIABLE (Primary)" if win_rate >= 50.0 else "UNDERPERFORMING"

            print(f"{sq_name:<48}{total_cost:>6} pts{win_rate:>9.1f}%{status:>20}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run Hollow Crown encounter simulations.")
    parser.add_argument("--units", default="output/units.balanced.csv", help="Path to units CSV file")
    parser.add_argument("--trials", type=int, default=10000, help="Number of trials per squad/encounter pairing")
    parser.add_argument("--seed", type=int, default=7, help="Random seed")
    args = parser.parse_args()

    run_encounter_benchmark(args.units, args.trials, args.seed)

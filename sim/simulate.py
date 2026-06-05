#!/usr/bin/env python3
"""
Hollow Crown — reference combat simulator (extended by Gonzalo Barrera).

Extensions:
1. Full matchup matrix showing win% of each unit against every other unit.
2. Cost-ratio table showing cost_attacker/cost_defender vs actual win%.
   Hypothesis: higher cost ratio should correlate with higher win probability.

Original usage:
    python3 sim/simulate.py
    python3 sim/simulate.py --units data/units.csv --trials 2000 --seed 7
"""
import argparse
import csv
import random
from dataclasses import dataclass


@dataclass
class Unit:
    id: str
    name: str
    cls: str
    attack_type: str
    hp: int
    atk: int
    mag: int
    def_: int
    res: int
    spd: int
    skl: int
    lck: int
    cost: int


def load_units(path):
    units = []
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            units.append(Unit(
                id=row["id"], name=row["name"], cls=row["class"],
                attack_type=row["attack_type"],
                hp=int(row["hp"]), atk=int(row["atk"]), mag=int(row["mag"]),
                def_=int(row["def"]), res=int(row["res"]), spd=int(row["spd"]),
                skl=int(row["skl"]), lck=int(row["lck"]), cost=int(row["cost"]),
            ))
    return units


def clamp(x, lo, hi):
    return max(lo, min(hi, x))


def power(u):
    return u.mag if u.attack_type == "magic" else u.atk


def defense_vs(attacker, target):
    return target.res if attacker.attack_type == "magic" else target.def_


def hit_chance(attacker, target):
    return clamp(75 + attacker.skl * 2 - (target.spd * 2 + target.lck), 30, 100)


def crit_chance(attacker, target):
    return clamp(attacker.skl // 2 + attacker.lck - target.lck // 2, 0, 50)


def doubles(attacker, target):
    return (attacker.spd - target.spd) >= 5


def strike(attacker, target, hp, rng):
    if rng.uniform(0, 100) > hit_chance(attacker, target):
        return hp
    dmg = max(1, power(attacker) - defense_vs(attacker, target))
    if rng.uniform(0, 100) <= crit_chance(attacker, target):
        dmg *= 3
    return hp - dmg


def attack_turn(attacker, target, target_hp, rng):
    n = 2 if doubles(attacker, target) else 1
    for _ in range(n):
        if target_hp <= 0:
            break
        target_hp = strike(attacker, target, target_hp, rng)
    return target_hp


def duel(a, b, rng, max_rounds=100):
    hp_a, hp_b = a.hp, b.hp
    for r in range(1, max_rounds + 1):
        hp_b = attack_turn(a, b, hp_b, rng)
        if hp_b <= 0:
            return a.id, r
        hp_a = attack_turn(b, a, hp_a, rng)
        if hp_a <= 0:
            return b.id, r
    return (a.id if hp_a / a.hp >= hp_b / b.hp else b.id), max_rounds


def run(units, trials, seed):
    rng = random.Random(seed)
    wins = {u.id: 0 for u in units}
    fights = {u.id: 0 for u in units}
    rounds_sum = 0
    rounds_n = 0
    matchup_wins = {u.id: {v.id: 0 for v in units} for u in units}
    matchup_fights = {u.id: {v.id: 0 for v in units} for u in units}

    for i in range(len(units)):
        for j in range(i + 1, len(units)):
            a, b = units[i], units[j]
            for t in range(trials):
                first, second = (a, b) if t % 2 == 0 else (b, a)
                w, rounds = duel(first, second, rng)
                wins[w] += 1
                fights[a.id] += 1
                fights[b.id] += 1
                matchup_fights[a.id][b.id] += 1
                matchup_fights[b.id][a.id] += 1
                if w == a.id:
                    matchup_wins[a.id][b.id] += 1
                else:
                    matchup_wins[b.id][a.id] += 1
                rounds_sum += rounds
                rounds_n += 1

    return wins, fights, rounds_sum / rounds_n, matchup_wins, matchup_fights


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--units", default="data/units.csv")
    ap.add_argument("--trials", type=int, default=2000)
    ap.add_argument("--seed", type=int, default=42)
    args = ap.parse_args()

    units = load_units(args.units)
    wins, fights, avg_rounds, matchup_wins, matchup_fights = run(units, args.trials, args.seed)

    # --- Original summary table ---
    rows = []
    for u in units:
        wr = 100 * wins[u.id] / fights[u.id]
        rows.append((u.name, u.cls, u.cost, wr, wr / u.cost))
    rows.sort(key=lambda r: r[3], reverse=True)

    print(f"\nHollow Crown — duel balance  (trials/pair={args.trials}, seed={args.seed})")
    print(f"Avg duel length: {avg_rounds:.1f} rounds\n")
    print(f"{'UNIT':<14}{'CLASS':<12}{'COST':>5}{'WIN%':>8}{'WIN%/COST':>11}")
    print("-" * 50)
    for name, cls, cost, wr, eff in rows:
        print(f"{name:<14}{cls:<12}{cost:>5}{wr:>7.1f}%{eff:>10.2f}")
    print("\nA balanced roster trends toward ~50% win rate and a flat WIN%/COST "
          "column.\nWide spreads in either are the imbalances to diagnose and fix.\n")

    # --- Matchup matrix (win%) ---
    col_w = 10
    print("\n" + "=" * 70)
    print("MATCHUP MATRIX — WIN% of ROW unit vs COLUMN unit")
    print("(50% = even | >60% = favorable | <40% = unfavorable)")
    print("=" * 70)
    print(f"{'':14}" + "".join(f"{u.name[:col_w]:>{col_w}}" for u in units))
    print("-" * (14 + col_w * len(units)))
    for a in units:
        row = f"{a.name:<14}"
        for b in units:
            if a.id == b.id:
                row += f"{'---':>{col_w}}"
            else:
                f = matchup_fights[a.id][b.id]
                wr = 100 * matchup_wins[a.id][b.id] / f if f > 0 else 0
                row += f"{wr:>{col_w-1}.1f}%"
        print(row)

    # --- Cost-ratio table ---
    print("\n" + "=" * 70)
    print("COST-RATIO TABLE — cost(row) / cost(col)  vs  actual WIN%")
    print("Hypothesis: cost ratio > 1 should correlate with higher win%.")
    print("Deviations reveal where class identity overrides raw cost value.")
    print("=" * 70)
    print(f"{'Matchup':<28}{'Cost A':>8}{'Cost B':>8}{'Ratio A/B':>12}{'Win% A':>10}{'Delta':>10}")
    print("-" * 76)

    for i in range(len(units)):
        for j in range(i + 1, len(units)):
            a, b = units[i], units[j]
            f = matchup_fights[a.id][b.id]
            if f == 0:
                continue
            wr_a = 100 * matchup_wins[a.id][b.id] / f
            ratio = a.cost / b.cost
            # Expected win% if cost ratio perfectly predicted outcome
            # Simple model: ratio 1.0 = 50%, ratio 2.0 = ~75%, ratio 0.5 = ~25%
            expected = 50 * ratio / (ratio + 1) * 2  # normalized to 50% at ratio=1
            expected = min(max(expected, 0), 100)
            delta = wr_a - 50 * (ratio / (ratio + 1) * 2)
            matchup_label = f"{a.name} vs {b.name}"
            print(f"{matchup_label:<28}{a.cost:>8}{b.cost:>8}{ratio:>12.2f}{wr_a:>9.1f}%{delta:>+10.1f}")

    print("\nDelta = actual Win% minus expected Win% from cost ratio alone.")
    print("Large positive delta: unit punches above its cost (overtuned stats).")
    print("Large negative delta: unit punches below its cost (undertuned stats).\n")


if __name__ == "__main__":
    main()
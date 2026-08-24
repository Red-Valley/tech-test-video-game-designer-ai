#!/usr/bin/env python3
"""
Hollow Crown — reference combat simulator.

This is a TOOL, not the assessment. It models the duel resolution rules in
`data/combat-rules.md` and reports raw balance signal (win rates, time-to-kill,
cost efficiency) for the roster in `data/units.csv`.

    python3 sim/simulate.py
    python3 sim/simulate.py --units data/units.csv --trials 2000 --seed 7
    python3 sim/simulate.py --no-matrix       # summary table only, skip the matchup grid
    python3 sim/simulate.py --no-kite         # skip the kite-viability matrix
    python3 sim/simulate.py --types           # apply the class type system to the 1v1 matrix
    python3 sim/simulate.py --types --type-hit-bonus 15 --type-crit-bonus 10

The duel itself is intentionally raw-stat-power: it measures atk/mag/def/res/
spd/skl/lck head to head and deliberately ignores positioning, terrain, and
multi-unit play. `mov`/`range` ARE loaded and used, but only for the
kite-viability matrix — they never affect duel win rates.

--types layers the class type system on top of the SAME duel resolution code
used everywhere else in this file (strike/attack_turn/duel/run) — it is not
a separate simulation path, so raw and typed results are always directly
comparable and can't drift out of sync with each other.

Known limitation of the kite matrix: it's a deterministic mov-vs-mov
comparison, not a simulation — it says whether a kite pattern is
mechanically sound in principle (given enough open map space), not whether
a specific map/encounter has room for it to actually play out. See
print_kite_matrix()'s docstring for the exact assumptions.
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
    attack_type: str  # "physical" -> atk vs def, "magic" -> mag vs res
    hp: int
    atk: int
    mag: int
    def_: int
    res: int
    spd: int
    skl: int
    lck: int
    mov: int
    range: int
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
                skl=int(row["skl"]), lck=int(row["lck"]),
                mov=int(row["mov"]), range=int(row["range"]),
                cost=int(row["cost"]),
            ))
    return units


def clamp(x, lo, hi):
    return max(lo, min(hi, x))


def power(u):
    return u.mag if u.attack_type == "magic" else u.atk


def defense_vs(attacker, target):
    return target.res if attacker.attack_type == "magic" else target.def_


# --- Class type system --------------------------------------------------
# Not a forced 6-node cycle -- that was tested and produced 12 laydowns,
# because half the forced edges reinforced an already-lopsided raw matchup
# instead of correcting one. These 4 edges are the ones that survived
# testing; every other class pairing (including Cleric, which has none)
# is neutral on purpose. See GDD_class_type_system.md for full rationale.
TYPE_EDGES = {
    ("Archer", "Myrmidon"),
    ("Myrmidon", "Knight"),
    ("Battlemage", "Myrmidon"),
    ("Soldier", "Battlemage"),
}


def type_mod(attacker_cls, defender_cls, hit_bonus, crit_bonus):
    """Returns (hit_delta, crit_delta) for attacker_cls attacking defender_cls."""
    if attacker_cls == defender_cls:
        return 0, 0
    if (attacker_cls, defender_cls) in TYPE_EDGES:
        return hit_bonus, crit_bonus
    if (defender_cls, attacker_cls) in TYPE_EDGES:
        return -hit_bonus, -crit_bonus
    return 0, 0


def hit_chance(attacker, target, hit_delta=0):
    return clamp(75 + attacker.skl * 2 - (target.spd * 2 + target.lck) + hit_delta, 30, 100)


def crit_chance(attacker, target, crit_delta=0):
    return clamp(attacker.skl // 2 + attacker.lck - target.lck // 2 + crit_delta, 0, 50)


def doubles(attacker, target):
    return (attacker.spd - target.spd) >= 5


def strike(attacker, target, hp, rng, use_types=False, hit_bonus=10, crit_bonus=6):
    """Resolve a single strike. Returns updated target hp."""
    dh, dc = (0, 0)
    if use_types:
        dh, dc = type_mod(attacker.cls, target.cls, hit_bonus, crit_bonus)
    if rng.uniform(0, 100) > hit_chance(attacker, target, dh):
        return hp  # miss
    dmg = max(1, power(attacker) - defense_vs(attacker, target))
    if rng.uniform(0, 100) <= crit_chance(attacker, target, dc):
        dmg *= 3
    return hp - dmg


def attack_turn(attacker, target, target_hp, rng, use_types=False, hit_bonus=10, crit_bonus=6):
    n = 2 if doubles(attacker, target) else 1
    for _ in range(n):
        if target_hp <= 0:
            break
        target_hp = strike(attacker, target, target_hp, rng, use_types, hit_bonus, crit_bonus)
    return target_hp


def duel(a, b, rng, max_rounds=100, use_types=False, hit_bonus=10, crit_bonus=6):
    """a strikes first. Returns id of winner, and number of rounds taken."""
    hp_a, hp_b = a.hp, b.hp
    for r in range(1, max_rounds + 1):
        hp_b = attack_turn(a, b, hp_b, rng, use_types, hit_bonus, crit_bonus)
        if hp_b <= 0:
            return a.id, r
        hp_a = attack_turn(b, a, hp_a, rng, use_types, hit_bonus, crit_bonus)
        if hp_a <= 0:
            return b.id, r
    return (a.id if hp_a / a.hp >= hp_b / b.hp else b.id), max_rounds


def run(units, trials, seed, use_types=False, hit_bonus=10, crit_bonus=6):
    rng = random.Random(seed)
    wins = {u.id: 0 for u in units}
    fights = {u.id: 0 for u in units}
    rounds_sum = 0
    rounds_n = 0
    pair_wins = {}
    pair_ttk = {}
    for i in range(len(units)):
        for j in range(i + 1, len(units)):
            a, b = units[i], units[j]
            pair_wins[(a.id, b.id)] = 0
            pair_wins[(b.id, a.id)] = 0
            rsum = 0
            for t in range(trials):
                first, second = (a, b) if t % 2 == 0 else (b, a)
                w, rounds = duel(first, second, rng, use_types=use_types,
                                  hit_bonus=hit_bonus, crit_bonus=crit_bonus)
                wins[w] += 1
                fights[a.id] += 1
                fights[b.id] += 1
                rounds_sum += rounds
                rounds_n += 1
                rsum += rounds
                loser = b.id if w == a.id else a.id
                pair_wins[(w, loser)] += 1
            pair_ttk[(a.id, b.id)] = rsum / trials
    matchups = {k: v / trials for k, v in pair_wins.items()}
    return wins, fights, rounds_sum / rounds_n, matchups, pair_ttk


def print_summary(units, wins, fights, avg_rounds, trials, seed, use_types, hit_bonus, crit_bonus):
    rows = []
    for u in units:
        wr = 100 * wins[u.id] / fights[u.id]
        rows.append((u.name, u.cls, u.cost, wr, wr / u.cost))
    rows.sort(key=lambda r: r[3], reverse=True)
    label = f"WITH class types (hit+-{hit_bonus} crit+-{crit_bonus})" if use_types else "raw duel"
    print(f"\nHollow Crown — duel balance [{label}]  (trials/pair={trials}, seed={seed})")
    print(f"Avg duel length: {avg_rounds:.1f} rounds\n")
    print(f"{'UNIT':<14}{'CLASS':<12}{'COST':>5}{'WIN%':>8}{'WIN%/COST':>11}")
    print("-" * 50)
    for name, cls, cost, wr, eff in rows:
        print(f"{name:<14}{cls:<12}{cost:>5}{wr:>7.1f}%{eff:>10.2f}")
    print("\nA balanced roster trends toward ~50% win rate and a flat WIN%/COST "
          "column.\nWide spreads in either are the imbalances to diagnose and fix.\n")


def print_matrix(units, matchups, ttk):
    ids = [u.id for u in units]
    col_w = max(max(len(i) for i in ids) + 2, 9)
    print("Matchup matrix — win rate for ROW unit vs COLUMN unit:\n")
    header = " " * col_w + "".join(f"{i:>{col_w}}" for i in ids)
    print(header)
    for a in ids:
        line = f"{a:<{col_w}}"
        for b in ids:
            line += f"{'--':>{col_w}}" if a == b else f"{matchups[(a, b)] * 100:>{col_w - 1}.1f}%"
        print(line)
    print("\nAvg time-to-kill (rounds) per pairing:\n")
    header2 = " " * col_w + "".join(f"{i:>{col_w}}" for i in ids)
    print(header2)
    for a in ids:
        line = f"{a:<{col_w}}"
        for b in ids:
            if a == b:
                line += f"{'--':>{col_w}}"
            else:
                key = (a, b) if (a, b) in ttk else (b, a)
                line += f"{ttk[key]:>{col_w}.1f}"
        print(line)
    print()


def kite_rating(attacker, defender):
    if attacker.range <= 1:
        return ("n/a", None)
    deficit = defender.mov - attacker.mov
    if deficit <= 0:
        return ("PERFECT", 0)
    return ("PARTIAL", deficit)


def print_kite_matrix(units):
    ids = [u.id for u in units]
    by_id = {u.id: u for u in units}
    col_w = max(max(len(i) for i in ids) + 2, 10)
    print("Kite-viability matrix — can ROW unit kite COLUMN unit?\n"
          "(deterministic mov-vs-mov check, not simulated)\n")
    header = " " * col_w + "".join(f"{i:>{col_w}}" for i in ids)
    print(header)
    for a in ids:
        line = f"{a:<{col_w}}"
        for b in ids:
            if a == b:
                cell = "--"
            else:
                verdict, deficit = kite_rating(by_id[a], by_id[b])
                cell = "n/a" if verdict == "n/a" else ("PERFECT" if verdict == "PERFECT" else f"-{deficit}/rd")
            line += f"{cell:>{col_w}}"
        print(line)
    print("\nPERFECT = never caught, holds regardless of map size (given room "
          "to retreat).\n-N/rd  = pursuer closes N tiles/round; kite delays "
          "contact but doesn't prevent it.\nn/a    = row unit is melee "
          "(range 1) — not eligible to kite in this model.\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--units", default="data/units.csv")
    ap.add_argument("--trials", type=int, default=2000)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--no-matrix", action="store_true")
    ap.add_argument("--no-kite", action="store_true")
    ap.add_argument("--types", action="store_true",
                    help="apply the class type system to the 1v1 matrix (see TYPE_EDGES)")
    ap.add_argument("--type-hit-bonus", type=int, default=10)
    ap.add_argument("--type-crit-bonus", type=int, default=6)
    args = ap.parse_args()

    units = load_units(args.units)
    wins, fights, avg_rounds, matchups, ttk = run(
        units, args.trials, args.seed,
        use_types=args.types, hit_bonus=args.type_hit_bonus, crit_bonus=args.type_crit_bonus,
    )
    print_summary(units, wins, fights, avg_rounds, args.trials, args.seed,
                  args.types, args.type_hit_bonus, args.type_crit_bonus)
    if not args.no_matrix:
        print_matrix(units, matchups, ttk)
    if not args.no_kite:
        print_kite_matrix(units)


if __name__ == "__main__":
    main()
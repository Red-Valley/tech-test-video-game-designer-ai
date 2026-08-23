#!/usr/bin/env python3
"""
Hollow Crown — reference combat simulator.

This is a TOOL, not the assessment. It models the duel resolution rules in
`data/combat-rules.md` and reports raw balance signal (win rates, time-to-kill,
cost efficiency) for the roster in `data/units.csv`.

You are free to run it as-is, extend it (add squad battles, encounters, new
metrics), or drive it from an AI workflow. No third-party dependencies — just:

    python3 sim/simulate.py
    python3 sim/simulate.py --units data/units.csv --trials 2000 --seed 7

The model is intentionally a 1v1 duel: it measures *raw stat power*, and
deliberately ignores positioning, movement, range and terrain. Treat that as a
known limitation, not a bug — part of good balance work is knowing what your
tool does and does not measure.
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
    """Resolve a single strike. Returns updated target hp."""
    if rng.uniform(0, 100) > hit_chance(attacker, target):
        return hp  # miss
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
    """a strikes first. Returns id of winner, and number of rounds taken."""
    hp_a, hp_b = a.hp, b.hp
    for r in range(1, max_rounds + 1):
        hp_b = attack_turn(a, b, hp_b, rng)
        if hp_b <= 0:
            return a.id, r
        hp_a = attack_turn(b, a, hp_a, rng)
        if hp_a <= 0:
            return b.id, r
    # timeout -> whoever has more remaining HP fraction wins
    return (a.id if hp_a / a.hp >= hp_b / b.hp else b.id), max_rounds


def run(units, trials, seed):
    rng = random.Random(seed)
    wins = {u.id: 0 for u in units}
    fights = {u.id: 0 for u in units}
    matchup = {u.id: {v.id: 0 for v in units} for u in units}
    rounds_sum = 0
    rounds_n = 0
    for i in range(len(units)):
        for j in range(i + 1, len(units)):
            a, b = units[i], units[j]
            for t in range(trials):
                first, second = (a, b) if t % 2 == 0 else (b, a)
                w, rounds = duel(first, second, rng)
                wins[w] += 1
                fights[a.id] += 1
                fights[b.id] += 1
                matchup[w][a.id if w == b.id else b.id] += 1
                rounds_sum += rounds
                rounds_n += 1
    return wins, fights, matchup, rounds_sum / rounds_n


def print_matrix(units, matchup, trials):
    names = [u.name[:6] for u in units]
    col_w = 8
    header = f"{'':14}" + "".join(f"{n:>{col_w}}" for n in names)
    print(header)
    print("-" * len(header))
    for a in units:
        row = f"{a.name:<14}"
        for b in units:
            if a.id == b.id:
                row += f"{'---':>{col_w}}"
            else:
                w = matchup[a.id][b.id]
                total = matchup[a.id][b.id] + matchup[b.id][a.id]
                pct = 100 * w / total if total else 0
                row += f"{pct:>{col_w-1}.0f}%"
        print(row)
    print(f"\nCeldas = WIN% de la fila contra la columna. >60% = ventaja clara.\n")


def run_robustness(units, trials, seeds):
    """Run the sim across multiple seeds and report variance per unit."""
    all_results = {}
    for seed in seeds:
        wins, fights, _, _ = run(units, trials, seed)
        for u in units:
            wr = 100 * wins[u.id] / fights[u.id]
            all_results.setdefault(u.id, []).append((seed, wr))

    seeds_str = "  ".join(f"s{s:>4}" for s in seeds)
    print(f"\nHollow Crown — robustness test  ({len(seeds)} seeds, trials/pair={trials})\n")
    print(f"{'UNIT':<14}  {seeds_str}  {'AVG':>6}  {'MIN':>6}  {'MAX':>6}  {'RANGE':>6}")
    print("-" * (14 + 2 + len(seeds) * 7 + 30))

    spreads = []
    for u in units:
        results = all_results[u.id]
        wrs = [wr for _, wr in results]
        avg = sum(wrs) / len(wrs)
        lo, hi = min(wrs), max(wrs)
        rng = hi - lo
        vals_str = "  ".join(f"{wr:>5.1f}%" for _, wr in results)
        print(f"{u.name:<14}  {vals_str}  {avg:>5.1f}%  {lo:>5.1f}%  {hi:>5.1f}%  {rng:>5.1f}pt")

    # Per-seed spread row
    print("-" * (14 + 2 + len(seeds) * 7 + 30))
    spread_vals = []
    for i, seed in enumerate(seeds):
        seed_wrs = [all_results[u.id][i][1] for u in units]
        spread_vals.append(max(seed_wrs) - min(seed_wrs))
    spreads_str = "  ".join(f"{s:>5.1f}p" for s in spread_vals)
    avg_spread = sum(spread_vals) / len(spread_vals)
    print(f"{'Spread':<14}  {spreads_str}  {avg_spread:>5.1f}p")

    max_range = max(max(all_results[u.id], key=lambda x: x[1])[1] -
                    min(all_results[u.id], key=lambda x: x[1])[1]
                    for u in units)
    verdict = "ROBUST" if max_range < 12 and avg_spread < 15 else "HIGH VARIANCE"
    print(f"\nVerdict: {verdict}  |  Max unit range: {max_range:.1f}pt  |  Avg spread: {avg_spread:.1f}pt")
    print("A robust roster shows <5pt range per unit and <12pt avg spread across seeds.\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--units", default="data/units.csv")
    ap.add_argument("--trials", type=int, default=2000,
                    help="duels per unit pairing (split evenly on who strikes first)")
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--matrix", action="store_true",
                    help="print matchup matrix (who beats whom)")
    ap.add_argument("--robustness", action="store_true",
                    help="run across 8 seeds and report variance per unit")
    ap.add_argument("--seeds", type=int, nargs="+",
                    default=[7, 42, 99, 123, 256, 512, 1337, 9999],
                    help="seeds to use with --robustness")
    args = ap.parse_args()

    units = load_units(args.units)

    if args.robustness:
        run_robustness(units, args.trials, args.seeds)
        return

    wins, fights, matchup, avg_rounds = run(units, args.trials, args.seed)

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

    if args.matrix:
        print("\n--- MATCHUP MATRIX (WIN% fila vs columna) ---\n")
        print_matrix(units, matchup, args.trials)


if __name__ == "__main__":
    main()

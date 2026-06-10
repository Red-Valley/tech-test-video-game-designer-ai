#!/usr/bin/env python3
"""
Hollow Crown — balance analysis helper.

This is an ADDITIVE analysis layer on top of the reference simulator. It imports
`simulate.py` and reuses its exact combat resolution (`strike`, `attack_turn`,
`power`, `defense_vs`, ...) — it does NOT modify the reference sim or the combat
rules. Everything here is measurement, not new rules.

What it produces:
  1. N×N matchup matrix (win% of ROW vs COLUMN) as an ASCII heatmap.
  2. Per-unit aggregate WIN% and WIN%/COST, plus balance-health metrics
     (WR spread, WR stdev, WIN%/COST mean & stdev).
  3. Cost-ratio table: cost(A)/cost(B) next to the actual head-to-head win%.
  4. Multi-seed averaging (mean ± stdev per unit).
  5. Ranged attack-opportunity lens: units with range >= 2 get a 0/1/2 free
     opening attack-turn sweep before melee — brackets the value of reach the
     melee-only duel sim cannot see. Applied SYMMETRICALLY (enemy ranged units
     get the same opening), so encounter results are not player-biased.
  6. Squad / encounter sim vs the two reference encounters, in two targeting
     modes (random + focus-fire), with HP carry-over.
  7. Auto-include detector over budget-20 squads.
  8. Archetype classifier (Armor / Skirmisher / Mage lean) + per-pole benchmarks.
  9. Enemy reference rows: the four encounters.md enemies are measured in the
     duel sim too, so "are the enemies balanced?" is answered with numbers.

Enemy mov/range are unspecified anywhere in the repo (encounters.md /
combat-rules.md / README.md). We adopt the documented assumption that regular
enemies share the player movement/range framework by class-counterpart:
magic users -> range 2, physical melee -> range 1.

    python3 sim/analyze.py --units data/units.csv
    python3 sim/analyze.py --units output/units.balanced.csv --trials 2000
"""
import argparse
import csv
import os
import random
import statistics
import sys
from itertools import combinations_with_replacement

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from simulate import (  # noqa: E402  (path inserted above)
    Unit, load_units, attack_turn, power, defense_vs,
)

BUDGET = 20

# --- Reference enemies (encounters.md). Fixed opponents, not part of the
# player roster. cost is nominal (enemies are not deployed under a budget) and
# only used for display. mov/range assigned by class-counterpart (see header). ---
ENEMIES = {
    "gate_wretch": (Unit(id="gate_wretch", name="Gate Wretch", cls="Brigand",
                         attack_type="physical", hp=22, atk=11, mag=0, def_=5,
                         res=2, spd=7, skl=6, lck=3, cost=4), 1),
    "bog_acolyte": (Unit(id="bog_acolyte", name="Bog Acolyte", cls="Acolyte",
                         attack_type="magic", hp=18, atk=0, mag=12, def_=3,
                         res=7, spd=8, skl=8, lck=5, cost=4), 2),
    "throne_guard": (Unit(id="throne_guard", name="Throne Guard", cls="Knight",
                          attack_type="physical", hp=30, atk=15, mag=0, def_=12,
                          res=5, spd=6, skl=8, lck=4, cost=7), 1),
    "crown_magus": (Unit(id="crown_magus", name="Crown Magus", cls="Battlemage",
                         attack_type="magic", hp=22, atk=0, mag=17, def_=4,
                         res=9, spd=7, skl=10, lck=6, cost=6), 2),
}
ENCOUNTER_A = ["gate_wretch", "gate_wretch", "gate_wretch", "bog_acolyte"]
ENCOUNTER_B = ["throne_guard", "throne_guard", "crown_magus"]


def load_ranges(path):
    """Read the `range` column the reference sim ignores."""
    ranges = {}
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            ranges[row["id"]] = int(row.get("range", 1) or 1)
    return ranges


# ---------------------------------------------------------------------------
# Duels with an optional ranged "opening" phase
# ---------------------------------------------------------------------------
def duel_open(a, b, rng, a_rng, b_rng, opening=0, max_rounds=100):
    """`a` strikes first. Before melee, range>=2 units get `opening` free
    attack-turns (symmetric: if both are ranged, both poke)."""
    hp_a, hp_b = a.hp, b.hp
    for _ in range(opening):
        if a_rng >= 2:
            hp_b = attack_turn(a, b, hp_b, rng)
            if hp_b <= 0:
                return a.id, 0
        if b_rng >= 2:
            hp_a = attack_turn(b, a, hp_a, rng)
            if hp_a <= 0:
                return b.id, 0
    for r in range(1, max_rounds + 1):
        hp_b = attack_turn(a, b, hp_b, rng)
        if hp_b <= 0:
            return a.id, r
        hp_a = attack_turn(b, a, hp_a, rng)
        if hp_a <= 0:
            return b.id, r
    return (a.id if hp_a / a.hp >= hp_b / b.hp else b.id), max_rounds


def pairwise_wr(a, b, a_rng, b_rng, trials, rng, opening=0):
    """Win% of `a` vs `b`, alternating who strikes first."""
    a_wins = 0
    for t in range(trials):
        if t % 2 == 0:
            w, _ = duel_open(a, b, rng, a_rng, b_rng, opening)
        else:
            w, _ = duel_open(b, a, rng, b_rng, a_rng, opening)
        if w == a.id:
            a_wins += 1
    return 100.0 * a_wins / trials


def matchup_matrix(units, ranges, trials, seed, opening=0):
    """Symmetric matrix: M[(a,b)] = win% of a vs b. Computes i<j and mirrors."""
    rng = random.Random(seed)
    M = {}
    for i in range(len(units)):
        for j in range(i + 1, len(units)):
            a, b = units[i], units[j]
            wr = pairwise_wr(a, b, ranges[a.id], ranges[b.id], trials, rng, opening)
            M[(a.id, b.id)] = wr
            M[(b.id, a.id)] = 100.0 - wr
    return M


def aggregate_wr(units, M):
    """Per-unit mean win% across all opponents in the matrix."""
    out = {}
    for u in units:
        vals = [M[(u.id, o.id)] for o in units if o.id != u.id]
        out[u.id] = sum(vals) / len(vals)
    return out


# ---------------------------------------------------------------------------
# Rendering
# ---------------------------------------------------------------------------
def cell_tag(wr):
    if wr >= 65:
        return "++"
    if wr >= 55:
        return "+"
    if wr <= 35:
        return "--"
    if wr <= 45:
        return "-"
    return " ."


def print_matrix(units, M, title):
    print(f"\n{title}")
    print("(win% of ROW vs COLUMN | >55% favourable (+/++), <45% unfavourable (-/--))\n")
    short = {u.id: u.name.split()[0][:8] for u in units}
    head = " " * 11 + "".join(f"{short[u.id]:>10}" for u in units)
    print(head)
    for a in units:
        line = f"{short[a.id]:<11}"
        for b in units:
            if a.id == b.id:
                line += f"{'  --':>10}"
            else:
                wr = M[(a.id, b.id)]
                line += f"{wr:>6.0f}{cell_tag(wr):>4}"
        print(line)


def print_scoreboard(units, M, title):
    print(f"\n{title}")
    agg = aggregate_wr(units, M)
    rows = [(u.name, u.cls, u.cost, agg[u.id], agg[u.id] / u.cost) for u in units]
    rows.sort(key=lambda r: r[3], reverse=True)
    print(f"{'UNIT':<14}{'CLASS':<12}{'COST':>5}{'WIN%':>8}{'WIN%/COST':>11}")
    print("-" * 50)
    for name, cls, cost, wr, eff in rows:
        print(f"{name:<14}{cls:<12}{cost:>5}{wr:>7.1f}%{eff:>10.2f}")
    wrs = [r[3] for r in rows]
    effs = [r[4] for r in rows]
    print("-" * 50)
    print(f"WR spread (max-min): {max(wrs) - min(wrs):>5.1f} pts   "
          f"WR stdev: {statistics.pstdev(wrs):>4.1f}")
    print(f"WIN%/COST mean: {statistics.mean(effs):>5.2f}   "
          f"stdev: {statistics.pstdev(effs):>4.2f}  (flatter = fairer economy)")
    return agg


def print_cost_ratio(units, M):
    print("\nCOST-RATIO TABLE  (does price track the head-to-head?)")
    print(f"{'matchup':<26}{'costA':>6}{'costB':>6}{'A/B':>7}{'win%A':>8}{'flag':>7}")
    print("-" * 60)
    flags = 0
    for i in range(len(units)):
        for j in range(i + 1, len(units)):
            a, b = units[i], units[j]
            wr = M[(a.id, b.id)]
            ratio = a.cost / b.cost
            # a "wins-more-and-costs-less" anomaly is a hidden auto-include
            bad = (wr > 55 and a.cost < b.cost) or (wr < 45 and a.cost > b.cost)
            flag = "<-- !!" if bad else ""
            if bad:
                flags += 1
            label = f"{a.name.split()[0]} vs {b.name.split()[0]}"
            print(f"{label:<26}{a.cost:>6}{b.cost:>6}{ratio:>7.2f}{wr:>7.0f}%{flag:>9}")
    print("-" * 60)
    print(f"win-more-and-cost-less anomalies: {flags}")


def multi_seed(units, ranges, trials, seeds, opening=0):
    print(f"\nMULTI-SEED STABILITY  (trials/pair={trials}, seeds={seeds}, opening={opening})")
    per_unit = {u.id: [] for u in units}
    for s in seeds:
        M = matchup_matrix(units, ranges, trials, s, opening)
        agg = aggregate_wr(units, M)
        for u in units:
            per_unit[u.id].append(agg[u.id])
    print(f"{'UNIT':<14}{'mean WIN%':>11}{'± stdev':>10}")
    print("-" * 36)
    for u in units:
        vals = per_unit[u.id]
        print(f"{u.name:<14}{statistics.mean(vals):>10.1f}%{statistics.pstdev(vals):>9.2f}")


def ranged_bracket(units, ranges, trials, seed):
    """Run the aggregate scoreboard at opening = 0, 1, 2 to bracket reach value."""
    print("\nRANGED ATTACK-OPPORTUNITY BRACKET")
    print("(aggregate WIN% as range>=2 units get 0 / 1 / 2 free opening turns)")
    print(f"{'UNIT':<14}{'range':>6}{'open0':>8}{'open1':>8}{'open2':>8}{'swing':>8}")
    print("-" * 52)
    cols = {}
    for op in (0, 1, 2):
        M = matchup_matrix(units, ranges, trials, seed, opening=op)
        cols[op] = aggregate_wr(units, M)
    for u in units:
        r = ranges[u.id]
        v0, v1, v2 = cols[0][u.id], cols[1][u.id], cols[2][u.id]
        print(f"{u.name:<14}{r:>6}{v0:>7.1f}%{v1:>7.1f}%{v2:>7.1f}%{v2 - v0:>+7.1f}")
    print("Ranged units' fair value lies BETWEEN their open0 and open2 win rates.")


# ---------------------------------------------------------------------------
# Squad / encounter sim
# ---------------------------------------------------------------------------
def pick_target(attacker, defenders, mode, rng):
    living = [d for d in defenders if d[1] > 0]
    if mode == "focus":
        # hit the target you deal the most damage to (right counter on right target)
        return max(living, key=lambda d: max(1, power(attacker) - defense_vs(attacker, d[0])))
    return rng.choice(living)


def squad_battle(allies, enemies, ranges, rng, mode, opening=1):
    A = [[u, u.hp] for u in allies]
    E = [[u, u.hp] for u in enemies]

    def living(team):
        return [c for c in team if c[1] > 0]

    def team_turn(att, dfn, only_ranged=False):
        for c in att:
            if c[1] <= 0:
                continue
            if only_ranged and ranges.get(c[0].id, 1) < 2:
                continue
            if not living(dfn):
                return
            tgt = pick_target(c[0], dfn, mode, rng)
            tgt[1] = attack_turn(c[0], tgt[0], tgt[1], rng)

    for _ in range(opening):
        team_turn(A, E, only_ranged=True)
        team_turn(E, A, only_ranged=True)
    for _ in range(100):
        if not living(A) or not living(E):
            break
        team_turn(A, E)
        if not living(E):
            break
        team_turn(E, A)
    return len(living(E)) == 0 and len(living(A)) > 0


def squad_wr(allies, enemy_ids, ranges, trials, seed, mode, opening=1):
    rng = random.Random(seed)
    enemies = [ENEMIES[e][0] for e in enemy_ids]
    enemy_ranges = {e: ENEMIES[e][1] for e in set(enemy_ids)}
    merged = dict(ranges)
    merged.update(enemy_ranges)
    wins = 0
    for _ in range(trials):
        if squad_battle(allies, enemies, merged, rng, mode, opening):
            wins += 1
    return 100.0 * wins / trials


def enumerate_squads(units, max_size=3):
    """Budget-20 squads, size 2..max_size, duplicates allowed (to test
    'field the auto-include twice')."""
    squads = []
    for size in range(2, max_size + 1):
        for combo in combinations_with_replacement(units, size):
            if sum(u.cost for u in combo) <= BUDGET:
                squads.append(list(combo))
    return squads


def encounter_report(units, ranges, enemy_ids, name, trials, seed, opening=1):
    print(f"\n=== {name} (budget {BUDGET}) ===")
    enemy_names = ", ".join(ENEMIES[e][0].name for e in enemy_ids)
    print(f"Enemy force: {enemy_names}")
    squads = enumerate_squads(units)
    scored = []
    for sq in squads:
        f = squad_wr(sq, enemy_ids, ranges, trials, seed, "focus", opening)
        r = squad_wr(sq, enemy_ids, ranges, trials, seed, "random", opening)
        scored.append((sq, f, r))
    scored.sort(key=lambda x: x[1], reverse=True)
    print(f"\nTop squads (opening={opening}):")
    print(f"{'squad':<34}{'cost':>5}{'focus%':>8}{'random%':>9}")
    print("-" * 56)
    for sq, f, r in scored[:6]:
        label = " + ".join(u.name.split()[0] for u in sq)
        cost = sum(u.cost for u in sq)
        print(f"{label:<34}{cost:>5}{f:>7.0f}%{r:>8.0f}%")
    viable = [s for s in scored if s[1] >= 60]
    print(f"\nViable squads (focus >= 60%): {len(viable)}")
    # auto-include detector
    if viable:
        counts = {u.id: 0 for u in units}
        for sq, _, _ in viable:
            for u in set(s.id for s in sq):
                counts[u] += 1
        print("Unit appearance in viable squads (auto-include check):")
        for u in units:
            share = 100.0 * counts[u.id] / len(viable)
            tag = "  <-- in (almost) every viable squad" if share >= 90 else ""
            print(f"  {u.name:<14}{counts[u.id]:>3}/{len(viable)} ({share:>3.0f}%){tag}")
    return scored


# ---------------------------------------------------------------------------
# Archetype classifier (scaling stub)
# ---------------------------------------------------------------------------
def classify(units):
    print("\nARCHETYPE CLASSIFIER  (lean from stat profile)")
    print(f"{'UNIT':<14}{'Armor':>8}{'Skirm':>8}{'Mage':>8}{'-> primary':>14}")
    print("-" * 52)
    for u in units:
        armor = u.hp * 0.3 + u.def_ * 0.4 + u.atk * 0.2 + u.res * 0.1
        skirm = u.spd * 0.4 + u.skl * 0.3 + u.atk * 0.2 + u.lck * 0.1
        mage = u.mag * 0.5 + u.spd * 0.2 + u.res * 0.2 + u.skl * 0.1
        scores = {"Armor": armor, "Skirmisher": skirm, "Mage": mage}
        primary = max(scores, key=scores.get)
        print(f"{u.name:<14}{armor:>8.1f}{skirm:>8.1f}{mage:>8.1f}{primary:>14}")


def measure_enemies(units, ranges, trials, seed):
    """Run each enemy as a duel-sim row against the player roster + report
    their aggregate WR, so the enemies are *measured*, not assumed balanced."""
    print("\nENEMY-AS-REFERENCE  (enemies measured vs the player roster)")
    print(f"{'ENEMY':<14}{'class':<12}{'vs-roster WIN%':>16}")
    print("-" * 44)
    rng = random.Random(seed)
    merged = dict(ranges)
    for eid, (e, er) in ENEMIES.items():
        merged[eid] = er
        vals = [pairwise_wr(e, u, er, ranges[u.id], trials, rng) for u in units]
        print(f"{e.name:<14}{e.cls:<12}{sum(vals) / len(vals):>15.1f}%")
    print("Throne Guard ~ baseline Halden (armor wall: a THREAT, not an anchor).")
    print("Crown Magus  ~ a 'fixed' Pyraxis (directional target for the repair).")


# ---------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--units", default="data/units.csv")
    ap.add_argument("--trials", type=int, default=2000)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--seeds", type=int, nargs="+", default=[42, 7, 2024])
    ap.add_argument("--squad-trials", type=int, default=600)
    ap.add_argument("--encounter-opening", type=int, default=1,
                    help="ranged opening turns used in the squad/encounter sim")
    ap.add_argument("--skip-encounters", action="store_true")
    args = ap.parse_args()

    units = load_units(args.units)
    ranges = load_ranges(args.units)

    print("=" * 64)
    print(f"Hollow Crown — balance analysis  ({args.units})")
    print(f"trials/pair={args.trials}, seed={args.seed}")
    print("=" * 64)

    M = matchup_matrix(units, ranges, args.trials, args.seed)
    print_scoreboard(units, M, "DUEL SCOREBOARD (melee baseline, opening=0)")
    print_matrix(units, M, "MATCHUP MATRIX (opening=0)")
    print_cost_ratio(units, M)
    classify(units)
    multi_seed(units, ranges, args.trials, args.seeds)
    ranged_bracket(units, ranges, args.trials, args.seed)
    measure_enemies(units, ranges, args.trials, args.seed)

    if not args.skip_encounters:
        encounter_report(units, ranges, ENCOUNTER_A, "Encounter A — The Sunken Gate",
                         args.squad_trials, args.seed, args.encounter_opening)
        encounter_report(units, ranges, ENCOUNTER_B, "Encounter B — The Hollow Throne",
                         args.squad_trials, args.seed, args.encounter_opening)
    print()


if __name__ == "__main__":
    main()

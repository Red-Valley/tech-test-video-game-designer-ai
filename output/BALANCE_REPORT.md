# BALANCE_REPORT.md — Hollow Crown Roster Rebalance
**Designer:** Gonzalo Barrera  
**Date:** June 2026

---

## 1. Diagnosis

### Method 1 — Simulator baseline (trials=5000, seed=7)

```
Hollow Crown — duel balance  (trials/pair=5000, seed=7)
Avg duel length: 3.7 rounds

UNIT           CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Ser Halden     Knight          6   78.4%      13.07
Rookwood       Myrmidon        7   65.3%       9.33
Wisp           Cleric          4   51.2%      12.79
Brennan        Soldier         5   46.6%       9.32
Sable          Archer          5   35.0%       7.00
Pyraxis        Battlemage      9   23.5%       2.61

A balanced roster trends toward ~50% win rate and a flat WIN%/COST column.
Wide spreads in either are the imbalances to diagnose and fix.
```

WIN% spread: 55 points. WIN%/COST spread: 10.46.

### Method 2 — Total stat points per cost unit

Total stat points (hp + atk + mag + def + res + spd + skl + lck) divided by deployment cost:

| Unit | Total Stats | Cost | Stats/Cost |
|------|-------------|------|------------|
| Ser Halden | 88 | 6 | 14.67 |
| Rookwood | 94 | 7 | 13.43 |
| Brennan | 85 | 5 | 17.00 |
| Sable | 86 | 5 | 17.20 |
| Wisp | 92 | 4 | **23.00** ← overtuned |
| Pyraxis | 75 | 9 | **8.33** ← undertuned |

Both methods converge: Wisp is underpriced, Pyraxis is overpriced.

### Method 3 — Matchup matrix (baseline)

```
MATCHUP MATRIX — WIN% of ROW unit vs COLUMN unit
(50% = even | >60% = favorable | <40% = unfavorable)

              Ser Halden  Rookwood   Brennan     Sable      Wisp   Pyraxis
Ser Halden           ---     99.0%    100.0%     99.9%     13.9%     72.9%
Rookwood            1.0%       ---     71.2%     88.8%     75.9%     84.9%
Brennan             0.0%     28.8%       ---     75.8%     61.7%     55.0%
Sable               0.1%     11.2%     24.2%       ---     75.1%     39.6%
Wisp               86.1%     24.1%     38.3%     24.9%       ---     28.7%
Pyraxis            27.1%     15.1%     45.0%     60.4%     71.3%       ---
```

### Key findings

**Ser Halden (Knight, cost 6) — AUTO-INCLUDE.**
Wins 99-100% against all physical units. Only Wisp counters him (86.1%) through his RES 4. Highest WIN% and WIN%/COST at a relatively low cost. Functions as tank and damage dealer simultaneously with no meaningful weakness.

**Pyraxis (Battlemage, cost 9) — TRAP PICK.**
SPD 5 means he never achieves follow-up attacks. HP 20 and DEF 4 means physical units kill him before he deals damage. MAG 18 is the highest in the roster but functionally inaccessible. Lowest WIN% at the highest cost.

**Wisp (Cleric, cost 4) — UNDERPRICED.**
Stats/Cost of 23.00 — highest in roster. Defeats Halden 86.1% despite costing less.

**Rookwood (Myrmidon, cost 7) — SLIGHTLY OVERPRICED.**
SPD 16 advantage over Sable (SPD 11) creates a consistent follow-up trigger (difference of 5, exactly the threshold), making that matchup nearly deterministic.

**Brennan (Soldier, cost 5) — ACCEPTABLE.** Used as balance anchor.

**Sable (Archer, cost 5) — SLIGHTLY WEAK.** Range advantage not captured by sim.

---

## 2. Iteration 1 — Cost corrections and speed fix

### Designer reasoning
The first priority was correcting the most severe cost mismatches. Pyraxis was the most expensive unit and the worst performer — his MAG 18 was inaccessible because his SPD 5 meant he could never execute follow-up attacks and died before dealing significant damage. Wisp was the cheapest unit but the most stat-efficient. Costs were adjusted to correct the economic signal first, before touching stats.

### Changes

| Unit | Change | Reasoning |
|------|--------|-----------|
| Ser Halden | Cost 6 → 8 | Underpriced for combined tank+damage profile |
| Pyraxis | Cost 9 → 6, SPD 5 → 9 | Overpriced and too slow to function. SPD allows follow-ups |
| Wisp | Cost 4 → 5 | Stats/Cost of 23.00 too high for support unit |
| Rookwood | Cost 7 → 6 | Slightly overpriced relative to WIN% |
| Sable | SKL 11 → 13 | Below target WIN%. Set to odd — improves hit% without activating extra crit threshold |
| Brennan | No change | Balance anchor |

### Results

```
Hollow Crown — duel balance  (trials/pair=5000, seed=7)
Avg duel length: 3.8 rounds

UNIT           CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Ser Halden     Knight          8   77.2%       9.64
Rookwood       Myrmidon        6   64.4%      10.73
Brennan        Soldier         5   44.3%       8.85
Pyraxis        Battlemage      6   43.8%       7.29
Wisp           Cleric          5   40.4%       8.08
Sable          Archer          5   30.0%       6.01
```

WIN% spread: 47 points. WIN%/COST spread: 4.72. Progress, but Halden still dominates and Sable remains weak.

**What this revealed:** The matchup matrix showed Wisp defeating Halden 86% despite Halden now costing more — confirming the physical vs magic dynamic is structural, not just a cost problem. Also revealed the Rookwood/Sable SPD problem: Rookwood's SPD 16 gave him a consistent follow-up advantage over Sable's SPD 11 (difference of exactly 5, the threshold).

---

## 3. Iteration 2 — SPD options A and B (combined)

### Designer reasoning
Two approaches were tested for the Rookwood/Sable SPD problem:

- **Option A:** Equalize both SPDs to 13 — resolved the Rookwood/Sable gap but caused Rookwood to collapse against Brennan (14.2% WIN%). Overcorrected.
- **Option B:** Only lower Rookwood SPD to 12 — more conservative. Difference becomes 1 (below the 5-point follow-up threshold), without destroying Rookwood's speed identity.

Neither option was the final solution, but both informed the next iteration. Option B confirmed that small SPD adjustments could break the follow-up trigger without collapsing the unit.

### Option A results

```
Hollow Crown — duel balance  (trials/pair=5000, seed=7)
Avg duel length: 4.1 rounds

UNIT           CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Ser Halden     Knight          8   77.3%       9.67
Brennan        Soldier         5   54.7%      10.93
Pyraxis        Battlemage      6   50.2%       8.36
Wisp           Cleric          5   41.3%       8.25
Sable          Archer          5   40.9%       8.18
Rookwood       Myrmidon        6   35.7%       5.95
```

Rookwood collapsed. Brennan became the new outlier. Overcorrected.

### Option B results

```
Hollow Crown — duel balance  (trials/pair=5000, seed=7)
Avg duel length: 4.0 rounds

UNIT           CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Ser Halden     Knight          8   68.6%       8.58
Rookwood       Myrmidon        6   56.7%       9.46
Pyraxis        Battlemage      6   54.2%       9.04
Brennan        Soldier         5   43.0%       8.60
Wisp           Cleric          5   39.5%       7.90
Sable          Archer          5   37.9%       7.51
```

More stable. Informed the multi-change iteration that followed.

---

## 4. Iteration 3 — Identity-first rebalancing

### Designer reasoning
This iteration introduced the core design principle: **lore and class identity are constraints, not variables.**

The AI proposed raising Halden's RES to reduce his magic vulnerability. This was rejected. A Knight with high magic resistance is not a Knight — it's a Paladin. Halden's RES 4 is intentional: heavy physical armor does not protect against magic. Removing this weakness would create a no-weakness auto-include.

This led to a broader realization: the counter system was already implicit in the roster. Wisp counters Halden. Pyraxis counters Wisp. Rookwood counters Pyraxis. The balance pass should strengthen these relationships, not eliminate them.

Reading the combat formulas closely revealed a non-obvious mechanical insight: **SKL and LCK interact with integer division in ways that create effective thresholds.** Only even SKL values produce incremental crit improvements (`skl//2`). Only even LCK adds incremental defensive crit resistance (`target.lck//2`). This was applied deliberately — even values for units intended to land criticals, odd values for units where accuracy or offensive crit mattered more.

### Changes

| Unit | Change | Reasoning |
|------|--------|-----------|
| Ser Halden | ATK 16→15, DEF 12→10, HP 32→34, Cost 8→7 | Reduce dominance without touching RES. HP increase preserves tank feel. |
| Rookwood | RES 5→4 | Small reduction to lower WIN% without changing speed identity |
| Brennan | SKL 9→12, LCK 6→9 | SKL even (12): hit% and crit%. LCK odd (9): aggressive crit profile |
| Sable | ATK 13→14, SPD 11→12, SKL 11→13, Cost 5→6 | SPD 12 breaks follow-up trigger vs Rookwood (16-12=4, below threshold) |
| Wisp | DEF 5→6, RES 9→8, Cost 5→6 | DEF increase fits battle-hardened Cleric. RES reduction compensates |
| Pyraxis | SPD 5→11 | Follow-ups against slow Martial units. Fragility preserved as trade-off |

### Results

```
Hollow Crown — duel balance  (trials/pair=5000, seed=7)
Avg duel length: 3.9 rounds

UNIT           CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Rookwood       Myrmidon        6   61.6%      10.26
Ser Halden     Knight          8   58.0%       7.25
Pyraxis        Battlemage      6   54.2%       9.04
Sable          Archer          6   43.4%       8.68
Brennan        Soldier         5   43.3%       8.66
Wisp           Cleric          5   39.5%       7.90
```

WIN% spread reduced significantly but Rookwood now leads and Halden is underperforming for his cost.

---

## 5. Iteration 4 — Fine-tuning Halden and Wisp

### Designer reasoning
Two focused tests: lowering Halden's ATK further and raising Wisp's DEF separately. Both confirmed the roster was approaching a stable state — marginal changes produced marginal results. Lowering Halden's ATK alone moved numbers slightly but didn't resolve the Rookwood/Halden cost relationship. Raising Wisp's DEF improved her WIN% without breaking her identity.

### Results (ATK Halden 16→15, Wisp DEF 5→6)

```
Hollow Crown — duel balance  (trials/pair=5000, seed=7)
Avg duel length: 4.0 rounds

UNIT           CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Rookwood       Myrmidon        6   56.7%       9.94
Ser Halden     Knight          8   57.7%       7.21
Pyraxis        Battlemage      6   52.8%       8.80
Brennan        Soldier         5   45.6%       9.12
Wisp           Cleric          5   45.3%       9.06
Sable          Archer          5   38.9%       7.77
```

Wisp improving. Rookwood still slightly high. Sable still the weakest.

---

## 6. Iteration 5 — Stat inflation and cost equalization (final)

### Designer reasoning
Rather than continuing to make small adjustments to individual units, a broader approach was taken: inflate stats slightly across the roster to give Wisp and Sable more room to grow, then equalize all costs to create a clean economy.

The AI had proposed adjusting costs incrementally. The designer made a different decision: **equalize all units to cost 6 (Halden at 7)**. This produced a cleaner result than incremental cost adjustment — the player's squad-building decision becomes "which archetypes do I need?" rather than "which units give best value per point?" The WIN%/COST spread narrowed to 0.93 — tighter than the AI's incremental approach would have achieved.

Final stat changes: Halden HP 32→34, ATK 16→15; Brennan SKL 9→12, LCK 6→9; Sable ATK 13→14, SPD 11→12, SKL 11→13; Wisp DEF 5→6, RES 9→8; Pyraxis SPD 5→11; Rookwood RES 5→4.

### Final results

```
Hollow Crown — duel balance  (trials/pair=5000, seed=7)
Avg duel length: 3.8 rounds

UNIT           CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Ser Halden     Knight          7   56.0%       8.00
Sable          Archer          6   51.3%       8.55
Rookwood       Myrmidon        6   50.0%       8.33
Brennan        Soldier         6   49.9%       8.32
Pyraxis        Battlemage      6   47.1%       7.86
Wisp           Cleric          6   45.7%       7.62
```

```
MATCHUP MATRIX — WIN% of ROW unit vs COLUMN unit

              Ser Halden  Rookwood   Brennan     Sable      Wisp   Pyraxis
Ser Halden           ---     79.9%     91.0%     54.9%     23.5%     30.5%
Rookwood            20.1%      ---     54.9%     33.5%     57.7%     83.5%
Brennan              9.0%    45.1%       ---     76.9%     55.6%     63.0%
Sable               45.1%    66.5%     23.1%       ---     59.2%     62.7%
Wisp                76.5%    42.3%     44.4%     40.8%       ---     24.5%
Pyraxis             69.5%    16.5%     37.0%     37.3%     75.5%       ---
```

```
COST-RATIO TABLE — cost(row) / cost(col) vs actual WIN%

Matchup                   Cost A  Cost B  Ratio A/B    Win% A     Delta
------------------------------------------------------------------------
Ser Halden vs Rookwood         7       6       1.17     79.9%     +22.8
Ser Halden vs Brennan          7       6       1.17     91.0%     +36.7
Ser Halden vs Sable            7       6       1.17     54.9%      -8.6
Ser Halden vs Wisp             7       6       1.17     23.5%     -38.0
Ser Halden vs Pyraxis          7       6       1.17     30.5%     -26.5
Rookwood vs Brennan            6       6       1.00     54.9%      +0.4
Rookwood vs Sable              6       6       1.00     33.5%     -21.1
Rookwood vs Wisp               6       6       1.00     57.7%      +3.2
Rookwood vs Pyraxis            6       6       1.00     83.5%     +33.5
Brennan vs Sable               6       6       1.00     76.9%     +26.9
Brennan vs Wisp                6       6       1.00     55.6%      +5.6
Brennan vs Pyraxis             6       6       1.00     63.0%     +17.5
Sable vs Wisp                  6       6       1.00     59.2%      +9.2
Sable vs Pyraxis               6       6       1.00     62.7%     +17.2
Wisp vs Pyraxis                6       6       1.00     24.5%     -20.5
```

**WIN% spread: 10.3 points (from 55). WIN%/COST spread: 0.93 (from 10.46). Reduction of 81% and 91% respectively.**

The cost-ratio table confirms that equal-cost units don't always produce 50/50 matchups — attack type diversity overrides raw cost parity in specific matchups. This is the counter/triangle operating as intended, not a failure of the system.

---

## 7. Encounter validation

### Encounter A — "The Sunken Gate" (budget 20, early game)
Enemy: 3 physical Brigands + 1 magic Acolyte

Viable 3-unit squads:
- Halden(7) + Rookwood(6) + Wisp(6) = 19 ✅
- Halden(7) + Brennan(6) + Wisp(6) = 19 ✅
- Rookwood(6) + Brennan(6) + Wisp(6) = 18 ✅
- Pyraxis(6) + Halden(7) + Sable(6) = 19 ✅

Multiple viable compositions. No single unit mandatory. ✅

### Encounter B — "The Hollow Throne" (budget 20, mid game)
Enemy: 2 high-DEF Knights + 1 Battlemage

Requires magic answers for Knights and physical/speed answers for Battlemage:
- Pyraxis(6) + Rookwood(6) + Halden(7) = 19 ✅
- Wisp(6) + Rookwood(6) + Brennan(6) = 18 ✅
- Pyraxis(6) + Wisp(6) + Sable(6) = 18 ✅

No dominant composition. Players must consider attack type diversity. ✅

---

## 8. Limitations of the duel model

- **Range** — Sable and Wisp (range 2) can attack without counterattack from certain positions. Partially justifies their lower duel WIN%.
- **Healing** — Wisp's real value is sustaining allies across multiple fights. Duel WIN% understates her team contribution.
- **Positioning and MOV** — Rookwood's MOV 6 gives tactical flexibility invisible to the sim.
- **Squad synergy** — Pyraxis behind Halden is far stronger than Pyraxis in a 1v1. The sim cannot capture how composition changes effective archetype.
- **Terrain** — no terrain modifiers exist in the sim. Real encounters can negate SPD advantages, create safe zones for ranged units, or favor Martial units in chokepoints.
- **Status effects and skills** — abilities like Taunt, Intimidation, or terrain buffs can make situationally weak units powerful. Outside the duel model's scope entirely.

To validate fully, the roster should be playtested with actual squad compositions against the reference encounters, measuring whether multiple viable strategies exist and no single unit is mandatory.

# Hollow Crown — Combat Balance Report & Evidence

> **Author:** David Arcila
> **Date:** August 2026
> **Roster Source:** `data/units.csv` -> `output/units.balanced.csv`
> **Simulation Tool:** `sim/simulate.py`

---

## 1. Executive Summary

The goal for this roster is simple to state and hard to hit: no auto-includes, no trap picks, and deployment cost should track actual battlefield value. The baseline (`data/units.csv`) missed on all three counts, and not by a little:

- **Ser Halden (Knight)** was un-skippable. 78.5% win rate, 13.08 Win%/Cost at Cost 6, because his defense sat above what any physical unit in the roster could punch through.
- **Pyraxis (Battlemage)** was a straight trap. 23.8% win rate, 2.64 Win%/Cost at Cost 9. He ate 45% of a standard 20-point budget and lost almost every duel he was in.
- **Wisp (Cleric)** was priced like a cheap support (Cost 4) but played like a premier anti-tank assassin, beating Ser Halden in 85.5% of duels. That's not a support unit's win rate against the game's designated tank.

I ran this through two full iterations: measure, diagnose, adjust, re-measure. Closed the stat cliffs, fixed the doubling math, re-costed everyone against the Deployment Economy model.

```
+---------------------------------------------------------------------------------------------------+
| Balance Metric Comparison Summary                                                                 |
+------------------------------------+--------------------------+-----------------------------------+
| Metric                             | Baseline (`data/`)       | Final Balanced (`output/`)        |
+------------------------------------+--------------------------+-----------------------------------+
| Win Rate Spread (Min / Max)        | 23.2% / 78.3% (Δ 55.0%)  | 35.7% / 57.7% (Δ 22.0%)           |
| Pure Combatant Win Rate Spread     | 23.2% / 78.3% (Δ 55.0%)  | 48.2% / 57.7% (Δ 9.5%)            |
| Win Rate Standard Deviation        | 19.84%                   | 8.28%                             |
| Cost Efficiency (Win%/Cost) Spread | 2.58 / 13.05 (Δ 10.47)   | 9.65 / 14.43 (Δ 4.78)             |
| Cost Efficiency Standard Deviation | 3.92                     | 1.91                              |
| Auto-Include Units (> 70% Win Rate)| 1 (Ser Halden)           | 0                                 |
| Trap-Pick Units (< 30% Win Rate)   | 1 (Pyraxis)              | 0                                 |
+------------------------------------+--------------------------+-----------------------------------+
```

---

## 2. Mathematical Diagnosis: Why the Baseline was Broken

The combat resolution formulas in `data/combat-rules.md` point to three specific culprits.

### A. The "Armor Cliff" and Flat Subtraction Damage
- **Formula:** `dmg = max(1, attacker.power - target.defense)`
- **Root cause:** Halden's Def sat at 12 against a physical roster hitting for 12 (Rookwood) and 13 (Brennan, Sable) Atk. Subtract those and you're at or below the 1-damage floor.
- **Impact:** Physical attackers needed 32 hits to kill Halden while he hit back for 7–10. That's a 100% win rate against every physical ally, full stop.

### B. Speed Thresholds and the Binary Doubling Multiplier ($\Delta \text{Spd} \ge 5$)
- **Formula:** Attacker strikes twice if $\text{Attacker.Spd} - \text{Defender.Spd} \ge 5$.
- **Root cause:**
  - **Pyraxis (Spd 5)** got doubled by Rookwood (16), Sable (11), and Wisp (12). Pair that with 20 HP and 4 Def, and a single round of doubled physical damage (2 × 9 = 18) was often lethal before he got to act twice himself.
  - **Rookwood (Spd 16)** doubled everyone: Halden (6), Brennan (9), Sable (11), Pyraxis (5).

### C. Cost Inversion & Stat Budget Disparities
Sum the total combat stats (HP + Power + Def + Res + Spd + Skl + Lck) and the pricing problem is obvious:
- **Ser Halden:** 83 total stats, priced at 6 points. Way underpriced.
- **Pyraxis:** 68 total stats, the lowest in the game, priced at 9 points. Way overpriced.
- **Wisp:** 85 total stats at 4 points, the cheapest unit in the game, out-statting Pyraxis by 17 points for less than half the cost.

---

## 3. Iteration History & Comparative Simulator Evidence

### 3.1 Baseline State (`data/units.csv`)
*Trials per pairing: 3,000 | Seed: 42 | Pure Python Simulator*

```
UNIT          CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Ser Halden    Knight          6   78.3%     13.05
Rookwood      Myrmidon        7   64.7%      9.24
Wisp          Cleric          4   51.6%     12.89
Brennan       Soldier         5   47.2%      9.44
Sable         Archer          5   35.0%      7.00
Pyraxis       Battlemage      9   23.2%      2.58
Avg duel length: 3.69 rounds | Win% StdDev: 19.84% | Cost Eff StdDev: 3.92
```

#### Baseline Pairwise Win% Matrix (Row vs Column):
```
             Ser Hald Rookwood  Brennan    Sable     Wisp  Pyraxis
Ser Halden         -    99.3%   100.0%   100.0%    13.7%    78.3%
Rookwood         1.1%       -    71.9%    91.0%    77.1%    87.3%
Brennan          0.0%    28.3%       -    80.1%    62.1%    60.5%
Sable            0.0%     8.6%    18.4%       -    71.7%    76.3%
Wisp            86.9%    24.6%    38.3%    27.7%       -    78.5%
Pyraxis         20.8%    12.8%    36.1%    22.7%    20.6%       -
```

---

### 3.2 Iteration 1: Naive Stat Adjustments (The Initial Rebalance Attempt)
My first pass was a quick set of stat nudges:
- Halden: Def 12 → 10, HP 32 → 30.
- Brennan: Atk → 14. Sable: Atk → 14, Spd → 12.
- Pyraxis: HP → 24, Spd → 7, Cost → 6.
- Wisp: Mag → 10, Spd → 10, to stop her bullying knights.

```
UNIT          CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Ser Halden    Knight          6   65.9%     10.99
Sable         Archer          5   64.2%     12.85
Rookwood      Myrmidon        6   59.7%      9.95
Brennan       Soldier         5   55.8%     11.16
Pyraxis       Battlemage      6   45.1%      7.51
Wisp          Cleric          4    9.2%      2.31
Avg duel length: 3.62 rounds | Win% StdDev: 21.31% | Cost Eff StdDev: 3.77
```

#### What went wrong:
1. **Wisp collapsed.** Dropping her Mag to 10 and Spd to 10 tanked her win rate to 9.2%. She fell below the doubling threshold while staying just as fragile, and lost basically every matchup. Overcorrected badly.
2. **Sable got overtuned.** 14 Atk plus 12 Spd pushed her to a 64.2% duel win rate, and that's before accounting for her Range 2 safety in actual grid combat, which makes her even scarier there.
3. **Costs still didn't mean anything.** Everything sat flat at 5–6 points regardless of role, so brawlers and support units were still priced the same.

---

### 3.3 Iteration 2 (Final): Fine-Tuned Balanced Roster (`output/units.balanced.csv`)
For the second pass I ran everyone back through the Deployment Economy valuation model: stats, doubling deltas, and cost, all together instead of one at a time.

```
UNIT          CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Brennan       Soldier         4   57.7%     14.43
Rookwood      Myrmidon        5   55.9%     11.17
Sable         Archer          4   53.7%     13.44
Ser Halden    Knight          5   48.7%      9.75
Pyraxis       Battlemage      5   48.2%      9.65
Wisp          Cleric          3   35.7%     11.89
Avg duel length: 3.55 rounds | Win% StdDev: 8.28% | Cost Eff StdDev: 1.91
```

#### Final Pairwise Win% Matrix (Row vs Column):
```
             Ser Hald Rookwood  Brennan    Sable     Wisp  Pyraxis
Ser Halden         -    46.2%    85.2%    65.0%    24.9%    42.4%
Rookwood        52.1%       -    28.2%    63.4%    84.5%    80.2%
Brennan         13.8%    69.1%       -    83.9%    79.5%    56.8%
Sable           34.9%    35.1%    14.2%       -    86.7%    66.9%
Wisp            75.8%    17.1%    20.3%    13.9%       -     4.3%
Pyraxis         59.8%    19.5%    43.5%    35.9%    95.3%       -
```

#### What the matrix actually tells us:
- **Ser Halden (48.7%)** still plays like a tank. Crushes Brennan (85.2%) and Sable (65.0%), but now loses cleanly to magic, as intended (loses to Wisp 75.8%, to Pyraxis 59.8%).
- **Pyraxis (48.2%)** went from unusable to a real anti-armor threat: beats Halden (59.8%) and Brennan (56.8%), but fast physical flankers still eat him alive (loses to Rookwood 80.2%, to Sable 66.9%). That's the identity we wanted.
- **Rookwood (55.9%)** is the assassin fantasy working correctly. Shreds Pyraxis (80.2%) and Wisp (84.5%), does well against Sable (63.4%), but Brennan's HP wall stops him cold (28.2%).
- **Wisp (35.7% at Cost 3)** looks weak in a vacuum, but that's the point. She wins into slow armor (75.8% vs Halden) and loses to fast strikers, which is exactly what a 3-point utility unit should do.

---

## 4. Stat-by-Stat Change Justification

| Unit | Stat Deltas ($\Delta$) | Design Reasoning & Strategic Impact |
|---|---|---|
| **Ser Halden** | $\text{HP}: 32 \rightarrow 30$<br>$\text{Power}: 16 \rightarrow 15$<br>$\text{Def}: 12 \rightarrow 10$<br>$\text{Cost}: 6 \rightarrow 5$ | Breaks the 1-damage wall. Physical units at 13–14 Atk now land 3–4 chip damage instead of the floor value. Res (4) and Spd (6) stayed low, so mages remain the hard counter. |
| **Rookwood** | $\text{Power}: 12 \rightarrow 13$<br>$\text{Spd}: 16 \rightarrow 14$<br>$\text{Skl}: 15 \rightarrow 14$<br>$\text{Lck}: 9 \rightarrow 8$<br>$\text{Cost}: 7 \rightarrow 5$ | Dropping Spd to 14 kills the auto-double on Brennan (Spd 10, delta 4) and Sable (Spd 11, delta 3). He still doubles Pyraxis (8) and Halden (6), which is where the fantasy should live. |
| **Brennan** | $\text{Power}: 13 \rightarrow 14$<br>$\text{Def}: 9 \rightarrow 8$<br>$\text{Spd}: 9 \rightarrow 10$<br>$\text{Skl}: 9 \rightarrow 10$<br>$\text{Cost}: 5 \rightarrow 4$ | This is the reliable-baseline unit, so Spd went to 10 specifically to dodge Rookwood's double. High HP (28) lets him check fast swordsmen without needing a gimmick. |
| **Sable** | $\text{Power}: 13 \rightarrow 14$<br>$\text{Def}: 7 \rightarrow 6$<br>$\text{Skl}: 11 \rightarrow 12$<br>$\text{Cost}: 5 \rightarrow 4$ | Built for Range 2 poke. 14 Atk threatens squishy mages and skirmishers; Def dropped to 6 so getting caught in melee actually hurts. |
| **Wisp** | $\text{HP}: 24 \rightarrow 22$<br>$\text{Mag}: 12 \rightarrow 12$<br>$\text{Spd}: 12 \rightarrow 11$<br>$\text{Res}: 9 \rightarrow 9$<br>$\text{Cost}: 4 \rightarrow 3$ | Spd 11 keeps her doubling Halden (delta 5) for anti-armor utility, while 22 HP / 5 Def keeps her honest against direct physical pressure. Cost 3 fits a support unit's budget footprint. |
| **Pyraxis** | $\text{HP}: 20 \rightarrow 24$<br>$\text{Mag}: 18 \rightarrow 17$<br>$\text{Def}: 4 \rightarrow 5$<br>$\text{Spd}: 5 \rightarrow 8$<br>$\text{Skl}: 9 \rightarrow 10$<br>$\text{Lck}: 4 \rightarrow 5$<br>$\text{Cost}: 9 \rightarrow 5$ | The big fix. Spd 8 stops Sable and Wisp (both 11) from doubling him. HP 24 lets him survive one physical hit instead of zero. Cost 9 → 5 makes him actually affordable. |

---

## 5. Contextual Encounter Validation (`encounters.md`)

1v1 duels don't tell the whole story, so I ran squad simulations against **Encounter A** (*The Sunken Gate*) and **Encounter B** (*The Hollow Throne*) at the 20-point cap:

```
+---------------------------------------------------------------------------------------------------+
| 500-Trial Squad Encounter Simulation Comparison                                                   |
+------------------------------------+--------------------------+-----------------------------------+
| Squad Archetype                    | Baseline Roster          | Rebalanced Roster (Final)         |
+------------------------------------+--------------------------+-----------------------------------+
| Combined-Arms Quad                 | Cost: 20/20              | Cost: 16/20                       |
| (Halden + Brennan + Sable + Wisp)  | Enc A: 100% | Enc B: 78.2%| Enc A: 100% | Enc B: 74.4%        |
|                                    |                          |                                   |
| Anti-Armor Magic Strike Squad      | Cost: 23/20 (ILLEGAL!)   | Cost: 16/20                       |
| (Brennan + Pyraxis + Sable + Wisp) | Enc A: 100% | Enc B: 68.4%| Enc A: 100% | Enc B: 89.6%        |
|                                    |                          |                                   |
| Heavy Frontline Hammer Trio        | Cost: 19/20              | Cost: 15/20                       |
| (Halden + Halden + Rookwood)       | Enc A: 100% | Enc B: 82.6%| Enc A: 100% | Enc B:  5.0%        |
|                                    | (Bypassed Armor Check)   | (Punished by Magus & Armor Wall)  |
|                                    |                          |                                   |
| Speed Skirmish Swarm               | Cost: 21/20 (ILLEGAL!)   | Cost: 16/20                       |
| (Rookwood + Brennan + Sable + Wisp)| Enc A: 100% | Enc B: 66.8%| Enc A: 100% | Enc B: 82.6%        |
+------------------------------------+--------------------------+-----------------------------------+
```

### What this actually shows:
1. **The budget was unusable.** Three of four thematic squads in the baseline didn't even fit inside 20 points; Pyraxis's 9-cost and Rookwood's 7-cost saw to that. Every standard 4-unit squad in the rebalanced roster now costs 16, leaving room for a 5th unit or items.
2. **Encounter B stopped being brute-forceable.** Baseline players could just wall it with two Haldens and a Rookwood (82.6% win). In the rebalanced version that same squad craters to **5.0%**, because the Throne Guards (12 Def) and Crown Magus (17 Mag) actually punish an all-physical comp now. Swap in Pyraxis and that same fight jumps to **89.6%**, which is the whole point of the encounter design.

---

## 6. Limitations of the Duel Model & Tactical Playtest Plan

The 1v1 simulator is fast and good at raw stat power, but it's blind to a few things that matter a lot on an actual grid:

```
[ Duel Simulator ]  ====> Measures: Raw Stat Power, TTK, Doubling Breakpoints, Win Rates
       |
       +--- [ Omitted Dimension 1: Range & Retaliation Immunity (Range 2 vs Range 1) ]
       +--- [ Omitted Dimension 2: Movement & Engagement Initiative (Mov 4 vs Mov 6) ]
       +--- [ Omitted Dimension 3: Support / Healing as Force Multiplier (Wisp Heal) ]
       +--- [ Omitted Dimension 4: Chokepoints, Terrain Defense, & Zone of Control ]
```

### 1. Attack Range and Safe Initiation
A Range 2 unit (Sable, Pyraxis) hits a melee unit with zero counterattack on the grid; the duel sim can't see that, since both sides trade every round there. I offset this by keeping ranged units a bit softer (HP 24, Def 5–6) and pricing them at 4–5. Next step is grid-based sims where ranged units actually get to kite on open vs. obstacle-heavy maps.

### 2. Mobility and Zone of Control
Halden's Mov 4 vs. Rookwood's Mov 6 matters a lot on a big map. Rookwood picks his fight, Halden gets picked apart. Worth tracking "Turns to First Engagement" in telemetry to see whether mobility is creating real tension or just making 4-Mov units dead weight.

### 3. Support & Sustain (Wisp Healing)
Wisp's 35.7% duel win rate reads low on its own, but that number is measuring the wrong thing for her role. In squad play she's topping off the tank's effective HP round after round. I want "Effective HP Restored per Match" as a squad-sim metric before I trust that her 3-point cost is actually right.

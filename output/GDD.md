# Hollow Crown — System Design Document: The Deployment Economy

> **Document Version:** 1.0 (Post-Rebalance Core Systems Update)
> **System Owner:** David Arcila
> **Target Audience:** Systems Designers, Gameplay Engineers, Level Designers, QA
> **Associated Deliverables:** `data/combat-rules.md`, `output/units.balanced.csv`, `output/BALANCE_REPORT.md`

---

## 1. THE DESIGN INTENT SUMMARY

In **Hollow Crown**, most fights are decided at the deployment screen, not on the map. The **Deployment Economy** is the point-budget system that governs squad assembly and it's a formula that turns a unit's stats (HP, damage, speed thresholds, range, movement) into a deployment cost.

```
[ Unit Stat Profile & Range/Mov ] ---> [ Stat Valuation Model ] ---> [ Deployment Cost (3-5 pts) ]
                                                                             |
                                                                             v
[ Encounter Enemy Roster ] <------- [ Tactical Squad Assembly ] <--- [ 20-Point Budget Cap ]
```

---

###. Tactical Roles & Class Archetypes

Six roles, split across physical/magical damage and melee/ranged threat:

| Unit ID | Name | Class | Attack Type | Range / Mov | Tactical Archetype | Primary Role & Matchup Identity |
|---|---|---|---|---|---|---|
| `halden` | Ser Halden | Knight | Physical | 1 / 4 | Physical Anchor | Chokepoint controller. High HP & Def. Walls physical squishies; weak to magic and kiting. |
| `rookwood` | Rookwood | Myrmidon | Physical | 1 / 6 | Evasion Skirmisher | Flanker & mage-hunter. High Spd & Skl. Doubles slow units and lands frequent crits; weak to armor. |
| `brennan` | Brennan | Soldier | Physical | 1 / 5 | Frontline Generalist | Stable baseline bruiser. Balanced bulk and power. Reliable anchor with no catastrophic weaknesses. |
| `sable` | Sable | Archer | Physical | 2 / 5 | Ranged Artillery | Safe poke & anti-skirmisher. Attacks at 2-range with zero counterattack risk; vulnerable when cornered. |
| `wisp` | Wisp | Cleric | Magic | 2 / 5 | Sustain & Anti-Armor Utility | Support healer & magical skirmisher. Provides party sustain and magical chip vs low-Res armor. |
| `pyraxis` | Pyraxis | Battlemage | Magic | 2 / 5 | Anti-Armor Siege Cannon | High magical burst. Melts high-Def knights and soldiers from 2-range; vulnerable to fast melee rushdown. |

---

## 2. THE RULES (Deployment Economy Rules & Core Formulas)

### 2.1 Standard Squad Budget Rules
* **Standard Budget Cap:** 20 Deployment Points per standard encounter (e.g., *The Sunken Gate*, *The Hollow Throne*).
* **Squad Size Bounds:** Min 3 units, max 5.
* **Duplicates:** Unique hero roster by default. Where duplicates are allowed (mercenary/skirmish modes), the second copy costs +1 point — otherwise players just spam whichever unit is strongest.

### 2.2 The Stat-to-Cost Valuation Model
Deployment cost ($C$) comes out of a valuation formula that weighs combat power against tactical utility:

$$\text{Valuation Score } (V) = \frac{\text{Bulk Rating} \times \text{Offensive Rating}}{\text{Baseline Normalizer (100)}} \times \text{Utility Multiplier } (U)$$

#### Component Definitions:
1. **Bulk Rating ($\text{BR}$):**
   $$\text{BR} = \text{HP} \times \left(1 + \frac{\text{Def} + \text{Res}}{20}\right)$$
   Effective health against mixed damage types.

2. **Offensive Rating ($\text{OR}$):**
   $$\text{OR} = (\text{Power} \times \text{Hit Rate Factor}) \times (1 + \text{Crit Multiplier}) \times \text{Doubling Factor}$$
   - $\text{Power} = \text{Atk}$ (physical) or $\text{Mag}$ (magic).
   - $\text{Hit Rate Factor} \approx \frac{75 + \text{Skl} \times 2 - 20}{100}$ (against average target).
   - $\text{Doubling Factor} = 1.0 + 0.15 \times \max(0, \text{Spd} - 8)$.

3. **Utility Multiplier ($U$):**
   $$U = 1.0 + 0.10 \times (\text{Range} - 1) + 0.05 \times (\text{Mov} - 4) + \text{Support Bonus}$$
   - Range 2 skips melee retaliation entirely (+10%).
   - Mov 5–6 buys real positioning options (+5% per tile above 4).
   - Dedicated support/healing gets a flat +15%.

#### Cost Tier Calibration Table:

| Cost Tier | Point Cost | Target Win% in 1v1 Sim | Typical Role Profile | Rebalanced Roster Units |
|---|---|---|---|---|
| **Tier 1: Utility / Support** | **3 Points** | 30–40% (Duel) / High Squad Synergy | Healers, buffers, low-stat utility engines | `wisp` (Cleric, Cost 3) |
| **Tier 2: Core Line / Standard** | **4 Points** | 50–58% | Versatile generalists, balanced ranged archers | `brennan` (Soldier, Cost 4), `sable` (Archer, Cost 4) |
| **Tier 3: Heavy Specialists** | **5 Points** | 48–56% (Polarized Matchups) | Heavy physical tanks, crit skirmishers, siege mages | `halden` (Knight, Cost 5), `rookwood` (Myrmidon, Cost 5), `pyraxis` (Battlemage, Cost 5) |

---

## 3. KEY NUMBERS (Squad Archetypes & Budget Allocation)

At 20 points, a few distinct comps fall out naturally, each with its own failure mode:

```mermaid
graph TD
    Budget["20-Point Deployment Budget"]
    Budget --> A["Combined-Arms Quad (Cost 16-17)<br>1 Tank + 1 Bruiser + 1 Ranged + 1 Support"]
    Budget --> B["Anti-Armor Magic Core (Cost 16)<br>1 Battlemage + 1 Soldier + 1 Archer + 1 Cleric"]
    Budget --> C["Speed Skirmish Swarm (Cost 16)<br>1 Myrmidon + 1 Soldier + 1 Archer + 1 Cleric"]
    Budget --> D["Elite Heavy Trio (Cost 15)<br>1 Knight + 1 Myrmidon + 1 Battlemage"]
```

### Reference Squad Compositions:

```
+----------------------------------------------------------------------------------------------------+
| Archetype 1: Combined-Arms Quad (16 / 20 Points)                                                   |
| - Ser Halden (Knight, 5) + Brennan (Soldier, 4) + Sable (Archer, 4) + Wisp (Cleric, 3)            |
| - Playstyle: Halden holds the chokepoint, Brennan backs him up, Sable and Wisp work the rear.      |
| - Strength: Handles mixed physical/magic encounters without a bad matchup.                         |
+----------------------------------------------------------------------------------------------------+
| Archetype 2: Anti-Armor Strike Squad (16 / 20 Points)                                              |
| - Pyraxis (Battlemage, 5) + Brennan (Soldier, 4) + Sable (Archer, 4) + Wisp (Cleric, 3)           |
| - Playstyle: Burn down armored frontlines with magic before they close the gap.                    |
| - Strength: Wins Encounter B (Throne Guards) hard.                                                 |
+----------------------------------------------------------------------------------------------------+
| Archetype 3: Flanking & Infiltration Swarm (16 / 20 Points)                                       |
| - Rookwood (Myrmidon, 5) + Brennan (Soldier, 4) + Sable (Archer, 4) + Wisp (Cleric, 3)             |
| - Playstyle: 6/5 Mov lets you encircle and pick off mages and archers before they act.             |
| - Strength: Open maps with spread-out, high-value targets.                                         |
+----------------------------------------------------------------------------------------------------+
```

---

###. Campaign Scaling & Dynamic Budget Modifiers

Budgets grow as the campaign does:

1. **Escalating Encounter Budgets:**
   - Early Game (Prologue–Act 1): 16–20 pts, 3–4 units.
   - Mid Game (Act 2–3): 22–26 pts, 4–5 units, sub-class promotions come online.
   - Late Game (Act 4): 28–32 pts, 5–6 units with elite gear.

2. **Mission Modifiers:**
   - *Garrison Defense:* +4 pts, but you're locked to fortified deployment tiles.
   - *Infiltration/Ambush:* Budget drops to 14, max 3 units, all deployed units get +1 Mov.
   - *Bounty/High-Value Target:* Clear the map at ≤15 points for bonus gold and cosmetics.

---

###. Balancing Levers & Telemetry Metrics

Four numbers we actually watch:

```
[ Unit Pick Rate % ]        Target: 12% - 22% per unit
[ Squad Composition Spread ] Target: >= 6 distinct viable squads per encounter
[ Win% vs Cost Efficiency ] Target: Win%/Cost variance <= 2.5 across all units
[ Churn / Trap Indicator ]   Target: 0 units under 30% win rate or over 35% pick rate
```

### Primary Designer Levers:
- **Cost Nudge (±1 pt):** When a unit overperforms in 5v5 relative to its 1v1 valuation — a support unit is the usual case here.
- **Speed Adjustment (±1 spd):** The main lever for doubling thresholds ($\Delta \text{Spd} \ge 5$).
- **Defense/Resistance Nudge (±1 def/res):** Tunes damage without touching the physical/magic triangle.


## 4. Player Experience Goals
1. **No solved meta.** If one squad comp answers every encounter, the system has failed. Heavy anchors, skirmishers, and siege units need to feel like genuinely different tools, not tiers of the same tool.
2. **Terrain and matchup should matter.** Players should be checking map layout and enemy composition (physical armor vs. magic resistance) before they lock in a squad, not just picking their favorites every time.
3. **Cost should mean something.** A 5-cost unit is a specialist that wins hard in its lane and struggles outside it. A 3-cost unit is cheap utility you can always afford to bring. If a player can't feel that difference on the field, the pricing is wrong.
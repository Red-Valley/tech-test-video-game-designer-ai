# Hollow Crown — Class Type System

### Design Document


## 1. Overview

Hollow Crown's six starting classes each become their own **type**. A small set of type advantages layers on top of the existing duel resolution rules from `combat-rules.md`, giving every class a genuine identity beyond its raw stat block. Some units have a matchup they're specifically built to win, without inflating anyone into an unbeatable laydown.

This system is purely a **combat modifier layer**. It changes hit% and crit%, exactly like the existing formulas in `combat-rules.md`. It does not touch damage, HP, movement, or range — those remain governed entirely by each unit's own stats.


## 2. The Type Chart

| Attacker Class | Beats | Defender Class |
|---|---|---|
| Archer | beats | Myrmidon |
| Myrmidon | beats | Knight |
| Battlemage | beats | Myrmidon |
| Soldier | beats | Battlemage |

Every other class pairing (11 of the 15 possible combinations, including **Cleric**, which has no type relationships at all) is neutral, meaning it’s governed purely by the units' own stats, no modifier applied. Based on the raw stats the following relationships take shape:

| Attacker Class | Beats | Defender Class |
|---|---|---|
| Knight | beats | Archer |
| Archer | beats | Cleric |
| Cleric | beats | Knight |

### Reading the chart

- **Archer beats Myrmidon**: a precise shot punishes a charging duelist before it closes the distance.

- **Myrmidon beats Knight:** a fast, skilled swordsman finds the gaps in even the heaviest armor.

- **Battlemage beats Myrmidon:** raw arcane power overwhelms a lightly armored skirmisher who gets too close.

- **Soldier beats Battlemage**: disciplined, shielded infantry close the distance and outlast a glass-cannon caster's burst.

### Why Cleric has no type relationships

Not every class needs an offensive type advantage to have an identity. A support/utility class's value can come entirely from its stats and role rather than a chart entry. Cleric's own combat stats already give it a strong, well-defined edge over Knight-type armor (high `res` exploiting armor's typically low magic defense); formalizing that further into the type chart isn't necessary and risks over-tuning an already-decisive matchup.


## 3. The Modifier

When the attacker's class has a type advantage over the defender's class:

|  | Hit% | Crit% |
|---|---|---|
| Advantaged attacker | +10 | +6 |
| Disadvantaged attacker (attacking into a matchup it loses) | −10 | −6 |
| Neutral matchup | +0 | +0 |

These deltas apply **before** the existing clamps from `combat-rules.md`:

hit%  = clamp(75 + attacker.skl*2 - (target.spd*2 + target.lck) + type_delta_hit,  30, 100)

crit% = clamp(attacker.skl//2 + attacker.lck - target.lck//2 + type_delta_crit,     0,  50)

No other combat formula changes. Damage, doubling, and crit multiplier all resolve exactly as defined in `combat-rules.md`.


## 4. Design Intent

The chart is deliberately **not** a symmetric 6-node cycle where every class has exactly one type it beats and one it loses to. This is a considered choice: a type advantage is only assigned to a pairing where it does real work. Either correcting an existing skew in the unit's raw-stat matchups, or giving a class a deliberate, distinct identity it wouldn't otherwise have. Pairings where the raw stats already tell a good story on their own are left neutral rather than having a modifier layered on top for the sake of chart symmetry.

Three of the four edges (Archer > Myrmidon, Myrmidon > Knight, Battlemage > Myrmidon) directly address matchups where one class was structurally outperforming another beyond what its cost or role justified. The fourth (Soldier > Battlemage) is the one edge chosen to reinforce rather than correct. Their raw matchup runs close to even, and the edge exists to give Soldier a clear, intentional niche as the class's counter-caster answer, rather than being purely reactive to a balance problem.


## 5. Player-experience goal

This system strives to challenge the player when choosing a squad based on the encounter, as the game progresses the player will learn the different advantages and disadvantages of choosing certain units before each combat. Once the chosen squad is in play, the player has to strategically move the units to exploit the enemies type relationships. This expands on the strategic quality of the game in every stage, from the squad composition to the positioning during an encounter.

## 
## 6. Design Notes for Future Additions

- When a new class is added to the roster, evaluate any candidate type edge involving it against the current cast's actual matchup numbers before adding it to the chart. A type edge that looks thematically sensible can still create a laydown if it happens to compound an existing raw-stat advantage rather than counteract one (check both directions before committing).

- The chart doesn't require every class to have both an offensive and defensive relationship. A class can legitimately have zero type relationships (as Cleric does here) if its identity is already well established through its stats.

- This system is independent of movement, range, and positioning, those are governed entirely by each unit's own `mov`/`range` stats and any separate systems built around them. Do not conflate a class's type relationships with its mobility profile when tuning either one.

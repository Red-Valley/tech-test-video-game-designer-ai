# Hollow Crown Balance Report

## Balance target

This pass focuses on **Deployment Economy** under a 20-point budget.

Primary goals:
- remove obvious auto-includes,
- remove trap picks,
- keep class fantasy intact,
- align `cost` to expected battlefield value (not duel rate alone).

Cost bands used:
- `4-5`: specialist/support/budget picks
- `6-7`: core flexible picks
- `8-9`: premium impact with real opportunity cost

Artifacts used in this report:
- `output/units.baseline.csv`
- `output/units.iteration1.csv`
- `output/units.iteration2.csv`
- `output/units.balanced.csv`

## Baseline simulator results

Command:

`python sim/simulate.py --trials 5000 --seed 7`

| Unit | Class/Role | Cost | Win rate | Win%/cost |
|---|---|---:|---:|---:|
| Ser Halden | Knight anchor | 6 | 78.4% | 13.07 |
| Rookwood | Myrmidon duelist | 7 | 65.3% | 9.33 |
| Wisp | Cleric support mage | 4 | 51.2% | 12.79 |
| Brennan | Soldier core frontline | 5 | 46.6% | 9.32 |
| Sable | Archer ranged specialist | 5 | 35.0% | 7.00 |
| Pyraxis | Battlemage burst mage | 9 | 23.5% | 2.61 |

Quick read:
- **Auto-include risk:** Halden (too strong for cost 6)
- **Trap-pick risk:** Pyraxis (too weak for cost 9)
- **Likely duel-model mismatch:** Sable/Wisp (range + support context not modeled)

## Diagnosis by unit

- **Ser Halden:** dominant raw duel profile; underpriced at baseline.
- **Rookwood:** strong duelist; likely fair if premium-priced.
- **Brennan:** healthy centerline reference unit.
- **Sable:** low duel output, but ranged value is under-measured in 1v1.
- **Wisp:** support value is context-driven; duel signal alone can misprice.
- **Pyraxis:** premium cost with low output; clear baseline trap.

## Iteration 1: changes, results, learnings

### Changes made

- Halden cost `6 -> 8`
- Rookwood cost `7 -> 8`
- Wisp cost `4 -> 5`
- Sable cost `5 -> 4`
- Pyraxis `hp 20 -> 22`, `spd 5 -> 7`, `cost 9 -> 7`
- Brennan unchanged

### Results

Command:

`python sim/simulate.py --units output/units.iteration1.csv --trials 5000 --seed 7`

| Unit | Cost | Win rate | Win%/cost |
|---|---:|---:|---:|
| Ser Halden | 8 | 77.8% | 9.72 |
| Rookwood | 8 | 65.0% | 8.13 |
| Wisp | 5 | 48.5% | 9.70 |
| Brennan | 5 | 45.9% | 9.19 |
| Pyraxis | 7 | 35.2% | 5.03 |
| Sable | 4 | 27.6% | 6.90 |

### Learnings

- Cost repricing flattened top-end efficiency quickly.
- Pyraxis improved but still lagged for intended role.
- Halden still needed stronger opportunity-cost pressure.

## Iteration 2: changes, results, learnings

### Changes made (from Iteration 1)

- Halden cost `8 -> 9`
- Pyraxis `hp 22 -> 24`, `def 4 -> 5`, `cost 7 -> 6`
- Others unchanged to avoid overcorrection

### Results

Command:

`python sim/simulate.py --units output/units.iteration2.csv --trials 5000 --seed 7`

| Unit | Cost | Win rate | Win%/cost |
|---|---:|---:|---:|
| Ser Halden | 9 | 72.0% | 8.00 |
| Rookwood | 8 | 63.4% | 7.93 |
| Wisp | 5 | 48.5% | 9.71 |
| Brennan | 5 | 45.8% | 9.15 |
| Pyraxis | 6 | 42.7% | 7.11 |
| Sable | 4 | 27.6% | 6.91 |

### Learnings

- Cost-first tuning corrected the worst baseline pricing errors without exploding stat edits.
- Remaining spread indicated room for one final conservative pass focused on economy flattening.

## Final roster rationale

Final values are stored in `output/units.balanced.csv`.

- **Halden (9):** premium anchor with real roster trade-off.
- **Rookwood (7):** strong duelist in the core-flex band, not a mandatory premium.
- **Brennan (5):** stable baseline core unit.
- **Sable (4):** budget specialist; duel weakness accepted due to ranged context.
- **Wisp (6):** support mage priced above baseline to reflect efficiency.
- **Pyraxis (6):** viable battlemage with moderated fragility and fairer access cost.

Final validation (`python sim/simulate.py --units output/units.balanced.csv --trials 5000 --seed 7`):

| Unit | Cost | Win rate | Win%/cost |
|---|---:|---:|---:|
| Ser Halden | 9 | 68.1% | 7.57 |
| Rookwood | 7 | 51.8% | 7.40 |
| Pyraxis | 6 | 49.1% | 8.19 |
| Wisp | 6 | 49.0% | 8.16 |
| Brennan | 5 | 44.7% | 8.95 |
| Sable | 4 | 37.2% | 9.31 |

## Encounter budget sanity check

The final economy enables multiple valid 20-point constructions:

- `Halden (9) + Brennan (5) + Wisp (6) = 20`
- `Rookwood (7) + Brennan (5) + Wisp (6) = 18`
- `Rookwood (7) + Pyraxis (6) + Brennan (5) = 18`
- `Halden (9) + Rookwood (7) + Sable (4) = 20`

## Optional feature added: RPG Squad Synergy Advisor

To improve iteration readability for design decisions, a lightweight Canvas feature was added on top of the required outputs.

Feature behavior:

- evaluates valid 20-point squads from the edited roster,
- highlights red/yellow composition risks with tags such as `-NoSupport`, `-NoPhyDamage`, `-NoRangedPressure`,
- highlights positive coverage tags such as `+HasSupport` and `+DualDamage`,
- labels each squad as `Stable`, `Situational`, or `High Risk` using warning-count logic.

Why this is rule-friendly:

- It remains downstream of the provided duel simulator, not a replacement for it.
- It addresses known duel-model blind spots by exposing party-level role coverage.
- It helps designers understand "what changed and why" without adding heavy new systems.

Outcome:

- Faster iteration review in Window 3.
- Clearer communication for reviewers about party viability beyond raw duel win rate.

## Reviewer access notes

To ensure the optional Squad Synergy Advisor is reviewable in different environments:

- **Cursor review path:** open the Canvas and go to Window 3 (`RPG Squad Synergy Advisor`).
- **GitHub-only review path:** use the exported `*.md` summary for auditable comparison and the exported `*.html` visual report (print to PDF if needed).
- The core assessment evidence remains fully available in `/output/` even without opening Canvas.

## Limitations of the duel simulator

Not modeled:
- movement/pathing (`mov`),
- range zoning (`range`) in map context,
- terrain/choke/objective play,
- healing priorities and support action economy,
- focus fire and squad sequencing.

So duel metrics are treated as a **signal**, not a full truth model.

## Next validation steps

- Add encounter-level testing using `data/encounters.md`.
- Track team metrics (clear speed, unit survival, contribution by role).
- Run short human playtests to validate Sable/Wisp feel and perceived fairness.


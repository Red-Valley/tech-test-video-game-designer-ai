# Submission

- **Name: Jose David Yepes**
- **Email:jdyepes@hotmail.com**
- **Time spent:4 hours**

## What I designed

- Core system: **Deployment Economy** for Hollow Crown's 6-unit roster.
- Goal: align deployment `cost` with expected battlefield value while preserving class fantasy and avoiding auto-includes/trap picks.
- Scope: balance pass with evidence from simulator + documented limitations of duel-only modeling.
- Supporting feature: repo-tracked Cursor Canvas (`canvases/hollow-crown-balance-lab.canvas.tsx`) for readable iteration analysis, buff/nerf comparison, and RPG squad-risk tagging.

## Key balance changes (and why)

- **Halden:** repriced to premium (`cost 6 -> 9`) and trimmed (`hp 32 -> 30`, `atk 16 -> 14`) to keep anchor identity with real opportunity cost.
- **Rookwood:** moved to core-flex (`cost 7`, `atk 11`) to reduce premium overload while preserving duelist role.
- **Brennan:** kept as centerline benchmark (`cost 5`) to stabilize comparisons.
- **Sable:** shifted to budget specialist (`cost 4`, `atk 14`) without forcing duel parity (range is under-modeled in 1v1).
- **Wisp:** repriced from undercosted support (`cost 4 -> 6`) to reflect reliability and utility.
- **Pyraxis:** moved out of trap territory (`cost 9 -> 6`, `hp 24`, `def 6`) while retaining battlemage risk profile.

## How to reproduce my results

```bash
python sim/simulate.py --trials 5000 --seed 7
python sim/simulate.py --units output/units.iteration1.csv --trials 5000 --seed 7
python sim/simulate.py --units output/units.iteration2.csv --trials 5000 --seed 7
python sim/simulate.py --units output/units.balanced.csv --trials 5000 --seed 7
```

## AI usage summary

- Which AI tool(s) were used and why: Cursor AI for iterative diagnosis/proposals/document drafting; simulator runs were used for verification.
- Where AI suggestions were accepted: cost-first repricing strategy, conservative multi-pass adjustment flow, and structured documentation scaffolding.
- One AI suggestion that was rejected and why: "buff Sable toward ~50% duel win rate" was rejected because duel rules under-measure ranged positional value; kept specialist role with pricing-based correction.

## Trade-offs

- Prioritized explainable, conservative changes over aggressive normalization.
- Accepted that final duel win rates are not forced to 50% because tactical RPG value includes non-duel factors (range/support/positioning).
- Chose cost adjustments first, then minimal stat edits, to preserve class identity.
- Added optional Canvas-based readability features without changing core combat rules.
## Optional reviewer notes

- Cursor Canvas available at: `canvases/hollow-crown-balance-lab.canvas.tsx`
- If reviewer is not using Cursor, use exported `.md` and `.html -> PDF` artifacts from Window 3.

## Checklist

- [x] `output/GDD.md` — one core system, scoped to combat
- [x] `output/units.balanced.csv` — rebalanced roster
- [x] `output/BALANCE_REPORT.md` — diagnosis + >=2 iterations + before/after sim output
- [x] `output/DESIGN_AI_WORKFLOW.md` — how AI was used and validated
- [x] `output/units.baseline.csv` included
- [x] `output/units.iteration1.csv` included
- [x] `output/units.iteration2.csv` included
- [x] No unit is an obvious auto-include or trap pick in final pass

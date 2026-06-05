# Hollow Crown GDD - Deployment Economy

## Design intent

Deployment cost represents expected battlefield value, not just duel strength. The economy should make roster-building a strategic choice where each selected unit has a role-based justification and each omitted unit carries an opportunity cost.

## Player experience goal

Players should feel they are solving a tactical budget puzzle each mission:

- Expensive units feel impactful.
- Cheap units feel purpose-built, not weak filler.
- Multiple 20-point squads feel viable for different encounter problems.
- No single unit feels mandatory in every composition.

## Core rules

- Player builds squads under a fixed deployment budget (target baseline: 20).
- Every unit has a deployment cost reflecting expected value across:
  - Combat output
  - Survivability
  - Tactical utility (range, support, role fit)
- Cost is a balancing lever equal in importance to raw stats.
- A unit may be strong in one axis and still be fair if costed correctly.

## Cost bands

- **4-5 (specialist/support/budget)**  
  Narrow strengths, role-dependent utility, or context-heavy value.
- **6-7 (core flexible)**  
  Reliable picks that fit many squads without dominating draft decisions.
- **8-9 (premium impact)**  
  High influence units that must impose meaningful roster trade-offs.

## Balance targets

- No obvious auto-include by value-per-cost.
- No trap pick that is consistently inferior at its price.
- Maintain role identity and class fantasy.
- Keep efficiency spread directionally flatter after tuning, while accepting that duel tools under-measure some tactical value.

## Unit role expectations

- **Knight (Ser Halden)**: Premium frontline anchor, high stability under pressure.
- **Myrmidon (Rookwood)**: Core duelist/skirmisher, excels in tempo and clean picks.
- **Soldier (Brennan)**: Core frontline baseline, steady and efficient generalist.
- **Archer (Sable)**: Budget ranged specialist; duel output is not sole value indicator.
- **Cleric (Wisp)**: Core support mage priced for reliability; utility extends beyond direct 1v1 wins.
- **Battlemage (Pyraxis)**: Core burst threat with manageable fragility and clear counterplay.

## Validation method

1. Measure baseline duel output (`5000` trials, fixed seed) for comparability.
2. Diagnose pricing and role mismatch, not only raw win-rate spread.
3. Apply conservative changes (cost-first, then minimal stat edits).
4. Re-simulate and compare deltas by win rate and win%/cost.
5. Confirm 20-point composition diversity using budget sanity checks.
6. Document simulator blind spots and avoid overfitting to duel metrics.

## Final implementation snapshot

Current approved roster values (`output/units.balanced.csv`):

- Ser Halden: `cost 9`, `hp 30`, `atk 14`
- Rookwood: `cost 7`, `atk 11`
- Brennan: `cost 5` (baseline reference unit)
- Sable: `cost 4`, `atk 14`
- Wisp: `cost 6`
- Pyraxis: `cost 6`, `hp 24`, `def 6`

Economic read:

- **Premium slot**: Halden (`9`) is powerful but creates clear opportunity cost.
- **Core band**: Rookwood/Wisp/Pyraxis (`6-7`) provide distinct strategic paths.
- **Budget picks**: Brennan/Sable (`4-5`) remain composition tools, not universal best picks.

## 20-point squad examples

- `Halden (9) + Brennan (5) + Wisp (6) = 20` (anchor + stable core)
- `Halden (9) + Rookwood (7) + Sable (4) = 20` (double-threat + ranged support)
- `Rookwood (7) + Pyraxis (6) + Brennan (5) = 18` (tempo + burst under budget)

These examples intentionally leave room for multiple valid solutions rather than a single solved lineup.

## Optional feature: RPG Squad Synergy Advisor

To support designer-facing readability (without replacing core simulator evidence), the workflow adds a lightweight party-level advisor in Canvas.

What it shows:

- recommended squads within the 20-point budget,
- explicit warning tags (for example `-NoSupport`, `-NoPhyDamage`, `-NoRangedPressure`),
- explicit strength tags (for example `+HasSupport`, `+DualDamage`),
- and a plain verdict (`Stable`, `Situational`, `High Risk`) based on composition gaps.

Why it works with the rules:

- It does not invent new combat formulas or override duel outputs.
- It uses existing roster and role signals from the provided rules context.
- It translates known simulator blind spots (support, coverage, formation roles) into readable composition warnings.

Why it feels RPG:

- It evaluates party identity, not only unit-vs-unit math.
- It communicates strengths/weaknesses with quick visual tags similar to RPG loadout diagnostics.
- It supports tactical decision-making language designers and players already use ("this party lacks support", "this party has no magic coverage").

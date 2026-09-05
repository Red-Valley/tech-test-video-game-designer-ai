# Hollow Crown — Deployment Economy System
**Module:** Squad Building & Unit Cost
**Status:** Iteration 2 (Live) — see `BALANCE_REPORT.md` for validation
**Owner:** Systems & Game Balance Design

---

## 1. Design Intent & Player Experience Goals

The deployment economy exists to make **every squad-building decision a trade-off**, not a formality. Concretely:

- **No auto-includes.** No unit should be strictly correct to bring regardless of matchup or budget remaining. (Baseline Ser Halden at Cost 6 / 78.7% WR was the textbook violation — see `BALANCE_REPORT.md §1`.)
- **No trap picks.** No unit should be strictly incorrect to bring at its listed cost. (Baseline Pyraxis at Cost 9 / 23.2% WR was the textbook violation.)
- **Cost communicates power, not flavor.** A unit's price tag should be a legible signal of its realized combat value — what it actually does at the table, not its raw stat total, its narrative role, or its rarity.
- **A 20-point budget should produce meaningful squad shapes.** Costs are banded (currently 5–8 across the roster) so that a 20-point budget yields 2–4 unit squads with real composition choices (e.g., "one expensive anchor + two cheap flex picks" vs. "three balanced mid-cost units"), not a single dominant N-unit configuration.
- **Class identity is a constraint on balance, not a casualty of it.** Pyraxis must remain the roster's glass cannon; Halden must remain its physical tank. Cost and stat changes correct *degree*, not *role*.

The target operating band, validated empirically in Iteration 2, is **42–57% 1v1 duel win rate** and a **WIN%/COST spread under ~2.5** across the roster (down from a baseline spread of 10.54 — see `BALANCE_REPORT.md §2`).

---

## 2. Core Rules & Mathematical Cost Formula

### 2.1 Design logic

`cost` is derived from a unit's **realized combat value against a generic opponent**, not its raw stat budget. Two units with identical stat totals can carry wildly different real value depending on whether they clear hard thresholds the combat rules define — most importantly the **±5 `spd` doubling gap** in `combat-rules.md`. The formula therefore treats speed as a **step function**, not a linear input, because the simulator itself does.

Three properties are load-bearing and intentional:

| Design choice | Why |
|---|---|
| `SPD_MULT` / `INC_DBL` are hard `2.0×` thresholds, not smooth curves | The combat rules make doubling a binary `if (gap ≥ 5)`. Smoothly scaling the cost impact of `spd` would misprice every unit sitting near the cliff — this is exactly the failure mode that made baseline Pyraxis a trap (spd 5, doubled by 3 of 5 opponents, doubling no one). |
| `CVS = DPS_out × EHP`, not a weighted sum | Damage output only has value if the unit survives to deliver it. Multiplication enforces "dead units deal zero realized damage regardless of how hard they hit"; addition would let a glass cannon's burst mask its fragility in the cost. |
| Final cost uses `sqrt(CVS)`, not linear `CVS` | CVS spans roughly a 5× range across the roster (~55 to ~260 in Iteration 1). A 20-point budget needs costs compressed into a tight, interesting band (currently 5–8); square-root compression preserves *ranking* while fitting that granularity. This is a deliberate tuning choice, revisited if playtesting shows over-compression at the top end. |

### 2.2 The formula

Computed per-unit against **roster-average stats** as a stand-in "generic opponent":

```
EP        = max(1, power(u) − opposing_defense_avg)              # effective power vs an average target
HIT       = clamp(75 + skl*2 − (avg_spd*2 + avg_lck), 30, 100) / 100
CRIT_MULT = 1 + 2 * clamp(skl//2 + lck − avg_lck//2, 0, 50) / 100 # crit adds +2x dmg on proc
SPD_MULT  = 2.0 if (u.spd − avg_spd) >= 5 else 1.0                # doubling THRESHOLD, not a slope

DPS_out   = EP * HIT * CRIT_MULT * SPD_MULT

# --- survivability, symmetric logic from the defender's seat ---
INC_DMG   = 0.5*max(1, avg_atk − u.def) + 0.5*max(1, avg_mag − u.res)  # blended physical/magic threat
INC_HIT   = clamp(75 + avg_skl*2 − (u.spd*2 + u.lck), 30, 100) / 100
INC_DBL   = 2.0 if (avg_spd − u.spd) >= 5 else 1.0                # vulnerability to being doubled
DPS_in    = INC_DMG * INC_HIT * INC_DBL

EHP       = u.hp / DPS_in                # rounds this unit survives an "average" attacker
CVS       = DPS_out * EHP                # Combat Value Score = total expected damage over its own lifetime

cost      = round(k * sqrt(CVS))         # k calibrated once against a known-good reference roster
```

**Stat weighting summary** (what each stat buys in this formula, and why):

| Stat | Where it acts | Weighting behavior |
|---|---:|---|
| `hp` | `EHP` numerator | Linear — flat bulk is a linear resource, unlike speed or defense which interact with opponent stats non-linearly. |
| `atk` / `mag` | `EP` / `INC_DMG` | Linear power input, but clipped through `max(1, …)` — the damage-floor mechanic means marginal `atk`/`mag` above an opponent's `def`/`res` has diminishing realized value once the opponent is already taking floor damage, and *zero* marginal value once you're already floored against you. |
| `def` / `res` | `INC_DMG` | Directly reduces incoming damage; interacts with the `max(1, …)` floor exactly like `atk`/`mag` does from the other side — this is why `def` above an attacker's `atk` is disproportionately strong (it doesn't just reduce damage, it can floor it). |
| `spd` | `SPD_MULT` / `INC_DBL` | **Step function**, not linear — the single highest-leverage stat in the formula because it can double a unit's realized output or halve its effective survivability the instant it crosses the ±5 gap. Priced accordingly: a `spd` change near the threshold has outsized cost impact vs. the same nominal change far from it. |
| `skl` | `HIT`, `CRIT_MULT` | Multiplies through both accuracy and crit chance — compounds with `atk`/`mag`, so it's worth more on units that already have power to convert into damage, and worth little on units that don't (see Pyraxis, baseline: `mag 18` couldn't matter behind `skl 4`). |
| `lck` | `CRIT_MULT`, `HIT`/`INC_HIT` | Smallest single-stat weight; a "polish" lever rather than a headline one. |

### 2.3 Known limitation — formula vs. simulator

The formula uses a **single "average opponent"** abstraction for both offense and defense. It cannot see pairwise, matchup-specific effects: the exact ±5 `spd` gap against *this specific* opponent (not the roster average), integer damage-floor cliffs against a specific `atk`/`def` pair, or crit variance in a live matchup. Empirically (Iteration 2), the formula's predicted costs diverged meaningfully from the sim-validated final costs — it flattened Rookwood, Sable, Pyraxis, and Wisp into a narrow 3–4 cost band and priced Halden and Brennan identically, which the round-robin duel matrix does not support.

**Ruling:** the formula is a **first-pass cost generator** for new units — fast, closed-form, good for an initial guess and for sanity-checking direction/magnitude. It is **not** a substitute for the simulator. Per the immutable-constraints principle, `simulate.py` running against `combat-rules.md` is the final arbiter of any cost or stat change. See `DESIGN_AI_WORKFLOW.md §4` for the specific divergence case.

### 2.4 Proposed extension — range premium (untested)

Range (`range` stat, 1 for melee / 2 for Sable, Wisp, Pyraxis) is **not simulated** by the 1v1 duel model — `combat-rules.md`'s resolution math has no positional component. Iteration 2 corrected the ranged units' overperformance entirely through stat trims (`skl`, `mag`, `spd`) precisely *because* the duel sim cannot validate a cost-based range premium; a stat trim can be checked, a cost surcharge for range cannot.

For future iterations balancing new ranged units, a **multiplicative range premium** is proposed as an extension to the formula above:

```
RANGE_MULT = 1 + 0.12 * (u.range − 1)     # placeholder coefficient — NOT sim-validated
cost       = round(k * sqrt(CVS) * RANGE_MULT)
```

**This is flagged, not adopted.** It has no empirical backing from `simulate.py` (which cannot see range at all) and must be validated against actual grid-based playtests or a positional simulator extension before being written into the live formula. Treat it as a documented hypothesis, not a rule.

---

## 3. Squad Building Mechanics & Budget Constraints

- **Budget:** 20 points per squad.
- **Current roster costs (Iteration 2, live):**

  | Unit | Class | Cost |
  |---|---|---:|
  | Ser Halden | Knight | 8 |
  | Rookwood | Myrmidon | 7 |
  | Pyraxis | Battlemage | 7 |
  | Brennan | Soldier | 6 |
  | Sable | Archer | 6 |
  | Wisp | Cleric | 5 |

- **Composition implication:** at current costs, a 20-point budget supports squads such as 2 anchors + 1 flex (8+8+? does not fit; realistic shapes are e.g. Halden + Brennan + Wisp = 19, or Rookwood + Pyraxis + Sable = 20, or three mid-cost units + remainder). This prevents a single dominant N-unit configuration **at the 1v1 duel level**, which the roster-wide WIN%/COST spread (2.19, `BALANCE_REPORT.md §2`) confirms.
- **Known open degeneracy — cost does not yet price squad-level type/speed coverage.** Squad-level validation against Encounters A/B/C **was executed** (`BALANCE_REPORT.md §4`, via `sim/simulate_encounters.py`) and confirms the economy at the duel level but does **not** confirm it at the squad level. Monotone physical spam (Brennan ×3, 18pt) is correctly hard-countered (0.0% in Encounter B, 11.1% in Encounter C). However, monotone magic + high-speed-safety spam (**Wisp ×4, 20pt — the roster's cheapest unit**) is not countered at all: **99.9%** win rate in Encounter B and **59.1%** in Encounter C, outperforming every curated 20-point squad tested in both. This is a genuine, unresolved gap: the current CVS/cost formula prices a unit against a single average opponent and has no term for a squad's collective defensive-type coverage or collective speed-threshold safety against a specific enemy force — properties that only exist at the squad level.
- **Status: open, not closed.** This finding should gate final roster sign-off, not be read as already resolved by the duel-level cost spread above. Candidate fixes (not yet adopted): a squad-composition constraint (e.g., a duplicate-unit cap), or an extension to the cost formula that charges for defensive-type coverage and/or speed-threshold safety relative to a reference enemy band. See `BALANCE_REPORT.md §4.3` for the full mechanical breakdown and recommended next steps.
- **No unit may be deployed below its listed cost** regardless of stat changes made in future balance passes; cost changes are the mechanism for economy correction, stat changes are the mechanism for identity/role correction. Keep these levers separate in future iterations, per the "cost vs. stats" distinction established in Iteration 2 (Brennan was corrected on cost alone; Sable and Pyraxis were corrected on stats alone).
- **Support/utility units are explicitly under-modeled by this economy.** Wisp's healing has no representation in the 1v1 duel score that underlies both `WIN%` and the CVS formula. Do not push Wisp's duel WIN% up via pure stat buffs to "fix" a perceived duel underperformance — this risks overpricing a support unit for a metric that isn't measuring its actual job. See `BALANCE_REPORT.md §5` (Model Limitations).
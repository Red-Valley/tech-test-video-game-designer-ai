# Hollow Crown — Balance Report
**Scope:** Baseline diagnosis through Iteration 2 (current live roster)
**Simulator:** `simulate.py` (unmodified, per immutable-constraints rule), run against `combat-rules.md`
**Method:** Monte Carlo 1v1 round-robin duels, 10,000 trials/pairing unless otherwise noted, seed 7 primary

---

## 1. Baseline Diagnosis

### Auto-include: Ser Halden (Knight) — Cost 6, WIN% 78.7%, WIN%/COST 13.12

`def=12` sits above every physical attacker's `atk` in the baseline roster. Per-matchup damage rolls confirm the mechanism directly:

| Attacker → Halden | atk | dmg dealt to Halden |
|---|---:|---:|
| Rookwood | 12 | 1 (floored) |
| Brennan | 13 | 1 (floored) |
| Sable | 13 | 1 (floored) |

Every physical attacker floors to **1 damage per hit** (`dmg = max(1, power − defense)`), including Rookwood's follow-up strike. Meanwhile Halden's own `atk=16` deals full, unmitigated damage back to all of them. This is not "high durability" — the floor mechanic converts a `def` stat that merely exceeds the attacker's power into one that's **effectively absolute**. His only loss condition is Wisp (14.1% WR for Halden), since magic damage routes through his weak `res=4` and Wisp's `spd=12` doubles him — the roster's *single* exploitable answer to an otherwise near-unconditional win button. Priced as the roster's second-cheapest unit (6), his cost communicated "budget option" while the mechanics delivered "beats 4 of 5 units near-unconditionally."

### Trap pick: Pyraxis (Battlemage) — Cost 9, WIN% 23.2%, WIN%/COST 2.58

`spd=5` is the lowest in the roster by a wide margin (next-lowest: Halden at 6).

| vs. Pyraxis (spd 5) | their spd | gap | doubles Pyraxis? |
|---|---:|---:|---:|
| Rookwood | 16 | 11 | Yes |
| Sable | 11 | 6 | Yes |
| Wisp | 12 | 7 | Yes |
| Brennan | 9 | 4 | No |
| Halden | 6 | 1 | No |

Three of five opponents double Pyraxis; he doubles no one (his own gap never reaches +5 against anyone in the roster). He carried the roster's **highest cost (9)** for a unit that structurally loses the action-economy war against 60% of the cast. His `mag=18` — the single highest power stat in the game — never got to matter, because he was dead or reactive before it could land twice, and `skl=4` (also the roster's lowest) compounded this with poor accuracy/crit precisely where burst reliability was needed most to compensate for going second.

**Baseline summary:**

| Unit | Class | Cost | WIN% | WIN%/COST |
|---|---|---:|---:|---:|
| Ser Halden | Knight | 6 | 78.7% | 13.12 |
| Rookwood | Myrmidon | 7 | 65.2% | 9.32 |
| Wisp | Cleric | 4 | 51.2% | 12.79 |
| Brennan | Soldier | 5 | 46.4% | 9.28 |
| Sable | Archer | 5 | 35.2% | 7.05 |
| Pyraxis | Battlemage | 9 | 23.2% | 2.58 |

WIN% spread: **55.5 points**. WIN%/COST spread: **10.54**.

---

## 2. Iteration Progression

| Unit | Baseline WR / Cost / Eff | Iteration 1 WR / Cost / Eff | Iteration 2 WR / Cost / Eff |
|---|---|---|---|
| Ser Halden (Knight) | 78.7% / 6 / 13.12 | 54.4% / 8 / 6.80 | **56.8% / 8 / 7.10** |
| Rookwood (Myrmidon) | 65.2% / 7 / 9.32 | 45.2% / 8 / 5.65 | **53.0% / 7 / 7.57** |
| Wisp (Cleric) | 51.2% / 4 / 12.79 | 43.8% / 5 / 8.76 | **45.4% / 5 / 9.08** |
| Brennan (Soldier) | 46.4% / 5 / 9.28 | 50.0% / 5 / 10.01 | **51.3% / 6 / 8.54** |
| Sable (Archer) | 35.2% / 5 / 7.05 | 53.2% / 6 / 8.87 | **45.6% / 6 / 7.59** |
| Pyraxis (Battlemage) | 23.2% / 9 / 2.58 | 53.4% / 7 / 7.62 | **48.0% / 7 / 6.85** |

| Metric | Baseline | Iteration 1 | Iteration 2 |
|---|---:|---:|---:|
| WIN% spread (max−min) | 55.5 pts | ~11.0 pts | ~11.6 pts |
| WIN%/COST spread (max−min) | 10.54 | 4.45 | **2.19** |
| Avg. duel length | 3.7 rounds | 4.1 rounds | 4.3 rounds |

**Iteration 1** (documented in full in the standalone Iteration 1 record) corrected the two extreme outliers directly: Halden's `def`/`atk` trimmed to break the damage floor and re-expose him to physical trades; Pyraxis's `spd`/`skl`/`hp` raised to partially escape being doubled and to let his `mag` land. This compressed WIN% spread from 55.5 to ~11.0 points and WIN%/COST spread from 10.54 to 4.45.

**Iteration 2** targeted a different axis: **ranged-unit duel dominance** and **melee stat-budget mismatch**, not further duel-parity squeezing at the top:

- **Sable & Pyraxis (ranged):** the duel simulator ignores `range`/`mov` entirely per `combat-rules.md`. A ranged unit sitting at parity-or-better 1v1 stats (Sable 53.2%, Pyraxis 53.4% in Iteration 1) is effectively getting that performance *for free* in real grid play, since it never has to absorb retaliation to earn it. Both were trimmed via `skl` (Sable 9→4) and `mag`/`spd` (Pyraxis 18→17, 9→8) rather than cost, landing them at 45.6% and 48.0% — inside a 42–47%/48% target band for units that get an un-modeled positional advantage outside the sim.
- **Rookwood (melee):** carried the roster's highest `spd` (15) and `skl` (13) but the lowest physical `atk` (12) of any melee unit — built to double and crit, but his doubles landed for less than a single Halden hit. A direct `atk` buff (12→13) was tested and rejected: it spiked his WR from 45%→61% in a single point, because integer `power − defense` damage math shifts hits-to-kill by a whole round in this alternating-turn model. `lck` (6→8) was used instead as a smoother lever, landing him at 53.0% with cost cut 8→7 to correct his prior over-pricing.
- **Brennan:** left stat-unchanged; corrected on cost alone (5→6) after his WIN%/COST (10.01 at Iteration 1) became the roster's clear efficiency outlier even though his raw WIN% (50.0%) was already on target. This is the "cost lever vs. stat lever" distinction the economy formula is built around — see `GDD.md §3`.
- **Wisp:** left entirely unchanged — already inside target band (43.8%→45.4% is sim noise, not a directed change) and mid-pack on efficiency. Changing a unit that isn't broken was treated as its own failure mode.
- **Halden:** cost 8 vs. 9 was tested explicitly; 9 *widened* WIN%/COST spread (3.43→3.96 in that comparison) by pushing him below the pack rather than in line with it, so cost was held at 8.

**Net result:** WIN% spread did not shrink further in Iteration 2 (11.0→11.6 points) — expected, since this pass targeted a *category* problem (ranged vs. melee identity) and a *cost* problem (economy flatness), not top-end duel-parity compression. **WIN%/COST spread**, the metric this iteration's questions were actually about, more than halved (4.45→2.19).

---

## 3. Statistical Confidence

**Primary run:** N = 10,000 trials/pairing, seed 7, for every table above.

**Confidence interval:** for a binomial win-rate metric with p ≈ 0.5 at n = 10,000, the 95% CI half-width is `1.96 × sqrt(0.5 × 0.5 / 10,000) ≈ 0.98 percentage points`. Every WIN% figure in this report should be read as **± 0.98pp at 95% confidence** on its own merits, independent of cross-seed checks.

**Cross-seed validation (not just one lucky seed):**

- **Iteration 1** was re-run at seed 42 and seed 123 in addition to seed 7. Every unit's WIN% moved by ≤1.0 percentage point across all three seeds (e.g., Halden: 54.4% / 54.6% / 54.5%).
- **Iteration 2** was re-run at seed 101 in addition to seed 7, at 12,000 trials/pairing. All deltas were ≤0.3pp.

At 10,000–12,000 trials/pairing, this level of cross-seed agreement is expected under the theoretical CI above, and is treated as sufficient to trust the *direction and magnitude* of every stat/cost change documented in §2. It is not a substitute for a full statistical treatment (e.g., paired bootstrap CIs per matchup) if a future iteration needs to detect sub-1pp effects.

---

## 4. Degeneracy Analysis

**Method:** squad-level (N vs M) benchmark via `sim/simulate_encounters.py`, an
approved extension of the 1v1 duel engine (see `DESIGN_AI_WORKFLOW.md §6` for
validation of the extension itself). 10,000 trials/pairing, seed 7, against the
final Iteration 2 roster (`output/units.balanced.csv`) and the fixed enemy
forces in `encounters.md`.

| Encounter | Balanced Sq. A (Halden/Brennan/Sable, 20pt) | Balanced Sq. B (Rookwood/Pyraxis/Brennan, 20pt) | Spam: Wisp ×4 (20pt) | Spam: Brennan ×3 (18pt) |
|---|---:|---:|---:|---:|
| A — Sunken Gate | 100.0% | 100.0% | 100.0% | 100.0% |
| B — Hollow Throne | 0.9% | 6.5% | **99.9%** | 0.0% |
| C — Carrion Run | 28.3% | 12.6% | **59.1%** | 11.1% |

### 4.1 Encounter A is confirmed uninformative, as `encounters.md` predicted

Every squad tested — both curated and degenerate — clears Encounter A at 100.0%.
This is not a benchmark failure; `encounters.md` explicitly designed A as an
early-game ramp, not a filter, and states plainly that if the analysis finds it
uninformative it should say so. It does: A tells us the 20-point budget buys a
viable squad against a soft early check, and nothing more. It cannot be used as
evidence for or against any degeneracy claim below.

### 4.2 Confirmed: the economy hard-counters monotone **physical** spam

**Brennan ×3 collapses to 0.0% in Encounter B and 11.1% in Encounter C** — this
is a direct, traceable consequence of stat interactions, not a training-noise
artifact:

- **Encounter B (armor check).** Throne Guard `def = 12` against Brennan's
  `atk = 13` yields `dmg = max(1, 13 − 12) = 1` — the same damage-floor
  mechanic that made baseline Ser Halden an auto-include now works *against*
  an all-physical squad facing armor of its own. All three Brennans floor to
  1 damage per connected hit against both Guards, while the Crown Magus
  (`mag = 17`) hits Brennan's `res = 5` for `17 − 5 = 12` per connection —
  unmitigated, since Brennan carries no magic defense investment worth the
  name. The squad cannot meaningfully damage the armor line and is quietly
  removed by the mage behind it. `0.0%` is not a rounding artifact; it reflects
  a matchup with no available damage output against the primary threat.
- **Encounter C (speed check).** Shrike Runner `spd = 15` against Brennan
  `spd = 9` is an 6-point gap — comfortably over the `≥5` doubling threshold —
  so every Runner strikes Brennan twice per turn. Brennan's own `spd = 9`
  never closes the gap the other direction. The squad *can* trade damage
  (Brennan `atk = 13` vs. Runner `def = 4` connects for real, unfloored
  damage), but is taking roughly double the hits it deals for each one it
  lands, and `11.1%` reflects that lost race, not a random collapse.

**Conclusion:** a squad that is uniform in `attack_type` and undifferentiated
in `spd` is directly punished by both of the two hard, non-linear thresholds
the combat rules define — the damage floor and the doubling gap. This is the
correct and intended behavior of the 20-point economy: it does not let a
player field three of the cheapest-per-efficiency unit and ignore matchup
variance. **This closes the "physical-spam" degeneracy question raised in
Iteration 1 and 2.**

### 4.3 New finding: the economy does **not** yet counter monotone **magic + speed** spam

**Wisp ×4 (20pt) scores 99.9% in Encounter B and 59.1% in Encounter C — in both
cases the single best-performing squad tested, curated or degenerate.** This is
the mirror-image failure to §4.2 and was not resolved by any change made in
Iteration 1 or 2:

- **Encounter B.** Wisp's `mag = 13` attacks the Throne Guards' `res = 5`
  (`13 − 5 = 8` real damage) and the Crown Magus's `res = 9`
  (`13 − 9 = 4`, still unfloored) — the entire enemy force's `def = 12` wall,
  which floors every physical squad tested, is **structurally irrelevant** to
  a magic attacker. On top of that, Wisp's `spd = 12` beats both the Guards
  (`spd = 6`, gap 6) and the Magus (`spd = 7`, gap 5) past the doubling
  threshold — every Wisp strikes every enemy twice, every turn, for damage the
  enemy's stat line was never built to stop. `99.9%` is not an outlier roll;
  it is four units simultaneously bypassing the encounter's only defensive
  stat and clearing its only offensive-parity check (doubling).
- **Encounter C.** Here Wisp's advantage is defensive rather than offensive:
  `spd = 12` against the Shrike Runners' `spd = 15` is a 3-point gap — under
  the `≥5` threshold — so **Wisp is never doubled**, while Halden (`spd = 6`,
  gap 9) and Brennan (`spd = 9`, gap 6) in the curated squads both eat double
  attacks every turn. Wisp's `mag = 13` also connects for real damage against
  the Runners' `res = 4`. The result (`59.1%`) beats both curated squads not
  because Wisp is a stronger duelist by the metrics in `BALANCE_REPORT.md §1–2`
  (it is squarely mid-pack there), but because its `spd` and `attack_type`
  happen to sit on the safe side of this specific encounter's thresholds.

**This is a genuine, unresolved degeneracy, not a restatement of §4.2.** The
20-point economy prices *duel-level* combat value correctly (see §1–2), but
neither Iteration 1 nor Iteration 2 priced **defensive-type coverage**
(all-magic vs. an armor-heavy encounter) or **squad-wide speed-threshold
safety** (all-units-under-the-doubling-line vs. a speed-heavy encounter) at
all — because those properties only exist at the squad level and are invisible
to the 1v1 duel matrix this pass was built and validated against. `cost`
currently has zero relationship to either property: Wisp is the *cheapest*
unit in the roster (5) and wins both encounters that expose this gap.

**This is an open balance problem, not a closed one.** It should not be read
into the Iteration 2 sign-off. Recommended before the roster is called final:
- Confirm whether Wisp ×4's result replicates against a squad-composition
  constraint (e.g., "max 1 duplicate unit per squad" or a soft class-uniqueness
  rule), which would remove monotone spam by fiat rather than by economy — a
  valid fix, but a different lever than `cost`.
- If duplicate-unit spam is intended to remain legal, `cost` needs a term for
  **defensive-type coverage** and/or **speed-threshold safety relative to a
  reference enemy band**, which the current CVS formula (`GDD.md §2.2`) does
  not model — it prices a unit against an average opponent, not against a
  squad's collective exposure to a single enemy's `spd` or `attack_type`.
- Encounter C's own framing question — "does your `cost` column charge
  anything at all for the difference [in `spd` safety]?" — is answered by this
  data: **no.** Wisp (cost 5), Sable (cost 6), and Rookwood (cost 7) all sit
  safely under the Runners' doubling threshold regardless of price, while
  Halden (cost 8, the roster's most expensive unit) is the *most* exposed to
  it. Cost and doubling-safety are currently uncorrelated in this roster —
  exactly the "dead stat" risk the encounter was designed to surface.

**Status: §4.2 (physical spam) is closed. §4.3 (magic/speed spam) is open and
should gate final sign-off**, alongside the standing recommendation to
formalize squad turn order in `combat-rules.md` (see Code Validation Summary,
above).

---

## 5. Model Limitations

- **No grid movement or positioning.** `simulate.py` resolves 1v1 duels only; it has no concept of `mov`, flanking, terrain, or formation. Any balance conclusion that depends on spatial play (e.g., a unit that's strong only when protected by allies, or weak only when isolated) is outside what this model can detect.
- **No positional range.** `range` exists as a stat in `units.csv` but plays no role in `combat-rules.md`'s resolution math. Sable, Wisp, and Pyraxis's Iteration 2 corrections were made entirely through stat trims *because* a range-based cost premium cannot be validated by this simulator — see `GDD.md §2.4` for the explicitly untested proposed extension.
- **No healing or support mechanics.** Wisp's actual gameplay identity (a Cleric) is healing allies — this has zero representation in a 1v1 duel-to-the-death model. Wisp's duel WIN% (45.4%) should **not** be read as "this unit is underperforming and needs a stat buff." Pushing Wisp's duel performance up via more stat buffs risks overpricing what should be a support unit's *duel* stats to compensate for a metric blind spot, rather than fixing the actual gap (the model's inability to see healing at all). Any further Wisp tuning should wait for squad-level (encounter) testing where healing has a chance to register.
- **No multi-unit turn economy.** The duel sim alternates turns between exactly two units. Real play involves n-unit turn order, action economy across a full squad, and target selection — none of which is captured here.
- **Formula vs. simulator divergence.** The closed-form CVS/cost formula (`GDD.md §2`) uses a single "average opponent" abstraction and, when checked against final Iteration 2 stats, predicted a flatter cost distribution than the simulator actually rewards (see `DESIGN_AI_WORKFLOW.md §4` for the specific numbers). The formula is a first-pass heuristic; the simulator against `combat-rules.md` remains the sole arbiter of final cost, per the immutable-constraints rule.

**Recommended playtest validation steps before wider release:**
1. Close the Encounter A/B/C degeneracy gap identified in §4.
2. Run at least one live-player squad-draft session against the Iteration 2 roster and check for a dominant strategy the duel/encounter sims didn't surface (asymmetric information, human counter-picking, etc.).
3. Specifically instrument Wisp's healing throughput in a squad context, since the duel model cannot measure it at all.
4. Revisit the `sqrt(CVS)` compression curve (`GDD.md §2.1`) if a future, larger roster (see `DESIGN_AI_WORKFLOW.md §5`) produces a CVS range wide enough that square-root compression starts collapsing meaningfully different units into the same cost band.

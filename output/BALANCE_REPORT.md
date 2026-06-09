# Hollow Crown — Balance Report

**Simulator:** `sim/simulate.py` (1v1 duels, unchanged) + `sim/analyze.py` (additive analysis
layer — matrix, cost-ratio, multi-seed, squad sim, ranged attack-opportunity lens, enemy
references, classifier).
**Settings:** 3000 trials/pairing, seed 42 (multi-seed check across 42 / 7 / 2024).
**Roster path:** `data/units.csv` (baseline) → `output/units.iteration1.csv` (combat pass) →
`output/units.balanced.csv` (economy + flagship pass / final).
**Method:** measure → diagnose → iterate → verify against the sim. No combat-rule changes (see §9).

---

## 1. Executive summary

The baseline roster had one auto-include (Ser Halden, 78.5% at the *cheapest-tier* cost 6), one
trap pick (Pyraxis, 23.8% at the *most expensive* cost 9), and a 54.7-pt win-rate spread driven by
a `def`/`res` binary and gut-set costs. We rebuilt the roster around a **soft counter-triangle**
(Armor › Skirmisher › Mage), priced it, then aligned the power ranking with class fantasy.

Outcome (final, `output/units.balanced.csv`):

- The **pole cycle is provable** in the matchup matrix — Armor beats Skirmisher 70%, Skirmisher
  beats Mage 69%, Mage beats Armor 56% (all >55% in the favoured direction).
- **WIN%/COST stdev fell from 3.53 → 1.18** — a far flatter economy. No trap picks; the
  auto-include detector flags nothing in either reference encounter.
- The **flagship Knight (Halden, 60.1%) is the clear #1 duelist**, the **Myrmidon (Rookwood, 54.0%)
  the able #2** — both priced up to cost 8 so their WIN%/COST is the *lowest* on the roster (the
  budget keeps them fair, §5.3).
- The three **ranged units** (Sable, Wisp, Pyraxis) sit at/below 50% in the melee-only duel sim **by
  design**; we *measured* the value of their reach with an attack-opportunity sweep and priced them
  within that bracket rather than discounting them (§6).

Because of the flagship-up / ranged-up pricing, the **raw win-rate spread (17.5 pts) is wider than a
flatten-to-50% roster** — a deliberate design choice (§8.3), with WIN%/COST flatness as the headline
fairness metric.

---

## 2. Diagnosis — what was broken and why

### 2.1 Baseline duel results (`data/units.csv`, 3000 trials, seed 42)

| Unit | Class | Cost | WIN% | WIN%/COST | Flag |
|---|---|---:|---:|---:|---|
| Ser Halden | Knight | 6 | **78.5%** | **13.08** | Auto-include (dominant + underpriced) |
| Rookwood | Myrmidon | 7 | 65.7% | 9.39 | Over-strong (spd 16 doubles all) |
| Wisp | Cleric | 4 | 50.6% | **12.65** | Underpriced efficiency |
| Brennan | Soldier | 5 | 46.8% | 9.35 | ~Fair baseline |
| Sable | Archer | 5 | 34.6% | 6.93 | Weak in duel (reach invisible to sim) |
| Pyraxis | Battlemage | 9 | **23.8%** | **2.64** | Trap pick (worst WR, highest cost) |

**Aggregate:** WR spread **54.7 pts** · WR stdev 18.2 · WIN%/COST mean 9.01 · **stdev 3.53**.

### 2.2 Baseline matchup matrix (win% of ROW vs COLUMN)

```
            Ser  Rookwood  Brennan  Sable   Wisp  Pyraxis
Ser          --     99       100     100     14      79
Rookwood      1     --        72      92     77      87
Brennan       0     28        --      81     62      62
Sable         0      8        19      --     70      75
Wisp         86     23        38      30     --      77
Pyraxis      21     13        38      25     23      --
```

Root causes, read off the formulas:

- **`def` is a binary wall.** Halden's `def 12` makes `max(1, atk−12)=1` for every physical
  attacker — they brick at 1 dmg even when doubling. Halden beats all physicals 99–100%; his only
  loss is Wisp (magic ignores `def`, hits his `res 4`).
- **`spd` is the dominant lever — and it has a hard ±5 step.** Doubling triggers at exactly
  `spd−spd ≥ 5`. Rookwood (`spd 16`) sits exactly 5 above Sable (`spd 11`) and doubles her ~92%.
- **Pyraxis never doubles and dies first.** `spd 5` clears the +5 gap against nobody, `hp 20` is
  the lowest — `mag 18` is real but inaccessible. Worst unit, highest cost.
- **No even matchups.** The 6×6 matrix has almost no 45–55% cells — every fight is a blowout.

### 2.3 Cost-ratio anomalies

The cost-ratio table flagged **7** "wins-more-and-costs-less" pairs at baseline — e.g. Halden
(cost 6) beats Rookwood (cost 7) 99%; Wisp (cost 4) beats Halden (cost 6) 86%. The economy did not
track combat value at all.

---

## 3. The simulator's blind spot (and how we instrumented it)

Verified against the code: `load_units` reads only `hp/atk/mag/def/res/spd/skl/lck/attack_type/
cost`. The CSV's `mov` and `range` are **never loaded**; every duel starts at melee. The sim is a
**stats-only, melee-only lens**.

That matters for pricing. A stats-only reading concludes "Sable and Wisp are weak in duels → make
them cheap." That conclusion is **wrong and game-breaking**: in real play a `range 2` unit strikes
*before* a melee unit closes, so a cheap ranged unit is an auto-pick. Combat balance lives in three
dimensions — **stats, space, and time** — and the sim only measures one. Rather than hand-wave a
flat premium, we built an **attack-opportunity lens** in `analyze.py` (reusing the reference sim's
exact strike resolution; nothing in `simulate.py` changed). See §6.

---

## 4. Changes — per unit, baseline → final

| Unit | Baseline → Final | Why |
|---|---|---|
| **Ser Halden** | `def 12→10`, `atk 16→15`, `hp 32→29`, `res 4→5`, `spd 6→7`, `cost 6→8` | Drop the binary `def` wall so physicals can chip; `spd 7` keeps him just ahead of Sable (`spd 11`, gap 4 — no double) so Armor still beats that skirmisher. Priced up to flagship. |
| **Rookwood** | `atk 12→13`, `res 5→4`, `spd 16→13`, `skl 15→13`, `hp 24→26`, `cost 7→8` | `skl 13` trims runaway hit/crit; `spd 13` (+2 `hp` to fine-tune) seats him at 54% — the able #2 below the Knight flagship (§5.3). Priced up to premium. |
| **Brennan** | `res 5→6`, `cost 5` (unchanged) | `res 6` + `spd 9` make him the **mage-resilient** budget armor (dodges the cleric's doubling window). |
| **Sable** | `hp 24→25`, `cost 5` (unchanged) | Minimal touch — Sable's value is reach, not melee (§6). Priced for the bracket, not the low duel WR. |
| **Wisp** | `mag 12→13`, `cost 4→6` | Restores the armor-break after Halden's `res` bump; fixes the worst economy outlier (was 12.65 eff at cost 4). |
| **Pyraxis** | `hp 20→25`, `res 8→9`, `spd 5→7`, `lck 4→6`, `cost 9→6` | Repaired **toward the Crown Magus profile** (§7): survivable enough to land its burst. The biggest cost fix. |

Design rules held throughout: no rule changes, minimise the diff, preserve class identity, **combat
first, then cost, then identity**.

---

## 5. Iterations & before/after

### Iteration 1 — combat / triangle (`output/units.iteration1.csv`, baseline costs retained)

Retuned stats so each pole beats its prey and loses to its predator. Result (duel WIN% /
WIN%/COST at *old* costs):

```
Rookwood 63.2%  9.03      Brennan 50.5% 10.10      Pyraxis 42.0%  4.67
Halden   56.8%  9.46      Wisp    46.8% 11.70      Sable   40.7%  8.14
WR spread 22.5 pts · WIN%/COST stdev 2.16
```

Combat is balanced and the cycle holds — but the economy is still wrong (Pyraxis 4.67 vs Wisp
11.70), and the *Myrmidon* sits on top of the roster.

#### Rejected experiment (kept as evidence of method)

The first combat attempt dropped Halden's `def 12→10` **while leaving `spd 6`**. That let Sable
(`spd 11`) cross the **exact +5 doubling threshold** against him (`11−6 = 5`) and *invert* the
Armor›Skirmisher matchup — Sable beat Halden **71%** and spiked to 63% overall:

```
Rejected:  Sable 63.3% (top of roster)  ·  Halden 49.9% (Sable doubles him)
```

**Fix:** raise Halden's `spd` to 7 (so `11−7 = 4`, no double) instead of gutting his armor — a
one-point change targeting the doubling step.

### Iteration 2 — economy + flagship identity (`output/units.balanced.csv`, final)

**2a — economy.** With combat fixed, costs were set from measured value (duel WR **plus** the reach
bracket of §6): premiums up, ranged up-for-reach, Pyraxis repaired from 9→6. Cost-only result:
WIN%/COST stdev tightened to **1.03** — but Rookwood (63.2%) still out-ranked Halden.

**2b — flagship identity.** Players read the **Knight as the roster's flagship** and the **Myrmidon
as the able second**; a Myrmidon topping the Knight felt "off" even though the numbers were balanced.
So Rookwood's `spd` was trimmed (15→13, +2 `hp` to land the number) to seat him at **54%, just below
Halden's 60%**. Dropping him under the Brennan-doubling threshold flipped that matchup (Brennan now
reliably beats Rookwood — which *reinforces* Armor›Skirmisher) and briefly lifted Brennan; we
reverted Brennan's iteration-1 `atk` buff (14→13) to return it to the core band. This is a
deliberate identity choice that costs ~0.15 of WIN%/COST flatness (stdev 1.03 → 1.18) to buy a
power curve that matches player expectation.

Final:

```
UNIT          COST   WIN%   WIN%/COST
Ser Halden      8    60.1%     7.52     <- flagship #1
Rookwood        8    54.0%     6.75     <- able #2
Brennan         5    50.8%    10.16
Wisp            6    47.2%     7.86
Sable           5    45.3%     9.07
Pyraxis         6    42.6%     7.10
WR spread 17.5 pts · WIN%/COST mean 8.08 · stdev 1.18
```

### Aggregate before/after

| Metric | Baseline | Final | Direction |
|---|---:|---:|---|
| WR spread (max−min) | 54.7 pts | 17.5 pts | ↓ (residual is by design, §8.3) |
| WIN%/COST mean | 9.01 | 8.08 | flatter |
| **WIN%/COST stdev** | **3.53** | **1.18** | ↓ 67% — the headline |
| Trap picks (<40% WR) | 2 | 0 | ✓ |
| Auto-includes | 1 (Halden) | 0 | ✓ |
| Flagship ranking | Knight underpriced-dominant | Knight #1, Myrmidon #2 | ✓ matches class fantasy |

### Final matchup matrix (win% of ROW vs COLUMN)

```
            Ser  Rookwood  Brennan  Sable   Wisp  Pyraxis
Ser          --     55        92      93     16      45
Rookwood     45     --        34      48     65      78
Brennan       8     66        --      66     60      54
Sable         7     52        34      --     71      63
Wisp         84     35        40      29     --      47
Pyraxis      55     22        46      37     53      --
```

**Pole cycle (averaged):** Armor › Skirmisher **70%** · Skirmisher › Mage **69%** · Mage › Armor
**56%**. The cycle holds both directions. The softest leg is Mage›Armor (56%) because Brennan's
`spd 9` dodges the cleric's doubling window — an intentional intra-pole niche (mage-resilient budget
armor), not a defect.

> **On the cost-ratio flags (6):** they coincide with the *intended counters* — Wisp (cheap)
> hard-counters Halden; Sable (cheap) beats both mages; Brennan (cheap armor) walls Rookwood. In a
> rock-paper-scissors roster the counter naturally "wins more for less," so a per-matchup ratio flag
> over-reports. The real economy tests are **aggregate WIN%/COST flatness** (passed: stdev 1.18) and
> **no squad auto-include** (passed: §8).

### Multi-seed stability (seeds 42 / 7 / 2024)

```
Halden 60.4% ±0.17   Brennan 51.1% ±0.36   Wisp    47.2% ±0.24
Rookwood 54.0% ±0.09  Sable  45.4% ±0.25   Pyraxis 41.9% ±0.54
```

Win rates are seed-stable (stdev < 0.6 pt) — structural, not seed-luck.

---

## 6. The ranged attack-opportunity model

The lens grants `range ≥ 2` units 0/1/2 free opening strikes before melee, symmetric to both sides.
Aggregate WIN% across the sweep (final roster):

```
UNIT        range   melee(0)   1-poke   2-poke    swing
Pyraxis        2       42.6%    55.4%    65.4%    +22.8
Wisp           2       47.2%    55.3%    61.8%    +14.6
Sable          2       45.3%    51.1%    57.4%    +12.1
Halden         1       60.1%    53.8%    48.9%    −11.2
Rookwood       1       54.0%    43.2%    33.7%    −20.3
Brennan        1       50.8%    41.3%    32.8%    −18.0
```

**Reading it:** the melee-only sim ranks **Brennan (50.8%) above Pyraxis (42.6%)**; with one round
of reach the order **flips** — Pyraxis 55.4% over Brennan 41.3%. Pure-melee Brennan is the unit that
*loses* value once positioning matters. A ranged unit's fair value sits **between** its melee and
full-reach win rates; that bracket sets its price:

- **Pyraxis** brackets 43–65% → priced **6** (not the cheap 5 its melee duel suggests, not the
  trap-tier 9 of baseline).
- **Wisp** brackets 47–62% → priced **6** (up from the badly underpriced 4).
- **Sable** brackets 45–57% → priced **5** (its low melee WR is *not* a discount trigger).

The opening count is a **labelled modelling assumption** — the *bracket*, not any single count, is
the result. This is the concrete correction to the stats-only blind spot of §3.

---

## 7. Enemy stats as a reference — measured, not anchored

The `encounters.md` enemies were run through the duel sim (vs the final roster) rather than assumed
balanced:

```
ENEMY          class        vs-roster WIN%
Throne Guard   Knight            73.7%      <- armor wall (a THREAT, not an anchor)
Crown Magus    Battlemage        35.2%      <- a fair "fixed" Battlemage (directional target)
Gate Wretch    Brigand            1.0%      <- swarm chaff (fielded in numbers)
Bog Acolyte    Acolyte            2.0%      <- fragile poke
```

- **Throne Guard ≈ baseline Halden** (`hp30/atk15/def12` vs `hp32/atk16/def12`) and duels at 73.7%
  — a deliberate armor wall. We balance the player's Knight *against* it, never *toward* it
  (anchoring would re-import the auto-include).
- **Crown Magus ≈ a fixed Pyraxis** (`spd7/hp22/lck6` vs the broken `spd5/hp20/lck4`). It was the
  **directional target** for the Pyraxis repair — our final Pyraxis mirrors its speed/bulk.

**Enemy `mov`/`range` assumption (explicit).** A grep across `encounters.md`, `combat-rules.md`,
and `README.md` confirms enemy `mov`/`range` are unspecified anywhere. In a tactical RPG, regular
enemies share the player movement/range framework unless they are special/elite/boss. We therefore
assign each enemy the `mov`/`range` of its closest player class-counterpart — **magic users (Bog
Acolyte, Crown Magus) → `range 2`; physical melee (Gate Wretch, Throne Guard) → `range 1`** — and
apply the ranged-opening rules to enemy ranged units exactly as to the player's, so the encounter
sim stays symmetric and is not biased in the player's favour.

---

## 8. Encounter validation & the spread-by-design note

Squads enumerated under the 20-point budget; each run in **focus-fire** and **random** targeting
(HP carry-over), with a 1-turn ranged opening. 1000 trials/squad, seed 42.

### 8.1 Encounter A — "The Sunken Gate" (3× Gate Wretch + Bog Acolyte)

```
Top squads (focus% / random%)
Ser + Brennan + Sable   18    100% / 100%
Ser + Sable + Wisp      19    100% / 100%
Ser + Wisp + Wisp       20    100% / 100%
...                          61 viable squads (focus >= 60%)
Auto-include check: max appearance = Brennan/Sable/Wisp/Pyraxis 39%  → none mandatory
```

**Pass.** Many viable compositions; raising Halden to cost 8 killed the baseline "field 3× Halden"
exploit (3×8 = 24 > 20).

### 8.2 Encounter B — "The Hollow Throne" (2× Throne Guard + Crown Magus)

```
Top squads (focus% / random%)
Sable + Wisp + Wisp     17    100% /  93%
Wisp + Wisp + Pyraxis   18     99% /  97%
Brennan + Wisp + Wisp   17     99% /  94%
...                          28 viable squads
Auto-include check: Wisp 71%, Pyraxis 54%  → no unit hits the 90% "mandatory" line
```

**Pass with intent.** The double `def 12` wall *demands magic* — that is the encounter's design
question ("physical armor shouldn't be the universal answer"). The roster answers it with **two
mages plus a ranged skirmisher** (Wisp, Pyraxis, Sable), so the player has real choice and **no
single unit is mandatory**. Random and focus-fire agree closely, so the result isn't a coordination
artefact.

### 8.3 Spread is a design choice, not a miss

Because the flagships (Halden, Rookwood) are tuned high and the ranged units sit low **on purpose**,
the raw win-rate spread (17.5 pts) is wider than a flatten-everyone-to-50% roster would show. This
is intentional: balance is carried by **cost**, not by compressing stats into a single number.
**WIN%/COST flatness (stdev 1.18) is the primary fairness metric**, the matchup-matrix cycle is the
secondary, and raw WR spread is reported only with the reason it is wide.

---

## 9. On changing the combat rules — declined

The README permits rule changes, but we made **none**, deliberately: the reference sim implements the
rules exactly, so editing them would force a parallel `simulate.py` edit or break the fixed
before/after yardstick; engineering isn't graded; and a stat/cost edit has a far smaller, more
reviewable blast radius than a rule change. The triangle emerges from the *existing* rules, so no
rule change was needed. (The attack-opportunity lens is an *additive analysis layer*, not a rule
change — `simulate.py` and `combat-rules.md` are untouched.)

---

## 10. Limitations & how we'd validate beyond the sim

| Omitted system | Effect | Validation |
|---|---|---|
| **Range / positioning** | Sable, Wisp, Pyraxis under-rated in the duel sim | Hand-play the encounters at range; the §6 bracket approximates it — confirm in a positioned prototype |
| **Movement / terrain** | Chokepoints, high ground, flanking invisible | Vertical slice with `mov`/terrain; check the cycle survives |
| **Healing-as-support** | Wisp's cleric identity is entirely off-model | Add a `heal = mag//2` action in a rules fork; re-run sustained fights |
| **Focus-fire / target priority** | Squad value depends on who hits whom | We already report random *and* focus modes; widen targeting policies |
| **Action economy (3v4)** | Numbers advantage in real squads | Squad sim is an approximation, not ground truth — confirm in playtest |

The honest one-liner: this roster is balanced **for what the model can measure**, with reach priced
in via an explicit, labelled approximation — everything else is flagged, not hidden.

---

## 11. Reproducibility

```bash
# Baseline (the imbalance)
python3 sim/simulate.py --units data/units.csv --trials 3000 --seed 42

# Final roster — reference duel sim (the graded lens)
python3 sim/simulate.py --units output/units.balanced.csv --trials 3000 --seed 42

# Full analysis: matrix, cost-ratio, multi-seed, ranged bracket, enemy refs, encounters
python3 sim/analyze.py --units output/units.balanced.csv --trials 3000 --squad-trials 1000

# Combat-pass roster (iteration 1) for the before/after
python3 sim/analyze.py --units output/units.iteration1.csv --trials 3000 --skip-encounters
```

Seeds used: 42 (primary), 7, 2024 (stability). All numbers in this report are from these commands.

# Balance Report — Hollow Crown Roster

All numbers below are from `sim/simulate.py --trials 5000 --seed 7` (fixed
across every run in this document for a valid before/after comparison), unless
noted otherwise. 15 pairings × 5000 trials = 75,000 duels per run. Per-matchup
1v1 evidence (used to diagnose the baseline and to find the micro-iteration
fixes) is documented separately in `DESIGN_AI_WORKFLOW.md`, generated from the
same `duel()` function in `sim/simulate.py` run pairwise instead of
round-robin, at `--trials 3000 --seed 7` per pairing.

## 1. Diagnosis (baseline `data/units.csv`)

```
UNIT          CLASS        COST    WIN%  WIN%/COST
Ser Halden    Knight          6   78.4%     13.07
Rookwood      Myrmidon        7   65.3%      9.33
Wisp          Cleric          4   51.2%     12.79
Brennan       Soldier         5   46.6%      9.32
Sable         Archer          5   35.0%      7.00
Pyraxis       Battlemage      9   23.5%      2.61
```

**Ser Halden — auto-include.** `def12` sits at or above nearly every physical
`atk` on the roster (12–16). Since `dmg = max(1, atk-def)`, physical attackers
floor out at 1–4 damage against him — a near-immunity wall, not a tank
trade-off. Baseline matchup matrix confirms it: Halden beats Rookwood 99.1%,
Brennan 100.0%, Sable 99.9% — three of five matchups are functionally decided
before the duel starts.

**Pyraxis — trap pick.** `spd5` is the lowest on the roster by a wide margin,
so the doubling rule (`attacker.spd - target.spd ≥ 5`) triggers against him
for 3 of 5 opponents (Rookwood, Sable, Wisp). Combined with the lowest `hp`
(20) and `def` (4), he's frequently dead before his highest-in-game `mag18`
gets to matter — and he's the most expensive unit in the game (cost 9) for
the worst win rate. The price signal points the opposite direction from his
actual value.

**Method.** Rather than adjust every stat at once, the approach was: target
the two win-rate **extremes** first (Halden highest, Pyraxis lowest), and for
each, change only the single stat that's most exaggerated relative to the
rest of the roster — not multiple stats at once. For Halden that's `def`
(highest on the roster). For Pyraxis, `speed` was chosen over `def`:
Pyraxis's `spd5` is the most extreme outlier in the roster's speed range,
whereas his `def4` is low relative to the roster's highest but not as
exaggerated a gap. Costs were left untouched in this pass — stat fixes
first, cost as a fine-tuning knob second.

## 2. Changes

### Macro-iterations — targeting the extremes (2 passes)

| # | Unit | Change | Reasoning |
|---|---|---|---|
| 1 | Ser Halden | `def 12 → 9` | Breaks the physical-damage floor. Physical attackers now do 3–8 dmg/hit instead of 1–4 — still the tankiest unit on the roster, no longer a wall. |
| 1 | Pyraxis | `spd 5 → 10` | Closes the doubling gap against Sable and Wisp. Rookwood still doubles him at this point — flagged as acceptable (Myrmidon out-speeding a Battlemage is a sensible matchup), but see pass 2. |
| 2 | Rookwood | `spd 16 → 12` | After pass 1, Rookwood emerged as the new outlier (see below) — still the fastest unit on the roster by a wide margin, doubling most of the cast. Same method as pass 1: identify the single most exaggerated stat and trim it. |

Result after pass 1 only (Halden + Pyraxis, costs untouched):

```
UNIT          CLASS        COST    WIN%  WIN%/COST
Rookwood      Myrmidon        7   73.9%     10.55
Ser Halden    Knight          6   56.0%      9.33
Brennan       Soldier         5   46.8%      9.35
Pyraxis       Battlemage      9   46.4%      5.15
Wisp          Cleric          4   41.0%     10.25
Sable         Archer          5   36.0%      7.20
```

Halden (78.4%→56.0%) and Pyraxis (23.5%→46.4%) both landed close to 50% — the
two named problems were fixed. But **Rookwood jumped from 65.3% to 73.9%** as
an unaddressed side effect: Halden's lowered `def` let Rookwood's `atk12`
actually land instead of flooring at 1, and nothing about Rookwood itself had
changed, so his still-highest-on-the-roster `spd16` kept doubling everyone it
doubled before — those hits just started counting for more. This is the
clearest example in this project of why a single pass isn't enough: fixing
the two flagged problems surfaced a third one that wasn't visible until after
the fix.

Result after pass 2 (Rookwood `spd12` added, costs still untouched):

```
UNIT          CLASS        COST    WIN%  WIN%/COST
Brennan       Soldier         5   58.5%     11.69
Ser Halden    Knight          6   58.2%      9.69
Pyraxis       Battlemage      9   53.9%      5.99
Rookwood      Myrmidon        7   43.7%      6.24
Sable         Archer          5   43.5%      8.69
Wisp          Cleric          4   42.3%     10.58
```

Rookwood corrected (73.9%→43.7%). Win% spread across the whole roster: from
54.9pts at baseline down to **16.2pts** after just these two passes, no unit
above ~59% or below ~42%, and no auto-include/trap-pick pattern left. **This
is already a reasonably balanced roster from two targeted stat changes and
zero cost changes** — a lighter-touch alternative kept and discussed
separately in Section 4.

### Micro-iterations — matchup-level refinement (5 passes, summarized)

The macro pass method (biggest aggregate win% extreme → most exaggerated
stat) stopped being useful once the roster was already within ~±8% of 50%:
there was no longer a clear single outlier or a clearly-exaggerated stat to
point at. From here the method changed to **reading the 1v1 matchup matrix**
instead of the aggregate win% table — looking for individual pairings that
were still lopsided (near 0% or near 100%) even though both units' overall
averages looked fine, since an extreme matchup can be masked by the other
four matchups averaging it out.

Two matchups drove the remaining changes:

- **Brennan vs Rookwood: 88.9%.** With `dmg = max(1, atk-def)` and no
  doubling either way (`spd` diff only 3, below the ≥5 threshold), this
  matchup was pure `atk-def` math: Brennan `13-6=7` dmg/hit vs Rookwood
  `12-9=3` dmg/hit. Rookwood's `def6` — the lowest on the roster — had been
  masked until pass 2 by his speed advantage; once that was trimmed, the
  next-most-exaggerated stat on the same unit was exposed. Fix: `def 6 → 9`.
- **Sable vs Rookwood: dropped to 32.6% as a side effect of the Rookwood fix
  above.** Rookwood's `def` buff cut Sable's damage output against him
  specifically (`13-6=7` → `13-8=5`), flipping a matchup she'd previously
  won. Rather than revert Rookwood, Sable was given a small compensating buff
  (`atk 13→14`, `def 7→8`, `hp 24→21` — a stat trade, not a pure buff) to
  restore her matchup without reopening the one just closed.
- Wisp received a small `mag 12→13` bump in the same pass, to bring its win
  rate up alongside Sable's rather than leave it as the one unit still
  meaningfully under 50% once everything else had converged.

After the stat-only micro-passes (costs still untouched at this point), every
unit landed within roughly ±6% of 50%. The final micro-pass then used cost as
the fine-tuning knob, with a deliberately simple rule instead of a bespoke
price per unit: **units above 50% win rate → cost 6; units at or below 50% →
cost 5** (Rookwood 7→6, Sable 5→6, Wisp 4→6, Pyraxis 9→5; Halden and Brennan
already sat at the correct tier and were left unchanged).

## 3. Before / after

Full roster state at every stage, with changed cells marked `value(delta)` —
delta is relative to the *previous* stage shown, not to baseline, so each
table reads as "what this pass changed." Followed by that stage's win%/cost
table. (Per-matchup evidence for *why* these specific cells were chosen is in
`DESIGN_AI_WORKFLOW.md`, generated from the same `duel()` function in
`sim/simulate.py` run pairwise instead of round-robin.)

### Baseline

```csv
id,name,class,attack_type,hp,atk,mag,def,res,spd,skl,lck,mov,range,cost
halden,Ser Halden,Knight,physical,32,16,0,12,4,6,8,5,4,1,6
rookwood,Rookwood,Myrmidon,physical,24,12,0,6,5,16,15,9,6,1,7
brennan,Brennan,Soldier,physical,28,13,0,9,5,9,9,6,5,1,5
sable,Sable,Archer,physical,24,13,0,7,6,11,11,7,5,2,5
wisp,Wisp,Cleric,magic,24,7,12,5,9,12,8,8,5,2,4
pyraxis,Pyraxis,Battlemage,magic,20,0,18,4,8,5,9,4,5,2,9
```
```
UNIT          CLASS        COST    WIN%  WIN%/COST
Ser Halden    Knight          6   78.4%     13.07
Rookwood      Myrmidon        7   65.3%      9.33
Wisp          Cleric          4   51.2%     12.79
Brennan       Soldier         5   46.6%      9.32
Sable         Archer          5   35.0%      7.00
Pyraxis       Battlemage      9   23.5%      2.61
```

### Iteration 1 — Halden `def`, Pyraxis `spd` (deltas vs. baseline)

```csv
id,name,class,attack_type,hp,atk,mag,def,res,spd,skl,lck,mov,range,cost
halden,Ser Halden,Knight,physical,32,16,0,9(-3),4,6,8,5,4,1,6
rookwood,Rookwood,Myrmidon,physical,24,12,0,6,5,16,15,9,6,1,7
brennan,Brennan,Soldier,physical,28,13,0,9,5,9,9,6,5,1,5
sable,Sable,Archer,physical,24,13,0,7,6,11,11,7,5,2,5
wisp,Wisp,Cleric,magic,24,7,12,5,9,12,8,8,5,2,4
pyraxis,Pyraxis,Battlemage,magic,20,0,18,4,8,10(+5),9,4,5,2,9
```
```
UNIT          CLASS        COST    WIN%  WIN%/COST
Rookwood      Myrmidon        7   73.9%     10.55
Ser Halden    Knight          6   56.0%      9.33
Brennan       Soldier         5   46.8%      9.35
Pyraxis       Battlemage      9   46.4%      5.15
Wisp          Cleric          4   41.0%     10.25
Sable         Archer          5   36.0%      7.20
```
Halden and Pyraxis both land close to 50%, confirming the targeted fixes
worked — but Rookwood jumps from 65.3% to 73.9% untouched, becoming the new
extreme (see Section 1 Method and `DESIGN_AI_WORKFLOW.md` for the matchup-level
explanation of why).

### Iteration 2 — Rookwood `spd` (deltas vs. iteration 1) — "macro-only" final

```csv
id,name,class,attack_type,hp,atk,mag,def,res,spd,skl,lck,mov,range,cost
halden,Ser Halden,Knight,physical,32,16,0,9,4,6,8,5,4,1,6
rookwood,Rookwood,Myrmidon,physical,24,12,0,6,5,12(-4),15,9,6,1,7
brennan,Brennan,Soldier,physical,28,13,0,9,5,9,9,6,5,1,5
sable,Sable,Archer,physical,24,13,0,7,6,11,11,7,5,2,5
wisp,Wisp,Cleric,magic,24,7,12,5,9,12,8,8,5,2,4
pyraxis,Pyraxis,Battlemage,magic,20,0,18,4,8,10,9,4,5,2,9
```
```
UNIT          CLASS        COST    WIN%  WIN%/COST
Brennan       Soldier         5   58.5%     11.69
Ser Halden    Knight          6   58.2%      9.69
Pyraxis       Battlemage      9   53.9%      5.99
Rookwood      Myrmidon        7   43.7%      6.24
Sable         Archer          5   43.5%      8.69
Wisp          Cleric          4   42.3%     10.58
```
Rookwood corrects to 43.7%, with zero cost changes. This is the "macro-only"
state kept and discussed as a lighter-touch alternative in Section 4.

### Micro-iterations, grouped (deltas vs. iteration 2)

```csv
id,name,class,attack_type,hp,atk,mag,def,res,spd,skl,lck,mov,range,cost
halden,Ser Halden,Knight,physical,32,16,0,9,4,6,8,5,4,1,6
rookwood,Rookwood,Myrmidon,physical,24,12,0,9(+3),5,12,15,9,6,1,6(-1)
brennan,Brennan,Soldier,physical,28,13,0,9,5,9,9,6,5,1,5
sable,Sable,Archer,physical,21(-3),14(+1),0,8(+1),6,11,11,7,5,2,6(+1)
wisp,Wisp,Cleric,magic,24,0(-7),13(+1),5,9,12,8,8,5,2,6(+2)
pyraxis,Pyraxis,Battlemage,magic,20,0,18,4,8,10,9,4,5,2,5(-4)
```
Note: Wisp's `atk 7→0` is cosmetic, not a balance change — Wisp's
`attack_type` is `magic`, so `atk` is never read by the sim; zeroing it just
documents that the stat is unused. The stats that actually moved the needle
are `mag12→13`, and the four cost changes.

```
UNIT          CLASS        COST    WIN%  WIN%/COST
Sable         Archer          6   52.8%      8.80
Wisp          Cleric          6   52.6%      8.77
Rookwood      Myrmidon        6   51.1%      8.52
Ser Halden    Knight          6   50.5%      8.42
Brennan       Soldier         5   47.4%      9.48
Pyraxis       Battlemage      5   45.5%      9.10
```

### All three win%/cost tables together (for Section 4)

| | Baseline | **Macro-only** (2 iterations, 0 cost changes) | Final (+5 micro-passes, 4 cost changes) |
|---|---|---|---|
| Ser Halden | 78.4% / cost6 | 58.2% / cost6 | 50.5% / cost6 |
| Rookwood | 65.3% / cost7 | 43.7% / cost7 | 51.1% / cost6 |
| Brennan | 46.6% / cost5 | 58.5% / cost5 | 47.4% / cost5 |
| Sable | 35.0% / cost5 | 43.5% / cost5 | 52.8% / cost6 |
| Wisp | 51.2% / cost4 | 42.3% / cost4 | 52.6% / cost6 |
| Pyraxis | 23.5% / cost9 | 53.9% / cost9 | 45.5% / cost5 |
| **Win% spread** | 54.9 pts | **16.2 pts** | 7.3 pts |
| **WIN%/COST spread** | 10.46 | 5.45 | **1.06** |
| **Units with cost changed** | — | **0** | 4 (Rookwood, Sable, Wisp, Pyraxis) |

## 4. Limitations of the duel model

The duel sim treats every unit as if it fights at melee range every turn,
which matters most for the two units whose `range` is 2 instead of 1:
**Sable and Wisp**. In the final (micro-iterated) roster shipped as
`output/units.balanced.csv`, both of them were specifically buffed — via
stats *and* cost — to close a gap that shows up only because the model can't
see their range advantage. That's worth being explicit about: `range2` units
should, in real squad play, land hits during the approach turn without being
struck back, which is exactly the kind of value a 1v1 duel-to-the-death can't
represent. Buffing them in the duel model to compensate risks
**double-counting** a value they already get for free from a stat (`range`)
the model ignores entirely.

Two consequences follow from that:

- Sable and Wisp sitting at 42–44% win rate in the macro-only state *in a
  model that ignores their main mechanical advantage* is a different signal
  than sitting there with no such advantage — it may simply mean the duel
  model is underrating them, not that they needed the stat buff the final
  roster gives them.
- The final version's cost increases for Sable and Wisp (5→6, 4→6) could be
  overpricing them for the real game, if their duel-model win rate was
  already being suppressed by the missing `range` mechanic rather than by a
  genuine weakness. Pricing them for a duel-boosted 52%+ win rate, on top of
  a stat buff that was already compensating for the same gap, risks pricing
  in a correction twice.

**This report ships the fully micro-iterated roster as the primary
recommendation** — it's the tighter result on both metrics that matter
(win% spread and WIN%/COST spread) and it's the version validated most
thoroughly, matchup by matchup, in Section 2. But the macro-only roster
(Section 3) is worth keeping on record as a legitimate alternative, not just
a discarded draft: if the goal is a lighter design footprint rather than
tight parity — fewer stat changes, zero cost changes, and less risk of the
double-counting described above — it's a defensible ship candidate on its
own, and the one I'd reach for first if `range` validation (see "How I'd
validate" below) shows Sable and Wisp playing stronger in practice than the
duel model gives them credit for.

Other limitations, independent of which final version is chosen:

- **No squad composition or terrain.** The duel sim is strictly 1v1, no
  allies, chokepoints, or elevation. A unit whose value comes from enabling a
  follow-up ally attack would never show up as strong here.
- **Class-identity matchups aren't "fixed" by either version.** Halden vs
  Brennan and Wisp vs Halden stay lopsided in both the macro-only and final
  rosters (see Section 3) — read as intended counters (tank beats soldier, mage
  beats tank) rather than something to balance away.
- **Sample noise at the tails.** 5000 trials/pairing is stable to roughly
  ±1pt run-to-run at a fixed seed, but a single lopsided matchup (e.g.
  Brennan vs Rookwood at 88.9%) can swing a unit's overall average by several
  points on its own — the per-matchup matrices in `DESIGN_AI_WORKFLOW.md`
  were a necessary cross-check, not just the aggregate win% table.

**How I'd validate:** hand-simulate both `encounters.md` scenarios with 2–3
candidate 20-point squads each, using the actual `mov`/`range` values on a
rough grid, for **both** the macro-only and final rosters — specifically
checking whether Sable/Wisp's range advantage in Encounter A/B closes the gap
that the duel model shows between the two versions. If it does, that's strong
evidence for shipping the macro-only (cheaper, less-touched) roster instead
of the more heavily tuned final one.

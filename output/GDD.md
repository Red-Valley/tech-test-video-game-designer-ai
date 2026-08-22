# GDD — Progression & Difficulty Curve

**System:** how the roster grows across a campaign, and how encounter
difficulty grows to meet it.
**Status:** living doc, built on `output/units.balanced.csv` (the
post-micro-iteration balanced roster) and the two reference encounters in
`data/encounters.md`.

## Design intent

A campaign needs two things moving together: the player's roster gets
stronger, and the missions get harder. If those two lines move at the same
rate, every fight feels the same and only the numbers on screen change — the
player is never asked to think differently. If the enemy line runs away from
the player line, the game becomes unfair. The goal of this system is a
**deliberate, bounded gap** between the two: growing gradually so the game
never plateaus, capped so it never becomes impossible, and — critically —
varying in *which* stat drives the challenge from encounter to encounter, so
staying ahead requires picking the right units for the fight, not just
grinding levels.

This doc is scoped to the same combat system already balanced in
`BALANCE_REPORT.md` — it's the same 6 units, the same duel formulas, growing
forward in time. It does not introduce new mechanics.

## The core loop

```
Player fields a squad (cost budget 20) → fights an encounter →
units gain XP → stats grow at the next tier → next encounter's enemies
are tougher, and threaten differently → repeat
```

**Cost is fixed; level is separate from cost.** `data/encounters.md` uses the
same 20-point budget for Encounter A (early) and Encounter B (mid) even
though the enemies are clearly much tougher in B — that's the game telling us
growth is meant to happen through XP/level, not through unlocking a bigger
budget. Mixing the two (raising `cost` as units level up) would re-break the
deployment economy already tuned in `BALANCE_REPORT.md`, since a leveled-up
roster would need more budget for the same squad shape. `cost` stays fixed
for the life of a unit; level is the only progression axis.

## Rule 1 — per-unit stat growth

Each stat grows geometrically per tier:

```
stat(tier) = stat_base × (1 + rate)^tier
```

`rate = 12%` for most stats. But every unit that came out of balancing with
one stat flagged as "the one that broke the game if it grows unchecked" gets
that specific stat throttled to `rate = 6%` instead — half speed, not frozen,
so the unit still visibly improves at that stat but never re-approaches the
degeneracy that was fixed:

| Unit | Throttled stat (6%/tier) | Why |
|---|---|---|
| Ser Halden | `def` | Was the physical-damage wall (`def12` pre-fix); now `9`. Growing at full rate would rebuild the wall in a handful of tiers. |
| Rookwood | `spd` | Was doubling almost the whole roster (`spd16` pre-fix); now `12`. Full-rate growth reopens the doubling-threshold gap. |
| Sable | `atk` | Just raised (`13→14`) specifically to fix a matchup; growing it fastest risks creating a new outlier the same way Rookwood's untouched `spd` did in balance iteration 1. |
| Pyraxis | `mag` | Already the highest raw power stat on the roster (18); it's Pyraxis's identity, but full-rate growth on top of an already-highest stat compounds fastest of anyone. |
| Brennan, Wisp | — (all stats at 12%) | Neither was flagged during balancing — no known degeneracy to protect against. |

`cost` never scales with level — see above.

**Worked example, tier 4** (12% compounds to ×1.57 over 4 tiers; the
throttled 6% compounds to ×1.26):

```
id,name,hp,atk,mag,def,res,spd,skl,lck   (tier 0 → tier 4)
halden,Ser Halden,32→50,16→25,0,9→11,4→6,6→9,8→13,5→8
rookwood,Rookwood,24→38,12→19,0,9→14,5→8,12→15,15→24,9→14
brennan,Brennan,28→44,13→20,0,9→14,5→8,9→14,9→14,6→9
sable,Sable,21→33,14→18,0,8→13,6→9,11→17,11→17,7→11
wisp,Wisp,24→38,0,13→20,5→8,9→14,12→19,8→13,8→13
pyraxis,Pyraxis,20→31,0,18→23,4→6,8→13,10→16,9→14,4→6
```

Note `def9→11` for Halden (not `9→14`, which is what unthrottled 12% would
give) and `atk14→18` for Sable, `mag18→23` for Pyraxis, `spd12→15` for
Rookwood — each about a third slower than their peers' equivalent-magnitude
stat. This is the whole mechanism: same visible growth, protected axis.

## Rule 2 — the difficulty gap, capped

Track enemy power and player power as two lines, each compounding at its own
rate: enemies at ~15% per tier (see "Anchoring to the encounters" below for
where that number comes from), player at 12% (Rule 1). The gap between them
grows, but sub-linearly in relative terms because both are compounding:

```
tier    enemy   player   gap%
0       100.0   100.0    0.0%
2       132.2   125.4    5.1%
4       174.9   157.4   10.0%
6       231.3   197.4   14.7%
8       305.9   247.6   19.1%
```

**Hard cap: 20% gap.** Once the curve reaches it (around tier 8 in this
model), the enemy growth rate drops to match the player's — the gap stops
widening and holds flat from there. That's the "safe area" the campaign
settles into for its back half: still tense, never runaway.

**The final boss is not part of this curve — it's a one-time spike layered on
top.** Rather than stretching the tier curve further to make the last fight
feel climactic, the boss encounter gets its own flat modifier (e.g. +10% on
top of whatever tier the player is at) applied only to that one fight. This
keeps the campaign's baseline difficulty bounded while still giving the final
fight a distinct "hardest thing in the game" feeling.

## Rule 3 — rotation comes from encounter design, not roster imbalance

This is the piece that answers "won't a capped, evenly-growing roster feel
monotonous?" The instinct to fix monotony by growing units unevenly would
undo the balance work in `BALANCE_REPORT.md` — so rotation has to come from
**varying what each encounter punishes**, not from the roster itself.

`encounters.md` already does this, and the evidence is strong enough that it
should be treated as a rule going forward, not a one-off:

**Encounter A vs Encounter B, same (tier-0, no growth) roster:**
```
unit          vsGateWretch  vsBogAcolyte  vsThroneGuard  vsCrownMagus
Ser Halden           100.0          86.7           24.4          69.7
Rookwood             100.0          96.7            1.9          79.1
Brennan              100.0          91.4            0.0          50.7
Sable                 99.6          93.3            7.4          34.1
Wisp                  99.7          99.6           87.5          56.5
Pyraxis               86.5          96.1           30.2          47.2
```

With zero player growth, Encounter B is dramatically harder than A — Brennan
goes from 100% to **0.0%** against Throne Guard, Rookwood from 100% to 1.9%.
That's `dmg = max(1, atk-def)` doing exactly what it should: Throne Guard's
`def12` floors low-`atk` physical units to 1 damage per hit. But **Wisp goes
the other way** — 99.6% against Bog Acolyte in A, still a strong 87.5% against
Throne Guard in B, because Wisp attacks with `mag`, which Throne Guard's high
`def` does nothing to stop. The same unit that was a middling pick in
Encounter A becomes the correct answer in Encounter B, purely because of what
kind of defense the enemy brings — not because Wisp leveled up differently
from anyone else.

**The design rule going forward:** each encounter should define an explicit
threat profile — roughly, what fraction of enemy power is physical vs
magical, and whether their `def`/`res` line is weighted high or low — rather
than just "enemies with bigger numbers." Alternate encounters between
`def`-heavy/physical-light (favors mages, punishes low-`atk` physical units
like Brennan/Sable) and `res`-heavy/magic-light (favors high-`atk` physical
units, punishes Wisp/Pyraxis) profiles, the way A and B already do by
accident. That's what forces the player to reconsider the squad each mission,
independent of the difficulty-gap curve in Rule 2.

## Anchoring to the encounters

The `--trials 5000 --seed 7` 1v1 comparison above also revealed a modeling
limit worth stating plainly: **every one of the 6 roster units beats every
individual Encounter A enemy 86–100% of the time in isolation.** That's not
evidence Encounter A is "impossible to lose" — it means the duel model can't
see the actual threat, which is **headcount, not stat power**: Encounter A
fields 4 enemies (3 Gate Wretch + 1 Bog Acolyte) against a squad that a
20-point budget realistically buys 3 units of (at current costs of 5–6 per
unit). The tension in Encounter A is squad composition and being outnumbered
in a real multi-unit fight — consistent with its own stated design question
("is there more than one viable squad?") being about composition, not
survival. That's appropriate for an introductory encounter, and it means
**tier 0 (campaign start) is intentionally below the difficulty curve's
theoretical "0% gap" starting point** — Encounter A's real challenge doesn't
come from the numbers this model tracks at all. Encounter B, by contrast,
shows a real stat-level difficulty jump even before headcount is considered
(see Rule 3 matrix above), which is why B is anchored as roughly tier 4 on
the curve rather than tier 0 or tier 8.

Enemy growth rate (15%/tier used in Rule 2) comes from the actual A→B jump in
`encounters.md`, per-stat:

| Stat | Physical line (Brigand→Knight) | Magic line (Acolyte→Magus) |
|---|---|---|
| hp | +36% | +22% |
| atk/mag | +36% | +42% |
| def/res | **+140%** | +29% |
| skl | +33% | +25% |
| lck | +33% | +20% |
| spd | **-14%** | -13% |

Two things worth designing around directly: **`def`/`res` scales far harder
than everything else on the physical line** (this is *why* Rule 3's
def-heavy encounters exist and hit so hard), and **`spd` goes down**, not up
— later enemies lean into being harder to kill rather than faster, which
conveniently means the roster's own throttled units (Rookwood's `spd`,
notably) face less pressure from enemy speed scaling over time than they
would from `atk`/`def` scaling.

## Player-experience goal

Early campaign (tier 0, Encounter-A-equivalent missions) should feel like
**squad-building practice** — low individual lethality, the real puzzle is
"who do I bring and can I afford them," matching what the duel numbers show.
Mid-campaign (tier ~4, Encounter-B-equivalent) should feel like **the numbers
start mattering** — the same squad that steamrolled early missions can get
walled by a def-heavy or res-heavy enemy composition if the player hasn't
kept a physical *and* a magic answer in rotation. Late campaign, approaching
the 20% gap cap, should feel **consistently tense but fair** — the player who
has been rotating units and leveling normally should always have a
theoretically winnable answer, with the final boss as the one fight
explicitly designed to be the hardest in the game without breaking that
promise.

## Open items for validation

- The 15%/12% growth rates and the 20% cap are starting points derived from
  one data point (the A→B jump) — they should be re-checked once more
  reference encounters exist (a tier-8-equivalent late encounter would
  confirm whether the cap is well-placed).
- Rule 3's threat-profile alternation needs to be checked against actual
  mission pacing — alternating strictly every encounter may be too
  predictable ("it's always the opposite of last time"); a designer pass on
  sequencing (not just profile) is a natural next step.
- This system inherits every limitation of the duel model documented in
  `BALANCE_REPORT.md` Section 4 — most importantly here, headcount/squad-composition
  effects aren't modeled at all, and (per "Anchoring to the encounters"
  above) that gap matters more at low tiers than the stat-power gap does.

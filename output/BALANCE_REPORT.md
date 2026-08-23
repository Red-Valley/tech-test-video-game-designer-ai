# Hollow Crown — Balance Report

Method: measure with the reference sim (`sim/simulate.py`, extended with a
`--matrix` flag) → diagnose root causes from per-matchup data, not just
aggregate win% → change stats/costs → re-measure → repeat. All numbers below
are from `python sim/simulate.py --trials 3000-5000 --matrix`, cross-checked
on two seeds (7 and 99) to rule out RNG noise.

## Diagnosis

After running the sim through multiple iterations and testing the results, we came up with two results:

**Table 1 — Original draft (pre-Tier 1 rewrite)**

| Unit | Class | Cost | Win% | Win%/Cost |
|---|---|---:|---:|---:|
| Ser Halden | Knight | 6 | 78.5% | 13.08 |
| Rookwood | Myrmidon | 7 | 65.5% | 9.36 |
| Wisp | Cleric | 4 | 50.9% | 12.73 |
| Brennan | Soldier | 5 | 46.2% | 9.24 |
| Sable | Archer | 5 | 35.3% | 7.06 |
| Pyraxis | Battlemage | 9 | 23.6% | 2.62 |

**Table 2 — Matchup matrix (row unit's win% vs. column unit)**

| | Ser Halden | Rookwood | Brennan | Sable | Wisp | Pyraxis |
|---|---:|---:|---:|---:|---:|---:|
| Ser Halden | — | 99% | 100% | 100% | 14% | 79% |
| Rookwood | 1% | — | 71% | 90% | 76% | 89% |
| Brennan | 0% | 29% | — | 80% | 61% | 61% |
| Sable | 0% | 10% | 20% | — | 71% | 76% |
| Wisp | 86% | 24% | 39% | 29% | — | 77% |
| Pyraxis | 21% | 11% | 39% | 24% | 23% | — |

And after studying them, we come upon the following:

**Ser Halden: Auto-Include**
- 99–100% against three of five units, 79% against the most expensive unit in the roster. His only loss was to Wisp (14%), his only counter (Wisp's SPD 12 vs Halden's SPD 6 crosses the ≥5-point double-attack threshold, and Halden's own hit chance against her floors out). But beating 4 of 5 opponents, including the priciest one, for being the second cheapest unit made it immediately an Auto-Include in ANY team, regardless of encounter.

**Pyraxis: Trap pick.**
- SPD 5 was low enough that three of five opponents (Rookwood, Sable, Wisp) crossed the doubling threshold against him, and HP 20/DEF 4 meant he couldn't survive the extra attacks. Highest cost, worst unit — a textbook trap for anyone drafting off cost alone.

**Rookwood: Lack of identity | Conditional Auto-Include**
- Comparing it to Halden, he's just another copy of him with lower stats, not much going on into it. While he does win against Wisp (76%) in stark comparison to Halden (14%), he just turns into a version of Halden that cannot win against his stronger version but can deal with the one counter that Halden has. Even though he doesn't win 100% of the time against two members of the roster like Halden does, evening up the changes against the worst match-ups makes for it, making him in multiple scenarios, better than Halden itself. *(Conditional, not independent: his strength is specifically that he answers Halden's one weak matchup — unlike Halden, whose dominance holds regardless of context.)*

**Sable: Strictly worse Brennan | Lack of Identity**
- Same price, less HP, less DEF, no compensating SPD/SKL/LCK edge, she lost 0–20% into three of five matchups where Brennan did meaningfully better at the same cost. Not a pricing problem so much as an identity problem: no reason to pick her over Brennan.

**Wisp: Auto Include**
- Cheapest cost, solid aggregate win rate, and the one hard counter to the roster's strongest unit (Halden).

**Brennan: Unremarkable besides being a better Sable.**
- The only trait that makes Brennan interesting overall in the roster, is that he is a better version of another Unit straight up. Nothing enters into consideration to make him stand out. He's a multiman that can enter any team and do just generally good.

## Changes

First off, the changes were made with the expectations of each unit's class in mind, all while giving them a stronger identity so each pick is more interesting, not only raw stats vs raw stats:

- **Ser Halden: Number Tweaking and leaning into his Knight Role.**
  - Reduced his numbers to make it less absurdly powerful while keeping still his identity as pure numbers, it's good to have someone on the roster that while doesn't provide any other utility or special effects, it's pure brawn to battle.
  - Reduced his RES to make it more susceptible to Magic Casters as a Knight would be.
  - Reduced his HP in comparison to Rookwood, Halden focuses on the benefits of high defenses not so much HP, making him different from Rookwood.
  - He's still the strongest physical defense frontline and a solid striker.

- **Pyraxis: Leaned more into his role as Battlemage**
  - While I wanted to split his damage between MAG and ATK to make it more in line with his role, I preferred to follow the formulas and not change things that are already there defined.
  - Yet it would be more interesting to have it split between both stats, which would make Pyraxis more unique.
  - Make it tankier so it can be more of a frontline and not have to hide in the back, not as tanky as the melee roles, but not entirely made of paper.

- **Rookwood: Tweaks to stats and Identity rework**
  - Changed Rookwood to be more of an Anti-Mage, allowing him to shine in a different aspect compared to Halden
  - Increased his MOV by 1, since he's focused on hunting mages, he should be able to more easily close the gap and not get kited forever by mages.
  - Made him have more HP than the other melee from the roster, allowing him more survival against powerful casters plus his higher RES, while not demolishing his viability against melee. (Since he's expected to be in the frontline breaking through the troops)

- **Sable: Leaned more into its identity**
  - Focused on making her align more with the Ranger class, reducing defenses since they are meant to be more fragile yet agile.
  - Increased SPD and SKL to match, allowing for more favorable trades overall
  - Increased MOV and RANGE to match the fantasy of the class (Highest of the roster). It's expected that Archers will try to move and kite from far away enemies, as being reached by one means pretty much death.
  - Highest ATK of the roster, powerful, but very fragile.

- **Wisp: Rebalanced Stats, aligned more with its fantasy.**
  - Retooled it to not make it an Auto-included, tweaked numbers to make it feel more like a Cleric and not a do-all character.
  - Increased Mov and Range to match more with its Cleric class, allowing it to move more to evade battlers, and have higher range to provide sustain from a safe distance.
  - Increased baseline cost to make it a more stable tradeoff unit in comparison to the other.
    - Still a powerful and useful unit, more considering it's pure potential in utility abilities and spells.

- **Brennan: Gave it an Identity and distanced it from Sable.**
  - Focused on the Soldier Class, making him act more as the "Baseline" character from the roster. One that we can look at to base out the rest of. Landing in a solid 49.8%. He's someone reliable that doesn't excel YET in anything, but can and will grow into a stronger role once other systems (level-ups, class evolutions, items) come online.
    - This is also a consideration on the possibility of level ups, class evolutions, items, and other tertiary elements that can make Brennan more powerful.
    - Right now, Brennan works as a middle of the row unit for players that are not so sure on who else to bring, so acts as a safekeep in those scenarios, while not being the best choice overall.

## Before / After

The rewrite onto the Tier 1 point-budget system (see `GDD.md`'s Hard Cap Distribution System) replaced the original draft above with a fresh set of stats, so the "Baseline" column below is a new starting point, not the Table 1 numbers recomputed. Halden/Rookwood both read as auto-includes at first pass on this new draft. Bringing them down took three sim-verified iterations, not one:

| Unit | Baseline | Iter 1 | Iter 2 | Iter 3 (final raw) | Lever |
|---|---:|---:|---:|---:|---|
| Ser Halden | 68.5% | 64.8% | 65.7% | 58.7% | LCK, then SKL |
| Rookwood | 61.4% | 62.3% | 58.6% | 60.3% | SKL |
| Sable | 47.2% | 47.7% | 48.5% | 49.7% | (untouched, drifts with the matchups above) |
| Pyraxis | 44.3% | 45.3% | 46.2% | 47.6% | (untouched) |
| Brennan | 42.9% | 43.8% | 44.4% | 46.3% | LCK (–1, cap fix — see below) |
| Wisp | 35.7% | 36.0% | 36.7% | 37.4% | (untouched) |

Raw win% spread tightened from 32.8pp (68.5–35.7) at baseline to 22.9pp (60.3–37.4) after three iterations. The first lever tried on Halden was ATK — it failed twice (`-1` did nothing, `-2` crashed one matchup by 23pp via a hits-to-kill threshold) — so both units were tuned through LCK/SKL instead, which move win% continuously rather than stepping off a cliff.

One fix landed after the "final raw" column above: adding Tier 1 cap-checking to the Muster Roll tool (see `DESIGN_AI_WORKFLOW.md`) surfaced that Brennan's stat line totaled 101 points against the 100-point Tier 1 budget cap — 1 over, everyone else was at or under. Trimmed LCK 7→6 (the same continuous-stat lever established above, not ATK) and re-ran the sim on two seeds: Brennan's raw win% moved 46.3%→44.8%, a smooth ~1.5pp shift with no cliff behavior, confirming LCK was safe to touch here too. The table below reflects this final, cap-compliant number.

Final result, with Class Cost applied on top of raw win% (the step that converts sim output into deployment cost):

| Unit | Class | Raw win% (sim) | Class Cost | Adjusted win% | Cost | Win%/Cost |
|---|---|---:|---:|---:|---:|---:|
| Rookwood | Myrmidon | 60.3% | +5% | 65.3% | 8 | 8.16 |
| Ser Halden | Knight | 58.7% | +2% | 60.7% | 8 | 7.59 |
| Sable | Archer | 49.7% | +10% | 59.7% | 7 | 8.53 |
| Pyraxis | Battlemage | 47.6% | +10% | 57.6% | 7 | 8.23 |
| Wisp | Cleric | 37.4% | +12% | 49.4% | 6 | 8.23 |
| Brennan | Soldier | 44.8% | +5% | 49.8% | 6 | 8.30 |

No unit clears ~65% adjusted, and efficiency now holds a tight 7.59–8.55 band. This matches `output/units.balanced.csv`, the delivered roster.

## Limitations

Right now, the model has two distinct limitations:

- **No consideration of Mov/Range/Terrain:**
  - Characters like Wisp, Pyraxis and especially Sable have higher mov and range, and depending on the battlefield, that can absolutely turn the tide of victory in their favor.
  - Rather than fold this into an automated formula, MOV/RANGE is tweaked directly by human/designer judgment — not fed into the sim's baseline or the AI's rapid iteration. It's mostly based on direct human testing, and pulling it into a formula risked stacking unpredictably with Class Addition (an Archer's high MOV/RANGE plus her Class Cost, for instance, would have compounded into a stealth auto-include with no basis in her actual combat stats — caught and cut before it shipped).

- **No Support Abilities (Or Skills Overall):**
  - The Sim doesn't consider the utility of the characters besides their raw stats, which overall doesn't provide a realistic win% on the characters. This is most visible on characters like Wisp and Pyraxis.
    - That's why I still focus on the necessity of a proper design looking at them, not relying on the AI, as this considers things such as skill of the user, different combat scenarios, special scenario elements, ETC.
    - Yet, to provide some leverage to the system, and try to align their win rates more, the Class Addition is factored into the final result. Acting as a soft cushion to help us guide the total win rate % of the classes.
      - This system can also be tweaked and expanded for a bigger roster, as after testing, we can see the overall level of utility provided by a class, and adjust his Class Addition accordingly.

## Moving Forward

While these simple fixes help with the Sim Model limitations there's still something more important to consider in the future for it that would help with the Design balancing overall, and it's evolving the Sim to show:

- **Party Composition or Multi-Unit Squad Combat:** Allow the sim to form squads of the units, 2-3-4-5 units per team and duke it out against a team of similar or different quantities. Allowing for more testing scenarios and more data obtained from different compositions. Showing synergies, broken characters, underpowered ones ETC.
- **Pick Rates/Win Rates:** As users test the multi-unit Squad combat/Party Composition, we track how many times each character is picked and how much he wins in different scenarios, allowing us to know if the character needs a tweak to make it more interesting or if it needs some toning down to not make it an auto-include.

With these two elements, we can see how users are building up their teams and seeing how they are winning in different compositions. Helping us create a stronger Sim, that while it can provide us with a ton of information, is once again, not the final word, this Sim is a diagnostic tool, not what's written in stone. It still needs human input.

**Diagnosis:**

Based on the raw data provided by the simulation displayed in the following chart one can arrive to the following conclusions:

- **Ser Halden, the Knight, is the auto-include unit**. It has the best win rate in the game at the 2nd-cheapest cost, and his win%/cost (*efficiency*) of 13.07 is nearly identical to Wisp's. Wisp is the one unit whose combat role (Cleric/support) explains an undervalued combat stat line, whereas Halden is a **"pure fighter"** Knight with no such excuse. He's efficient in a way nothing else in the roster is. 

- **Pyraxis, the Battlemage, is the trap pick.** Worst win rate and highest cost. It is the only unit that's simultaneously bad and expensive. With an efficiency of 2.61 is** 5x worse** than the next-worst unit (Sable, 7.00).

| UNIT | CLASS | COST | WIN% | WIN%/COST |
|---|---|---|---|---|
| Ser Halden | Knight | 6 | 78.4% | 13.07 |
| Rookwood | Myrmidon | 7 | 65.3% | 9.33 |
| Wisp | Cleric | 4 | 51.2% | 12.79 |
| Brennan | Soldier | 5 | 46.6% | 9.32 |
| Sable | Archer | 5 | 35.0% | 7.00 |
| Pyraxis | Battlemage | 9 | 23.5% | 2.61 |

Base simulation results from the given unit stats.

On the other hand, these results highlight an oversight in the simulation itself. Not knowing the individual matchup win rates doesn’t give a clear view of when/if a unit is dominant or dominated by the others. Expanding the simulation tool to also include a matrix of the individual paring win rates, surfaces a pattern the aggregate win-rate table hid completely: this roster isn't evenly imbalanced, **it's polarized**. Several units have hard 0–1% laydowns against specific opponents rather than gradually-losing matchups. 

| -- | Halden | Rookwood | Brennan | Sable | Wisp | Pyraxis |
|---|---|---|---|---|---|---|
| Halden | -- | 99.0% | 100.0% | 100.0% | 13.9% | 79.3% |
| Rookwood | 1.0% | -- | 71.1% | 91.2% | 75.6% | 87.8% |
| Brennan | 0.0% | 28.9% | -- | 80.0% | 61.5% | 62.6% |
| Sable | 0.0% | 8.8% | 20.0% | -- | 70.7% | 75.4% |
| Wisp | 86.1% | 24.4% | 38.5% | 29.3% | -- | 77.6% |
| Pyraxis | 20.7% | 12.2% | 37.4% | 24.6% | 22.4% | -- |

Matchup matrix — win rate for ROW unit vs COLUMN unit.

Key insights based on this new information:

- **Halden is structurally unbeatable by three of five units.** Rookwood, Brennan, and Sable each win 0–1% against him. The entire physical archetype in this roster has zero equity against its own best member. A cost increase prices this correctly but doesn't fix it. I would continue being a unit that three-fifths of the roster mathematically cannot beat, just at a higher price. This is a stronger argument for trimming a stat (probably atk or def) rather than pricing alone. 

- **Rookwood is a quiet second auto-include, mostly hidden by aggregate win rate. **Its  65.3% headline number makes it look like a *"pretty good, not broken"* unit. But his aggregate is dragged down almost entirely by one 1% loss to Halden, if/when Halden gets nerfed Rookwood becomes  the new de facto best pick.

- **Sable's problem isn't "she's weak," it's "she has no answer to melee."** She beats both casters solidly (71%, 75%) and loses to all three physical units, two of them as total laydowns (0%, 9%). A flat stat buff risks either not fixing the Halden/Rookwood matchups or overcorrecting her into beating casters even harder. The more defensible fix is probably to reprice her as a situational pick rather than try to make her competitive into melee.

- **Brennan is the plain unit by design. **Zero laydowns in either direction except the one everyone has with Halden. This is the basic unit and other units can be balanced around these base values.

- **Pyraxis has no niche at all. **It has zero dominant matchups and loses to everyone, including the other magic unit (Wisp, 22%). Repricing alone leaves a unit nobody has any reason to bring even for free, since "cheap and bad in every matchup" still loses the encounter. 

Finally, after reviewing the full stats and the extended simulation the following archetypes and patterns can be extracted/inferred:

**Archetypes** 

| Unit | Class | Standout Stats | Standout Weaknesses | Archetype Read |
|---|---|---|---|---|
| Ser Halden | Knight | hp 32 (highest), def 12 (highest), atk 16 (highest) | res 4 — lowest single stat in the roster | Armored bruiser. Huge physical EHP and offense, with a magic-shaped hole built into the numbers. |
| Rookwood | Myrmidon | spd 16 (highest), skl 15 (highest) | def 6, hp 24 (2nd/3rd lowest) | Glass-cannon skirmisher. Built entirely around doubling and accuracy/crit, at the cost of bulk. |
| Brennan | Soldier | none — no stat ranks 1st | none — no stat ranks last | True generalist. Sits mid-pack on every column; the "plain" baseline unit by design. |
| Sable | Archer | atk 13 (tied-2nd), skl 11 (2nd), only non-caster with range 2 | none glaring | Precision skirmisher with reach. Reads as a safer, slightly weaker Rookwood on paper. |
| Wisp | Cleric | res 9 (highest), spd 12 (2nd) | atk 7, modest mag 12 | Defensive/support caster. Statline says "survive and outrun melee," not "out-damage the roster." |
| Pyraxis | Battlemage | mag 18 — highest single stat in the game (~1.5x Wisp's) | hp 20, def 4, lck 4 (all lowest), spd 5 (2nd lowest) | Intended nuker/glass cannon. The offense stat is a real spike, but everything needed to deliver it (speed, luck, survivability) is at the floor. |

**Patterns - **The six units split cleanly into three pairs:

- **Armor/front-line:** Halden, Brennan - High HP/DEF, low-mid SPD, physical.

- **Skirmisher:** Rookwood, Sable - High SPD/SKL, lower DEF, precision-and-speed oriented (Rookwood is the extreme end, Sable the moderate end).

- **Caster:** Wisp, Pyraxis - the only two magic-type units and the only two with RES as a relevant stat, both with RANGE 2.


**Before/after:** 

**First iteration - AI assisted balance proposal**

Based on the previous insights the AI suggests the following changes:

- **Halden**** DEF ****12 → 10:** Un-clamps damage from Rookwood/Brennan/Sable (1 dmg → 3 dmg each) without touching his offense or his res 4 weakness to Wisp, which is healthy design. 

- **Pyraxis SPD 5 → 9:** Below Rookwood's 16 (still gets doubled by the roster's speed archetype, correctly) but above Sable's 11 and Wisp's 12 (removes two undeserved doubles).

- **Pyraxis LCK 4 → 6:** Was the lowest stat in the game; small bump reduces incoming crit and nudges his own accuracy without inflating his mag 18 burst identity. 

- **Brennan SPD 9 → 12: **Extend its SPD just enough to cross the SPD doubling threshold against Halden.

These new stats produce the following results in the simulation:

| UNIT  | CLASS  | COST  | WIN%  | WIN%/COST |
|---|---|---|---|---|
| Rookwood  | Myrmidon  | 7  | 68.5% | 9.79 |
| Ser Halden   | Knight  | 6  | 60.1% | 10.01 |
| Brennan  | Soldier  | 5  | 54.0% | 10.80 |
| Pyraxis  | Battlemage  | 9 | 47.1% | 5.24 |
| Wisp  | Cleric  | 4 | 40.2% | 10.05 |
| Sable  | Archer  | 5 | 30.1% | 6.02 |

Matchup matrix — win rate for ROW unit vs COLUMN unit:

| -- | Halden | Rookwood | Brennan | Sable | Wisp | Pyraxis |
|---|---|---|---|---|---|---|
| Halden | -- | 76.2% |  63.1% | 78.4% | 13.8% | 68.9% |
| Rookwood | 23.8% | -- | 68.1% | 90.8% | 76.4% | 83.6% |
| Brennan | 36.9% | 31.9% | -- |  83.4% | 64.4% | 53.5% |
| Sable | 21.6% | 9.2% | 16.6% | -- | 70.6% | 32.3% |
| Wisp | 86.2% | 23.6% | 35.6% | 29.4% | -- | 26.0% |
| Pyraxis | 31.1% | 16.4% | 46.5% | 67.7% | 74.0% | -- |

Key takeaways after this first (AI Assited) approach:

- **Halden is no longer structurally unbeatable**. Its only laydown left is the intentional Wisp counter, which is healthy design.

- **Pyraxis nearly doubled its win rate** (23.5% → 47.1%) purely from surviving long enough to use its MAG stat.

- **Sable lost its identity/archetype. **With it’s unchanged stats, and Pyraxis overall improvements, Sable is no longer the perfect counter to caster type units.

Notes for the next iteration:

- Increase Sable’s SKL/LCK to improve it’s critical% therefore raising its win rate over Pyraxis, restoring some equity without re-breaking Wisp's fix.

- Include in stat changes/balance the MOV/RANGE stats overlooked by the AI. Even though they don't impact the simulation, they have real effects on gameplay.

- Reprice based on the new stats. Adjusting the unit cost will bring the overall balance closer to its final shape.

**Second iteration - Adding MOV, RANGE and COST to the equation**

Based on the previous notes and key takeaways the following changes are made:

- **Sable SKL 11 → 14:** Increases hit% and crit% improving its matchups with both Halden and Pyraxis.

- **Sable RANGE 2 → 3: **Althoug this change is not reflected in the simulation it gives Sable a small advantage over higher MOV units, making it a counter.

- **Halden COST 6 → 5**

- **Rookwood COST 7 →  8**

- **Brennan COST 5 →  4**

- **Sable COST 5 → 7**

- **Wisp COST 4 →  5**

- **Pyraxis COST 9 → 6**

These new stats produce the following results in the simulation:

| UNIT  | CLASS  | COST  | WIN%  | WIN%/COST |
|---|---|---|---|---|
| Rookwood  | Myrmidon  | 8 | 67.7% | 8.47 |
| Ser Halden   | Knight  | 5 | 58.6% | 11.73 |
| Brennan  | Soldier  | 4 | 52.6% | 13.16 |
| Pyraxis  | Battlemage  | 6 | 45.7% | 7.62 |
| Wisp  | Cleric  | 5 | 38.9% | 7.78 |
| Sable  | Archer  | 7 | 36.3% | 5.19 |

Matchup matrix — win rate for ROW unit vs COLUMN unit:

| -- | Halden | Rookwood | Brennan | Sable | Wisp | Pyraxis |
|---|---|---|---|---|---|---|
| Halden | -- | 76.2% |  63.1% | 71.0% | 13.9% | 69.0% |
| Rookwood | 23.8% | -- | 68.2% | 86.6% | 76.4% | 83.6% |
| Brennan | 36.9% | 31.8% | -- | 76.7% | 64.4% | 53.4% |
| Sable | 29.0% | 13.4% | 23.3% | -- | 76.7% | 39.3% |
| Wisp | 86.1% | 23.6% | 35.6% | 23.3% | -- | 25.9% |
| Pyraxis | 31.1% | 16.4% | 46.6% | 60.7% | 74.1% | -- |

Key takeaways after this second iteration:

- **Introducing both MOV and RANGE stats into the formula, highlights a clear limitation inside the simulation tool.**

- Once a ranged unit (RANGE > 1) is in range** **of a unit with =< MOV, it can always escape being attacked by retreating and still be in range to attack the =< MOV unit in the next turn. This phenomenon is known as Kiting. 

- For ranged units with lower MOV stat than a melee unit  (RANGE <= 1), there's a brief window during which the ranged unit can attack before the melee unit closes the distance (Number of turn advantage is calculated with the following formula: MOV range unit - MOV melee unit + RANGE range unit). That is why even though Sable has the lowest winrate of all the units, the higher range stat gives it a clear advantage, therefore it is priced higher than other ranged units.

- **Rookwood priced highest (8) despite not having the highest duel win rate.** Halden actually wins more 1v1 duels raw (58.6% vs Rookwood's own strong-but-not-highest number), but Rookwood is the *only* unit in the entire roster that can catch a high MOV unit (a kiter).

- **At first glance, the efficiency column might seem unbalanced**, but the cost calculation actually accounts for the MOV and RANGE stats and the kiting phenomenon, factors that aren't captured in the simulation itself.

Notes for the next iteration:

- The MOV stats for Brennan and Halden should be tweaked to avoid a clear disadvantage against ranged enemies assuming in the encounter maps there are no clear chokepoints and terrain that would make open-field kiting less than "perfect" in practice.

- At this point it is evident that **every ranged unit perfectly kites every melee unit except Rookwood**. A squad has zero mechanical ability to force an engagement against a kiting-heavy enemy lineup without Rookwood. For this reason next iteration should strive to balance the MOV stats of almost every unit to fix the kiting problem.


**Changes** 

**Third and last iteration - Fixing the kiting problem, adjusting costs and fitting everyone to the new Class Type System**

Based on the previous notes, key takeaways and the new sistem the following changes were made:

- **Halden MOV 4 → 5: **Addresses the kiting problem.

- **Sable MOV 5 → 4: **Addresses the kiting problem.

- **Pyraxis MOV 5 → 4: **Addresses the kiting problem.

- **Sable LCK 7 → 12:** Gives it a broad, defensible improvement without creating a single new laydown

- **Overall cost adjustments and Pyraxis COST 9 → 5: **Every unit is now tightly grouped, making the efficiency flatter than before.

These new stats produce the following results in the simulation:

| UNIT  | CLASS  | COST  | WIN%  | WIN%/COST |
|---|---|---|---|---|
| Rookwood  | Myrmidon  | 7 | 65.8% | 9.40 |
| Ser Halden   | Knight  | 5 | 55.8% | 9.30 |
| Brennan  | Soldier  | 5 | 50.1% | 10.02 |
| Sable  | Archer  | 6 | 47.0% | 9.40 |
| Pyraxis  | Battlemage  | 5 | 43.8% |  8.77 |
| Wisp  | Cleric  | 4 | 37.4% | 9.35 |

Matchup matrix — win rate for ROW unit vs COLUMN unit:

| -- | Halden | Rookwood | Brennan | Sable | Wisp | Pyraxis |
|---|---|---|---|---|---|---|
| Halden | -- | 76.2% |  63.1% | 57.0% | 13.9% | 68.9% |
| Rookwood | 23.8% | -- | 68.1% | 77.9% | 76.0% | 83.4% |
| Brennan | 36.9% | 31.9% | -- | 63.7% | 64.5% | 53.4% |
| Sable | 43.0% |  22.1% | 36.3% | -- | 84.4% | 49.3% |
| Wisp | 86.1% | 24.0% | 35.5% | 15.6% | -- | 25.8% |
| Pyraxis | 31.1% | 16.6% | 46.6% | 50.7% | 74.2% | -- |

And expanding the simulation to include the class types (hit+-10 crit+-6) adjustment to the stats, it produces the following results:

| UNIT  | CLASS  | COST  | WIN%  | WIN%/COST |
|---|---|---|---|---|
| Rookwood  | Myrmidon  | 7 | 64.0% | 9.15 |
| Brennan | Soldier | 5 | 55.4% | 11.08 |
| Sable | Archer  | 5 | 52.0% | 10.41 |
| Ser Halden | Knight  | 6 | 48.8% | 8.14 |
| Pyraxis  | Battlemage  | 5 | 42.1% |  8.43 |
| Wisp  | Cleric  | 4 | 37.6% | 9.39 |

A balanced roster trends toward ~50% win rate and a flat WIN%/COST column.

Wide spreads in either are the imbalances to diagnose and fix.

Matchup matrix — win rate for ROW unit vs COLUMN unit:

| -- | Halden | Rookwood | Brennan | Sable | Wisp | Pyraxis |
|---|---|---|---|---|---|---|
| Halden | -- | 40.8% |  62.8% | 57.1% | 13.9% | 69.5% |
| Rookwood | 59.2% | -- | 67.8% | 51.5% | 75.8% | 65.9% |
| Brennan | 37.2% | 32.2% | -- | 64.1% | 63.9% | 79.6% |
| Sable | 42.9% |  48.5% | 35.9% | -- | 84.0% | 48.9% |
| Wisp | 86.1% | 24.2% | 36.1% | 16.0% | -- | 25.4% |
| Pyraxis | 30.5% | 34.1% | 20.4% | 51.1% | 74.6% | -- |

Key takeaways after this second iteration:

- **The are zero unintended laydowns. **The only ≥85%/≤15% matchup in the entire pair matrix is Halden vs. Wisp (13.9%/86.1%).

- **4 edge cases are addressed with the new system**

- **Archer beats Myrmidon: **Corrects Sable's ~13–22% deficit against Rookwood across every roster revision tested “a precise shot punishes a charging duelist before it closes.”

- **Myrmidon beats Knight: **Corrects Rookwood's ~24% deficit vs. Halden, and curbs Halden's overall dominance (he was consistently the strongest or second-strongest unit pre-typing). 

- **Battlemage beats Myrmidon: **Corrects Pyraxis's ~16% deficit vs. Rookwood, and curbs Rookwood's own dominance from the other side.

- **Soldier beats Battlemage: **The one edge chosen to reinforce rather than correct (their raw matchup is close to even) — gives Brennan a deliberate, intentional niche rather than leaving him "the generalist with no identity." 

Three of the four cases (Archer > Myrmidon, Myrmidon > Knight, Battlemage > Myrmidon) directly address matchups where one class was structurally outperforming another beyond what its cost or role justified. The fourth (Soldier > Battlemage) is the one case chosen to reinforce rather than correct. Their raw matchup runs close to even, and the edge exists to give Soldier a clear, intentional niche as the class's counter-caster answer, rather than being purely reactive to a balance problem.

Comparing the Original vs Final stats reveals that the Win-rate spread: 54.9 points originally (78.4% − 23.5%) → 30.1 points now, roughly halved. Cost-efficiency spread (WIN%/COST): 10.46 originally → 1.45 in the raw view.


**Limitations**

- **Excluding the MOV and RANGE stats from the simulation:** creates a gap between real gameplay and the simulated win rate/efficiency of each unit, as evidenced by the Key Takeaways from the second iteration.

- **Not simulating squad encounter:** relying on 1v1 win rates for balancing ignores possible combinations that could be far superior to others. Units that don't seem unbalanced alone can become an auto-include as a companion in every encounter.

- **Missing information on other game mechanics:** is key to understanding the full picture needed for balancing. For example, how grid size and level design affect balance.

- **Real player experience:** while this is a good starting point for balancing the game, real player experience is essential. Playtesting provides a lot of balance insights, both through feedback and analytics. Gathering win rate and pick rate analytics in real contexts and the reasoning behind each will show where and why the units are unbalanced.

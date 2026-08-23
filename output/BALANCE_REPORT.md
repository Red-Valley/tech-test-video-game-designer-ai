\## 1. Baseline



I first ran the reference simulator using 5,000 trials with seed 7.

The goal of this pass was to establish a baseline before making any balance changes, and got this results.



| UNIT | CLASS | COST | WIN% | WIN%/COST |

| :--- | :--- | :--- | :--- | :--- |

| Ser Halden | Knight | 6 | 78.4% | 13.07 |

| Rookwood | Myrmidon | 7 | 65.3% | 9.33 |

| Wisp | Cleric | 4 | 51.2% | 12.79 |

| Brennan | Soldier | 5 | 46.6% | 9.32 |

| Sable | Archer | 5 | 35.0% | 7.00 |

| Pyraxis | Battlemage | 9 | 23.5% | 2.61 |



\### Initial Observations



\- Halden: very high win rate despite a mid-range deployment cost (critical auto-include).

&#x20; - Its combination of 32 HP and 12 DEF makes it virtually unkillable by physical attackers, while its 16 ATK ensures killing most units in 2 hits. Despite its low SPD (6) making it vulnerable to follow-up attacks, can survive long enough to land hits. At 6 cost, offers disproportionate value performing like an 8-9 cost unit. This creates a 'must-pick' scenario where choosing anyone else is usually suboptimal.

&#x20; 



\- Pyraxis: very low win rate despite being the most expensive unit (critical trap).

&#x20;   - The most expensive unit but performs the worst. At 20 HP and 4 DEF, can dies in 1-2 physical hits. Its SPD 5 ensures being doubled by all units except Halden. Its 18 MAG is threatening on paper, but can rarely survive long enough to use it more than once. At 9 cost, is a liability – picking it actively hurts your chances.





\- Wisp: close to the desired 50% win rate and highly efficient for its cost.

&#x20; - Has a healthy win rate (close to 50%). However, at 4 cost, its WIN%/COST is 12.79, nearly as high as Halden's (13.07). This means it's severely underpriced for its performance. In any deployment system, a 4-cost unit should not deliver near-50% win rates; it can create a 'value pick' that warps economic decisions.





\- Secondary issues:

&#x20; - RookWood's (65.3%) is slightly overperforming, likely due to its high SPD (16) enabling frequent follow-up attacks. Sable (35.0%) is underperforming, its stat profile lacks a clear identity (average ATK (13), average SPD (11), average bulk). Brennan (46.6%) is the only unit near the ideal 50% baseline.



\---



\## 2. First Iteration



I tested out 4 main changes:



\- Reducing Halden's HP to 26 - With 12 DEF, physical attacks can deal it 0–2 damage per hit, so Halden still stops them, but now mages can actually kill it in 2-3 hits instead of 4-5. This could create a counter play where Halden dominates physical units but loses to magic.





\- Increasing Pyraxis's SPD to 8 – Since SPD difference ≥ 5 triggers a follow-up, at SPD 8 now only gets doubles from Rookwood (SPD 16) and Sable (SPD 13).





\- Increasing Wisp's cost to 6 – Simple economic correction. It doesn't need stat changes because its win rate is already the gold standard (51%).





\- Increasing Sable's SPD to 13 – At 13 SPD, can double Halden (SPD 6) and Pyraxis (SPD 8). And also avoids being doubled by Wisp (SPD 12). This gives it a speed niche without making it broken.



And running the simulator with those changes, I got the following:



| UNIT | CLASS | COST | WIN% | WIN%/COST |

|---|---|---|---|---|

| Ser Halden | Knight | 6 | 71.4% | 11.89 |

| Rookwood | Myrmidon | 7 | 58.4% | 8.34 |

| Brennan | Soldier | 5 | 44.5% | 8.90 |

| Sable | Archer | 5 | 43.5% | 8.69 |

| Pyraxis | Battlemage | 9 | 41.5% | 4.61 |

| Wisp | Cleric | 6 | 40.8% | 6.81 |



\### Observations



\- Halden at 71.4% (cost 6, WIN%/COST 11.89) – Still an auto-include. Its 26 HP + 12 DEF is still too much for the cost. It needs either more HP reduction or a cost increase.





\- Pyraxis at 41.5% (cost 9, WIN%/COST 4.61) – It's surviving now, but at 9 cost, is still a terrible investment. Even if it hit 50% win rate, its WIN%/COST would only be 5.56—far below the \~8-9 range of others. its cost must drop, and needs more HP to actually trade hits.





\- Wisp at 40.8% (cost 6) – Went from a value bomb to underpowered. At cost 5, it'd probably land around 46-48%—right in the sweet spot.





\- Brennan at 44.5% – Slightly weak. A small SKL (9) or ATK (13) buff would push it to \~48%.





\- Rookwood at 58.4% – Slightly high. A tiny SKL (15) nerf would bring it to \~54%.



\---



\## 3. Second Iteration



I tested out this changes:



\- Reducing Halden's HP to 24 and increasing its cost to 7 - Should bring its win rate down to \~62-65% and its WIN%/COST to \~8.9–9.3—right in line with everyone else.





\- Increasing Pyraxis's HP to 28 and reducing its cost to 7 – Its current 20 HP is still too low. At 28 HP + 4 DEF + 8 SPD, it could survive 2-3 hits and gets to use its 18 MAG properly. This should push it to \~48-52%. At 9 cost, even with 50% win rate, its WIN%/COST = 5.56 (too low). At cost 7, if it hits 50%, its ratio = 7.14, still a bit low but acceptable, and at cost 6 woud be a value bomb.





\- Reducing Wisp's cost to 5 – At cost 4 it was 51.2%. At cost 6 it's 40.8%. Cost 5 should land it around 46-48%.





\- Increasing Sable's SKL to 12 – It's at 43.5%—good but slightly below target. +1 SKL adds a couple percent hit/crit, pushing it to \~46%.



And running the simulator with those changes, I got the following:



| UNIT | CLASS | COST | WIN% | WIN%/COST |

|---|---|---|---|---|

| Ser Halden | Knight | 7 | 64.7% | 9.24 |

| Pyraxis | Battlemage | 7 | 58.1% | 8.31 |

| Rookwood | Myrmidon | 7 | 52.3% | 7.47 |

| Sable | Archer | 5 | 43.6% | 8.72 |

| Brennan | Soldier | 5 | 43.0% | 8.59 |

| Wisp | Cleric | 5 | 38.3% | 7.67 |



\### Observations



\- Halden – Better, but still dominant (64.7%) The cost increase flattened its efficiency (13.07 → 9.24), bringing its WIN%/COST in line with the rest of the roster. However, its combat win rate (64.7%) remains too high. its 24 HP combined with 12 DEF still lets him shrug off physical attackers.





\- Pyraxis – Over-achieved (58.1%) Raising its HP to 28 makes it survive long enough to land multiple 18 MAG spells. However, the target was overshot. At 58.1%, Now is the second-strongest unit in the roster.





\- Wisp – Collapsed unexpectedly (38.3%) Lowering its cost from to 5 was meant to recover it from 40.8% back toward 48%. Instead, dropped further to 38.3%. This tells that its weakness is purely stat-based, not cost-based.





\- Sable – +1 SKL was ineffective (43.5% → 43.6%) This reveals that its problem isn't accuracy or crit rate – it's that it deals too little raw damage to overcome others. It needs a different lever (ATK or SPD breakpoints) to become relevant.





\- Rookwood \& Brennan – Rookwood's (52.3%) is now the healthiest unit in the roster. Brennan's (43.0%) underperformed slightly, likely because Halden and Pyraxis still dominate their matchups against it.



\## 4. Third Iteration



I tested out this changes:



\- Increasing Halden's HP to 25 and reducing its DEF to 11 – Its current HP (24) and DEF (12) made it too durable against physical attackers. By increasing HP to 25 and reducing DEF to 11, physical units can now deal chip damage while Halden remains tanky enough to survive.





\- Increasing Pyraxis's HP to 28 and reducing its cost to 6 – Its current HP (26) at cost 7 gave it 58.1% win rate but poor cost-efficiency (8.31). By increasing HP to 28 and reducing cost to 6, it maintains combat performance while improving its WIN%/COST ratio.





\- Reducing Rookwood's HP to 23, increasing its ATK to 13, and reducing its SKL to 11 – Its current HP (24), ATK (12), and SKL (13) gave it 52.3% win rate. By reducing HP slightly, increasing ATK for more consistent damage, and reducing SKL to lower crit/accuracy, its combat performance should stay around 50% while maintaining its identity as a fast unit.





\- Increasing Sable's ATK to 14, reducing its SKL to 10, and increasing its cost to 6 – Its current ATK (13), SKL (12), and cost (5) gave it 43.6% win rate and 8.72 WIN%/COST. By increasing ATK for more damage, reducing SKL to prevent overperformance, and increasing cost to align efficiency with the rest of the roster.





\- Increasing Brennan's ATK to 14 and SKL to 11 – Its current ATK (13) and SKL (10) gave it 43.0% win rate. By increasing both ATK and SKL slightly, its damage output and accuracy improve, pushing it toward \~50%.





\- Increasing Wisp's HP to 26, increasing its MAG to 14, and increasing its cost to 6 – Its current HP (24), MAG (12), and cost (5) gave it a critical 38.3% win rate – the weakest unit in the roster. By increasing HP for survivability and MAG for more impact, it can now survive long enough to be effective. The cost increase aligns its efficiency with the rest of the roster.





And running the simulation gave the following:



| UNIT | CLASS | COST | WIN% | WIN%/COST |

|---|---|---|---|---|

| Wisp | Cleric | 6 | 50.8% | 8.47 |

| Sable | Archer | 6 | 50.2% | 8.37 |

| Rookwood | Myrmidon | 7 | 50.1% | 7.15 |

| Ser Halden | Knight | 7 | 50.0% | 7.15 |

| Brennan | Soldier | 5 | 49.8% | 9.96 |

| Pyraxis | Battlemage | 6 | 49.1% | 8.18 |





\### Observations



\- Halden dropped from 64.7% to 50.0% – the combined HP increase and DEF reduction landed it exactly at the ideal baseline.





\- Pyraxis dropped from 58.1% to 49.1% while its cost reduction improved its WIN%/COST from 8.31 to 8.18.





\- Rookwood stayed healthy, moving slightly from 52.3% to 50.1% – its rebalanced stats maintained its performance while keeping it within the healthy range.





\- Sable rose from 43.6% to 50.2% – the ATK increase gave it meaningful damage, while the SKL reduction prevented overperformance. Its cost increase aligned its efficiency from 8.72 to 8.37.





\- Brennan rose from 43.0% to 49.8% – the ATK and SKL increases provided a modest but effective push toward 50%.





\- Wisp rose from 38.3% to 50.8% – the HP and MAG increases addressed its critical underperformance, making it survivable enough to use its magic effectively. The cost increase aligned its efficiency from 7.67 to 8.47.





\### Limitations



The duel simulator is a very useful tool for identifying raw statistical imbalances, but it represents only a fraction of what happens in an actual tactical RPG encounter. This is how I would validate the roster's balance in a real gameplay context based on what the current simulator can't see:



\- Positioning \& Movement

&#x20; - The duel model ignores movement range and terrain. 

&#x20; - A faster unit can choose engagements, hit-and-run slower units, or flee bad matchups.

&#x20; - \*\*Validation:\*\* Run grid-based simulations using the provided encounters.md. Observe whether units with high movement consistently overperform in spatial combat.





\- Attack Range

&#x20; - Ranged units can attack from 2 tiles away, potentially landing free hits before melee units close the gap.

&#x20; - Melee units may not be able to counter-attack ranged units, which the duel model assumes every turn.

&#x20; - \*\*Validation:\*\* Test 2v2 and 3v3 simulations with mixed ranged/melee compositions. Track how often ranged units get free attacks. If ranged units overperform, reduce their HP or DEF to compensate.





\- Healing-as-Support

&#x20; - Wisp's value in duels is self-sustain (MAG vs. RES). In squad combat, its healing keeps multiple allies alive, which the duel model cannot simulate.

&#x20; - A healer's impact scales with team size – a 1v1 undervalues support roles.

&#x20; - \*\*Validation:\*\* Run 4v4 squad tests with and without Wisp. If teams with Wisp consistently win, consider increasing its cost to 7 or reducing its MAG.





\- Squad Composition \& Synergy

&#x20; - The duel model ignores focus fire, body-blocking, and mixed damage pressure (physical + magical).

&#x20; - A unit's squad win rate may differ significantly from its duel win rate.

&#x20; - \*\*Validation:\*\* Run squad-based simulations with random team compositions (4 units per side). Track each unit's win rate when included in a squad. Large discrepancies (e.g., 50% duel win rate but 60% squad win rate) would indicate role imbalance.





\- Encounter-Specific Balance

&#x20; - The provided encounters include specific enemy compositions that may favor or counter certain units.

&#x20; - A unit with 50% duel win rate might have 70% win rate against a specific enemy type.

&#x20; - \*\*Validation:\*\* Run each encounter from encounters.md through the simulator. If any unit dominates or struggles in the provided scenarios, adjust accordingly.


\### Phase 1: Diagnosis



\*\*Prompt 1: Initial Data Analysis\*\*



```

I ran a combat simulator for 6 units and got these results:



| UNIT | CLASS | COST | WIN% | WIN%/COST |

| Ser Halden | Knight | 6 | 78.4% | 13.07 |

| Rookwood | Myrmidon | 7 | 65.3% | 9.33 |

| Wisp | Cleric | 4 | 51.2% | 12.79 |

| Brennan | Soldier | 5 | 46.6% | 9.32 |

| Sable | Archer | 5 | 35.0% | 7.00 |

| Pyraxis | Battlemage | 9 | 23.5% | 2.61 |



The combat system uses these formulas:



\- Hit Rate = clamp(75 + SKL×2 − SPD×2 − LCK, 30, 100)



\- Crit Rate = clamp(SKL//2 + LCK − LCK//2, 0, 50)



\- SPD difference ≥ 5 triggers a follow-up attack



What does this tell you about the roster balance?

```



\*\*What the AI produced:\*\*

\- Identified Ser Halden (78.4%) as a critical auto-include.

\- Identified Pyraxis (23.5%, cost 9) as a severe trap pick.

\- Identified Wisp (51.2%, cost 4) as a value bomb with poor cost-efficiency.

\- Identified Sable (35.0%) as underperforming.

\- Recommended specific stat interventions: reduce Halden's HP, increase Pyraxis's HP and SPD, increase Wisp's cost.



\*\*How I validated:\*\* I ran the simulator with the suggested changes and compared the results. The initial diagnostic was accurate – the AI correctly identified the outlier units and their root causes.



\---



\### Phase 2: Iterative Balance



\*\*Prompt 2: Iteration 1 Design\*\*



```

I applied these changes:



Halden HP 32→26



Pyraxis SPD 5→8



Wisp cost 4→6



Sable SPD 11→13



I got these results:



| UNIT | WIN% | WIN%/COST |

| Ser Halden | 71.4% | 11.89 |

| Rookwood | 58.4% | 8.34 |

| Brennan | 44.5% | 8.90 |

| Sable | 43.5% | 8.69 |

| Pyraxis | 41.5% | 4.61 |

| Wisp | 40.8% | 6.81 |



What should I change next?

```





\*\*What the AI produced:\*\*

\- Identified that Halden still overperformed (71.4%).

\- Identified that Wisp was overcorrected (40.8%).

\- Identified that Pyraxis had terrible cost-efficiency (4.61) despite improved win rate.

\- Recommended specific stat changes for a second iteration.



\*\*How I validated:\*\* I applied the recommended changes and ran the simulator again. The results matched the AI's predictions within a few percentage points.



\---



\*\*Prompt 3: Iteration 2 Design\*\*



```

I applied these changes:



Halden HP 26→24, Cost 6→7



Pyraxis HP 20→28, Cost 9→7



Wisp Cost 6→5



Rookwood SKL 15→13



Brennan SKL 9→10



Sable SKL 11→12



I got these results:



| UNIT | WIN% | WIN%/COST |

| Ser Halden | 64.7% | 9.24 |

| Pyraxis | 58.1% | 8.31 |

| Rookwood | 52.3% | 7.47 |

| Sable | 43.6% | 8.72 |

| Brennan | 43.0% | 8.59 |

| Wisp | 38.3% | 7.67 |



What's happening and what should I change?

```





\*\*What the AI produced:\*\*

\- Diagnosed that Halden was still too tanky due to DEF 12.

\- Diagnosed that Pyraxis overshot to 58.1% due to HP 28.

\- Diagnosed that Wisp collapsed to 38.3% because Pyraxis and Sable buffs directly countered her.

\- Recommended more targeted changes.



\*\*How I validated:\*\* I cross-referenced the AI's diagnosis with the actual stat changes and confirmed the reasoning made sense.



\---



\### Phase 3: Final Iteration \& Validation



\*\*Prompt 4: Final Pass Design\*\*



\*At this point, I began making my own changes and only asked the AI to help with documentation. The final iteration was designed based on accumulated data, not AI suggestions.\*



\---



\### Phase 4: Documentation



\*\*Prompt 5: Report Writing\*\*



```

I have this data from my final iteration:



| UNIT | COST | WIN% | WIN%/COST |

| Wisp | 6 | 50.8% | 8.47 |

| Sable | 6 | 50.2% | 8.37 |

| Rookwood | 7 | 50.1% | 7.15 |

| Ser Halden | 7 | 50.0% | 7.15 |

| Brennan | 5 | 49.8% | 9.96 |

| Pyraxis | 6 | 49.1% | 8.18 |



Can you help me write the Iteration 3 section of my BALANCE\_REPORT.md?

```





\*\*What the AI produced:\*\* A structured report section with:

\- Clear "Changes applied" table

\- Explanation of why each change was made

\- Before/after comparison table

\- Key metrics summary



\*\*How I validated:\*\* I reviewed the output and adjusted the reasoning to match my actual design intent.



\---



\## One Instance of AI Being Wrong



\*\*Prompt: "What should I change for Iteration 3?"\*\*



\*\*AI's suggestion:\*\* Increase Rookwood's SKL to 15, increase Sable's ATK to 14, reduce Halden's DEF to 11.



\*\*What happened:\*\* The AI predicted these changes would produce a balanced roster. In reality, they caused Rookwood to spike to 61.2%, Sable to 55.2%, and Halden to drop to 43.4%. The AI failed to model the cascading effects – buffing Rookwood and Sable while nerfing Halden created a power vacuum where physical attackers dominated.



\*\*How I caught it:\*\* I ran the simulator and the results didn't match the AI's prediction. Instead of blindly trusting the suggestion, I compared the output to the previous iteration and saw the extreme shifts.



\---



\## How I Would Scale This Process



\### Phase 1: Automated Data Collection



1\. Run simulation suite across all units (1v1 and squad-based).

2\. Generate CSV output with win rates, cost efficiency, and matchup tables.

3\. Feed data into AI for initial analysis.



\### Phase 2: AI-Assisted Diagnosis



1\. Prompt AI to identify outliers and their root causes.

2\. Request multiple alternative balance strategies.

3\. Select the most promising strategies for testing.



\### Phase 3: Batch Simulation Testing



1\. Run simulations in batches (multiple scenarios per iteration).

2\. Collect results and feed back into AI.

3\. AI suggests adjustments based on data.



\### Phase 4: Validation



1\. Run final validation suite (duels + squad battles + encounters).

2\. Check against target metrics (all units within 45-55% win rate).

3\. If validation fails, repeat Phase 2-3.



\### Phase 5: Player Playtesting



1\. Deploy balanced roster to playtest environment.

2\. Collect feedback on "feel" and "fun" (not captured by simulations).

3\. AI assists with analyzing feedback and suggesting qualitative improvements.



\---



\## Limitations of AI in This Workflow



1\. \*\*No simulation capability\*\* – AI cannot run the simulator or predict complex interactions accurately. It can analyze data, but it cannot generate it.



2\. \*\*Confidence over accuracy\*\* – AI often presents suggestions with high confidence even when they are wrong. Every suggestion must be verified.



3\. \*\*No context awareness\*\* – AI does not understand the tactical context (positioning, squad synergies, player behavior). It treats units as isolated stat blocks.



4\. \*\*Iterative fatigue\*\* – After multiple iterations, AI tends to recycle old suggestions rather than finding novel solutions. Human judgment is needed to break out of optimization loops.



5\. \*\*Documentation drifts\*\* – AI may generate text that sounds plausible but contains factual errors. Always verify numbers and reasoning before finalizing reports.


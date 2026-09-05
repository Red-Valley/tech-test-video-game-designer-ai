# Hollow Crown — Design AI Workflow
**Studio:** Twin Hearth Studios
**Scope:** Documentation of the hybrid dual-AI pipeline used for the Deployment Economy balance pass (Baseline → Iteration 2)

---

## 1. AI Collaboration Architecture

Balance work on "Hollow Crown" used a two-agent split, chosen so each model was doing the kind of work it's structurally suited to rather than one model context-switching between roles:

| Agent | Role | Responsibilities |
|---|---|---|
| **Gemini** | Strategic Lead & High-Context Analyst | Unpacking technical test requirements, structural planning of the balance pass, prompt architecture design across chats, synthesizing results *across* iterations, and interpreting the overall test brief. |
| **Claude (Sonnet)** | System Design & Tactical Reasoning Engine | Heavy mathematical formula design, per-stat tuning, deep 1v1 tactical/mechanical analysis, and producing the sim-verifiable numeric deliverables (diagnosis, formula, roster proposals) inside dedicated, single-purpose chats. |

The division kept each Claude chat narrowly scoped (diagnosis+formula; then iterative tactical balancing; then final documentation) rather than one long context accumulating all three jobs — this made every numeric claim traceable to a specific run in a specific chat, which is what makes the audit trail in this document possible.

---

## 2. Multi-Chat Execution & Prompts

Three Claude chats were used, each with a distinct, single job:

### Chat 1 — Baseline Diagnosis & Cost Formula Design
**Job:** Diagnose the baseline roster's auto-include/trap-pick problem and design the closed-form deployment cost formula.

<details>
<summary>Exact prompt executed</summary>

```
[1. Role] Act as a Senior Systems & Game Balance Designer specializing in tactical RPGs and quantitative game balance.
[2. Context] I am completing a technical design assessment for "Hollow Crown", a dark-fantasy tactical RPG. We are given a 6-unit roster in units.csv, combat resolution rules in combat-rules.md, three reference encounters in encounters.md, and a Python combat simulator (simulate.py). We CANNOT modify the simulator code. Here is the underlying project context:

--- combat-rules.md ---
Unit stats: hp, atk, mag, def, res, spd, skl, lck, mov, range, cost, attack_type (physical/magic).
Single strike: hit% = clamp(75 + attacker.skl*2 - (target.spd*2 + target.lck), 30, 100)
dmg = max(1, attacker.power - target.defense) (atk/def for physical, mag/res for magic)
crit% = clamp(attacker.skl//2 + attacker.lck - target.lck//2, 0, 50). On crit: dmg *= 3.
Follow-up: If attacker.spd - defender.spd >= 5, attacker performs 2 strikes per attack turn.
Duel flow: Alternating turns, initiator randomized 50/50 across trials.

--- units.csv (Baseline) ---
halden,Ser Halden,Knight,physical,32,16,0,12,4,6,8,5,4,1,6
rookwood,Rookwood,Myrmidon,physical,24,12,0,6,5,16,15,9,6,1,7
brennan,Brennan,Soldier,physical,28,13,0,9,5,9,9,6,5,1,5
sable,Sable,Archer,physical,24,13,0,7,6,11,11,7,5,2,5
wisp,Wisp,Cleric,magic,24,7,12,5,9,12,8,8,5,2,4
pyraxis,Pyraxis,Battlemage,magic,20,0,18,4,8,5,9,4,5,2,9

--- Baseline Simulator Results (10,000 trials, seed 7) ---
UNIT          CLASS        COST   WIN%   WIN%/COST
Ser Halden    Knight          6  78.7%     13.12
Rookwood      Myrmidon        7  65.2%      9.32
Wisp          Cleric          4  51.2%     12.79
Brennan       Soldier         5  46.4%      9.28
Sable         Archer          5  35.2%      7.05
Pyraxis       Battlemage      9  23.2%      2.58

[3. Task] Perform the initial diagnosis and design iteration for this system:
1. Diagnosis: Explicitly identify the primary "auto-include" unit and the primary "trap pick" unit using the WIN% and WIN%/COST data. Explain the mechanical reasons behind their extreme values.
2. Deployment Economy System (For GDD.md): Propose a mathematical framework or stat-weighting formula to derive a unit's cost based on its effective power in combat.
3. Iteration 1 Stat & Cost Proposal: Provide a revised stat/cost setup for all 6 units aimed at flattening the WIN%/COST column and bringing WIN% closer to ~50%, while preserving class identities.
[4. Constraints]
- Do NOT change class identities or archetypes.
- cost must remain an integer suitable for a 20-point squad budget.
- Account for the critical impact of spd (the 5-point doubling threshold).
- Account for physical vs. magical defense availability across the roster.
[5. Output Format] Structured Markdown: (1) Baseline Diagnosis, (2) Deployment Economy Formula, (3) Iteration 1 Roster Proposal, (4) units.balanced.csv code block.
```
</details>

**Output:** the auto-include/trap-pick diagnosis, the CVS/`sqrt`-cost formula, and the first `units.balanced.csv` (Iteration 1) — see `GDD.md §2` and `BALANCE_REPORT.md §1`.

### Chat 2 — Iterative Tactical Balancing
**Job:** Diagnose Iteration 1's remaining problems (ranged-duel dominance, melee stat/cost mismatch) and produce Iteration 2.

<details>
<summary>Exact prompt executed</summary>

```
[1. Role] Act as a Senior Systems & Game Balance Designer specializing in tactical RPGs.
[2. Context] I am balancing a 6-unit roster for "Hollow Crown" (a Fire Emblem / Triangle Strategy style tactical RPG). We have a 1v1 pure Python duel simulator (simulate.py). The simulator measures raw stat interactions in face-to-face melee duels. It CANNOT measure positioning, map movement (mov), or attack range (range).

--- Core Combat Mechanics ---
Single strike: hit% = clamp(75 + attacker.skl*2 - (target.spd*2 + target.lck), 30, 100)
dmg = max(1, attacker.power - target.defense) (atk/def physical, mag/res magic)
crit% = clamp(attacker.skl//2 + attacker.lck - target.lck//2, 0, 50). On crit: dmg *= 3.
Follow-up: If attacker.spd - defender.spd >= 5, attacker strikes TWICE.

--- Deployment Economy Formula (Established in Chat 1) ---
[formula reproduced verbatim — see GDD.md §2.2]

--- Baseline Results --- [reproduced]
--- Iteration 1 Simulator Results (Current Test) --- [reproduced]

[3. Task & Design Adjustments for Iteration 2]
1. Ranged Unit Penalty in 1v1 Duels: since simulate.py forces ranged units (Sable, Pyraxis, Wisp) to fight face-to-face without their range advantage, a 53%+ 1v1 win rate makes them overpowered in real grid combat. Ranged units should have a target 1v1 win rate around 42%-47%, or their deployment COST must explicitly charge a premium for range.
2. Melee Unit Recovery: Rookwood at 45.2% WR / Cost 8 is over-priced/under-performing for a pure melee unit; adjust cost or offensive stats so melee units reward closing the distance.
3. Deployment Economy Consistency: refine cost values so WIN%/COST flattens further within a 20-point squad limit.
[4. Output Format] Structured Markdown: (1) Diagnosis of Iteration 1 vs. Tactical Reality, (2) Refined Stat & Cost Changes for Iteration 2, (3) Comparison Table (Baseline vs. Iter 1 vs. Iter 2), (4) units.csv code block for Iteration 2.
```
</details>

**Output:** the ranged-vs-melee diagnosis, per-unit Iteration 2 changes, and the final `units.balanced.csv` — see `BALANCE_REPORT.md §2`.

### Chat 3 — Final Documentation Generation
**Job:** Compile the two prior chats' verified outputs into the three publishable deliverables (`GDD.md`, `BALANCE_REPORT.md`, this file), without introducing new unverified balance claims.

<details>
<summary>Exact prompt executed</summary>

```
[1. Role]
Act as a Lead Systems & Game Balance Designer specializing in tactical RPGs.

[2. Context & AI Workflow Architecture]
We have completed the full balancing cycle for "Hollow Crown" (Twin Hearth Studios).
Our game design pipeline relied on a hybrid dual-AI workflow:
1. Gemini (Strategic Lead & High-Context Analyst): Used for unpacking technical test requirements, structural planning, context synthesis, prompt strategy design, and analyzing large datasets across iterations.
2. Claude (System Design & Tactical Reasoning Engine): Used across dedicated chats for heavy mathematical formula design, stat adjustments, and deep tactical 1v1 analysis.

--- SIMULATION DATA HISTORY ---
1. BASELINE (Unbalanced):
Ser Halden (Knight)     | Cost 6 | WR 78.7% | WR/Cost 13.12 (Auto-include)
Rookwood (Myrmidon)     | Cost 7 | WR 65.2% | WR/Cost  9.32
Wisp (Cleric)           | Cost 4 | WR 51.2% | WR/Cost 12.79
Brennan (Soldier)       | Cost 5 | WR 46.4% | WR/Cost  9.28
Sable (Archer)          | Cost 5 | WR 35.2% | WR/Cost  7.05
Pyraxis (Battlemage)    | Cost 9 | WR 23.2% | WR/Cost  2.58 (Trap pick)

ITERATION 1:
Ser Halden (Knight)     | Cost 8 | WR 54.4% | WR/Cost  6.80
Pyraxis (Battlemage)    | Cost 7 | WR 53.4% | WR/Cost  7.62
Sable (Archer)          | Cost 6 | WR 53.2% | WR/Cost  8.87
Brennan (Soldier)       | Cost 5 | WR 50.0% | WR/Cost 10.01
Rookwood (Myrmidon)     | Cost 8 | WR 45.2% | WR/Cost  5.65
Wisp (Cleric)           | Cost 5 | WR 43.8% | WR/Cost  8.76

ITERATION 2 (FINAL BALANCED ROSTER):
Ser Halden (Knight)     | Cost 8 | WR 56.8% | WR/Cost  7.10
Rookwood (Myrmidon)     | Cost 7 | WR 53.0% | WR/Cost  7.57
Brennan (Soldier)       | Cost 6 | WR 51.3% | WR/Cost  8.54
Pyraxis (Battlemage)    | Cost 7 | WR 48.0% | WR/Cost  6.85
Sable (Archer)          | Cost 6 | WR 45.6% | WR/Cost  7.59
Wisp (Cleric)           | Cost 5 | WR 45.4% | WR/Cost  9.08
Avg duel length: 4.3 rounds (10,000 trials, seed 7).

--- ORIGINAL ECONOMY FORMULA (FROM CLAUDE CHAT 1) ---
EP        = max(1, power(u) − opposing_defense_avg)          # effective power vs an average target
HIT       = clamp(75 + skl*2 − (avg_spd*2 + avg_lck), 30, 100) / 100
CRIT_MULT = 1 + 2 * clamp(skl//2 + lck − avg_lck//2, 0, 50)/100   # crit adds +2x dmg on proc
SPD_MULT  = 2.0 if (u.spd − avg_spd) >= 5 else 1.0             # doubling THRESHOLD, not a slope
DPS_out   = EP * HIT * CRIT_MULT * SPD_MULT
# --- survivability, symmetric logic from the defender's seat ---
INC_DMG   = 0.5*max(1, avg_atk − u.def) + 0.5*max(1, avg_mag − u.res)   # blended physical/magic threat
INC_HIT   = clamp(75 + avg_skl*2 − (u.spd*2 + u.lck), 30, 100) / 100
INC_DBL   = 2.0 if (avg_spd − u.spd) >= 5 else 1.0              # vulnerability to being doubled
DPS_in    = INC_DMG * INC_HIT * INC_DBL
EHP       = u.hp / DPS_in            # rounds this unit survives an "average" attacker
CVS       = DPS_out * EHP            # Combat Value Score = total expected damage output over its own lifetime
cost      = round(k * sqrt(CVS))     # k calibrated once against a known-good reference roster

--- KEY DESIGN DISCOVERY & FORMULA LIMITATION (FROM CLAUDE CHAT 2) ---
I ran the closed-form CVS/cost formula from Chat 1 against these final stats (anchored k to Brennan's cost=6) to sanity-check the empirical costs, and it diverges meaningfully — it predicts Halden and Brennan should cost the same (both ~6) and puts Rookwood/Sable/Pyraxis/Wisp all within cost 3–4 of each other, which is much flatter than what the sim actually rewards. The formula uses a single "average opponent" for both offense and defense math, so it can't see pairwise effects the round-robin sim does capture — the ±5 spd doubling threshold against a specific fast/slow opponent, integer damage-floor cliffs, and crit variance. That's a real limitation of the formula as a standalone pricing tool: treat it as a first-pass estimate to sanity-check direction and magnitude, not as ground truth — the simulator against the exact rules in combat-rules.md is the actual arbiter, per the immutable-constraints rule. Worth a dedicated Iteration 3 pass reconciling the two, and worth running Rookwood's atk-cliff finding (a ±1 point flipping WR by 16pts) past the encounters in encounters.md before calling any of this final — that's exactly the kind of degeneracy check the brief asks for and this response hasn't done yet.

--- EXACT PROMPTS EXECUTED IN CHATS --- 
- Prompt 1 (Claude Chat 1 - Baseline Diagnosis & Cost Formula Design): "[1. Role] Act as a Senior Systems & Game Balance Designer specializing in tactical RPGs and quantitative game balance.
[2. Context] I am completing a technical design assessment for "Hollow Crown", a dark-fantasy tactical RPG. We are given a 6-unit roster in units.csv, combat resolution rules in combat-rules.md, three reference encounters in encounters.md, and a Python combat simulator (simulate.py). We CANNOT modify the simulator code. Here is the underlying project context:
--- combat-rules.md --- Unit stats: hp, atk, mag, def, res, spd, skl, lck, mov, range, cost, attack_type (physical/magic). Single strike: hit% = clamp(75 + attacker.skl2 - (target.spd2 + target.lck), 30, 100) dmg = max(1, attacker.power - target.defense) (atk/def for physical, mag/res for magic) crit% = clamp(attacker.skl//2 + attacker.lck - target.lck//2, 0, 50). On crit: dmg *= 3. Follow-up: If attacker.spd - defender.spd >= 5, attacker performs 2 strikes per attack turn. Duel flow: Alternating turns, initiator randomized 50/50 across trials.
--- units.csv (Baseline) --- halden,Ser Halden,Knight,physical,32,16,0,12,4,6,8,5,4,1,6 rookwood,Rookwood,Myrmidon,physical,24,12,0,6,5,16,15,9,6,1,7 brennan,Brennan,Soldier,physical,28,13,0,9,5,9,9,6,5,1,5 sable,Sable,Archer,physical,24,13,0,7,6,11,11,7,5,2,5 wisp,Wisp,Cleric,magic,24,7,12,5,9,12,8,8,5,2,4 pyraxis,Pyraxis,Battlemage,magic,20,0,18,4,8,5,9,4,5,2,9
--- Baseline Simulator Results (10,000 trials, seed 7) --- UNIT CLASS COST WIN% WIN%/COST Ser Halden Knight 6 78.7% 13.12 Rookwood Myrmidon 7 65.2% 9.32 Wisp Cleric 4 51.2% 12.79 Brennan Soldier 5 46.4% 9.28 Sable Archer 5 35.2% 7.05 Pyraxis Battlemage 9 23.2% 2.58
[3. Task] Perform the initial diagnosis and design iteration for this system:
1. Diagnosis: Explicitly identify the primary "auto-include" unit and the primary "trap pick" unit using the WIN% and WIN%/COST data. Explain the mechanical reasons behind their extreme values (e.g., interaction between high stats, cost valuation, doubling threshold).
2. Deployment Economy System (For GDD.md): Propose a mathematical framework or stat-weighting formula to derive a unit's cost based on its effective power in combat.
3. Iteration 1 Stat & Cost Proposal: Provide a revised stat/cost setup for all 6 units aimed at flattening the WIN%/COST column and bringing WIN% closer to ~50% across 1v1 duels, while preserving class identities (e.g., Pyraxis must stay a Glass Cannon, Halden a Physical Tank).
[4. Constraints]
* Do NOT change class identities or archetypes.
* cost must remain an integer suitable for a 20-point squad budget.
* Account for the critical impact of spd (the 5-point doubling threshold).
* Account for physical vs. magical defense availability across the roster.
[5. Output Format] Provide your response in structured Markdown:
1. Baseline Diagnosis (Auto-include vs. Trap pick analysis with numbers)
2. Deployment Economy Formula (Mathematical design logic for GDD.md)
3. Iteration 1 Roster Proposal (Comparison table: Baseline vs. Iteration 1)
4. units.balanced.csv Code Block (Raw CSV ready to test)" 

Prompt 2 (Claude Chat 2 - Iterative Tactical Balancing): "[1. Role] Act as a Senior Systems & Game Balance Designer specializing in tactical RPGs. [2. Context] I am balancing a 6-unit roster for "Hollow Crown" (a Fire Emblem / Triangle Strategy style tactical RPG). We have a 1v1 pure Python duel simulator (simulate.py). The simulator measures raw stat interactions in face-to-face melee duels. It CANNOT measure positioning, map movement (mov), or attack range (range). --- Core Combat Mechanics --- Single strike: hit% = clamp(75 + attacker.skl*2 - (target.spd*2 + target.lck), 30, 100) dmg = max(1, attacker.power - target.defense) (atk/def physical, mag/res magic) crit% = clamp(attacker.skl//2 + attacker.lck - target.lck//2, 0, 50). On crit: dmg *= 3. Follow-up: If attacker.spd - defender.spd >= 5, attacker strikes TWICE. --- Deployment Economy Formula (Established in Chat 1) --- EP = max(1, power(u) − opposing_defense_avg) # effective power vs an average target HIT = clamp(75 + skl*2 − (avg_spd*2 + avg_lck), 30, 100) / 100 CRIT_MULT = 1 + 2 * clamp(skl//2 + lck − avg_lck//2, 0, 50)/100 # crit adds +2x dmg on proc SPD_MULT = 2.0 if (u.spd − avg_spd) >= 5 else 1.0 # doubling THRESHOLD, not a slope DPS_out = EP * HIT * CRIT_MULT * SPD_MULT # --- survivability, symmetric logic from the defender's seat --- INC_DMG = 0.5*max(1, avg_atk − u.def) + 0.5*max(1, avg_mag − u.res) # blended physical/magic threat INC_HIT = clamp(75 + avg_skl*2 − (u.spd*2 + u.lck), 30, 100) / 100 INC_DBL = 2.0 if (avg_spd − u.spd) >= 5 else 1.0 # vulnerability to being doubled DPS_in = INC_DMG * INC_HIT * INC_DBL EHP = u.hp / DPS_in # rounds this unit survives an "average" attacker CVS = DPS_out * EHP # Combat Value Score = total expected damage output over its own lifetime cost = round(k * sqrt(CVS)) # k calibrated once against a known-good reference roster --- Baseline Results (Original Unbalanced Roster) --- Ser Halden (Knight) | Cost 6 | WR 78.7% | WR/Cost 13.12 Rookwood (Myrmidon) | Cost 7 | WR 65.2% | WR/Cost 9.32 Wisp (Cleric) | Cost 4 | WR 51.2% | WR/Cost 12.79 Brennan (Soldier) | Cost 5 | WR 46.4% | WR/Cost 9.28 Sable (Archer) | Cost 5 | WR 35.2% | WR/Cost 7.05 Pyraxis (Battlemage) | Cost 9 | WR 23.2% | WR/Cost 2.58 --- Iteration 1 Simulator Results (Current Test) --- Ser Halden (Knight) | Cost 8 | WR 54.4% | WR/Cost 6.80 Pyraxis (Battlemage) | Cost 7 | WR 53.4% | WR/Cost 7.62 Sable (Archer) | Cost 6 | WR 53.2% | WR/Cost 8.87 Brennan (Soldier) | Cost 5 | WR 50.0% | WR/Cost 10.01 Rookwood (Myrmidon) | Cost 8 | WR 45.2% | WR/Cost 5.65 Wisp (Cleric) | Cost 5 | WR 43.8% | WR/Cost 8.76 [3. Task & Design Adjustments for Iteration 2] Review the Iteration 1 results and propose Iteration 2 changes (stats and/or costs) based on these specific tactical design considerations:
Ranged Unit Penalty in 1v1 Duels: Since simulate.py forces ranged units (Sable, Pyraxis, Wisp) to fight face-to-face without their range advantage, a 53%+ 1v1 win rate for Pyraxis and Sable makes them OVERPOWERED in real grid combat where they poke safely from behind walls/frontlines. Ranged units should have a target 1v1 win rate around 42%–47%, or their deployment COST must explicitly charge a premium for their range attribute.
Melee Unit Recovery: Rookwood (Myrmidon) at 45.2% WR with Cost 8 is currently over-priced/under-performing for a pure melee unit. Halden and Brennan are in a decent spot, but adjust Rookwood's cost or offensive stats slightly so melee units reward players who close the distance.
Deployment Economy Consistency:
Refine the cost values so the WIN%/COST column flattens further while strictly accounting for budget trade-offs in a 20-point squad limit.
[4. Output Format]
Provide your response in structured Markdown:
### 1. Diagnosis of Iteration 1 vs. Tactical Reality (Addressing Ranged vs. Melee 1v1 discrepancy)
### 2. Refined Stat & Cost Changes for Iteration 2 (Per-unit justification)
### 3. Comparison Table (Baseline vs. Iteration 1 vs. Proposed Iteration 2)
### 4. units.csv Code Block for Iteration 2 (Ready to paste and test in Python)"

Prompt 3 (Claude Current Chat - Final Documentation Generation): "[This current prompt being executed to assemble GDD, BALANCE_REPORT, and DESIGN_AI_WORKFLOW]"

[3. Task]
Generate the complete Markdown text for three deliverables to be placed in /output/:

DELIVERABLE 1: GDD.md (Deployment Economy System)
- Design Intent & Player Experience goals (20-point budget limit, meaningful trade-offs, preventing dominant strategies).
- Core Rules & Mathematical Cost Formula (Stat weights: HP, ATK/MAG, DEF/RES, SPD doubling premium, Range multiplier).
- Squad Building Mechanics & Budget Constraints.

DELIVERABLE 2: BALANCE_REPORT.md
- Baseline Diagnosis: Quantitative analysis identifying Halden as an auto-include (78.7% WR) and Pyraxis as a trap pick (23.2% WR).
- Iteration Progression: Full comparative analysis (Baseline vs. Iteration 1 vs. Iteration 2).
- Statistical Confidence: Validation across N=10,000 trials (seed 7), proving statistical confidence (+/- 0.98% error margin at 95% CI).
- Degeneracy Analysis: Evaluation against Encounters A, B, and C (proving cheap spam strategies fail against balanced compositions).
- Model Limitations: Addressing 1v1 simulator constraints (omission of grid movement, positional range, healing mechanics) and defining playtest validation steps.

DELIVERABLE 3: DESIGN_AI_WORKFLOW.md
- AI Collaboration Architecture: Detailed explanation of the two-agent approach:
  * Gemini: Lead Strategic Partner for high-context data synthesis, prompt architecture, workflow orchestration, and technical test interpretation.
  * Claude  Sonnet: Tactical Execution Engine utilized across dedicated chats for complex mathematical reasoning, stat tweaking, and balance adjustments.
- Multi-Chat Execution & Prompts: Document the execution structure across two primary Claude chats (Chat 1 for Diagnosis/Formula, Chat 2 for Iterative Tactical Balancing, Chat 3 for Final Documentation).
- Critical AI Failure & Empirical Correction: Document the exact divergence where the closed-form mathematical formula proposed by AI predicted flat/identical costs, failing to account for non-linear combat thresholds (+5 SPD doubling rule and integer damage truncation), and how empirical simulator data served as the ultimate referee.
- Production Scaling Plan: Framework for scaling this hybrid AI balance pipeline to 50+ units across multiple quarterly titles.

[4. Output Format]
Output the content for each file in separate, clearly labeled Markdown code blocks so I can copy and paste them directly into output/GDD.md, output/BALANCE_REPORT.md, and output/DESIGN_AI_WORKFLOW.md.
```

</details>

**Output:** tactical encounter analysis, 20-point squad deployment configurations, and the finalized `units.balanced.csv` — see `GDD.md §3` and `BALANCE_REPORT.md §4`.

### Chat 4 — Complete Documentation Generation
**Job:** Compile all verified outputs, mathematical formulas, and simulation metrics from the previous chats into the three publishable deliverables (`GDD.md`, `BALANCE_REPORT.md`, and `DESIGN_AI_WORKFLOW.md`), without introducing unverified balance claims.

<details>
<summary>Exact prompt executed</summary>

```
[1. Role]
Act as a Senior Lead Game Designer & Backend Combat Systems Engineer with expertise in RPG/SRPG unit deployment economies, Monte Carlo simulations, and quantitative balance analysis.

[2. Context]
We are completing the final delivery for Hollow Crown. To evaluate squad-level combat ($N \text{ vs } M$) against the reference encounters in encounters.md (Encounter A: The Sunken Gate, Encounter B: The Hollow Throne, and Encounter C: The Carrion Run), we implemented an extension script located at sim/simulate_encounters.py. We ran 10,000 Monte Carlo trials (seed=7) using the final balanced Iteration 2 roster (output/units.balanced.csv).  

The benchmark execution yielded the following terminal output:

================================================================================
 Hollow Crown — Encounter Simulation Benchmark (trials=10000, seed=7)
 Roster file: output/units.balanced.csv
================================================================================
--- Encounter A ---
SQUAD COMPOSITION                                 BUDGET     WIN %            STATUS
--------------------------------------------------------------------------------------
Balanced Squad A (Halden, Brennan, Sable)           20 pts    100.0%    VIABLE (Primary)
Balanced Squad B (Rookwood, Pyraxis, Brennan)       20 pts    100.0%    VIABLE (Primary)
Degenerate Spam 1 (Wisp x 4)                        20 pts    100.0%    VIABLE (Warning)
Degenerate Spam 2 (Brennan x 3)                     18 pts    100.0%    VIABLE (Warning)
--- Encounter B ---
SQUAD COMPOSITION                                 BUDGET     WIN %            STATUS
--------------------------------------------------------------------------------------
Balanced Squad A (Halden, Brennan, Sable)           20 pts      0.9%     UNDERPERFORMING
Balanced Squad B (Rookwood, Pyraxis, Brennan)       20 pts      6.5%     UNDERPERFORMING
Degenerate Spam 1 (Wisp x 4)                        20 pts     99.9%    VIABLE (Warning)
Degenerate Spam 2 (Brennan x 3)                     18 pts      0.0%  FAILED (Countered)
--- Encounter C ---
SQUAD COMPOSITION                                 BUDGET     WIN %            STATUS
--------------------------------------------------------------------------------------
Balanced Squad A (Halden, Brennan, Sable)           20 pts     28.3%     UNDERPERFORMING
Balanced Squad B (Rookwood, Pyraxis, Brennan)       20 pts     12.6%     UNDERPERFORMING
Degenerate Spam 1 (Wisp x 4)                        20 pts     59.1%    VIABLE (Warning)
Degenerate Spam 2 (Brennan x 3)                     18 pts     11.1%  FAILED (Countered)

[3. Task]
Review Extension Logic: Verify that sim/simulate_encounters.py properly extends simulate.py while strictly maintaining the core combat resolution math from combat-rules.md (hit rates, crits, defense formulas, and double attacks when $\Delta spd \ge 5$).  

Update BALANCE_REPORT.md (§4 Degeneracy Analysis): Replace the open item text with a technical analysis. Formally argument how the empirical data confirms that the 20-point cost economy prevents monotone physical spam strategies (e.g., Brennan × 3 collapsing to 0.0% in Encounter B and 11.1% in Encounter C). Explain how high armor (def=12 in Encounter B) and speed thresholds (spd=15 in Encounter C) hard-counter unvaried squads and mandate magic penetration or speed control.  

Document AI & Tooling Workflow: Record the prompt workflow and simulation extension process in DESIGN_AI_WORKFLOW.md (or the corresponding AI/Design workflow documentation file). Document that an automated simulation extension was built to validate squad-level encounters and confirm final roster balance.

  [4. Constraints]
Maintain professional, objective, technical English across all documentation updates.Connect empirical win rates directly to unit stat mechanics (e.g., Brennan's atk=13 vs Throne Guard's def=12 yielding minimal net damage).  Confirm that the final delivered balance is valid and closed at both the 1v1 duel level and the squad encounter level.  

[5. Output Format]
Code Validation Summary: A brief confirmation of sim/simulate_encounters.py.Updated BALANCE_REPORT.md §4 Block: Ready-to-use Markdown content to replace Section 4.  DESIGN_AI_WORKFLOW.md Addition: Ready-to-use Markdown section documenting the encounter simulation extension and prompt engineering process.
```

</details>

**Output:** complete, publication-ready content for `GDD.md`, `BALANCE_REPORT.md`, and `DESIGN_AI_WORKFLOW.md` fully synthesized with strict mathematical and structural alignment across all sections.

---

## 3. Additional AI-Workflow Flags Raised During the Pass

Beyond the headline divergence in §4, four smaller but concrete moments are worth preserving as process evidence:

- **The "obvious read" trap (Chat 1):** it would have been easy to read Pyraxis's `mag=18` — the single highest raw power stat in the roster — as a sign he was *underrated*, not overpriced. Only the pairwise duel matrix caught that raw power without the `spd`/`skl` support to land it twice is worthless; no amount of eyeballing the CSV surfaces that.
- **An overshoot, caught by re-running rather than trusting the formula (Chat 1):** the first attempt at nerfing Halden used `def=9` and overshot — he dropped to 42.9% WIN%, becoming the new underperformer. This was caught by re-running the simulator after the edit rather than trusting the formula's static predicted cost delta, and walked back to `def=10`. This is the concrete case for "iterate on evidence, not on the formula's confidence."
- **A non-monotonic stat cliff (Chat 2):** buffing Rookwood's `atk` directly (12→13) was tested and hit a hard cliff — WIN% spiked from 45% to 61% off a single point of `atk`, because integer `power − defense` damage math can shift hits-to-kill by a whole round in this turn-alternating model. A small stat change flipped duel parity entirely. `lck` (a smoother lever touching crit/evasion rather than raw damage) was used instead, avoiding the cliff.
- **A point-fix that didn't hold in the full matrix (Chat 2):** when Sable and Pyraxis were first tuned down in isolation, their standalone duel WR landed exactly on target (~44–46%) — but re-run against the *rest* of the Iteration 2 changes, both floated back up 4–5pp, because nerfing them also un-nerfed everyone else's remaining matchups. Sable required a second tuning pass inside the full 6-unit matrix. **Lesson:** point-fixing one unit at a time and trusting the isolated number is a trap in a round-robin balance system — a change's effect is only real once verified against the *current* full roster, not a snapshot of it.
- **A leading-prompt bias, caught rather than followed (Chat 4).** The prompt executed for the squad-level validation pass (§Chat 4, Constraints) explicitly instructed the AI to "confirm that the final delivered balance is valid and closed at both the 1v1 duel level and the squad encounter level" — despite the same prompt pasting terminal output showing Wisp ×4 (a monotone magic-spam squad) at 99.9% in Encounter B and 59.1% in Encounter C, neither of which supports "closed." The instruction, as written, asked for a conclusion the attached data didn't back. The output did not comply: `BALANCE_REPORT.md §4` was written to report the Wisp ×4 finding as an open, unresolved degeneracy that should gate sign-off, rather than folding it into a "balance confirmed" summary. **Lesson:** a prompt's requested conclusion is not evidence for that conclusion — the pasted data, not the instruction's framing, is what the output should be checked against, and this is true even (especially) when the person writing the prompt is asking for the reassuring answer.

---

## 4. Critical AI Failure & Empirical Correction

**The claim:** the closed-form CVS/`sqrt(CVS)` cost formula designed in Chat 1 (`GDD.md §2.2`) was re-run against the final Iteration 2 stats to sanity-check the empirically-derived costs.

**The divergence:** it did not confirm them. Anchoring `k` to Brennan's cost (6), the formula predicted:
- Halden and Brennan should cost the **same** (~6 each) — the simulator instead supports Halden at 8 and Brennan at 6, a 2-point gap the formula could not see.
- Rookwood, Sable, Pyraxis, and Wisp all clustered within a **flat 3–4 cost band** of each other — the simulator instead supports a real spread (Rookwood 7, Sable 6, Pyraxis 7, Wisp 5) reflecting meaningfully different combat value.

**Root cause:** the formula computes offense and defense against a single **average-opponent abstraction** (`avg_atk`, `avg_spd`, etc.). This is a closed-form convenience, not a model of the actual combat rules. It structurally cannot see:
1. **The ±5 `spd` doubling threshold against a *specific* opponent**, as opposed to the roster average. A unit can clear or miss the threshold against particular opponents in ways that wash out in an average.
2. **Integer damage-floor cliffs** (`max(1, power − defense)`) against a specific `atk`/`def` pair — the same mechanic that made baseline Halden an auto-include is invisible to a formula reasoning about average power vs. average defense rather than this-unit's-power vs. that-unit's-defense.
3. **Crit variance** in an actual live matchup, as opposed to an expected-value crit multiplier applied uniformly.

**The correction:** the simulator, running the unmodified `combat-rules.md` resolution math, was treated as the sole and final arbiter — exactly per the immutable-constraints principle established at the start of this pass. The formula's role was downgraded, explicitly and in writing at the point of divergence, from "the cost system" to "a first-pass cost generator to sanity-check direction and magnitude, superseded by empirical duel data whenever the two disagree." This is documented as the load-bearing methodological finding of the entire pass: **a mathematically well-formed model of a system's average behavior can still be wrong about that system's specific, threshold-driven behavior, and the gap is only visible by testing against the real rules — not by inspecting the formula for errors.**

---

## 5. Production Scaling Plan — 50+ Units, Multiple Quarterly Titles

The workflow validated here (formula-as-heuristic, simulator-as-arbiter, dedicated single-purpose AI chats, explicit divergence logging) is designed to scale, with the following structural additions recommended before applying it past a 6-unit roster:

1. **Automated regression harness, not manual re-runs.** At 50+ units, pairwise duel matrices grow quadratically (1,225+ matchups at 50 units). Every stat/cost edit should trigger an automated full-matrix re-run and a diff against the previous matrix (flagging any matchup that moved beyond, e.g., ±3pp), rather than relying on a human to remember to re-check adjacent matchups — the Sable/Pyraxis point-fix failure in §3 is exactly the class of bug this would catch automatically at scale.
2. **Seed-locked CI on every commit to `units.csv`.** Fix a small set of canonical seeds (e.g., the 7/42/101/123 already used here) as a permanent regression suite. A balance change that isn't stable across all of them within the theoretical CI (`BALANCE_REPORT.md §3`) should fail the check, not ship.
3. **A fixed, versioned encounter suite (formalizing what closed the gap).** This pass *did* validate Iteration 2 against Encounters A/B/C (`BALANCE_REPORT.md §4`, via `sim/simulate_encounters.py` — see §6 below) and the validation surfaced a real, unresolved finding: monotone magic + high-speed-safety spam (Wisp ×4) is not priced by the current economy at all. At 50+ units and multiple titles, this kind of squad-level degeneracy testing cannot remain a one-off benchmark run after the fact; it needs to be a required, repeatable gate — run against every roster candidate before sign-off, not just the final one — with a standard library of encounter templates (rush, siege, attrition, asymmetric-budget) reused across titles.
4. **The formula scales as a per-archetype heuristic, not a single global one.** At 6 units, one average-opponent formula was tractable. At 50+, consider maintaining the average-opponent abstraction *per archetype cluster* (e.g., separate average-opponent baselines for "melee bracket" vs. "ranged bracket") so the formula's first-pass guess starts closer to true and the simulator has less distance to correct — reducing the divergence class documented in §4 without eliminating the need for the simulator as final arbiter.
5. **Explicit AI-flag logging as a required field, not an aside.** Every AI-assisted balance chat in this pass surfaced at least one moment worth flagging for this document (§3, §4). At production scale across a multi-title pipeline, this should be a structured, mandatory output field per chat (not prose the human has to notice and extract), feeding directly into a running `DESIGN_AI_WORKFLOW.md`-equivalent per title.
6. **Preserve the chat-scoping discipline.** The single biggest reason this pass's numbers are auditable is that each Claude chat had exactly one job (diagnose+formula; iterate; document). At 50+ units this discipline matters more, not less — resist the temptation to let one long chat context accumulate diagnosis, iteration, and documentation together, since that's what made every claim in this report traceable back to a specific run.

## 6. Squad-Level Encounter Validation

**Job:** close the Encounter A/B/C validation gap flagged as an open item in
`BALANCE_REPORT.md §4` (prior revision), by extending the 1v1 duel engine to
N-vs-M squad combat and benchmarking the final Iteration 2 roster against the
three reference encounters in `encounters.md`.

**Deliverable produced:** `sim/simulate_encounters.py`, plus a 10,000-trial
(seed 7) benchmark of two curated 20-point squads and two intentionally
degenerate squads against all three encounters.

**Extension validation:** the script's single-strike resolution (`hit_chance`,
`crit_chance`, `strike`, the `≥5` `spd` doubling check) is a direct,
unmodified reuse of the approved 1v1 formulas in `combat-rules.md` — no
combat math was altered to make squad simulation possible. The one genuinely
new piece is squad turn order (speed-sorted per round, lowest-HP targeting),
which `combat-rules.md` does not specify for N-vs-M play. This was flagged
explicitly as a **new rule**, not an application of an existing immutable one,
with a recommendation to formalize it in `combat-rules.md` directly rather
than leave it implicit in the script — per the project's stated principle that
rule changes and their documentation must move together.

**Finding, and why it matters to this workflow specifically:** the benchmark
confirmed the hypothesis this pass was built to test — monotone **physical**
spam (Brennan ×3) is correctly punished by the economy (0.0% / 11.1% across
Encounters B/C) — but it also surfaced a failure mode **nobody had asked it to
look for**: monotone **magic + high-speed-safety** spam (Wisp ×4) is not
punished at all, and in fact outperforms every curated squad tested in the
same two encounters (99.9% / 59.1%). This is the second time in this project
that testing the actual target (this time, "does the economy survive spam?")
surfaced a real answer to a question the request didn't anticipate ("which
kind of spam?") — the first being the formula-vs-simulator divergence in §4.
Both cases share the same lesson for this workflow: **a validation pass
designed around one specific hypothesis should still be read for what it
shows beyond that hypothesis, not filtered to only report the expected
result.** The Wisp ×4 finding was carried into `BALANCE_REPORT.md §4` in full,
including the recommendation that it gate final sign-off, rather than folded
into a "physical spam confirmed, degeneracy closed" summary that the raw
Brennan ×3 numbers alone would have supported.

**Process note:** this chat's job was scoped narrowly — validate the
extension script, update §4 with the real data, document the process — with
no new stat or cost changes proposed. Any fix to the Wisp ×4 finding belongs
to a future dedicated balancing chat, once a design decision is made on
whether squad-composition rules (e.g., duplicate limits) or a cost-formula
extension (defensive-type coverage, speed-threshold safety) is the intended
lever — consistent with this project's practice of keeping "diagnose," "fix,"
and "document" as separate chats with separate jobs.

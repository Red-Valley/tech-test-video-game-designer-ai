# Hollow Crown — AI-First Game Design Workflow

> **Author:** David Arcila
> **Topic:** AI Co-Design Methodology, Empirical Verification, and Scaling Pipeline  
> **Associated Deliverables:** `output/GDD.md`, `output/units.balanced.csv`, `output/BALANCE_REPORT.md`

---

## 1. AI Tooling Strategy & Rationale

As an AI-First Game Designer, AI models were leveraged as **analytical design partners**, not as unverified decision-makers. The design workflow combined specialized AI LLM capabilities with deterministic simulation tooling:

```
+---------------------------------------------------------------------------------------------------+
| AI Tooling Ecosystem                                                                              |
+----------------------+----------------------------------------+-----------------------------------+
| Tool / Model         | Primary Application & Role             | Key Value Add                     |
+----------------------+----------------------------------------+-----------------------------------+
| **Antigravity / LLM  | Systems Architecture, GDD Drafting,    | Rapid hypothesis generation,      |
|  Reasoning Engine**  | Root-Cause Mathematical Diagnosis      | formalizing design formulas, GDD. |
|                      |                                        |                                   |
| **Python Sim Suite   | Empirical Verification, Pairwise       | Ground truth mathematical testbed;|
|  (Pure Python)**     | Matrix Extraction, Monte Carlo Testing | eliminates hallucinations.        |
|                      |                                        |                                   |
| **Custom Scripting   | Squad Encounter Battle Sim,            | Automated multi-iteration testing |
|  & Data Pipeline**   | Budget Permutation Analysis            | and variance telemetry.           |
+----------------------+----------------------------------------+-----------------------------------+
```

---

## 2. Concrete AI Prompts & Generated Artifacts

Below are four representative prompts executed during the design lifecycle, demonstrating how AI was used across diagnosis, stat modeling, simulator extension, and documentation:

### Prompt 1: Root-Cause Mathematical Diagnosis
```markdown
[PROMPT]
"Analyze the Hollow Crown combat resolution formulas (Accuracy: 75 + Skl*2 - (Spd*2 + Lck); Damage: max(1, Atk - Def); Crit: Skl//2 + Lck - Lck//2; Doubling: Spd delta >= 5) alongside data/units.csv. 
Identify the exact mathematical thresholds causing Ser Halden to achieve a 78.5% win rate and Pyraxis a 23.8% win rate. 
Deconstruct the interaction between physical defense subtraction and the speed doubling binary multiplier."
```
* **Output Produced:** Identified the "Armor Cliff" ($\text{Def} = 12$ reducing $\text{Atk} = 12\text{--}13$ down to the minimum $1\text{ dmg}$ floor) and the "Pyraxis Doubling Death Spiral" ($\text{Spd} = 5$ with $20\text{ HP} / 4\text{ Def}$ causing him to be doubled and eliminated in 1 round by 3 out of 5 roster units).

---

### Prompt 2: Stat Recalibration & Counter-Graph Modeling
```markdown
[PROMPT]
"Propose a revised stat and deployment cost distribution for the 6 units in Hollow Crown such that:
1. Pure combatants achieve ~48-57% 1v1 duel win rates.
2. Ser Halden retains physical tank identity but takes chip damage from physical units (3-4 dmg) and loses to magic.
3. Pyraxis reliably beats heavy armor while losing to fast physical flankers.
4. Rookwood (Spd 14) only doubles slow targets (Spd <= 9) and does not double Brennan (Spd 10) or Sable (Spd 11).
5. Deployment costs reflect a 3-tier structure (Tier 1: 3 pts, Tier 2: 4 pts, Tier 3: 5 pts) fitting a 20-point squad budget."
```
* **Output Produced:** Drafted the initial stat matrix for `output/units.balanced.csv`, establishing specific HP bulk and speed breakpoints that were subsequently fed into the simulator.

---

### Prompt 3: Simulator Extension for Multi-Unit Squad Encounters
```markdown
[PROMPT]
"Write a Python simulation module that imports sim/simulate.py and models squad vs squad combat for Encounter A (Sunken Gate) and Encounter B (Hollow Throne) from data/encounters.md. 
Implement speed-based initiative ordering, smart target selection (prioritizing highest effective damage per strike), and retaliation counterattacks under a 20-point deployment budget."
```
* **Output Produced:** Generated `sim/squad_sim.py`, allowing the team to test multi-unit squad archetypes (Combined Arms, Anti-Armor, Heavy Hammer, Skirmish Swarm) across 500 Monte Carlo iterations.

---

### Prompt 4: GDD Structuring & Valuation Formula
```markdown
[PROMPT]
"Draft a professional Game Design Document (GDD.md) for 'The Deployment Economy' in Hollow Crown. 
Formalize a mathematical valuation formula that maps Effective Bulk, Offensive Throughput, Doubling Scaling, and Range/Mobility utility into 3-5 point deployment cost tiers. 
Detail squad budget constraints, campaign scaling rules, and telemetry balancing levers."
```
* **Output Produced:** Generated the structured framework for `output/GDD.md`, complete with mathematical definitions, ASCII archetype tables, and telemetry monitoring targets.

---

## 3. Real-World AI Failure Mode & Empirical Verification (This is to mitigate hallucinations and other AI known artifacts)

### The AI failed! and actually Hallucinated on Wisp & Pyraxis
During Iteration 1, the AI proposed what I initially thought as an apparently intuitive balance adjustment:
> *"To balance Wisp (who was beating Ser Halden too easily) and keep Pyraxis strong, set Wisp to Mag 10, Spd 10, Cost 4, and give Pyraxis Mag 18, Spd 8, HP 22, Cost 6."*

On paper, this proposal sounded completely reasonable to me. However, when I loaded these numbers into `sim/analyze_iterations.py`, the empirical simulation revealed severe secondary failures:
1. **The Wisp Collapse (9.2% Win Rate):** Dropping Wisp's Spd to 10 and Mag to 10 meant she no longer doubled Ser Halden ($\Delta \text{Spd} = 10 - 6 = 4 < 5$). Without doubling, her 10 Mag vs 4 Res dealt only 6 damage per turn, while Halden dealt 10 damage. Wisp went from a 51.6% win rate down to an unplayable **9.2%**, losing every single matchup across the roster.
2. **Pyraxis TTK Inversion:** Keeping Pyraxis at 18 Mag with 8 Speed allowed him to double 3-Res units while dealing massive burst, turning encounters into 1-turn coin flips dependent solely on who initiated first.

```
AI Proposal (Fueled by Vibes)                 Empirical Reality in Sim
+-----------------------------+          +--------------------------------------+
| Wisp: Mag 10, Spd 10        |  ====>   | Wisp Win Rate: 9.2% (UNPLAYABLE TRAP)|
| "Balanced support"          |          | Misses doubling threshold by 1 Spd   |
+-----------------------------+          +--------------------------------------+
```

### The Catch & Resolution:
Because our workflow mandates **empirical verification against the simulator**, the AI's confident suggestion was caught immediately. I adjusted the parameters mathematically:
- Restored Wisp's Mag to 12 and Spd to 11 ($\Delta \text{Spd} = 11 - 6 = 5 \ge 5$), preserving her intended anti-armor utility, but reduced her HP to 22 and priced her at **Cost 3** to accurately reflect her support role.
- Set Pyraxis to 17 Mag, 8 Spd, 24 HP, and 5 Def at **Cost 5**, establishing a solid 48.2% win rate with a 3.55-round duel length.

---

## 4. Scaling the AI Pipeline: 50+ Units Across Multiple Games per Quarter

Balancing a live-service tactical game or multiple quarterly releases with 50+ units requires moving beyond manual prompt sessions into an **automated, AI-assisted continuous balance pipeline (CI/CD Balance Engine)**:

```mermaid
graph TD
    A["Roster Data Repository<br>(units.csv, gear, abilities)"] --> B["Automated Monte Carlo Sim Suite<br>(100k Head-to-Head & Squad Matches)"]
    B --> C["Balance Telemetry & Metric Extractor<br>(Win% Spreads, TTK, Cost Eff, Counter Graph)"]
    C --> D{"Regression / Outlier Check<br>(Win% < 40% or > 60%?)"}
    D -- "Outliers Detected" --> E["AI Balance Diagnostic Agent<br>(Analyzes Stat Breakpoints & Doubling Deltas)"]
    E --> F["AI Stat Optimization Engine<br>(Solves constrained quadratic loss function)"]
    F --> G["Automated PR Generated<br>(With updated CSV + Balance Report)"]
    G --> B
    D -- "Balanced" --> H["Design Approval & Live Push"]
```

### 1. Automated Monte Carlo Regression in CI/CD
- Every git commit modifying unit stats, abilities, or combat formulas triggers a GitHub Action running 100,000 automated duels and squad encounters across all map archetypes.
- Generates automated balance diff reports highlighting win rate drift, cost efficiency variance, and average Time-to-Kill (TTK) shifts.

### 2. Multi-Dimensional Metric Extraction & Graph Clustering
- **Pairwise Counter Graph Analysis:** Uses graph centrality algorithms to identify "dominant nodes" (units with > 70% win rates against > 60% of the roster) and "isolated sinks" (trap units with no positive matchups).
- **Synergy & Squad Permutation Clustering:** Evaluates all $\binom{50}{4} = 230,300$ squad combinations to detect toxic composition synergies (e.g., infinite defense stacks or uncounterable speed blitzes).

### 3. AI-Driven Parameter Optimization & Edge-Case Probing
- **Constrained Optimization Agent:** Rather than guessing numbers, an AI optimizer formulates balance as a loss minimization problem:
  $$\min_{\vec{s}} \sum_{i} \left(\text{WinRate}(u_i) - 50\%\right)^2 + \lambda \sum_{i} \left(\frac{\text{WinRate}(u_i)}{\text{Cost}(u_i)} - \bar{E}\right)^2$$
  subject to class archetype constraints (e.g., $\text{Def}_{\text{Knight}} > \text{Def}_{\text{Mage}}$).
- **Adversarial Red-Teaming Agent:** An LLM agent configured as a "competitive min-maxer" continuously crafts degenerate squad builds to stress-test the economy before content goes live.

### 4. Continuous Design Knowledge Base
- All design decisions, failed iterations, and mathematical rationales are logged into a centralized vector store. When a designer introduces unit #51 (e.g., a "Wyvern Rider"), the AI retrieves historical balance patterns from units #1–50 to propose pre-calibrated baseline stats on day one.

# DESIGN_AI_WORKFLOW.md — AI-Assisted Balance Process
**Designer:** Gonzalo Barrera  
**AI Tools Used:** Claude (Anthropic), ChatGPT (OpenAI), Leonardo.ai  
**Date:** June 2026

---

## 1. Which AI tools and why

**Claude (Anthropic)** was the primary design partner throughout the entire balance session. It was chosen for its ability to reason about interconnected systems, hold context across a long iterative session, and produce structured documentation — making it well-suited for a balance workflow requiring both analytical and editorial work simultaneously.

**ChatGPT (OpenAI)** was used in prior professional work at Globant: designing character sheets and stat profiles for *AEW Figure Fighters* — generating structured profiles for wrestlers including moves, stats, and narrative hooks, which the designer then reviewed and refined.

Beyond AI tools, prior professional experience at Globant informed the balance methodology directly. I designed and refined a Google Spreadsheets-based balance tool used across multiple games. The tool used weighted formulas to normalize actions and stats across different game systems — establishing average benchmark values and a scoring system that measured the relative impact of each mechanic. The core framework remained consistent across games; only specific adjustments were made to reflect each new game's system. This prior experience with systematic, data-driven balance informed every decision in this assessment.

**Leonardo.ai** was used in a real production context at Globant: generating AI concept art for a Manchester City Fortnite island pitch. The designer used it to rapidly iterate on visual concepts before committing artist resources. The designs were selected over competing internal proposals.

---

## 2. How the AI workflow was structured — the full process

This was not a workflow where I handed a task to an AI and reviewed its output. It was a progressive, structured collaboration built in layers. Here is how it actually worked:

### Phase 1 — Establishing shared understanding
I started by feeding Claude the base design documents: the combat rules, the simulator code, the unit roster, and the encounter scenarios. Rather than immediately asking for solutions, I first tested Claude's understanding by discussing what each system did and how the formulas interacted. Where Claude's interpretation was incomplete or wrong, I corrected it explicitly.

For example: Claude initially described the simulator as a general combat tool. I clarified that it was a 1v1 duel model that deliberately ignores positioning, range, healing, and squad synergy — and that understanding those limitations was as important as reading the numbers it produced. This correction shaped every subsequent analysis.

### Phase 2 — Training Claude to think like me
Before asking for balance proposals, I fed Claude my mental models:

- My 8+ years of D&D experience — primarily as a player with a strong metagame mindset — gave me deep intuition about how archetypes interact in team contexts. As a player I always analyzed what the DM was doing, what my team could achieve based on our collective stats, and how to leverage each player's strengths. This systems-level thinking translated directly to roster analysis: understanding not just what a unit does in isolation, but what role it plays in a team and what counters it naturally.

- I play tactical RPGs including games like *Look Outside* where I invested significant time understanding progression and encounter design. This experience informed my intuitions about what "balanced" feels like from the player's perspective.

- I explained my hypothesis about cost as a value signal: units of equal cost should have roughly equal win rates, and the ratio of costs between units should predict the win probability of their matchup. Claude helped me formalize this into the cost-ratio table extension of the simulator.

- I introduced the concept of pair-based balance: every archetype needs a natural counter, and adding new units should always come in pairs. Claude incorporated this principle into subsequent analysis and documentation.

The goal of this phase was to make Claude's proposals reflect my design values, not default AI optimization. By the end of the session, Claude's suggestions were more aligned with my intent because I had explicitly trained it on my reasoning throughout.

### Phase 3 — Iterative balance with Claude as filter, not authority
Once the shared framework was established, I used Claude as a filter to evaluate my decisions — not as a source of truth.

The workflow for each iteration was:
1. I analyzed the simulator output and formed my own hypothesis about what was wrong and why.
2. I shared my diagnosis with Claude and asked it to validate or challenge my reasoning.
3. Claude proposed specific stat or cost changes with explicit reasoning.
4. I evaluated each proposal against my design intent — accepting, modifying, or rejecting it.
5. I made the changes, ran the simulator, and fed the new results back to Claude.
6. We analyzed the delta together and decided whether to iterate further.

At all times, I treated Claude's output as a proposal to evaluate, not a result to accept. Several of Claude's proposals were rejected or corrected (see Section 3).

### Phase 4 — Parallel documentation building
Throughout the balance session, I flagged specific decisions and insights for each deliverable document as they emerged. Rather than waiting until the end to document, I continuously told Claude: "add this to the balance report," "this goes in the DESIGN_AI_WORKFLOW," "note this limitation." Claude accumulated these notes progressively.

At the end of the session, I asked Claude to compile everything into the four final documents. The documents were then reviewed, corrected, and approved by me — including this one, which went through a revision cycle where I corrected several inaccuracies in Claude's first draft (see below).

---

## 3. Concrete prompts and what they produced

### Prompt 1 — Dual-method diagnosis
I fed Claude the baseline simulator output and independently calculated a Stats/Cost ratio (sum of all stat points divided by deployment cost) for each unit. I asked Claude to cross-reference both analyses.

Both methods converged on the same conclusion: Wisp was underpriced (Stats/Cost of 23.00, WIN%/COST of 12.79) and Pyraxis was overpriced (Stats/Cost of 8.33, WIN%/COST of 2.61). Using two independent methods to confirm the same diagnosis before making any changes is a core principle of my balance process.

### Prompt 2 — Formula analysis: SKL and LCK integer division
I asked Claude to explain how Python's integer division (`//`) in the SKL and LCK formulas created non-obvious mechanical thresholds.

**Finding:** SKL uses `skl//2` for crit chance — only even SKL values produce an incremental crit improvement. Odd SKL values improve hit% but not crit%. LCK affects offensive crit (`+lck`), defensive crit resistance (`-target.lck//2`), and evasion — with the defensive formula using integer division, making even LCK more efficient for survivability and odd LCK slightly more aggressive.

**Application:** I set Brennan's SKL to 12 (even) to maximize both hit% and crit%, consistent with his reliable Soldier identity. Sable's SKL was set to 13 (odd) — improving accuracy without pushing her into a crit-heavy profile. Brennan's LCK was set to 9 (odd) for a slightly more aggressive profile.

### Prompt 3 — Simulator extension: matchup matrix and cost-ratio table
I asked Claude to extend simulate.py with two new outputs: a full matchup matrix (win% of each unit vs every other unit) and a cost-ratio table (cost_A/cost_B vs actual win%, with delta showing over/under-performance relative to cost prediction).

This turned a one-dimensional output into a two-dimensional diagnostic tool. The matchup matrix immediately revealed that Wisp defeats Halden 86% of the time despite Halden costing more — an anomaly that drove the most important design decision of the session.

### Prompt 4 — Option A vs Option B testing
When the Rookwood/Sable matchup imbalance was identified (Rookwood's SPD 16 gave him a consistent follow-up advantage over Sable's SPD 11), I designed two options and asked Claude to help predict their downstream effects before running the sim:
- **Option A:** Equalize both SPDs to 13
- **Option B:** Only lower Rookwood's SPD to 12

Testing confirmed Option A's predicted problem: it collapsed Rookwood's performance against Brennan to 14.2%. This saved iteration cycles by modeling consequences before committing to changes.

### Prompt 5 — Encounter validation
I fed Claude the final balanced roster and the encounter scenarios and asked it to enumerate viable 3-unit compositions within a 20-point budget for each encounter. This confirmed that both encounters had multiple valid squad compositions with no mandatory unit — the primary design goal of the deployment economy.

### Prompt 6 — GDD drafting and correction cycle
After the balance was complete, I described my counter/triangle system concept to Claude and asked it to draft a GDD. My initial description included three primary archetypes (Martial, Assassin, Mage), the triangle counter relationships, and the concept of hybrid archetypes that create situational matchups.

**What Claude produced:** A complete GDD structure with design intent, triangle diagram, archetype descriptions, classification formula, stat benchmarks, and player experience goals.

**What I corrected:** Claude's first draft framed the triangle as a hard rule — implying that Assassins always beat Mages and Mages always beat Martial units. I corrected this: the matchup matrix shows that Wisp (Mage/Martial hybrid) defeats Rookwood (Assassin) 75% of the time — which breaks the pure triangle prediction. I instructed Claude to reframe this as a feature, not an inconsistency: hybrid archetypes create situational matchups that reward player knowledge and create strategic depth beyond a simple rock-paper-scissors system.

I also instructed Claude to add a section on how SKL and LCK parity (even vs odd values) serve as intra-archetype differentiators — a finding from reading the combat formulas directly that Claude had not incorporated into the initial GDD draft.

The final GDD reflects my design intent, corrected and refined through multiple revision cycles.

---

## Note on token efficiency — two-phase AI usage

The AI workflow was deliberately structured in two phases to balance cost and quality:

**Phase 1 — Low-effort mode (balance iterations):**
During the rapid balance iteration phase, Claude was used at lower computational effort. Each iteration involved short, focused exchanges: share simulator output, discuss one or two changes, make the edit, run the sim, repeat. These interactions were fast and disposable — the goal was to test hypotheses quickly, not to produce polished output. Using lower effort here avoided wasting tokens on tasks that would be discarded after a single sim run.

**Phase 2 — Medium-effort mode (documentation):**
At the end of the session, Claude (Sonnet 4.6) was used at medium effort to analyze the full conversation history and produce all four deliverable documents. This phase required holding a large amount of context simultaneously — every design decision, every iteration result, every correction made during the session. Medium effort was appropriate here because the output needed to be coherent, accurate, and complete — not just fast.

This two-phase approach reflects a general principle for AI-assisted design pipelines: match computational effort to task requirements. Rapid iteration needs speed; documentation needs coherence.

---

## 4. One moment where the AI was wrong — and how I caught it

**The moment:** After the matchup matrix revealed Wisp defeating Halden 86% of the time, Claude proposed raising Halden's RES (magic resistance) to reduce the anomaly.

**Why it was wrong:** This treated a deliberate design feature as a bug. A Knight with high magic resistance is not a Knight — it's a Paladin. Halden's vulnerability to magic is intentional class identity. In D&D and tactical RPGs, the heavy physical tank is countered by magic. Eliminating that weakness would create a no-weakness unit — exactly the auto-include problem we were solving.

**How I caught it:** Domain knowledge from years of D&D as a metagame-oriented player. I always played with an analytical eye — understanding the system, the team dynamics, and the consequences of each mechanical decision. I know what a Knight is supposed to feel like, and I know that removing a class's natural weakness breaks the system-level balance that makes squad-building interesting.

**What I did instead:** I adjusted both units in ways consistent with their identities. Halden's ATK was reduced and DEF lowered slightly, while HP was raised to preserve his tank feel. His RES stayed at 4. Wisp's DEF was raised slightly — fitting a battle-hardened cleric — while RES was adjusted to compensate.

**A second correction — this document itself:** Claude's first draft of this DESIGN_AI_WORKFLOW contained several inaccuracies: it overstated my familiarity with Fire Emblem (I know it but have not played it deeply), it included irrelevant context from prior career conversations that did not belong in a technical design document, and it failed to capture the structured, layered nature of the actual workflow. I corrected all of these, and this revised version reflects the process as it actually happened. This is itself an example of the principle: AI output is a proposal, not a result. The designer reviews, corrects, and approves.

---

## 5. How I'd scale this to 50+ units across multiple games per quarter

### Automated measurement pipeline
Every unit addition or modification triggers an automated sim run. A script flags any unit whose WIN% or WIN%/COST deviates more than a defined threshold from the roster mean. Regressions are caught immediately.

### AI-assisted triage
Flagged units and the full matchup matrix are fed to an AI partner that produces a structured diagnosis report. This replaces manual reading of raw output and scales linearly with roster size.

### Designer-led decision layer
Every proposed change requires explicit designer approval with documented reasoning. The AI proposes; the designer decides. All decisions are logged with rationale — not just what changed, but why the AI's proposal was accepted, modified, or rejected.

### Lore and identity gate
Before any stat change is finalized, it is reviewed against the unit's class identity and narrative role. Does this change preserve the archetype? Does it create or eliminate a necessary counter-relationship? Does it make the unit feel different to play in an unintended way?

### Cross-game archetype library
A shared reference document maintained across all titles defines benchmark stat ranges, win rate targets, and counter relationships for each archetype. This prevents drift across games and makes AI proposals consistent regardless of which title is being balanced.

### Encounter regression suite
All reference encounters are automatically tested against each roster update. Any encounter where a single composition is dominant is flagged for redesign.

### Key principle
At 50+ units, the AI handles measurement, pattern recognition, and documentation. The designer handles intent, identity, and judgment. The moment AI starts making final decisions without designer review, the system optimizes for metrics at the expense of fun — and no metric captures fun.

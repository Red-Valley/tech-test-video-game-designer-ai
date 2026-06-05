# Design + AI Workflow

## AI tool used and why

I used Cursor AI as a design co-pilot, not as an oracle. The tool was used to:

- accelerate metric reading from simulator output,
- stress-test conservative balance hypotheses quickly,
- generate alternative adjustment sets for comparison,
- build a reviewer-friendly Canvas for iteration comparison,
- and improve documentation clarity.

The final decisions were accepted only after simulation evidence and design-rationale checks against Deployment Economy goals.

## Core stance: AI optimizes, designers interpret

AI is extremely effective at searching for mathematically strong balance states (for example, flatter efficiency spreads or win-rate convergence).  
However, a "best" mathematical solution is not automatically the best design solution.

Design still requires human judgment about:

- role fantasy and unit identity,
- readability and player-facing clarity,
- perceived fairness,
- and whether a change is healthy in real tactical play (not only in duel metrics).

In this project, the key design contribution was to keep the human in the loop, using AI for speed and breadth while preserving designer control over intent and final calls.

## Concrete prompts and outputs

### Prompt 1

"Read `data/units.csv` and baseline simulator output. Identify likely auto-includes, trap picks, and units that may be misrepresented by duel-only modeling."

**Produced:** A diagnosis pass highlighting Halden as underpriced, Pyraxis as overcosted, and Sable/Wisp as potentially misread due to range/support blind spots.

### Prompt 2

"Propose a conservative Iteration 1 focused on deployment economy (cost-first), preserving class fantasy and avoiding large stat swings."

**Produced:** A cost-led adjustment set with small Pyraxis survivability/speed nudges and minimal disturbance to Brennan baseline identity.

### Prompt 3

"Compare baseline vs Iteration 1 simulator outputs and recommend Iteration 2 with the smallest possible delta to reduce auto-include/trap behavior."

**Produced:** Multiple Iteration 2 candidates with expected effects and trade-offs, enabling direct simulation checks before finalizing.

### Prompt 4

"Draft a deployment-economy-only GDD section and a balance report structure that clearly separates measured facts from model limitations."

**Produced:** Documentation scaffolding that was then filled using actual run data and explicit caveats.

### Prompt 5

"Refactor Window 3 in Canvas so reviewers can immediately see what was buffed, what was nerfed, and how all iterations compare."

**Produced:** A compare-mode workflow (From -> To), explicit Buffed/Nerfed/Stable verdicts, and an all-iteration win-rate matrix for quick decision review.

## One misleading AI suggestion and how it was handled

At one point, AI-generated options implied that Sable should be buffed toward ~50% duel win rate to look "balanced."  
That recommendation was **not accepted blindly**.

Why it was potentially wrong:

- The duel simulator ignores range control, safe chip damage, and positioning.
- Buffing an archer to duel parity risks overperforming in real tactical contexts where ranged uptime is naturally stronger.

How it was corrected:

- Kept Sable as a low-cost specialist (cost 4) instead of stat-buffing to force duel parity.
- Prioritized pricing and role clarity over artificial 1v1 symmetry.

## How mistakes were caught

- Every major recommendation was validated by rerunning `sim/simulate.py` with fixed trials/seed.
- When a candidate overcorrected (for example, making Pyraxis spike too fast with aggressive offensive buffs), the change was rejected in favor of a survivability-plus-cost adjustment.
- Design checks were applied after each run:
  - Is any unit now an obvious auto-include?
  - Is any unit still a trap pick?
  - Does the 20-point budget still support diverse compositions?

## How this scales to 50+ units

- Keep a stable, automated metric pass (baseline + deltas + efficiency).
- Use role clusters (frontliner, duelist, ranged specialist, support, mage) and tune within bands instead of per-unit in isolation.
- Apply change budgets (for example: cost-first; max 1-2 stat touches per pass) to avoid chaotic swings.
- Add scenario-level tests beyond duels (encounter clear rate, survival, role contribution).
- Maintain a decision log that records:
  - hypothesis,
  - change,
  - simulation result,
  - acceptance/rejection reason.

This preserves authorship and ensures AI assistance remains auditable, testable, and reusable across projects.

## Deliverable and reviewer workflow

To keep outputs both auditable and easy to consume, the final workflow exports two artifact types from Canvas:

- **Markdown summary (`.md`)** for GitHub-first review (diffs, inline comments, traceable decision history).
- **Visual report (`.html -> PDF`)** for non-technical reviewers who need charts and one-pass readability.

This split avoids forcing visual-only review in GitHub while still preserving a professional visual handoff.

### How to access Canvas mode

1. Open this workspace in Cursor.
2. Open the project canvas file named `hollow-crown-balance-lab.canvas.tsx` from your workspace Canvas list.
3. Use Cursor's "Open Canvas" action (or click the canvas preview/open control in the editor) to run it beside chat.
4. In the Canvas UI:
   - Use window tabs to navigate (`Base Data`, `Change Data + Impact`, `Simulator + Overview + Export`).
   - Go to Window 3 for `RPG Squad Synergy Advisor`.
   - Use export buttons for `.md` summary and `.html -> PDF` visual report.

If Canvas is not visible, reload the workspace and reopen the `.canvas.tsx` file from Cursor's Canvas panel.  
If reviewers are not using Cursor, they can still review the exported `.md` and `.html -> PDF` artifacts.

## Why Canvas improved the design process

Cursor Canvas was central because it made balancing not only faster, but understandable:

- It allowed rapid stat/cost edits with immediate simulation feedback.
- It made iteration deltas visible (buffs, nerfs, and progression across versions).
- It reduced "black box" risk by showing why units moved, not only that they moved.
- It supported design discussions with visual evidence, not just raw tables.

This matters because design quality depends on interpretation.  
AI can compute candidate balance quickly; Canvas helps designers visualize consequences, explain decisions, and steer the process toward intentional game feel rather than pure numeric optimization.

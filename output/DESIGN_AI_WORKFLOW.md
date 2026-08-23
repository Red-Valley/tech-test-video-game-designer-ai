# Design AI Workflow

## 1. AI tools used and why

**Claude Code (agentic CLI)**: the primary design partner, used with direct
repo access rather than as a chat window I copy-pasted numbers into. The
reason that matters: it could *run the actual simulator*, read the raw
output, and re-run it after every stat change, rather than reasoning about
balance in the abstract. For a task graded on "measure → diagnose → iterate
→ verify against the sim," a tool that can only talk about the sim is the
wrong tool; one that can execute it, instrument it, and act on the real
output is the right one. It also helped set up the sim's `--matrix` flag,
build the Muster Roll tool (`output/muster-roll.html`, included in this
submission) for manual testing/tweaking/quick iteration on the roster's
numbers, and finalize the `.md` documents.

**Deepseek (conversational LLM)**: used as a second investigation partner
alongside Claude Code, mainly to cross-check reasoning and get a second
read on a diagnosis before committing to it. Worth being honest about a
real limitation here: at one point Deepseek's output slipped into Chinese
mid-response, which cost time to notice and re-prompt around. It stayed
useful as a sounding board, but it wasn't the tool trusted to touch the repo
or the sim directly.

## 2. Concrete prompts and what they produced

**"Run the sim and do a preliminary pass on the characters, give me a
table with each character's stats and how many times they won, broken
down by which specific character they won or lost against. Then check
each character's stats and color-code the highest value in each
category."**

→ The baseline aggregate table plus a per-matchup breakdown, and the
first version of what became the Muster Roll's rank-coloring (green /
yellow / rust for 1st / 2nd / 3rd highest per column): seeing six units
side-by-side with the outliers highlighted made the diagnosis in
`BALANCE_REPORT.md` obvious in a way six raw stat lines wouldn't have.

**"Make the Muster Roll table editable so I can tweak stats by hand and
see the result live, and include the soft caps for the stats I mentioned
before as well as the 100-point distribution cap."**

→ The Workbench: a live-editable copy of the roster that diffs every
edit against the current baseline (green for buffed, rust for nerfed)
and now flags, in real time, any stat or stat-pair that crosses its Tier
1 cap, plus the 100-point Budget total itself. Open `output/muster-roll.html`
in a browser to try it directly against the final roster. Handy on its
own, and it caught something concrete once it existed: see §3 below.

**"For each extra point of MOV or Range beyond 1, add 2% to a unit's
total win rate, compute that against the real roster before we commit
to it."**

→ Computed rather than assumed, and it stacked badly: Sable's mov 3/range
3 plus Archer's +10% Class Cost pushed her adjusted win rate to 66.5%, on
top of a raw sim result (48.5%) that was completely unremarkable on its
own. The formula was cut before it shipped, and MOV/Range was left to
human judgment instead (see `BALANCE_REPORT.md`'s Limitations section).

**"Reprice cost to flatten win%/cost against the now-stable win rates.
Run at least 10 phases of the sim at minimum before calling it final."**

→ The final cost pass, run repeatedly across phases and cross-checked on
a second RNG seed to rule out the result being a lucky roll rather than a
real balance shift.

**"Halden and Rookwood are reading as auto-includes at 70%/68% adjusted
win rate, bring them down without wrecking the rest of the roster."**

→ The obvious lever (ATK) failed twice before the right one was found:
`-1 ATK` produced zero measurable change, `-2 ATK` produced a
catastrophic swing driven by a single matchup. Switching to a
probabilistic stat (SKL/LCK) gave small, controlled, single-unit deltas
instead: Halden went from 68.5% to 58.7% raw across four incremental,
sim-verified nudges, with Rookwood handled the same way afterward.

## 3. When the AI was wrong, and how it was caught

**The naive "flatten everything to ±5%" pass:**

   Early on, I asked the AI to balance the roster, and it proposed a round
   of changes and then called the job done once every unit's win rate sat
   inside a tight band. It wasn't done: "balance" isn't just "every win
   rate looks similar." It hadn't accounted for class viability, MOV/Range,
   or identity: a unit can sit at a perfectly flat win% and still be
   uninteresting to pick, or two units can converge on the same number for
   completely different reasons. Flattening win% is a necessary check, not
   the finish line, and the AI initially treated it as the finish line.
   Caught by pushing back and asking for the reasoning behind each unit
   landing where it did, not just the number itself, which is what turned
   into the per-unit identity write-ups in `BALANCE_REPORT.md`'s Changes
   section.

**The win-rate overcap situation:**

   I'd set a target band and a few hard caps so units would land in the
   range I wanted. The AI treated any unit that came out above that band,
   or at a cost of 9+, as a failure state, and kept proposing fresh nerfs
   to force it back inside the lines, pass after pass. It took explaining
   that an overcap result isn't automatically a bug: it's a diagnostic
   flag worth looking at, not an error to suppress by any means necessary
   (this is the same "cost 9 is intended, not broken" philosophy
   documented in `GDD.md`). Once that reframe landed, the AI stopped
   treating every overcap unit as something to be forced down and started
   treating it as a signal to actually investigate, which is the behavior
   that should have been there from the start.

## 4. Scaling to 50+ units across multiple games per quarter

The rule I'd carry forward is the same one this whole pass ran on: the AI
proposes, the sim decides, and I don't take a balance claim from the model
until it's actually been re-run and shown to me, afterwards I proceed to
fine tweak details when I have the proper info and data for all characters.
Everything below, the tier math and the pipeline, is just that rule written
out at the scale of a full roster instead of six units.

### Tier scaling (Tier 1 → 2 → 3)

The 100-point Tier 1 budget (see `GDD.md`) is just the starting point, not a
hard ceiling for the whole game. Later tiers reuse the same category caps
instead of me inventing a new system for them, so units stay comparable on
the same stats no matter what tier they're in. Total budget goes up ×1.75
for Tier 2 and ×2.55 for Tier 3 (cumulative from Tier 1), and each category
cap scales by that same number too, which keeps the same pressure in place
at every tier: you still can't max every category, so a unit still needs an
actual build behind it, not just bigger numbers across the board.

| Category | Tier 1 (×1) | Tier 2 (×1.75) | Tier 3 (×2.55) |
|---|---:|---:|---:|
| HP | 40 | 70 | 102 |
| ATK + MAG (shared) | 30 | 53 | 77 |
| DEF + RES (shared) | 20 | 35 | 51 |
| SPD | 20 | 35 | 51 |
| SKL | 15 | 26 | 38 |
| LCK | 15 | 26 | 38 |
| **Total budget** | **100** | **175** | **255** |

This is a first pass, not locked: expect it to move once Tier 2/3 units
exist and get run through the sim, same as every other number in this repo.

### Pipeline: how AI helps balance 50+ units per quarter

This is the loop this roster's own tuning passes already followed, just
written down so it repeats the same way at 50+ units instead of me
re-deciding it every quarter:

1. **Intake:**

    A new unit starts as an identity first, class, role, the fantasy of it,
    and only then a rough stat draft. That draft is written to respect its
    tier's caps from day one, not checked against them after the fact.

2. **AI proposes, sim decides:**

    For any unit flagged as off (auto-include, trap pick, redundant with
    something already on the roster), the AI drafts a stat/cost change and
    its reasoning, a script applies it and reruns the sim, and I look at
    what actually came back before the AI gets to propose the next change.
    It doesn't get to grade its own homework.

3. **Score it against real numbers:**

    Win% inside the target band, win%/cost inside a flat range, plus two
    rules this pass earned the hard way: the double-strike threshold is a
    percentage of that tier's SPD cap instead of a fixed point gap, so it
    doesn't quietly get easier to trigger as tiers grow, and any single
    DEF/RES move over ~10% of that tier's pool gets re-run on the sim
    before it's accepted, never taken on the AI's word alone.

4. **Put a limit on the iterations:**

    If a unit hasn't converged in N automated passes, it gets handed to a
    person instead of letting the loop keep guessing. A change can look
    completely reasonable on its own and still wreck something two units
    over, and that's exactly the moment a human should be looking, not the
    moment everything already looks fine.

5. **Diff every new roster against the last one's sim output:**

    If changing unit A quietly reshapes unit C's matchups, the way Pyraxis
    ended up breaking Wisp this pass, it shows up in the diff instead of
    getting found three patches later by accident.

6. **Curation is still mine, last, every time:**

    The AI is genuinely good at "what stat change moves this win rate." It
    isn't the one who decides what a unit should feel like, or whether a
    number is actually ready to ship. At 50+ units class identity matters
    just as much as the win rates lining up, and that's still a judgment
    call I make off what the AI hands me, checked against the caps in
    Muster Roll.

### Notes

#### The SPD-doubling cliff, before it becomes a problem

The sim doubles a unit's attacks when the attacker's SPD beats the target's
by 5 or more (`doubles()` in `sim/simulate.py`), a flat number, not a
percentage. At Tier 1 that's fine: 5 points is a quarter of the 20-point
SPD cap, roughly the gap a fast unit is built to open. But the tier table
above scales the SPD cap up to 35 at Tier 2 and 51 at Tier 3 without
touching that flat "5" anywhere in the sim, so left alone, a 5-point gap
quietly shrinks to under 10% of the cap at Tier 3: doubling would start
triggering off SPD gaps that used to be irrelevant, purely because the
tier got bigger, not because anyone built a faster unit. No Tier 2/3 units
exist yet to prove this out on real sim data the way the next section
does, but it's cheap to fix now rather than wait for a future roster to
break on it: redefine the threshold as a percentage of that tier's cap
(still 25%) instead of a flat 5, which comes out to roughly 9 points at
Tier 2 and 13 at Tier 3.

#### The DEF/RES shared-pool swing, caught in Test 3

DEF and RES share one 20-point pool at Tier 1, and moving points between
them isn't neutral. In pass 3 of this roster
(`sim_test3_tier1_final.txt`), Ser Halden's DEF/RES was rebalanced 16/4 →
12/8, 8 of his 20 pool points shifted from DEF into RES, and his overall
win rate dropped from 33.1% to 22.2%, an 11-point swing off a single
reallocation that looked reasonable on paper. The fix isn't "don't touch
DEF/RES," it's a threshold: any single DEF/RES move over roughly 10% of
that tier's pool in one pass gets flagged and has to be re-run on the sim
before it ships, rather than trusted on the same kind of reasoning that
produced Halden's regression here.

#### A bonus-stacking miss, caught before it shipped

Partway through this pass, a MOV/RANGE-to-win-rate formula was drafted to
sit alongside Class Cost (see `GDD.md` history). Computed against the real
roster before committing it, it stacked badly: Sable's mov 3/range 3 plus
Archer's +10% Class Cost pushed her adjusted win rate to 66.5%, on top of
a raw sim result (48.5%) that was completely unremarkable: a unit would
have read as an auto-include for a reason nowhere in her actual combat
stats. The formula was cut rather than patched, and MOV/RANGE was left to
human judgment instead. The lesson generalizes past this one formula:
every additive bonus system (Class Cost now, kit/passive bonuses later)
needs its *combined* effect computed against the real roster before it
ships, not just checked in isolation: two reasonable-looking bonuses can
compound into an auto-include that no single number would have flagged.

Both of those are now standing exit conditions in Pipeline step 3 above, not
one-off fixes I'd have to remember to redo when Tier 2 and Tier 3 units
actually get built.

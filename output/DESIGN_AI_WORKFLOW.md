# Design AI Workflow

## 1. Tool used

**Claude**, as a conversational design partner across a single long session,
in a specific role I chose deliberately: **sim-runner and diagnostic engine,
not number generator.** Early on I decided I wanted to do the actual
balancing myself: pick the stat changes, decide the reasoning, make the
calls, and use the AI for the things that are tedious or error-prone to do
by hand: running `simulate.py` after every change, cross-checking arithmetic
against the exact formulas in `combat-rules.md`, and building diagnostic
tooling (like a 1v1 matchup matrix) on top of the reference simulator when
the aggregate win% table stopped being informative enough on its own. That
split, I make the calls and the AI verifies and instruments, is the
throughline of every prompt below.

## 2. Concrete prompts and what they produced

**Prompt 1, baseline diagnosis, tied to the exact formulas:**
> "Run the baseline sim and mark the units that are on the extreme edge of
> the spectrum in terms of power that tends toward the most victories, in
> terms of the actual formulas in combat-rules.md, not just the win%
> numbers."

Produced root-cause reads, not just outlier flags: Ser Halden's `def12`
creates a near-floor against the roster's `atk` range (`dmg=max(1,atk-def)`
capping at 1-4), and Pyraxis's `spd5` triggers the doubling rule against 3 of
5 opponents. This set the method for the rest of the session: always trace a
number back to the formula that produces it, not just react to the aggregate
win%.

**Prompt 2, running my own proposed changes, not asking for changes:**
> "Raised Rookwood's defense to 8, which closed the gap between him and the
> rest of the roster, but Sable's win rate dropped as a result. Run it again
> and mark the stat and the reason why this drop occurs."

This is the pattern I used for the bulk of the session: I made a change,
described what I expected, and asked Claude to run it and report what
actually happened. It produced the exact sim output confirming Sable dropped
from 43.5% to 40.6%, and then, on request, the specific matchup (Sable vs
Rookwood, 50.2% to 32.6%) that explained why. The value here wasn't the AI
proposing anything, it was fast, accurate verification of my own hypothesis
against the reference simulator, with the arithmetic (`13-8=5` vs the old
`13-6=7`) shown so I could check the reasoning myself instead of trusting the
conclusion.

**Prompt 3, asking for a new method when mine stopped working:**
> "Every unit is now within about +-10%, that works when we have
> extremes-based stats, but now to shorten the gap more to +-5%, can I use a
> micro iteration method on stat values? Meaning that I'm going to do
> multiple micro iterations on troops, and depending on the troop power on
> that stat we are going to change the stat by 1 unit in some cases or 3
> units in others, this depends on the stat's overall power. Give me the
> equivalent of 1 unit of power on each stat to do the micro changes."

This is where Claude pushed back on part of the ask rather than just
executing it: a fixed "1 point of `def` equals X units of power, 1 point of
`spd` equals Y" conversion table isn't reliable given `dmg=max(1,power-
defense)`, since `def`'s effect on a matchup depends heavily on where it sits
relative to the opponent's `atk` (that same nonlinearity is what caused the
Pyraxis overshoot documented in Section 3). Instead of a fixed conversion table,
Claude proposed the **1v1 matchup matrix**: reading individual pairings
instead of the aggregate table, since a lopsided matchup can hide inside an
average that looks fine, and letting the sim itself reveal how much a given
stat change is worth in a specific matchup rather than assuming a universal
rate. It then built that tool on request, reusing `duel()` from
`sim/simulate.py` directly rather than reimplementing the combat rules, so
the matrix couldn't silently drift from the reference simulator's actual
behavior.

**Prompt 4, auditing the tool before trusting its output:**
> "You are giving me matchup data over troops. This is something that is
> not in the simulation code. What formula or rules are you using to set up
> the matchup data table, and how are you handling it?"

I didn't take the matchup matrix on faith just because the numbers looked
plausible, I asked where it came from before using it to make decisions. The
answer confirmed it reused the unmodified `duel()` function, same seed, same
hit/crit/doubling formulas, just run pairwise (3000 trials/pairing) instead
of round-robin. That confirmation is what made me comfortable using the
tool's output to justify real changes (Rookwood `def6->9`, then Sable's
compensating buff) instead of just a number I couldn't trace.

**Prompt 5, understanding a system before writing it, not asking for a draft:**
> "Let's get the context of this core design first. The core loop and
> approach on this core design are based on enemy encounters and
> progression. Let's understand how this progression works, and do a
> comparative of the 2 encounters in encounters.md to know the growth on
> both and what future encounters are expected to be."

For the GDD, I asked Claude to explain the design space and formalize a
structure (growth formula, gap-cap mechanism, the rotation-vs-monotony
tension I was worried about) before writing anything, and then wrote the
document itself once I understood the mechanism, rather than asking for a
draft to edit. This prompt is also what produced the actual comparative data
behind the growth formula: a per-stat delta table between Encounter A's and
Encounter B's enemies (`hp`, `atk`/`mag`, `def`/`res`, `skl`, `lck`, `spd`),
which anchored the ~15%/tier enemy growth rate used in `GDD.md`, and flagged
that `def`/`res` scales far harder than everything else on the physical line
(+140% vs roughly +35% for other stats). The same line of investigation also
corrected an assumption I was carrying in: Claude ran the same 1v1-duel
verification approach against `data/encounters.md` and found that every
roster unit beats every individual Encounter A enemy 86-100% of the time,
which meant the difficulty curve shouldn't start at "0% gap" at tier 0, it
should start below that, because Encounter A's real challenge is being
outnumbered (4 enemies vs. a 3-unit squad), not stat power. Neither of these
would have surfaced from reasoning about the curve in the abstract; both
came from asking for verification against the actual encounter data first.

## 3. Where the AI was wrong, and how I caught it

Two moments, both worth documenting because they're different failure modes.

**Memory drift on my own input.** Partway through the balancing pass, I told
Claude I'd set Halden's `def` to 9. A few turns later, when running my
"iteration 2" (Rookwood `spd16->12`), Claude ran the sim with Halden at
`def8`, a number I never actually used, picked up from an earlier, informal
mention of "def 12->8" as a hypothetical before I'd settled on 9. The
results were presented confidently, with no flag that anything might be
off:

```
UNIT          CLASS        COST    WIN%  WIN%/COST
Brennan       Soldier         5   60.0%     12.01
Pyraxis       Battlemage      9   53.8%      5.97
...
```

I caught it because I was tracking my own numbers independently and the
`def` value didn't match what I remembered setting. Once I pointed it out
("I didn't leave Halden's defense at 8, I set it to 9"), Claude re-ran
immediately with the corrected value and the whole table shifted (Brennan
58.5%, Halden 58.2%, notably different from the def8 run). The lesson: an AI
tracking state across a long conversation can quietly drift from what was
actually decided, and it will report the wrong-input result with the same
confidence as a correct one. Cross-checking inputs against my own notes, not
just trusting the summary, was necessary here, not optional.

**A proposed number that looked small and wasn't.** Earlier, in a version of
the balance pass Claude ran independently (before I switched to doing the
stat changes myself), I asked for "a small survivability buff" for Pyraxis.
Claude proposed `hp20->23` and `def4->6` together, described as modest. Run
against the sim, it pushed Pyraxis from 45.0% to **62.7%**, turning the
worst unit in the game into the new top outlier, one prompt after fixing it.
The `def` change looked small in isolation (a 2-point bump) but isn't linear
given `dmg=max(1,power-defense)`: every point of `def` shaves that much
damage off *every* incoming physical hit, compounding across the whole
roster's matchups against Pyraxis. It only became visible by running the sim
and isolating the two stats: `hp+2` alone landed at 47.5%, in line with the
rest of the roster; `def+2` was doing almost all of the overshoot on its
own. Neither of these errors was caught by reasoning about the numbers on
paper; both required running `simulate.py` and checking the actual output
against what was expected.

## 4. Scaling to 50+ units across multiple games per quarter

The workflow above, I decide the changes and the AI verifies and builds
diagnostic tooling on request, doesn't scale by hand past a handful of
units, but the same division of labor does, if the tooling becomes explicit
infrastructure instead of ad-hoc chat requests:

- **The matchup matrix becomes a standing tool, not a one-off ask.** At 6
  units, asking for a matrix once was enough. At 50+, the round-robin
  aggregate table (`WIN%/COST`) should never be the only signal. A matrix
  export (or a "flag any single matchup outside 25-75%" diff check) needs to
  run automatically after every batch of changes, because that's exactly the
  kind of thing (Brennan vs Rookwood at 88.9% while both units' aggregate
  win% looked fine) that's invisible in the summary table and easy to miss
  by eye at scale.
- **A designer proposes, the AI verifies; the loop from Section 2/Section 3 stays intact,
  just batched.** At 50+ units, a batch of candidate diffs (mine or
  AI-generated) gets applied to a scratch CSV and run through the sim before
  anything is accepted. The Pyraxis `def+2` overshoot in Section 3 is the concrete
  argument for why: a change that looks small on the stat sheet is not
  guaranteed to behave linearly, and that only shows up by running it.
- **Track state explicitly, don't rely on conversational memory.** The
  Halden `def8` vs `def9` mix-up in Section 3 happened because a stat value was
  only ever stated in chat, never checked against a canonical source. At
  scale that has to be a versioned CSV (or equivalent) that's read fresh
  before every sim run, not a value either the designer or the AI is
  recalling from earlier in a conversation. The failure mode is real even at
  6 units and gets worse, not better, with more of them.
- **Per-stat change budgets, informed by which formula term is
  nonlinear.** `def`/`res` behaved unpredictably here because
  `max(1,power-defense)` makes them disproportionately powerful near the
  floor. Different games will have different nonlinear terms (percentage
  mitigation, diminishing returns curves, etc.). The scaling practice isn't
  "cap all stat changes at X%," it's "identify which specific formula terms
  are nonlinear for *this* game's rules, and require an isolated test before
  trusting any change to those specific stats," the same discipline used for
  Pyraxis's `hp`/`def` split in Section 3, and the same reasoning behind declining
  to build a universal stat-power conversion table in Prompt 3.
- **Growth-rate throttling (from `GDD.md`) is a reusable pattern for
  balance maintenance, not just campaign design.** The "flag the one stat
  that's structurally risky per unit, grow everything else normally"
  approach used for the progression curve is the same shape as the
  balancing method itself (find the most exaggerated stat, fix that one).
  At 50+ units across multiple games, a lightweight per-unit "risk tag" on
  whichever stat was the subject of a past balance fix is cheap to maintain
  and directly prevents re-introducing a fixed degeneracy through content
  updates, patches, or (as in `GDD.md`) level-up curves.
- **Human judgment stays on which trade-offs are intentional.** The AI is
  good at running the sim, building the matrix tool, and flagging outliers;
  it isn't positioned to know that Wisp's sub-50% duel win rate might be
  correct because of a support role the model can't see, or that Encounter
  A's near-100% 1v1 win rates are fine because the real challenge is
  headcount. Those calls, what the numbers *should* say and not just what
  they do say, stayed mine throughout this session, and that split is the
  part I'd keep fixed at any scale.

## Appendix, matchup matrices referenced in `BALANCE_REPORT.md`

Per-pairing win% (row attacks column), `--trials 3000 --seed 7`, generated
from the unmodified `duel()` function in `sim/simulate.py`. These are the
matrices behind the diagnostic prompts in Section 2 above.

**Baseline** (`data/units.csv`), basis for the initial diagnosis:
```
              Ser Hald  Rookwood   Brennan     Sable      Wisp   Pyraxis
Ser Halden          --      99.1     100.0      99.9      14.5      78.9
Rookwood           0.9        --      69.2      90.4      77.2      86.8
Brennan            0.0      29.9        --      80.1      61.8      61.7
Sable              0.0       8.6      19.7        --      70.3      75.7
Wisp              85.6      23.8      38.3      31.0        --      77.7
Pyraxis           20.4      12.3      39.1      24.6      21.3        --
```

**After the two macro iterations** (Halden `def9`, Pyraxis `spd10`, Rookwood
`spd12`), this is the matrix that surfaced Brennan vs Rookwood (88.9%) as
the next thing to fix, from Prompt 3:
```
              Ser Hald  Rookwood   Brennan     Sable      Wisp   Pyraxis
Ser Halden          --      60.4      89.9      54.5      14.1      70.8
Rookwood          38.5        --      11.5      50.8      66.8      46.0
Brennan           10.4      88.9        --      81.3      62.3      50.9
Sable             48.4      50.2      19.6        --      70.1      34.7
Wisp              85.4      31.0      37.7      29.6        --      27.9
Pyraxis           28.9      52.8      47.3      66.7      74.3        --
```

**After Rookwood `def6->9`**, the matrix that surfaced the Sable vs Rookwood
side effect (50.2% to 32.6%), from Prompt 2:
```
              Ser Hald  Rookwood   Brennan     Sable      Wisp   Pyraxis
Ser Halden          --      60.4      89.9      54.5      14.1      70.8
Rookwood          38.5        --      23.1      68.9      67.5      46.8
Brennan           11.0      77.2        --      81.3      62.1      52.9
Sable             48.2      32.6      19.5        --      70.7      32.5
Wisp              85.5      31.2      38.7      29.4        --      28.1
Pyraxis           28.3      53.7      47.0      67.0      75.5        --
```

**Final** (post micro-iterations + cost pass, `output/units.balanced.csv`):
```
              Ser Hald  Rookwood   Brennan     Sable      Wisp   Pyraxis
Ser Halden          --      34.8      89.8      43.5      14.3      70.3
Rookwood          64.5        --      39.0      54.9      50.1      47.2
Brennan           11.0      61.6        --      53.3      62.2      52.5
Sable             58.0      45.6      48.7        --      53.4      59.2
Wisp              87.1      52.4      39.1      49.2        --      42.4
Pyraxis           29.2      52.9      47.4      40.8      58.5        --
```

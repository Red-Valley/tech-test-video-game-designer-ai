# Hollow Crown — AI-Assisted Design Workflow

**Human role:** systems designer / reviewer — every CSV change was verified against the simulator
before acceptance.
**Core stance:** the AI is a fast analyst and pair-programmer, **not** an authority on balance. When
the sim output contradicted the model's prose, the sim won — and that contradiction became a
deliverable (§3).

---

## 1. Tools and why

| Tool | Role | Why |
|---|---|---|
| **Claude Code (in-repo agent)** | Read the rules/roster, run the sim, write `analyze.py`, edit roster CSVs, draft the docs | It closes the loop *propose → run → read output → revise* in one place, against the real files — so no stat line is hallucinated and no roster is "balanced" until the sim says so. |
| **The reference sim (`simulate.py`)** | Ground truth for raw stat power | Given, zero-dependency. We ran it as-is and *extended it additively* (`analyze.py`) rather than editing it, to keep the baseline comparable. |
| **`sim/analyze.py` (AI-written)** | Matchup matrix, cost-ratio, multi-seed, squad sim, ranged-opportunity lens, enemy references, classifier | Turns "looks balanced" into measured numbers; the matrix + WIN%/COST flatness are the per-iteration scorecard. |

---

## 2. Concrete prompts and what they produced

These are the prompts that materially shaped the work (cleaned for reuse). The pattern that made
them effective: **role + context, an explicit constraint, a demand for evidence, and a verification
step.**

### Prompt A — verify the tool's limits instead of trusting the model
> "Don't assume — verify against the code. Show exactly which stats `simulate.py` loads and which
> combat factors it ignores, with file/line references. Confirm whether `range`, `mov`, terrain,
> positioning, and healing are modelled."

**Produced:** confirmation (from `load_units`) that the sim reads only
`hp/atk/mag/def/res/spd/skl/lck/attack_type/cost` and never `mov`/`range` — the melee-only,
stats-only finding that everything downstream depends on.

### Prompt B — mine the formulas for hidden thresholds before tuning
> "Read `combat-rules.md` line by line and list every non-obvious threshold — integer division,
> clamps, exact step functions — with the formula it comes from, before I tune anything."

**Produced:** the two breakpoints that drove tuning — crit's floor division (`skl//2`,
`target.lck//2`, so only *even* values add a crit step) and the hard `spd−spd ≥ 5` doubling step.
The doubling step later explained a failed experiment (§3) and the Halden `spd 7` fix.

### Prompt C — diagnose from sim output, with root causes
> "From this baseline sim output, identify the statistical outliers and the *root cause in the
> formulas* — flag auto-includes and trap picks."

**Produced:** Halden as the auto-include (the `def 12` binary wall → 99–100% vs all physicals),
Pyraxis as the trap (`spd 5` never doubles, `hp 20` dies first), Wisp underpriced.

### Prompt D — build the squad sim with two targeting modes
> "Build a squad sim over Encounters A and B using their real enemy stat blocks, HP carrying over.
> Run it two ways — random pairing and focus-fire — and show where they disagree."

**Produced:** `analyze.py`'s encounter module; confirmed multiple viable budget-20 squads and no
auto-include, and that Encounter B's magic-favouring result is stable across both targeting modes
(not a coordination artefact).

### Prompt E — set win-rate/cost *intent* up front (not flatten to 50%)
> "Don't flatten every unit to 50%. Tune Halden and Rookwood deliberately above the pack and price
> them up until their WIN%/COST is no better than the core. Price the ranged units up, not down —
> the sim is melee-blind, so a cheap ranged unit is a game-breaking auto-pick."

**Produced:** the premium-up / ranged-up pricing strategy, and the realisation that the
attack-opportunity lens was needed to *measure* the reach premium instead of guessing it.

### Prompt F — align the power ranking with class fantasy
> "Our balance seated the Myrmidon as the top duelist, but players read the Knight as the flagship
> and the Myrmidon as the able second. Lower Rookwood's `spd` (not `skl`/`atk`) until his win% is
> ~54–55%, just under Halden — and re-check the whole scoreboard for doubling-threshold side
> effects, not just Rookwood."

**Produced:** the flagship reseat — Rookwood `spd 15→13` (+2 `hp`) to 54%, Halden the clear #1 at
60%. It also surfaced a side effect the human had to manage: dropping Rookwood under the
Brennan-doubling threshold flipped that matchup and lifted Brennan, so we reverted Brennan's `atk`
buff to hold the core band. A reminder that **balance changes ripple through the doubling graph** —
you verify the whole matrix, not the one unit you touched.

---

## 3. When the AI was wrong — the ranged-stats overlook

**The mistake.** Working purely from the simulator and the stat columns, the natural, confident
conclusion is: *"Sable and Wisp have low duel win rates, so they're weak — price them cheap."* An AI
deferring to the sim will say exactly that. So would a literal reading of clear, well-meant
instructions to "balance using the simulator." It is **wrong**, and dangerously so — a cheap ranged
unit is a game-breaking auto-pick in real play.

**Why it's wrong — the missing dimension.** Combat balance lives in **three dimensions: stats,
space, and time.** The sim measures only the first. A `range 2` unit acts across **space** and lands
its hits **before** a melee-only unit can close the gap in **time**. The simulator — and any model
that trusts it — is blind to two of the three dimensions. This is the kind of gap that's invisible
on the stat sheet and only obvious to someone who has balanced combat systems before.

**How it was caught and fixed.** Instead of arguing about it, we *instrumented* the blind spot: the
attack-opportunity lens (`analyze.py`) grants ranged units a measured 0/1/2-turn opening and brackets
their real value. The numbers made the overlook undeniable:

```
            melee(0)   1-poke   2-poke
Pyraxis       42.6%    55.4%    65.4%     <- "weak" only in pure melee
Brennan       50.8%    41.3%    32.8%     <- "strong" only in pure melee
```

The melee-only sim ranks Brennan **above** Pyraxis; one round of reach flips it. We then priced the
ranged units within their bracket (Pyraxis 9→6, Wisp 4→6) rather than discounting them.

**The durable lesson.** The fix wasn't a one-off price tweak — it was *building the measurement* so
the blind spot can't recur. Treat the AI as a junior designer who never runs the build and only sees
one dimension; the human supplies the dimensions the tool can't, and the best response to a blind
spot is to instrument it, not to argue about it.

*(Second, smaller catch: the AI's first combat pass dropped Halden's `def` while leaving his `spd`,
letting Sable cross the exact +5 doubling threshold and beat him 71% — an inverted counter. Caught
by re-running the matrix; fixed with a one-point `spd` change. Documented as the rejected experiment
in `BALANCE_REPORT.md` §5.)*

---

## 4. Human review gates (what the AI never did alone)

| Gate | Rule |
|---|---|
| **Sim gate** | No roster promoted without `simulate.py` output re-run and read. |
| **Matrix gate** | Triangle claims must show the cycle in the matchup matrix, not in prose. |
| **Dimension gate** | Pricing must account for reach (the §3 bracket), not just duel WR. |
| **Identity gate** | Reject changes that homogenise classes to "fix" a number. |
| **Combat-before-cost gate** | Balance the fight first; derive cost second. |
| **Fantasy gate** | The power ranking must match class fantasy — the Knight reads as the flagship, so it outranks the Myrmidon even if raw math seats them otherwise. |
| **No-rule-change gate** | Stats/costs only; the sim and `combat-rules.md` stay the spec of record. |

---

## 5. Scaling to 50+ units across multiple games per quarter

The bottleneck at scale isn't writing numbers — it's **trust** that a change didn't quietly break
something three matchups away. The pipeline that scales:

**5.1 Per-game foundation (build once, reuse):**
- Machine-readable rules + unit schema (as here), versioned per game.
- 3–5 reference encounters with explicit design questions (like `encounters.md`).
- **Tiered sims as a CI gate on every roster PR:**
  - *Tier 1 — duel:* matchup matrix + WIN%/COST flatness (the regression gate).
  - *Tier 2 — encounter:* squad sim with multiple targeting policies (random / focus / role-priority).
  - *Tier 3 — positional:* the attack-opportunity lens generalised to `mov`/range/terrain — this is
    where scaling pays off, because duel-only balance systematically under-rates ranged/support/
    healer roles (exactly the §3 blind spot, at scale).

**5.2 An archetype classifier as the on-ramp for new units.** `analyze.py` already scores each
unit's Armor/Skirmisher/Mage lean from its stats plus per-pole benchmarks. At 50+ units this becomes
the "design the 50th unit on-model" tool: define the intended pole, generate a stat block to the
benchmark, and require a natural counter to exist before the unit ships.

**5.3 What stays human:** role fantasy ("a Knight anchors, it doesn't DPS"), pricing the dimensions
the sim still can't see, and one afternoon of playtest per milestone to catch feel issues no formula
sees. **AI scales analysis velocity; simulators scale trust; humans own intent.**

---

## 6. Artifacts produced via this workflow

| File | AI contribution |
|---|---|
| `sim/analyze.py` | AI-written; human-specified the model and its limits |
| `output/units.iteration1.csv` | AI-proposed combat pass; human sim-filtered |
| `output/units.balanced.csv` | AI-proposed final; priced via the measured bracket |
| `output/GDD.md`, `output/BALANCE_REPORT.md` | AI-drafted from sim logs; human-anchored to the numbers |
| `output/DESIGN_AI_WORKFLOW.md` | This document |

**Closing principle:** an AI that trusts the simulator will confidently under-price the ranged
units — because the simulator can't see space or time. The job is to know what your measurement
can't measure, and to build the measurement that closes the gap.

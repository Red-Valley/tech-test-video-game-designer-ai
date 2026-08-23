# AI Workflow: Hollow Crown Balance Assessment

## 1. Tools Used and Why

**Primary tool: Claude Code (Claude Sonnet 4.6)**

I chose Claude Code for two reasons, one practical and one personal.

The practical reason: Claude Code is widely recognized in the software development industry for its
ability to read and write code accurately. It does not just suggest changes in prose; it reads the
actual project files, proposes concrete edits, and executes them. For a balance workflow that
involves iterating on a CSV, extending a Python script, and interpreting simulator output, that
matters. I did not have to translate between "what the AI said" and "what I need to type."

The personal reason: the Claude Code desktop app collapses the entire workflow into one window.
Widgets render directly alongside the conversation, so I could inspect a balance visualization or
an interactive stat editor without switching to a browser. The integrated terminal meant I could
run `python sim/simulate.py` and read the output in the same context where I was discussing the
results. No VS Code, no separate terminal, no constant switching. I could stay focused on design
decisions instead of tooling logistics.

Claude's models are also fast and cost-efficient when used with intent. A well-framed prompt that
produces a targeted result is significantly cheaper than a vague one that requires four follow-up
corrections. Keeping prompts specific and measurable (for example: "propose changes that bring Pyraxis WIN%
above 40% without lowering his MAG below 12") compresses the iteration loop and keeps costs
predictable.

---

## 2. Concrete Prompts and What They Produced

### Prompt 1 - Understanding the system before touching it

> "Dame un resumen de como funcionan las estadisticas"

Before proposing any changes, I wanted a visual map of how each stat interacted. This prompt
produced an interactive widget breaking down all eight stats with their exact formulas inline, and
- critically - flagging which stats interact with each other rather than acting independently.
Seeing that SKL drives both hit rate and crit simultaneously, and that SPD controls both evasion
and the doubling threshold, made it clear why Halden's combination of high ATK and high DEF was
almost impossible to counter: no single stat nerf would fix him.

This diagnostic step preceded any balance change and shaped the entire direction of iteration 1.

![Stats summary widget showing each stat formula and interactions](../docs/screenshot_stats_summary.png)
*(Screenshot: stats summary widget generated from this prompt)*

---

### Prompt 2 - Building a live prototyping environment

> "Es posible generar una tabla donde pueda editar los stats de los personajes de manera manual?"

The simulator reads from `units.csv`, which means every hypothesis requires editing a file,
running a command, and reading terminal output. This prompt produced a browser-rendered stats
editor widget: an editable table with every unit's stats, wired to an inline JavaScript
implementation of the duel engine, with immediate WIN% and WIN%/COST output on click.

The widget exposed the baseline imbalance visually and let me test hypotheses in seconds before
committing any change to the actual CSV. It was the tool that made rapid iteration possible during
the early diagnostic phase.

![Stats editor widget showing the original unbalanced roster](../docs/screenshot_stats_editor.png)
*(Screenshot: stat editor widget with original roster. Halden 78.6%, Pyraxis 23.2%)*

---

### Prompt 3 - Extending the simulator with robustness validation

> "Para que sirven las demas semillas disponibles?"
> (follow-up) "Si, quiero probar el roster balanceado con varias semillas para confirmar que es robusto"

I noticed that the simulator accepted a `--seed` flag but did not have a multi-seed mode. The
first message prompted an explanation of why seed variation matters: a balanced-looking roster that
swings 15+ points between seeds is not actually balanced, it is just lucky on one seed.

The follow-up produced two things: a `--robustness` flag added to `simulate.py` that runs the
full simulation across 8 seeds and reports per-unit variance, and a visualization widget that
rendered the results as a comparison table with range bars per unit. The widget also computed a
ROBUST / HIGH VARIANCE verdict based on the thresholds documented in `README.md`.

This turned robustness from a manual check (run three seeds, compare by eye) into a single
automated command.

![Robustness widget and seeds explanation](../docs/screenshot_robustness.png)
*(Screenshot: seeds explanation and robustness widget. ROBUST verdict, max 1.7pt variance)*

---

### Prompt 4 - Requesting root-cause diagnosis, not just rankings

> "Analiza los siguientes cambios y dime que conclusiones puedes sacar de los cambios"
> (passed with each iteration's stat table)

After each iteration I passed the new numbers back and asked for analysis. The critical instruction
was implicit in the framing: "what conclusions can you draw" rather than "which unit is strongest."
This consistently produced root-cause explanations rather than surface observations.

For example, when Pyraxis's low WIN% was flagged, the analysis did not just say "Pyraxis loses
often." It identified that SPD 5 meant he never triggered the follow-up attack mechanic (requires
5+ gap), so his MAG 18 was effectively half as impactful as the raw number suggested. That
diagnosis directly shaped the decision to improve SPD before touching MAG.

---

### Prompt 5 - Proposing specific changes with class-identity constraints

> "Ayudame a generar el balance report explicando que hicimos el balance con 3 iteraciones,
> explica que intente mantener una narrativa acorde a los roles y clases de cada uno"

This prompt produced the first draft of `BALANCE_REPORT.md` and also forced explicit articulation
of the two-constraint balancing philosophy: changes must be defensible by the sim AND must
reinforce class identity. Writing the report made it clear that several intermediate iterations
had violated the second constraint (a Myrmidon at SPD 9, slower than the Archer) even while
producing numerically flat WIN% curves.

---

## 3. Where AI Was Wrong - and How It Was Caught

**The Pyraxis MAG 15 incident - iteration 4**

After iteration 3 produced near-flat WIN% (48.2% to 55.2% spread), I asked Claude Code to
evaluate whether Pyraxis's identity as a Battlemage was preserved. The AI flagged that MAG 13
was only marginally higher than Wisp's MAG 12, which undercut the "high-magic offensive mage"
narrative. The proposal was confident and well-argued: raise Pyraxis MAG to 15 to create
meaningful separation, which would still land below the original MAG 18 and should not re-create
the original problem.

The sim disagreed immediately.

```
UNIT          CLASS        COST    WIN%  WIN%/COST
--------------------------------------------------
Pyraxis       Battlemage      9   65.1%      7.23
Ser Halden    Knight          7   51.2%      7.31
Brennan       Soldier         7   37.2%      5.31   <- cascade victim
...
```

Pyraxis jumped to 65.1% while Brennan crashed to 37.2% - a 27.9pt spread, worse than the
original roster. The AI's analysis had treated Pyraxis's MAG increase in isolation, but Brennan's
RES was 5, making him the most vulnerable unit to magic damage. A MAG bump that seemed moderate
against the average target was severe against the weakest magic-resistance unit.

The AI had reasoned correctly about identity but incorrectly about interaction effects. It was
caught by running the sim immediately. The fix was to pull MAG back to 13 and separately increase
Brennan HP 24 to 27 to address his fragility in the new environment - two targeted changes instead
of one confident one.

**The lesson:** the model evaluates stats in local terms (this stat relative to this unit's other
stats) but misses cross-unit interactions that only appear in simulation. The sim is the
arbitrator. A well-argued proposal that fails in the sim is rejected, regardless of the reasoning.

---

## 4. Scaling to 50+ Units per Quarter

With a roster of 50+ units, reading every WIN% row manually is not realistic. The first thing
that changes is the analysis layer: instead of inspecting numbers by hand, I would use AI directly
to scan the sim output, identify critical points (auto-includes, trap picks, efficiency outliers),
and generate a prioritized list of units that need attention. AI would also generate the
visualization tools needed to read that data at a glance, the same way the stat editor and
robustness widgets compressed what would have been manual inspection into a single view.

The hard constraint that does not change at any scale is class and role identity. It makes no
sense for a character built as an assassin to have the same physical resistance as a tank, even
if the numbers would produce a flatter WIN% curve. At 50 units, the risk of this kind of identity
erosion is higher because no single designer holds the full picture in their head across every
class and archetype. Encoding identity rules explicitly in every AI prompt ("this unit's SPD must
remain the highest in its class", "DEF cannot exceed 7 for any rogue-type unit") is what keeps
proposals within the design space instead of just optimizing toward a flat curve.

The second phase is where the human factor enters, and it goes beyond identity rules. Player
behavior in a live game does not always match what the sim predicts. A unit with a 48% WIN% in
duels might dominate real matches because of its movement range or because it counters the team
composition most players run. Narrative also shapes what players expect from a unit before they
even read the stats. These inputs cannot come from the sim or the AI. They require a designer who
knows the game's context, the community's patterns, and the story the unit is supposed to tell.

The practical split at scale would be: AI handles the first pass of analysis and proposal
generation, and a human validates the final result against the factors the sim cannot measure.
The more units there are, the more valuable that first pass becomes, because it compresses hours
of manual triage into a focused list of decisions that actually need human judgment.

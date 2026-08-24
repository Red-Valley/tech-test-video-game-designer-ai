# GDD: Hollow Crown Deployment Economy

**System:** Deployment Economy and Tournament Format
**Document Version:** 0.4.0
**Date:** 2026-08-23
**Author:** Santiago Lara

---

## Version History

| Version | Date | Description | Author |
|---|---|---|---|
| 0.1.0 | 2026-08-23 | Initial system design | Santiago Lara |
| 0.2.0 | 2026-08-23 | Expanded to tournament simulator format | Santiago Lara |
| 0.3.0 | 2026-08-23 | Added Vesper and Aldric, expanded cost range to 4-10 DP | Santiago Lara |
| 0.4.0 | 2026-08-23 | Revised cost structure to 7-9 DP; redefined Vesper as speed duelist | Santiago Lara |

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Design Intent](#design-intent)
3. [References](#references)
4. [Core Rules](#core-rules)
5. [Match Flow](#match-flow)
6. [Key Numbers](#key-numbers)
7. [Trade-off Design](#trade-off-design)
8. [Player Experience Goal](#player-experience-goal)
9. [Limitations and Future Work](#limitations-and-future-work)

---

## System Overview

Hollow Crown is a **tournament simulator** with a combat system driven by unit statistics,
similar in structure to traditional card games. Each unit carries stats that interact directly
with its opponents (ATK vs DEF, MAG vs RES, SPD for follow-up attacks, SKL for hit and crit
rate). Combat is resolved through sequential 1v1 duels using these stats, with no terrain,
positioning, or movement involved.

The player faces a single AI-generated opponent in each match. Both sides operate under the
same **Deployment Point (DP)** budget, ensuring the contest is fair on paper. The strategic
depth comes from two sources: how the player builds their squad within the budget, and how
they respond to the information they receive about the enemy team before locking in their
selection.

The last unit standing at the end of the match wins.

---

## Design Intent

The deployment economy exists to make Hollow Crown a strategy game rather than a troop
deployment simulator. Without a budget constraint, players default to selecting the strongest
units available and watching the outcome. There is no reason to think, no reason to adapt, and
no reason to ever revisit a unit that did not rank at the top of the win rate table.

The system forces players to think carefully about which units to send into combat and what team
to build around the opponent they are facing, without being able to simply stack the strongest
units together. That restriction is what keeps the game fair and what makes each match feel like
a decision rather than a formality. A player who wins with a squad built around reading the
enemy earned that win. A player who loses because they ignored a coverage gap learned something
they will apply next time.

The combination of a fixed budget and pre-match scouting (the player sees the enemy team before
selecting their own) is what creates genuine strategic depth. The budget limits options. The
information creates a puzzle. The player's job is to solve that puzzle within the constraint.

**Two constraints must hold for the system to work:**

1. **No unit should be an automatic include.** If a unit is so dominant that every rational
   player takes it regardless of the matchup, the selection decision collapses into "always pick
   X, fill the rest."

2. **No unit should be a trap pick.** If a unit's cost exceeds its battlefield contribution
   in any realistic matchup, no rational player ever selects it, and it ceases to exist as a
   meaningful option.

Both constraints are validated by the combat simulator. A unit is fairly priced when its
WIN%/COST aligns with the roster average across all matchups.

---

## References

### Game Reference: Dragon Ball Z Sparking Zero (2024)

Dragon Ball Z Sparking Zero uses a **DP (Dragon Points)** system where each character costs
1 to 5 DP, and the player builds a team with a fixed budget (typically 15 DP in standard mode).

This creates a fundamental tension: a player can bring three 5-DP peak-power characters, or
eight 1-DP base-form characters. Neither approach is strictly dominant. The 5-DP squad is more
powerful unit-for-unit but smaller. The budget squad is more resilient through numbers but
weaker individually.

Hollow Crown adapts this tension to a stat-driven tournament context. Rather than fighting game
execution, the depth comes from squad composition and counter-building: seeing the enemy team
first and choosing which of your available units give you the best coverage against what you
are about to face.

### Combat System Reference

The combat resolution rules in Hollow Crown follow the same formulas used across the balance
process:

- `hit% = clamp(75 + SKL*2 - (SPD*2 + LCK_enemy), 30, 100)`
- `dmg = max(1, power - defense)`
- `crit% = clamp(SKL/2 + LCK - LCK_enemy/2, 0, 50)`
- **Doubling:** attacker strikes twice if SPD advantage is 5 or more

Physical units use ATK vs DEF. Magic units use MAG vs RES. This is the same system validated
by `sim/simulate.py`.

---

## Core Rules

### Rule 1 - Both teams operate under the same DP budget

The player and the AI opponent both build their squads under a **30 DP budget**. Neither side
can exceed this limit. This ensures the match is symmetric on paper: no side has a resource
advantage before unit selection begins.

### Rule 2 - The player sees the enemy team before selecting their squad

Before locking in their squad, the player is shown the full composition of the AI-generated
enemy team: which units, their classes, and their stats. The player then selects their own squad
with that information available.

This is the primary moment of strategic decision-making in the game. The player is solving a
puzzle: given this specific enemy roster, which combination of my available units gives me the
best chance within 30 DP?

### Rule 3 - The AI team is generated randomly

The enemy squad is assembled randomly from the same unit pool. The player faces a different
team composition each match, which drives replayability and prevents memorizing a single
optimal counter-squad.

### Rule 4 - Duel order within a match is random

Once both squads are locked, the game randomly determines which unit from each side participates
in the first duel, then the second, and so on. Players cannot control the order in which their
units fight. This introduces variance that the player cannot fully eliminate through squad
selection alone, keeping individual matches unpredictable even when the squad is well-built.

### Rule 5 - Defeated units are eliminated

A unit that loses a duel is removed from the match. It takes no further part in subsequent
duels. The match continues with the remaining units from both sides until one team has no units
left.

### Rule 6 - Last unit standing wins the match

The match ends when all units on one side have been defeated. The side with at least one unit
remaining wins. If both sides are eliminated in the same duel (which can occur through critical
hits), the match is declared a draw.

---

## Tournament Structure

The tournament consists of **3 rounds**. The player must win all 3 rounds to become champion.
Each round is fully independent: the player's squad resets between rounds, and the AI generates
a new team for each one. No unit carries wounds, eliminations, or any state from a previous round.

```
ROUND 1  (Qualifier)   -> win to advance
ROUND 2  (Semifinal)   -> win to advance
ROUND 3  (Final)       -> win to become champion
```

This structure keeps each match statistically independent. The balance established through the
simulator remains valid because the combat resolution is identical in every round. The tournament
is a wrapper around independent matches, not a persistent survival system.

The pressure on the player increases naturally across rounds without any mechanical change: a
poor squad choice in round 1 costs one match. The same mistake in the final costs the
championship.

---

## Match Flow

The following sequence repeats once per round.

```
1. ENEMY REVEAL
   The game generates a random enemy squad (30 DP budget).
   The player sees the full enemy team: units, classes, and stats.

2. SQUAD SELECTION
   The player selects their squad from the available roster.
   Total DP cost must not exceed 30.
   The player locks in their selection.
   Both squads reset to full HP. No state carries over from previous rounds.

3. DUEL SEQUENCE
   The game randomly pairs one unit from each side.
   The duel is resolved using the combat formulas.
   The losing unit is eliminated.
   Repeat until one side has no units remaining.

4. RESULT
   The side with at least one unit remaining wins the round.
   Winner advances to the next round (or is declared champion if round 3).
   Match statistics are shown: rounds played, surviving units, elimination order.
```

---

## Key Numbers

### Reference Roster - DP Costs

| Unit | Class | Attack Type | DP Cost | Defining Strength |
|---|---|---|---|---|
| Ser Halden | Knight | Physical | 9 | High DEF, survives physical hits, immune to low-ATK attackers |
| Aldric | Paladin | Physical | 9 | High DEF and RES, resistant to both damage types; premium all-around tank |
| Wisp | Cleric | Magic | 8 | Range 2, magic attack, exploits high-DEF physical tanks |
| Rookwood | Myrmidon | Physical | 7 | Highest SPD, doubles most opponents; glass cannon |
| Brennan | Soldier | Physical | 7 | Durable all-rounder, consistent across matchups |
| Pyraxis | Battlemage | Magic | 7 | Highest MAG, primary magic damage dealer |
| Sable | Archer | Physical | 7 | Range 2, mobile physical attacker |
| Vesper | Assassin | Physical | 7 | Fastest unit; doubles every opponent; wins fast or dies fast |

### Budget Parameters

| Parameter | Value |
|---|---|
| DP budget (both sides) | 30 |
| Unit cost range (current roster) | 7-9 DP |
| Maximum squad size at 30 DP | 4 units |
| Minimum squad size at 85%+ budget usage | 3 units (24-27 DP) |

### Squad Size Math

The DP system works the same way as Dragon Ball Z Sparking Zero's battle point system: each
unit has a cost, and the player builds a team within a fixed budget. Spending more DP on a
single unit means fewer units overall — but each one is stronger. Spreading the budget across
more units means more resilience against random duel order, but lower per-unit quality.

With the current 7-9 DP cost range and a 30 DP budget, the practical squad size is 3 to 4
units. Neither extreme is dominant: a 3-unit squad with premium picks has higher individual
power but less margin for bad luck; a 4-unit squad absorbs more variance but must accept
lower-cost units. The player chooses based on the enemy team they are facing.

---

## Trade-off Design

Because the player sees the enemy team before selecting their squad, the primary trade-off is
no longer just "which 4 units do I bring?" It becomes "which 4 units give me the best coverage
against this specific enemy?"

### The four axes of counter-building

**1. Attack type coverage**

The roster splits between physical attackers (Halden, Rookwood, Brennan, Sable, Vesper, Aldric)
and magic attackers (Wisp, Pyraxis). A physically heavy enemy squad is most efficiently answered
by Pyraxis or Wisp, whose MAG bypasses DEF entirely — even Halden's DEF 12 offers no protection
against magic damage. A magic-heavy enemy is answered by units with high RES. Seeing the enemy
team lets the player identify the dominant attack type and bring the appropriate counter coverage.

**2. Speed and doubling advantage**

Rookwood (SPD 13) and Vesper (SPD 16) are the fastest units in the roster and double most
opponents. If the enemy team contains either, a player who does not match or exceed their speed
will absorb extra hits every duel they participate in. The player can see this threat coming
and respond: bring a unit with SPD 8 or higher to deny some of the doubling, or accept the
risk and compensate with high HP units. Vesper in particular doubles every unit in the roster —
her low HP (17) means she wins fast or dies fast, rewarding players who can anticipate
favorable matchup order.

**3. Magic as the tank counter**

Halden and Aldric (DEF 12 and DEF 8 respectively) absorb physical damage effectively. Any
physical unit with ATK ≤ 12 deals minimum damage against Halden. An enemy that stacks physical
tanks is most efficiently answered by Wisp or Pyraxis — magic damage bypasses DEF entirely and
resolves against RES, where tanks are comparatively weaker.

**4. Budget allocation and squad size**

Both squads operate at 30 DP. A player who fields 4 units (28-30 DP) has more total HP and
more units to absorb random duel order variance. A player who fields 3 units (24-27 DP) has
higher per-unit quality but exposes themselves to bad luck: if the first random duel eliminates
their best unit, the 3-unit squad is down to 2 against a full 4-unit enemy.

### Example counter-building decisions

| Enemy has | Player response | Reasoning |
|---|---|---|
| Pyraxis + Wisp | Halden + Brennan + Sable + Rookwood | Physical offense; Halden's DEF 12 absorbs any magic retaliation |
| Pyraxis + Wisp | Aldric + Vesper + Pyraxis | Aldric's RES 7 absorbs magic; Vesper's speed punishes slow casters |
| Rookwood (SPD 13) | Pyraxis + Wisp + Halden + Brennan | Accept Rookwood's doubles; win through magic damage and HP |
| Halden (DEF 12) | Pyraxis + Wisp | Magic ignores DEF; physical would barely scratch a 12-DEF tank |
| All physical squad | Wisp + Pyraxis | Magic damage bypasses DEF entirely; even DEF 12 doesn't help against MAG |
| All physical squad | Aldric + Wisp + Pyraxis | Aldric's RES 7 absorbs physical hits; magic units clean up |
| Enemy has Vesper | Halden or Aldric | Both tanks absorb Vesper's low ATK and win before she accumulates enough damage |
| Enemy slow squad (SPD ≤ 8) | Vesper + Rookwood | Both double every unit; enemy takes double hits every round |

---

## Player Experience Goal

A player selecting their squad before a match should experience two things:

**1. The puzzle feeling.** Looking at the enemy team and assembling a counter-squad should feel
like solving a puzzle with a constraint. The player identifies the threat, considers their
options within 30 DP, and commits to a plan. If they can field every effective counter
simultaneously, the puzzle has no difficulty. If they cannot, they must prioritize.

**2. Earned outcomes.** After the match, the player should be able to trace the result back to
their squad decision. A loss because Rookwood doubled through their entire team before their
magic units could respond, a win because they correctly identified the enemy as physical-heavy
and stacked RES: these outcomes should feel earned, not arbitrary.

The random duel order introduces variance that prevents the outcome from being fully predictable
even with a well-built squad. This is intentional. A good squad does not guarantee a win; it
raises the probability of one. The player's job is to tilt the odds in their favor, not
eliminate all uncertainty.

---

## Design Proposals

The deployment economy and combat system documented here function as a validated foundation.
The balance work confirms that the stat interaction model is robust: units have distinct roles,
costs reflect battlefield value, and no single option dominates. The following proposals describe
how that foundation could be extended into a fuller game design.

### Proposal — Turn-Based Tactical RPG with Active Abilities

The most natural evolution of this system is a turn-based tactical RPG where each unit retains
their base stats but gains a set of active abilities the player controls during combat.

In the current system, a duel plays out automatically once two units are paired. The player's
only decision is squad selection before the match. Adding active abilities gives the player
meaningful decisions inside each combat round:

- **Basic attack:** the same stat-driven resolution already validated by the simulator.
- **Special abilities:** unique to each unit, with cooldowns or resource costs. Examples:
  - Ser Halden — *Shield Wall:* skip attack this turn, reduce all incoming damage by half next hit
  - Rookwood — *Flurry:* attack three times instead of two, at reduced accuracy
  - Wisp — *Mend:* restore HP to an allied unit instead of attacking this turn
  - Pyraxis — *Overload:* next attack deals 1.5× damage but costs extra resource
  - Vesper — *Shadowstep:* guarantee doubling this turn regardless of SPD gap

This shift changes the nature of the game: outcomes are no longer determined entirely by stats
and randomness. A player who uses abilities at the right moment can overcome a statistical
disadvantage. A player who wastes them loses even with a stronger squad. This gives each unit
more personality and gives the player direct control over combat results — transforming the
experience from one of pure probability management into genuine tactical decision-making.

The deployment economy transfers directly to this format: squad selection before the match
remains the strategic layer, and per-turn ability decisions become the tactical layer.

#### Balancing Abilities: Ability Balance Verifier

Once abilities with different effects exist in the system, the WIN%/COST metric used to balance
stats is no longer sufficient on its own. Each ability must be validated individually — how it
affects each matchup, and how it changes the unit's cost — before it can be considered balanced.

The same methodology that validated the current roster extends to abilities through three sequential tests:

**Test 1 — WIN% delta per matchup**

Simulate the unit against every opponent in the roster, with and without the ability active.
Calculate the WIN% delta per matchup. The target range is **+10% to +20% average delta**:

- Delta below 10% → the ability has no meaningful impact; it does not justify a design slot
- Delta above 20% → the ability is dominant; reduce its magnitude or increase its cooldown

**Test 2 — Adjusted cost**

If the ability raises the unit's average WIN% by X points, it justifies additional DP cost. Using
the system's current calibration (each DP represents roughly 6–7 WIN%/COST points), a +17% delta
justifies approximately +2 DP. Verify that with the adjusted cost, the unit's WIN%/COST still
falls within the roster's acceptable spread (< 2.0 pt range).

**Test 3 — Full roster spread**

Run the complete simulator with all adjusted costs in place. An ability may pass Tests 1 and 2
individually while still breaking the roster by shifting the relative value of other units.
The roster spread target remains the same: < 2.0 pt WIN%/COST spread across all units.

A balanced ability passes all three tests simultaneously. If any test fails, adjust the ability's
magnitude or cooldown and repeat from Test 1. This makes ability design iterative in the same way
stat balancing already is — measure, diagnose, adjust, verify.


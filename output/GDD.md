# GDD: Hollow Crown Deployment Economy

**System:** Deployment Economy and Tournament Format
**Document Version:** 0.2.0
**Date:** 2026-08-23
**Author:** Santiago Lara

---

## Version History

| Version | Date | Description | Author |
|---|---|---|---|
| 0.1.0 | 2026-08-23 | Initial system design | Santiago Lara |
| 0.2.0 | 2026-08-23 | Expanded to tournament simulator format | Santiago Lara |
| 0.3.0 | 2026-08-23 | Added Vesper and Aldric, expanded cost range to 4-10 DP | Santiago Lara |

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

### Rule 3 - The AI team is generated randomly within the same budget

The enemy squad is assembled by the game using the same unit pool and the same 30 DP budget.
The selection is random, meaning the player faces a different team composition each match. This
drives replayability and prevents the player from memorizing a single optimal counter-squad.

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
| Aldric | Paladin | Physical | 10 | High DEF and RES, resistant to both damage types |
| Ser Halden | Knight | Physical | 7 | High DEF, survives physical hits, immune to low-ATK attackers |
| Rookwood | Myrmidon | Physical | 7 | Highest SPD, doubles most opponents |
| Brennan | Soldier | Physical | 7 | Durable all-rounder, consistent across matchups |
| Pyraxis | Battlemage | Magic | 7 | Highest MAG, primary magic damage dealer |
| Sable | Archer | Physical | 6 | Range 2, mobile physical attacker |
| Wisp | Cleric | Magic | 6 | Range 2, magic attack, counters physical tanks |
| Vesper | Assassin | Physical | 4 | Counter pick: beats magic units through high SPD and magic resistance |

### Budget Parameters

| Parameter | Value |
|---|---|
| Standard DP budget | 30 |
| Player budget | 30 |
| Enemy budget | 30 |
| Unit cost range (current roster) | 4-10 DP |
| Maximum squad size at 30 DP | 5 units (with Vesper) |
| Minimum squad that uses 85%+ of budget | 3 units (21-25 DP) |

### Squad Size Math

| Squad size | Example composition | Total cost | Fits in 30 DP? |
|---|---|---|---|
| 2 units | Aldric + any 7 DP | 17-20 DP | Yes |
| 3 units | Aldric + two 7 DP | 24-27 DP | Yes |
| 4 units | Any four 6-7 DP | 24-28 DP | Yes |
| 4 units | Aldric + three 6-7 DP | 28-31 DP | Tight (some over) |
| 5 units | Two 7 DP + two 6 DP + Vesper | 30 DP | Yes, exactly |
| 5 units | With Aldric + Vesper | 10+7+7+6+4=34 DP | No |

The expanded cost range (4-10 DP) introduces more squad configuration options than the original
6-7 DP range. **4 units remains the standard ceiling**, but **5-unit squads are possible** when
Vesper (4 DP) is included alongside a mid-cost core. The trade-off: a 5-unit squad with Vesper
gains an extra unit's worth of duel order resilience but must exclude Aldric entirely (too
expensive to combine with Vesper and fill three other slots).

This mirrors the Dragon Ball Z Sparking Zero tension: fewer premium characters vs more smaller
characters. Neither configuration is strictly dominant.

---

## Trade-off Design

Because the player sees the enemy team before selecting their squad, the primary trade-off is
no longer just "which 4 units do I bring?" It becomes "which 4 units give me the best coverage
against this specific enemy?"

### The four axes of counter-building

**1. Attack type coverage**

The roster splits between physical attackers (Halden, Rookwood, Brennan, Sable, Vesper, Aldric)
and magic attackers (Wisp, Pyraxis). A physically heavy enemy squad is most efficiently answered
by Pyraxis or Wisp, whose MAG bypasses DEF entirely. A magic-heavy enemy is answered by units
with high RES. Vesper (RES 7) is a 4 DP counter pick specifically designed to win against magic
units: she beats Pyraxis and Wisp reliably but loses to physical opponents. Seeing the enemy team
lets the player identify the dominant attack type and bring the appropriate counter coverage.

**2. Speed and doubling advantage**

Rookwood (SPD 13) doubles Halden, Brennan, Sable, Wisp, and Pyraxis in the current roster.
If the enemy team contains Rookwood, a player who does not match or exceed that speed will
absorb extra hits every duel Rookwood participates in. The player can see this threat coming
and respond (bring a unit with SPD 8 or higher to deny some of the doubling, or accept the
risk and compensate with high HP units).

**3. Healing and sustain**

Wisp is the only unit with healing potential (as a support magic unit). An enemy team that
includes Wisp extends fights and recovers attrition. A player who spots Wisp in the enemy
lineup can choose to mirror (bring their own Wisp) or out-burst before the healing matters
(bring Rookwood and Pyraxis for fast kills).

**4. Budget allocation and squad size**

Both squads operate at 30 DP. A player who fields 4 units (26-28 DP) has more total HP and
more units to absorb random duel order variance. A player who fields 3 premium units (21 DP)
has higher per-unit quality but exposes themselves to bad luck: if the first random duel
eliminates their best unit, the 3-unit squad is down to 2 against a full 4-unit enemy.

### Example counter-building decisions

| Enemy has | Player response | Reasoning |
|---|---|---|
| Pyraxis + Wisp | Halden + Brennan + Sable + Rookwood | High RES on Halden absorbs magic; physical offense bypasses enemy RES |
| Pyraxis + Wisp | Vesper + two physical | Vesper at 4 DP counters both magic units; budget freed for two more fighters |
| Rookwood (SPD 13) | Pyraxis + Wisp + Halden + Brennan | Accept Rookwood's doubles; win through magic damage and HP |
| Halden + Halden equivalent | Pyraxis + Wisp | Magic ignores DEF; physical would barely scratch a 12-DEF tank |
| All physical squad | Wisp + Pyraxis + high-RES picks | Minimize physical damage received |
| All physical squad | Aldric + Wisp + Pyraxis | Aldric's high RES and DEF absorbs physical hits; magic units clean up |
| Enemy has Vesper | Any physical squad | Vesper loses to all physical attackers; ignore her or eliminate early |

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

## Limitations and Future Work

**The current simulator measures 1v1 duels in isolation, not match sequences.** WIN%/COST
reflects how a unit performs across all possible matchups averaged together. It does not capture
sequential match dynamics: a unit that consistently wins its first duel but is vulnerable after
that might be undervalued by the aggregate stat.

**Random duel order cannot be fully validated by the current sim.** The simulator assigns
win rates based on round-robin matchups, not random draw sequences. A future extension of
`simulate.py` that simulates full match sequences (random draw, elimination, carry-forward)
would produce more accurate predictions of squad-level outcomes.

**The expanded roster (8 units, 4-10 DP) introduces wider budget decisions.** The original
6-unit roster (6-7 DP) limited the trade-off to "which 4 units." With Vesper (4 DP) and
Aldric (10 DP) added, the player now chooses between a 5-unit squad at moderate cost or a
3-4 unit squad with a premium pick. This creates closer alignment with the Dragon Ball Z
Sparking Zero budget model, where the character count itself becomes a strategic variable.

**Enemy team generation is fully random.** A smarter AI that builds counter-squads based on
the player's previous selections would increase difficulty and force more varied squad choices.
This is a future system design decision that sits outside the scope of this document.

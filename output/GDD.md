# Hollow Crown System Design Doc: Deployment Economy

After deliberating, checking ranges, numbers, the outside factor of utility,
and more, I've come up with a pretty simple yet elegant system for the
deployment costs and rebalancing for classes, since this pass must not only
focus on the current roster of characters we have, but also on a much more
bigger and expanded one (50+ characters!).

## Hard Cap Distribution System

This system takes advantage of the simplicity of numerical distribution to
create some leverage room for us designers (and the AI) to tinker around
when creating the base stats of a character for testing, while at the same
time setting up hard caps and limits depending on the different classes
that the game would have, as well as a small extra detail that could (or
could not) be shown to the players.

This system bases itself on a certain amount of distributable points
amongst the stats of the units, which in themselves will help us allocate a
more appropriate value to their deployment based on the distribution.

The ceiling can be determined depending on multiple different factors:

- How granular do we want damage calculations to be?
- How big we want our numbers to get.
- How much we'll escalate the later units obtained through the game.

While there are both positive and negative aspects to having a high cap of
distributable points and a low cap, I will go for this balanced with a
smaller cap due to:

- **Increments in smaller numbers allow for more impactful situations.**
  Think going from killing an enemy in 3 hits to now 2, feels like a
  massive improvement.
- **Calculations are more easy to do**, since with lower numbers and
  targeting different stats, we don't have to worry about calculating a
  myriad of formulas with bigger results.
- **Grimm/Dark fantasy RPGs are better and more tense with more manageable
  numbers**, as the units are expected to lean more into the real and
  gritty instead of the fantastical. You don't see a player summoning a
  meteor, you expect a broadsword to cut through the armor of a person.
  Since numbers are lower, tension/stress builds up more easily as it's
  more easily trackable/personal: losing 2 lives when you have 5
  immediately puts you in a state of panic, while taking 20 damage when
  having 100 doesn't feel as tense.
- **The formula used on combat-rules already benefits from small
  changes**, as it already pushes that a small 1-2 number change can
  create massive changes (especially with SKL and LCK).

It's not all sunshine, as I believe it's important to mention that using
lower numbers sacrifices a bit of granularity for the distribution of
points.

So for this, our system will go with **100 points as the hard distribution
cap.**

## How the Caps Work

For these six units, we'll distribute based on a cap system per stat, with
a max of the aforementioned 100 points being allocated:

- **HP:** up to 40 points can be allocated here.
- **ATK, MAG:** up to 30 points can be allocated between both stats. Useful
  for hybrid characters such as Pyraxis (Battlemages could use both ATK
  and MAG).
- **DEF, RES:** up to 20 points can be allocated here between both stats.
  We want defensive numbers to overall run lower than attack numbers, as
  this is a dark-themed RPG: characters should not be massive health
  sponges, they should strike hard and have low resistances. Every point
  of health lost is a real, tense moment that could mean losing your
  character (just as in the Fire Emblem games).
- **SPD:** up to 20 points can be allocated here. This one, in comparison
  to the other tertiary stats (SKL/LCK), has bigger implications when
  adding/removing numbers due to how the combat formulas are established,
  as a few numbers can make the biggest impact of allowing a character to
  strike twice or completely evade attacks.
- **SKL:** up to 15 points can be allocated here.
- **LCK:** up to 15 points can be allocated here.
- **MOV and RANGE** don't need to enter into this distribution range, as
  these are simple number ranges that are better tweaked personally by the
  designers depending on the intention of the character and their role in
  combat (an Archer, a Lancer, a Mage, a Necromancer, etc. would all have a
  different Range and MOV).

> **NOTE:** category caps intentionally sum above the 100 total; you can't
> max them all, that's what forces build identity.

Based on this, we can begin to give proper points to the characters, taking
into consideration some restrictions that we set, so we don't have
characters that overperform or underperform. It's important to mention
that when creating a character, we have to consider more elements than
simply its raw stats, as we also have to consider the importance of his
utility, be it high mobility, skills/magic, special traits, etc.

For that reason, I believe that setting the cost is something that should
be done by the designers **after** testing the character. More points
invested in a character don't directly correlate to power: we can have a
character with extremely low stats, but that has extremely useful support
abilities, so basing our entire balancing on raw numbers is the wrong
approach.

## Setting the Deployment Cost

After defining the statistics of the party, we move onto how the system
sets the deployment cost, and this is where I'll step out of line slightly
on the task. I believe the deployment cost cannot be estimated based only
on raw numerical data, because both the designer and the AI are missing a
lot of context for the unit: point of entry to the game, surrounding
systems such as skills, items, passives, synergies between party members,
etc.

As such, I prefer to have a base Deployment Cost that can be set with the
help of the AI, but it will need to be fine-tuned by in-game testing by the
team.

So, we'll provide a base number for the deployment cost, which will be
calculated using the existing tool we have to test the raw victory % of
their statistics. Then, from this baseline, we'll add an existing caveat,
what I will refer to as the **Class Cost**, a small helper for the tool
which is set up by the devs to help the base Deployment provided by the AI
be a bit closer to the number we want.

This Class Cost (or Class Addition) is used to upheave the data of
abilities, passives, items, equipment, etc. that are expected to have from
a class fantasy, helping that class bump up more in their win percentage
overall.

A Cleric is more than pure stats, as their utility is something that
transforms usability during combat. Yet in comparison, a Knight is
expected to be a pure bruiser, sword and shield, not so many magical
abilities or unique passives (in comparison to a caster, Battlemage, or
Cleric), so it's only a small increase due to this role.

Applied to this roster:

| Class | Class Cost |
|---|---:|
| Cleric | +12% |
| Battlemage | +10% |
| Archer | +10% |
| Myrmidon | +5% |
| Soldier | +5% |
| Knight | +2% |

> **NOTE:** this adjustment affects cost calculation only; the sim's raw
> win% is never altered.

### Base Deployment Cost formula

```
round(win% ÷ 8)
```

A simple monotonic function that uses a base number that doesn't
round-trip to 0 or blow past 10, keeping with what I mentioned before of
having smaller numbers.

It's important to denote a scenario in the future where there could exist
an intentionally weak unit, and due to the formula, it could come out to a
cost of 0. This is wrong, as the AI should always bump this up to 1, else
that unit, no matter how bad it is, will still be an auto-include.

With this, we can scale this system later down the line for when we are
creating more characters, to quickly iterate on them with the help of the
AI, and from there we can jump in to test properly ourselves until we find
a point we agree on.

> **NOTE:** refer to `DESIGN_AI_WORKFLOW.md` for how this system is meant
> to scale for a bigger roster of 50+ units.

Following on that, for the purpose of this test, since we're looking at
what seems to be an early party, we're going to cap the total per-unit cost
up to a max soft-cap of 8 points, while guessing that the early missions of
the game have a max deployment allowance of 20 points.

- This system also lends properly into unit caps: as an example, we can
  have missions where the point cap is 20, but the unit cap is 3, so the
  player has to make more informed decisions when deploying his team.

> **NOTE:** after applying this sim and the system design mentioned, some
> units can appear with a baseline cost of 9. This is not a bug, and is
> intended, as this is a great signal to show designers that this unit is
> overtooled in comparison to the rest of the current band. This can help
> us notice outliers that might need more tweaking, improvements to the
> overall numbers, kit, or similar.

## Player Experience Goal

With lower numbers as an entry point, the player's expectation
(numeric-wise) can be set at a low bar, which is easier for the player to
both understand directly as well as to help us set up future characters
more easily, as they can see a massive increase in their combat
effectiveness with an increase in numbers not so massive, like for example
breaking/dealing 100 or more damage for the first time.

My intention as well is to keep characters scalable into higher levels (if
the game includes level-ups or promotions), as well as to make it so the
starter characters don't become completely obsolete the moment a high-tier
unit enters the roster.

# GDD.md — Hollow Crown: Counter/Triangle System
**Designer:** Gonzalo Barrera  
**System:** Archetype Classification and Counter/Triangle Balance Framework  
**Date:** June 2026  
**Status:** Living document — v1.0

---

## Design Intent

Every unit in Hollow Crown should appeal to a distinct type of player — and every player should be able to win with their preferred archetype.

This is not just a balance goal. It is a player experience goal rooted in intrinsic motivation:

- Some players want to be the **fast assassin**: light, lethal, and risky. They are attracted to speed and precision. They accept fragility as the price of power.
- Some players want to be the **resilient tank**: slow, patient, and dominant over time. They enjoy endurance and the satisfaction of outlasting their opponent.
- Some players want to be the **mystic glass cannon**: drawn to magic, to the exotic, to overwhelming power — but aware that this power comes at the cost of physical vulnerability.

A well-designed counter system honors these motivations. It ensures that no archetype is objectively superior, that every player can express their preferred style, and that tactical decisions — not just stat optimization — determine victory.

The counter/triangle system achieves this by creating **structured asymmetry**: each archetype has natural advantages over one and natural disadvantages against another. The player's job is to read the encounter and choose the right archetype for the right moment — or to build a squad that covers multiple angles.

---

## The Three Archetypes

Units are classified into three primary archetypes based on their stat profile:

### Martial
**Identity:** Physical fighters built for endurance. High HP and DEF allow them to absorb punishment. Moderate ATK. Low SPD and low RES.  
**Player appeal:** Players who enjoy patience, resilience, and the satisfaction of winning a war of attrition.  
**Representative units:** Ser Halden (Knight), Brennan (Soldier)  
**Strength:** Outlasts Assassins through superior HP and DEF — the Assassin's fast strikes do reduced damage against heavy armor.  
**Weakness:** Vulnerable to magic. Low RES means Mage attacks penetrate their armor and deal full damage.

### Assassin
**Identity:** Fast physical fighters built for burst damage. High SPD enables follow-up attacks. High SKL improves accuracy and critical hits. Low HP and DEF.  
**Player appeal:** Players who enjoy precision, speed, and high-risk high-reward gameplay.  
**Representative units:** Rookwood (Myrmidon), Sable (Archer)  
**Strength:** Reaches Mages before they can deal sustained damage. SPD advantage generates follow-up attacks that overwhelm fragile magic users.  
**Weakness:** Sustained physical combat against Martial units is unfavorable. High-DEF tanks absorb the Assassin's burst and counter-damage efficiently.

### Mage
**Identity:** Magic-based attackers. High MAG bypasses physical DEF entirely, targeting the lower RES stat of most physical units. Low HP and DEF.  
**Player appeal:** Players drawn to magic, to unconventional power, to dealing massive damage from a distance — while accepting physical fragility as the trade-off.  
**Representative units:** Wisp (Cleric), Pyraxis (Battlemage)  
**Strength:** Devastates Martial units. Physical armor (DEF) provides no protection against magic — Mages exploit the low RES that most heavily armored units carry.  
**Weakness:** Fragile against Assassins who close the distance before the Mage can deal sustained damage.

---

## The Triangle

```
        MARTIAL
       /        \
   loses to    beats
     /              \
  MAGE  ---beats--- ASSASSIN
         loses to
```

| Attacker | Defender | Advantage |
|----------|----------|-----------|
| Martial | Assassin | ✅ Favorable |
| Assassin | Mage | ✅ Favorable |
| Mage | Martial | ✅ Favorable |
| Martial | Mage | ❌ Unfavorable |
| Mage | Assassin | ❌ Unfavorable |
| Assassin | Martial | ❌ Unfavorable |

---

## Hybrid Archetypes — Where the Triangle Gets Interesting

Pure archetypes create predictable outcomes. Hybrid archetypes create situational matchups — and this is where strategic depth emerges.

The current roster includes two hybrid units that designers and players should understand:

### Wisp (Cleric) — Mage/Martial Hybrid
Wisp has the magic offense of a Mage (MAG 12) but the physical resilience of a light Martial unit (DEF 6, HP 24). Her SPD 12 is higher than most Martial units, giving her moderate evasion.

**Effect on the triangle:** Wisp does not behave like a fragile glass cannon. She survives physical hits better than Pyraxis and deals consistent magic damage. In the matchup matrix, Wisp defeats Rookwood (Assassin) 75% of the time — which breaks the pure triangle expectation. Her hybrid profile makes her situationally strong against Assassins who expect an easy target.

**Designer note:** This is intentional. Wisp's role as a Cleric implies battlefield experience and physical conditioning. Her hybrid profile rewards players who understand that not all Mages are fragile — and punishes Assassin players who rush her without preparation.

### Pyraxis (Battlemage) — Mage/Assassin Hybrid
Pyraxis has the highest MAG in the roster (18) combined with elevated SPD (11) — unusual for a magic user. His SPD allows follow-up attacks against slow Martial units, and his magic damage bypasses their high DEF.

**Effect on the triangle:** Pyraxis behaves like an Assassin against Martial units (fast, high damage) and like a Mage against everyone else. He is the natural counter to Wisp — his high MAG outpaces her moderate magic resistance (RES 8) and his SPD negates her evasion advantage. In the matchup matrix, Pyraxis defeats Wisp 75% of the time.

**Designer note:** Pyraxis is a high-skill unit. His HP 20 and DEF 4 mean he dies instantly if a physical Assassin reaches him. Players who use Pyraxis effectively must protect him — placing him behind a Martial front line and using him to dismantle enemy Mages and armored units from safety.

---

## Archetype Classification Tool

### Purpose
As the roster grows beyond 6 units, manually tracking archetype balance becomes error-prone. This tool provides a systematic method for classifying new units and informing their creation.

### Classification formula

Each unit receives three archetype scores based on their stat profile:

**Martial Score:**
```
martial_score = (hp * 0.3) + (def * 0.4) + (res * 0.1) + (atk * 0.2)
```

**Assassin Score:**
```
assassin_score = (spd * 0.4) + (skl * 0.3) + (atk * 0.2) + (lck * 0.1)
```

**Mage Score:**
```
mage_score = (mag * 0.5) + (res * 0.2) + (spd * 0.2) + (skl * 0.1)
```

The primary archetype is the highest score. If the second-highest score is within 15% of the highest, the unit is classified as a **hybrid** of both archetypes.

### Application to current roster

| Unit | Primary | Secondary | Classification |
|------|---------|-----------|----------------|
| Ser Halden | Martial | — | Pure Martial |
| Brennan | Martial | Assassin | Martial/Assassin Hybrid |
| Rookwood | Assassin | — | Pure Assassin |
| Sable | Assassin | Martial | Assassin/Martial Hybrid |
| Wisp | Mage | Martial | Mage/Martial Hybrid |
| Pyraxis | Mage | Assassin | Mage/Assassin Hybrid |

### Informing new unit creation

When creating a new unit, the designer defines the intended archetype first, then uses the classification tool to verify that the stat profile matches the intent. The tool provides:

1. **Archetype scores** — does the unit classify as intended?
2. **Stat benchmarks** — average stats per archetype from the existing roster, as a starting reference
3. **Balance projection** — estimated WIN% based on the cost-ratio model and the unit's stat efficiency score
4. **Counter check** — does the new unit have a natural counter in the existing roster? If not, a counter unit should be designed in parallel.

### Stat benchmarks by archetype (current roster)

| Stat | Martial avg | Assassin avg | Mage avg |
|------|------------|--------------|----------|
| HP | 31 | 24 | 22 |
| ATK | 14 | 13 | 4 |
| MAG | 0 | 0 | 15 |
| DEF | 10 | 7 | 5 |
| RES | 5 | 5 | 8 |
| SPD | 8 | 14 | 12 |
| SKL | 10 | 14 | 9 |
| LCK | 7 | 8 | 6 |
| Cost | 6.5 | 6 | 6 |

These benchmarks are the starting point for new unit design — not rigid constraints. Deviations from benchmarks should be intentional and documented, with a clear rationale grounded in the unit's lore and intended player experience.

---

## Player Experience Goals

### Every archetype should feel satisfying to play
A Martial player who wins should feel like their patience paid off. An Assassin player who wins should feel fast and precise. A Mage player who wins should feel powerful and dangerous. The stats serve the fantasy — not the other way around.

### No archetype should feel mandatory
The triangle ensures that every archetype has a context where it struggles. No player should be able to win every encounter by picking the same unit. Squad composition and encounter reading should matter.

### Hybrid units reward knowledge
Pure archetypes are accessible to new players — their behavior is predictable. Hybrid units like Wisp and Pyraxis reward players who understand the system deeply. They create a skill ceiling without raising the skill floor.

### The triangle should inform but not dictate
A Martial player who understands that their tank is vulnerable to magic should be able to adapt — by pairing their Martial unit with a Mage ally, or by choosing a hybrid Martial unit with better RES. The counter system is a framework for strategic thinking, not a hard restriction.

---

## Known Limitations and Future Iterations

### The duel model cannot validate the triangle fully
The 1v1 duel simulator confirms raw stat matchups but cannot capture positioning, healing, or squad synergy. A Pyraxis protected by Halden is far stronger than Pyraxis in a duel. Future validation should use squad-level simulations against the reference encounters.

### The classification formula is a starting point
The archetype scores use weights that reflect the current roster's design intent. As new units are added, the weights may need adjustment. The formula should be treated as a living tool, not a fixed specification.

### Situational matchups break the triangle — and that is a feature
The data shows that Wisp beats Rookwood despite the triangle predicting otherwise. This is not a bug — it is the system working as intended at a deeper level. Designers should document these exceptions and present them to players as discoveries, not inconsistencies.

### New archetypes require new triangle edges
If a future unit introduces a fourth archetype (Support, Summoner, Berserker, etc.), the triangle must be extended with explicit counter relationships for the new archetype against all existing ones. Never add an archetype without defining its place in the counter system.

---

## Fine-Tuning Within Archetypes: SKL and LCK as Intra-Archetype Differentiators

Once a unit's primary archetype is established through its major stats (ATK/DEF/HP for Martial, SPD/SKL/ATK for Assassin, MAG/SPD for Mage), SKL and LCK serve as the fine-tuning layer — creating meaningful differences between units of the same archetype without changing their fundamental identity.

### The mechanical basis

Analysis of the combat formulas revealed non-obvious thresholds in how SKL and LCK interact with integer division:

**SKL (Skill):**
- Affects hit% via `skl*2` — any increase improves accuracy linearly
- Affects crit% via `skl//2` — **only even SKL values** produce an incremental crit improvement. An odd SKL value improves hit% but contributes no additional crit chance beyond the previous even value.

**LCK (Luck):**
- Affects offensive crit via `+lck` — any increase improves crit chance linearly
- Affects defensive crit resistance via `-target.lck//2` — **only even LCK values** add an incremental point of crit resistance. Odd LCK gives full offensive benefit but no additional defensive protection beyond the previous even value.
- Also affects evasion via `-target.lck` in the hit formula — any increase helps linearly

### Design principle: SKL and LCK parity as a design tool

| SKL value | Hit% benefit | Crit% benefit |
|-----------|-------------|---------------|
| Even | ✅ Yes | ✅ Yes |
| Odd | ✅ Yes | ❌ No additional |

| LCK value | Offensive crit | Defensive crit resistance |
|-----------|---------------|--------------------------|
| Even | ✅ Yes | ✅ Yes |
| Odd | ✅ Yes | ❌ No additional |

**Implication for designers:** Setting SKL or LCK to an even vs odd value is not a neutral choice. It is a deliberate decision about whether to activate the crit threshold or not. This allows fine differentiation between units of the same archetype without touching their primary stats.

### Application to the current roster

| Unit | SKL | LCK | Intra-archetype intent |
|------|-----|-----|------------------------|
| Ser Halden | 8 (even) | 5 (odd) | Moderate accuracy and crit; slightly more offensive LCK than defensive |
| Brennan | 12 (even) | 9 (odd) | High accuracy and crit (reliable Soldier); aggressive LCK profile |
| Rookwood | 15 (odd) | 9 (odd) | Maximum hit% focus; crit already high from SKL 14 threshold; aggressive LCK |
| Sable | 13 (odd) | 7 (odd) | Precision over crit — her identity is accuracy, not gambling on criticals |
| Wisp | 8 (even) | 8 (even) | Balanced profile — moderate crit and moderate defensive crit resistance |
| Pyraxis | 9 (odd) | 4 (even) | Accuracy focus; strong defensive crit resistance — he needs to survive long enough to use his MAG |

### How to use this when creating new units

1. **Define the archetype first** using the primary stats (ATK, MAG, SPD, HP, DEF).
2. **Define the intra-archetype role** — is this unit the aggressive variant or the defensive variant within its archetype?
3. **Set SKL parity** accordingly: even SKL for units that should land criticals consistently; odd SKL for units where accuracy matters more than crits.
4. **Set LCK parity** accordingly: even LCK for units that need to resist critical hits (tankier profiles); odd LCK for units that prioritize landing crits over surviving them.

This system allows a roster to have multiple units of the same archetype that feel meaningfully different to play — without requiring large differences in primary stats that would break the archetype classification or the balance framework.

### Example: two Assassins, different profiles

- **Rookwood** — the pure duelist. SKL 15 (odd, maximum hit%), LCK 9 (odd, offensive crit). He is built to hit consistently and finish fights quickly. His crit resistance is lower — he expects to win before taking significant damage.
- **Sable** — the patient archer. SKL 13 (odd, precision focus), LCK 7 (odd, moderate aggression). She is slightly less aggressive than Rookwood but benefits from range — she chips damage from safety before committing to the engagement.

Same archetype. Different tactical identities. Both valid choices depending on the encounter.

---

## Current System Limitations

The counter/triangle system as designed operates on the 1v1 duel model provided by the reference simulator. Several dimensions of real tactical combat are not yet captured:

### Terrain and mobility
The simulator ignores MOV and terrain entirely. In a real tactical RPG, terrain changes the triangle dynamics significantly:

- A Martial unit in a chokepoint negates the Assassin's mobility advantage — the Assassin cannot flank or disengage.
- A Mage on high ground gains range and may be able to attack Assassins without being reached.
- Forest terrain reduces movement and accuracy, potentially neutralizing the Assassin's SPD advantage.

Future iterations of this system should define terrain modifiers per archetype — bonuses and penalties that reinforce the triangle dynamics rather than allowing terrain to accidentally invert them.

### Squad synergy
The triangle is validated through 1v1 duels. In real squad combat, synergies between units change the effective archetype of the squad as a whole:

- A Pyraxis (Mage/Assassin) protected by Halden (Martial) behaves like a pure Mage with no physical weakness — the tank absorbs the Assassin threat.
- Two Assassins attacking a single Martial unit simultaneously bypass the tank's endurance advantage through combined burst damage.
- A Wisp (Mage/Martial hybrid) healing a Martial ally fundamentally changes the Martial vs Assassin matchup by restoring the HP that the Assassin depends on depleting.

The classification tool and archetype benchmarks should eventually be extended to evaluate **squad-level archetype profiles**, not just individual units.

### Healing and support
Wisp's value as a Cleric is primarily measured through sustained squad support — healing allies between and during fights. The duel model cannot capture this. A Cleric that heals 8 HP per turn to an ally may contribute more to a squad's survival than a unit with 8 more ATK, but this contribution is invisible to the current simulator.

Future balance passes that include Clerics or support units should supplement the duel simulator with a squad-level simulation that tracks total HP lost across an encounter, not just duel win rates.

### The triangle assumes binary archetypes
The current classification formula assigns units to archetypes based on stat profiles. In practice, a sufficiently hybrid unit may not fit cleanly into any triangle position — and may break the counter relationships in ways the formula cannot predict. The matchup matrix remains the authoritative source of truth for specific matchups; the triangle is a design framework, not a guarantee.

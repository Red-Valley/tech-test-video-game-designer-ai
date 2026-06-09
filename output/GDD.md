# Hollow Crown — GDD: The Counter-Triangle (Armor › Skirmisher › Mage)

**System:** stat-based counter/triangle layer over the six classes
**Status:** living document — balanced roster in `output/units.balanced.csv`
**Scope:** the *same* combat system in `data/combat-rules.md` — no new mechanics, no rule changes.

---

## 1. Design intent

Every unit should be **situationally strong** — the best answer to *some* threat and the wrong
answer to another — so that drafting a squad under the 20-point budget is a reading-the-enemy
puzzle, not a "field the best unit" reflex. The roster expresses a soft rock-paper-scissors cycle
built **only** from levers the combat rules actually resolve:

- physical attacks hit `def`; magic attacks hit `res` (two separate defensive tracks);
- a `spd` lead of **≥5** grants a follow-up strike (doubling);
- `skl`/`lck` drive accuracy and crit.

No weapon-triangle UI, no tags — the counters *emerge* from stat profiles, so they are provable in
the reference simulator.

---

## 2. The three poles

| Pole | Units | Identity | Beats | Loses to |
|---|---|---|---|---|
| **Armor** | Ser Halden (flagship), Brennan (budget) | high `def`/`hp`, low `res` | Skirmisher | Mage |
| **Skirmisher** | Rookwood (premium), Sable (ranged) | high `spd`/`skl`, low `def` | Mage | Armor |
| **Mage** | Pyraxis (burst), Wisp (cleric) | high `mag`, fragile | Armor | Skirmisher |

**Why the cycle works mechanically:**

- **Armor › Skirmisher** — the skirmisher is physical, so high `def` walls its chip damage
  (`max(1, atk−def)`) even when it doubles; the armor's own `atk` punches the skirmisher's low `def`.
- **Skirmisher › Mage** — the skirmisher is fast (evasion makes the mage miss) and high-`skl`
  (lands hits + crits) against a glass `def`/`hp` mage, killing it before its burst lands.
- **Mage › Armor** — magic hits `res`, which armor dumps to stay cheap on the physical track, so
  `mag` bypasses the `def` wall entirely.

**Measured pole cycle** (avg win% of pole-vs-pole, 3000 trials/pair, seed 42):

```
   Armor ──70%──▶ Skirmisher ──69%──▶ Mage ──56%──▶ Armor
```

All three legs clear 55% in the favoured direction (and fall below 45% against the predator) — the
triangle is real, not asserted. Counters are tuned **soft** (≈56–70%, not 90/10) so squad
composition and positioning can still overturn them.

---

## 3. Intra-pole differentiation (a flagship + a specialist per pole)

Each pole has a **premium generalist** and a **cheaper specialist**, so the choice isn't just
"which pole" but "which version":

- **Armor — Halden (cost 8) vs Brennan (cost 5).** Halden is the flagship wall (high `atk`/`hp`).
  Brennan is the scrappy budget frontline; his `spd 9` keeps him *out of the mage's doubling
  window*, so he is the **mage-resilient** armor — the answer when the enemy leans magic.
- **Skirmisher — Rookwood (cost 8) vs Sable (cost 5).** Rookwood is the elite melee doubler.
  Sable is the **ranged** skirmisher (`range 2`): weaker in a pure duel, far stronger once distance
  and positioning let her strike first (see §5).
- **Mage — Pyraxis (cost 6) vs Wisp (cost 6).** Pyraxis is the glass burst cannon (`mag 18`).
  Wisp is the tanky cleric (`res 9`, `mag 13`) — survives a skirmisher longer and is the reliable
  armor-breaker.

### The flagship reads as the flagship

Class fantasy should match the power curve. Players associate the **Knight (Ser Halden) as the
roster's flagship** — the heavy, dependable centrepiece — and the **Myrmidon (Rookwood) as the
elite *second***. An early balance pass actually seated Rookwood as the top duelist (his `spd` was
far higher than any other melee unit), which felt "off" even though it was mathematically fine. So
Rookwood's `spd` was trimmed (15→13; +2 `hp` to fine-tune) until his duel win% sits at **54%, just
below Halden's 60%** — the Knight is unambiguously #1, the Myrmidon the able #2. He remains the
fastest unit and the roster's doubler; he simply no longer out-ranks the flagship.

`skl`/`lck` **parity** is used as a fine-tuning lever: because crit uses floor division
(`skl//2`, `target.lck//2`), only *even* values add a crit step. Units meant to land/resist crits
get even values; accuracy-first units get odd ones.

---

## 4. Key numbers (balanced roster)

Duel win% from `sim/simulate.py` (3000 trials/pair, seed 42). This is the **melee-only** lens — it
deliberately ignores `range`/`mov` (see §5).

| Unit | Pole | Cost | Duel WIN% | WIN%/COST |
|---|---|---:|---:|---:|
| Ser Halden (Knight) | Armor | 8 | **60.1%** | 7.52 |
| Rookwood (Myrmidon) | Skirmisher | 8 | 54.0% | 6.75 |
| Brennan (Soldier) | Armor | 5 | 50.8% | 10.16 |
| Wisp (Cleric) | Mage | 6 | 47.2% | 7.86 |
| Sable (Archer) | Skirmisher | 5 | 45.3% | 9.07 |
| Pyraxis (Battlemage) | Mage | 6 | 42.6% | 7.10 |

- **Flagship duelists (Halden, Rookwood)** sit *deliberately above* the pack in raw win% — and are
  **priced up** so their WIN%/COST is the *lowest* on the roster (7.52 / 6.75). The budget, not a
  nerf, keeps them from being auto-includes. Both cost 8: fielding both leaves only 4 points, so
  you give up a third body — a real trade-off.
- **Ranged units (Sable, Wisp, Pyraxis)** sit at/below 50% in the duel sim **by design** — the sim
  cannot see their reach (§5). They are **priced for the reach**, not discounted for the low number.
- Win-rate spread (17.5 pts) is wider than a flatten-to-50% roster, **by design**. The fairness
  metric is **WIN%/COST flatness** (stdev 1.18, down from 3.53 at baseline), not raw win-rate spread.

---

## 5. The dimension the duel sim can't see — reach (space + time)

The reference simulator is a **melee-only, stats-only lens**: it never loads `range` or `mov`, and
every fight starts at melee. In a real tactical battle, a `range 2` unit acts across **space** and
gets its hits in **before** a melee-only unit can close the gap in **time**. Pricing the ranged
units on their duel win% alone would sell the strongest real-game tools at a discount.

We *measured* this via an "attack-opportunity" sweep (`sim/analyze.py`) that grants `range ≥ 2`
units 0/1/2 free opening strikes before melee, **symmetrically** to friend and foe:

```
UNIT        range   melee(0)   1-poke   2-poke    swing
Pyraxis        2       42.6%    55.4%    65.4%    +22.8
Wisp           2       47.2%    55.3%    61.8%    +14.6
Sable          2       45.3%    51.1%    57.4%    +12.1
Brennan        1       50.8%    41.3%    32.8%    −18.0   (pure melee: loses value)
```

The melee sim ranks **Brennan (50.8%) above Pyraxis (42.6%)**; factor in one round of reach and it
**flips** — Pyraxis 55.4% over Brennan 41.3%. A ranged unit's fair value lies **between** its melee
and full-reach win rates; that bracket is what sets its cost. (Documented in `BALANCE_REPORT.md` as
the single "AI was wrong"-class blind spot of a stats-only view.)

---

## 6. Player-experience goal

Before deploying, the player reads the enemy row — armored, casting, fast — and **names the job**
each slot must fill: break the armor with magic, double the caster with speed, anchor the line, or
poke from range. Winning feels like correct tool-selection under a tight budget; losing teaches the
counter (*physical into the Throne Guard wall grinds; a mage with no front line gets rushed*). No
unit is mandatory; every "weak" unit is the right answer to *something*.

---

## 7. Scope boundary / limitations

The duel and squad sims do **not** model `mov`, terrain, healing-as-support, or true
focus-fire/positioning. Sable and Wisp are stronger in real encounters than their duel win% shows;
Wisp's cleric healing is entirely off-model. Validate squad templates in playtest, not duel win%
alone. Full detail and validation plan in `BALANCE_REPORT.md`.

---

*Living doc — re-verify the pole cycle and squad templates after any change to
`output/units.balanced.csv` or `data/combat-rules.md`.*

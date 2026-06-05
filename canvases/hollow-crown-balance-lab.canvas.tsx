import {
  BarChart,
  Button,
  Callout,
  Card,
  CardBody,
  CardHeader,
  Grid,
  H1,
  H2,
  H3,
  Pill,
  Row,
  Select,
  Stack,
  Stat,
  Table,
  Text,
  TextInput,
  colorPalette,
  useCanvasState,
  useHostTheme,
} from "cursor/canvas";

type Unit = {
  id: string;
  name: string;
  cls: string;
  attack_type: "physical" | "magic";
  hp: number;
  atk: number;
  mag: number;
  def: number;
  res: number;
  spd: number;
  skl: number;
  lck: number;
  mov: number;
  range: number;
  cost: number;
};

type UnitResult = {
  id: string;
  name: string;
  cls: string;
  cost: number;
  winRate: number;
  efficiency: number;
  diagnosis: string;
};

type SimSnapshot = {
  avgRounds: number;
  byUnit: UnitResult[];
  pairwise: number[][];
  ranAt: string;
};

type UnitImpact = {
  hit: number;
  crit: number;
  expectedTurnDamage: number;
  expectedIncomingDamage: number;
  survivalTurns: number;
  doublesOut: number;
  doubledBy: number;
  eHpPhysical: number;
  eHpMagic: number;
};

type RadarSeries = {
  name: string;
  tone: "info" | "success" | "warning" | "danger" | "neutral";
  values: number[];
};

type AxisTone = "info" | "success" | "warning" | "danger" | "neutral";

type AxisMeta = {
  key: string;
  label: string;
  description: string;
  driver: string;
  tone: AxisTone;
};

type DriverBreakdown = {
  categories: string[];
  values: number[];
};

type DesignDimension = {
  key: "offense" | "durability" | "consistency" | "tempo" | "economy";
  label: string;
  definition: string;
};

type StatExplain = {
  key: string;
  label: string;
  meaning: string;
  ruleHook: string;
  designUse: string;
  profile: {
    offense: number;
    durability: number;
    consistency: number;
    tempo: number;
    economy: number;
  };
};

const DESIGN_DIMENSIONS: DesignDimension[] = [
  { key: "offense", label: "Offense", definition: "How strongly a stat increases damage output and kill pressure." },
  { key: "durability", label: "Durability", definition: "How strongly a stat improves survival under enemy pressure." },
  { key: "consistency", label: "Consistency", definition: "How strongly a stat reduces variance and improves reliability." },
  { key: "tempo", label: "Tempo", definition: "How strongly a stat affects action advantage and turn-to-turn swing." },
  { key: "economy", label: "Economy", definition: "How strongly a stat impacts deployment efficiency per cost." },
];

const BASE_UNITS: Unit[] = [
  { id: "halden", name: "Ser Halden", cls: "Knight", attack_type: "physical", hp: 32, atk: 16, mag: 0, def: 12, res: 4, spd: 6, skl: 8, lck: 5, mov: 4, range: 1, cost: 6 },
  { id: "rookwood", name: "Rookwood", cls: "Myrmidon", attack_type: "physical", hp: 24, atk: 12, mag: 0, def: 6, res: 5, spd: 16, skl: 15, lck: 9, mov: 6, range: 1, cost: 7 },
  { id: "brennan", name: "Brennan", cls: "Soldier", attack_type: "physical", hp: 28, atk: 13, mag: 0, def: 9, res: 5, spd: 9, skl: 9, lck: 6, mov: 5, range: 1, cost: 5 },
  { id: "sable", name: "Sable", cls: "Archer", attack_type: "physical", hp: 24, atk: 13, mag: 0, def: 7, res: 6, spd: 11, skl: 11, lck: 7, mov: 5, range: 2, cost: 5 },
  { id: "wisp", name: "Wisp", cls: "Cleric", attack_type: "magic", hp: 24, atk: 7, mag: 12, def: 5, res: 9, spd: 12, skl: 8, lck: 8, mov: 5, range: 2, cost: 4 },
  { id: "pyraxis", name: "Pyraxis", cls: "Battlemage", attack_type: "magic", hp: 20, atk: 0, mag: 18, def: 4, res: 8, spd: 5, skl: 9, lck: 4, mov: 5, range: 2, cost: 9 },
];

const ITERATION_1_UNITS: Unit[] = [
  { id: "halden", name: "Ser Halden", cls: "Knight", attack_type: "physical", hp: 32, atk: 16, mag: 0, def: 12, res: 4, spd: 6, skl: 8, lck: 5, mov: 4, range: 1, cost: 8 },
  { id: "rookwood", name: "Rookwood", cls: "Myrmidon", attack_type: "physical", hp: 24, atk: 12, mag: 0, def: 6, res: 5, spd: 16, skl: 15, lck: 9, mov: 6, range: 1, cost: 8 },
  { id: "brennan", name: "Brennan", cls: "Soldier", attack_type: "physical", hp: 28, atk: 13, mag: 0, def: 9, res: 5, spd: 9, skl: 9, lck: 6, mov: 5, range: 1, cost: 5 },
  { id: "sable", name: "Sable", cls: "Archer", attack_type: "physical", hp: 24, atk: 13, mag: 0, def: 7, res: 6, spd: 11, skl: 11, lck: 7, mov: 5, range: 2, cost: 4 },
  { id: "wisp", name: "Wisp", cls: "Cleric", attack_type: "magic", hp: 24, atk: 7, mag: 12, def: 5, res: 9, spd: 12, skl: 8, lck: 8, mov: 5, range: 2, cost: 5 },
  { id: "pyraxis", name: "Pyraxis", cls: "Battlemage", attack_type: "magic", hp: 22, atk: 0, mag: 18, def: 4, res: 8, spd: 7, skl: 9, lck: 4, mov: 5, range: 2, cost: 7 },
];

const ITERATION_2_UNITS: Unit[] = [
  { id: "halden", name: "Ser Halden", cls: "Knight", attack_type: "physical", hp: 32, atk: 16, mag: 0, def: 12, res: 4, spd: 6, skl: 8, lck: 5, mov: 4, range: 1, cost: 9 },
  { id: "rookwood", name: "Rookwood", cls: "Myrmidon", attack_type: "physical", hp: 24, atk: 12, mag: 0, def: 6, res: 5, spd: 16, skl: 15, lck: 9, mov: 6, range: 1, cost: 8 },
  { id: "brennan", name: "Brennan", cls: "Soldier", attack_type: "physical", hp: 28, atk: 13, mag: 0, def: 9, res: 5, spd: 9, skl: 9, lck: 6, mov: 5, range: 1, cost: 5 },
  { id: "sable", name: "Sable", cls: "Archer", attack_type: "physical", hp: 24, atk: 13, mag: 0, def: 7, res: 6, spd: 11, skl: 11, lck: 7, mov: 5, range: 2, cost: 4 },
  { id: "wisp", name: "Wisp", cls: "Cleric", attack_type: "magic", hp: 24, atk: 7, mag: 12, def: 5, res: 9, spd: 12, skl: 8, lck: 8, mov: 5, range: 2, cost: 5 },
  { id: "pyraxis", name: "Pyraxis", cls: "Battlemage", attack_type: "magic", hp: 24, atk: 0, mag: 18, def: 5, res: 8, spd: 7, skl: 9, lck: 4, mov: 5, range: 2, cost: 6 },
];

const BALANCED_UNITS: Unit[] = [
  { id: "halden", name: "Ser Halden", cls: "Knight", attack_type: "physical", hp: 30, atk: 14, mag: 0, def: 12, res: 4, spd: 6, skl: 8, lck: 5, mov: 4, range: 1, cost: 9 },
  { id: "rookwood", name: "Rookwood", cls: "Myrmidon", attack_type: "physical", hp: 24, atk: 11, mag: 0, def: 6, res: 5, spd: 16, skl: 15, lck: 9, mov: 6, range: 1, cost: 7 },
  { id: "brennan", name: "Brennan", cls: "Soldier", attack_type: "physical", hp: 28, atk: 13, mag: 0, def: 9, res: 5, spd: 9, skl: 9, lck: 6, mov: 5, range: 1, cost: 5 },
  { id: "sable", name: "Sable", cls: "Archer", attack_type: "physical", hp: 24, atk: 14, mag: 0, def: 7, res: 6, spd: 11, skl: 11, lck: 7, mov: 5, range: 2, cost: 4 },
  { id: "wisp", name: "Wisp", cls: "Cleric", attack_type: "magic", hp: 24, atk: 7, mag: 12, def: 5, res: 9, spd: 12, skl: 8, lck: 8, mov: 5, range: 2, cost: 6 },
  { id: "pyraxis", name: "Pyraxis", cls: "Battlemage", attack_type: "magic", hp: 24, atk: 0, mag: 18, def: 6, res: 8, spd: 7, skl: 9, lck: 4, mov: 5, range: 2, cost: 6 },
];
const HEATMAP_STATS: Array<keyof Unit> = ["hp", "atk", "mag", "def", "res", "spd", "skl", "lck", "cost"];
const ITERATION_PRESET_OPTIONS = [
  { value: "baseline", label: "Baseline (original)" },
  { value: "iter1", label: "Iteration 1" },
  { value: "iter2", label: "Iteration 2" },
  { value: "balanced", label: "Final balanced" },
];

function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

function power(u: Unit): number {
  return u.attack_type === "magic" ? u.mag : u.atk;
}

function defenseVs(attacker: Unit, target: Unit): number {
  return attacker.attack_type === "magic" ? target.res : target.def;
}

function hitChance(attacker: Unit, target: Unit): number {
  return clamp(75 + attacker.skl * 2 - (target.spd * 2 + target.lck), 30, 100);
}

function critChance(attacker: Unit, target: Unit): number {
  return clamp(Math.floor(attacker.skl / 2) + attacker.lck - Math.floor(target.lck / 2), 0, 50);
}

function doubles(attacker: Unit, target: Unit): boolean {
  return attacker.spd - target.spd >= 5;
}

function expectedStrikeDamage(attacker: Unit, target: Unit): number {
  const hit = hitChance(attacker, target) / 100;
  const crit = critChance(attacker, target) / 100;
  const dmg = Math.max(1, power(attacker) - defenseVs(attacker, target));
  return hit * dmg * (1 + 2 * crit);
}

function expectedTurnDamage(attacker: Unit, target: Unit): number {
  return expectedStrikeDamage(attacker, target) * (doubles(attacker, target) ? 2 : 1);
}

function strike(attacker: Unit, target: Unit, targetHp: number, rng: () => number): number {
  if (rng() * 100 > hitChance(attacker, target)) return targetHp;
  let dmg = Math.max(1, power(attacker) - defenseVs(attacker, target));
  if (rng() * 100 <= critChance(attacker, target)) dmg *= 3;
  return targetHp - dmg;
}

function attackTurn(attacker: Unit, target: Unit, targetHp: number, rng: () => number): number {
  const n = doubles(attacker, target) ? 2 : 1;
  let hp = targetHp;
  for (let i = 0; i < n && hp > 0; i += 1) hp = strike(attacker, target, hp, rng);
  return hp;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function duel(a: Unit, b: Unit, rng: () => number): { winner: string; rounds: number } {
  let hpA = a.hp;
  let hpB = b.hp;
  for (let r = 1; r <= 100; r += 1) {
    hpB = attackTurn(a, b, hpB, rng);
    if (hpB <= 0) return { winner: a.id, rounds: r };
    hpA = attackTurn(b, a, hpA, rng);
    if (hpA <= 0) return { winner: b.id, rounds: r };
  }
  const aFrac = hpA / Math.max(1, a.hp);
  const bFrac = hpB / Math.max(1, b.hp);
  return { winner: aFrac >= bFrac ? a.id : b.id, rounds: 100 };
}

function simulateRoster(units: Unit[], trials: number, seed: number): SimSnapshot {
  const wins: Record<string, number> = {};
  const fights: Record<string, number> = {};
  const pairwise: number[][] = Array.from({ length: units.length }, () => Array(units.length).fill(50));
  units.forEach((u) => {
    wins[u.id] = 0;
    fights[u.id] = 0;
  });

  const rng = mulberry32(seed);
  let roundsTotal = 0;
  let roundsN = 0;

  for (let i = 0; i < units.length; i += 1) {
    for (let j = i + 1; j < units.length; j += 1) {
      const a = units[i];
      const b = units[j];
      let aWinsPair = 0;
      for (let t = 0; t < trials; t += 1) {
        const first = t % 2 === 0 ? a : b;
        const second = t % 2 === 0 ? b : a;
        const result = duel(first, second, rng);
        wins[result.winner] += 1;
        fights[a.id] += 1;
        fights[b.id] += 1;
        if (result.winner === a.id) aWinsPair += 1;
        roundsTotal += result.rounds;
        roundsN += 1;
      }
      const aWr = (aWinsPair * 100) / trials;
      pairwise[i][j] = aWr;
      pairwise[j][i] = 100 - aWr;
    }
  }

  const byUnit: UnitResult[] = units.map((u) => {
    const wr = (wins[u.id] * 100) / Math.max(1, fights[u.id]);
    const eff = wr / Math.max(1, u.cost);
    let diagnosis = "Within expected band";
    if (eff > 9.5 && u.cost <= 7) diagnosis = "Auto-include risk";
    if (eff < 6 && u.cost >= 7) diagnosis = "Trap-pick risk";
    if ((u.cls === "Archer" || u.cls === "Cleric") && wr < 40) diagnosis = "Likely duel-underrepresented";
    return { id: u.id, name: u.name, cls: u.cls, cost: u.cost, winRate: wr, efficiency: eff, diagnosis };
  });

  return { avgRounds: roundsTotal / Math.max(1, roundsN), byUnit, pairwise, ranAt: new Date().toISOString() };
}

function toNumber(value: string, fallback: number): number {
  const n = Number(value);
  if (Number.isNaN(n)) return fallback;
  return Math.max(0, Math.round(n));
}

function computeImpact(unit: Unit, roster: Unit[]): UnitImpact {
  const targets = roster.filter((u) => u.id !== unit.id);
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);

  const outTurn = avg(targets.map((t) => expectedTurnDamage(unit, t)));
  const inTurn = avg(targets.map((a) => expectedTurnDamage(a, unit)));
  const hit = avg(targets.map((t) => hitChance(unit, t)));
  const crit = avg(targets.map((t) => critChance(unit, t)));
  const doublesOut = targets.filter((t) => doubles(unit, t)).length;
  const doubledBy = targets.filter((t) => doubles(t, unit)).length;

  const physAttackers = targets.filter((u) => u.attack_type === "physical");
  const magAttackers = targets.filter((u) => u.attack_type === "magic");
  const physIncoming = avg(physAttackers.map((a) => Math.max(1, a.atk - unit.def)));
  const magIncoming = avg(magAttackers.map((a) => Math.max(1, a.mag - unit.res)));

  return {
    hit,
    crit,
    expectedTurnDamage: outTurn,
    expectedIncomingDamage: inTurn,
    survivalTurns: unit.hp / Math.max(0.01, inTurn),
    doublesOut,
    doubledBy,
    eHpPhysical: unit.hp / Math.max(0.01, physIncoming),
    eHpMagic: unit.hp / Math.max(0.01, magIncoming),
  };
}

function axisMetricValue(impact: UnitImpact, axisKey: string): number {
  if (axisKey === "hit") return impact.hit;
  if (axisKey === "crit") return impact.crit;
  if (axisKey === "turn_dmg") return impact.expectedTurnDamage;
  if (axisKey === "survival") return impact.survivalTurns;
  if (axisKey === "phys_ehp") return impact.eHpPhysical;
  return impact.eHpMagic;
}

function computeDriverBreakdown(unit: Unit, roster: Unit[], axisKey: string): DriverBreakdown {
  const targets = roster.filter((u) => u.id !== unit.id);
  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / Math.max(1, arr.length);
  const avgTargetSpd = avg(targets.map((t) => t.spd));
  const avgTargetLck = avg(targets.map((t) => t.lck));
  const avgTargetDef = avg(targets.map((t) => (unit.attack_type === "magic" ? t.res : t.def)));
  const avgEnemyAtk = avg(targets.filter((t) => t.attack_type === "physical").map((t) => t.atk));
  const avgEnemyMag = avg(targets.filter((t) => t.attack_type === "magic").map((t) => t.mag));
  const powerTerm = Math.max(1, power(unit) - avgTargetDef);
  const hitTerm = avg(targets.map((t) => hitChance(unit, t))) / 100;
  const critTerm = avg(targets.map((t) => critChance(unit, t))) / 100;
  const doubleTerm = avg(targets.map((t) => (doubles(unit, t) ? 2 : 1)));

  if (axisKey === "hit") {
    return {
      categories: ["Base Accuracy", "Own SKL", "Enemy SPD pressure", "Enemy LCK pressure"],
      values: [75, unit.skl * 2, avgTargetSpd * 2, avgTargetLck],
    };
  }
  if (axisKey === "crit") {
    return {
      categories: ["Own SKL", "Own LCK", "Enemy anti-crit pressure"],
      values: [Math.floor(unit.skl / 2), unit.lck, avgTargetLck / 2],
    };
  }
  if (axisKey === "turn_dmg") {
    return {
      categories: ["Power vs defense", "Hit reliability", "Crit spike factor", "Doubling tempo"],
      values: [powerTerm, hitTerm * 100, (1 + 2 * critTerm) * 10, doubleTerm * 10],
    };
  }
  if (axisKey === "survival") {
    return {
      categories: ["HP pool", "DEF/RES mitigation", "Incoming pressure"],
      values: [unit.hp, (unit.def + unit.res) / 2, avg(targets.map((t) => expectedTurnDamage(t, unit)))],
    };
  }
  if (axisKey === "phys_ehp") {
    return {
      categories: ["HP", "DEF", "Enemy ATK pressure"],
      values: [unit.hp, unit.def, avgEnemyAtk],
    };
  }
  return {
    categories: ["HP", "RES", "Enemy MAG pressure"],
    values: [unit.hp, unit.res, avgEnemyMag],
  };
}

function computeSensitivity(unit: Unit, roster: Unit[], axisKey: string): DriverBreakdown {
  const statKeys: Array<keyof Unit> = ["hp", "atk", "mag", "def", "res", "spd", "skl", "lck"];
  const baseline = axisMetricValue(computeImpact(unit, roster), axisKey);
  const categories: string[] = [];
  const values: number[] = [];

  statKeys.forEach((k) => {
    const changed = { ...unit, [k]: (unit[k] as number) + 1 };
    const changedRoster = roster.map((u) => (u.id === unit.id ? changed : u));
    const next = axisMetricValue(computeImpact(changed, changedRoster), axisKey);
    categories.push(k.toUpperCase());
    values.push(next - baseline);
  });

  const ranked = categories.map((c, i) => ({ c, v: values[i] })).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  const nonZero = ranked.filter((x) => Math.abs(x.v) > 0.0001);
  const final = (nonZero.length > 0 ? nonZero : ranked).slice(0, 6);
  return { categories: final.map((x) => x.c), values: final.map((x) => x.v) };
}

function getStatExplain(statKey: string): StatExplain {
  const map: Record<string, StatExplain> = {
    hp: {
      key: "hp",
      label: "HP",
      meaning: "How much damage the unit can take before defeat.",
      ruleHook: "Higher HP increases survival and both physical/magic effective HP.",
      designUse: "Use HP to make a role steadier without spiking burst damage.",
      profile: { offense: 10, durability: 95, consistency: 55, tempo: 20, economy: 70 },
    },
    atk: {
      key: "atk",
      label: "ATK",
      meaning: "Raw physical power for physical attackers.",
      ruleHook: "Used in damage: max(1, ATK - target DEF).",
      designUse: "Primary knob for swords/soldiers/archers damage identity.",
      profile: { offense: 90, durability: 5, consistency: 35, tempo: 35, economy: 65 },
    },
    mag: {
      key: "mag",
      label: "MAG",
      meaning: "Raw magical power for magic attackers.",
      ruleHook: "Used in damage: max(1, MAG - target RES).",
      designUse: "Primary knob for mages and anti-armor spell pressure.",
      profile: { offense: 90, durability: 5, consistency: 35, tempo: 35, economy: 65 },
    },
    def: {
      key: "def",
      label: "DEF",
      meaning: "Reduction against incoming physical damage.",
      ruleHook: "Reduces physical damage term in strike resolution.",
      designUse: "Frontline tankiness and anti-physical specialization.",
      profile: { offense: 10, durability: 85, consistency: 60, tempo: 20, economy: 70 },
    },
    res: {
      key: "res",
      label: "RES",
      meaning: "Reduction against incoming magical damage.",
      ruleHook: "Reduces magical damage term in strike resolution.",
      designUse: "Anti-mage survivability and mixed-threat stability.",
      profile: { offense: 10, durability: 85, consistency: 60, tempo: 20, economy: 70 },
    },
    spd: {
      key: "spd",
      label: "SPD",
      meaning: "Speed controls tempo and avoids enemy pressure.",
      ruleHook: "If SPD lead >= 5, unit doubles. Also lowers enemy hit chance.",
      designUse: "Tempo stat: turn damage spikes and safety in one lever.",
      profile: { offense: 75, durability: 50, consistency: 70, tempo: 95, economy: 80 },
    },
    skl: {
      key: "skl",
      label: "SKL",
      meaning: "Skill controls reliability and critical pressure.",
      ruleHook: "Increases hit chance and crit chance.",
      designUse: "Great for reducing variance without overbuffing raw power.",
      profile: { offense: 55, durability: 5, consistency: 95, tempo: 35, economy: 75 },
    },
    lck: {
      key: "lck",
      label: "LCK",
      meaning: "Luck supports crit game and reduces incoming crit pressure.",
      ruleHook: "Contributes to own crit and reduces enemy crit against you.",
      designUse: "Fine-tuning stat for stability and crit identity.",
      profile: { offense: 35, durability: 30, consistency: 85, tempo: 20, economy: 55 },
    },
    cost: {
      key: "cost",
      label: "COST",
      meaning: "Deployment price in the encounter economy.",
      ruleHook: "Does not change duel math directly; changes roster opportunity cost.",
      designUse: "Best non-stat lever for balancing auto-includes/trap picks.",
      profile: { offense: 15, durability: 15, consistency: 20, tempo: 20, economy: 100 },
    },
  };
  return map[statKey] ?? map.hp;
}

function rosterToCsv(units: Unit[]): string {
  const header = "id,name,class,attack_type,hp,atk,mag,def,res,spd,skl,lck,mov,range,cost";
  const lines = units.map(
    (u) =>
      `${u.id},${u.name},${u.cls},${u.attack_type},${u.hp},${u.atk},${u.mag},${u.def},${u.res},${u.spd},${u.skl},${u.lck},${u.mov},${u.range},${u.cost}`,
  );
  return `${header}\n${lines.join("\n")}`;
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getUnitMap(units: Unit[]): Record<string, Unit> {
  const map: Record<string, Unit> = {};
  units.forEach((u) => {
    map[u.id] = u;
  });
  return map;
}

function buildStatDeltaRows(base: Unit[], snapshot: Unit[]): string[][] {
  const b = getUnitMap(base);
  return snapshot.map((u) => {
    const bu = b[u.id];
    return HEATMAP_STATS.map((s) => {
      const d = (u[s] as number) - (bu[s] as number);
      return d > 0 ? `+${d}` : `${d}`;
    });
  });
}

function buildChangedCountByStat(base: Unit[], snapshot: Unit[]): number[] {
  const b = getUnitMap(base);
  return HEATMAP_STATS.map((s) => snapshot.filter((u) => (u[s] as number) !== (b[u.id][s] as number)).length);
}

function buildChangedCountByUnit(base: Unit[], snapshot: Unit[]): number[] {
  const b = getUnitMap(base);
  return snapshot.map((u) => HEATMAP_STATS.filter((s) => (u[s] as number) !== (b[u.id][s] as number)).length);
}

function buildReportHtml(
  baselineUnits: Unit[],
  currentUnits: Unit[],
  baselineSim: SimSnapshot,
  currentSim: SimSnapshot,
  selected: Unit,
  impactBase: UnitImpact,
  impactCurrent: UnitImpact,
): string {
  const maxWin = Math.max(
    1,
    ...baselineSim.byUnit.map((u) => u.winRate),
    ...currentSim.byUnit.map((u) => u.winRate),
  );
  const maxEff = Math.max(
    1,
    ...baselineSim.byUnit.map((u) => u.efficiency),
    ...currentSim.byUnit.map((u) => u.efficiency),
  );
  const byIdBase: Record<string, UnitResult> = {};
  baselineSim.byUnit.forEach((u) => {
    byIdBase[u.id] = u;
  });

  const miniBars = (
    title: string,
    subtitle: string,
    rows: Array<{ label: string; a: number; b: number; aName: string; bName: string; max: number; suffix: string }>,
  ) => `
    <h3>${title}</h3>
    <p class="subtitle">${subtitle}</p>
    <div class="mini-chart">
      ${rows
        .map((r) => {
          const aW = Math.max(2, (r.a / Math.max(0.01, r.max)) * 100);
          const bW = Math.max(2, (r.b / Math.max(0.01, r.max)) * 100);
          return `
            <div class="bar-row">
              <div class="bar-label">${r.label}</div>
              <div class="bar-track">
                <div class="bar bar-a" style="width:${aW}%">${r.a.toFixed(1)}${r.suffix}</div>
              </div>
              <div class="bar-track">
                <div class="bar bar-b" style="width:${bW}%">${r.b.toFixed(1)}${r.suffix}</div>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
    <p class="legend"><span class="chip chip-a">${rows[0]?.aName ?? "Baseline"}</span> <span class="chip chip-b">${rows[0]?.bName ?? "Current edited"}</span></p>
  `;

  const rosterTable = (units: Unit[]) =>
    `<table border="1" cellspacing="0" cellpadding="6"><tr><th>Unit</th><th>Class</th><th>Cost</th><th>HP</th><th>ATK</th><th>MAG</th><th>DEF</th><th>RES</th><th>SPD</th><th>SKL</th><th>LCK</th></tr>${units
      .map((u) => `<tr><td>${u.name}</td><td>${u.cls}</td><td>${u.cost}</td><td>${u.hp}</td><td>${u.atk}</td><td>${u.mag}</td><td>${u.def}</td><td>${u.res}</td><td>${u.spd}</td><td>${u.skl}</td><td>${u.lck}</td></tr>`)
      .join("")}</table>`;

  const simTable = (sim: SimSnapshot) =>
    `<table border="1" cellspacing="0" cellpadding="6"><tr><th>Unit</th><th>Cost</th><th>Win rate</th><th>Win%/cost</th><th>Diagnosis</th></tr>${sim.byUnit
      .map((u) => `<tr><td>${u.name}</td><td>${u.cost}</td><td>${u.winRate.toFixed(1)}%</td><td>${u.efficiency.toFixed(2)}</td><td>${u.diagnosis}</td></tr>`)
      .join("")}</table>`;

  const winRows = currentSim.byUnit.map((u) => ({
    label: u.name,
    a: byIdBase[u.id].winRate,
    b: u.winRate,
    aName: "Baseline",
    bName: "Current edited",
    max: maxWin,
    suffix: "%",
  }));
  const effRows = currentSim.byUnit.map((u) => ({
    label: u.name,
    a: byIdBase[u.id].efficiency,
    b: u.efficiency,
    aName: "Baseline",
    bName: "Current edited",
    max: maxEff,
    suffix: "",
  }));

  return `<!doctype html><html><head><meta charset="utf-8"/><title>Hollow Crown Iteration Report</title>
  <style>
    :root { color-scheme: light dark; }
    body { font-family: Arial, Helvetica, sans-serif; line-height: 1.35; margin: 24px; }
    h1, h2, h3 { margin: 12px 0 8px; }
    p { margin: 6px 0; }
    .subtitle { color: #666; font-size: 12px; margin-bottom: 8px; }
    table { border-collapse: collapse; width: 100%; margin: 8px 0 14px; font-size: 12px; }
    th, td { border: 1px solid #999; padding: 6px; text-align: left; }
    th { background: #f2f2f2; }
    .mini-chart { margin: 8px 0 10px; }
    .bar-row { margin: 8px 0; }
    .bar-label { font-size: 12px; margin-bottom: 3px; }
    .bar-track { background: #ececec; border-radius: 4px; overflow: hidden; margin: 2px 0; }
    .bar { color: #111; font-size: 11px; padding: 3px 6px; white-space: nowrap; font-weight: 600; }
    .bar-a { background: #8fb8e6; }
    .bar-b { background: #85d3b5; }
    .chip { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; margin-right: 8px; }
    .chip-a { background: #dceaf8; }
    .chip-b { background: #d9f4e8; }
    .legend { margin-top: 0; }
    .print-note { margin-top: 16px; padding: 8px 10px; background: #f6f6f6; border: 1px solid #ddd; font-size: 12px; }
    @media print {
      body { margin: 10mm; }
      .print-note { border-color: #999; }
      table, .bar-row { page-break-inside: avoid; }
    }
  </style>
  </head><body>
  <h1>Hollow Crown Iteration Report</h1>
  <p><strong>Generated:</strong> ${new Date().toISOString()}</p>
  <p><strong>Selected unit for impact view:</strong> ${selected.name}</p>
  <h2>Window 1: Base Original Data</h2>
  ${rosterTable(baselineUnits)}
  <h2>Window 2: Changed Data</h2>
  ${rosterTable(currentUnits)}
  <h3>Selected Unit Impact (${selected.name})</h3>
  <ul>
    <li>Avg hit%: ${impactBase.hit.toFixed(1)} -> ${impactCurrent.hit.toFixed(1)}</li>
    <li>Avg crit%: ${impactBase.crit.toFixed(1)} -> ${impactCurrent.crit.toFixed(1)}</li>
    <li>Expected turn damage: ${impactBase.expectedTurnDamage.toFixed(2)} -> ${impactCurrent.expectedTurnDamage.toFixed(2)}</li>
    <li>Survival turns: ${impactBase.survivalTurns.toFixed(2)} -> ${impactCurrent.survivalTurns.toFixed(2)}</li>
  </ul>
  <h2>Window 3: Simulator</h2>
  <p><strong>Baseline avg rounds:</strong> ${baselineSim.avgRounds.toFixed(2)} | <strong>Current edited avg rounds:</strong> ${currentSim.avgRounds.toFixed(2)}</p>
  ${miniBars(
    "Win Rate Comparison",
    "Metric: duel win rate (%). Source: simulation output.",
    winRows,
  )}
  ${miniBars(
    "Value per Cost Comparison",
    "Metric: win% per cost. Source: simulation output.",
    effRows,
  )}
  <h3>Baseline Results</h3>
  ${simTable(baselineSim)}
  <h3>Current Edited Results</h3>
  ${simTable(currentSim)}
  <div class="print-note"><strong>PDF tip:</strong> Press Ctrl+P and choose "Save as PDF". For best readability use Landscape + "Background graphics" enabled.</div>
  </body></html>`;
}

function buildReportMarkdown(
  baselineUnits: Unit[],
  currentUnits: Unit[],
  baselineSim: SimSnapshot,
  currentSim: SimSnapshot,
  selected: Unit,
  impactBase: UnitImpact,
  impactCurrent: UnitImpact,
): string {
  const baselineById: Record<string, UnitResult> = {};
  baselineSim.byUnit.forEach((u) => {
    baselineById[u.id] = u;
  });
  const baselineUnitById: Record<string, Unit> = {};
  baselineUnits.forEach((u) => {
    baselineUnitById[u.id] = u;
  });

  const deltas = currentSim.byUnit
    .map((u) => {
      const b = baselineById[u.id];
      return { name: u.name, delta: u.winRate - b.winRate };
    })
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  const topUp = deltas.filter((d) => d.delta > 0).slice(0, 2);
  const topDown = deltas.filter((d) => d.delta < 0).slice(0, 2);

  const rosterDeltaTable = [
    "| Unit | Cost (Base -> Current) | HP | ATK | MAG | DEF | RES | SPD |",
    "|---|---:|---:|---:|---:|---:|---:|---:|",
    ...currentUnits.map((u) => {
      const b = baselineUnitById[u.id];
      const d = (a: number, bb: number) => `${a - bb >= 0 ? "+" : ""}${a - bb}`;
      return `| ${u.name} | ${b.cost} -> ${u.cost} | ${d(u.hp, b.hp)} | ${d(u.atk, b.atk)} | ${d(u.mag, b.mag)} | ${d(u.def, b.def)} | ${d(u.res, b.res)} | ${d(u.spd, b.spd)} |`;
    }),
  ].join("\n");

  const simCompareTable = [
    "| Unit | Base win% | Current win% | Delta win% | Base value | Current value | Delta value |",
    "|---|---:|---:|---:|---:|---:|---:|",
    ...currentSim.byUnit.map((u) => {
      const b = baselineById[u.id];
      const winD = u.winRate - b.winRate;
      const effD = u.efficiency - b.efficiency;
      return `| ${u.name} | ${b.winRate.toFixed(1)}% | ${u.winRate.toFixed(1)}% | ${winD >= 0 ? "+" : ""}${winD.toFixed(1)}% | ${b.efficiency.toFixed(2)} | ${u.efficiency.toFixed(2)} | ${effD >= 0 ? "+" : ""}${effD.toFixed(2)} |`;
    }),
  ].join("\n");

  return `# Hollow Crown Balance Summary

Generated: ${new Date().toISOString()}

## Snapshot
- Baseline avg rounds: ${baselineSim.avgRounds.toFixed(2)}
- Current avg rounds: ${currentSim.avgRounds.toFixed(2)}
- Selected unit for rule-impact context: ${selected.name}

## Biggest Movements (Win Rate)
- Top buffs: ${topUp.length ? topUp.map((d) => `${d.name} (${d.delta >= 0 ? "+" : ""}${d.delta.toFixed(1)}%)`).join(", ") : "None"}
- Top nerfs: ${topDown.length ? topDown.map((d) => `${d.name} (${d.delta >= 0 ? "+" : ""}${d.delta.toFixed(1)}%)`).join(", ") : "None"}

## Roster Changes (Base -> Current)
${rosterDeltaTable}

## Duel Metrics Comparison (Base vs Current)
${simCompareTable}

## Selected Unit Rule Impact (${selected.name})
- Hit: ${impactBase.hit.toFixed(1)} -> ${impactCurrent.hit.toFixed(1)} (${impactCurrent.hit - impactBase.hit >= 0 ? "+" : ""}${(impactCurrent.hit - impactBase.hit).toFixed(1)})
- Crit: ${impactBase.crit.toFixed(1)} -> ${impactCurrent.crit.toFixed(1)} (${impactCurrent.crit - impactBase.crit >= 0 ? "+" : ""}${(impactCurrent.crit - impactBase.crit).toFixed(1)})
- Expected turn damage: ${impactBase.expectedTurnDamage.toFixed(2)} -> ${impactCurrent.expectedTurnDamage.toFixed(2)} (${impactCurrent.expectedTurnDamage - impactBase.expectedTurnDamage >= 0 ? "+" : ""}${(impactCurrent.expectedTurnDamage - impactBase.expectedTurnDamage).toFixed(2)})
- Survival turns: ${impactBase.survivalTurns.toFixed(2)} -> ${impactCurrent.survivalTurns.toFixed(2)} (${impactCurrent.survivalTurns - impactBase.survivalTurns >= 0 ? "+" : ""}${(impactCurrent.survivalTurns - impactBase.survivalTurns).toFixed(2)})

## Notes
- Markdown is best for GitHub review, diffs, and comment workflows.
- HTML export remains best for visual reviewer delivery (print to PDF with charts).
`;
}

function toneColor(theme: ReturnType<typeof useHostTheme>, tone: RadarSeries["tone"]): string {
  if (tone === "success") return colorPalette.green;
  if (tone === "danger") return colorPalette.pink;
  if (tone === "warning") return colorPalette.yellow;
  if (tone === "info") return colorPalette.blue;
  return theme.text.primary;
}

function RadarChart({
  labels,
  maxValues,
  series,
  size,
  axisMeta,
  activeAxis,
  onActiveAxisChange,
}: {
  labels: string[];
  maxValues: number[];
  series: RadarSeries[];
  size: number;
  axisMeta: AxisMeta[];
  activeAxis: number;
  onActiveAxisChange: (idx: number) => void;
}) {
  const theme = useHostTheme();
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.3;
  const levels = 4;

  function axisPoint(index: number, rScale: number): { x: number; y: number } {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / labels.length;
    return { x: cx + Math.cos(angle) * radius * rScale, y: cy + Math.sin(angle) * radius * rScale };
  }

  function polygonPath(values: number[]): string {
    return values
      .map((v, i) => {
        const scale = Math.max(0, Math.min(1, v / Math.max(0.01, maxValues[i])));
        const p = axisPoint(i, scale);
        return `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
      })
      .join(" ") + " Z";
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ width: "100%", maxWidth: size }}>
      {Array.from({ length: levels }).map((_, levelIdx) => {
        const scale = (levelIdx + 1) / levels;
        const path = labels
          .map((_, i) => {
            const p = axisPoint(i, scale);
            return `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
          })
          .join(" ") + " Z";
        return <path key={`grid-${levelIdx}`} d={path} fill="none" stroke={theme.stroke.tertiary} strokeWidth="1" />;
      })}

      {labels.map((label, i) => {
        const p = axisPoint(i, 1);
        const textP = axisPoint(i, 1.08);
        const axisColor = toneColor(theme, axisMeta[i].tone);
        const labelColor = activeAxis === i ? theme.text.primary : axisColor;
        return (
          <g key={`axis-${label}`} onMouseEnter={() => onActiveAxisChange(i)}>
            <title>{`${axisMeta[i].label}: ${axisMeta[i].description} | Driver: ${axisMeta[i].driver}`}</title>
            <line
              x1={cx}
              y1={cy}
              x2={p.x}
              y2={p.y}
              stroke={axisColor}
              strokeOpacity={activeAxis === i ? 0.9 : 0.55}
              strokeWidth={activeAxis === i ? "1.6" : "1"}
            />
            <circle cx={p.x} cy={p.y} r={activeAxis === i ? 4 : 3} fill={axisColor} fillOpacity={activeAxis === i ? 0.95 : 0.75} />
            <text
              x={textP.x}
              y={textP.y}
              fill={labelColor}
              fontSize={activeAxis === i ? "12" : "11"}
              textAnchor={Math.abs(textP.x - cx) < 10 ? "middle" : textP.x > cx ? "start" : "end"}
              dominantBaseline={Math.abs(textP.y - cy) < 10 ? "middle" : textP.y > cy ? "hanging" : "auto"}
            >
              {label}
            </text>
          </g>
        );
      })}

      {series.map((s, sIdx) => {
        const color = toneColor(theme, s.tone);
        const isBase = sIdx === 0;
        return (
          <g key={s.name}>
            <path
              d={polygonPath(s.values)}
              fill={isBase ? "none" : color}
              fillOpacity={isBase ? 0 : 0.14}
              stroke={color}
              strokeWidth={isBase ? "2.2" : "2.8"}
              strokeDasharray={isBase ? "6 4" : undefined}
              strokeLinejoin="round"
            />
            {s.values.map((v, i) => {
              const scale = Math.max(0, Math.min(1, v / Math.max(0.01, maxValues[i])));
              const p = axisPoint(i, scale);
              return <circle key={`${s.name}-${labels[i]}`} cx={p.x} cy={p.y} r={isBase ? 2 : 2.5} fill={color} />;
            })}
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="2.2" fill={theme.text.secondary} />
    </svg>
  );
}

export default function HollowCrownBalanceLabCanvas() {
  const theme = useHostTheme();
  const [baselineUnits, setBaselineUnits] = useCanvasState<Unit[]>("hollow-crown-baseline-units-v4", BASE_UNITS);
  const [units, setUnits] = useCanvasState<Unit[]>("hollow-crown-units-v4", BASE_UNITS);
  const [selectedId, setSelectedId] = useCanvasState<string>("hollow-crown-selected-id-v4", BASE_UNITS[0].id);
  const [trialsText, setTrialsText] = useCanvasState<string>("hollow-crown-trials-v3", "5000");
  const [seedText, setSeedText] = useCanvasState<string>("hollow-crown-seed-v3", "7");
  const [view, setView] = useCanvasState<string>("hollow-crown-view-v4", "base");
  const [iterationPresetKey, setIterationPresetKey] = useCanvasState<string>("hollow-crown-iteration-preset-v4", "iter2");
  const [compareFromKey, setCompareFromKey] = useCanvasState<string>("hollow-crown-compare-from-v1", "baseline");
  const [compareToKey, setCompareToKey] = useCanvasState<string>("hollow-crown-compare-to-v1", "current");
  const [explainStatKey, setExplainStatKey] = useCanvasState<string>("hollow-crown-explain-stat-v4", "spd");
  const [activeRadarAxis, setActiveRadarAxis] = useCanvasState<number>("hollow-crown-active-radar-axis-v4", 0);
  const [lastRun, setLastRun] = useCanvasState<SimSnapshot>("hollow-crown-last-run-v4", simulateRoster(BASE_UNITS, 5000, 7));
  const baselineSim = simulateRoster(baselineUnits, 5000, 7);
  const iter1Sim = simulateRoster(ITERATION_1_UNITS, 5000, 7);
  const iter2Sim = simulateRoster(ITERATION_2_UNITS, 5000, 7);
  const balancedSim = simulateRoster(BALANCED_UNITS, 5000, 7);

  const selected = units.find((u) => u.id === selectedId) ?? units[0];
  const baseSelected = baselineUnits.find((u) => u.id === selected.id) ?? baselineUnits[0];
  const trials = Math.max(100, toNumber(trialsText, 5000));
  const seed = toNumber(seedText, 7);

  const impactCurrent = computeImpact(selected, units);
  const impactBase = computeImpact(baseSelected, baselineUnits);

  const axisMeta: AxisMeta[] = [
    { key: "hit", label: "Hit", description: "How often this unit lands attacks", driver: "Higher SKL helps; enemy SPD/LCK lowers it", tone: "info" },
    { key: "crit", label: "Crit", description: "How often this unit spikes damage", driver: "Higher SKL and LCK increase crit chance", tone: "success" },
    { key: "turn_dmg", label: "Turn Dmg", description: "Expected damage dealt each attack turn", driver: "Power stat, hit reliability, crit chance, and doubling", tone: "warning" },
    { key: "survival", label: "Survival", description: "How many turns unit is expected to stay alive", driver: "HP plus DEF/RES against incoming pressure", tone: "danger" },
    { key: "phys_ehp", label: "Phys eHP", description: "Durability versus physical attackers", driver: "HP + DEF profile", tone: "neutral" },
    { key: "mag_ehp", label: "Mag eHP", description: "Durability versus magical attackers", driver: "HP + RES profile", tone: "info" },
  ];
  const activeAxis = axisMeta[activeRadarAxis];
  const driverBreakdown = computeDriverBreakdown(selected, units, activeAxis.key);
  const sensitivity = computeSensitivity(selected, units, activeAxis.key);
  const explain = getStatExplain(explainStatKey);

  const radarLabels = ["Hit", "Crit", "Turn Dmg", "Survival", "Phys eHP", "Mag eHP"];
  const radarBaseValues = [
    impactBase.hit,
    impactBase.crit,
    impactBase.expectedTurnDamage,
    impactBase.survivalTurns,
    impactBase.eHpPhysical,
    impactBase.eHpMagic,
  ];
  const radarCurrentValues = [
    impactCurrent.hit,
    impactCurrent.crit,
    impactCurrent.expectedTurnDamage,
    impactCurrent.survivalTurns,
    impactCurrent.eHpPhysical,
    impactCurrent.eHpMagic,
  ];
  const radarMax = [100, 50, 20, 8, 12, 12];

  const categories = lastRun.byUnit.map((u) => u.name);
  const maxEff = Math.max(...lastRun.byUnit.map((u) => u.efficiency));
  const minEff = Math.min(...lastRun.byUnit.map((u) => u.efficiency));

  function updateSelected(field: keyof Unit, value: string) {
    const next = units.map((u) => (u.id !== selected.id ? u : { ...u, [field]: toNumber(value, u[field] as number) }));
    setUnits(next);
  }

  function runSim() {
    setLastRun(simulateRoster(units, trials, seed));
  }

  function resetRoster() {
    const baselineCopy = baselineUnits.map((u) => ({ ...u }));
    setUnits(baselineCopy);
    setSelectedId(baselineCopy[0].id);
    setLastRun(simulateRoster(baselineCopy, trials, seed));
  }

  function exportCsvIteration() {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    downloadText(`units.iteration.${stamp}.csv`, rosterToCsv(units), "text/csv;charset=utf-8");
  }

  function exportFullReport() {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const html = buildReportHtml(baselineUnits, units, baselineSim, lastRun, selected, impactBase, impactCurrent);
    downloadText(`hollow-crown-iteration-report.${stamp}.html`, html, "text/html;charset=utf-8");
  }

  function exportMarkdownSummary() {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const md = buildReportMarkdown(baselineUnits, units, baselineSim, lastRun, selected, impactBase, impactCurrent);
    downloadText(`hollow-crown-balance-summary.${stamp}.md`, md, "text/markdown;charset=utf-8");
  }

  function exportBaselineCsv() {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    downloadText(`units.baseline.${stamp}.csv`, rosterToCsv(baselineUnits), "text/csv;charset=utf-8");
  }

  function promoteCurrentToBaseline() {
    const nextBaseline = units.map((u) => ({ ...u }));
    setBaselineUnits(nextBaseline);
  }

  function loadIterationPreset(presetKey?: string) {
    const key = presetKey ?? iterationPresetKey;
    let preset: Unit[] = BALANCED_UNITS;
    if (key === "baseline") preset = baselineUnits;
    if (key === "iter1") preset = ITERATION_1_UNITS;
    if (key === "iter2") preset = ITERATION_2_UNITS;
    if (key === "balanced") preset = BALANCED_UNITS;
    const nextUnits = preset.map((u) => ({ ...u }));
    setUnits(nextUnits);
    setSelectedId(nextUnits[0].id);
    setLastRun(simulateRoster(nextUnits, trials, seed));
  }

  function onPresetChange(value: string) {
    setIterationPresetKey(value);
    loadIterationPreset(value);
  }

  const selectedPresetLabel =
    ITERATION_PRESET_OPTIONS.find((o) => o.value === iterationPresetKey)?.label ?? "Custom edited";

  function classColor(cls: string): string {
    if (cls === "Knight") return colorPalette.yellow;
    if (cls === "Myrmidon") return colorPalette.blue;
    if (cls === "Soldier") return theme.text.primary;
    if (cls === "Archer") return colorPalette.green;
    if (cls === "Cleric") return colorPalette.pink;
    if (cls === "Battlemage") return colorPalette.blue;
    return theme.text.primary;
  }

  function renderClassLabel(cls: string) {
    return (
      <Text as="span" style={{ color: classColor(cls), fontWeight: 700 }}>
        {cls}
      </Text>
    );
  }

  function winRateColor(winRate: number): string {
    if (winRate >= 50) return colorPalette.green;
    if (winRate >= 45) return colorPalette.yellow;
    return colorPalette.pink;
  }

  function renderWinRateCell(winRate: number) {
    return (
      <Text as="span" style={{ color: winRateColor(winRate), fontWeight: 700 }}>
        {winRate.toFixed(1)}%
      </Text>
    );
  }

  function renderDeltaPercentCell(delta: number) {
    return (
      <Text as="span" style={{ color: delta > 0 ? colorPalette.green : delta < 0 ? colorPalette.pink : theme.text.secondary, fontWeight: 700 }}>
        {`${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%`}
      </Text>
    );
  }

  function renderDeltaNumberCell(delta: number, digits: number) {
    return (
      <Text as="span" style={{ color: delta > 0 ? colorPalette.green : delta < 0 ? colorPalette.pink : theme.text.secondary, fontWeight: 700 }}>
        {`${delta >= 0 ? "+" : ""}${delta.toFixed(digits)}`}
      </Text>
    );
  }

  const iterationKeyOptions = [
    { value: "baseline", label: "Baseline" },
    { value: "iter1", label: "Iteration 1" },
    { value: "iter2", label: "Iteration 2" },
    { value: "balanced", label: "Final balanced" },
    { value: "current", label: "Current edited" },
  ];

  function resolveIterationSnapshot(key: string): { label: string; sim: SimSnapshot } {
    if (key === "iter1") return { label: "Iteration 1", sim: iter1Sim };
    if (key === "iter2") return { label: "Iteration 2", sim: iter2Sim };
    if (key === "balanced") return { label: "Final balanced", sim: balancedSim };
    if (key === "current") return { label: "Current edited", sim: lastRun };
    return { label: "Baseline", sim: baselineSim };
  }

  const compareFrom = resolveIterationSnapshot(compareFromKey);
  const compareTo = resolveIterationSnapshot(compareToKey);
  const compareFromById: Record<string, UnitResult> = {};
  compareFrom.sim.byUnit.forEach((u) => {
    compareFromById[u.id] = u;
  });

  const compareSignedDelta = compareTo.sim.byUnit.map((u) => Number((u.winRate - compareFromById[u.id].winRate).toFixed(1)));
  const compareGain = compareSignedDelta.map((v) => (v > 0 ? v : 0));
  const compareLoss = compareSignedDelta.map((v) => (v < 0 ? Math.abs(v) : 0));
  const buffCount = compareSignedDelta.filter((v) => v >= 0.5).length;
  const nerfCount = compareSignedDelta.filter((v) => v <= -0.5).length;
  const compareRows = compareTo.sim.byUnit.map((u) => {
    const from = compareFromById[u.id];
    const winDelta = u.winRate - from.winRate;
    const effDelta = u.efficiency - from.efficiency;
    const costDelta = u.cost - from.cost;
    const verdict = winDelta >= 0.5 ? "Buffed" : winDelta <= -0.5 ? "Nerfed" : "Stable";
    const verdictTone = verdict === "Buffed" ? "success" : verdict === "Nerfed" ? "danger" : "neutral";
    return [
      u.name,
      renderClassLabel(u.cls),
      <Pill active tone={verdictTone}>{verdict}</Pill>,
      renderWinRateCell(from.winRate),
      renderWinRateCell(u.winRate),
      renderDeltaPercentCell(winDelta),
      renderDeltaNumberCell(effDelta, 2),
      renderDeltaNumberCell(costDelta, 0),
    ];
  });

  const baselineByName: Record<string, UnitResult> = {};
  baselineSim.byUnit.forEach((u) => {
    baselineByName[u.name] = u;
  });
  const iter1ByName: Record<string, UnitResult> = {};
  iter1Sim.byUnit.forEach((u) => {
    iter1ByName[u.name] = u;
  });
  const iter2ByName: Record<string, UnitResult> = {};
  iter2Sim.byUnit.forEach((u) => {
    iter2ByName[u.name] = u;
  });
  const balancedByName: Record<string, UnitResult> = {};
  balancedSim.byUnit.forEach((u) => {
    balancedByName[u.name] = u;
  });
  const currentByName: Record<string, UnitResult> = {};
  lastRun.byUnit.forEach((u) => {
    currentByName[u.name] = u;
  });

  const iterationProgressRows = categories.map((name) => [
    name,
    renderClassLabel(currentByName[name].cls),
    renderWinRateCell(baselineByName[name].winRate),
    renderWinRateCell(iter1ByName[name].winRate),
    renderWinRateCell(iter2ByName[name].winRate),
    renderWinRateCell(balancedByName[name].winRate),
    renderWinRateCell(currentByName[name].winRate),
  ]);

  function clamp100(v: number): number {
    return Math.max(0, Math.min(100, v));
  }

  const simById: Record<string, UnitResult> = {};
  lastRun.byUnit.forEach((u) => {
    simById[u.id] = u;
  });

  type SquadTag = { label: string; tone: "success" | "danger" | "warning" | "info" | "neutral" };
  type SquadInsight = {
    ids: string[];
    names: string;
    cost: number;
    frontline: number;
    tempo: number;
    coverage: number;
    support: number;
    economy: number;
    score: number;
    identity: string;
    tags: SquadTag[];
    riskCount: number;
    verdict: "Stable" | "Situational" | "High Risk";
  };

  function evaluateSquad(squad: Unit[]): SquadInsight {
    const cost = squad.reduce((a, u) => a + u.cost, 0);
    const hasSupport = squad.some((u) => u.cls === "Cleric");
    const hasPhysical = squad.some((u) => u.attack_type === "physical" && u.atk > 0);
    const hasMagic = squad.some((u) => u.attack_type === "magic" && u.mag > 0);
    const hasRanged = squad.some((u) => u.range >= 2);
    const melee = squad.filter((u) => u.range <= 1);
    const frontlineRaw =
      melee.length > 0 ? melee.reduce((a, u) => a + (u.hp + u.def * 2), 0) / melee.length : squad.reduce((a, u) => a + (u.hp + u.def), 0) / Math.max(1, squad.length);
    const frontline = clamp100((frontlineRaw / 60) * 100);
    const tempo = clamp100((squad.reduce((a, u) => a + u.spd, 0) / Math.max(1, squad.length) / 16) * 100);
    const coverage = clamp100((hasPhysical ? 35 : 0) + (hasMagic ? 35 : 0) + (hasRanged ? 30 : 0));
    const support = hasSupport ? 100 : 25;
    const avgEff = squad.reduce((a, u) => a + (simById[u.id]?.efficiency ?? 0), 0) / Math.max(1, squad.length);
    const economy = clamp100((avgEff / 10) * 100);
    const score = frontline * 0.22 + tempo * 0.2 + coverage * 0.24 + support * 0.16 + economy * 0.18;

    const tags: SquadTag[] = [];
    if (!hasSupport) tags.push({ label: "-NoSupport", tone: "danger" });
    if (!hasPhysical) tags.push({ label: "-NoPhyDamage", tone: "danger" });
    if (!hasMagic) tags.push({ label: "-NoMagDamage", tone: "warning" });
    if (!hasRanged) tags.push({ label: "-NoRangedPressure", tone: "warning" });
    if (frontline < 45) tags.push({ label: "-LowFrontline", tone: "warning" });
    if (tempo < 45) tags.push({ label: "-LowTempo", tone: "warning" });
    if (hasSupport) tags.push({ label: "+HasSupport", tone: "success" });
    if (hasPhysical && hasMagic) tags.push({ label: "+DualDamage", tone: "success" });
    if (coverage >= 80) tags.push({ label: "+FullCoverage", tone: "info" });
    if (economy >= 82) tags.push({ label: "+BudgetEfficient", tone: "info" });

    let identity = "Balanced Core";
    if (!hasSupport && tempo >= 70) identity = "Aggro Tempo (fragile sustain)";
    else if (frontline >= 70 && hasSupport) identity = "Anchor Control";
    else if (coverage >= 80 && tempo >= 60) identity = "Flexible Skirmish";
    else if (economy >= 85 && frontline < 45) identity = "Efficient but Fragile";

    const riskCount = tags.filter((t) => t.label.startsWith("-")).length;
    const verdict: "Stable" | "Situational" | "High Risk" =
      riskCount >= 2 ? "High Risk" : riskCount === 1 ? "Situational" : "Stable";

    return {
      ids: squad.map((u) => u.id),
      names: squad.map((u) => u.name).join(" + "),
      cost,
      frontline,
      tempo,
      coverage,
      support,
      economy,
      score,
      identity,
      tags,
      riskCount,
      verdict,
    };
  }

  const squadInsights: SquadInsight[] = [];
  for (let mask = 1; mask < 1 << units.length; mask += 1) {
    const squad = units.filter((_, idx) => ((mask >> idx) & 1) === 1);
    if (squad.length < 3 || squad.length > 4) continue;
    const cost = squad.reduce((a, u) => a + u.cost, 0);
    if (cost > 20) continue;
    squadInsights.push(evaluateSquad(squad));
  }
  squadInsights.sort((a, b) => b.score - a.score);
  const safeSquads = squadInsights.filter((s) => s.tags.every((t) => !t.label.startsWith("-")));
  const riskySquads = squadInsights.filter((s) => s.tags.some((t) => t.label.startsWith("-")));
  riskySquads.sort((a, b) => {
    const aNeg = a.tags.filter((t) => t.label.startsWith("-")).length;
    const bNeg = b.tags.filter((t) => t.label.startsWith("-")).length;
    if (bNeg !== aNeg) return bNeg - aNeg;
    return b.score - a.score;
  });

  const displaySquads: Array<SquadInsight & { label: string }> = [];
  safeSquads.slice(0, 2).forEach((s, i) => {
    displaySquads.push({ ...s, label: `Safe Squad ${i + 1}` });
  });
  if (riskySquads.length > 0) {
    displaySquads.push({ ...riskySquads[0], label: "Risky Option (for comparison)" });
  } else if (safeSquads.length > 2) {
    displaySquads.push({ ...safeSquads[2], label: "Alternative Squad" });
  }

  return (
    <Stack gap={16} style={{ padding: 20 }}>
      <H1>Hollow Crown Balance Canvas</H1>
      <Text tone="secondary">
        Three-window workflow: Base Original Data, Character Changes + Rule Impact, and Results + Iteration Overview.
      </Text>
      <Callout tone="info" title="Source and Time Range">
        Source: embedded roster from `data/units.csv`, duel formulas from `sim/simulate.py` rules. Time range: each simulation run snapshot.
      </Callout>

      <Row gap={8} wrap>
        <Pill active={view === "base"} onClick={() => setView("base")}>Window 1: Base Data</Pill>
        <Pill active={view === "edit"} onClick={() => setView("edit")}>Window 2: Change Data + Impact</Pill>
        <Pill active={view === "sim"} onClick={() => setView("sim")}>Window 3: Simulator + Overview + Export</Pill>
      </Row>

      {view === "base" && (
        <Stack gap={12}>
          <H2>Window 1 - Base Original Data</H2>
          <Row gap={8} wrap>
            <Button variant="secondary" onClick={promoteCurrentToBaseline}>Set Current Edited as New Baseline</Button>
            <Button variant="secondary" onClick={exportBaselineCsv}>Export Baseline CSV</Button>
          </Row>
          <Text size="small" tone="secondary">
            Baseline can evolve. If an iteration is validated, promote it here to become your new reference set.
          </Text>
          <Grid columns={3} gap={12}>
            <Stat value={baselineUnits.length} label="Base roster size (units)" />
            <Stat value={baselineSim.avgRounds.toFixed(2)} label="Base average duel rounds (rounds)" />
            <Stat value={Math.max(...baselineSim.byUnit.map((u) => u.efficiency)).toFixed(2)} label="Base max win%/cost" tone="warning" />
          </Grid>
          <Table
            headers={["Unit", "Class", "Cost", "HP", "ATK", "MAG", "DEF", "RES", "SPD", "SKL", "LCK", "MOV", "RANGE"]}
            rows={baselineUnits.map((u) => [u.name, renderClassLabel(u.cls), String(u.cost), String(u.hp), String(u.atk), String(u.mag), String(u.def), String(u.res), String(u.spd), String(u.skl), String(u.lck), String(u.mov), String(u.range)])}
            columnAlign={["left", "left", "right", "right", "right", "right", "right", "right", "right", "right", "right", "right", "right"]}
            striped
          />
          <Card>
            <CardHeader>Base Win Rate by Unit</CardHeader>
            <CardBody>
              <Text size="small" tone="secondary">Metric: duel win rate (%).</Text>
              <Text size="small" tone="secondary">X-axis: unit name. Y-axis: win rate (%).</Text>
              <BarChart categories={baselineSim.byUnit.map((u) => u.name)} series={[{ name: "Base win rate", data: baselineSim.byUnit.map((u) => Number(u.winRate.toFixed(1))), tone: "info" }]} valueSuffix="%" height={260} />
              <Text size="small" tone="tertiary">Source: Base roster simulation · trials/pair: 5000 · seed: 7.</Text>
            </CardBody>
          </Card>
        </Stack>
      )}

      {view === "edit" && (
        <Stack gap={12}>
          <H2>Window 2 - Change Data and Rule Impact</H2>
          <Grid columns={2} gap={12}>
            <Card>
              <CardHeader>Edit Character Data</CardHeader>
              <CardBody>
                <Grid columns={3} gap={8}>
                  <Stack gap={4}><Text size="small" tone="secondary">Selected unit</Text><Select value={selectedId} onChange={setSelectedId} options={units.map((u) => ({ value: u.id, label: `${u.name} (${u.cls})` }))} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">Trials (count)</Text><TextInput type="number" value={trialsText} onChange={setTrialsText} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">Seed (integer)</Text><TextInput type="number" value={seedText} onChange={setSeedText} /></Stack>
                </Grid>
                <H3>{selected.name}</H3>
                <Text size="small" tone="secondary">
                  Blue numbers show the current baseline reference for each stat.
                </Text>
                <Grid columns={4} gap={8}>
                  <Stack gap={4}><Text size="small" tone="secondary">HP <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.hp})</Text></Text><TextInput type="number" value={String(selected.hp)} onChange={(v) => updateSelected("hp", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">ATK <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.atk})</Text></Text><TextInput type="number" value={String(selected.atk)} onChange={(v) => updateSelected("atk", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">MAG <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.mag})</Text></Text><TextInput type="number" value={String(selected.mag)} onChange={(v) => updateSelected("mag", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">DEF <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.def})</Text></Text><TextInput type="number" value={String(selected.def)} onChange={(v) => updateSelected("def", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">RES <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.res})</Text></Text><TextInput type="number" value={String(selected.res)} onChange={(v) => updateSelected("res", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">SPD <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.spd})</Text></Text><TextInput type="number" value={String(selected.spd)} onChange={(v) => updateSelected("spd", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">SKL <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.skl})</Text></Text><TextInput type="number" value={String(selected.skl)} onChange={(v) => updateSelected("skl", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">LCK <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.lck})</Text></Text><TextInput type="number" value={String(selected.lck)} onChange={(v) => updateSelected("lck", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">MOV <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.mov})</Text></Text><TextInput type="number" value={String(selected.mov)} onChange={(v) => updateSelected("mov", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">RANGE <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.range})</Text></Text><TextInput type="number" value={String(selected.range)} onChange={(v) => updateSelected("range", v)} /></Stack>
                  <Stack gap={4}><Text size="small" tone="secondary">COST <Text as="span" style={{ color: colorPalette.blue }}>({baseSelected.cost})</Text></Text><TextInput type="number" value={String(selected.cost)} onChange={(v) => updateSelected("cost", v)} /></Stack>
                </Grid>
                <H3>Stat Meaning Explorer</H3>
                <Text size="small" tone="secondary">Choose a variable to see what it changes in gameplay and why designers tune it.</Text>
                <Grid columns={2} gap={8}>
                  <Stack gap={4}>
                    <Text size="small" tone="secondary">Variable</Text>
                    <Select
                      value={explainStatKey}
                      onChange={setExplainStatKey}
                      options={[
                        { value: "hp", label: "HP" },
                        { value: "atk", label: "ATK" },
                        { value: "mag", label: "MAG" },
                        { value: "def", label: "DEF" },
                        { value: "res", label: "RES" },
                        { value: "spd", label: "SPD" },
                        { value: "skl", label: "SKL" },
                        { value: "lck", label: "LCK" },
                        { value: "cost", label: "COST" },
                      ]}
                    />
                  </Stack>
                  <Callout tone="info" title={`${explain.label} in plain language`}>
                    {explain.meaning}
                  </Callout>
                </Grid>
                <Table
                  headers={["Rule hook", "Design use"]}
                  rows={[[explain.ruleHook, explain.designUse]]}
                  columnAlign={["left", "left"]}
                />
                <Text size="small" tone="secondary">Design profile: where this variable helps most in practical balancing decisions.</Text>
                <Text size="small" tone="secondary">X-axis: influence score (0-100). Y-axis: design dimension.</Text>
                <BarChart
                  categories={DESIGN_DIMENSIONS.map((d) => d.label)}
                  series={[
                    {
                      name: `${explain.label} design influence`,
                      data: DESIGN_DIMENSIONS.map((d) => explain.profile[d.key]),
                      tone: "info",
                    },
                  ]}
                  horizontal
                  height={250}
                />
                <Table
                  headers={["Design dimension", "What it means for balancing"]}
                  rows={DESIGN_DIMENSIONS.map((d) => [d.label, d.definition])}
                  columnAlign={["left", "left"]}
                />
                <Text size="small" tone="tertiary">Source: combat rules plus deployment-economy design interpretation.</Text>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>Selected Unit Impact by Rules</CardHeader>
              <CardBody>
                <Text size="small" tone="secondary">Metric: selected unit RPG profile overlay with fixed readability bands.</Text>
                <Text size="small" tone="secondary">RPG combat profile for the selected unit. Dashed blue = base version, solid green = current edited version.</Text>
                <RadarChart
                  labels={radarLabels}
                  maxValues={radarMax}
                  series={[
                    { name: "Base selected unit", tone: "info", values: radarBaseValues },
                    { name: "Current selected unit", tone: "success", values: radarCurrentValues },
                  ]}
                  size={440}
                  axisMeta={axisMeta}
                  activeAxis={activeRadarAxis}
                  onActiveAxisChange={setActiveRadarAxis}
                />
                <Row gap={10} wrap>
                  <Pill active tone="info">Base selected unit</Pill>
                  <Pill active tone="success">Current selected unit</Pill>
                </Row>
                <Callout tone="info" title={`Axis Focus: ${axisMeta[activeRadarAxis].label}`}>
                  {axisMeta[activeRadarAxis].description}. Main driver: {axisMeta[activeRadarAxis].driver}.
                </Callout>
                <H3>Rule Impact Explorer</H3>
                <Grid columns={2} gap={10}>
                  <Card variant="borderless">
                    <CardBody>
                      <Text size="small" tone="secondary">
                        Chart: why <Text as="span" weight="semibold">{activeAxis.label}</Text> moves.
                      </Text>
                      <Text size="small" tone="secondary">X-axis: relative influence score. Y-axis: driver category.</Text>
                      <BarChart
                        categories={driverBreakdown.categories}
                        series={[{ name: `${activeAxis.label} driver strength`, data: driverBreakdown.values, tone: activeAxis.tone }]}
                        horizontal
                        height={230}
                      />
                      <Text size="small" tone="tertiary">Source: selected unit + current roster rules model.</Text>
                    </CardBody>
                  </Card>
                  <Card variant="borderless">
                    <CardBody>
                      <Text size="small" tone="secondary">
                        Chart: fastest levers to tune <Text as="span" weight="semibold">{activeAxis.label}</Text>.
                      </Text>
                      <Text size="small" tone="secondary">X-axis: impact on axis (delta). Y-axis: +1 stat test.</Text>
                      <BarChart
                        categories={sensitivity.categories}
                        series={[{ name: `${activeAxis.label} delta from +1 stat`, data: sensitivity.values, tone: "success" }]}
                        horizontal
                        height={230}
                      />
                      <Text size="small" tone="tertiary">Source: one-step local sensitivity test (top impactful stats only).</Text>
                    </CardBody>
                  </Card>
                </Grid>
                <Table
                  headers={["Radar axis", "Meaning in play", "What to tune"]}
                  rows={[
                    ...axisMeta.map((a) => [a.label, a.description, a.driver]),
                  ]}
                  columnAlign={["left", "left", "left"]}
                  rowTone={axisMeta.map((_, idx) => (idx === activeRadarAxis ? "info" : undefined))}
                />
                <Table
                  headers={["Metric", "Base", "Current", "Delta"]}
                  rows={[
                    ["Hit %", impactBase.hit.toFixed(1), impactCurrent.hit.toFixed(1), `${impactCurrent.hit - impactBase.hit >= 0 ? "+" : ""}${(impactCurrent.hit - impactBase.hit).toFixed(1)}`],
                    ["Crit %", impactBase.crit.toFixed(1), impactCurrent.crit.toFixed(1), `${impactCurrent.crit - impactBase.crit >= 0 ? "+" : ""}${(impactCurrent.crit - impactBase.crit).toFixed(1)}`],
                    ["Expected Turn Damage", impactBase.expectedTurnDamage.toFixed(2), impactCurrent.expectedTurnDamage.toFixed(2), `${impactCurrent.expectedTurnDamage - impactBase.expectedTurnDamage >= 0 ? "+" : ""}${(impactCurrent.expectedTurnDamage - impactBase.expectedTurnDamage).toFixed(2)}`],
                    ["Survival Turns", impactBase.survivalTurns.toFixed(2), impactCurrent.survivalTurns.toFixed(2), `${impactCurrent.survivalTurns - impactBase.survivalTurns >= 0 ? "+" : ""}${(impactCurrent.survivalTurns - impactBase.survivalTurns).toFixed(2)}`],
                    ["eHP Physical", impactBase.eHpPhysical.toFixed(2), impactCurrent.eHpPhysical.toFixed(2), `${impactCurrent.eHpPhysical - impactBase.eHpPhysical >= 0 ? "+" : ""}${(impactCurrent.eHpPhysical - impactBase.eHpPhysical).toFixed(2)}`],
                    ["eHP Magic", impactBase.eHpMagic.toFixed(2), impactCurrent.eHpMagic.toFixed(2), `${impactCurrent.eHpMagic - impactBase.eHpMagic >= 0 ? "+" : ""}${(impactCurrent.eHpMagic - impactBase.eHpMagic).toFixed(2)}`],
                    ["Doubles out (count)", impactBase.doublesOut.toFixed(0), impactCurrent.doublesOut.toFixed(0), `${impactCurrent.doublesOut - impactBase.doublesOut >= 0 ? "+" : ""}${impactCurrent.doublesOut - impactBase.doublesOut}`],
                    ["Doubled by (count)", impactBase.doubledBy.toFixed(0), impactCurrent.doubledBy.toFixed(0), `${impactCurrent.doubledBy - impactBase.doubledBy >= 0 ? "+" : ""}${impactCurrent.doubledBy - impactBase.doubledBy}`],
                  ]}
                />
                <Text size="small" tone="tertiary">Source: Duel formulas mirrored from simulator rules · values normalized against current and base roster maxima for radar display.</Text>
              </CardBody>
            </Card>
          </Grid>
          <H3>Current Roster Snapshot</H3>
          <Table
            headers={["Unit", "Class", "Cost", "HP", "ATK", "MAG", "DEF", "RES", "SPD"]}
            rows={units.map((u) => [u.name, renderClassLabel(u.cls), String(u.cost), String(u.hp), String(u.atk), String(u.mag), String(u.def), String(u.res), String(u.spd)])}
            columnAlign={["left", "left", "right", "right", "right", "right", "right", "right", "right"]}
            striped
          />
        </Stack>
      )}

      {view === "sim" && (
        <Stack gap={12}>
          <H2>Window 3 - Results Story and Iteration Export</H2>
          <Text tone="secondary">
            Simplified reviewer flow: pick two iterations, read buff/nerf verdicts, then confirm the full progression table.
          </Text>
          <Grid columns={3} gap={12}>
            <Stat value={lastRun.avgRounds.toFixed(2)} label="Fight pace (avg rounds)" />
            <Stat value={maxEff.toFixed(2)} label="Best value pick (win%/cost)" tone="success" />
            <Stat value={minEff.toFixed(2)} label="Lowest value pick (win%/cost)" tone="warning" />
          </Grid>
          <Row gap={8} wrap>
            <Button variant="primary" onClick={runSim}>Run Simulator (Balance Check)</Button>
            <Button variant="secondary" onClick={resetRoster}>Reset Roster to Base</Button>
            <Select value={iterationPresetKey} onChange={onPresetChange} options={ITERATION_PRESET_OPTIONS} />
            <Button variant="secondary" onClick={loadIterationPreset}>Load Iteration into Editor</Button>
            <Button variant="secondary" onClick={exportCsvIteration}>Save Iteration CSV</Button>
            <Button variant="secondary" onClick={exportMarkdownSummary}>Export GitHub Summary (.md)</Button>
            <Button variant="secondary" onClick={exportFullReport}>Export Visual Report (HTML {"->"} PDF)</Button>
          </Row>

          <Card>
            <CardHeader>Buff/Nerf Compare Mode</CardHeader>
            <CardBody>
              <Grid columns={4} gap={8}>
                <Stack gap={4}>
                  <Text size="small" tone="secondary">Compare from</Text>
                  <Select value={compareFromKey} onChange={setCompareFromKey} options={iterationKeyOptions} />
                </Stack>
                <Stack gap={4}>
                  <Text size="small" tone="secondary">Compare to</Text>
                  <Select value={compareToKey} onChange={setCompareToKey} options={iterationKeyOptions} />
                </Stack>
                <Stat value={buffCount} label="Buffed units (>= +0.5 win%)" tone="success" />
                <Stat value={nerfCount} label="Nerfed units (<= -0.5 win%)" tone="danger" />
              </Grid>
              <Text size="small" tone="secondary">
                Reading rule: Buff/Nerf is measured by duel win-rate shift. Stable means change is within +/-0.5%.
              </Text>
              <BarChart
                categories={categories}
                series={[
                  { name: "Buff amount", data: compareGain, tone: "success" },
                  { name: "Nerf amount", data: compareLoss, tone: "danger" },
                ]}
                horizontal
                valueSuffix="%"
                height={230}
              />
              <Text size="small" tone="tertiary">
                Source: {compareFrom.label} vs {compareTo.label} simulation snapshots.
              </Text>
            </CardBody>
          </Card>

          <Callout tone="info" title="Why other units move when one unit changes">
            Matchups are a connected network. If one unit gets stronger or weaker, everyone who fights that unit shifts too, so global win rates ripple.
          </Callout>
          <Callout tone="info" title="Recommended export workflow">
            Use Markdown for GitHub review (comments + diffs). Use HTML for visual handoff, then Ctrl+P {"->"} Save as PDF to keep chart readability.
          </Callout>

          <H3>Buff/Nerf Verdict by Unit</H3>
          <Table
            headers={["Unit", "Class", "Verdict", `${compareFrom.label} win%`, `${compareTo.label} win%`, "Delta win%", "Delta win%/cost", "Delta cost"]}
            rows={compareRows}
            columnAlign={["left", "left", "left", "right", "right", "right", "right", "right"]}
            striped
          />

          <H3>Current Edited Roster Metrics</H3>
          <Table
            headers={["Unit", "Class", "Cost", "Win rate", "Win%/cost", "Diagnosis"]}
            rows={lastRun.byUnit.map((u) => [u.name, renderClassLabel(u.cls), String(u.cost), renderWinRateCell(u.winRate), u.efficiency.toFixed(2), u.diagnosis])}
            columnAlign={["left", "left", "right", "right", "right", "left"]}
            striped
          />

          <H3>All Iterations Win-Rate Matrix</H3>
          <Table
            headers={["Unit", "Class", "Baseline", "Iteration 1", "Iteration 2", "Final balanced", "Current edited"]}
            rows={iterationProgressRows}
            columnAlign={["left", "left", "right", "right", "right", "right", "right"]}
            striped
          />
          <Text size="small" tone="tertiary">Source: per-iteration duel simulation snapshots (5000 trials/pair, seed 7).</Text>

          <H3>RPG Squad Synergy Advisor (20-point budget)</H3>
          <Callout tone="info" title="How to read">
            No hidden formula here: read the warnings directly. `Stable` means no red/yellow gap tags, `Situational` means 1 warning, `High Risk` means 2+ warnings.
          </Callout>
          <Grid columns={3} gap={12}>
            {displaySquads.map((squad) => (
              <Card key={squad.ids.join("-")}>
                <CardHeader>{squad.label}</CardHeader>
                <CardBody>
                  <Text size="small" tone="secondary">{squad.names}</Text>
                  <Grid columns={2} gap={8}>
                    <Stat value={squad.cost} label="Cost total" tone={squad.cost >= 19 ? "info" : "neutral"} />
                    <Stat value={squad.riskCount} label="Risk flags" tone={squad.riskCount === 0 ? "success" : squad.riskCount === 1 ? "warning" : "danger"} />
                  </Grid>
                  <Row gap={6} wrap>
                    <Pill
                      active
                      tone={squad.verdict === "Stable" ? "success" : squad.verdict === "Situational" ? "warning" : "danger"}
                    >
                      {squad.verdict}
                    </Pill>
                  </Row>
                  <Text size="small" tone="secondary">
                    Identity: <Text as="span" weight="semibold">{squad.identity}</Text>
                  </Text>
                  <Row gap={6} wrap>
                    {squad.tags.slice(0, 5).map((tag) => (
                      <Pill key={`${squad.ids.join("-")}-${tag.label}`} active tone={tag.tone}>
                        {tag.label}
                      </Pill>
                    ))}
                  </Row>
                </CardBody>
              </Card>
            ))}
          </Grid>
        </Stack>
      )}

      <Row gap={8}>
        <Text tone="secondary">Theme:</Text>
        <Pill active tone="neutral">{theme.kind}</Pill>
      </Row>
    </Stack>
  );
}

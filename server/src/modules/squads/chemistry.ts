/**
 * Squad chemistry, shared by server and client.
 *
 * The canonical copy is server/src/modules/squads/chemistry.ts. client/src/lib/chemistry.ts must be
 * byte-identical (a client test checks), so this file imports nothing.
 *
 * Rules (docs/DECISIONS.md 033):
 * - Each formation links neighbouring slots (`FORMATION_LINKS`).
 * - A link between two players is worth 0–3: +1 same nation, +1 same league, +1 same club.
 * - A player's chemistry is 0–3. Out of position (`fit` "off") is always 0. Otherwise 1 for
 *   playing their own position (0 for a related one), plus 2 if their links to neighbouring
 *   slots average ≥ 1.5, or 1 if they average ≥ 0.75. Empty neighbouring slots count as 0.
 * - Squad chemistry is the sum, so 33 at most.
 */

export const MAX_PLAYER_CHEMISTRY = 3;
export const MAX_SQUAD_CHEMISTRY = 33;

/** What chemistry needs from a player. */
export interface ChemPlayer {
  nation: string;
  league: string;
  club: string;
  /** Detailed positions (GK … ST), primary first. */
  positions: readonly string[];
}

/** A slot of the formation and, if filled, its player. */
export interface ChemSlot {
  id: string;
  /** The position the slot is drawn as. */
  position: string;
  player?: ChemPlayer | null;
}

/** natural: the slot's position is one of the player's; near: a related one; off: neither. */
export type PositionFit = "natural" | "near" | "off";

export interface SlotChemistry {
  /** 0–3. */
  points: number;
  fit: PositionFit;
}

export interface ChemLink {
  from: string;
  to: string;
  /** 0–3. */
  strength: number;
}

export interface Chemistry {
  /** 0–33. */
  total: number;
  /** Filled slots only, by slot id. */
  slots: Record<string, SlotChemistry>;
  /** Links whose two slots are both filled, in `FORMATION_LINKS` order. */
  links: ChemLink[];
}

/** Positions a player can cover without being out of position (both directions listed). */
const RELATED: Record<string, readonly string[]> = {
  GK: [],
  CB: [],
  LB: ["LWB"],
  LWB: ["LB", "LM"],
  RB: ["RWB"],
  RWB: ["RB", "RM"],
  CDM: ["CM"],
  CM: ["CDM", "CAM"],
  CAM: ["CM", "CF"],
  LM: ["LW", "LWB"],
  RM: ["RW", "RWB"],
  LW: ["LM"],
  RW: ["RM"],
  CF: ["ST", "CAM"],
  ST: ["CF"],
};

type Pair = readonly [string, string];

/** Neighbouring slots per formation (slot ids as in `FORMATION_SLOTS`), keeper → attack. */
export const FORMATION_LINKS: Record<string, readonly Pair[]> = {
  "4-3-3": [
    ["gk", "lcb"],
    ["gk", "rcb"],
    ["lb", "lcb"],
    ["lcb", "rcb"],
    ["rcb", "rb"],
    ["lb", "lcm"],
    ["lcb", "cm"],
    ["rcb", "cm"],
    ["rb", "rcm"],
    ["lb", "lw"],
    ["rb", "rw"],
    ["lcm", "cm"],
    ["cm", "rcm"],
    ["lcm", "lw"],
    ["cm", "st"],
    ["rcm", "rw"],
    ["lw", "st"],
    ["st", "rw"],
  ],
  "4-4-2": [
    ["gk", "lcb"],
    ["gk", "rcb"],
    ["lb", "lcb"],
    ["lcb", "rcb"],
    ["rcb", "rb"],
    ["lb", "lm"],
    ["lcb", "lcm"],
    ["rcb", "rcm"],
    ["rb", "rm"],
    ["lm", "lcm"],
    ["lcm", "rcm"],
    ["rcm", "rm"],
    ["lm", "lst"],
    ["lcm", "lst"],
    ["rcm", "rst"],
    ["rm", "rst"],
    ["lst", "rst"],
  ],
  "4-2-3-1": [
    ["gk", "lcb"],
    ["gk", "rcb"],
    ["lb", "lcb"],
    ["lcb", "rcb"],
    ["rcb", "rb"],
    ["lb", "lcdm"],
    ["lcb", "lcdm"],
    ["rcb", "rcdm"],
    ["rb", "rcdm"],
    ["lb", "lam"],
    ["rb", "ram"],
    ["lcdm", "rcdm"],
    ["lcdm", "cam"],
    ["rcdm", "cam"],
    ["lam", "cam"],
    ["cam", "ram"],
    ["lam", "st"],
    ["cam", "st"],
    ["ram", "st"],
  ],
  "3-5-2": [
    ["gk", "lcb"],
    ["gk", "cb"],
    ["gk", "rcb"],
    ["lcb", "cb"],
    ["cb", "rcb"],
    ["lcb", "lm"],
    ["cb", "cdm"],
    ["rcb", "rm"],
    ["lm", "lcm"],
    ["lcm", "cdm"],
    ["cdm", "rcm"],
    ["rcm", "rm"],
    ["lm", "lst"],
    ["lcm", "lst"],
    ["rcm", "rst"],
    ["rm", "rst"],
    ["lst", "rst"],
  ],
  "4-1-2-1-2": [
    ["gk", "lcb"],
    ["gk", "rcb"],
    ["lb", "lcb"],
    ["lcb", "rcb"],
    ["rcb", "rb"],
    ["lcb", "cdm"],
    ["rcb", "cdm"],
    ["lb", "lcm"],
    ["rb", "rcm"],
    ["cdm", "lcm"],
    ["cdm", "rcm"],
    ["lcm", "cam"],
    ["rcm", "cam"],
    ["lcm", "lst"],
    ["cam", "lst"],
    ["cam", "rst"],
    ["rcm", "rst"],
    ["lst", "rst"],
  ],
};

/** How well a player fits a slot drawn as `position`. */
export function positionFit(player: ChemPlayer, position: string): PositionFit {
  if (player.positions.includes(position)) return "natural";
  const related = RELATED[position] ?? [];
  return player.positions.some((p) => related.includes(p)) ? "near" : "off";
}

/** 0–3: one point each for the same nation, league and club. */
export function linkStrength(a: ChemPlayer, b: ChemPlayer): number {
  return Number(a.nation === b.nation) + Number(a.league === b.league) + Number(a.club === b.club);
}

/**
 * Chemistry of a squad. `slots` are the formation's slots (any order) with their players. An
 * unknown formation has no links, so its players score on position alone.
 */
export function calcChemistry(formation: string, slots: readonly ChemSlot[]): Chemistry {
  const byId = new Map(slots.map((slot) => [slot.id, slot]));
  const pairs = (FORMATION_LINKS[formation] ?? []).filter(([a, b]) => byId.has(a) && byId.has(b));

  const links: ChemLink[] = [];
  const linkSum = new Map<string, number>();
  const neighbours = new Map<string, number>();
  const add = (map: Map<string, number>, id: string, n: number) =>
    map.set(id, (map.get(id) ?? 0) + n);

  for (const [from, to] of pairs) {
    add(neighbours, from, 1);
    add(neighbours, to, 1);
    const a = byId.get(from)?.player;
    const b = byId.get(to)?.player;
    if (!a || !b) continue;
    const strength = linkStrength(a, b);
    links.push({ from, to, strength });
    add(linkSum, from, strength);
    add(linkSum, to, strength);
  }

  const result: Record<string, SlotChemistry> = {};
  let total = 0;
  for (const slot of slots) {
    if (!slot.player) continue;
    const fit = positionFit(slot.player, slot.position);
    const count = neighbours.get(slot.id) ?? 0;
    const average = count > 0 ? (linkSum.get(slot.id) ?? 0) / count : 0;
    const linkPoints = average >= 1.5 ? 2 : average >= 0.75 ? 1 : 0;
    const points =
      fit === "off" ? 0 : Math.min(MAX_PLAYER_CHEMISTRY, linkPoints + Number(fit === "natural"));
    result[slot.id] = { points, fit };
    total += points;
  }

  return { total, slots: result, links };
}

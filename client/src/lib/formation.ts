import type { PitchSlot, Position, PositionGroup, SquadPlayers } from "@/types";

/** Same list and order as the server's `FORMATIONS` (squads/squad.constants.ts). */
export const FORMATIONS = ["4-3-3", "4-4-2", "4-2-3-1", "3-5-2", "4-1-2-1-2"] as const;
export type Formation = (typeof FORMATIONS)[number];

export const DEFAULT_FORMATION: Formation = "4-3-3";

export const isFormation = (value: string): value is Formation =>
  (FORMATIONS as readonly string[]).includes(value);

/** What each slot id means. A slot id means the same thing in every formation that uses it. */
const SLOT_INFO: Record<string, { label: string; posCode: Position }> = {
  gk: { label: "Goalkeeper", posCode: "GK" },
  lb: { label: "Left Back", posCode: "LB" },
  lcb: { label: "Left Centre Back", posCode: "CB" },
  cb: { label: "Centre Back", posCode: "CB" },
  rcb: { label: "Right Centre Back", posCode: "CB" },
  rb: { label: "Right Back", posCode: "RB" },
  lcdm: { label: "Left Defensive Mid", posCode: "CDM" },
  cdm: { label: "Defensive Mid", posCode: "CDM" },
  rcdm: { label: "Right Defensive Mid", posCode: "CDM" },
  lm: { label: "Left Mid", posCode: "LM" },
  lcm: { label: "Left Centre Mid", posCode: "CM" },
  cm: { label: "Centre Mid", posCode: "CM" },
  rcm: { label: "Right Centre Mid", posCode: "CM" },
  rm: { label: "Right Mid", posCode: "RM" },
  lam: { label: "Left Attacking Mid", posCode: "CAM" },
  cam: { label: "Attacking Mid", posCode: "CAM" },
  ram: { label: "Right Attacking Mid", posCode: "CAM" },
  lw: { label: "Left Wing", posCode: "LW" },
  rw: { label: "Right Wing", posCode: "RW" },
  st: { label: "Striker", posCode: "ST" },
  lst: { label: "Left Striker", posCode: "ST" },
  rst: { label: "Right Striker", posCode: "ST" },
};

/** The line a drawn position belongs to, which is what the picker filters by. */
const GROUP: Record<Position, PositionGroup> = {
  GK: "GK",
  LB: "DEF",
  LWB: "DEF",
  CB: "DEF",
  RB: "DEF",
  RWB: "DEF",
  CDM: "MID",
  CM: "MID",
  CAM: "MID",
  LM: "MID",
  RM: "MID",
  LW: "FWD",
  RW: "FWD",
  CF: "FWD",
  ST: "FWD",
};

/** The line (GK/DEF/MID/FWD) a position belongs to. */
export const positionGroup = (position: Position): PositionGroup => GROUP[position];

/** A slot at `x`/`y` (see `PitchSlot` for the axes). */
const spot = (id: string, x: number, y: number): PitchSlot => {
  const { label, posCode } = SLOT_INFO[id];
  return { id, label, posCode, category: GROUP[posCode], x, y };
};

const GK = spot("gk", 50, 100);
const BACK_FOUR = [spot("lb", 9, 72), spot("lcb", 35, 78), spot("rcb", 65, 78), spot("rb", 91, 72)];

/**
 * Every formation's slots and where they sit, keeper → attack, left → right (the server's order).
 * Slot ids and positions must match the server's `FORMATION_SLOTS`; `formation.test.ts` checks.
 */
export const FORMATION_SLOTS: Record<Formation, readonly PitchSlot[]> = {
  "4-3-3": [
    GK,
    ...BACK_FOUR,
    spot("lcm", 24, 44),
    spot("cm", 50, 50),
    spot("rcm", 76, 44),
    spot("lw", 14, 12),
    spot("st", 50, 0),
    spot("rw", 86, 12),
  ],
  "4-4-2": [
    GK,
    ...BACK_FOUR,
    spot("lm", 9, 38),
    spot("lcm", 35, 46),
    spot("rcm", 65, 46),
    spot("rm", 91, 38),
    spot("lst", 33, 4),
    spot("rst", 67, 4),
  ],
  "4-2-3-1": [
    GK,
    ...BACK_FOUR,
    spot("lcdm", 33, 50),
    spot("rcdm", 67, 50),
    spot("lam", 14, 24),
    spot("cam", 50, 28),
    spot("ram", 86, 24),
    spot("st", 50, 0),
  ],
  "3-5-2": [
    GK,
    spot("lcb", 22, 74),
    spot("cb", 50, 76),
    spot("rcb", 78, 74),
    spot("lm", 8, 36),
    spot("lcm", 30, 40),
    spot("cdm", 50, 50),
    spot("rcm", 70, 40),
    spot("rm", 92, 36),
    spot("lst", 33, 4),
    spot("rst", 67, 4),
  ],
  "4-1-2-1-2": [
    GK,
    ...BACK_FOUR,
    spot("cdm", 50, 54),
    spot("lcm", 20, 40),
    spot("rcm", 80, 40),
    spot("cam", 50, 26),
    spot("lst", 30, 2),
    spot("rst", 70, 2),
  ],
};

/** A saved squad's slots; an unknown formation falls back to the default. */
export const formationSlots = (formation: string): readonly PitchSlot[] =>
  FORMATION_SLOTS[isFormation(formation) ? formation : DEFAULT_FORMATION];

/**
 * Moves the picks onto another formation without dropping anyone. Players whose slot id exists in
 * the new formation stay put. The rest fill the free slots in order (keeper → attack, left →
 * right), taking a free slot in their own line (DEF/MID/FWD) first when there is one.
 */
export function remapPicks(picks: SquadPlayers, from: Formation, to: Formation): SquadPlayers {
  const target = FORMATION_SLOTS[to];
  const targetIds = new Set(target.map((s) => s.id));
  const result: SquadPlayers = {};
  const moving: { category: PositionGroup; player: SquadPlayers[string] }[] = [];

  for (const slot of FORMATION_SLOTS[from]) {
    const player = picks[slot.id];
    if (!player) continue;
    if (targetIds.has(slot.id)) result[slot.id] = player;
    else moving.push({ category: slot.category, player });
  }

  const free = target.filter((s) => !result[s.id]);
  for (const { category, player } of moving) {
    const sameLine = free.findIndex((s) => s.category === category);
    const [slot] = free.splice(Math.max(sameLine, 0), 1);
    result[slot.id] = player;
  }
  return result;
}

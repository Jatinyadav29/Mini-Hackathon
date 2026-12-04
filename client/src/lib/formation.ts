import type { PitchSlot, PositionGroup } from "@/types";

/** One horizontal line of the formation, e.g. the back four. */
export interface FormationLine {
  line: PositionGroup;
  slots: PitchSlot[];
}

/** 4-3-3, listed from the top of the pitch (attack) to the bottom (keeper). Ids match the server. */
export const FORMATION_433: FormationLine[] = [
  {
    line: "FWD",
    slots: [
      { id: "lw", label: "Left Wing", category: "FWD", posCode: "LW" },
      { id: "st", label: "Striker", category: "FWD", posCode: "ST" },
      { id: "rw", label: "Right Wing", category: "FWD", posCode: "RW" },
    ],
  },
  {
    line: "MID",
    slots: [
      { id: "lcm", label: "Left Mid", category: "MID", posCode: "CM" },
      { id: "cm", label: "Central Mid", category: "MID", posCode: "CAM" },
      { id: "rcm", label: "Right Mid", category: "MID", posCode: "CM" },
    ],
  },
  {
    line: "DEF",
    slots: [
      { id: "lb", label: "Left Back", category: "DEF", posCode: "LB" },
      { id: "lcb", label: "Center Back 1", category: "DEF", posCode: "CB" },
      { id: "rcb", label: "Center Back 2", category: "DEF", posCode: "CB" },
      { id: "rb", label: "Right Back", category: "DEF", posCode: "RB" },
    ],
  },
  {
    line: "GK",
    slots: [{ id: "gk", label: "Goalkeeper", category: "GK", posCode: "GK" }],
  },
];

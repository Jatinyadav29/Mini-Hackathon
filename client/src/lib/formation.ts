import type { PitchSlot, PlayerPosition } from "@/types";

/** One horizontal line of the formation, e.g. the back four. */
export interface FormationLine {
  line: PlayerPosition;
  slots: PitchSlot[];
}

/** 4-3-3, listed from the top of the pitch (attack) to the bottom (keeper). */
export const FORMATION_433: FormationLine[] = [
  {
    line: "FWD",
    slots: [
      { id: "slot_lw", label: "Left Wing", category: "FWD", posCode: "LW" },
      { id: "slot_st", label: "Striker", category: "FWD", posCode: "ST" },
      { id: "slot_rw", label: "Right Wing", category: "FWD", posCode: "RW" },
    ],
  },
  {
    line: "MID",
    slots: [
      { id: "slot_cm1", label: "Left Mid", category: "MID", posCode: "CM" },
      { id: "slot_cm2", label: "Central Mid", category: "MID", posCode: "CAM" },
      { id: "slot_cam", label: "Right Mid", category: "MID", posCode: "CM" },
    ],
  },
  {
    line: "DEF",
    slots: [
      { id: "slot_lb", label: "Left Back", category: "DEF", posCode: "LB" },
      { id: "slot_cb1", label: "Center Back 1", category: "DEF", posCode: "CB" },
      { id: "slot_cb2", label: "Center Back 2", category: "DEF", posCode: "CB" },
      { id: "slot_rb", label: "Right Back", category: "DEF", posCode: "RB" },
    ],
  },
  {
    line: "GK",
    slots: [{ id: "slot_gk", label: "Goalkeeper", category: "GK", posCode: "GK" }],
  },
];

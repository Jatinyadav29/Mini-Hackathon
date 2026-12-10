import type { Position } from "../../players/player.constants.js";
import { box, text, type OgNode } from "./node.js";
import { brand, frame, label, playerChip, readout, surname, type OgPlayer } from "./parts.js";
import { COLOR, FONT, RANK_COLOR, squadRank } from "./theme.js";

export interface SquadImageSlot {
  slotId: string;
  position: Position;
  player: OgPlayer | null;
  captain: boolean;
}

export interface SquadImageData {
  name: string;
  owner: string;
  formation: string;
  ovr: number;
  chemistry: number;
  maxChemistry: number;
  /** Budget squads: what the XI cost and the cap. */
  budget: { cost: number; cap: number } | null;
  /** Keeper → attack, left → right (`FORMATION_SLOTS` order). */
  slots: SquadImageSlot[];
}

/** Pitch rows from the keeper up. Slots keep their formation order (left → right) in a row. */
const ROW: Record<Position, number> = {
  GK: 0,
  CB: 1,
  LB: 1,
  RB: 1,
  LWB: 1,
  RWB: 1,
  CDM: 2,
  CM: 3,
  LM: 3,
  RM: 3,
  CAM: 4,
  LW: 5,
  RW: 5,
  CF: 5,
  ST: 5,
};

/** The slots grouped into pitch rows, attack first (top of the image), empty rows dropped. */
export function pitchRows(slots: readonly SquadImageSlot[]) {
  const rows: SquadImageSlot[][] = [];
  for (const slot of slots) (rows[ROW[slot.position]] ??= []).push(slot);
  return rows.filter(Boolean).reverse();
}

const PITCH_W = 620;
const PITCH_H = 558;
const CHIP = 62;

function pitchLines() {
  const line = `2px solid ${COLOR.line}`;
  const abs = { position: "absolute" } as const;
  return [
    box({ ...abs, left: 0, right: 0, top: PITCH_H / 2 - 1, height: 0, borderTop: line }),
    box({
      ...abs,
      left: PITCH_W / 2 - 70,
      top: PITCH_H / 2 - 70,
      width: 140,
      height: 140,
      borderRadius: 140,
      border: line,
    }),
    box({ ...abs, left: 170, right: 170, top: -2, height: 90, border: line }),
    box({ ...abs, left: 170, right: 170, bottom: -2, height: 90, border: line }),
  ];
}

function slotChip(slot: SquadImageSlot): OgNode {
  if (!slot.player) {
    return box(
      { flexDirection: "column", alignItems: "center", width: 112 },
      box(
        {
          width: CHIP,
          height: CHIP,
          borderRadius: CHIP,
          border: `3px dashed ${COLOR.edge}`,
          alignItems: "center",
          justifyContent: "center",
        },
        label(slot.position, { fontSize: 20 }),
      ),
    );
  }
  const nameRow = box(
    { marginTop: 4, alignItems: "center", gap: 5 },
    slot.captain
      ? text(
          {
            width: 20,
            height: 20,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: COLOR.volt,
            color: COLOR.voltInk,
            fontFamily: FONT.display,
            fontWeight: 800,
            fontSize: 15,
          },
          "C",
        )
      : null,
    text(
      {
        fontFamily: FONT.display,
        fontWeight: 700,
        fontSize: 21,
        textTransform: "uppercase",
        maxWidth: 104,
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
      },
      surname(slot.player.name),
    ),
  );
  return box(
    { flexDirection: "column", alignItems: "center", width: 112 },
    playerChip(slot.player, CHIP, nameRow),
  );
}

/** 1200×630: name, maker and readouts on the left, the XI on a pitch on the right. */
export function squadImage(data: SquadImageData): OgNode {
  const rank = squadRank(data.ovr);
  const nameSize = data.name.length > 22 ? 58 : data.name.length > 14 ? 72 : 88;
  const captain = data.slots.find((slot) => slot.captain && slot.player)?.player;

  const left = box(
    { flexDirection: "column", width: 470, height: "100%", justifyContent: "space-between" },
    box(
      { flexDirection: "column", gap: 18 },
      brand(),
      text(
        {
          fontFamily: FONT.display,
          fontWeight: 800,
          fontSize: nameSize,
          lineHeight: 0.95,
          textTransform: "uppercase",
          letterSpacing: -1,
          marginTop: 12,
        },
        data.name,
      ),
      text({ fontSize: 28, fontWeight: 500, color: COLOR.dim }, `by ${data.owner}`),
    ),
    box(
      { flexDirection: "column", gap: 26 },
      box(
        { gap: 40 },
        readout("OVR", String(data.ovr), RANK_COLOR[rank]),
        readout("Chem", `${data.chemistry}/${data.maxChemistry}`),
        readout("Shape", data.formation),
      ),
      data.budget
        ? label(
            `Budget · ${data.budget.cost.toLocaleString("en")} / ${data.budget.cap.toLocaleString("en")} coins`,
            {
              color: COLOR.fg,
            },
          )
        : null,
      captain ? label(`Captain · ${captain.name}`, { color: COLOR.fg }) : null,
    ),
  );

  const pitch = box(
    {
      position: "relative",
      width: PITCH_W,
      height: PITCH_H,
      flexDirection: "column",
      justifyContent: "space-around",
      padding: "6px 0",
      borderRadius: 18,
      border: `2px solid ${COLOR.edge}`,
      backgroundColor: COLOR.surface,
      backgroundImage: `linear-gradient(180deg, rgba(42, 99, 246, 0.18), rgba(12, 20, 40, 0) 60%)`,
      overflow: "hidden",
    },
    ...pitchLines(),
    ...pitchRows(data.slots).map((row) =>
      box({ justifyContent: "space-evenly", width: "100%" }, ...row.map(slotChip)),
    ),
  );

  return frame(
    { padding: "36px 36px 36px 56px", justifyContent: "space-between", alignItems: "center" },
    left,
    pitch,
  );
}

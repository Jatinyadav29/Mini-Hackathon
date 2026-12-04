import { z } from "zod";
import { SQUAD_VISIBILITIES, FORMATIONS } from "../squads/squad.constants.js";

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Must be a valid id");
const slotId = z.string().trim().min(1).max(20);

export const draftParamsSchema = z.object({ id: objectId });

/** The captain is placed in `slotId` of `formation`; the client suggests the best-fitting slot. */
export const captainSchema = z.strictObject({
  playerId: objectId,
  formation: z.enum(FORMATIONS),
  slotId,
});

export const openSlotSchema = z.strictObject({ slotId });

export const pickSchema = z.strictObject({ slotId, playerId: objectId });

export const finishSchema = z.strictObject({
  name: z.string().trim().min(1, "Name is required").max(40),
  visibility: z.enum(SQUAD_VISIBILITIES).default("private"),
});

export type CaptainBody = z.output<typeof captainSchema>;
export type OpenSlotBody = z.output<typeof openSlotSchema>;
export type PickBody = z.output<typeof pickSchema>;
export type FinishBody = z.output<typeof finishSchema>;

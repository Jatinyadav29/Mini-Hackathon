import { z } from "zod";
import { FORMATIONS, SQUAD_SIZE, SQUAD_VISIBILITIES } from "./squad.constants.js";

/** Lower-cased once here, so the duplicate check and the services compare ids as plain strings. */
const objectId = z
  .string()
  .regex(/^[a-f0-9]{24}$/i, "Must be a valid id")
  .transform((id) => id.toLowerCase());

const slotsSchema = z
  .array(z.strictObject({ slotId: z.string().trim().min(1).max(20), player: objectId }))
  .max(SQUAD_SIZE, `A squad holds at most ${SQUAD_SIZE} players`)
  .superRefine((slots, ctx) => {
    const seenSlots = new Set<string>();
    const seenPlayers = new Set<string>();
    slots.forEach(({ slotId, player }, i) => {
      if (seenSlots.has(slotId)) {
        ctx.addIssue({ code: "custom", message: "Slot used twice", path: [i, "slotId"] });
      }
      if (seenPlayers.has(player)) {
        ctx.addIssue({ code: "custom", message: "Player picked twice", path: [i, "player"] });
      }
      seenSlots.add(slotId);
      seenPlayers.add(player);
    });
  });

const fields = {
  name: z.string().trim().min(1, "Name is required").max(40),
  formation: z.enum(FORMATIONS),
  /** Filled slots only. Whether each slotId fits the formation is checked by the service. */
  slots: slotsSchema,
  visibility: z.enum(SQUAD_VISIBILITIES),
};

/** `ovr`, `chemistry`, `mode`, `likesCount`, `owner` are server-owned: unknown keys are rejected. */
export const createSquadSchema = z.strictObject({
  ...fields,
  slots: fields.slots.default([]),
  visibility: fields.visibility.default("private"),
});

export const updateSquadSchema = z
  .strictObject(fields)
  .partial()
  .refine((body) => Object.keys(body).length > 0, { message: "Nothing to update" });

export type CreateSquadBody = z.output<typeof createSquadSchema>;
export type UpdateSquadBody = z.output<typeof updateSquadSchema>;

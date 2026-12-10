import { z } from "zod";
import {
  BUDGET_CAPS,
  FORMATIONS,
  SQUAD_CARD_THEMES,
  SQUAD_SIZE,
  SQUAD_VISIBILITIES,
} from "./squad.constants.js";

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Must be a valid id");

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
      if (seenPlayers.has(player.toLowerCase())) {
        ctx.addIssue({ code: "custom", message: "Player picked twice", path: [i, "player"] });
      }
      seenSlots.add(slotId);
      seenPlayers.add(player.toLowerCase());
    });
  });

const fields = {
  name: z.string().trim().min(1, "Name is required").max(40),
  formation: z.enum(FORMATIONS),
  /** Filled slots only. Whether each slotId fits the formation is checked by the service. */
  slots: slotsSchema,
  visibility: z.enum(SQUAD_VISIBILITIES),
  cardTheme: z.enum(SQUAD_CARD_THEMES),
  /** A filled slot's id (checked by the service); `null` clears the captain. */
  captainSlot: z.string().trim().min(1).max(20).nullable(),
};

/**
 * `ovr`, `chemistry`, `cost`, `mode`, the counts, `remixedFrom` and `owner` are server-owned:
 * unknown keys are rejected. Sending `budget` (one of `BUDGET_CAPS`) makes a budget-mode squad.
 */
export const createSquadSchema = z.strictObject({
  ...fields,
  slots: fields.slots.default([]),
  visibility: fields.visibility.default("private"),
  cardTheme: fields.cardTheme.default("auto"),
  captainSlot: fields.captainSlot.optional(),
  budget: z
    .literal(BUDGET_CAPS, { error: `Budget must be one of ${BUDGET_CAPS.join(", ")}` })
    .optional(),
});

/** A remix is always a free-mode squad (DECISIONS 052), so it takes no budget. */
export const remixSquadSchema = createSquadSchema.omit({ budget: true });

export const updateSquadSchema = z
  .strictObject(fields)
  .partial()
  .refine((body) => Object.keys(body).length > 0, { message: "Nothing to update" });

export type CreateSquadBody = z.output<typeof createSquadSchema>;
export type RemixSquadBody = z.output<typeof remixSquadSchema>;
export type UpdateSquadBody = z.output<typeof updateSquadSchema>;
export type SlotInput = z.output<typeof slotsSchema>[number];

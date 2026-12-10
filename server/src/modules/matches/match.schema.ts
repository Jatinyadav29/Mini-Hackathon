import { z } from "zod";

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Must be a valid id");

export const matchParamsSchema = z.object({ id: objectId });

export const playMatchSchema = z.object({
  /** One of the caller's squads. */
  home: objectId,
  /** Any squad the caller can see (their own or a public one), or `random` for matchmaking. */
  away: z.union([objectId, z.literal("random")]),
});

export type PlayMatchBody = z.output<typeof playMatchSchema>;

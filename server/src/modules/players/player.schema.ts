import { Types } from "mongoose";
import { z } from "zod";
import { PLAYERS_PAGE_SIZE, POSITION_GROUPS, POSITIONS, toSearchName } from "./player.constants.js";

/** Query strings send `?nation=` for "no filter"; treat empty values as absent. */
function optional<T extends z.ZodType>(schema: T) {
  return z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
}

const rating = z.coerce.number().int().min(1).max(99);

/** Where the previous page ended: the last player's rating and id. */
export interface PlayerCursor {
  rating: number;
  id: Types.ObjectId;
}

export function encodeCursor({ rating, id }: PlayerCursor): string {
  return Buffer.from(`${rating}:${id.toHexString()}`).toString("base64url");
}

const cursor = z.string().transform((value, ctx): PlayerCursor => {
  const [ratingPart, idPart] = Buffer.from(value, "base64url").toString().split(":");
  const parsedRating = Number(ratingPart);
  if (!Number.isInteger(parsedRating) || !idPart || !/^[a-f0-9]{24}$/.test(idPart)) {
    ctx.addIssue({ code: "custom", message: "Invalid cursor" });
    return z.NEVER;
  }
  return { rating: parsedRating, id: new Types.ObjectId(idPart) };
});

export const listPlayersQuerySchema = z
  .object({
    /** A detailed position (`CB`) or a group (`DEF`). Matches any of a player's positions. */
    position: optional(z.enum([...new Set([...POSITIONS, ...POSITION_GROUPS])])),
    nation: optional(z.string().trim().max(60)),
    league: optional(z.string().trim().max(60)),
    minRating: optional(rating),
    maxRating: optional(rating),
    /** Budget mode: only players costing at most this many coins. */
    maxPrice: optional(z.coerce.number().int().min(0).max(100_000)),
    /** Matches the start of any word in the name, ignoring case and accents. */
    q: optional(
      z
        .string()
        .max(50)
        .transform(toSearchName)
        .pipe(z.string().min(1, "Search needs a letter or digit")),
    ),
    cursor: optional(cursor),
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(PLAYERS_PAGE_SIZE.max)
      .default(PLAYERS_PAGE_SIZE.default),
  })
  .refine(
    ({ minRating, maxRating }) =>
      minRating === undefined || maxRating === undefined || minRating <= maxRating,
    { message: "minRating must be ≤ maxRating", path: ["minRating"] },
  );

export type ListPlayersQuery = z.output<typeof listPlayersQuerySchema>;

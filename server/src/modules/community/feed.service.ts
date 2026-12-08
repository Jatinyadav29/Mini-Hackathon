import type { QueryFilter } from "mongoose";
import { SquadModel, type Squad } from "../squads/squad.model.js";
import { SQUAD_POPULATE } from "../squads/squads.service.js";
import { encodeFeedCursor, type FeedQuery } from "./community.schema.js";

/**
 * Public squads with at least one player, newest first (`new`) or most liked first (`likes`,
 * ties newest first), a page at a time with a keyset cursor.
 */
export async function listPublicSquads({ sort, cursor, limit }: FeedQuery) {
  const filter: QueryFilter<Squad> = { visibility: "public", "slots.0": { $exists: true } };
  if (cursor) {
    filter.$or =
      sort === "likes"
        ? [
            { likesCount: { $lt: cursor.likes } },
            { likesCount: cursor.likes, _id: { $lt: cursor.id } },
          ]
        : [{ _id: { $lt: cursor.id } }];
  }

  const squads = await SquadModel.find(filter)
    .sort(sort === "likes" ? { likesCount: -1, _id: -1 } : { _id: -1 })
    .limit(limit + 1)
    .populate(SQUAD_POPULATE);

  const hasMore = squads.length > limit;
  const page = hasMore ? squads.slice(0, limit) : squads;
  const last = page.at(-1);
  return {
    squads: page,
    nextCursor: hasMore && last ? encodeFeedCursor({ likes: last.likesCount, id: last._id }) : null,
  };
}

import type { QueryFilter } from "mongoose";
import { AppError } from "../../lib/AppError.js";
import {
  POSITION_GROUPS,
  POSITIONS,
  positionGroup,
  type Position,
  type PositionGroup,
} from "./player.constants.js";
import { PlayerModel, type Player, type PlayerDocument } from "./player.model.js";
import { encodeCursor, type ListPlayersQuery } from "./player.schema.js";

export interface PlayerPage {
  players: PlayerDocument[];
  nextCursor: string | null;
}

function isGroup(value: string): value is PositionGroup {
  return (POSITION_GROUPS as readonly string[]).includes(value);
}

/** `DEF` → every defensive position. `GK` is both a position and a group, same result. */
function positionsFor(position: Position | PositionGroup): Position[] {
  if (!isGroup(position)) return [position];
  return POSITIONS.filter((candidate) => positionGroup(candidate) === position);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Highest rated first, keyset-paginated on (rating, _id). */
export async function listPlayers(query: ListPlayersQuery): Promise<PlayerPage> {
  const filters: QueryFilter<Player>[] = [];

  if (query.position) filters.push({ positions: { $in: positionsFor(query.position) } });
  if (query.nation) filters.push({ nation: query.nation });
  if (query.league) filters.push({ league: query.league });
  if (query.minRating !== undefined || query.maxRating !== undefined) {
    filters.push({
      rating: {
        ...(query.minRating !== undefined && { $gte: query.minRating }),
        ...(query.maxRating !== undefined && { $lte: query.maxRating }),
      },
    });
  }
  if (query.maxPrice !== undefined) filters.push({ price: { $lte: query.maxPrice } });
  // `q` is already folded by the schema, so it only holds [a-z0-9 ]; escaping is belt and braces.
  if (query.q) filters.push({ searchName: new RegExp(`(?:^| )${escapeRegExp(query.q)}`) });
  if (query.cursor) {
    const { rating, id } = query.cursor;
    filters.push({ $or: [{ rating: { $lt: rating } }, { rating, _id: { $lt: id } }] });
  }

  const players = await PlayerModel.find(filters.length > 0 ? { $and: filters } : {})
    .sort({ rating: -1, _id: -1 })
    .limit(query.limit + 1);

  const hasMore = players.length > query.limit;
  const page = hasMore ? players.slice(0, query.limit) : players;
  const last = page.at(-1);

  return {
    players: page,
    nextCursor: hasMore && last ? encodeCursor({ rating: last.rating, id: last._id }) : null,
  };
}

export async function getPlayer(id: string): Promise<PlayerDocument> {
  const player = await PlayerModel.findById(id);
  if (!player) throw AppError.notFound("Player not found");
  return player;
}

import type { PipelineStage } from "mongoose";
import { LikeModel } from "../community/like.model.js";
import { SquadModel, type Squad } from "../squads/squad.model.js";
import { SQUAD_POPULATE } from "../squads/squads.service.js";
import { WEEK_MS, type LeaderboardSort } from "./leaderboard.constants.js";
import type { LeaderboardQuery } from "./leaderboard.schema.js";

type SquadRow = Squad & { _id: unknown; score: number };

/** Public squads with at least one player: the same rule as the community feed. */
const ON_SHOW = { visibility: "public", "slots.0": { $exists: true } };

/** Ties on the score go to the better squad, then the newer one, so the order never shuffles. */
const SQUAD_ORDER: Record<LeaderboardSort, Record<string, 1 | -1>> = {
  likes: { likesCount: -1, ovr: -1, _id: -1 },
  ovr: { ovr: -1, chemistry: -1, likesCount: -1, _id: -1 },
  chemistry: { chemistry: -1, ovr: -1, likesCount: -1, _id: -1 },
};

const SCORE_FIELD: Record<LeaderboardSort, keyof Squad> = {
  likes: "likesCount",
  ovr: "ovr",
  chemistry: "chemistry",
};

/**
 * Weekly likes: the likes squads received in the window, counted from the Like collection
 * (likes given earlier, or taken back, don't count), joined to the squads still on show.
 */
function weeklyLikesPipeline(since: Date, limit: number): PipelineStage[] {
  return [
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: "$squad", score: { $sum: 1 } } },
    {
      $lookup: {
        from: SquadModel.collection.collectionName,
        localField: "_id",
        foreignField: "_id",
        as: "squad",
      },
    },
    { $unwind: "$squad" },
    { $match: { "squad.visibility": "public", "squad.slots.0": { $exists: true } } },
    { $sort: { score: -1, "squad.ovr": -1, _id: -1 } },
    { $limit: limit },
    { $replaceWith: { $mergeObjects: ["$squad", { score: "$score" }] } },
  ];
}

/** OVR, chemistry and all-time likes come straight off the squad; `week` = made in the window. */
function squadPipeline(
  sort: LeaderboardSort,
  since: Date | undefined,
  limit: number,
): PipelineStage[] {
  const field = SCORE_FIELD[sort];
  return [
    {
      $match: {
        ...ON_SHOW,
        ...(since && { createdAt: { $gte: since } }),
        // A likes board lists liked squads only; a row of zeros ranks nothing.
        ...(sort === "likes" && { likesCount: { $gt: 0 } }),
      },
    },
    { $sort: SQUAD_ORDER[sort] },
    { $limit: limit },
    { $addFields: { score: `$${field}` } },
  ];
}

/** Standard competition ranks: equal scores share a rank and the next rank skips (1, 2, 2, 4). */
export function competitionRanks(scores: readonly number[]): number[] {
  const ranks: number[] = [];
  let previous: number | undefined;
  scores.forEach((score, i) => {
    ranks.push(score === previous ? (ranks.at(-1) ?? i + 1) : i + 1);
    previous = score;
  });
  return ranks;
}

/**
 * The top squads for a period and sort: `{ rank, score, squad }` with the squad populated and
 * serialised like everywhere else, so the result can go to Redis as JSON as it is.
 */
export async function getLeaderboard({ period, sort, limit }: LeaderboardQuery, now = Date.now()) {
  const since = period === "week" ? new Date(now - WEEK_MS) : undefined;
  const rows =
    sort === "likes" && since
      ? await LikeModel.aggregate<SquadRow>(weeklyLikesPipeline(since, limit))
      : await SquadModel.aggregate<SquadRow>(squadPipeline(sort, since, limit));

  const scores = rows.map((row) => row.score);
  const squads = rows.map(({ score: _score, ...squad }) => SquadModel.hydrate(squad));
  await SquadModel.populate(squads, SQUAD_POPULATE);

  const ranks = competitionRanks(scores);
  return {
    entries: squads.map((squad, i) => ({
      rank: ranks[i] ?? i + 1,
      score: scores[i] ?? 0,
      squad: squad.toJSON(),
    })),
    generatedAt: new Date(now).toISOString(),
  };
}

export type Leaderboard = Awaited<ReturnType<typeof getLeaderboard>>;

import { Router, type RequestHandler } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import type { Cache } from "../../lib/cache.js";
import { validate } from "../../middleware/validate.js";
import { LEADERBOARD_TTL_SECONDS } from "./leaderboard.constants.js";
import { leaderboardQuerySchema, type LeaderboardQuery } from "./leaderboard.schema.js";
import { getLeaderboard, type Leaderboard } from "./leaderboard.service.js";

type LeaderboardBody = ApiSuccess<
  Leaderboard["entries"],
  LeaderboardQuery & { generatedAt: string }
>;

/**
 * `GET /leaderboard`: open to everyone, and the same for everyone, so each period + sort + limit
 * is worked out once a minute and served from the cache in between.
 */
export function createLeaderboardRouter(cache: Cache) {
  const router = Router();

  const board: RequestHandler<
    Record<string, string>,
    LeaderboardBody,
    unknown,
    LeaderboardQuery
  > = async (req, res) => {
    const { period, sort, limit } = req.query;
    const { entries, generatedAt } = await cache.wrap(
      `leaderboard:v1:${period}:${sort}:${limit}`,
      LEADERBOARD_TTL_SECONDS,
      () => getLeaderboard(req.query),
    );
    res.json({ data: entries, meta: { period, sort, limit, generatedAt } });
  };

  router.get("/", validate({ query: leaderboardQuerySchema }), board);
  return router;
}

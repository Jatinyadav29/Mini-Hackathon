import { createCoachRouter } from "./modules/coach/coach.routes.js";
import { Router } from "express";
import type { Cache } from "./lib/cache.js";
import type { Mailer } from "./lib/mailer.js";
import type { Limiter } from "./middleware/rateLimit.js";
import { createAuthRouter } from "./modules/auth/auth.routes.js";
import type { GoogleStrategyInstance } from "./modules/auth/google/google.strategy.js";
import { createCommunityRouter } from "./modules/community/community.routes.js";
import { draftsRouter } from "./modules/drafts/drafts.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { createLeaderboardRouter } from "./modules/leaderboard/leaderboard.routes.js";
import { createMatchesRouter } from "./modules/matches/matches.routes.js";
import { metaRouter } from "./modules/meta/meta.routes.js";
import { playersRouter } from "./modules/players/players.routes.js";
import { squadsRouter } from "./modules/squads/squads.routes.js";

/** Everything under `/api/v1`. Each module exports its own router. */
export function createApiRouter({
  limit,
  cache,
  mailer,
  googleStrategy,
}: {
  limit: Limiter;
  cache: Cache;
  mailer: Mailer;
  googleStrategy: GoogleStrategyInstance | null;
}) {
  const router = Router();

  router.use("/coach", createCoachRouter(limit));
  router.use("/health", healthRouter);
  router.use("/auth", createAuthRouter(limit, mailer, googleStrategy));
  router.use("/players", playersRouter);
  router.use("/meta", metaRouter);
  // Feed, likes and comments: before the squads router so `/squads/public` isn't read as an id.
  router.use("/squads", createCommunityRouter(limit));
  router.use("/squads", squadsRouter);
  router.use("/drafts", draftsRouter);
  router.use("/leaderboard", createLeaderboardRouter(cache));
  router.use("/matches", createMatchesRouter(limit));

  return router;
}

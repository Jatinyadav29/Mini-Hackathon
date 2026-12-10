import { Router } from "express";
import type { Limiter } from "../../middleware/rateLimit.js";
import { optionalAuth, requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { MATCH_RATE_LIMIT } from "./match.constants.js";
import { matchParamsSchema, playMatchSchema } from "./match.schema.js";
import * as matches from "./matches.controller.js";

export function createMatchesRouter(limit: Limiter) {
  const router = Router();

  // `/me` before `/:id`.
  router.get("/me", requireAuth, matches.listMine);
  router.post(
    "/",
    limit("match", MATCH_RATE_LIMIT),
    requireAuth,
    validate({ body: playMatchSchema }),
    matches.play,
  );
  // Public matches open signed out (share links); private ones only for whoever played them.
  router.get("/:id", optionalAuth, validate({ params: matchParamsSchema }), matches.getById);

  return router;
}

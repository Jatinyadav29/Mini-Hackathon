import { Router } from "express";
import type { Limiter } from "../../middleware/rateLimit.js";
import { optionalAuth, requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { COMMUNITY_RATE_LIMITS } from "./community.constants.js";
import * as community from "./community.controller.js";
import {
  commentParamsSchema,
  commentsQuerySchema,
  createCommentSchema,
  feedQuerySchema,
  squadParamsSchema,
} from "./community.schema.js";

/**
 * Mounted on `/squads` before the squads router, so `/public` wins over `/:id`. Likes and
 * comments follow the squad's visibility: someone else's private squad is a 404 here too.
 */
export function createCommunityRouter(limit: Limiter) {
  const router = Router();
  const likeLimit = limit("squad-like", COMMUNITY_RATE_LIMITS.like);

  router.get("/public", validate({ query: feedQuerySchema }), community.feed);

  const params = validate({ params: squadParamsSchema });
  router.post("/:id/like", likeLimit, requireAuth, params, community.like);
  router.delete("/:id/like", likeLimit, requireAuth, params, community.unlike);

  router.get(
    "/:id/comments",
    optionalAuth,
    validate({ params: squadParamsSchema, query: commentsQuerySchema }),
    community.listComments,
  );
  router.post(
    "/:id/comments",
    limit("squad-comment", COMMUNITY_RATE_LIMITS.comment),
    requireAuth,
    validate({ params: squadParamsSchema, body: createCommentSchema }),
    community.createComment,
  );
  router.delete(
    "/:id/comments/:commentId",
    requireAuth,
    validate({ params: commentParamsSchema }),
    community.deleteComment,
  );

  return router;
}

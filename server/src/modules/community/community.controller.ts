import type { Request, RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { SquadDocument } from "../squads/squad.model.js";
import type { CommentDocument } from "./comment.model.js";
import type { CommentsQuery, CreateCommentBody, FeedQuery } from "./community.schema.js";
import * as commentsService from "./comments.service.js";
import * as feedService from "./feed.service.js";
import * as likesService from "./likes.service.js";

type Page<T> = ApiSuccess<T[], { nextCursor: string | null; limit: number }>;
type IdParams = { id: string };

export const feed: RequestHandler<
  Record<string, string>,
  Page<SquadDocument> & { meta: { sort: FeedQuery["sort"] } },
  unknown,
  FeedQuery
> = async (req, res) => {
  const { squads, nextCursor } = await feedService.listPublicSquads(req.query);
  res.json({ data: squads, meta: { nextCursor, limit: req.query.limit, sort: req.query.sort } });
};

export const like = async (
  req: Request<IdParams>,
  res: Response<ApiSuccess<likesService.LikeState>>,
) => {
  res.json({ data: await likesService.likeSquad(req.params.id, authUserId(req)) });
};

export const unlike = async (
  req: Request<IdParams>,
  res: Response<ApiSuccess<likesService.LikeState>>,
) => {
  res.json({ data: await likesService.unlikeSquad(req.params.id, authUserId(req)) });
};

export const listComments: RequestHandler<
  IdParams,
  Page<CommentDocument>,
  unknown,
  CommentsQuery
> = async (req, res) => {
  const { comments, nextCursor } = await commentsService.listComments(
    req.params.id,
    req.auth?.userId,
    req.query,
  );
  res.json({ data: comments, meta: { nextCursor, limit: req.query.limit } });
};

export const createComment = async (
  req: Request<IdParams, unknown, CreateCommentBody>,
  res: Response<ApiSuccess<CommentDocument>>,
) => {
  const comment = await commentsService.createComment(
    req.params.id,
    authUserId(req),
    req.body.body,
  );
  res.status(201).json({ data: comment });
};

export const deleteComment = async (
  req: Request<IdParams & { commentId: string }>,
  res: Response,
) => {
  await commentsService.deleteComment(req.params.id, req.params.commentId, authUserId(req));
  res.status(204).end();
};

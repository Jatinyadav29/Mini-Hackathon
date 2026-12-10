import type { Request, RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { MatchDocument } from "./match.model.js";
import type { PlayMatchBody } from "./match.schema.js";
import * as matchesService from "./matches.service.js";

type MatchBody = ApiSuccess<MatchDocument>;

export const play: RequestHandler<Record<string, string>, MatchBody, PlayMatchBody> = async (
  req,
  res,
) => {
  res.status(201).json({ data: await matchesService.playMatch(authUserId(req), req.body) });
};

export const getById = async (req: Request<{ id: string }>, res: Response<MatchBody>) => {
  res.json({ data: await matchesService.getMatch(req.params.id, req.auth?.userId) });
};

export const listMine = async (
  req: Request,
  res: Response<ApiSuccess<Awaited<ReturnType<typeof matchesService.listMine>>>>,
) => {
  res.json({ data: await matchesService.listMine(authUserId(req)) });
};

import type { Request, RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { SquadDocument } from "./squad.model.js";
import type { CreateSquadBody, RemixSquadBody, UpdateSquadBody } from "./squad.schema.js";
import * as squadsService from "./squads.service.js";

type SquadBody = ApiSuccess<SquadDocument>;

export const listMine: RequestHandler = async (req, res: Response<ApiSuccess<SquadDocument[]>>) => {
  res.json({ data: await squadsService.listMine(authUserId(req)) });
};

export const create: RequestHandler<Record<string, string>, SquadBody, CreateSquadBody> = async (
  req,
  res,
) => {
  res.status(201).json({ data: await squadsService.createSquad(authUserId(req), req.body) });
};

export const remix: RequestHandler<{ id: string }, SquadBody, RemixSquadBody> = async (
  req,
  res,
) => {
  res
    .status(201)
    .json({ data: await squadsService.remixSquad(req.params.id, authUserId(req), req.body) });
};

export const getById = async (
  req: Request<{ id: string }>,
  res: Response<ApiSuccess<Awaited<ReturnType<typeof squadsService.getSquad>>>>,
) => {
  res.json({ data: await squadsService.getSquad(req.params.id, req.auth?.userId) });
};

export const update: RequestHandler<{ id: string }, SquadBody, UpdateSquadBody> = async (
  req,
  res,
) => {
  res.json({ data: await squadsService.updateSquad(req.params.id, authUserId(req), req.body) });
};

export const remove: RequestHandler<{ id: string }> = async (req, res) => {
  await squadsService.deleteSquad(req.params.id, authUserId(req));
  res.status(204).end();
};

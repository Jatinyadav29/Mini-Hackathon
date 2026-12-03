import type { RequestHandler } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { SquadDocument } from "./squad.model.js";
import type { CreateSquadBody, UpdateSquadBody } from "./squad.schema.js";
import * as squadsService from "./squads.service.js";

type NoParams = Record<string, string>;
type IdParams = { id: string };
type SquadBody = ApiSuccess<SquadDocument>;

export const listMine: RequestHandler<NoParams, ApiSuccess<SquadDocument[]>> = async (req, res) => {
  res.json({ data: await squadsService.listMine(authUserId(req)) });
};

export const create: RequestHandler<NoParams, SquadBody, CreateSquadBody> = async (req, res) => {
  res.status(201).json({ data: await squadsService.createSquad(authUserId(req), req.body) });
};

/** Behind `optionalAuth`: `req.auth` is unset for signed-out viewers. */
export const getById: RequestHandler<IdParams, SquadBody> = async (req, res) => {
  res.json({ data: await squadsService.getSquad(req.params.id, req.auth?.userId) });
};

export const update: RequestHandler<IdParams, SquadBody, UpdateSquadBody> = async (req, res) => {
  res.json({ data: await squadsService.updateSquad(req.params.id, authUserId(req), req.body) });
};

export const remove: RequestHandler<IdParams> = async (req, res) => {
  await squadsService.deleteSquad(req.params.id, authUserId(req));
  res.status(204).end();
};

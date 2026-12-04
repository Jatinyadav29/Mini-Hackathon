import type { RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import { authUserId } from "../../middleware/requireAuth.js";
import type { SquadDocument } from "../squads/squad.model.js";
import type { DraftDocument } from "./draft.model.js";
import type { CaptainBody, FinishBody, OpenSlotBody, PickBody } from "./draft.schema.js";
import * as drafts from "./drafts.service.js";

type DraftBody = ApiSuccess<DraftDocument>;
type Params = { id: string };

export const current: RequestHandler = async (
  req,
  res: Response<ApiSuccess<DraftDocument | null>>,
) => {
  res.json({ data: await drafts.currentDraft(authUserId(req)) });
};

export const start: RequestHandler = async (req, res: Response<DraftBody>) => {
  res.status(201).json({ data: await drafts.startDraft(authUserId(req)) });
};

export const captain: RequestHandler<Params, DraftBody, CaptainBody> = async (req, res) => {
  res.json({ data: await drafts.chooseCaptain(req.params.id, authUserId(req), req.body) });
};

export const open: RequestHandler<Params, DraftBody, OpenSlotBody> = async (req, res) => {
  res.json({ data: await drafts.openSlot(req.params.id, authUserId(req), req.body) });
};

export const pick: RequestHandler<Params, DraftBody, PickBody> = async (req, res) => {
  res.json({ data: await drafts.pickPlayer(req.params.id, authUserId(req), req.body) });
};

export const finish: RequestHandler<Params, ApiSuccess<SquadDocument>, FinishBody> = async (
  req,
  res,
) => {
  res
    .status(201)
    .json({ data: await drafts.finishDraft(req.params.id, authUserId(req), req.body) });
};

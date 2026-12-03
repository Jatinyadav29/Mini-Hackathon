import type { RequestHandler, Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import type { PlayerDocument } from "./player.model.js";
import type { ListPlayersQuery } from "./player.schema.js";
import * as playersService from "./players.service.js";

type ListBody = ApiSuccess<PlayerDocument[], { nextCursor: string | null; limit: number }>;

export const list: RequestHandler<
  Record<string, string>,
  ListBody,
  unknown,
  ListPlayersQuery
> = async (req, res) => {
  const { players, nextCursor } = await playersService.listPlayers(req.query);
  res.json({ data: players, meta: { nextCursor, limit: req.query.limit } });
};

export const getById: RequestHandler<{ id: string }> = async (
  req,
  res: Response<ApiSuccess<PlayerDocument>>,
) => {
  res.json({ data: await playersService.getPlayer(req.params.id) });
};

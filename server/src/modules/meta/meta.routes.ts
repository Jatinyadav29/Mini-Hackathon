import { Router, type Response } from "express";
import type { ApiSuccess } from "../../lib/api.js";
import * as meta from "./meta.service.js";

/** Public lookup lists. The player pool only changes when the seed runs, so clients may cache. */
export const metaRouter = Router();

const CACHE = "public, max-age=600";

metaRouter.get("/nations", async (_req, res: Response<ApiSuccess<meta.NationOption[]>>) => {
  res.set("Cache-Control", CACHE).json({ data: await meta.listNations() });
});

metaRouter.get("/leagues", async (_req, res: Response<ApiSuccess<meta.LeagueOption[]>>) => {
  res.set("Cache-Control", CACHE).json({ data: await meta.listLeagues() });
});

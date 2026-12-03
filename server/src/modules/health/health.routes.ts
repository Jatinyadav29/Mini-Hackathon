import { Router, type Response } from "express";
import { env } from "../../config/env.js";
import type { ApiSuccess } from "../../lib/api.js";

interface Health {
  status: "ok";
  uptime: number;
  env: typeof env.NODE_ENV;
}

export const healthRouter = Router();

healthRouter.get("/", (_req, res: Response<ApiSuccess<Health>>) => {
  res.json({ data: { status: "ok", uptime: Math.round(process.uptime()), env: env.NODE_ENV } });
});

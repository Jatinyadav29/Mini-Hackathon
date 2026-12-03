import { Router } from "express";
import { authRouter } from "./modules/auth/auth.routes.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { playersRouter } from "./modules/players/players.routes.js";
import { squadsRouter } from "./modules/squads/squads.routes.js";

/** Everything under `/api/v1`. Each module exports its own router. */
export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/players", playersRouter);
apiRouter.use("/squads", squadsRouter);

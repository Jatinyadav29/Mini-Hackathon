import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import * as players from "./players.controller.js";
import { listPlayersQuerySchema } from "./player.schema.js";

/** Public: browsing players needs no account. */
export const playersRouter = Router();

playersRouter.get("/", validate({ query: listPlayersQuerySchema }), players.list);
// A malformed id becomes 400 INVALID_ID via the Mongo error mapping.
playersRouter.get("/:id", players.getById);

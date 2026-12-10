import { Router } from "express";
import { optionalAuth, requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import { createSquadSchema, remixSquadSchema, updateSquadSchema } from "./squad.schema.js";
import * as squads from "./squads.controller.js";

export const squadsRouter = Router();

// `/me` before `/:id`. A malformed id becomes 400 INVALID_ID via the Mongo error mapping.
squadsRouter.get("/me", requireAuth, squads.listMine);
squadsRouter.post("/", requireAuth, validate({ body: createSquadSchema }), squads.create);
// Public squads are viewable signed out (share links), private ones only by their owner.
squadsRouter.get("/:id", optionalAuth, squads.getById);
// Saves the caller's (edited) copy of a squad they can see; same body as POST / minus `budget`.
squadsRouter.post("/:id/remix", requireAuth, validate({ body: remixSquadSchema }), squads.remix);
squadsRouter.patch("/:id", requireAuth, validate({ body: updateSquadSchema }), squads.update);
squadsRouter.delete("/:id", requireAuth, squads.remove);

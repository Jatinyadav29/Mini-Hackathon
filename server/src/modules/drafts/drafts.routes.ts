import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth.js";
import { validate } from "../../middleware/validate.js";
import {
  captainSchema,
  draftParamsSchema,
  finishSchema,
  openSlotSchema,
  pickSchema,
} from "./draft.schema.js";
import * as drafts from "./drafts.controller.js";

export const draftsRouter = Router();

draftsRouter.use(requireAuth);
draftsRouter.get("/current", drafts.current);
draftsRouter.post("/", drafts.start);
draftsRouter.post(
  "/:id/captain",
  validate({ params: draftParamsSchema, body: captainSchema }),
  drafts.captain,
);
draftsRouter.post(
  "/:id/open",
  validate({ params: draftParamsSchema, body: openSlotSchema }),
  drafts.open,
);
draftsRouter.post(
  "/:id/pick",
  validate({ params: draftParamsSchema, body: pickSchema }),
  drafts.pick,
);
draftsRouter.post(
  "/:id/finish",
  validate({ params: draftParamsSchema, body: finishSchema }),
  drafts.finish,
);

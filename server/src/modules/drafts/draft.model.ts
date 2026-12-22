import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";
import { FORMATIONS } from "../squads/squad.constants.js";
import { ACTIVE_STATUSES, DRAFT_STATUSES } from "./draft.constants.js";

const playerRef = { type: Schema.Types.ObjectId, ref: "Player" } as const;

const pickSchema = new Schema(
  {
    slotId: { type: String, required: true },
    /** The pack offered for this slot, generated when the slot was opened. */
    candidates: { type: [playerRef], default: [] },
    /** Set once picked; one of `candidates`. */
    chosen: playerRef,
  },
  { _id: false },
);

/**
 * One user's run through draft mode: captain pack → formation → one pack per slot → squad.
 * Packs are drawn server-side from `seed`, stored when drawn, and never redrawn (DECISIONS 034).
 */
const draftSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: DRAFT_STATUSES, default: "captain" },
    /** Never sent to clients. */
    seed: { type: Number, required: true },
    captainCandidates: { type: [playerRef], default: [] },
    captain: playerRef,
    formation: { type: String, enum: FORMATIONS },
    /** One entry per opened slot, the captain's included. */
    picks: { type: [pickSchema], default: [] },
    /** The squad created by `finish`. */
    squad: { type: Schema.Types.ObjectId, ref: "Squad" },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, optimisticConcurrency: true, toJSON: toJSONOptions(["seed"]) },
);

// Two starts may both abandon the previous draft before either creates its replacement.
draftSchema.index(
  { owner: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ACTIVE_STATUSES } } },
);
draftSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type Draft = InferSchemaType<typeof draftSchema>;
export type DraftDocument = HydratedDocument<Draft>;
export const DraftModel = model("Draft", draftSchema);

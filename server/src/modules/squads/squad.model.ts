import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";
import { MAX_SQUAD_CHEMISTRY } from "./chemistry.js";
import {
  BUDGET_CAPS,
  FORMATIONS,
  MAX_SQUADS_PER_USER,
  SQUAD_CARD_THEMES,
  SQUAD_MODES,
  SQUAD_SIZE,
  SQUAD_VISIBILITIES,
} from "./squad.constants.js";

const slotSchema = new Schema(
  {
    /** Matches a slot id in the formation's data (e.g. "st", "lcb"). */
    slotId: { type: String, required: true, trim: true },
    player: { type: Schema.Types.ObjectId, ref: "Player", required: true },
  },
  { _id: false },
);

const squadSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    /** Absent on legacy squads. New inserts claim a slot in the owner's collection. */
    quotaSlot: { type: Number, min: 0, max: MAX_SQUADS_PER_USER - 1, immutable: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    formation: { type: String, enum: FORMATIONS, required: true },
    slots: {
      type: [slotSchema],
      default: [],
      validate: [
        {
          validator: (slots: { slotId: string }[]) => slots.length <= SQUAD_SIZE,
          message: `can hold at most ${SQUAD_SIZE} players`,
        },
        {
          validator: (slots: { slotId: string }[]) =>
            new Set(slots.map((slot) => slot.slotId)).size === slots.length,
          message: "has the same slot twice",
        },
      ],
    },
    /** Card design for the whole squad; `auto` = each player's own (CARD_DESIGNS.md). */
    cardTheme: { type: String, enum: SQUAD_CARD_THEMES, default: "auto" },
    /** Slot id of the captain, whose card renders as `halftone`. Always a filled slot. */
    captainSlot: { type: String, trim: true },
    /** Computed server-side on save, never trusted from the client. */
    ovr: { type: Number, default: 0, min: 0, max: 99 },
    chemistry: { type: Number, default: 0, min: 0, max: MAX_SQUAD_CHEMISTRY },
    mode: { type: String, enum: SQUAD_MODES, default: "free" },
    /** One saved squad per draft, even if linking the squad back to the draft fails. */
    draftId: { type: Schema.Types.ObjectId, unique: true, sparse: true, immutable: true },
    /** Sum of the players' prices, computed server-side on save (0 on squads saved before budget mode). */
    cost: { type: Number, default: 0, min: 0 },
    /** Budget mode only: the coin cap `cost` must stay within. Fixed when the squad is created. */
    budget: { type: Number, enum: BUDGET_CAPS },
    visibility: { type: String, enum: SQUAD_VISIBILITIES, default: "private" },
    /** Kept in step by the likes and comments services (community module). */
    likesCount: { type: Number, default: 0, min: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },
    /** The squad this one was remixed from (`POST /squads/:id/remix`); kept if that one is deleted. */
    remixedFrom: { type: Schema.Types.ObjectId, ref: "Squad" },
    /** How many times other users remixed this squad (own remixes don't count). */
    remixesCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, toJSON: toJSONOptions(["draftId", "quotaSlot"]) },
);

// The community feed (`GET /squads/public`): most liked, then newest, both keyset-paged by _id.
squadSchema.index({ visibility: 1, likesCount: -1, _id: -1 });
squadSchema.index({ visibility: 1, _id: -1 });
squadSchema.index({ owner: 1, createdAt: -1 });
squadSchema.index(
  { owner: 1, quotaSlot: 1 },
  { unique: true, partialFilterExpression: { quotaSlot: { $exists: true } } },
);
// Leaderboard (`GET /leaderboard`): best OVR and best chemistry among public squads.
squadSchema.index({ visibility: 1, ovr: -1, chemistry: -1 });
squadSchema.index({ visibility: 1, chemistry: -1, ovr: -1 });

export type Squad = InferSchemaType<typeof squadSchema>;
export type SquadDocument = HydratedDocument<Squad>;
export const SquadModel = model("Squad", squadSchema);

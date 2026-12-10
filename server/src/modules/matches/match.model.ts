import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";
import { POSITIONS } from "../players/player.constants.js";
import { FORMATIONS, SQUAD_CARD_THEMES } from "../squads/squad.constants.js";
import { CHANCE_TYPES, MATCH_EVENT_TYPES, MATCH_SIDES } from "./match.constants.js";

const lineupSchema = new Schema(
  {
    slotId: { type: String, required: true },
    /** The slot's position in the formation. */
    position: { type: String, enum: POSITIONS, required: true },
    player: { type: Schema.Types.ObjectId, ref: "Player", required: true },
    /** Match rating, 3.0..10.0. */
    rating: { type: Number, required: true, min: 3, max: 10 },
  },
  { _id: false },
);

const statsSchema = new Schema(
  {
    goals: { type: Number, required: true, min: 0 },
    possession: { type: Number, required: true, min: 0, max: 100 },
    shots: { type: Number, required: true, min: 0 },
    onTarget: { type: Number, required: true, min: 0 },
    xg: { type: Number, required: true, min: 0 },
    saves: { type: Number, required: true, min: 0 },
    yellows: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

/**
 * One team as it played: a snapshot of the squad at kick-off, so the report stays the same
 * when the squad is edited or deleted later. `squad` is kept as a link only.
 */
const sideSchema = new Schema(
  {
    squad: { type: Schema.Types.ObjectId, ref: "Squad", required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    formation: { type: String, enum: FORMATIONS, required: true },
    cardTheme: { type: String, enum: SQUAD_CARD_THEMES, default: "auto" },
    captainSlot: { type: String },
    ovr: { type: Number, required: true },
    chemistry: { type: Number, required: true },
    lineup: { type: [lineupSchema], required: true },
    stats: { type: statsSchema, required: true },
  },
  { _id: false },
);

const eventSchema = new Schema(
  {
    minute: { type: Number, required: true, min: 1, max: 90 },
    side: { type: String, enum: MATCH_SIDES, required: true },
    type: { type: String, enum: MATCH_EVENT_TYPES, required: true },
    player: { type: Schema.Types.ObjectId, ref: "Player", required: true },
    assist: { type: Schema.Types.ObjectId, ref: "Player" },
    keeper: { type: Schema.Types.ObjectId, ref: "Player" },
    chance: { type: String, enum: CHANCE_TYPES },
    xg: { type: Number, min: 0, max: 1 },
  },
  { _id: false },
);

const matchSchema = new Schema(
  {
    /** Who played it (always the owner of the home squad). */
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    /** `simulateMatch` input: the same lineups and seed give the same match. */
    seed: { type: Number, required: true },
    /**
     * Public when both squads were public at kick-off: then anyone with the link sees the report.
     * Otherwise only `owner` does (a private squad's lineup isn't shown through a match).
     */
    visibility: { type: String, enum: ["private", "public"], required: true },
    home: { type: sideSchema, required: true },
    away: { type: sideSchema, required: true },
    events: { type: [eventSchema], default: [] },
    playerOfMatch: {
      side: { type: String, enum: MATCH_SIDES, required: true },
      player: { type: Schema.Types.ObjectId, ref: "Player", required: true },
    },
  },
  { timestamps: true, toJSON: toJSONOptions() },
);

// `GET /matches/me`: the caller's matches, newest first.
matchSchema.index({ owner: 1, _id: -1 });

export type Match = InferSchemaType<typeof matchSchema>;
export type MatchDocument = HydratedDocument<Match>;
export const MatchModel = model("Match", matchSchema);

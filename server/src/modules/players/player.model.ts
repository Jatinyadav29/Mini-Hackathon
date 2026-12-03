import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";
import { CARD_VARIANTS, POSITIONS, STAT_KEYS } from "./player.constants.js";

const rating = { type: Number, required: true, min: 1, max: 99 } as const;

const statsSchema = new Schema(
  Object.fromEntries(STAT_KEYS.map((key) => [key, rating])) as Record<
    (typeof STAT_KEYS)[number],
    typeof rating
  >,
  { _id: false },
);

const playerSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    nation: { type: String, required: true, trim: true },
    /** ISO 3166-1 alpha-2 (or `gb-eng` style for home nations), lowercase. */
    nationCode: { type: String, required: true, trim: true, lowercase: true },
    league: { type: String, required: true, trim: true },
    club: { type: String, required: true, trim: true },
    positions: {
      type: [{ type: String, enum: POSITIONS }],
      required: true,
      validate: {
        validator: (value: string[]) => value.length > 0,
        message: "needs at least one position",
      },
    },
    rating,
    stats: { type: statsSchema, required: true },
    /** Coins, for budget mode. */
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, required: true, trim: true },
    cardVariant: { type: String, enum: CARD_VARIANTS },
    tags: { type: [String], default: [] },
  },
  { timestamps: true, toJSON: toJSONOptions() },
);

playerSchema.index({ positions: 1, rating: -1 });
playerSchema.index({ nation: 1 });
playerSchema.index({ league: 1 });
playerSchema.index({ name: "text" });

export type Player = InferSchemaType<typeof playerSchema>;
export type PlayerDocument = HydratedDocument<Player>;
export const PlayerModel = model("Player", playerSchema);

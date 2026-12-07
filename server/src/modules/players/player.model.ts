import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";
import { toJSONOptions } from "../../lib/db/toJSON.js";
import { IN_FORM_TAG, isInForm } from "./inForm.js";
import { CARD_VARIANTS, POSITIONS, STAT_KEYS, toSearchName } from "./player.constants.js";

const rating = { type: Number, required: true, min: 1, max: 99 } as const;

const statsSchema = new Schema(
  Object.fromEntries(STAT_KEYS.map((key) => [key, rating])) as Record<
    (typeof STAT_KEYS)[number],
    typeof rating
  >,
  { _id: false },
);

/** The weekly In-Form event is computed per response, never stored (see inForm.ts). */
function addInFormTag(ret: Record<string, unknown>) {
  const id = ret.id;
  if (typeof id !== "string" || !isInForm(id)) return;
  const tags = Array.isArray(ret.tags) ? (ret.tags as string[]) : [];
  if (!tags.includes(IN_FORM_TAG)) ret.tags = [...tags, IN_FORM_TAG];
}

const playerSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    /** `toSearchName(name)`, set on validate. Backs the `q` filter; never sent to clients. */
    searchName: { type: String },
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
    /** Set by the seed's card rules (`marble` Icon, `frost` Future Star); unset = by rating. */
    cardVariant: { type: String, enum: CARD_VARIANTS },
    /** Stored rule tags (`icon`, `future-star`). Responses add `in-form` for this week's set. */
    tags: { type: [String], default: [] },
  },
  { timestamps: true, toJSON: toJSONOptions(["searchName"], addInFormTag) },
);

// Runs for save(), create() and insertMany(). bulkWrite/updateOne skip it: set searchName there.
playerSchema.pre("validate", function () {
  const name: unknown = this.get("name");
  if (typeof name === "string") this.set("searchName", toSearchName(name));
});

// `GET /players` sorts by (rating desc, _id desc) and pages with a keyset cursor, so every
// index ends in that pair: an equality filter + the sort is a single index walk.
playerSchema.index({ rating: -1, _id: -1 });
playerSchema.index({ positions: 1, rating: -1, _id: -1 });
playerSchema.index({ nation: 1, rating: -1, _id: -1 });
playerSchema.index({ league: 1, rating: -1, _id: -1 });

export type Player = InferSchemaType<typeof playerSchema>;
export type PlayerDocument = HydratedDocument<Player>;
export const PlayerModel = model("Player", playerSchema);

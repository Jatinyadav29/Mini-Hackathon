import { z } from "zod";
import {
  LEADERBOARD_PERIODS,
  LEADERBOARD_SIZE,
  LEADERBOARD_SORTS,
} from "./leaderboard.constants.js";

/** Query strings may send `?period=`; treat empty values as absent. */
const blankToUndefined = (value: unknown) => (value === "" ? undefined : value);

export const leaderboardQuerySchema = z.object({
  period: z.preprocess(blankToUndefined, z.enum(LEADERBOARD_PERIODS).default("week")),
  sort: z.preprocess(blankToUndefined, z.enum(LEADERBOARD_SORTS).default("likes")),
  limit: z.preprocess(
    blankToUndefined,
    z.coerce.number().int().min(1).max(LEADERBOARD_SIZE.max).default(LEADERBOARD_SIZE.default),
  ),
});

export type LeaderboardQuery = z.output<typeof leaderboardQuerySchema>;

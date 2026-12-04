import { PlayerModel } from "../players/player.model.js";

export interface NationOption {
  name: string;
  /** Same code format as `Player.nationCode`. */
  code: string;
  count: number;
}

export interface LeagueOption {
  name: string;
  count: number;
}

/** Every nation in the player pool with its player count, A–Z. Feeds the picker's filter. */
export async function listNations(): Promise<NationOption[]> {
  return PlayerModel.aggregate<NationOption>([
    { $group: { _id: "$nation", code: { $first: "$nationCode" }, count: { $sum: 1 } } },
    { $project: { _id: 0, name: "$_id", code: 1, count: 1 } },
    { $sort: { name: 1 } },
  ]);
}

/** Every league in the player pool with its player count, A–Z. */
export async function listLeagues(): Promise<LeagueOption[]> {
  return PlayerModel.aggregate<LeagueOption>([
    { $group: { _id: "$league", count: { $sum: 1 } } },
    { $project: { _id: 0, name: "$_id", count: 1 } },
    { $sort: { name: 1 } },
  ]);
}

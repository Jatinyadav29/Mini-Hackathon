export type PlayerPosition = "FWD" | "MID" | "DEF" | "GK";

/** Shape of each entry in `src/data/worldcup_players.json`. */
export interface Player {
  id: string;
  name: string;
  position: PlayerPosition;
  rating: number;
  country: string;
  flag: string;
  image: string;
}

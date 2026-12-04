import { api } from "@/lib/api";
import type { ApiSuccess, Player } from "@/types";
import type { PlayerQuery } from "../pickerFilters";

export interface PlayersPage {
  players: Player[];
  nextCursor: string | null;
}

export async function fetchPlayers(
  params: PlayerQuery & { cursor?: string; limit?: number },
): Promise<PlayersPage> {
  const { data } = await api.get<ApiSuccess<Player[], { nextCursor: string | null }>>("/players", {
    params,
  });
  return { players: data.data, nextCursor: data.meta?.nextCursor ?? null };
}

export interface NationOption {
  name: string;
  code: string;
  count: number;
}

export interface LeagueOption {
  name: string;
  count: number;
}

export async function fetchNations(): Promise<NationOption[]> {
  const { data } = await api.get<ApiSuccess<NationOption[]>>("/meta/nations");
  return data.data;
}

export async function fetchLeagues(): Promise<LeagueOption[]> {
  const { data } = await api.get<ApiSuccess<LeagueOption[]>>("/meta/leagues");
  return data.data;
}

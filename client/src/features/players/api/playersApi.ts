import { api } from "@/lib/api";
import type { ApiSuccess, Player, PositionGroup } from "@/types";

export interface PlayersPage {
  players: Player[];
  nextCursor: string | null;
}

export async function fetchPlayers(params: {
  position?: PositionGroup;
  cursor?: string;
  limit?: number;
}): Promise<PlayersPage> {
  const { data } = await api.get<ApiSuccess<Player[], { nextCursor: string | null }>>("/players", {
    params,
  });
  return { players: data.data, nextCursor: data.meta?.nextCursor ?? null };
}

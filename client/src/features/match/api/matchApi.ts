import { api } from "@/lib/api";
import type { ApiSuccess, Match, MatchSummary } from "@/types";

export const matchKeys = {
  mine: ["matches", "mine"] as const,
  detail: (id: string) => ["matches", "detail", id] as const,
};

/** `away` is a squad id, or `random` to let the server pick a public squad near yours. */
export interface PlayMatchInput {
  home: string;
  away: string;
}

export async function playMatch(input: PlayMatchInput) {
  const { data } = await api.post<ApiSuccess<Match>>("/matches", input);
  return data.data;
}

export async function fetchMatch(id: string) {
  const { data } = await api.get<ApiSuccess<Match>>(`/matches/${encodeURIComponent(id)}`);
  return data.data;
}

export async function fetchMyMatches() {
  const { data } = await api.get<ApiSuccess<MatchSummary[]>>("/matches/me");
  return data.data;
}

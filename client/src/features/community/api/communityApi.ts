import { api } from "@/lib/api";
import type { ApiSuccess, LikeState, Squad, SquadComment } from "@/types";
import type { FeedSort } from "../community";
import type {
  Leaderboard,
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardSort,
} from "../leaderboard";

type Paged<T> = ApiSuccess<T[], { nextCursor: string | null; limit: number }>;

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export const communityKeys = {
  feed: (sort: FeedSort) => ["community", "feed", sort] as const,
  feeds: ["community", "feed"] as const,
  comments: (squadId: string) => ["community", "comments", squadId] as const,
  leaderboard: (period: LeaderboardPeriod, sort: LeaderboardSort) =>
    ["community", "leaderboard", period, sort] as const,
};

const squadPath = (id: string) => `/squads/${encodeURIComponent(id)}`;

export async function fetchPublicSquads(sort: FeedSort, cursor?: string): Promise<Page<Squad>> {
  const { data } = await api.get<Paged<Squad>>("/squads/public", { params: { sort, cursor } });
  return { items: data.data, nextCursor: data.meta?.nextCursor ?? null };
}

export async function fetchLeaderboard(
  period: LeaderboardPeriod,
  sort: LeaderboardSort,
): Promise<Leaderboard> {
  const { data } = await api.get<ApiSuccess<LeaderboardEntry[], { generatedAt: string }>>(
    "/leaderboard",
    { params: { period, sort } },
  );
  return { entries: data.data, generatedAt: data.meta?.generatedAt ?? new Date().toISOString() };
}

export async function likeSquad(id: string) {
  const { data } = await api.post<ApiSuccess<LikeState>>(`${squadPath(id)}/like`);
  return data.data;
}

export async function unlikeSquad(id: string) {
  const { data } = await api.delete<ApiSuccess<LikeState>>(`${squadPath(id)}/like`);
  return data.data;
}

export async function fetchComments(squadId: string, cursor?: string): Promise<Page<SquadComment>> {
  const { data } = await api.get<Paged<SquadComment>>(`${squadPath(squadId)}/comments`, {
    params: { cursor },
  });
  return { items: data.data, nextCursor: data.meta?.nextCursor ?? null };
}

export async function postComment(squadId: string, body: string) {
  const { data } = await api.post<ApiSuccess<SquadComment>>(`${squadPath(squadId)}/comments`, {
    body,
  });
  return data.data;
}

export async function deleteComment(squadId: string, commentId: string) {
  await api.delete(`${squadPath(squadId)}/comments/${encodeURIComponent(commentId)}`);
}

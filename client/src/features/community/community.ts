import type { Squad, SquadComment } from "@/types";

export type FeedSort = "new" | "likes";

export const FEED_SORTS: readonly { id: FeedSort; label: string }[] = [
  { id: "new", label: "Newest" },
  { id: "likes", label: "Most liked" },
];

/** Same limit as the server's `COMMENT_MAX_LENGTH`. */
export const COMMENT_MAX_LENGTH = 280;

/** The squad after the viewer toggles their like, before the server answers. */
export function toggleLike(squad: Squad, liked: boolean): Squad {
  const was = squad.likedByMe ?? false;
  if (was === liked) return squad;
  return {
    ...squad,
    likedByMe: liked,
    likesCount: Math.max(0, squad.likesCount + (liked ? 1 : -1)),
  };
}

/** Authors delete their own comments; a squad's owner can delete any comment on it. */
export function canDeleteComment(
  comment: SquadComment,
  viewerId: string | undefined,
  ownerId: string,
): boolean {
  if (!viewerId) return false;
  return viewerId === ownerId || comment.user?.id === viewerId;
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "just now", "5 minutes ago", "yesterday", "3 weeks ago". */
export function timeAgo(iso: string, now = Date.now()): string {
  const seconds = Math.round((now - new Date(iso).getTime()) / 1000);
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return relative.format(-Math.floor(seconds / size), unit);
  }
  return "just now";
}

/** "1 like", "12 likes". */
export function countLabel(count: number, noun: string, plural = `${noun}s`): string {
  return `${count} ${count === 1 ? noun : plural}`;
}

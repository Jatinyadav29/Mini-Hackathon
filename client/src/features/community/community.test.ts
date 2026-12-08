import { describe, expect, it } from "vitest";
import { initials } from "@/lib/initials";
import type { Squad, SquadComment } from "@/types";
import { canDeleteComment, countLabel, FEED_SORTS, timeAgo, toggleLike } from "./community";

const squad = (overrides: Partial<Squad> = {}) =>
  ({ id: "s1", likesCount: 3, likedByMe: false, ...overrides }) as Squad;

const comment = (userId: string | null): SquadComment => ({
  id: "c1",
  squad: "s1",
  user: userId ? { id: userId, name: "Bob", avatar: "" } : null,
  body: "Nice",
  createdAt: "2026-12-08T10:00:00Z",
  updatedAt: "2026-12-08T10:00:00Z",
});

describe("toggleLike", () => {
  it("adds and removes the viewer's like", () => {
    expect(toggleLike(squad(), true)).toMatchObject({ likedByMe: true, likesCount: 4 });
    expect(toggleLike(squad({ likedByMe: true }), false)).toMatchObject({
      likedByMe: false,
      likesCount: 2,
    });
  });

  it("leaves the squad alone when nothing changes, and never goes below zero", () => {
    const liked = squad({ likedByMe: true });
    expect(toggleLike(liked, true)).toBe(liked);
    expect(toggleLike(squad({ likedByMe: true, likesCount: 0 }), false).likesCount).toBe(0);
    // Squads from endpoints without likedByMe count as not liked.
    expect(toggleLike(squad({ likedByMe: undefined }), true).likesCount).toBe(4);
  });
});

describe("canDeleteComment", () => {
  it("lets the author and the squad owner delete, nobody else", () => {
    expect(canDeleteComment(comment("bob"), "bob", "alice")).toBe(true);
    expect(canDeleteComment(comment("bob"), "alice", "alice")).toBe(true);
    expect(canDeleteComment(comment("bob"), "carol", "alice")).toBe(false);
    expect(canDeleteComment(comment("bob"), undefined, "alice")).toBe(false);
    expect(canDeleteComment(comment(null), "carol", "alice")).toBe(false);
  });
});

describe("timeAgo", () => {
  const now = new Date("2026-12-08T12:00:00Z").getTime();
  it.each([
    ["2026-12-08T11:59:30Z", "just now"],
    ["2026-12-08T11:55:00Z", "5 minutes ago"],
    ["2026-12-08T09:00:00Z", "3 hours ago"],
    ["2026-12-07T12:00:00Z", "yesterday"],
    ["2026-11-17T12:00:00Z", "3 weeks ago"],
    ["2025-12-01T12:00:00Z", "last year"],
  ])("%s → %s", (iso, label) => {
    expect(timeAgo(iso, now)).toBe(label);
  });
});

describe("labels", () => {
  it("pluralises counts", () => {
    expect(countLabel(1, "like")).toBe("1 like");
    expect(countLabel(0, "like")).toBe("0 likes");
  });

  it("offers newest and most liked, newest first (the default)", () => {
    expect(FEED_SORTS.map((s) => s.id)).toEqual(["new", "likes"]);
  });

  it("makes initials from first and last names", () => {
    expect(initials("Jordan Lee Smith")).toBe("JS");
    expect(initials(" sam ")).toBe("S");
    expect(initials("")).toBe("");
  });
});

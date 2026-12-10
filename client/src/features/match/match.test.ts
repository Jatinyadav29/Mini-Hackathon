import { describe, expect, it } from "vitest";
import type { Match, MatchEvent, MatchTeam, Player, Squad } from "@/types";
import {
  contribution,
  eventText,
  isFullXi,
  linesUpTo,
  nameLookup,
  playerOfMatch,
  ratingTone,
  resultFor,
  scoreAt,
  scorers,
  statRows,
  tickerLines,
  tickerDelay,
  TICKER_MS_PER_MINUTE,
  GOAL_HOLD_MS,
  HALF_HOLD_MS,
} from "./match";

const player = (id: string, name: string) => ({ id, name }) as Player;

const team = (prefix: string, overrides: Partial<MatchTeam> = {}): MatchTeam =>
  ({
    squad: `${prefix}-squad`,
    owner: { id: `${prefix}-user`, name: prefix, avatar: "" },
    name: `${prefix} XI`,
    formation: "4-3-3",
    cardTheme: "auto",
    ovr: 80,
    chemistry: 20,
    lineup: [
      {
        slotId: "gk",
        position: "GK",
        player: player(`${prefix}-gk`, `${prefix} Keeper`),
        rating: 6.8,
      },
      {
        slotId: "st",
        position: "ST",
        player: player(`${prefix}-st`, `${prefix} Striker`),
        rating: 8.4,
      },
      {
        slotId: "cm",
        position: "CM",
        player: player(`${prefix}-cm`, `${prefix} Mid`),
        rating: 7.1,
      },
    ],
    stats: { goals: 0, possession: 50, shots: 0, onTarget: 0, xg: 0, saves: 0, yellows: 0 },
    ...overrides,
  }) as MatchTeam;

const events: MatchEvent[] = [
  {
    minute: 12,
    side: "home",
    type: "goal",
    player: "h-st",
    assist: "h-cm",
    chance: "box",
    xg: 0.1,
  },
  {
    minute: 30,
    side: "away",
    type: "save",
    player: "a-st",
    keeper: "h-gk",
    chance: "big",
    xg: 0.4,
  },
  { minute: 44, side: "away", type: "yellow", player: "a-cm" },
  { minute: 45, side: "away", type: "goal", player: "a-st", chance: "header", xg: 0.08 },
  { minute: 78, side: "home", type: "goal", player: "h-st", chance: "penalty", xg: 0.76 },
  { minute: 88, side: "away", type: "miss", player: "a-cm", chance: "long", xg: 0.03 },
];

const match = (overrides: Partial<Match> = {}): Match =>
  ({
    id: "m1",
    owner: "h-user",
    seed: 1,
    visibility: "public",
    home: team("h", {
      stats: { goals: 2, possession: 58, shots: 9, onTarget: 4, xg: 1.46, saves: 1, yellows: 0 },
    }),
    away: team("a", {
      stats: { goals: 1, possession: 42, shots: 0, onTarget: 0, xg: 0, saves: 0, yellows: 1 },
    }),
    events,
    playerOfMatch: { side: "home", player: "h-st" },
    createdAt: "2026-12-10T10:00:00Z",
    ...overrides,
  }) as Match;

describe("isFullXi", () => {
  const squad = (filled: number, gaps = 0) =>
    ({
      slots: [
        ...Array.from({ length: filled }, (_, i) => ({
          slotId: `s${i}`,
          player: player(`p${i}`, "P"),
        })),
        ...Array.from({ length: gaps }, (_, i) => ({ slotId: `g${i}`, player: null })),
      ],
    }) as Pick<Squad, "slots">;

  it("needs eleven players that still exist", () => {
    expect(isFullXi(squad(11))).toBe(true);
    expect(isFullXi(squad(10))).toBe(false);
    expect(isFullXi(squad(10, 1))).toBe(false);
  });
});

describe("scores and results", () => {
  it("counts goals up to a minute", () => {
    expect(scoreAt(match(), 0)).toEqual({ home: 0, away: 0 });
    expect(scoreAt(match(), 45)).toEqual({ home: 1, away: 1 });
    expect(scoreAt(match(), 90)).toEqual({ home: 2, away: 1 });
  });

  it("reads the result from either side", () => {
    expect(resultFor({ home: 2, away: 1 }, "home")).toBe("win");
    expect(resultFor({ home: 2, away: 1 }, "away")).toBe("loss");
    expect(resultFor({ home: 1, away: 1 }, "away")).toBe("draw");
  });
});

describe("commentary", () => {
  const name = nameLookup(match());

  it("names players by side, even when both squads share a player id", () => {
    expect(name("home", "h-st")).toBe("h Striker");
    expect(name("away", "h-st")).toBe("Unknown");
  });

  it("writes a line per event", () => {
    expect(eventText(events[0]!, name)).toBe("Goal! h Striker finds the corner. Assist: h Mid.");
    expect(eventText(events[1]!, name)).toBe("Huge save! h Keeper denies a Striker.");
    expect(eventText(events[2]!, name)).toBe("Yellow card for a Mid.");
    expect(eventText(events[3]!, name)).toBe("Goal! a Striker heads it in.");
    expect(eventText(events[4]!, name)).toBe("Goal! h Striker scores from the spot.");
    expect(eventText(events[5]!, name)).toBe("a Mid shoots from distance, wide.");
  });

  it("frames the match with kick-off, half time and full time, keeping the running score", () => {
    const lines = tickerLines(match());
    expect(lines.map((l) => l.kind)).toEqual([
      "kickoff",
      "goal",
      "save",
      "yellow",
      "goal",
      "half",
      "goal",
      "miss",
      "full",
    ]);
    expect(lines.find((l) => l.kind === "half")?.text).toBe("Half time: 1–1.");
    expect(lines.at(-1)).toMatchObject({ text: "Full time: 2–1.", score: { home: 2, away: 1 } });
  });

  it("adds half time even when nothing happens after it", () => {
    const kinds = tickerLines(match({ events: events.slice(0, 2) })).map((l) => l.kind);
    expect(kinds).toEqual(["kickoff", "goal", "save", "half", "full"]);
  });

  it("holds the clock on goals and half time, and shows lines as it passes them", () => {
    const lines = tickerLines(match());
    expect(tickerDelay(lines, 3)).toBe(TICKER_MS_PER_MINUTE);
    expect(tickerDelay(lines, 12)).toBe(TICKER_MS_PER_MINUTE + GOAL_HOLD_MS);
    // Minute 45 has a goal and half time.
    expect(tickerDelay(lines, 45)).toBe(TICKER_MS_PER_MINUTE + GOAL_HOLD_MS + HALF_HOLD_MS);
    expect(linesUpTo(lines, 30).map((l) => l.kind)).toEqual(["kickoff", "goal", "save"]);
    expect(linesUpTo(lines, 89).some((l) => l.kind === "full")).toBe(false);
    expect(linesUpTo(lines, 90)).toHaveLength(lines.length);
  });
});

describe("report", () => {
  it("lists scorers with their minutes", () => {
    expect(scorers(match(), "home")).toEqual([
      { name: "h Striker", minutes: ["12'", "78' (pen)"] },
    ]);
    expect(scorers(match(), "away")).toEqual([{ name: "a Striker", minutes: ["45'"] }]);
  });

  it("formats stat rows with home's share of the bar", () => {
    const rows = statRows(match());
    expect(rows[0]).toEqual({
      id: "possession",
      label: "Possession",
      home: "58%",
      away: "42%",
      share: 0.58,
    });
    expect(rows.find((r) => r.id === "xg")).toMatchObject({ home: "1.5", away: "0.0", share: 1 });
    expect(rows.find((r) => r.id === "saves")?.share).toBe(1);
    expect(statRows(match({ home: team("h"), away: team("a") }))[1]!.share).toBe(0.5);
  });

  it("credits goals, assists, saves and bookings", () => {
    expect(contribution(match(), "home", "h-st")).toEqual({
      goals: 2,
      assists: 0,
      yellow: false,
      saves: 0,
    });
    expect(contribution(match(), "home", "h-cm")).toMatchObject({ assists: 1 });
    expect(contribution(match(), "home", "h-gk")).toMatchObject({ saves: 1 });
    expect(contribution(match(), "away", "a-cm")).toMatchObject({ yellow: true });
  });

  it("finds the player of the match, or nothing if the player is gone", () => {
    expect(playerOfMatch(match())?.entry.player.name).toBe("h Striker");
    expect(playerOfMatch(match({ playerOfMatch: { side: "away", player: "nobody" } }))).toBeNull();
  });

  it("bands ratings", () => {
    expect([8.4, 7.0, 6.2, 5.9].map(ratingTone)).toEqual(["top", "good", "fair", "poor"]);
  });
});

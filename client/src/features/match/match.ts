import { cardName } from "@/lib/player";
import type {
  Match,
  MatchEvent,
  MatchEventType,
  MatchSide,
  MatchSideStats,
  MatchSummary,
  Squad,
} from "@/types";

export const MATCH_MINUTES = 90;
export const HALF_TIME = 45;
/** Ticker pace: about 13 seconds of clock, plus holds for goals and half time. */
export const TICKER_MS_PER_MINUTE = 140;
/** Extra time the clock stands still on a goal, and at half time. */
export const GOAL_HOLD_MS = 1100;
export const HALF_HOLD_MS = 700;

export const SQUAD_SIZE = 11;

/** How many of the squad's slots hold a player (a deleted player leaves a gap). */
export const filledCount = (squad: Pick<Squad, "slots">): number =>
  squad.slots.filter((slot) => slot.player !== null).length;

/** A match needs all 11 on both sides (the server checks too: SQUAD_INCOMPLETE). */
export const isFullXi = (squad: Pick<Squad, "slots">): boolean => filledCount(squad) >= SQUAD_SIZE;

export const otherSide = (side: MatchSide): MatchSide => (side === "home" ? "away" : "home");

export type MatchResult = "win" | "draw" | "loss";

export function resultFor(score: Score, side: MatchSide): MatchResult {
  const mine = score[side];
  const theirs = score[otherSide(side)];
  return mine > theirs ? "win" : mine === theirs ? "draw" : "loss";
}

export const RESULT_LABEL: Record<MatchResult, string> = { win: "W", draw: "D", loss: "L" };
export const RESULT_WORD: Record<MatchResult, string> = { win: "Win", draw: "Draw", loss: "Loss" };
/** Result chip colours. */
export const RESULT_CHIP: Record<MatchResult, string> = {
  win: "bg-success/15 text-success",
  draw: "bg-surface-3 text-dim",
  loss: "bg-danger/15 text-danger",
};

export interface Score {
  home: number;
  away: number;
}

export const finalScore = (match: Pick<Match | MatchSummary, "home" | "away">): Score => ({
  home: match.home.stats.goals,
  away: match.away.stats.goals,
});

/** Goals scored up to and including `minute`. */
export function scoreAt(match: Pick<Match, "events">, minute: number): Score {
  const score = { home: 0, away: 0 };
  for (const event of match.events) {
    if (event.minute > minute) break;
    if (event.type === "goal") score[event.side]++;
  }
  return score;
}

/** A player's short card name by side and id; "Unknown" if the player was deleted since. */
export function nameLookup(match: Pick<Match, "home" | "away">) {
  const names = new Map<string, string>();
  for (const side of ["home", "away"] as const) {
    for (const entry of match[side].lineup) {
      if (entry.player) names.set(`${side}:${entry.player.id}`, cardName(entry.player));
    }
  }
  return (side: MatchSide, id: string | undefined) =>
    (id && names.get(`${side}:${id}`)) ?? "Unknown";
}

type Names = ReturnType<typeof nameLookup>;

/** One line of commentary for an event. */
export function eventText(event: MatchEvent, name: Names): string {
  const who = name(event.side, event.player);
  switch (event.type) {
    case "goal": {
      if (event.chance === "penalty") return `Goal! ${who} scores from the spot.`;
      const how =
        event.chance === "header"
          ? "heads it in"
          : event.chance === "long"
            ? "scores from distance"
            : event.chance === "big"
              ? "makes no mistake"
              : "finds the corner";
      const assist = event.assist ? ` Assist: ${name(event.side, event.assist)}.` : "";
      return `Goal! ${who} ${how}.${assist}`;
    }
    case "save": {
      const keeper = name(otherSide(event.side), event.keeper);
      if (event.chance === "penalty") return `${keeper} saves ${who}'s penalty!`;
      if (event.chance === "header") return `${keeper} keeps out ${who}'s header.`;
      if (event.chance === "long") return `${who} tries from range. ${keeper} gathers.`;
      return event.chance === "big"
        ? `Huge save! ${keeper} denies ${who}.`
        : `${who} hits the target. ${keeper} saves.`;
    }
    case "miss":
      if (event.chance === "penalty") return `${who} misses the penalty!`;
      if (event.chance === "header") return `${who} heads over.`;
      if (event.chance === "long") return `${who} shoots from distance, wide.`;
      return event.chance === "big" ? `${who} misses a big chance!` : `${who} fires wide.`;
    case "yellow":
      return `Yellow card for ${who}.`;
  }
}

export type TickerKind = "kickoff" | "half" | "full" | MatchEventType;

export interface TickerLine {
  key: string;
  minute: number;
  kind: TickerKind;
  side?: MatchSide;
  text: string;
  /** The score once this line has happened. */
  score: Score;
}

/** The whole match as commentary: kick-off, the events, half time, full time. */
export function tickerLines(match: Match): TickerLine[] {
  const name = nameLookup(match);
  const score = { home: 0, away: 0 };
  const lines: TickerLine[] = [
    { key: "ko", minute: 0, kind: "kickoff", text: "Kick-off.", score: { ...score } },
  ];
  let halfDone = false;
  const half = () => {
    halfDone = true;
    lines.push({
      key: "ht",
      minute: HALF_TIME,
      kind: "half",
      text: `Half time: ${score.home}–${score.away}.`,
      score: { ...score },
    });
  };
  match.events.forEach((event, i) => {
    if (!halfDone && event.minute > HALF_TIME) half();
    if (event.type === "goal") score[event.side]++;
    lines.push({
      key: `e${i}`,
      minute: event.minute,
      kind: event.type,
      side: event.side,
      text: eventText(event, name),
      score: { ...score },
    });
  });
  if (!halfDone) half();
  lines.push({
    key: "ft",
    minute: MATCH_MINUTES,
    kind: "full",
    text: `Full time: ${score.home}–${score.away}.`,
    score: { ...score },
  });
  return lines;
}

/** How long the clock rests on `minute` before ticking on: longer on a goal and at half time. */
export function tickerDelay(lines: readonly TickerLine[], minute: number): number {
  const goal = lines.some((line) => line.minute === minute && line.kind === "goal");
  return (
    TICKER_MS_PER_MINUTE + (goal ? GOAL_HOLD_MS : 0) + (minute === HALF_TIME ? HALF_HOLD_MS : 0)
  );
}

/** Lines shown once the clock reads `minute` (full time only at 90). */
export const linesUpTo = (lines: readonly TickerLine[], minute: number): TickerLine[] =>
  lines.filter(
    (line) => line.minute <= minute && (line.kind !== "full" || minute >= MATCH_MINUTES),
  );

export interface Scorer {
  name: string;
  /** "23'", "67' (pen)". */
  minutes: string[];
}

/** A side's scorers in the order they first scored. */
export function scorers(match: Match, side: MatchSide): Scorer[] {
  const name = nameLookup(match);
  const byPlayer = new Map<string, Scorer>();
  for (const event of match.events) {
    if (event.type !== "goal" || event.side !== side) continue;
    const entry = byPlayer.get(event.player) ?? { name: name(side, event.player), minutes: [] };
    entry.minutes.push(`${event.minute}'${event.chance === "penalty" ? " (pen)" : ""}`);
    byPlayer.set(event.player, entry);
  }
  return [...byPlayer.values()];
}

export interface StatRow {
  id: keyof Omit<MatchSideStats, "goals">;
  label: string;
  home: string;
  away: string;
  /** Home's share of the bar, 0..1 (even when both are 0). */
  share: number;
}

const STAT_ROWS: { id: StatRow["id"]; label: string; format?: (n: number) => string }[] = [
  { id: "possession", label: "Possession", format: (n) => `${n}%` },
  { id: "shots", label: "Shots" },
  { id: "onTarget", label: "On target" },
  { id: "xg", label: "Expected goals", format: (n) => n.toFixed(1) },
  { id: "saves", label: "Saves" },
  { id: "yellows", label: "Yellow cards" },
];

export function statRows(match: Pick<Match, "home" | "away">): StatRow[] {
  return STAT_ROWS.map(({ id, label, format = String }) => {
    const home = match.home.stats[id];
    const away = match.away.stats[id];
    return {
      id,
      label,
      home: format(home),
      away: format(away),
      share: home + away > 0 ? home / (home + away) : 0.5,
    };
  });
}

export type RatingTone = "top" | "good" | "fair" | "poor";

/** 8.0+ stands out, 7s are good, 6s are fair, below 6 is a bad day. */
export function ratingTone(rating: number): RatingTone {
  if (rating >= 8) return "top";
  if (rating >= 7) return "good";
  if (rating >= 6) return "fair";
  return "poor";
}

export interface Contribution {
  goals: number;
  assists: number;
  yellow: boolean;
  saves: number;
}

/** What a player did, for the icons beside their rating. */
export function contribution(match: Match, side: MatchSide, playerId: string): Contribution {
  const contribution = { goals: 0, assists: 0, yellow: false, saves: 0 };
  for (const event of match.events) {
    if (event.side === side && event.type === "goal" && event.player === playerId) {
      contribution.goals++;
    }
    if (event.side === side && event.assist === playerId) contribution.assists++;
    if (event.side === side && event.type === "yellow" && event.player === playerId) {
      contribution.yellow = true;
    }
    if (event.side !== side && event.type === "save" && event.keeper === playerId) {
      contribution.saves++;
    }
  }
  return contribution;
}

/** The player of the match's lineup entry, if the player still exists. */
export function playerOfMatch(match: Match) {
  const { side, player } = match.playerOfMatch;
  const entry = match[side].lineup.find((e) => e.player?.id === player);
  return entry?.player ? { side, entry: { ...entry, player: entry.player } } : null;
}

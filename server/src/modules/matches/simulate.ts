import { mulberry32, type Rng } from "../drafts/draftRandom.js";
import { positionGroup, type Position, type STAT_KEYS } from "../players/player.constants.js";
import { MAX_SQUAD_CHEMISTRY } from "../squads/chemistry.js";
import {
  MATCH_MINUTES,
  type ChanceType,
  type MatchEventType,
  type MatchSide,
} from "./match.constants.js";

/**
 * The match engine: a pure function of two lineups and a seed. Same input, same match, so a
 * stored match can always be re-derived (and tested) from its seed. It is a stats model, not a
 * physics one: line strengths decide possession and how many chances each side makes, the
 * shooter against the keeper decides how good each chance is, then the dice decide the rest.
 */

export type Stats = Record<(typeof STAT_KEYS)[number], number>;

export interface SimPlayer {
  id: string;
  positions: readonly Position[];
  rating: number;
  /** Keepers carry DIV/HAN/KIC/REF/SPE/POS in these six slots; the engine uses their rating. */
  stats: Stats;
}

export interface SimSlot {
  slotId: string;
  /** The position the slot is played as (from the formation), not the player's own. */
  position: Position;
  player: SimPlayer;
}

export interface SimTeam {
  slots: readonly SimSlot[];
  /** Squad chemistry, 0..MAX_SQUAD_CHEMISTRY. */
  chemistry: number;
}

export interface MatchEvent {
  minute: number;
  side: MatchSide;
  type: MatchEventType;
  /** Shooter, or the booked player. */
  player: string;
  assist?: string;
  /** For the keeper's save. */
  keeper?: string;
  chance?: ChanceType;
  /** Expected goals of the chance, 2 dp. */
  xg?: number;
}

export interface SideStats {
  goals: number;
  /** Whole percent; home + away = 100. */
  possession: number;
  shots: number;
  onTarget: number;
  /** Sum of the chances' xG, 2 dp. */
  xg: number;
  saves: number;
  yellows: number;
}

export interface MatchResult {
  events: MatchEvent[];
  stats: Record<MatchSide, SideStats>;
  /** Player id → match rating, 3.0..10.0 at 1 dp. */
  ratings: Record<MatchSide, Record<string, number>>;
  playerOfMatch: { side: MatchSide; player: string };
}

/** Base xG range per chance type and how often each comes up (shares sum to 1). */
const CHANCE_KINDS: { type: ChanceType; share: number; xg: [number, number] }[] = [
  { type: "big", share: 0.15, xg: [0.25, 0.45] },
  { type: "box", share: 0.45, xg: [0.06, 0.14] },
  { type: "header", share: 0.15, xg: [0.05, 0.11] },
  { type: "long", share: 0.22, xg: [0.02, 0.05] },
  { type: "penalty", share: 0.03, xg: [0.76, 0.76] },
];

/** Shots a side takes, on average, with an even share of the ball against an equal defence. */
const BASE_SHOTS = 9.5;
const BASE_YELLOWS = 1.6;
const XG_CAP = 0.9;

/** Who shoots, who assists and who gets booked, by the slot played. */
const SHOOT_WEIGHT: Partial<Record<Position, number>> = {
  ST: 5,
  CF: 5,
  LW: 3.5,
  RW: 3.5,
  CAM: 3,
  LM: 2,
  RM: 2,
  CM: 1.5,
  CDM: 0.8,
  LB: 0.6,
  RB: 0.6,
  LWB: 0.7,
  RWB: 0.7,
  CB: 0.5,
};
const ASSIST_WEIGHT: Partial<Record<Position, number>> = {
  CAM: 4,
  LW: 3,
  RW: 3,
  CM: 2.5,
  LM: 2.5,
  RM: 2.5,
  ST: 2,
  CF: 2.5,
  LB: 1.5,
  RB: 1.5,
  LWB: 1.8,
  RWB: 1.8,
  CDM: 1,
  CB: 0.3,
};
const BOOKING_WEIGHT: Partial<Record<Position, number>> = {
  CDM: 3,
  CB: 3,
  LB: 2,
  RB: 2,
  LWB: 2,
  RWB: 2,
  CM: 1.5,
};

/** 1 in position, a little less in the same line, a lot less out of it, worst across the GK line. */
export function positionFit(player: SimPlayer, slot: Position): number {
  if (player.positions.includes(slot)) return 1;
  const want = positionGroup(slot);
  const groups = player.positions.map(positionGroup);
  if (want === "GK" || groups.every((group) => group === "GK")) return 0.5;
  return groups.includes(want) ? 0.93 : 0.85;
}

/** 0.96 at no chemistry, 1.03 at full: chemistry helps, but it doesn't beat ratings. */
export function chemistryFactor(chemistry: number): number {
  const share = Math.min(Math.max(chemistry / MAX_SQUAD_CHEMISTRY, 0), 1);
  return 0.96 + 0.07 * share;
}

const attackValue = (s: Stats) => 0.35 * s.sho + 0.25 * s.dri + 0.2 * s.pac + 0.2 * s.pas;
const controlValue = (s: Stats) => 0.4 * s.pas + 0.3 * s.dri + 0.15 * s.def + 0.15 * s.phy;
const defendValue = (s: Stats) => 0.5 * s.def + 0.3 * s.phy + 0.2 * s.pac;

/** Line weights per slot line: [attack, control, defence]. CDM and CAM lean their own way. */
function lineWeights(position: Position): [number, number, number] {
  if (position === "CDM") return [0.8, 2.5, 2];
  if (position === "CAM") return [2.2, 2.5, 0.5];
  switch (positionGroup(position)) {
    case "FWD":
      return [3, 1, 0.3];
    case "MID":
      return [1.5, 3, 1];
    case "DEF":
      return [0.5, 1, 3];
    default:
      return [0, 0, 0];
  }
}

export interface TeamStrength {
  attack: number;
  control: number;
  defence: number;
  keeper: number;
}

/** A team's lines, each a weighted average on the stat scale, scaled by fit and chemistry. */
export function teamStrength(team: SimTeam): TeamStrength {
  const chem = chemistryFactor(team.chemistry);
  const sums = [0, 0, 0];
  const weights = [0, 0, 0];
  let keeper = 0;
  for (const { position, player } of team.slots) {
    const fit = positionFit(player, position);
    if (positionGroup(position) === "GK") {
      keeper = player.rating * fit;
      continue;
    }
    const values = [
      attackValue(player.stats),
      controlValue(player.stats),
      defendValue(player.stats),
    ];
    lineWeights(position).forEach((weight, i) => {
      sums[i]! += weight * values[i]! * fit;
      weights[i]! += weight;
    });
  }
  const line = (i: number) => (weights[i]! > 0 ? (sums[i]! / weights[i]!) * chem : 0);
  return { attack: line(0), control: line(1), defence: line(2), keeper: keeper * chem };
}

/** Knuth's method; fine for the small means used here. */
function poisson(rng: Rng, mean: number): number {
  const limit = Math.exp(-mean);
  let k = 0;
  let p = rng();
  while (p > limit) {
    k++;
    p *= rng();
  }
  return k;
}

function pickWeighted<T>(rng: Rng, items: readonly T[], weight: (item: T) => number): T {
  const total = items.reduce((sum, item) => sum + weight(item), 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= weight(item);
    if (roll < 0) return item;
  }
  return items[items.length - 1]!;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const round = (value: number, dp: number) => Math.round(value * 10 ** dp) / 10 ** dp;
const outfield = (team: SimTeam) => team.slots.filter((s) => positionGroup(s.position) !== "GK");
const keeperOf = (team: SimTeam) => team.slots.find((s) => positionGroup(s.position) === "GK");

/** How sharp a player is in front of goal, in their slot and with the team's chemistry. */
function finishing(slot: SimSlot, chem: number, chance: ChanceType) {
  const { sho, phy } = slot.player.stats;
  const base = chance === "header" ? 0.5 * sho + 0.5 * phy : sho;
  return base * positionFit(slot.player, slot.position) * chem;
}

interface Chance {
  minute: number;
  side: MatchSide;
  shooter: SimSlot;
  assist?: SimSlot;
  chance: ChanceType;
  xg: number;
  goal: boolean;
  onTarget: boolean;
}

function playChances(
  rng: Rng,
  side: MatchSide,
  team: SimTeam,
  rival: SimTeam,
  shots: number,
): Chance[] {
  const chem = chemistryFactor(team.chemistry);
  const rivalKeeper = Math.max(teamStrength(rival).keeper, 30);
  const shooters = outfield(team);
  const penaltyTaker = shooters.reduce((best, s) =>
    s.player.stats.sho > best.player.stats.sho ? s : best,
  );

  return Array.from({ length: shots }, () => {
    const kind = pickWeighted(rng, CHANCE_KINDS, (k) => k.share);
    const shooter =
      kind.type === "penalty"
        ? penaltyTaker
        : pickWeighted(rng, shooters, (s) => {
            const slotWeight =
              kind.type === "header" && s.position === "CB"
                ? 1.5
                : (SHOOT_WEIGHT[s.position] ?? 0.3);
            return slotWeight * (finishing(s, chem, kind.type) / 70) ** 1.6;
          });
    const [low, high] = kind.xg;
    const quality = clamp((finishing(shooter, chem, kind.type) / rivalKeeper) ** 1.2, 0.6, 1.5);
    const xg = round(Math.min((low + rng() * (high - low)) * quality, XG_CAP), 2);
    const goal = rng() < xg;
    // Of the shots that don't go in, better finishers hit the target more often.
    const onTarget = goal || rng() < clamp(0.32 * (shooter.player.stats.sho / 80), 0.15, 0.5);
    const assisters = shooters.filter((s) => s !== shooter);
    const assisted = goal && kind.type !== "penalty" && rng() < 0.72;
    const assist = assisted
      ? pickWeighted(
          rng,
          assisters,
          (s) => (ASSIST_WEIGHT[s.position] ?? 0.5) * (s.player.stats.pas / 70) ** 2,
        )
      : undefined;
    return {
      minute: 1 + Math.floor(rng() * MATCH_MINUTES),
      side,
      shooter,
      assist,
      chance: kind.type,
      xg,
      goal,
      onTarget,
    };
  });
}

function bookings(rng: Rng, side: MatchSide, team: SimTeam): MatchEvent[] {
  const candidates = [...outfield(team)];
  const count = Math.min(poisson(rng, BASE_YELLOWS), 4);
  const events: MatchEvent[] = [];
  for (let i = 0; i < count; i++) {
    // One booking per player: second yellows (and reds) are left out of this model.
    const booked = pickWeighted(rng, candidates, (s) => BOOKING_WEIGHT[s.position] ?? 0.7);
    candidates.splice(candidates.indexOf(booked), 1);
    events.push({
      minute: 1 + Math.floor(rng() * MATCH_MINUTES),
      side,
      type: "yellow",
      player: booked.player.id,
    });
  }
  return events;
}

/**
 * A rating per player: 6.0 plus a nudge for their card rating, the result, their goals, assists,
 * saves and shots on target, minus goals conceded at the back and bookings, plus a little noise.
 */
function rateTeam(
  rng: Rng,
  side: MatchSide,
  team: SimTeam,
  events: readonly MatchEvent[],
  goalsFor: number,
  goalsAgainst: number,
): Record<string, number> {
  const result = Math.sign(goalsFor - goalsAgainst);
  const ratings: Record<string, number> = {};
  for (const { position, player } of team.slots) {
    const group = positionGroup(position);
    const mine = events.filter((e) => e.side === side && e.player === player.id);
    const goals = mine.filter((e) => e.type === "goal");
    let rating = 6 + (player.rating - 75) * 0.03 + result * 0.4;
    rating += goals.reduce((sum, e) => sum + (e.chance === "penalty" ? 0.8 : 1.2), 0);
    rating += 0.7 * events.filter((e) => e.side === side && e.assist === player.id).length;
    rating += 0.15 * mine.filter((e) => e.type === "save").length;
    rating -= 0.2 * mine.filter((e) => e.type === "miss" && e.chance === "big").length;
    rating -= 0.4 * mine.filter((e) => e.type === "yellow").length;
    if (group === "GK") {
      rating += 0.35 * events.filter((e) => e.side !== side && e.keeper === player.id).length;
      rating += goalsAgainst === 0 ? 0.8 : -0.4 * goalsAgainst;
    } else if (group === "DEF") {
      rating += goalsAgainst === 0 ? 0.5 : -0.25 * goalsAgainst;
    }
    rating += (rng() - 0.5) * 0.6;
    ratings[player.id] = round(clamp(rating, 3, 10), 1);
  }
  return ratings;
}

/** Plays one match. Both teams must have a keeper slot and at least one outfield slot. */
export function simulateMatch(home: SimTeam, away: SimTeam, seed: number): MatchResult {
  const rng = mulberry32(seed);
  const strength = { home: teamStrength(home), away: teamStrength(away) };

  // The better midfield keeps the ball; even midfields split it about evenly.
  const edge = (strength.home.control - strength.away.control) / 20;
  const share = clamp(1 / (1 + Math.exp(-edge)) + (rng() - 0.5) * 0.06, 0.3, 0.7);
  const possession = { home: Math.round(share * 100), away: 100 - Math.round(share * 100) };

  const meanShots = (side: MatchSide, rival: MatchSide, ball: number) =>
    BASE_SHOTS *
    (ball / 0.5) ** 0.8 *
    (strength[side].attack / Math.max(strength[rival].defence, 1)) ** 1.6;
  const shots = {
    home: poisson(rng, meanShots("home", "away", share)),
    away: poisson(rng, meanShots("away", "home", 1 - share)),
  };

  const chances = [
    ...playChances(rng, "home", home, away, shots.home),
    ...playChances(rng, "away", away, home, shots.away),
  ];
  const teams = { home, away };
  const chanceEvents: MatchEvent[] = chances.map((c) => {
    const keeper = keeperOf(teams[c.side === "home" ? "away" : "home"]);
    const type: MatchEventType = c.goal ? "goal" : c.onTarget ? "save" : "miss";
    return {
      minute: c.minute,
      side: c.side,
      type,
      player: c.shooter.player.id,
      ...(c.assist && { assist: c.assist.player.id }),
      ...(type === "save" && keeper && { keeper: keeper.player.id }),
      chance: c.chance,
      xg: c.xg,
    };
  });
  const events = [...chanceEvents, ...bookings(rng, "home", home), ...bookings(rng, "away", away)]
    // Stable order: by minute, then as drawn.
    .map((event, i) => ({ event, i }))
    .sort((a, b) => a.event.minute - b.event.minute || a.i - b.i)
    .map(({ event }) => event);

  const sideStats = (side: MatchSide): SideStats => {
    const mine = chances.filter((c) => c.side === side);
    return {
      goals: mine.filter((c) => c.goal).length,
      possession: possession[side],
      shots: mine.length,
      onTarget: mine.filter((c) => c.onTarget).length,
      xg: round(
        mine.reduce((sum, c) => sum + c.xg, 0),
        2,
      ),
      saves: chances.filter((c) => c.side !== side && c.onTarget && !c.goal).length,
      yellows: events.filter((e) => e.side === side && e.type === "yellow").length,
    };
  };
  const stats = { home: sideStats("home"), away: sideStats("away") };

  const ratings = {
    home: rateTeam(rng, "home", home, events, stats.home.goals, stats.away.goals),
    away: rateTeam(rng, "away", away, events, stats.away.goals, stats.home.goals),
  };

  // Highest rating; a tie goes to the winning side, then to home.
  const winner: MatchSide | null =
    stats.home.goals === stats.away.goals
      ? null
      : stats.home.goals > stats.away.goals
        ? "home"
        : "away";
  const candidates = (["home", "away"] as const).flatMap((side) =>
    Object.entries(ratings[side]).map(([player, rating]) => ({ side, player, rating })),
  );
  const best = candidates.reduce((top, c) =>
    c.rating > top.rating || (c.rating === top.rating && c.side === winner && top.side !== winner)
      ? c
      : top,
  );

  return { events, stats, ratings, playerOfMatch: { side: best.side, player: best.player } };
}

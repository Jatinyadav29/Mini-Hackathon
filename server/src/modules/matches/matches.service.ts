import { randomInt } from "node:crypto";
import { Types } from "mongoose";
import { AppError } from "../../lib/AppError.js";
import { PlayerModel } from "../players/player.model.js";
import { FORMATION_SLOTS, SQUAD_SIZE } from "../squads/squad.constants.js";
import { SquadModel, type SquadDocument } from "../squads/squad.model.js";
import { findVisible } from "../squads/squads.service.js";
import {
  RANDOM_OPPONENT_OVR_RANGE,
  RECENT_MATCHES_LIMIT,
  type MatchSide,
} from "./match.constants.js";
import { MatchModel } from "./match.model.js";
import type { PlayMatchBody } from "./match.schema.js";
import { simulateMatch, type SimPlayer, type SimTeam } from "./simulate.js";

/** Lineups in full, and only the owners' public fields (never the email). */
export const MATCH_POPULATE = [
  { path: "home.lineup.player" },
  { path: "away.lineup.player" },
  { path: "home.owner", select: "name avatar" },
  { path: "away.owner", select: "name avatar" },
];

/**
 * A public, full squad of someone else, close to `ovr` if there is one: what "random opponent"
 * plays. 404 NO_OPPONENT when nobody else has a public full squad yet.
 */
async function randomOpponent(userId: string, ovr: number) {
  const base = {
    visibility: "public",
    // Aggregation skips schema casting: compare with an ObjectId, not the string.
    owner: { $ne: new Types.ObjectId(userId) },
    [`slots.${SQUAD_SIZE - 1}`]: { $exists: true },
  };
  const near = {
    ...base,
    ovr: { $gte: ovr - RANDOM_OPPONENT_OVR_RANGE, $lte: ovr + RANDOM_OPPONENT_OVR_RANGE },
  };
  for (const filter of [near, base]) {
    const [hit] = await SquadModel.aggregate<{ _id: unknown }>([
      { $match: filter },
      { $sample: { size: 1 } },
      { $project: { _id: 1 } },
    ]);
    if (hit) return (await SquadModel.findById(hit._id))!;
  }
  throw new AppError(404, "NO_OPPONENT", "No public squad to play yet. Pick one of your own.");
}

/** A match needs a full XI on both sides. */
function checkFull(squad: SquadDocument, side: MatchSide) {
  if (squad.slots.length < SQUAD_SIZE) {
    throw new AppError(
      400,
      "SQUAD_INCOMPLETE",
      side === "home"
        ? "Your squad needs all 11 players to play a match."
        : "The opponent needs all 11 players to play a match.",
      { side },
    );
  }
}

type LeanPlayer = SimPlayer & { _id: unknown };

/** The squad as the engine sees it: each slot's formation position and the player's numbers. */
function simTeam(squad: SquadDocument, players: Map<string, LeanPlayer>, side: MatchSide): SimTeam {
  const positions = new Map(FORMATION_SLOTS[squad.formation].map((s) => [s.id, s.position]));
  const slots = squad.slots.map(({ slotId, player }) => {
    const found = players.get(player.toHexString());
    const position = positions.get(slotId);
    if (!found || !position) {
      throw new AppError(400, "SQUAD_INCOMPLETE", "A player in this squad no longer exists.", {
        side,
      });
    }
    return { slotId, position, player: found };
  });
  return { slots, chemistry: squad.chemistry };
}

/** Plays the caller's squad against `away` (or a random opponent) and stores the match. */
export async function playMatch(userId: string, body: PlayMatchBody) {
  const { squad: home, isOwner } = await findVisible(body.home, userId);
  if (!isOwner) throw AppError.forbidden("You can only play with your own squad");
  checkFull(home, "home");

  const away =
    body.away === "random"
      ? await randomOpponent(userId, home.ovr)
      : (await findVisible(body.away, userId)).squad;
  if (away._id.equals(home._id)) {
    throw AppError.validation([{ path: "body.away", message: "Pick a different squad to play" }]);
  }
  checkFull(away, "away");

  const ids = [...home.slots, ...away.slots].map((s) => s.player);
  const found = await PlayerModel.find(
    { _id: { $in: ids } },
    { positions: 1, rating: 1, stats: 1 },
  ).lean();
  const players = new Map<string, LeanPlayer>(
    found.map((p) => {
      const id = p._id.toHexString();
      return [id, { _id: p._id, id, positions: p.positions, rating: p.rating, stats: p.stats }];
    }),
  );

  const teams = { home: simTeam(home, players, "home"), away: simTeam(away, players, "away") };
  const seed = randomInt(2 ** 31);
  const result = simulateMatch(teams.home, teams.away, seed);

  const side = (squad: SquadDocument, key: MatchSide) => ({
    squad: squad._id,
    owner: squad.owner,
    name: squad.name,
    formation: squad.formation,
    cardTheme: squad.cardTheme,
    ...(squad.captainSlot && { captainSlot: squad.captainSlot }),
    ovr: squad.ovr,
    chemistry: squad.chemistry,
    lineup: teams[key].slots.map((s) => ({
      slotId: s.slotId,
      position: s.position,
      player: s.player.id,
      rating: result.ratings[key][s.player.id]!,
    })),
    stats: result.stats[key],
  });

  const match = await MatchModel.create({
    owner: userId,
    seed,
    visibility: home.visibility === "public" && away.visibility === "public" ? "public" : "private",
    home: side(home, "home"),
    away: side(away, "away"),
    events: result.events,
    playerOfMatch: result.playerOfMatch,
  });
  return match.populate(MATCH_POPULATE);
}

/** A public match for anyone; a private one only for whoever played it (else 404). */
export async function getMatch(id: string, viewerId: string | undefined) {
  const match = await MatchModel.findById(id);
  if (!match || (match.visibility !== "public" && match.owner.toHexString() !== viewerId)) {
    throw AppError.notFound("Match not found");
  }
  return match.populate(MATCH_POPULATE);
}

/** The caller's latest matches, newest first, without lineups or events (a results list). */
export async function listMine(userId: string) {
  return MatchModel.find({ owner: userId }, { events: 0, "home.lineup": 0, "away.lineup": 0 })
    .sort({ _id: -1 })
    .limit(RECENT_MATCHES_LIMIT);
}

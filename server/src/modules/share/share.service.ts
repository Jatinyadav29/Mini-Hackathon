import { isValidObjectId } from "mongoose";
import { MATCH_POPULATE } from "../matches/matches.service.js";
import { MatchModel } from "../matches/match.model.js";
import { calcChemistry, MAX_SQUAD_CHEMISTRY } from "../squads/chemistry.js";
import { FORMATION_SLOTS } from "../squads/squad.constants.js";
import { SquadModel } from "../squads/squad.model.js";
import { SQUAD_POPULATE } from "../squads/squads.service.js";
import { loadImages, type ImageLoader } from "./og/images.js";
import type { MatchImageData, MatchImageSide } from "./og/matchImage.js";
import type { OgPlayer } from "./og/parts.js";
import type { SquadImageData } from "./og/squadImage.js";

/** The populated fields share pages and images read. */
interface PopulatedPlayer {
  _id: { toHexString(): string };
  name: string;
  rating: number;
  imageUrl: string;
  nation: string;
  league: string;
  club: string;
  positions: string[];
}

interface Owner {
  name: string;
}

/**
 * Share links and images are for everyone (crawlers have no session), so they only ever show
 * public squads and matches. Anything else, a bad id included, is null: the page then falls back
 * to the plain app link and the image route to a 404.
 */
export async function findPublicSquad(id: string) {
  if (!isValidObjectId(id)) return null;
  const squad = await SquadModel.findOne({ _id: id, visibility: "public" }).populate(
    SQUAD_POPULATE,
  );
  if (!squad) return null;

  const playerBySlot = new Map(
    squad.slots.map((slot) => [slot.slotId, slot.player as unknown as PopulatedPlayer | null]),
  );
  const formationSlots = FORMATION_SLOTS[squad.formation];
  // Live, like the viewer: squads saved before chemistry existed store 0.
  const chemistry = calcChemistry(
    squad.formation,
    formationSlots.map((slot) => ({ ...slot, player: playerBySlot.get(slot.id) ?? undefined })),
  ).total;

  return {
    id: squad.id as string,
    name: squad.name,
    owner: (squad.owner as unknown as Owner).name,
    formation: squad.formation,
    ovr: squad.ovr,
    chemistry,
    cost: squad.cost,
    budget: squad.budget ?? null,
    captainSlot: squad.captainSlot ?? null,
    /** Changes on every save: part of the image's cache key and URL. */
    version: squad.updatedAt.getTime(),
    slots: formationSlots.map((slot) => ({ ...slot, player: playerBySlot.get(slot.id) ?? null })),
  };
}

export type PublicSquad = NonNullable<Awaited<ReturnType<typeof findPublicSquad>>>;

export async function findPublicMatch(id: string) {
  if (!isValidObjectId(id)) return null;
  const match = await MatchModel.findOne({ _id: id, visibility: "public" }).populate(
    MATCH_POPULATE,
  );
  if (!match) return null;

  const players = new Map<string, PopulatedPlayer>();
  for (const side of [match.home, match.away]) {
    for (const entry of side.lineup) {
      const player = entry.player as unknown as PopulatedPlayer | null;
      if (player) players.set(player._id.toHexString(), player);
    }
  }

  const side = (key: "home" | "away") => {
    const team = match[key];
    const scorers = new Map<string, number[]>();
    for (const event of match.events) {
      if (event.side !== key || event.type !== "goal") continue;
      const name = players.get(event.player.toHexString())?.name ?? "Unknown";
      scorers.set(name, [...(scorers.get(name) ?? []), event.minute]);
    }
    return {
      name: team.name,
      owner: (team.owner as unknown as Owner | null)?.name ?? "Unknown",
      goals: team.stats.goals,
      possession: team.stats.possession,
      shots: team.stats.shots,
      xg: team.stats.xg,
      scorers: [...scorers].map(([name, minutes]) => ({ name, minutes })),
    } satisfies MatchImageSide;
  };

  const pick = match.playerOfMatch;
  const potmSide = pick ? match[pick.side] : null;
  const potmId = pick?.player.toHexString();
  const potm = potmId ? players.get(potmId) : undefined;
  const potmRating = potmSide?.lineup.find(
    (entry) => (entry.player as unknown as PopulatedPlayer | null)?._id.toHexString() === potmId,
  )?.rating;

  return {
    id: match.id as string,
    home: side("home"),
    away: side("away"),
    playerOfMatch:
      potm && potmSide && potmRating !== undefined
        ? { player: potm, matchRating: potmRating, team: potmSide.name }
        : null,
  };
}

export type PublicMatch = NonNullable<Awaited<ReturnType<typeof findPublicMatch>>>;

function toOgPlayer(player: PopulatedPlayer, images: Map<string, string | null>): OgPlayer {
  return { name: player.name, rating: player.rating, image: images.get(player.imageUrl) ?? null };
}

export async function squadImageData(
  squad: PublicSquad,
  loadImage: ImageLoader,
): Promise<SquadImageData> {
  const images = await loadImages(
    squad.slots.flatMap((slot) => (slot.player ? [slot.player.imageUrl] : [])),
    loadImage,
  );
  return {
    name: squad.name,
    owner: squad.owner,
    formation: squad.formation,
    ovr: squad.ovr,
    chemistry: squad.chemistry,
    maxChemistry: MAX_SQUAD_CHEMISTRY,
    budget: squad.budget ? { cost: squad.cost, cap: squad.budget } : null,
    slots: squad.slots.map((slot) => ({
      slotId: slot.id,
      position: slot.position,
      player: slot.player ? toOgPlayer(slot.player, images) : null,
      captain: slot.id === squad.captainSlot,
    })),
  };
}

export async function matchImageData(
  match: PublicMatch,
  loadImage: ImageLoader,
): Promise<MatchImageData> {
  const potm = match.playerOfMatch;
  const images = await loadImages(potm ? [potm.player.imageUrl] : [], loadImage);
  return {
    home: match.home,
    away: match.away,
    playerOfMatch: potm
      ? {
          player: toOgPlayer(potm.player, images),
          matchRating: potm.matchRating,
          team: potm.team,
        }
      : null,
  };
}

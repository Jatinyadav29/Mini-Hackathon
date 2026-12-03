import type { Player } from "@/types";

/** The player's photo, or a generated initials avatar when the data has none. */
export const playerAvatarUrl = (player: Player): string =>
  player.image ||
  `https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=0284c7&color=fff`;

/** Three-letter country label, e.g. "Argentina" → "ARG". */
export const countryCode = (player: Player): string =>
  player.country ? player.country.slice(0, 3).toUpperCase() : "N/A";

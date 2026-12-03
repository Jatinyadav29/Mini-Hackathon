/** Formations from the Phase 2 plan. Only 4-3-3 has slot data on the client so far. */
export const FORMATIONS = ["4-3-3", "4-4-2", "4-2-3-1", "3-5-2", "4-1-2-1-2"] as const;
export type Formation = (typeof FORMATIONS)[number];

export const SQUAD_MODES = ["free", "draft", "budget"] as const;
export type SquadMode = (typeof SQUAD_MODES)[number];

export const SQUAD_VISIBILITIES = ["private", "public"] as const;
export type SquadVisibility = (typeof SQUAD_VISIBILITIES)[number];

export const SQUAD_SIZE = 11;

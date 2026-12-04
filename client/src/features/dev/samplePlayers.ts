import type { Player } from "@/types";

/**
 * A stand-in cutout (our own SVG) for the dev sheets, so card art and Frost's
 * blurred echo can be checked without the API.
 */
export const SAMPLE_CUTOUT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='k' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23e2483d'/%3E%3Cstop offset='1' stop-color='%238f1d17'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M200 228c-90 0-152 52-160 172h320c-8-120-70-172-160-172z' fill='url(%23k)'/%3E%3Cpath d='M168 228h64l-32 42z' fill='%23f4f1ea'/%3E%3Ccircle cx='200' cy='142' r='70' fill='%23c98d63'/%3E%3Cpath d='M132 128c4-46 36-70 70-70s64 22 68 66c-20-20-44-28-68-26-28 2-52 12-70 30z' fill='%232b1d14'/%3E%3C/svg%3E";

/** Fictional players for the dev sheets. Only SAMPLE_WITH_ART has an image; the rest show the initials fallback. */
const base = {
  slug: "",
  league: "Dev League",
  club: "Dev FC",
  price: 0,
  imageUrl: "",
  tags: [],
} satisfies Partial<Player>;

export const SAMPLE_PLAYERS: Player[] = [
  {
    ...base,
    id: "dev-1",
    name: "Marco Vellani",
    nation: "Italy",
    nationCode: "it",
    positions: ["ST", "CF"],
    rating: 91,
    stats: { pac: 94, sho: 92, pas: 80, dri: 90, def: 38, phy: 79 },
  },
  {
    ...base,
    id: "dev-2",
    name: "Tomás Ibarrondo Llorente",
    nation: "Spain",
    nationCode: "es",
    positions: ["CM", "CDM"],
    rating: 87,
    stats: { pac: 72, sho: 78, pas: 89, dri: 86, def: 77, phy: 80 },
  },
  {
    ...base,
    id: "dev-3",
    name: "Kwame Asante",
    nation: "Ghana",
    nationCode: "gh",
    positions: ["CB"],
    rating: 79,
    stats: { pac: 70, sho: 40, pas: 64, dri: 62, def: 81, phy: 84 },
  },
  {
    ...base,
    id: "dev-4",
    name: "Ivo Lindqvist",
    nation: "Sweden",
    nationCode: "se",
    positions: ["GK"],
    rating: 84,
    stats: { pac: 85, sho: 82, pas: 77, dri: 88, def: 52, phy: 84 },
  },
  {
    ...base,
    id: "dev-5",
    name: "Rui Tavares",
    nation: "Portugal",
    nationCode: "pt",
    positions: ["RW", "RM"],
    rating: 68,
    stats: { pac: 82, sho: 63, pas: 64, dri: 71, def: 30, phy: 55 },
  },
  {
    ...base,
    id: "dev-6",
    name: "Dan Okafor",
    nation: "Nigeria",
    nationCode: "ng",
    positions: ["LB"],
    rating: 61,
    stats: { pac: 74, sho: 38, pas: 55, dri: 60, def: 59, phy: 63 },
  },
];

/** The second sample player with the stand-in cutout. */
export const SAMPLE_WITH_ART: Player = {
  ...SAMPLE_PLAYERS[1],
  id: "dev-art",
  imageUrl: SAMPLE_CUTOUT,
};

/** Players from several nations, for the Nation card row. */
export const SAMPLE_NATIONS: Player[] = (
  [
    ["br", "Brazil"],
    ["fr", "France"],
    ["gb-eng", "England"],
    ["nl", "Netherlands"],
    ["jp", "Japan"],
    ["ar", "Argentina"],
    ["lu", "Luxembourg"],
  ] as const
).map(([nationCode, nation], i) => ({
  ...SAMPLE_PLAYERS[i % SAMPLE_PLAYERS.length],
  id: `dev-nation-${nationCode}`,
  nation,
  nationCode,
}));

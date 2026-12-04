import type { Player } from "@/types";

/** Fictional players for the dev sheets. No images, so cards show the initials fallback. */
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

import type { CardVariant, Player } from "@/types";

interface Kit {
  /** Shirt colours, top to bottom. */
  shirt: [string, string];
  collar: string;
  skin: string;
  hair: string;
}

/**
 * A stand-in player cutout (our own flat SVG: shirt, collar, head, hair) in the given kit, as a
 * data URI. The landing shows fictional players, so it needs art that is neither real nor EA's.
 */
export function kitCutout({ shirt, collar, skin, hair }: Kit): string {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'>` +
    `<defs><linearGradient id='k' x1='0' y1='0' x2='0' y2='1'>` +
    `<stop offset='0' stop-color='${shirt[0]}'/><stop offset='1' stop-color='${shirt[1]}'/>` +
    `</linearGradient></defs>` +
    `<path d='M200 228c-90 0-152 52-160 172h320c-8-120-70-172-160-172z' fill='url(#k)'/>` +
    `<path d='M168 228h64l-32 42z' fill='${collar}'/>` +
    `<circle cx='200' cy='142' r='70' fill='${skin}'/>` +
    `<path d='M132 128c4-46 36-70 70-70s64 22 68 66c-20-20-44-28-68-26-28 2-52 12-70 30z' fill='${hair}'/>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** A fictional player shown on the landing, with the card design it is shown in. */
export interface ShowcasePlayer extends Player {
  cardVariant: CardVariant;
  /** One line under the card in the design showcase. */
  blurb: string;
}

const base = {
  slug: "",
  league: "Showcase League",
  price: 0,
  tags: [],
} satisfies Partial<Player>;

/**
 * One fictional player per card design, in the order the showcase shows them. The first three
 * (Obsidian, Prism, Crown) are the hero's fan. Names, clubs and kits are made up.
 */
export const SHOWCASE_PLAYERS: ShowcasePlayer[] = [
  {
    ...base,
    id: "show-obsidian",
    name: "Aurelio Danti",
    nation: "Italy",
    nationCode: "it",
    club: "Porto Vela",
    positions: ["ST", "CF"],
    rating: 92,
    stats: { pac: 91, sho: 94, pas: 81, dri: 90, def: 39, phy: 82 },
    imageUrl: kitCutout({
      shirt: ["#2b3550", "#0d1120"],
      collar: "#d6b25e",
      skin: "#c98d63",
      hair: "#2b1d14",
    }),
    cardVariant: "obsidian",
    blurb: "90+ · black glass, rising embers",
  },
  {
    ...base,
    id: "show-prism",
    name: "Sami Okoro",
    nation: "Nigeria",
    nationCode: "ng",
    club: "Lagos Harbour",
    positions: ["CAM", "CM"],
    rating: 88,
    stats: { pac: 84, sho: 83, pas: 90, dri: 91, def: 52, phy: 70 },
    imageUrl: kitCutout({
      shirt: ["#1f8a4c", "#0d4a29"],
      collar: "#f4f1ea",
      skin: "#7a4a2e",
      hair: "#140d09",
    }),
    cardVariant: "prism",
    blurb: "86–89 · holo foil that follows the light",
  },
  {
    ...base,
    id: "show-crown",
    name: "Jonas Feldt",
    nation: "Germany",
    nationCode: "de",
    club: "Nordhafen",
    positions: ["CB"],
    rating: 84,
    stats: { pac: 72, sho: 45, pas: 70, dri: 66, def: 86, phy: 85 },
    imageUrl: kitCutout({
      shirt: ["#f4f1ea", "#c9ccd6"],
      collar: "#1d1404",
      skin: "#e3b48e",
      hair: "#a8743a",
    }),
    cardVariant: "crown",
    blurb: "75–85 · layered gold, bevelled frame",
  },
  {
    ...base,
    id: "show-chrome",
    name: "Rui Tavares",
    nation: "Portugal",
    nationCode: "pt",
    club: "Costa Azul",
    positions: ["RW", "RM"],
    rating: 72,
    stats: { pac: 86, sho: 68, pas: 66, dri: 75, def: 31, phy: 58 },
    imageUrl: kitCutout({
      shirt: ["#d0312d", "#7d1614"],
      collar: "#f4f1ea",
      skin: "#c98d63",
      hair: "#1c130d",
    }),
    cardVariant: "chrome",
    blurb: "65–74 · polished metal",
  },
  {
    ...base,
    id: "show-forged",
    name: "Dan Okafor",
    nation: "Ghana",
    nationCode: "gh",
    club: "Accra Lions",
    positions: ["LB"],
    rating: 63,
    stats: { pac: 76, sho: 38, pas: 57, dri: 61, def: 60, phy: 66 },
    imageUrl: kitCutout({
      shirt: ["#e2b33d", "#9a6f12"],
      collar: "#1d1404",
      skin: "#5e3a24",
      hair: "#120b07",
    }),
    cardVariant: "forged",
    blurb: "Under 65 · brushed bronze",
  },
  {
    ...base,
    id: "show-neon",
    name: "Kenji Arata",
    nation: "Japan",
    nationCode: "jp",
    club: "Shinkai City",
    positions: ["LW"],
    rating: 85,
    stats: { pac: 93, sho: 80, pas: 78, dri: 89, def: 34, phy: 61 },
    imageUrl: kitCutout({
      shirt: ["#1b2a8f", "#0b1046"],
      collar: "#ff3df0",
      skin: "#e8bf98",
      hair: "#0d0d10",
    }),
    cardVariant: "neon",
    blurb: "Special · synthwave grid, spinning rim",
  },
  {
    ...base,
    id: "show-marble",
    name: "Étienne Morel",
    nation: "France",
    nationCode: "fr",
    club: "Lyon Rive",
    positions: ["CM", "CDM"],
    rating: 89,
    stats: { pac: 70, sho: 79, pas: 92, dri: 87, def: 78, phy: 76 },
    imageUrl: kitCutout({
      shirt: ["#1d3b8f", "#0e1d4a"],
      collar: "#f4f1ea",
      skin: "#d9a57c",
      hair: "#3b2a1c",
    }),
    cardVariant: "marble",
    blurb: "Icon · veined marble, gold leaf",
  },
  {
    ...base,
    id: "show-frost",
    name: "Ivo Lindqvist",
    nation: "Sweden",
    nationCode: "se",
    club: "Göta Norr",
    positions: ["GK"],
    rating: 86,
    stats: { pac: 85, sho: 83, pas: 76, dri: 88, def: 54, phy: 84 },
    imageUrl: kitCutout({
      shirt: ["#57c4e5", "#1f6f8b"],
      collar: "#0b2236",
      skin: "#efc9a6",
      hair: "#d9b46a",
    }),
    cardVariant: "frost",
    blurb: "Winter · ice facets, twinkle",
  },
  {
    ...base,
    id: "show-nation",
    name: "Lucas Prado",
    nation: "Brazil",
    nationCode: "br",
    club: "Rio Verde",
    positions: ["ST"],
    rating: 87,
    stats: { pac: 89, sho: 88, pas: 77, dri: 90, def: 33, phy: 74 },
    imageUrl: kitCutout({
      shirt: ["#ffd23f", "#d1a400"],
      collar: "#1f8a4c",
      skin: "#a86d47",
      hair: "#1a110b",
    }),
    cardVariant: "nation",
    blurb: "Nation · flag colours, waving banner",
  },
  {
    ...base,
    id: "show-halftone",
    name: "Mateo Ruiz",
    nation: "Argentina",
    nationCode: "ar",
    club: "Plata Sur",
    positions: ["CAM"],
    rating: 90,
    stats: { pac: 82, sho: 88, pas: 91, dri: 93, def: 40, phy: 66 },
    imageUrl: kitCutout({
      shirt: ["#8fd0f5", "#f4f1ea"],
      collar: "#0b0b0b",
      skin: "#d6a07a",
      hair: "#2a1a10",
    }),
    cardVariant: "halftone",
    blurb: "Hero · comic halftone, speed lines",
  },
];

/** The hero's fan, left to right: the centre card is the star. */
export const HERO_FAN = [SHOWCASE_PLAYERS[2]!, SHOWCASE_PLAYERS[0]!, SHOWCASE_PLAYERS[1]!];

export interface LandingCta {
  to: string;
  label: string;
}

/** The hero's two actions: one volt, one quiet (DESIGN.md: never two volt CTAs side by side). */
export function landingCtas(signedIn: boolean): { primary: LandingCta; secondary: LandingCta } {
  return signedIn
    ? {
        primary: { to: "/draft/play", label: "Start a draft" },
        secondary: { to: "/draft", label: "Free build" },
      }
    : {
        primary: { to: "/register", label: "Start drafting, free" },
        secondary: { to: "/login", label: "Sign in" },
      };
}

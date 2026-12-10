import { OG_HEIGHT, OG_WIDTH, SITE_NAME } from "../share.constants.js";
import { box, image, text, type OgChild, type OgNode, type Style } from "./node.js";
import { COLOR, FONT, RANK_COLOR, playerRank } from "./theme.js";

/** What the images need of a player. `image` is the loaded data URI (null: show initials). */
export interface OgPlayer {
  name: string;
  rating: number;
  image: string | null;
}

const SUFFIXES = new Set(["jr", "jr.", "junior", "sr", "sr.", "ii", "iii"]);
const PARTICLES = new Set([
  "de",
  "da",
  "di",
  "do",
  "dos",
  "del",
  "der",
  "van",
  "von",
  "le",
  "la",
  "ten",
  "ter",
]);

/**
 * The name a small chip shows: short names whole ("Vini Jr."), else the last name with its
 * particle ("De Bruyne") and without a suffix.
 */
export function surname(name: string) {
  const words = name.trim().split(/\s+/);
  if (name.length <= 10 || words.length === 1) return name.trim();
  const end = SUFFIXES.has(words.at(-1)!.toLowerCase()) ? words.length - 1 : words.length;
  let start = end - 1;
  while (start > 1 && PARTICLES.has(words[start - 1]!.toLowerCase())) start -= 1;
  return words.slice(start, end).join(" ");
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** Small caps label, the app's `hud-label`. */
export function label(value: string, style: Style = {}) {
  return text(
    {
      fontFamily: FONT.display,
      fontWeight: 700,
      fontSize: 22,
      letterSpacing: 3,
      textTransform: "uppercase",
      color: COLOR.dim,
      ...style,
    },
    value,
  );
}

/** The volt wordmark row every image carries. */
export function brand() {
  return box(
    { alignItems: "center", gap: 12 },
    box({ width: 14, height: 14, backgroundColor: COLOR.volt, transform: "rotate(45deg)" }),
    label(SITE_NAME, { color: COLOR.volt, fontSize: 24 }),
  );
}

/** A big number over its label (OVR, CHEM, ...). */
export function readout(name: string, value: string, color: string = COLOR.fg) {
  return box(
    { flexDirection: "column" },
    label(name, { fontSize: 20 }),
    text({ fontFamily: FONT.display, fontWeight: 800, fontSize: 64, lineHeight: 1, color }, value),
  );
}

/** A round player portrait ringed in the card's rank color, rating pill below. */
export function playerChip(player: OgPlayer, size: number, extra?: OgChild): OgNode {
  const ring = RANK_COLOR[playerRank(player.rating)];
  const portrait = player.image
    ? image(player.image, size - 8, { objectFit: "contain", objectPosition: "top" })
    : text(
        { fontFamily: FONT.display, fontWeight: 800, fontSize: size * 0.36, color: COLOR.dim },
        initials(player.name),
      );
  return box(
    { flexDirection: "column", alignItems: "center", position: "relative" },
    box(
      {
        width: size,
        height: size,
        borderRadius: size,
        border: `4px solid ${ring}`,
        backgroundColor: COLOR.surface2,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      },
      portrait,
    ),
    text(
      {
        marginTop: -14,
        padding: "0 10px",
        height: 26,
        alignItems: "center",
        borderRadius: 4,
        backgroundColor: ring,
        color: COLOR.bg,
        fontFamily: FONT.display,
        fontWeight: 800,
        fontSize: 22,
      },
      player.rating,
    ),
    extra ?? null,
  );
}

/** The dark stage with a brand glow: every image's background. */
export function frame(style: Style, ...children: OgChild[]) {
  return box(
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      backgroundColor: COLOR.bg,
      backgroundImage: `radial-gradient(circle at 18% 0%, rgba(42, 99, 246, 0.35), transparent 55%), radial-gradient(circle at 100% 100%, rgba(212, 255, 58, 0.08), transparent 45%)`,
      color: COLOR.fg,
      fontFamily: FONT.body,
      ...style,
    },
    ...children,
  );
}

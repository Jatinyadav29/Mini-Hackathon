import { contrastRatio, parseColor } from "@/lib/contrast";

/**
 * Nation card colours, keyed by the player's `nationCode` (ISO alpha-2, or
 * `gb-eng` style): the main kit/flag colour first (the card face), then two
 * accents (stripes), then the 3-letter code printed faded in the background.
 * Our own picks from flag colours; deep enough that one ink reads on the face.
 */
const PALETTE: Record<string, [n1: string, n2: string, n3: string, code: string]> = {
  ar: ["#6cace4", "#ffffff", "#f6b40e", "ARG"],
  au: ["#ffcd00", "#00843d", "#012169", "AUS"],
  at: ["#c8102e", "#ffffff", "#1a1a1a", "AUT"],
  ba: ["#002395", "#fecb00", "#ffffff", "BIH"],
  be: ["#c8102e", "#1a1a1a", "#fdda24", "BEL"],
  br: ["#fedd00", "#009c3b", "#002776", "BRA"],
  ca: ["#c8102e", "#ffffff", "#1a1a1a", "CAN"],
  cd: ["#007fff", "#f7d618", "#ce1021", "COD"],
  ch: ["#c8102e", "#ffffff", "#8a0a1e", "SUI"],
  ci: ["#f77f00", "#ffffff", "#009e60", "CIV"],
  cl: ["#c8102e", "#0039a6", "#ffffff", "CHI"],
  cm: ["#007a5e", "#ce1126", "#fcd116", "CMR"],
  co: ["#fcd116", "#003893", "#ce1126", "COL"],
  cv: ["#003893", "#ffffff", "#cf2027", "CPV"],
  cz: ["#11457e", "#d7141a", "#ffffff", "CZE"],
  de: ["#1a1a1a", "#dd0000", "#ffce00", "GER"],
  dk: ["#c8102e", "#ffffff", "#8a0a1e", "DEN"],
  dz: ["#006633", "#ffffff", "#d21034", "ALG"],
  ec: ["#ffd100", "#034ea2", "#ef3340", "ECU"],
  eg: ["#c8102e", "#ffffff", "#1a1a1a", "EGY"],
  es: ["#c60b1e", "#ffc400", "#8a0a16", "ESP"],
  fi: ["#002f6c", "#ffffff", "#5b8fd1", "FIN"],
  fr: ["#002654", "#ffffff", "#ed2939", "FRA"],
  "gb-eng": ["#f5f5f5", "#ce1124", "#012169", "ENG"],
  "gb-sct": ["#005eb8", "#ffffff", "#0b2f6b", "SCO"],
  "gb-wls": ["#c8102e", "#ffffff", "#00b140", "WAL"],
  "gb-nir": ["#00843d", "#ffffff", "#c8102e", "NIR"],
  ge: ["#f5f5f5", "#da291c", "#8a0a1e", "GEO"],
  gh: ["#006b3f", "#fcd116", "#ce1126", "GHA"],
  gn: ["#c8102e", "#fcd116", "#009460", "GUI"],
  gr: ["#0d5eaf", "#ffffff", "#7fb2e5", "GRE"],
  hr: ["#c8102e", "#ffffff", "#171796", "CRO"],
  hu: ["#c8102e", "#ffffff", "#477050", "HUN"],
  ie: ["#007a4d", "#ffffff", "#ff883e", "IRL"],
  ir: ["#1b7a3a", "#ffffff", "#da0000", "IRN"],
  is: ["#02529c", "#ffffff", "#dc1e35", "ISL"],
  it: ["#0064aa", "#ffffff", "#009246", "ITA"],
  jm: ["#fed100", "#009b3a", "#1a1a1a", "JAM"],
  jp: ["#1d2088", "#ffffff", "#bc002d", "JPN"],
  kr: ["#c60c30", "#003478", "#ffffff", "KOR"],
  ma: ["#c1272d", "#006233", "#ffffff", "MAR"],
  ml: ["#14b53a", "#fcd116", "#ce1126", "MLI"],
  mx: ["#006847", "#ffffff", "#ce1126", "MEX"],
  ng: ["#008751", "#ffffff", "#1a1a1a", "NGA"],
  nl: ["#f36c21", "#21468b", "#ffffff", "NED"],
  no: ["#ba0c2f", "#00205b", "#ffffff", "NOR"],
  pe: ["#f5f5f5", "#d91023", "#8a0a16", "PER"],
  pl: ["#c8102e", "#ffffff", "#8a0a1e", "POL"],
  pt: ["#c8102e", "#046a38", "#ffe900", "POR"],
  py: ["#c8102e", "#0038a8", "#ffffff", "PAR"],
  qa: ["#8a1538", "#ffffff", "#c9a0ad", "QAT"],
  ro: ["#fcd116", "#002b7f", "#ce1126", "ROU"],
  rs: ["#c6363c", "#0c4076", "#ffffff", "SRB"],
  sa: ["#006c35", "#ffffff", "#0b4d2a", "KSA"],
  se: ["#fecc00", "#006aa7", "#004b7a", "SWE"],
  si: ["#0057b8", "#ffffff", "#ed1c24", "SVN"],
  sk: ["#0b4ea2", "#ffffff", "#ee1c25", "SVK"],
  sn: ["#00853f", "#fdef42", "#e31b23", "SEN"],
  tn: ["#c8102e", "#ffffff", "#8a0a1e", "TUN"],
  tr: ["#c8102e", "#ffffff", "#8a0a1e", "TUR"],
  ua: ["#ffd500", "#005bbb", "#003d7d", "UKR"],
  us: ["#0a3161", "#b31942", "#ffffff", "USA"],
  uy: ["#55b5e5", "#ffffff", "#1a1a1a", "URU"],
  ve: ["#7a1e2c", "#ffcc00", "#00247d", "VEN"],
  za: ["#007749", "#ffb81c", "#1a1a1a", "RSA"],
};

/** Unknown nations: the tokens' fallback blue. */
const FALLBACK: [string, string, string] = ["#1e40af", "#ffffff", "#93c5fd"];

const INK_LIGHT = "#ffffff";
const INK_DARK = "#0b0b0b";

export interface NationTheme {
  n1: string;
  n2: string;
  n3: string;
  /** Text colour on n1: white or near-black, whichever contrasts more. */
  ink: string;
  /** Printed faded behind the art. */
  code: string;
}

/** Colours for a Nation card. Unknown nations get the fallback blue and the name's first letters. */
export function nationTheme(player: { nationCode: string; nation: string }): NationTheme {
  const entry = PALETTE[player.nationCode];
  const [n1, n2, n3] = entry ?? FALLBACK;
  const code = entry?.[3] ?? (player.nation.slice(0, 3).toUpperCase() || "—");
  const bg = parseColor(n1)!;
  const light = contrastRatio(parseColor(INK_LIGHT)!, bg);
  const dark = contrastRatio(parseColor(INK_DARK)!, bg);
  return { n1, n2, n3, ink: light >= dark ? INK_LIGHT : INK_DARK, code };
}

/** Every nation with its own palette (for tests and the dev sheet). */
export const NATION_CODES = Object.keys(PALETTE);

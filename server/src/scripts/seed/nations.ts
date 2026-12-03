import { toSearchName } from "../../modules/players/player.constants.js";

/**
 * FC nation names that Intl's English region names don't produce, plus the home nations
 * (flag-icons style `gb-eng` codes, see `Player.nationCode`).
 */
const OVERRIDES: Record<string, string> = {
  england: "gb-eng",
  scotland: "gb-sct",
  wales: "gb-wls",
  "northern ireland": "gb-nir",
  "republic of ireland": "ie",
  "korea republic": "kr",
  "korea dpr": "kp",
  "china pr": "cn",
  "chinese taipei": "tw",
  "congo dr": "cd",
  congo: "cg",
  "cape verde islands": "cv",
  "cape verde": "cv",
  "guinea bissau": "gw",
  turkey: "tr",
  turkiye: "tr",
  "czech republic": "cz",
  usa: "us",
  "united states": "us",
  palestine: "ps",
  "fyr macedonia": "mk",
  "ivory coast": "ci",
  "st kitts and nevis": "kn",
  "st lucia": "lc",
  "st vincent and the grenadines": "vc",
  "sao tome and principe": "st",
  swaziland: "sz",
  "east timor": "tl",
  "brunei darussalam": "bn",
  "hong kong": "hk",
  macau: "mo",
  kosovo: "xk",
};

/** "Bosnia & Herzegovina", "St. Lucia", "Myanmar (Burma)" → comparable keys. */
function key(name: string): string {
  return toSearchName(
    name
      .replace(/\(.*?\)/g, "")
      .replace(/&/g, " and ")
      .replace(/\bSAR China\b/g, "")
      .replace(/\bSaint\b/g, "St"),
  );
}

let byName: Map<string, string> | undefined;

function regionNames(): Map<string, string> {
  if (byName) return byName;
  const display = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  byName = new Map();
  for (const a of letters) {
    for (const b of letters) {
      const code = a + b;
      const name = display.of(code);
      // Skip deprecated aliases (FX → "France", DD → "Germany", UK → "United Kingdom"…).
      const canonical = Intl.getCanonicalLocales(`und-${code}`)[0] === `und-${code}`;
      if (name && canonical) byName.set(key(name), code.toLowerCase());
    }
  }
  for (const [name, code] of Object.entries(OVERRIDES)) byName.set(name, code);
  return byName;
}

/** Lowercase ISO 3166-1 alpha-2 (or `gb-eng` style) for an FC nation name, or undefined. */
export function nationCode(nation: string): string | undefined {
  return regionNames().get(key(nation));
}

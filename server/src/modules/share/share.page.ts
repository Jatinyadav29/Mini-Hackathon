import { OG_HEIGHT, OG_WIDTH, SITE_NAME } from "./share.constants.js";
import type { PublicMatch, PublicSquad } from "./share.service.js";

export interface SharePage {
  title: string;
  description: string;
  /** Where people go: the app's own page for the squad or match (absolute). */
  appUrl: string;
  /** This share link (absolute): `og:url`. */
  shareUrl: string;
  /** Absent for a squad or match that isn't public: then the page has no image. */
  image?: { url: string; alt: string };
}

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Names are user input: everything put into the page goes through this. */
export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char]!);
}

/**
 * A tiny page for link-preview crawlers (they don't run the SPA): Open Graph and Twitter tags,
 * then an instant redirect to the app page for people. No script, so it works under the strict
 * CSP the route sends.
 */
export function renderSharePage(page: SharePage) {
  const e = escapeHtml;
  const meta = (attr: "property" | "name", key: string, value: string) =>
    `<meta ${attr}="${key}" content="${e(value)}">`;
  const image = page.image
    ? [
        meta("property", "og:image", page.image.url),
        meta("property", "og:image:type", "image/png"),
        meta("property", "og:image:width", String(OG_WIDTH)),
        meta("property", "og:image:height", String(OG_HEIGHT)),
        meta("property", "og:image:alt", page.image.alt),
        meta("name", "twitter:image", page.image.url),
        meta("name", "twitter:image:alt", page.image.alt),
      ]
    : [];
  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    `<title>${e(page.title)}</title>`,
    meta("name", "description", page.description),
    `<link rel="canonical" href="${e(page.appUrl)}">`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", SITE_NAME),
    meta("property", "og:title", page.title),
    meta("property", "og:description", page.description),
    meta("property", "og:url", page.shareUrl),
    ...image,
    meta("name", "twitter:card", page.image ? "summary_large_image" : "summary"),
    meta("name", "twitter:title", page.title),
    meta("name", "twitter:description", page.description),
    `<meta http-equiv="refresh" content="0; url=${e(page.appUrl)}">`,
    '<meta name="robots" content="noindex">',
    "</head>",
    "<body>",
    `<p><a href="${e(page.appUrl)}">Open ${e(page.title)} in ${SITE_NAME}</a></p>`,
    "</body>",
    "</html>",
  ].join("\n");
}

/** `https://app` + path, for the absolute URLs crawlers need. */
type Url = (path: string) => string;

export function squadPage(id: string, squad: PublicSquad | null, url: Url): SharePage {
  const appUrl = url(`/squad/${id}`);
  const shareUrl = url(`/s/${id}`);
  if (!squad) {
    return {
      title: SITE_NAME,
      description: "Build and draft football squads with original collectible player cards.",
      appUrl,
      shareUrl,
    };
  }
  const filled = squad.slots.filter((slot) => slot.player).length;
  const captain = squad.slots.find((slot) => slot.id === squad.captainSlot)?.player;
  const parts = [
    `${squad.formation} · ${squad.ovr} OVR · ${squad.chemistry} chemistry`,
    filled < squad.slots.length ? `${filled}/11 players` : null,
    captain ? `captained by ${captain.name}` : null,
  ].filter(Boolean);
  return {
    title: `${squad.name} by ${squad.owner}`,
    description: `${parts.join(", ")}. Built in ${SITE_NAME}.`,
    appUrl,
    shareUrl,
    image: {
      url: url(`/og/s/${id}.png?v=${squad.version}`),
      alt: `${squad.name}: ${squad.formation}, ${squad.ovr} OVR, on a pitch`,
    },
  };
}

export function matchPage(id: string, match: PublicMatch | null, url: Url): SharePage {
  const appUrl = url(`/match/${id}`);
  const shareUrl = url(`/m/${id}`);
  if (!match) {
    return {
      title: SITE_NAME,
      description: "Squad-vs-squad match reports from Squad Draft Studio.",
      appUrl,
      shareUrl,
    };
  }
  const { home, away, playerOfMatch } = match;
  const score = `${home.name} ${home.goals}–${away.goals} ${away.name}`;
  const scorers = [...home.scorers, ...away.scorers].map((s) => s.name);
  const parts = [
    `Full time: ${score}`,
    scorers.length > 0 ? `Goals: ${scorers.join(", ")}` : "No goals",
    playerOfMatch ? `Player of the match: ${playerOfMatch.player.name}` : null,
  ].filter(Boolean);
  return {
    title: score,
    description: `${parts.join(". ")}.`,
    appUrl,
    shareUrl,
    image: { url: url(`/og/m/${id}.png`), alt: `Match report: ${score}` },
  };
}

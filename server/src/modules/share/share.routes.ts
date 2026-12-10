import { Router, type RequestHandler, type Response } from "express";
import { env } from "../../config/env.js";
import type { Cache } from "../../lib/cache.js";
import { AppError } from "../../lib/AppError.js";
import type { Limiter } from "../../middleware/rateLimit.js";
import type { ImageLoader } from "./og/images.js";
import { matchImage } from "./og/matchImage.js";
import type { OgNode } from "./og/node.js";
import { renderPng } from "./og/render.js";
import { squadImage } from "./og/squadImage.js";
import { OG_CACHE_TTL_SECONDS, OG_MAX_AGE_SECONDS, OG_RATE_LIMIT } from "./share.constants.js";
import { matchPage, renderSharePage, squadPage, type SharePage } from "./share.page.js";
import {
  findPublicMatch,
  findPublicSquad,
  matchImageData,
  squadImageData,
} from "./share.service.js";

/** The page has no script, style or form: nothing may load but the redirect. */
const PAGE_CSP = "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

/** Absolute URLs on the app's origin: the client proxies (dev) or rewrites (Vercel) these paths here. */
const appUrl = (path: string) => `${env.CLIENT_ORIGIN}${path}`;

function sendPage(res: Response, page: SharePage, found: boolean) {
  res
    .status(found ? 200 : 404)
    .set({ "Content-Security-Policy": PAGE_CSP, "Cache-Control": "public, max-age=300" })
    .type("html")
    .send(renderSharePage(page));
}

function sendPng(res: Response, base64: string) {
  res
    .set({
      "Cache-Control": `public, max-age=${OG_MAX_AGE_SECONDS}`,
      // helmet's default is same-origin; previews are fetched from other sites.
      "Cross-Origin-Resource-Policy": "cross-origin",
    })
    .type("png")
    .send(Buffer.from(base64, "base64"));
}

async function renderBase64(tree: Promise<OgNode>) {
  return (await renderPng(await tree)).toString("base64");
}

export interface ShareRouterOptions {
  limit: Limiter;
  cache: Cache;
  /** Fetches player cutouts for the images; tests pass a stub. */
  loadImage: ImageLoader;
}

/**
 * Link previews, mounted at the root (not under `/api/v1`) because these are the URLs people
 * paste: `/s/:id` and `/m/:id` are share pages, `/og/{s,m}/:id.png` their 1200×630 images.
 * Public squads and matches only.
 */
export function createShareRouter({ limit, cache, loadImage }: ShareRouterOptions) {
  const router = Router();
  const ogLimit = limit("og", OG_RATE_LIMIT);

  const squadShare: RequestHandler<{ id: string }> = async (req, res) => {
    const squad = await findPublicSquad(req.params.id);
    sendPage(res, squadPage(req.params.id, squad, appUrl), squad !== null);
  };

  const matchShare: RequestHandler<{ id: string }> = async (req, res) => {
    const match = await findPublicMatch(req.params.id);
    sendPage(res, matchPage(req.params.id, match, appUrl), match !== null);
  };

  const squadOg: RequestHandler<{ id: string }> = async (req, res) => {
    const squad = await findPublicSquad(req.params.id);
    if (!squad) throw AppError.notFound("Squad not found");
    const png = await cache.wrap(`og:v1:s:${squad.id}:${squad.version}`, OG_CACHE_TTL_SECONDS, () =>
      renderBase64(squadImageData(squad, loadImage).then(squadImage)),
    );
    sendPng(res, png);
  };

  const matchOg: RequestHandler<{ id: string }> = async (req, res) => {
    const match = await findPublicMatch(req.params.id);
    if (!match) throw AppError.notFound("Match not found");
    const png = await cache.wrap(`og:v1:m:${match.id}`, OG_CACHE_TTL_SECONDS, () =>
      renderBase64(matchImageData(match, loadImage).then(matchImage)),
    );
    sendPng(res, png);
  };

  router.get("/s/:id", squadShare);
  router.get("/m/:id", matchShare);
  router.get("/og/s/:id.png", ogLimit, squadOg);
  router.get("/og/m/:id.png", ogLimit, matchOg);

  return router;
}

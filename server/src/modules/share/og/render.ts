import { readFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import satori, { type Font } from "satori";
import { OG_HEIGHT, OG_WIDTH } from "../share.constants.js";
import type { OgNode } from "./node.js";
import { FONT } from "./theme.js";

// server/assets/fonts, from src/modules/share/og (tsx) and dist/modules/share/og (build) alike.
const FONTS_DIR = new URL("../../../../assets/fonts/", import.meta.url);

const FONT_FILES = [
  { name: FONT.display, weight: 700, file: "BarlowCondensed-Bold.ttf" },
  { name: FONT.display, weight: 800, file: "BarlowCondensed-ExtraBold.ttf" },
  { name: FONT.body, weight: 500, file: "Barlow-Medium.ttf" },
  { name: FONT.body, weight: 600, file: "Barlow-SemiBold.ttf" },
] as const;

let fonts: Promise<Font[]> | undefined;

/** Read once per process, on the first render. */
function loadFonts() {
  fonts ??= Promise.all(
    FONT_FILES.map(async ({ name, weight, file }) => ({
      name,
      weight,
      style: "normal" as const,
      data: await readFile(new URL(file, FONTS_DIR)),
    })),
  ).catch((err: unknown) => {
    fonts = undefined; // let the next render try again
    throw err;
  });
  return fonts;
}

/** Lays the tree out with satori (→ SVG) and rasterises it with resvg (→ PNG, 1200×630). */
export async function renderPng(tree: OgNode): Promise<Buffer> {
  const svg = await satori(tree, { width: OG_WIDTH, height: OG_HEIGHT, fonts: await loadFonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: OG_WIDTH } }).render().asPng();
}

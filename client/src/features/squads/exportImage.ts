/** Width of the exported image in CSS px; `EXPORT_PIXEL_RATIO` doubles it in the PNG. */
export const EXPORT_WIDTH = 1080;
export const EXPORT_PIXEL_RATIO = 2;
/** Matches --bg, so transparent corners (the chamfered pitch) aren't see-through. */
export const EXPORT_BACKGROUND = "#060a16";

/** A transparent pixel: what a card image that fails to load becomes in the capture. */
export const IMAGE_PLACEHOLDER =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

/** "Midnight Volt XI!" → "midnight-volt-xi.png"; accents are dropped, never empty. */
export function exportFileName(squadName: string) {
  const slug = squadName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return `${slug || "squad"}.png`;
}

/**
 * Resolves once every image under `node` has loaded or failed (a failed cutout falls back to
 * initials, which is fine to capture). html-to-image inlines what it finds at capture time, so
 * capturing a half-loaded card would bake the gap into the PNG.
 */
export async function imagesSettled(node: HTMLElement) {
  const images = Array.from(node.querySelectorAll("img"));
  await Promise.all(
    images.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }),
    ),
  );
}

/** Saves a data URL as a file through a temporary link. */
export function downloadDataUrl(dataUrl: string, fileName: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
}

/** The `@font-face` rules for the latin subset in a Google Fonts stylesheet (one per weight). */
export function latinFontFaces(css: string) {
  return [...css.matchAll(/\/\*\s*latin\s*\*\/\s*(@font-face\s*\{[^}]*\})/g)].map((m) => m[1]!);
}

async function toDataUrl(url: string) {
  const blob = await (await fetch(url)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

let fontCss: Promise<string> | undefined;

/**
 * The webfonts (index.html's Google Fonts stylesheet), latin only, with each file inlined as a
 * data URL: the captured SVG can't load anything itself. Built once per page. html-to-image's
 * own embedding would read the cross-origin sheet's rules (a SecurityError) and inline every
 * subset; on any failure this gives "" and the image falls back to system fonts.
 */
export function webFontCss(): Promise<string> {
  fontCss ??= (async () => {
    const links = document.querySelectorAll<HTMLLinkElement>(
      'link[rel="stylesheet"][href^="https://fonts.googleapis.com/"]',
    );
    const sheets = await Promise.all(
      Array.from(links, async (link) => (await fetch(link.href)).text()),
    );
    const faces = latinFontFaces(sheets.join("\n"));
    const inlined = await Promise.all(
      faces.map(async (face) => {
        const url = face.match(/url\(([^)]+)\)/)?.[1]?.replace(/["']/g, "");
        return url ? face.replace(/url\([^)]+\)/, `url(${await toDataUrl(url)})`) : face;
      }),
    );
    return inlined.join("\n");
  })().catch(() => {
    fontCss = undefined;
    return "";
  });
  return fontCss;
}

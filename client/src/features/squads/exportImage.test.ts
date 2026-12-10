import { describe, expect, it } from "vitest";
import { exportFileName, latinFontFaces } from "./exportImage";

describe("exportFileName", () => {
  it("slugs the squad name", () => {
    expect(exportFileName("Midnight Volt XI!")).toBe("midnight-volt-xi.png");
    expect(exportFileName("  Él Clásico  ")).toBe("el-clasico.png");
  });

  it("never comes out empty or overlong", () => {
    expect(exportFileName("★★★")).toBe("squad.png");
    const long = exportFileName(`${"a".repeat(58)} bc`);
    expect(long).toBe(`${"a".repeat(58)}-b.png`);
    expect(exportFileName(`${"a".repeat(59)} b`)).toBe(`${"a".repeat(59)}.png`);
  });
});

describe("latinFontFaces", () => {
  it("keeps only the latin subset's rules", () => {
    const css = `/* cyrillic */
@font-face { font-family: 'Outfit'; src: url(https://x/cyr.woff2); }
/* latin-ext */
@font-face { font-family: 'Outfit'; src: url(https://x/ext.woff2); }
/* latin */
@font-face { font-family: 'Outfit'; src: url(https://x/latin.woff2); }
/* latin */
@font-face { font-family: 'Barlow Condensed'; src: url(https://x/b.woff2); }`;
    const faces = latinFontFaces(css);
    expect(faces).toHaveLength(2);
    expect(faces[0]).toContain("latin.woff2");
    expect(faces[1]).toContain("Barlow Condensed");
    expect(faces.join()).not.toMatch(/cyr|ext/);
  });
});

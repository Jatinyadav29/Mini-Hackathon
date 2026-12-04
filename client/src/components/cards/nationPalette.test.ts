import { describe, expect, it } from "vitest";
import { contrastRatio, parseColor } from "@/lib/contrast";
import { NATION_CODES, nationTheme } from "./nationPalette";

const ratio = (fg: string, bg: string) => contrastRatio(parseColor(fg)!, parseColor(bg)!);

describe("nationTheme", () => {
  it("gives every nation an ink that passes AA on its face colour", () => {
    for (const nationCode of NATION_CODES) {
      const t = nationTheme({ nationCode, nation: "" });
      expect(ratio(t.ink, t.n1), nationCode).toBeGreaterThanOrEqual(4.5);
      expect(t.code).toMatch(/^[A-Z]{3}$/);
    }
  });

  it("picks dark ink on light faces and light ink on dark ones", () => {
    expect(nationTheme({ nationCode: "br", nation: "Brazil" }).ink).toBe("#0b0b0b");
    expect(nationTheme({ nationCode: "fr", nation: "France" }).ink).toBe("#ffffff");
  });

  it("falls back for nations without a palette", () => {
    const t = nationTheme({ nationCode: "xx", nation: "Atlantis" });
    expect(t.n1).toBe("#1e40af");
    expect(t.code).toBe("ATL");
    expect(ratio(t.ink, t.n1)).toBeGreaterThanOrEqual(4.5);
  });
});

import { describe, expect, it } from "vitest";
import type { Position } from "@/types";
import { cardName, cardStats, surname } from "./player";

describe("card names", () => {
  it("keeps short names whole", () => {
    expect(cardName({ name: "Rodri" })).toBe("Rodri");
    expect(cardName({ name: "Lionel Messi" })).toBe("Lionel Messi");
    expect(cardName({ name: "Son Heung-min" })).toBe("Son Heung-min");
  });

  it("shortens long names to initial + surname, keeping particles", () => {
    expect(cardName({ name: "Kylian Mbappé Lottin" })).toBe("K. Mbappé Lottin");
    expect(cardName({ name: "Kevin De Bruyne" })).toBe("K. De Bruyne");
    expect(cardName({ name: "  Trent   Alexander-Arnold " })).toBe("T. Alexander-Arnold");
  });

  it("drops later surnames when the short form is still too long", () => {
    expect(cardName({ name: "Tomás Ibarrondo Llorente" })).toBe("T. Ibarrondo");
    expect(cardName({ name: "Virgil van Dijk" })).toBe("V. van Dijk");
  });

  it("surname is the last word", () => {
    expect(surname({ name: "Kylian Mbappé" })).toBe("Mbappé");
    expect(surname({ name: "Rodri" })).toBe("Rodri");
  });
});

describe("cardStats", () => {
  const stats = { pac: 1, sho: 2, pas: 3, dri: 4, def: 5, phy: 6 };
  it("labels outfield stats in card order", () => {
    expect(cardStats({ stats, positions: ["ST" as Position] })).toEqual([
      { key: "pac", label: "PAC", value: 1 },
      { key: "sho", label: "SHO", value: 2 },
      { key: "pas", label: "PAS", value: 3 },
      { key: "dri", label: "DRI", value: 4 },
      { key: "def", label: "DEF", value: 5 },
      { key: "phy", label: "PHY", value: 6 },
    ]);
  });

  it("uses keeper labels when the primary position is GK", () => {
    expect(cardStats({ stats, positions: ["GK" as Position] }).map((s) => s.label)).toEqual([
      "DIV",
      "HAN",
      "KIC",
      "REF",
      "SPE",
      "POS",
    ]);
  });
});

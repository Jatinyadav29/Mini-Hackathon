import { describe, expect, it } from "vitest";
import { bannerHiddenOn, dismissBanner, isBannerDismissed } from "./verifyBanner";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, value),
  };
}

describe("verify banner", () => {
  it("stays off the account screens", () => {
    expect(bannerHiddenOn("/verify-email")).toBe(true);
    expect(bannerHiddenOn("/reset-password")).toBe(true);
    expect(bannerHiddenOn("/draft")).toBe(false);
    expect(bannerHiddenOn("/")).toBe(false);
  });

  it("remembers a dismiss per user", () => {
    const storage = memoryStorage();
    expect(isBannerDismissed("u1", storage)).toBe(false);
    dismissBanner("u1", storage);
    expect(isBannerDismissed("u1", storage)).toBe(true);
    expect(isBannerDismissed("u2", storage)).toBe(false);
  });

  it("treats blocked storage as not dismissed", () => {
    const blocked = {
      ...memoryStorage(),
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    } as Storage;
    expect(() => dismissBanner("u1", blocked)).not.toThrow();
    expect(isBannerDismissed("u1", blocked)).toBe(false);
  });
});

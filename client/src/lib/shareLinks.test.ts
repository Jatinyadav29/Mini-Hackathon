import { describe, expect, it } from "vitest";
import { matchShareUrl, squadShareUrl } from "./shareLinks";

describe("share links", () => {
  it("point at the preview pages on the app's origin", () => {
    expect(squadShareUrl("abc", "https://app.test")).toBe("https://app.test/s/abc");
    expect(matchShareUrl("def", "https://app.test")).toBe("https://app.test/m/def");
  });
});

import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { env } from "../src/config/env.js";
import { signAccessToken, verifyAccessToken } from "../src/modules/auth/auth.tokens.js";

describe("access tokens", () => {
  it("round-trips the user id", () => {
    expect(verifyAccessToken(signAccessToken("user-1"))).toBe("user-1");
  });

  it("reports expiry as TOKEN_EXPIRED", () => {
    const expired = jwt.sign({}, env.JWT_ACCESS_SECRET, {
      algorithm: "HS256",
      issuer: "squad-draft-api",
      subject: "user-1",
      expiresIn: -10,
    });

    expect(() => verifyAccessToken(expired)).toThrow(
      expect.objectContaining({ code: "TOKEN_EXPIRED" }),
    );
  });

  it("rejects tokens signed with another secret or algorithm", () => {
    const forged = jwt.sign({ sub: "user-1" }, "some-other-secret-that-is-long-enough!!", {
      issuer: "squad-draft-api",
    });
    const unsigned = jwt.sign({ sub: "user-1", iss: "squad-draft-api" }, "", { algorithm: "none" });

    for (const token of [forged, unsigned]) {
      expect(() => verifyAccessToken(token)).toThrow(
        expect.objectContaining({ code: "UNAUTHORIZED" }),
      );
    }
  });
});

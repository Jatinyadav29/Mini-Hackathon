import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { env } from "../src/config/env.js";
import {
  ACCESS_TOKEN_ISSUER,
  signAccessToken,
  verifyAccessToken,
} from "../src/modules/auth/accessToken.js";

describe("access tokens", () => {
  it("round-trips the user id", () => {
    const claims = verifyAccessToken(signAccessToken("user-1"));
    expect(claims.userId).toBe("user-1");
    expect(claims.expires).toBeGreaterThan(Date.now());
  });

  it("reports expiry as TOKEN_EXPIRED", () => {
    const expired = jwt.sign({}, env.JWT_ACCESS_SECRET, {
      algorithm: "HS256",
      issuer: ACCESS_TOKEN_ISSUER,
      subject: "user-1",
      expiresIn: -10,
    });

    expect(() => verifyAccessToken(expired)).toThrow(
      expect.objectContaining({ code: "TOKEN_EXPIRED" }),
    );
  });

  it("rejects tokens signed with another secret or algorithm", () => {
    const forged = jwt.sign({ sub: "user-1" }, "some-other-secret-that-is-long-enough!!", {
      issuer: ACCESS_TOKEN_ISSUER,
    });
    const unsigned = jwt.sign({ sub: "user-1", iss: ACCESS_TOKEN_ISSUER }, "", {
      algorithm: "none",
    });

    for (const token of [forged, unsigned]) {
      expect(() => verifyAccessToken(token)).toThrow(
        expect.objectContaining({ code: "UNAUTHORIZED" }),
      );
    }
  });
});

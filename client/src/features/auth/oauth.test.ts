import { describe, expect, it } from "vitest";
import { googleSignInUrl, oauthErrorMessage } from "./oauth";

describe("Google sign-in", () => {
  it("builds the start URL with the landing path encoded", () => {
    expect(googleSignInUrl("/api/v1", "/draft")).toBe("/api/v1/auth/google?next=%2Fdraft");
    expect(googleSignInUrl("http://localhost:4000/api/v1", "/squad/1?tab=a&b=c")).toBe(
      "http://localhost:4000/api/v1/auth/google?next=%2Fsquad%2F1%3Ftab%3Da%26b%3Dc",
    );
  });

  it("maps the callback's error codes to messages", () => {
    expect(oauthErrorMessage(null)).toBeNull();
    expect(oauthErrorMessage("")).toBeNull();
    expect(oauthErrorMessage("cancelled")).toMatch(/cancelled/);
    expect(oauthErrorMessage("email_unverified")).toMatch(/isn't verified/);
    expect(oauthErrorMessage("account_conflict")).toMatch(/different Google account/);
    expect(oauthErrorMessage("whatever")).toBe(oauthErrorMessage("failed"));
    expect(oauthErrorMessage("toString")).toBe(oauthErrorMessage("failed"));
  });
});

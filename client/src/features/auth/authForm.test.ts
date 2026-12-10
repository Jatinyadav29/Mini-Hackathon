import { describe, expect, it } from "vitest";
import {
  AUTH_COPY,
  AUTH_SCREEN_PATHS,
  AUTH_TABS,
  EMAIL_PATTERN,
  authScreen,
  fromState,
  isAuthMode,
  linkToken,
  passwordStrength,
} from "./authForm";

describe("passwordStrength", () => {
  it("is empty for no password", () => {
    expect(passwordStrength("")).toEqual({ score: 0, label: "" });
  });

  it("is weak under the minimum length, whatever the mix", () => {
    expect(passwordStrength("Ab1!xyz").score).toBe(1);
  });

  it("is weak for a short single-kind password", () => {
    expect(passwordStrength("abcdefgh")).toEqual({ score: 1, label: "Weak" });
  });

  it("is fair for a short two-kind password", () => {
    expect(passwordStrength("abcdefg1")).toEqual({ score: 2, label: "Fair" });
  });

  it("rewards length or variety", () => {
    expect(passwordStrength("abcdefghijk1").label).toBe("Good");
    expect(passwordStrength("Abcdefg1").label).toBe("Good");
  });

  it("is strong with both", () => {
    expect(passwordStrength("Abcdefghij1!")).toEqual({ score: 4, label: "Strong" });
  });

  it("lets a long passphrase of one kind reach good", () => {
    expect(passwordStrength("correcthorsebatterystaple").label).toBe("Good");
  });
});

describe("EMAIL_PATTERN", () => {
  it("accepts a normal address and rejects junk", () => {
    expect(EMAIL_PATTERN.test("manager@club.com")).toBe(true);
    expect(EMAIL_PATTERN.test("manager@club")).toBe(false);
  });
});

describe("fromState", () => {
  it("keeps a string `from`", () => {
    expect(fromState({ from: "/squad/1" })).toEqual({ from: "/squad/1" });
  });

  it("drops anything else", () => {
    expect(fromState(null)).toBeUndefined();
    expect(fromState({ from: 3 })).toBeUndefined();
  });
});

describe("AUTH_TABS", () => {
  it("lists sign in first", () => {
    expect(AUTH_TABS.map((t) => t.to)).toEqual(["/login", "/register"]);
  });
});

describe("authScreen", () => {
  it("maps every auth route, and anything else to sign in", () => {
    expect(authScreen("/register")).toBe("register");
    expect(authScreen("/login")).toBe("login");
    expect(authScreen("/forgot-password")).toBe("forgot");
    expect(authScreen("/reset-password")).toBe("reset");
    expect(authScreen("/verify-email")).toBe("verify");
    expect(authScreen("/elsewhere")).toBe("login");
  });

  it("has copy for every screen and tabs only on the two forms", () => {
    for (const screen of Object.keys(AUTH_SCREEN_PATHS)) {
      expect(AUTH_COPY[screen as keyof typeof AUTH_COPY].title).toBeTruthy();
    }
    expect(
      ["login", "register", "forgot", "reset", "verify"].filter((s) => isAuthMode(s as never)),
    ).toEqual(["login", "register"]);
  });
});

describe("linkToken", () => {
  const token = "a".repeat(40) + "-_9";

  it("reads a well-formed token from the query", () => {
    expect(linkToken(`?token=${token}`)).toBe(token);
    expect(linkToken(`?x=1&token=${token}`)).toBe(token);
  });

  it("ignores a missing, short or odd token", () => {
    expect(linkToken("")).toBeNull();
    expect(linkToken("?token=abc")).toBeNull();
    expect(linkToken(`?token=${token.slice(1)}%3C`)).toBeNull();
  });
});

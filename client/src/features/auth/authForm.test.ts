import { describe, expect, it } from "vitest";
import { AUTH_TABS, EMAIL_PATTERN, authMode, fromState, passwordStrength } from "./authForm";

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

describe("authMode", () => {
  it("maps the two auth routes", () => {
    expect(authMode("/register")).toBe("register");
    expect(authMode("/login")).toBe("login");
  });
});

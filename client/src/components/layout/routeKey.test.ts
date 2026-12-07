import { describe, expect, it } from "vitest";
import { routeTransitionKey } from "./routeKey";

describe("routeTransitionKey", () => {
  it("gives sign in and sign up the same key", () => {
    expect(routeTransitionKey("/login")).toBe(routeTransitionKey("/register"));
  });

  it("keys every other route by its path", () => {
    expect(routeTransitionKey("/draft")).toBe("/draft");
    expect(routeTransitionKey("/login")).not.toBe(routeTransitionKey("/draft"));
  });
});

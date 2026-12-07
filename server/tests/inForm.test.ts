import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import { IN_FORM_ODDS, isInForm, isoWeek } from "../src/modules/players/inForm.js";

describe("isoWeek", () => {
  it.each([
    ["2026-12-07T10:00:00Z", "2026-W50"], // Monday
    ["2026-12-13T23:59:59Z", "2026-W50"], // Sunday, same week
    ["2027-01-01T12:00:00Z", "2026-W53"], // Friday: belongs to the last week of 2026
    ["2024-12-30T00:00:00Z", "2025-W01"], // Monday: week 1 of the next year
    ["2021-01-03T00:00:00Z", "2020-W53"],
  ])("%s → %s", (date, week) => {
    expect(isoWeek(new Date(date))).toBe(week);
  });
});

describe("isInForm", () => {
  const ids = Array.from({ length: 4000 }, () => new Types.ObjectId().toHexString());
  const inForm = (date: string) => ids.filter((id) => isInForm(id, new Date(date)));

  it("picks about 1 in IN_FORM_ODDS players", () => {
    const share = inForm("2026-12-07").length / ids.length;
    expect(share).toBeGreaterThan(0.5 / IN_FORM_ODDS);
    expect(share).toBeLessThan(1.5 / IN_FORM_ODDS);
  });

  it("is stable within a week and changes the next week", () => {
    expect(inForm("2026-12-07")).toEqual(inForm("2026-12-13T22:00:00Z"));
    const next = new Set(inForm("2026-12-14"));
    const overlap = inForm("2026-12-07").filter((id) => next.has(id));
    expect(overlap.length).toBeLessThan(next.size / 4);
  });

  it("ignores id case", () => {
    const id = inForm("2026-12-07")[0]!;
    expect(isInForm(id.toUpperCase(), new Date("2026-12-07"))).toBe(true);
  });
});

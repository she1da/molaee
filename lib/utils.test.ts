import { describe, expect, it } from "vitest";
import { cn, formatAge, formatEuro } from "./utils";

describe("formatAge", () => {
  const now = new Date("2026-12-08T12:00:00Z");
  it.each([
    ["2026-12-08T12:00:30Z", "just now"],
    ["2026-12-08T11:48:00Z", "12 min"],
    ["2026-12-08T09:00:00Z", "3 h"],
    ["2026-12-08T08:55:00Z", "3 h 5 min"],
    ["2026-12-06T11:00:00Z", "2 d"],
  ])("%s is %s old", (iso, expected) => {
    expect(formatAge(iso, now)).toBe(expected);
  });
});

describe("formatEuro", () => {
  it("formats whole euros", () => {
    expect(formatEuro(1380)).toMatch(/1,380/);
    expect(formatEuro(1380)).toContain("€");
  });
});

describe("cn", () => {
  it("lets later Tailwind classes win", () => {
    expect(cn("px-2 py-1", false && "hidden", "px-4")).toBe("py-1 px-4");
  });
});

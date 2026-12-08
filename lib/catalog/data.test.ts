import { describe, expect, it } from "vitest";
import { expertSchema, lineSchema, partSchema } from "@/lib/domain/schemas";
import { EXPERTS, expertsFor, LINES, PARTS, searchParts, stockLevel } from "./data";

describe("reference data", () => {
  it("is valid against the domain schemas", () => {
    PARTS.forEach((p) => partSchema.parse(p));
    LINES.forEach((l) => lineSchema.parse(l));
    EXPERTS.forEach((e) => expertSchema.parse(e));
  });

  it("has unique part ids and part numbers", () => {
    expect(new Set(PARTS.map((p) => p.id)).size).toBe(PARTS.length);
    expect(new Set(PARTS.map((p) => p.partNumber)).size).toBe(PARTS.length);
  });

  it("has at least one qualified expert for every part that needs one", () => {
    PARTS.filter((p) => p.requiresExpert).forEach((p) =>
      expect(expertsFor(p.id).length, p.id).toBeGreaterThan(0),
    );
  });
});

describe("searchParts", () => {
  it("matches name, part number and compatible machine, ignoring case", () => {
    expect(searchParts(PARTS, "servo drive", "all").map((p) => p.id)).toEqual(["servo-drive-400w"]);
    expect(searchParts(PARTS, "sd-400", "all").map((p) => p.id)).toEqual(["servo-drive-400w"]);
    expect(
      searchParts(PARTS, "vm-5", "all").every((p) =>
        p.compatibleMachines.includes("CNC mill VM-5"),
      ),
    ).toBe(true);
  });

  it("filters by category and combines with the query", () => {
    const hydraulics = searchParts(PARTS, "", "hydraulics");
    expect(hydraulics.length).toBeGreaterThan(0);
    expect(hydraulics.every((p) => p.category === "hydraulics")).toBe(true);
    expect(searchParts(PARTS, "servo", "hydraulics")).toEqual([]);
  });

  it("returns no experts for an unknown part", () => {
    expect(expertsFor("nope")).toEqual([]);
  });
});

describe("stockLevel", () => {
  it.each([
    [0, "out"],
    [1, "low"],
    [3, "low"],
    [4, "in_stock"],
  ] as const)("%i units is %s", (stock, level) => {
    expect(stockLevel(stock)).toBe(level);
  });
});

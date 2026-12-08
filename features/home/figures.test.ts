import { describe, expect, it } from "vitest";
import { FIGURES } from "./figures";

describe("homepage figures", () => {
  it("match the reference data and domain model", () => {
    expect(FIGURES).toMatchObject({
      parts: 21,
      categories: 5,
      lines: 4,
      stations: 16,
      experts: 3,
      statuses: 6,
      expertStages: 4,
      runnerMinutes: 20,
      expertMinutes: 45,
      expertParts: 7,
    });
  });
});

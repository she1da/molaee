import { describe, expect, it } from "vitest";
import {
  DOWNTIME_MINUTES,
  downtimeAt,
  formatDowntime,
  INCIDENT,
  LOOP_MS,
  SCENES,
  sceneAt,
} from "./incident";

describe("the homepage incident", () => {
  it("ends delivered, and the downtime figure comes from its last step", () => {
    expect(INCIDENT.at(-1)?.status).toBe("delivered");
    expect(DOWNTIME_MINUTES).toBe(INCIDENT.at(-1)?.minute);
  });

  it("is in time order", () => {
    const minutes = INCIDENT.map((s) => s.minute);
    expect(minutes).toEqual([...minutes].sort((a, b) => a - b));
  });

  it("involves only the mechanic, the parts desk and a field expert", () => {
    for (const step of INCIDENT) {
      expect(["Mechanic", "Parts desk", "Field expert"]).toContain(step.role);
    }
  });

  it("shows whole minutes only", () => {
    expect(formatDowntime(0)).toBe("0 min");
    expect(formatDowntime(2.9)).toBe("2 min");
    expect(formatDowntime(-1)).toBe("0 min");
  });
});

describe("the story loop", () => {
  it("plays seven scenes in 16 seconds", () => {
    expect(SCENES.map((s) => s.id)).toEqual([
      "breakdown",
      "request",
      "jet",
      "parachute",
      "install",
      "driveoff",
      "rollin",
    ]);
    expect(LOOP_MS).toBe(16_000);
  });

  it("finds the scene at a moment, and wraps round", () => {
    expect(sceneAt(0)).toBe(0);
    expect(sceneAt(2999)).toBe(0);
    expect(sceneAt(3000)).toBe(1);
    expect(sceneAt(9000)).toBe(3);
    expect(sceneAt(15_999)).toBe(6);
    expect(sceneAt(16_000)).toBe(0);
    expect(sceneAt(16_000 * 3 + 5500)).toBe(2);
  });

  it("counts downtime up until the part is installed, then holds", () => {
    expect(downtimeAt(0)).toBe(0);
    expect(downtimeAt(6500)).toBeCloseTo(DOWNTIME_MINUTES / 2);
    expect(downtimeAt(13_000)).toBe(DOWNTIME_MINUTES);
    expect(downtimeAt(15_000)).toBe(DOWNTIME_MINUTES);
    expect(downtimeAt(16_000)).toBe(0);
  });
});

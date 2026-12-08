import { describe, expect, it } from "vitest";
import { DOWNTIME_MINUTES, formatDowntime, INCIDENT, runnerAt, stepAt } from "./incident";

describe("the stop-the-line incident", () => {
  it("ends delivered and installed, within a realistic runner delivery time", () => {
    expect(DOWNTIME_MINUTES).toBe(18);
    expect(INCIDENT.at(-1)?.status).toBe("delivered");
  });

  it("is in time order", () => {
    const minutes = INCIDENT.map((s) => s.minute);
    expect(minutes).toEqual([...minutes].sort((a, b) => a - b));
  });

  it("finds the step that has happened by a given minute", () => {
    expect(stepAt(0)).toBe(0);
    expect(stepAt(2.5)).toBe(1);
    expect(stepAt(10.9)).toBe(3);
    expect(stepAt(18)).toBe(INCIDENT.length - 1);
    expect(stepAt(99)).toBe(INCIDENT.length - 1);
  });

  it("sends the runner off only once the part is on its way", () => {
    expect(runnerAt(0, false)).toBe("away");
    expect(runnerAt(2, false)).toBe("away");
    expect(runnerAt(3, false)).toBe("running");
    expect(runnerAt(4, false)).toBe("arrived");
    expect(runnerAt(0, true)).toBe("arrived");
  });

  it("shows whole minutes only", () => {
    expect(formatDowntime(0)).toBe("0 min");
    expect(formatDowntime(2.9)).toBe("2 min");
    expect(formatDowntime(18)).toBe("18 min");
    expect(formatDowntime(-1)).toBe("0 min");
  });
});

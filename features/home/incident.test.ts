import { describe, expect, it } from "vitest";
import { DOWNTIME_MINUTES, formatDowntime, INCIDENT, stepAt } from "./incident";

describe("the stop-the-line incident", () => {
  it("ends delivered after 28 minutes of downtime", () => {
    expect(DOWNTIME_MINUTES).toBe(28);
    expect(INCIDENT.at(-1)?.status).toBe("delivered");
  });

  it("is in time order", () => {
    const minutes = INCIDENT.map((s) => s.minute);
    expect(minutes).toEqual([...minutes].sort((a, b) => a - b));
  });

  it("finds the step that has happened by a given minute", () => {
    expect(stepAt(0)).toBe(0);
    expect(stepAt(2.5)).toBe(1);
    expect(stepAt(19.9)).toBe(3);
    expect(stepAt(28)).toBe(INCIDENT.length - 1);
    expect(stepAt(99)).toBe(INCIDENT.length - 1);
  });

  it("formats the downtime clock", () => {
    expect(formatDowntime(0)).toBe("00:00");
    expect(formatDowntime(2.5)).toBe("02:30");
    expect(formatDowntime(28)).toBe("28:00");
    expect(formatDowntime(-1)).toBe("00:00");
  });
});

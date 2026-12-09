import { describe, expect, it } from "vitest";
import { FLOW_STEPS, nextActor, nextLine, stepIndex } from "./flow";
import type { DeliveryMethod, ExpertStage, OrderStatus } from "./schemas";

const order = (
  status: OrderStatus,
  delivery: DeliveryMethod = "runner",
  expert?: { expertStage: ExpertStage },
) => ({ status, delivery, ...(expert && { expertId: "exp-lena", ...expert }) });

describe("stepIndex", () => {
  it("places each status on the flow and cancelled off it", () => {
    FLOW_STEPS.forEach((status, i) => expect(stepIndex({ status })).toBe(i));
    expect(stepIndex({ status: "cancelled" })).toBe(-1);
  });
});

describe("nextActor", () => {
  it.each<[OrderStatus, string | null]>([
    ["requested", "Next: Parts desk approves it"],
    ["approved", "Next: Parts desk picks it"],
    ["picking", "Next: Runner collects it"],
    ["in_transit", "Next: Runner drops it off"],
    ["delivered", null],
    ["cancelled", null],
  ])("runner delivery, %s → %s", (status, line) => {
    expect(nextLine(order(status))).toBe(line);
  });

  it("names a field expert who is carrying a runner delivery", () => {
    expect(nextLine({ ...order("in_transit"), runner: "Lena Vogt" })).toBe(
      "Next: Field expert drops it off",
    );
    expect(nextLine({ ...order("in_transit"), runner: "Felix Braun" })).toBe(
      "Next: Runner drops it off",
    );
  });

  it("asks the parts desk first on expert deliveries too", () => {
    expect(nextLine(order("requested", "expert"))).toBe("Next: Parts desk approves it");
  });

  it("hands an approved, unassigned expert job to any field expert", () => {
    expect(nextActor(order("approved", "expert"))).toEqual({
      role: "Field expert",
      verb: "takes the job",
    });
  });

  it.each<[OrderStatus, ExpertStage, string | null]>([
    ["picking", "accepted", "Next: Field expert collects the part"],
    ["in_transit", "picked_up", "Next: Field expert heads to the machine"],
    ["in_transit", "on_site", "Next: Field expert installs it"],
    ["delivered", "completed", null],
    ["cancelled", "on_site", null],
  ])("expert delivery, %s / %s → %s", (status, expertStage, line) => {
    expect(nextLine(order(status, "expert", { expertStage }))).toBe(line);
  });
});

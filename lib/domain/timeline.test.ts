import { describe, expect, it } from "vitest";
import { applyAction } from "./order-machine";
import type { Order } from "./schemas";
import { timelineSteps } from "./timeline";

const t = (minute: number) => new Date(Date.UTC(2026, 11, 8, 8, minute));

function base(delivery: Order["delivery"]): Order {
  return {
    id: "PR-1",
    partId: "hydraulic-pump-16cc",
    partName: "Gear pump",
    quantity: 1,
    location: { lineId: "line-4", station: "Molder" },
    urgency: "machine_down",
    delivery,
    requestedBy: "tech-alex",
    status: "requested",
    createdAt: t(0).toISOString(),
    events: [{ type: "status", status: "requested", at: t(0).toISOString() }],
  };
}

const states = (order: Order) => timelineSteps(order).map((s) => `${s.key}:${s.state}`);

describe("timelineSteps", () => {
  it("marks the latest reached step as current for a runner order", () => {
    const order = applyAction(base("runner"), { type: "approve" }, t(2));
    expect(states(order)).toEqual([
      "requested:done",
      "approved:current",
      "picking:upcoming",
      "in_transit:upcoming",
      "delivered:upcoming",
    ]);
    expect(timelineSteps(order)[1]?.at).toBe(t(2).toISOString());
  });

  it("shows expert stages and names the expert", () => {
    let order = applyAction(base("expert"), { type: "approve" }, t(1));
    order = applyAction(order, { type: "assignExpert", expertId: "exp-lena" }, t(2));
    const steps = timelineSteps(order);
    expect(steps.map((s) => s.key)).toEqual([
      "requested",
      "approved",
      "accepted",
      "picked_up",
      "on_site",
      "completed",
    ]);
    expect(steps[2]).toMatchObject({ state: "current", detail: "Lena Vogt" });
  });

  it("marks every step done once delivered", () => {
    let order = base("runner");
    for (const action of [
      { type: "approve" },
      { type: "startPicking" },
      { type: "dispatch", runner: "Jonas" },
      { type: "deliver" },
    ] as const) {
      order = applyAction(order, action, t(5));
    }
    expect(timelineSteps(order).every((s) => s.state === "done")).toBe(true);
    expect(timelineSteps(order)[3]?.detail).toBe("Runner: Jonas");
  });

  it("cuts the path at cancellation and shows the reason", () => {
    let order = applyAction(base("runner"), { type: "approve" }, t(1));
    order = applyAction(order, { type: "cancel", reason: "Fixed it" }, t(3));
    expect(states(order)).toEqual(["requested:done", "approved:done", "cancelled:cancelled"]);
    expect(timelineSteps(order).at(-1)).toMatchObject({
      detail: "Fixed it",
      at: t(3).toISOString(),
    });
  });
});

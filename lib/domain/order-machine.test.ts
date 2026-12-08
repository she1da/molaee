import { describe, expect, it } from "vitest";
import { applyAction, availableActions, DomainError } from "./order-machine";
import type { Order } from "./schemas";

const t0 = new Date("2026-12-08T08:00:00.000Z");
const t1 = new Date("2026-12-08T08:05:00.000Z");

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: "PR-1001",
    partId: "servo-drive-400w",
    partName: "Servo drive 400 W",
    quantity: 1,
    location: { lineId: "line-1", station: "Press 2" },
    urgency: "machine_down",
    delivery: "runner",
    requestedBy: "tech-1",
    status: "requested",
    createdAt: t0.toISOString(),
    events: [{ type: "status", status: "requested", at: t0.toISOString() }],
    ...overrides,
  };
}

describe("runner orders", () => {
  it("walks the happy path from requested to delivered", () => {
    let order = makeOrder();
    order = applyAction(order, { type: "approve" }, t1);
    expect(order.status).toBe("approved");
    order = applyAction(order, { type: "startPicking" }, t1);
    expect(order.status).toBe("picking");
    order = applyAction(order, { type: "dispatch", runner: "Jonas" }, t1);
    expect(order.status).toBe("in_transit");
    expect(order.runner).toBe("Jonas");
    order = applyAction(order, { type: "deliver" }, t1);
    expect(order.status).toBe("delivered");
  });

  it("records a timestamped status event for every transition", () => {
    const order = applyAction(makeOrder(), { type: "approve" }, t1);
    expect(order.events.at(-1)).toEqual({
      type: "status",
      status: "approved",
      at: t1.toISOString(),
    });
  });

  it("does not mutate the input order", () => {
    const order = makeOrder();
    applyAction(order, { type: "approve" }, t1);
    expect(order.status).toBe("requested");
    expect(order.events).toHaveLength(1);
  });

  it("rejects skipping a step", () => {
    expect(() => applyAction(makeOrder(), { type: "deliver" }, t1)).toThrow(DomainError);
  });

  it("requires a runner name to dispatch", () => {
    const picking = makeOrder({ status: "picking" });
    expect(() => applyAction(picking, { type: "dispatch", runner: "  " }, t1)).toThrow(/runner/i);
  });

  it("lists only the actions valid for the current status", () => {
    expect(availableActions(makeOrder())).toEqual(["approve", "cancel"]);
    expect(availableActions(makeOrder({ status: "approved" }))).toEqual(["startPicking", "cancel"]);
    expect(availableActions(makeOrder({ status: "picking" }))).toEqual(["dispatch", "cancel"]);
    expect(availableActions(makeOrder({ status: "in_transit" }))).toEqual(["deliver", "cancel"]);
    expect(availableActions(makeOrder({ status: "delivered" }))).toEqual([]);
  });
});

describe("expert orders", () => {
  const approvedExpertOrder = () => makeOrder({ delivery: "expert", status: "approved" });

  it("cannot use runner-only actions", () => {
    expect(() => applyAction(approvedExpertOrder(), { type: "startPicking" }, t1)).toThrow(
      DomainError,
    );
  });

  it("offers assignment once approved and unassigned", () => {
    expect(availableActions(approvedExpertOrder())).toEqual(["assignExpert", "cancel"]);
    expect(availableActions(makeOrder({ delivery: "expert" }))).toEqual(["approve", "cancel"]);
  });

  it("cannot be assigned before approval", () => {
    const requested = makeOrder({ delivery: "expert" });
    expect(() => applyAction(requested, { type: "assignExpert", expertId: "exp-1" }, t1)).toThrow(
      DomainError,
    );
  });

  it("moves order status in step with the expert's job stages", () => {
    let order = applyAction(approvedExpertOrder(), { type: "assignExpert", expertId: "exp-1" }, t1);
    expect(order).toMatchObject({ expertId: "exp-1", expertStage: "accepted", status: "picking" });
    expect(availableActions(order)).toEqual(["advanceExpert", "cancel"]);

    order = applyAction(order, { type: "advanceExpert" }, t1);
    expect(order).toMatchObject({ expertStage: "picked_up", status: "in_transit" });
    order = applyAction(order, { type: "advanceExpert" }, t1);
    expect(order).toMatchObject({ expertStage: "on_site", status: "in_transit" });
    order = applyAction(order, { type: "advanceExpert" }, t1);
    expect(order).toMatchObject({ expertStage: "completed", status: "delivered" });
    expect(availableActions(order)).toEqual([]);
  });

  it("logs expert stages without duplicating unchanged statuses", () => {
    let order = applyAction(approvedExpertOrder(), { type: "assignExpert", expertId: "exp-1" }, t1);
    order = applyAction(order, { type: "advanceExpert" }, t1);
    order = applyAction(order, { type: "advanceExpert" }, t1);
    const statusEvents = order.events.filter((e) => e.type === "status");
    expect(statusEvents.map((e) => e.status)).toEqual(["requested", "picking", "in_transit"]);
    expect(order.events.filter((e) => e.type === "expert")).toHaveLength(3);
  });

  it("refuses to advance a job nobody accepted", () => {
    expect(() => applyAction(approvedExpertOrder(), { type: "advanceExpert" }, t1)).toThrow(
      DomainError,
    );
  });
});

describe("cancellation", () => {
  it("is allowed before delivery and stores the reason", () => {
    const order = applyAction(
      makeOrder({ status: "in_transit" }),
      { type: "cancel", reason: "Machine fixed without the part" },
      t1,
    );
    expect(order.status).toBe("cancelled");
    expect(order.cancelReason).toBe("Machine fixed without the part");
  });

  it("is not allowed after delivery", () => {
    expect(() =>
      applyAction(makeOrder({ status: "delivered" }), { type: "cancel", reason: "x" }, t1),
    ).toThrow(DomainError);
  });

  it("requires a reason", () => {
    expect(() => applyAction(makeOrder(), { type: "cancel", reason: "" }, t1)).toThrow(/reason/i);
  });
});

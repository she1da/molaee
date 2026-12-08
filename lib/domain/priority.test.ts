import { describe, expect, it } from "vitest";
import { byPriority, isUrgent } from "./priority";
import type { Order } from "./schemas";

function order(
  id: string,
  status: Order["status"],
  urgency: Order["urgency"],
  createdAt: string,
): Order {
  return {
    id,
    partId: "p",
    partName: "Part",
    quantity: 1,
    location: { lineId: "line-1", station: "S1" },
    urgency,
    delivery: "runner",
    requestedBy: "tech-1",
    status,
    createdAt,
    events: [],
  };
}

describe("byPriority", () => {
  it("puts urgent requests first, then active work, then closed orders", () => {
    const orders = [
      order("closed-old", "delivered", "machine_down", "2026-12-08T07:00:00Z"),
      order("planned-requested", "requested", "planned", "2026-12-08T07:10:00Z"),
      order("down-transit", "in_transit", "machine_down", "2026-12-08T07:20:00Z"),
      order("down-requested-new", "requested", "machine_down", "2026-12-08T07:50:00Z"),
      order("down-requested-old", "requested", "machine_down", "2026-12-08T07:30:00Z"),
      order("closed-new", "cancelled", "planned", "2026-12-08T07:40:00Z"),
    ];
    expect([...orders].sort(byPriority).map((o) => o.id)).toEqual([
      "down-requested-old",
      "down-requested-new",
      "down-transit",
      "planned-requested",
      "closed-new",
      "closed-old",
    ]);
  });
});

describe("isUrgent", () => {
  it("flags only machine-down orders still waiting for approval", () => {
    expect(isUrgent(order("a", "requested", "machine_down", "2026-12-08T07:00:00Z"))).toBe(true);
    expect(isUrgent(order("b", "approved", "machine_down", "2026-12-08T07:00:00Z"))).toBe(false);
    expect(isUrgent(order("c", "requested", "planned", "2026-12-08T07:00:00Z"))).toBe(false);
  });
});

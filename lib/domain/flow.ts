import { carrierRole } from "@/lib/catalog/data";
import type { Order, OrderStatus } from "./schemas";

/**
 * Who does what, and in which order. The order machine decides what is *allowed*; this file
 * only names the person whose move it is, so every screen tells the same story.
 */

export type Role = "Mechanic" | "Parts desk" | "Runner" | "Field expert";

/** The path every request follows, as the step indicator and the homepage strip draw it. */
export const FLOW_STEPS: readonly OrderStatus[] = [
  "requested",
  "approved",
  "picking",
  "in_transit",
  "delivered",
];

/** Position of the order on `FLOW_STEPS`, or -1 once it is cancelled. */
export function stepIndex(order: Pick<Order, "status">): number {
  return FLOW_STEPS.indexOf(order.status);
}

export interface NextActor {
  role: Role;
  /** Finishes the sentence "Next: <role> …". */
  verb: string;
}

const RUNNER_NEXT: Partial<Record<OrderStatus, NextActor>> = {
  approved: { role: "Parts desk", verb: "picks it" },
  picking: { role: "Runner", verb: "collects it" },
};

/** Whose move it is on an open order; `null` once it is delivered or cancelled. */
export function nextActor(
  order: Pick<Order, "status" | "delivery" | "expertId" | "expertStage" | "runner">,
): NextActor | null {
  if (order.status === "delivered" || order.status === "cancelled") return null;
  if (order.status === "requested") return { role: "Parts desk", verb: "approves it" };
  if (order.delivery === "runner") {
    // A field expert passing by may carry a runner delivery; then the next move is theirs.
    if (order.status === "in_transit")
      return { role: order.runner ? carrierRole(order.runner) : "Runner", verb: "drops it off" };
    return RUNNER_NEXT[order.status] ?? null;
  }

  if (!order.expertId) return { role: "Field expert", verb: "takes the job" };
  switch (order.expertStage) {
    case "accepted":
      return { role: "Field expert", verb: "collects the part" };
    case "picked_up":
      return { role: "Field expert", verb: "heads to the machine" };
    default:
      return { role: "Field expert", verb: "installs it" };
  }
}

/** "Next: Runner drops it off", or `null` when nobody has anything left to do. */
export function nextLine(order: Parameters<typeof nextActor>[0]): string | null {
  const next = nextActor(order);
  return next ? `Next: ${next.role} ${next.verb}` : null;
}

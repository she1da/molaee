import type { ExpertStage, Order, OrderEvent, OrderStatus } from "./schemas";

/**
 * The order lifecycle. Every rule about which change is legal lives here, so the UI
 * only asks `availableActions` and never re-implements the checks.
 */

export type OrderAction =
  | { type: "approve" }
  | { type: "startPicking" }
  | { type: "dispatch"; runner: string }
  | { type: "deliver" }
  | { type: "assignExpert"; expertId: string }
  | { type: "advanceExpert" }
  | { type: "cancel"; reason: string };

export type OrderActionType = OrderAction["type"];

export class DomainError extends Error {
  override name = "DomainError";
}

export const CLOSED_STATUSES: readonly OrderStatus[] = ["delivered", "cancelled"];

export const isClosed = (order: Pick<Order, "status">) => CLOSED_STATUSES.includes(order.status);

export const EXPERT_STAGES: readonly ExpertStage[] = [
  "accepted",
  "picked_up",
  "on_site",
  "completed",
];

/** The order status that each expert stage implies. */
export const STATUS_FOR_STAGE: Record<ExpertStage, OrderStatus> = {
  accepted: "picking",
  picked_up: "in_transit",
  on_site: "in_transit",
  completed: "delivered",
};

const RUNNER_NEXT: Partial<Record<OrderStatus, OrderActionType>> = {
  requested: "approve",
  approved: "startPicking",
  picking: "dispatch",
  in_transit: "deliver",
};

export function nextExpertStage(stage: ExpertStage | undefined): ExpertStage | undefined {
  if (!stage) return undefined;
  return EXPERT_STAGES[EXPERT_STAGES.indexOf(stage) + 1];
}

export function availableActions(order: Order): OrderActionType[] {
  if (isClosed(order)) return [];
  if (order.status === "requested") return ["approve", "cancel"];

  if (order.delivery === "runner") {
    const next = RUNNER_NEXT[order.status];
    return next ? [next, "cancel"] : ["cancel"];
  }

  if (!order.expertId) return order.status === "approved" ? ["assignExpert", "cancel"] : ["cancel"];
  return nextExpertStage(order.expertStage) ? ["advanceExpert", "cancel"] : ["cancel"];
}

function withStatus(order: Order, status: OrderStatus, at: string): Order {
  if (order.status === status) return order;
  const event: OrderEvent = { type: "status", status, at };
  return { ...order, status, events: [...order.events, event] };
}

function withExpertStage(order: Order, stage: ExpertStage, at: string): Order {
  const event: OrderEvent = { type: "expert", stage, at };
  const staged: Order = { ...order, expertStage: stage, events: [...order.events, event] };
  return withStatus(staged, STATUS_FOR_STAGE[stage], at);
}

/** Returns a new order with the action applied. Throws `DomainError` when the action is not allowed. */
export function applyAction(order: Order, action: OrderAction, now: Date): Order {
  if (!availableActions(order).includes(action.type)) {
    throw new DomainError(`Cannot ${action.type} an order that is ${order.status}`);
  }
  const at = now.toISOString();

  switch (action.type) {
    case "approve":
      return withStatus(order, "approved", at);
    case "startPicking":
      return withStatus(order, "picking", at);
    case "dispatch": {
      const runner = action.runner.trim();
      if (!runner) throw new DomainError("Name the runner before dispatching");
      return withStatus({ ...order, runner }, "in_transit", at);
    }
    case "deliver":
      return withStatus(order, "delivered", at);
    case "assignExpert":
      return withExpertStage({ ...order, expertId: action.expertId }, "accepted", at);
    case "advanceExpert": {
      const stage = nextExpertStage(order.expertStage);
      if (!stage) throw new DomainError("This job is already complete");
      return withExpertStage(order, stage, at);
    }
    case "cancel": {
      const reason = action.reason.trim();
      if (!reason) throw new DomainError("Give a reason for cancelling");
      return withStatus({ ...order, cancelReason: reason }, "cancelled", at);
    }
  }
}

import { isClosed } from "./order-machine";
import type { Order, OrderStatus } from "./schemas";

const STATUS_RANK: Record<OrderStatus, number> = {
  requested: 0,
  approved: 1,
  picking: 2,
  in_transit: 3,
  delivered: 4,
  cancelled: 4,
};

/** A machine is down and nobody has acted on the request yet. */
export const isUrgent = (order: Order) =>
  order.urgency === "machine_down" && order.status === "requested";

function bucket(order: Order): number {
  if (isClosed(order)) return 2;
  return order.urgency === "machine_down" ? 0 : 1;
}

/**
 * Dispatcher sort order: open machine-down work first, then planned work, then closed
 * orders. Within open work, earlier stages and older requests come first; closed orders
 * show the most recent first.
 */
export function byPriority(a: Order, b: Order): number {
  const bucketDiff = bucket(a) - bucket(b);
  if (bucketDiff !== 0) return bucketDiff;

  if (bucket(a) === 2) return b.createdAt.localeCompare(a.createdAt);

  const statusDiff = STATUS_RANK[a.status] - STATUS_RANK[b.status];
  if (statusDiff !== 0) return statusDiff;
  return a.createdAt.localeCompare(b.createdAt);
}

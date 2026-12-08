"use client";

import { useOrders } from "@/lib/api/hooks";
import { isClosed } from "@/lib/domain/order-machine";
import { CountUp } from "./motion";

/** Open requests in this browser's demo data, kept live by the app's sync. */
export function LiveOpenCount() {
  const orders = useOrders();
  if (!orders.data) return <span className="text-muted">–</span>;
  return <CountUp value={orders.data.filter((o) => !isClosed(o)).length} duration={600} />;
}

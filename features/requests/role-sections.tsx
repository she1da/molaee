import type { ReactNode } from "react";
import { whereLabel } from "@/features/dispatch/order-table";
import type { Order } from "@/lib/domain/schemas";
import { formatClock } from "@/lib/utils";

/** A titled list of requests, laid out the same on the runner and field expert screens. */
export function RoleSection({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-lg font-semibold">
        {title} <span className="font-normal text-muted">({count})</span>
      </h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

/** "Done recently": a compact list of finished requests, or nothing when there are none. */
export function DoneList({
  id,
  orders,
  doneAt,
  verb,
}: {
  id: string;
  orders: Order[];
  doneAt: (order: Order) => string | undefined;
  /** "Installed", "Delivered": a word, or one per order when a list mixes both. */
  verb: string | ((order: Order) => string);
}) {
  if (orders.length === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-lg font-semibold">
        Done recently
      </h2>
      <ul className="divide-y divide-line rounded-xl border border-line bg-surface text-sm">
        {orders.map((order) => {
          const at = doneAt(order);
          return (
            <li key={order.id} className="flex flex-wrap justify-between gap-2 px-4 py-3">
              <span>
                <span className="font-mono text-xs text-muted">{order.id}</span>{" "}
                <span className="font-medium">{order.partName}</span>
                <span className="text-muted"> · {whereLabel(order)}</span>
              </span>
              {at && (
                <span className="text-muted">
                  {typeof verb === "function" ? verb(order) : verb} {formatClock(at)}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

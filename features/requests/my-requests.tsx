"use client";

import { AlertTriangle, ChevronRight, Inbox } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { useOrders } from "@/lib/api/hooks";
import { CURRENT_TECHNICIAN, getLine } from "@/lib/catalog/data";
import { isClosed } from "@/lib/domain/order-machine";
import type { Order } from "@/lib/domain/schemas";
import { useNow } from "@/lib/use-now";
import { formatAge } from "@/lib/utils";

export function MyRequests() {
  const orders = useOrders();
  const now = useNow();

  if (orders.isPending) return <LoadingBlock label="Loading your requests" />;
  if (orders.isError) return <ErrorState error={orders.error} onRetry={() => orders.refetch()} />;

  const mine = orders.data.filter((o) => o.requestedBy === CURRENT_TECHNICIAN.id);
  const open = mine.filter((o) => !isClosed(o));
  const closed = mine.filter(isClosed);

  if (mine.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No requests yet"
        action={
          <Button asChild variant="secondary" size="sm">
            <Link href="/parts">Find a part</Link>
          </Button>
        }
      >
        When you request a part, you can follow it here until it reaches your station.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <RequestList
        title="In progress"
        orders={open}
        now={now}
        emptyText="Nothing on its way right now."
      />
      <RequestList
        title="Finished"
        orders={closed}
        now={now}
        emptyText="No finished requests yet."
      />
    </div>
  );
}

function RequestList({
  title,
  orders,
  now,
  emptyText,
}: {
  title: string;
  orders: Order[];
  now: Date | null;
  emptyText: string;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold tracking-wide text-muted uppercase">
        {title} <span className="font-normal">({orders.length})</span>
      </h2>
      {orders.length === 0 ? (
        <p className="text-sm text-muted">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/requests/${order.id}`}
                className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-surface-2"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex items-center gap-2 font-medium">
                    {order.urgency === "machine_down" && (
                      <AlertTriangle
                        aria-label="Machine down"
                        className="size-4 shrink-0 text-danger"
                      />
                    )}
                    <span className="truncate">
                      {order.partName}
                      {order.quantity > 1 && ` × ${order.quantity}`}
                    </span>
                  </p>
                  <p className="truncate text-sm text-muted">
                    <span className="font-mono">{order.id}</span> ·{" "}
                    {getLine(order.location.lineId)?.name}, {order.location.station}
                    {now && ` · ${formatAge(order.createdAt, now)} ago`}
                  </p>
                </div>
                <StatusBadge status={order.status} short className="hidden sm:inline-flex" />
                <ChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

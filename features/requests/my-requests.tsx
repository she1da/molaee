"use client";

import { ChevronRight, Inbox } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { useOrders } from "@/lib/api/hooks";
import { CURRENT_TECHNICIAN } from "@/lib/catalog/data";
import { isClosed } from "@/lib/domain/order-machine";
import type { Order } from "@/lib/domain/schemas";
import { useNow } from "@/lib/use-now";
import { RequestSummary } from "./request-summary";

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
      <h2 className="text-lg font-semibold">
        {title} <span className="font-normal text-muted">({orders.length})</span>
      </h2>
      {orders.length === 0 ? (
        <p className="text-sm text-muted">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/requests/${order.id}`}
                className="block rounded-xl transition-colors [&>*]:hover:bg-surface-2"
              >
                <RequestSummary
                  order={order}
                  now={isClosed(order) ? undefined : now}
                  action={<ChevronRight aria-hidden className="size-5 text-muted max-sm:hidden" />}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";

import { AlertTriangle, CheckCheck, MapPin, Package, PackageCheck, Truck } from "lucide-react";
import { useId } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { whereLabel } from "@/features/dispatch/order-table";
import { useOrderAction, useOrders } from "@/lib/api/hooks";
import { RUNNERS, technicianName } from "@/lib/catalog/data";
import { URGENCY_LABEL } from "@/lib/domain/labels";
import { byPriority } from "@/lib/domain/priority";
import type { Order } from "@/lib/domain/schemas";
import { useNow } from "@/lib/use-now";
import { usePreference } from "@/lib/use-preference";
import { formatAge, formatClock } from "@/lib/utils";

/** Runner deliveries the parts desk is picking: anyone free can collect them. */
export function readyToCollect(orders: Order[]): Order[] {
  return orders.filter((o) => o.delivery === "runner" && o.status === "picking").sort(byPriority);
}

/** Parts this runner has collected and not yet handed over. */
export function onTheWay(runner: string, orders: Order[]): Order[] {
  return orders.filter((o) => o.status === "in_transit" && o.runner === runner).sort(byPriority);
}

/** This runner's latest handovers, newest first. */
export function deliveredBy(runner: string, orders: Order[], limit = 5): Order[] {
  const deliveredAt = (o: Order) =>
    o.events.findLast((e) => e.type === "status" && e.status === "delivered")?.at ?? o.createdAt;
  return orders
    .filter((o) => o.status === "delivered" && o.runner === runner)
    .sort((a, b) => deliveredAt(b).localeCompare(deliveredAt(a)))
    .slice(0, limit);
}

export function RunnerRuns() {
  const selectId = useId();
  const [runner, setRunner] = usePreference<string>("runner", RUNNERS[0]);
  const orders = useOrders();
  const now = useNow();

  const picker = (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor={selectId} className="text-sm text-muted">
        Working as
      </label>
      <Select
        id={selectId}
        value={runner}
        onChange={(e) => setRunner(e.target.value)}
        className="w-auto min-w-48"
      >
        {RUNNERS.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </Select>
    </div>
  );

  if (orders.isPending)
    return (
      <div className="flex flex-col gap-6">
        {picker}
        <LoadingBlock label="Loading runs" />
      </div>
    );
  if (orders.isError)
    return (
      <div className="flex flex-col gap-6">
        {picker}
        <ErrorState error={orders.error} onRetry={() => orders.refetch()} />
      </div>
    );

  const carrying = onTheWay(runner, orders.data);
  const ready = readyToCollect(orders.data);
  const done = deliveredBy(runner, orders.data);

  return (
    <div className="flex flex-col gap-8">
      {picker}

      <section aria-labelledby="carrying" className="flex flex-col gap-3">
        <h2 id="carrying" className="text-lg font-semibold">
          On my way <span className="font-normal text-muted">({carrying.length})</span>
        </h2>
        {carrying.length === 0 ? (
          <EmptyState icon={Truck} title="Hands free">
            Collect one of the parts below and it shows up here until you hand it over.
          </EmptyState>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {carrying.map((order) => (
              <Carrying key={order.id} order={order} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="ready" className="flex flex-col gap-3">
        <h2 id="ready" className="text-lg font-semibold">
          Ready to collect at the parts desk{" "}
          <span className="font-normal text-muted">({ready.length})</span>
        </h2>
        {ready.length === 0 ? (
          <EmptyState icon={Package} title="Nothing to collect">
            Parts appear here as soon as the parts desk starts picking a runner delivery.
          </EmptyState>
        ) : (
          <ul className="flex flex-col gap-2">
            {ready.map((order) => (
              <li key={order.id}>
                <Ready order={order} runner={runner} now={now} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section aria-labelledby="done-runs" className="flex flex-col gap-3">
          <h2 id="done-runs" className="text-lg font-semibold">
            Recently delivered
          </h2>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface text-sm">
            {done.map((order) => {
              const at = order.events.findLast(
                (e) => e.type === "status" && e.status === "delivered",
              )?.at;
              return (
                <li key={order.id} className="flex flex-wrap justify-between gap-2 px-4 py-3">
                  <span>
                    <span className="font-medium">{order.partName}</span>
                    <span className="text-muted"> · {whereLabel(order)}</span>
                  </span>
                  {at && <span className="text-muted">Delivered {formatClock(at)}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function Ready({ order, runner, now }: { order: Order; runner: string; now: Date | null }) {
  const mutation = useOrderAction(order.id);
  return (
    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          {order.partName}
          {order.quantity > 1 && ` × ${order.quantity}`}
          {order.urgency === "machine_down" && (
            <Badge tone="urgent">
              <AlertTriangle aria-hidden />
              {URGENCY_LABEL.machine_down}
            </Badge>
          )}
        </p>
        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin aria-hidden className="size-3.5" />
          {whereLabel(order)}
          {now && ` · waiting ${formatAge(order.createdAt, now)}`}
        </p>
        {mutation.isError && (
          <p role="alert" className="text-sm text-danger">
            {mutation.error.message}
          </p>
        )}
      </div>
      <Button
        variant="accent"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate({ type: "dispatch", runner })}
        aria-label={`Collect it: ${order.partName}, ${order.id}`}
      >
        <PackageCheck aria-hidden />
        Collect it
      </Button>
    </Card>
  );
}

function Carrying({ order }: { order: Order }) {
  const mutation = useOrderAction(order.id);
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-muted">{order.id}</p>
          <h3 className="text-lg font-semibold">
            {order.partName}
            {order.quantity > 1 && ` × ${order.quantity}`}
          </h3>
          <p className="flex items-center gap-1 text-sm text-muted">
            <MapPin aria-hidden className="size-3.5" />
            {whereLabel(order)}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-sm">
        <span className="text-muted">Hand it to </span>
        <span className="font-medium">{technicianName(order.requestedBy)}</span>
      </p>
      {order.note && <p className="rounded-lg bg-surface-2 p-3 text-sm">“{order.note}”</p>}
      <Button
        size="lg"
        disabled={mutation.isPending}
        onClick={() => mutation.mutate({ type: "deliver" })}
        aria-label={`Mark delivered: ${order.partName}, ${order.id}`}
      >
        <CheckCheck aria-hidden />
        Mark delivered
      </Button>
      {mutation.isError && (
        <p role="alert" className="text-sm text-danger">
          {mutation.error.message}
        </p>
      )}
    </Card>
  );
}

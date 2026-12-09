"use client";

import { CheckCheck, Package, PackageCheck, Truck } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { DoneList, RoleSection } from "@/features/requests/role-sections";
import { CallButton, DirectionsButton } from "@/features/requests/contact-actions";
import { RequestSummary } from "@/features/requests/request-summary";
import { useOrderAction, useOrders } from "@/lib/api/hooks";
import { mechanicContact } from "@/lib/catalog/contacts";
import { RUNNERS, technicianName } from "@/lib/catalog/data";
import { byPriority } from "@/lib/domain/priority";
import type { Order } from "@/lib/domain/schemas";
import { useNow } from "@/lib/use-now";
import { usePreference } from "@/lib/use-preference";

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

/** The runner on duty, remembered in this browser. */
function useRunner() {
  return usePreference<string>("runner", RUNNERS[0]);
}

/** "Working as" for the runner screen's intro. */
export function RunnerPicker() {
  const selectId = useId();
  const [runner, setRunner] = useRunner();
  return (
    <>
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
    </>
  );
}

export function RunnerRuns() {
  const [runner] = useRunner();
  const orders = useOrders();
  const now = useNow();

  if (orders.isPending) return <LoadingBlock label="Loading runs" />;
  if (orders.isError) return <ErrorState error={orders.error} onRetry={() => orders.refetch()} />;

  const carrying = onTheWay(runner, orders.data);
  const ready = readyToCollect(orders.data);
  const done = deliveredBy(runner, orders.data);

  return (
    <div className="flex flex-col gap-8">
      <RoleSection id="needs-you" title="Needs you now" count={carrying.length}>
        {carrying.length === 0 ? (
          <EmptyState icon={Truck} title="Nothing here yet.">
            Collect a part below and it stays here until you drop it off.
          </EmptyState>
        ) : (
          carrying.map((order) => <CarryingCard key={order.id} order={order} />)
        )}
      </RoleSection>

      <RoleSection id="ready-for-you" title="Ready for you at the parts desk" count={ready.length}>
        {ready.length === 0 ? (
          <EmptyState icon={Package} title="Nothing here yet.">
            Parts show up here as soon as the parts desk starts picking a runner delivery.
          </EmptyState>
        ) : (
          ready.map((order) => (
            <CollectCard key={order.id} order={order} carrier={runner} now={now} />
          ))
        )}
      </RoleSection>

      <DoneList
        id="done-recently"
        orders={done}
        doneAt={(o) =>
          o.events.findLast((e) => e.type === "status" && e.status === "delivered")?.at
        }
        verb="Delivered"
      />
    </div>
  );
}

function ErrorLine({ error }: { error: Error | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm text-danger">
      {error.message}
    </p>
  );
}

/** A runner delivery waiting at the parts desk. `carrier` is whoever takes it: a runner or an expert. */
export function CollectCard({
  order,
  carrier,
  now,
}: {
  order: Order;
  carrier: string;
  now: Date | null;
}) {
  const mutation = useOrderAction(order.id);
  return (
    <RequestSummary
      order={order}
      now={now}
      action={
        <Button
          variant="accent"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ type: "dispatch", runner: carrier })}
          aria-label={`Collect it: ${order.partName}, ${order.id}`}
        >
          <PackageCheck aria-hidden />
          Collect it
        </Button>
      }
    >
      <ErrorLine error={mutation.error} />
    </RequestSummary>
  );
}

/** A part on its way to the mechanic, with directions, a call button and the handover. */
export function CarryingCard({ order }: { order: Order }) {
  const mutation = useOrderAction(order.id);
  const mechanic = mechanicContact(order);
  return (
    <RequestSummary
      order={order}
      action={
        <Button
          size="lg"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ type: "deliver" })}
          aria-label={`Mark delivered: ${order.partName}, ${order.id}`}
        >
          <CheckCheck aria-hidden />
          Mark delivered
        </Button>
      }
    >
      <p className="text-sm">
        <span className="text-muted">Hand it to </span>
        <span className="font-medium">{technicianName(order.requestedBy)}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <DirectionsButton order={order} />
        {mechanic && <CallButton contact={mechanic} />}
      </div>
      {order.note && <p className="rounded-lg bg-surface-2 p-3 text-sm">“{order.note}”</p>}
      <ErrorLine error={mutation.error} />
    </RequestSummary>
  );
}

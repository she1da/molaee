"use client";

import { AlertTriangle, ArrowRight, ClipboardCheck, HardHat, Hand, MapPin } from "lucide-react";
import { useId } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/field";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { useOrderAction, useOrders } from "@/lib/api/hooks";
import { DEFAULT_EXPERT, EXPERTS, getExpert, getPart } from "@/lib/catalog/data";
import { EXPERT_NEXT_STEP, EXPERT_STAGE_LABEL, URGENCY_LABEL } from "@/lib/domain/labels";
import { isClosed } from "@/lib/domain/order-machine";
import { byPriority } from "@/lib/domain/priority";
import type { Expert, Order } from "@/lib/domain/schemas";
import { OrderTimeline } from "@/features/requests/order-timeline";
import { whereLabel } from "@/features/dispatch/order-table";
import { useNow } from "@/lib/use-now";
import { usePreference } from "@/lib/use-preference";
import { formatAge, formatClock } from "@/lib/utils";

/** Orders an expert can pick up: approved, unassigned, and in one of their skill areas. */
export function openJobsFor(expert: Expert, orders: Order[]): Order[] {
  return orders
    .filter((o) => o.delivery === "expert" && o.status === "approved" && !o.expertId)
    .filter((o) => {
      const part = getPart(o.partId);
      return part !== undefined && expert.skills.includes(part.category);
    })
    .sort(byPriority);
}

export function ExpertJobs() {
  const selectId = useId();
  const [expertId, setExpertId] = usePreference<string>("expert", DEFAULT_EXPERT.id);
  const expert = getExpert(expertId) ?? DEFAULT_EXPERT;
  const orders = useOrders();
  const now = useNow();

  const picker = (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor={selectId} className="text-sm text-muted">
        Working as
      </label>
      <Select
        id={selectId}
        value={expert.id}
        onChange={(e) => setExpertId(e.target.value)}
        className="w-auto min-w-48"
      >
        {EXPERTS.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
      </Select>
      <span className="text-sm text-muted">Skills: {expert.skills.join(", ")}</span>
    </div>
  );

  if (orders.isPending)
    return (
      <div className="flex flex-col gap-6">
        {picker}
        <LoadingBlock label="Loading jobs" />
      </div>
    );
  if (orders.isError)
    return (
      <div className="flex flex-col gap-6">
        {picker}
        <ErrorState error={orders.error} onRetry={() => orders.refetch()} />
      </div>
    );

  const mine = orders.data.filter((o) => o.expertId === expert.id);
  const active = mine.filter((o) => !isClosed(o)).sort(byPriority);
  const done = mine
    .filter((o) => o.status === "delivered")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const open = openJobsFor(expert, orders.data);

  return (
    <div className="flex flex-col gap-8">
      {picker}

      <section aria-labelledby="active-jobs" className="flex flex-col gap-3">
        <h2 id="active-jobs" className="text-lg font-semibold">
          My active jobs <span className="font-normal text-muted">({active.length})</span>
        </h2>
        {active.length === 0 ? (
          <EmptyState icon={HardHat} title="No active job">
            Accept one of the open jobs below to get started.
          </EmptyState>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {active.map((order) => (
              <ActiveJob key={order.id} order={order} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="open-jobs" className="flex flex-col gap-3">
        <h2 id="open-jobs" className="text-lg font-semibold">
          Open jobs for your skills <span className="font-normal text-muted">({open.length})</span>
        </h2>
        {open.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="Nothing waiting">
            New jobs appear here as soon as the dispatcher approves a request that needs an expert.
          </EmptyState>
        ) : (
          <ul className="flex flex-col gap-2">
            {open.map((order) => (
              <li key={order.id}>
                <OpenJob order={order} expert={expert} now={now} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section aria-labelledby="done-jobs" className="flex flex-col gap-3">
          <h2 id="done-jobs" className="text-lg font-semibold">
            Recently completed
          </h2>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface text-sm">
            {done.map((order) => {
              const completedAt = order.events.findLast(
                (e) => e.type === "expert" && e.stage === "completed",
              )?.at;
              return (
                <li key={order.id} className="flex flex-wrap justify-between gap-2 px-4 py-3">
                  <span>
                    <span className="font-medium">{order.partName}</span>
                    <span className="text-muted"> · {whereLabel(order)}</span>
                  </span>
                  {completedAt && (
                    <span className="text-muted">Completed {formatClock(completedAt)}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

function OpenJob({ order, expert, now }: { order: Order; expert: Expert; now: Date | null }) {
  const mutation = useOrderAction(order.id);
  return (
    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          {order.partName}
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
        onClick={() => mutation.mutate({ type: "assignExpert", expertId: expert.id })}
        aria-label={`Accept job ${order.id}: ${order.partName}`}
      >
        <Hand aria-hidden />
        Accept job
      </Button>
    </Card>
  );
}

function ActiveJob({ order }: { order: Order }) {
  const mutation = useOrderAction(order.id);
  const nextLabel = order.expertStage ? EXPERT_NEXT_STEP[order.expertStage] : null;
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
        {order.urgency === "machine_down" && <Badge tone="urgent">Machine down</Badge>}
      </div>
      {order.note && <p className="rounded-lg bg-surface-2 p-3 text-sm">“{order.note}”</p>}
      {order.expertStage && (
        <p className="text-sm">
          <span className="text-muted">Now: </span>
          <span className="font-medium">{EXPERT_STAGE_LABEL[order.expertStage]}</span>
        </p>
      )}
      {nextLabel && (
        <Button
          size="lg"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ type: "advanceExpert" })}
        >
          {nextLabel}
          <ArrowRight aria-hidden />
        </Button>
      )}
      {mutation.isError && (
        <p role="alert" className="text-sm text-danger">
          {mutation.error.message}
        </p>
      )}
      <details className="text-sm">
        <summary className="cursor-pointer text-muted hover:text-ink">Job history</summary>
        <div className="mt-3">
          <OrderTimeline order={order} />
        </div>
      </details>
    </Card>
  );
}

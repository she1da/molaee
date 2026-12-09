"use client";

import { ArrowRight, ClipboardCheck, HardHat, Hand, Package } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { OrderTimeline } from "@/features/requests/order-timeline";
import { RequestSummary } from "@/features/requests/request-summary";
import { DoneList, RoleSection } from "@/features/requests/role-sections";
import {
  CarryingCard,
  CollectCard,
  deliveredBy,
  onTheWay,
  readyToCollect,
} from "@/features/runner/runner-runs";
import { useOrderAction, useOrders } from "@/lib/api/hooks";
import { CallButton, DirectionsButton } from "@/features/requests/contact-actions";
import { mechanicContact } from "@/lib/catalog/contacts";
import { DEFAULT_EXPERT, EXPERTS, getExpert, getPart, technicianName } from "@/lib/catalog/data";
import { EXPERT_NEXT_STEP, EXPERT_STAGE_LABEL } from "@/lib/domain/labels";
import { isClosed } from "@/lib/domain/order-machine";
import { byPriority } from "@/lib/domain/priority";
import type { Expert, Order } from "@/lib/domain/schemas";
import { useNow } from "@/lib/use-now";
import { usePreference } from "@/lib/use-preference";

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

/** The field expert on duty, remembered in this browser. */
function useExpert(): Expert {
  const [expertId] = usePreference<string>("expert", DEFAULT_EXPERT.id);
  return getExpert(expertId) ?? DEFAULT_EXPERT;
}

/** "Working as" for the field expert screen's intro, with the skills that decide which jobs show. */
export function ExpertPicker() {
  const selectId = useId();
  const expert = useExpert();
  const [, setExpertId] = usePreference<string>("expert", DEFAULT_EXPERT.id);
  return (
    <>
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
    </>
  );
}

export function ExpertJobs() {
  const expert = useExpert();
  const orders = useOrders();
  const now = useNow();

  if (orders.isPending) return <LoadingBlock label="Loading jobs" />;
  if (orders.isError) return <ErrorState error={orders.error} onRetry={() => orders.refetch()} />;

  const mine = orders.data.filter((o) => o.expertId === expert.id);
  const active = mine.filter((o) => !isClosed(o)).sort(byPriority);
  const done = mine
    .filter((o) => o.status === "delivered")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const open = openJobsFor(expert, orders.data);
  // Parts that need no installing: anyone can carry them, so an expert on the way may too.
  const carrying = onTheWay(expert.name, orders.data);
  const deliveries = readyToCollect(orders.data);
  const delivered = deliveredBy(expert.name, orders.data);
  const deliveredAt = (o: Order) =>
    o.events.findLast((e) =>
      o.delivery === "expert"
        ? e.type === "expert" && e.stage === "completed"
        : e.type === "status" && e.status === "delivered",
    )?.at;
  const recent = [...done, ...delivered]
    .sort((a, b) => (deliveredAt(b) ?? "").localeCompare(deliveredAt(a) ?? ""))
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-8">
      <RoleSection id="needs-you" title="Needs you now" count={active.length + carrying.length}>
        {active.length + carrying.length === 0 ? (
          <EmptyState icon={HardHat} title="Nothing here yet.">
            Take one of the jobs below and it stays here until the part is installed.
          </EmptyState>
        ) : (
          <>
            {active.map((order) => (
              <ActiveJob key={order.id} order={order} />
            ))}
            {carrying.map((order) => (
              <CarryingCard key={order.id} order={order} />
            ))}
          </>
        )}
      </RoleSection>

      <RoleSection
        id="ready-for-you"
        title="Ready for you, matching your skills"
        count={open.length}
      >
        {open.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="Nothing here yet.">
            Jobs show up here as soon as the parts desk approves a request that needs a field
            expert.
          </EmptyState>
        ) : (
          open.map((order) => <OpenJob key={order.id} order={order} expert={expert} now={now} />)
        )}
      </RoleSection>

      <RoleSection
        id="deliveries"
        title="Deliveries you can take on the way"
        count={deliveries.length}
      >
        {deliveries.length === 0 ? (
          <EmptyState icon={Package} title="Nothing here yet.">
            Parts that need no installing show up here once the parts desk is picking them. Anyone
            can carry one, so take it if you&apos;re heading that way.
          </EmptyState>
        ) : (
          deliveries.map((order) => (
            <CollectCard key={order.id} order={order} carrier={expert.name} now={now} />
          ))
        )}
      </RoleSection>

      <DoneList
        id="done-recently"
        orders={recent}
        doneAt={deliveredAt}
        verb={(o) => (o.delivery === "expert" ? "Installed" : "Delivered")}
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

function OpenJob({ order, expert, now }: { order: Order; expert: Expert; now: Date | null }) {
  const mutation = useOrderAction(order.id);
  return (
    <RequestSummary
      order={order}
      now={now}
      action={
        <Button
          variant="accent"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ type: "assignExpert", expertId: expert.id })}
          aria-label={`Accept job ${order.id}: ${order.partName}`}
        >
          <Hand aria-hidden />
          Accept job
        </Button>
      }
    >
      <ErrorLine error={mutation.error} />
    </RequestSummary>
  );
}

function ActiveJob({ order }: { order: Order }) {
  const mutation = useOrderAction(order.id);
  const mechanic = mechanicContact(order);
  const nextLabel = order.expertStage ? EXPERT_NEXT_STEP[order.expertStage] : null;
  return (
    <RequestSummary
      order={order}
      action={
        nextLabel && (
          <Button
            size="lg"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ type: "advanceExpert" })}
          >
            {nextLabel}
            <ArrowRight aria-hidden />
          </Button>
        )
      }
    >
      {order.expertStage && (
        <p className="text-sm">
          <span className="text-muted">Now: </span>
          <span className="font-medium">{EXPERT_STAGE_LABEL[order.expertStage]}</span>
        </p>
      )}
      <p className="text-sm">
        <span className="text-muted">Meet </span>
        <span className="font-medium">{mechanic?.name ?? technicianName(order.requestedBy)}</span>
        <span className="text-muted"> at the machine</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <DirectionsButton order={order} />
        {mechanic && <CallButton contact={mechanic} />}
      </div>
      {order.note && <p className="rounded-lg bg-surface-2 p-3 text-sm">“{order.note}”</p>}
      <ErrorLine error={mutation.error} />
      <details className="text-sm">
        <summary className="cursor-pointer text-muted hover:text-ink">Job history</summary>
        <div className="mt-3">
          <OrderTimeline order={order} />
        </div>
      </details>
    </RequestSummary>
  );
}

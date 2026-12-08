"use client";

import { Ban, CheckCheck, HardHat, PackageCheck, PackageOpen, Truck } from "lucide-react";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/status-badge";
import { useOrderAction } from "@/lib/api/hooks";
import { expertsFor, getExpert, getPart, RUNNERS, technicianName } from "@/lib/catalog/data";
import {
  ACTION_LABEL,
  DELIVERY_LABEL,
  EXPERT_STAGE_LABEL,
  URGENCY_LABEL,
} from "@/lib/domain/labels";
import { availableActions, type OrderAction } from "@/lib/domain/order-machine";
import type { Order } from "@/lib/domain/schemas";
import { formatEuro } from "@/lib/utils";
import { OrderTimeline } from "@/features/requests/order-timeline";
import { whereLabel } from "./order-table";

/** Details and the actions the dispatcher may take on one order. */
export function OrderPanel({ order }: { order: Order }) {
  const actions = availableActions(order);
  const mutation = useOrderAction(order.id);
  const part = getPart(order.partId);
  const run = (action: OrderAction) => mutation.mutate(action);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={order.status} />
        {order.urgency === "machine_down" && <Badge tone="urgent">Machine down</Badge>}
        <p role="status" className="ml-auto text-xs text-muted">
          {mutation.isPending ? "Saving…" : mutation.isSuccess ? "Saved" : ""}
        </p>
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        <dt className="text-muted">Part</dt>
        <dd className="font-medium">
          {order.partName} × {order.quantity}
          {part && <span className="block font-mono text-xs text-muted">{part.partNumber}</span>}
        </dd>
        <dt className="text-muted">Where</dt>
        <dd>{whereLabel(order)}</dd>
        <dt className="text-muted">Requested by</dt>
        <dd>{technicianName(order.requestedBy)}</dd>
        <dt className="text-muted">Urgency</dt>
        <dd>{URGENCY_LABEL[order.urgency]}</dd>
        <dt className="text-muted">Delivery</dt>
        <dd>{DELIVERY_LABEL[order.delivery]}</dd>
        {order.expertId && (
          <>
            <dt className="text-muted">Expert</dt>
            <dd>
              {getExpert(order.expertId)?.name}
              {order.expertStage && (
                <span className="block text-muted">{EXPERT_STAGE_LABEL[order.expertStage]}</span>
              )}
            </dd>
          </>
        )}
        {part && (
          <>
            <dt className="text-muted">Parts cost</dt>
            <dd>{formatEuro(part.unitCost * order.quantity)}</dd>
          </>
        )}
        {order.note && (
          <>
            <dt className="text-muted">Note</dt>
            <dd className="break-words">{order.note}</dd>
          </>
        )}
      </dl>

      {actions.length > 0 && (
        <section aria-labelledby={`${order.id}-actions`} className="flex flex-col gap-3">
          <h3 id={`${order.id}-actions`} className="text-sm font-semibold">
            Next step
          </h3>
          {actions.includes("approve") && (
            <Button variant="accent" onClick={() => run({ type: "approve" })}>
              <CheckCheck aria-hidden />
              {ACTION_LABEL.approve}
            </Button>
          )}
          {actions.includes("startPicking") && (
            <Button onClick={() => run({ type: "startPicking" })}>
              <PackageOpen aria-hidden />
              {ACTION_LABEL.startPicking}
            </Button>
          )}
          {actions.includes("dispatch") && <DispatchForm onDispatch={run} />}
          {actions.includes("deliver") && (
            <Button onClick={() => run({ type: "deliver" })}>
              <PackageCheck aria-hidden />
              {ACTION_LABEL.deliver}
            </Button>
          )}
          {actions.includes("assignExpert") && <AssignExpertForm order={order} onAssign={run} />}
          {actions.includes("advanceExpert") && (
            <p className="flex gap-2 rounded-lg bg-surface-2 p-3 text-sm text-muted">
              <HardHat aria-hidden className="size-4 shrink-0" />
              The expert reports each step from their own screen.
            </p>
          )}
          {mutation.isError && (
            <p role="alert" className="rounded-lg bg-danger-soft p-3 text-sm text-danger">
              {mutation.error.message}
            </p>
          )}
          {actions.includes("cancel") && (
            <CancelButton onCancel={(reason) => run({ type: "cancel", reason })} id={order.id} />
          )}
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold">History</h3>
        <OrderTimeline order={order} />
      </section>
    </div>
  );
}

function DispatchForm({ onDispatch }: { onDispatch: (action: OrderAction) => void }) {
  const [runner, setRunner] = useState<string>(RUNNERS[0]);
  return (
    <form
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        onDispatch({ type: "dispatch", runner });
      }}
    >
      <Field label="Runner" className="flex-1">
        {(a11y) => (
          <Select {...a11y} value={runner} onChange={(e) => setRunner(e.target.value)}>
            {RUNNERS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
        )}
      </Field>
      <Button type="submit">
        <Truck aria-hidden />
        Dispatch
      </Button>
    </form>
  );
}

function AssignExpertForm({
  order,
  onAssign,
}: {
  order: Order;
  onAssign: (action: OrderAction) => void;
}) {
  const experts = expertsFor(order.partId);
  const [expertId, setExpertId] = useState(experts[0]?.id ?? "");
  return (
    <form
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (expertId) onAssign({ type: "assignExpert", expertId });
      }}
    >
      <Field label="Qualified expert" className="flex-1" hint="Or wait for an expert to accept it.">
        {(a11y) => (
          <Select {...a11y} value={expertId} onChange={(e) => setExpertId(e.target.value)}>
            {experts.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Button type="submit" className="sm:mb-[22px]">
        <HardHat aria-hidden />
        Assign
      </Button>
    </form>
  );
}

function CancelButton({ id, onCancel }: { id: string; onCancel: (reason: string) => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const inputId = useId();
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)} className="mt-2 self-start" size="sm">
        <Ban aria-hidden />
        {ACTION_LABEL.cancel}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setReason("");
        }}
        title={`Cancel ${id}?`}
        description="The technician sees the reason on their request. This can't be undone."
        confirmLabel="Cancel request"
        confirmDisabled={!reason.trim()}
        onConfirm={() => onCancel(reason)}
      >
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
          Reason
        </label>
        <Input
          id={inputId}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g. Machine fixed without the part"
          autoFocus
        />
      </ConfirmDialog>
    </>
  );
}

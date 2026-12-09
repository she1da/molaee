"use client";

import { ArrowLeft, CheckCircle2, SearchX } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui/states";
import { StatusBadge } from "@/components/ui/status-badge";
import { ApiError } from "@/lib/api/api";
import { useOrder } from "@/lib/api/hooks";
import { bringerContact } from "@/lib/catalog/contacts";
import { getLine, getPart } from "@/lib/catalog/data";
import { DELIVERY_ETA, DELIVERY_LABEL, URGENCY_LABEL } from "@/lib/domain/labels";
import { isClosed } from "@/lib/domain/order-machine";
import { formatEuro } from "@/lib/utils";
import { CallButton } from "./contact-actions";
import { OrderTimeline } from "./order-timeline";

/** Reads params and search params, so it renders inside <Suspense>. */
export function RequestDetail({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = use(params);
  const justSent = useSearchParams().get("sent") === "1";
  const query = useOrder(requestId);

  const back = (
    <Link
      href="/requests"
      className="inline-flex items-center gap-1 self-start text-sm text-muted hover:text-ink"
    >
      <ArrowLeft aria-hidden className="size-4" />
      My requests
    </Link>
  );

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-5">
        {back}
        <LoadingBlock label="Loading request" rows={2} />
      </div>
    );
  }

  if (query.isError) {
    const missing = query.error instanceof ApiError && query.error.code === "not_found";
    return (
      <div className="flex flex-col gap-5">
        {back}
        {missing ? (
          <EmptyState icon={SearchX} title={`Request ${requestId} not found`}>
            It may have been removed when the demo was reset.
          </EmptyState>
        ) : (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        )}
      </div>
    );
  }

  const order = query.data;
  const line = getLine(order.location.lineId);
  const part = getPart(order.partId);
  // Reachable only while they're still on the way to you.
  const bringer = isClosed(order) ? null : bringerContact(order);

  return (
    <div className="flex flex-col gap-5">
      {back}

      {justSent && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl bg-(--st-delivered-bg) p-4 text-(--st-delivered)"
        >
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Request sent</p>
            <p className="text-sm">
              The parts desk sees it now
              {order.urgency === "machine_down" ? ", at the top of the board" : ""}. This page
              updates by itself.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-sm text-muted">{order.id}</p>
          <h2 className="text-2xl font-semibold tracking-tight">
            {order.partName}
            {order.quantity > 1 && ` × ${order.quantity}`}
          </h2>
        </div>
        <StatusBadge status={order.status} className="text-sm" />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Progress</h2>
          <OrderTimeline order={order} />
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Details</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-muted">Where</dt>
            <dd>
              {line?.name}, {order.location.station}
            </dd>
            <dt className="text-muted">Urgency</dt>
            <dd>{URGENCY_LABEL[order.urgency]}</dd>
            <dt className="text-muted">Brought by</dt>
            <dd>
              {DELIVERY_LABEL[order.delivery]}
              {!isClosed(order) && (
                <span className="text-muted">, {DELIVERY_ETA[order.delivery]}</span>
              )}
            </dd>
            {bringer && (
              <>
                <dt className="text-muted">{bringer.role}</dt>
                <dd className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  {bringer.name}
                  <CallButton contact={bringer} />
                </dd>
              </>
            )}
            {order.note && (
              <>
                <dt className="text-muted">Note</dt>
                <dd className="break-words">{order.note}</dd>
              </>
            )}
            {part && (
              <>
                <dt className="text-muted">Parts cost</dt>
                <dd>{formatEuro(part.unitCost * order.quantity)}</dd>
              </>
            )}
          </dl>
          {part && (
            <Button asChild variant="secondary" size="sm" className="mt-5">
              <Link href={`/parts/${part.id}`}>Request this part again</Link>
            </Button>
          )}
        </Card>
      </div>
    </div>
  );
}

import { STATUS_LABEL } from "@/lib/domain/labels";
import type { OrderStatus } from "@/lib/domain/schemas";
import { cn } from "@/lib/utils";

const STYLE: Record<OrderStatus, string> = {
  requested: "bg-(--st-requested-bg) text-(--st-requested)",
  approved: "bg-(--st-approved-bg) text-(--st-approved)",
  picking: "bg-(--st-picking-bg) text-(--st-picking)",
  in_transit: "bg-(--st-in_transit-bg) text-(--st-in_transit)",
  delivered: "bg-(--st-delivered-bg) text-(--st-delivered)",
  cancelled: "bg-(--st-cancelled-bg) text-(--st-cancelled)",
};

/** Solid colour per status, for dots and step markers. */
export const STATUS_DOT: Record<OrderStatus, string> = {
  requested: "bg-(--st-requested)",
  approved: "bg-(--st-approved)",
  picking: "bg-(--st-picking)",
  in_transit: "bg-(--st-in_transit)",
  delivered: "bg-(--st-delivered)",
  cancelled: "bg-(--st-cancelled)",
};

export function StatusDot({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-2 rounded-full", STATUS_DOT[status], className)}
    />
  );
}

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLE[status],
        className,
      )}
    >
      <StatusDot status={status} />
      {STATUS_LABEL[status]}
    </span>
  );
}

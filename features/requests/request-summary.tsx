import { AlertTriangle, ArrowRight, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { StepIndicator } from "@/components/ui/step-indicator";
import { whereLabel } from "@/features/dispatch/order-table";
import { nextLine } from "@/lib/domain/flow";
import { DELIVERY_LABEL, URGENCY_LABEL } from "@/lib/domain/labels";
import type { Order } from "@/lib/domain/schemas";
import { cn, formatAge } from "@/lib/utils";

/**
 * One request, drawn the same way on every screen: its ID, the part, where it goes, how far
 * along it is and whose move it is next. `action` is this screen's one button for it.
 */
export function RequestSummary({
  order,
  now,
  action,
  children,
  className,
}: {
  order: Order;
  /** Shows how long the request has waited; leave out once it's no longer waiting. */
  now?: Date | null;
  action?: ReactNode;
  /** Extra lines for this role, such as who to hand it to. */
  children?: ReactNode;
  className?: string;
}) {
  const next = nextLine(order);
  return (
    <Card className={cn("flex flex-col gap-3 p-4 sm:flex-row sm:items-center", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-muted">{order.id}</span>
          {order.urgency === "machine_down" && (
            <Badge tone="urgent">
              <AlertTriangle aria-hidden />
              {URGENCY_LABEL.machine_down}
            </Badge>
          )}
        </p>
        <h3 className="font-semibold">
          {order.partName}
          {order.quantity > 1 && ` × ${order.quantity}`}
        </h3>
        <p className="text-sm text-muted">
          <MapPin aria-hidden className="mr-1 inline size-3.5 align-[-2px]" />
          {whereLabel(order)}
          {now && ` · waiting ${formatAge(order.createdAt, now)}`}
          {` · Brought by ${DELIVERY_LABEL[order.delivery]}`}
        </p>
        <StepIndicator status={order.status} />
        {next && (
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <ArrowRight aria-hidden className="size-4 text-muted" />
            {next}
          </p>
        )}
        {children}
      </div>
      {action && <div className="flex shrink-0 flex-col gap-2 sm:items-end">{action}</div>}
    </Card>
  );
}

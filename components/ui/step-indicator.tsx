import { FLOW_STEPS, stepIndex } from "@/lib/domain/flow";
import { STATUS_LABEL } from "@/lib/domain/labels";
import type { OrderStatus } from "@/lib/domain/schemas";
import { cn } from "@/lib/utils";
import { STATUS_DOT } from "./status-badge";

/**
 * Where a request is on its way from "Requested" to "Delivered": one bar per step, the
 * current one in its status colour. The same steps the homepage strip draws.
 */
export function StepIndicator({ status, className }: { status: OrderStatus; className?: string }) {
  const current = stepIndex({ status });
  const cancelled = current === -1;
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span aria-hidden className="flex gap-1">
        {FLOW_STEPS.map((step, i) => (
          <span
            key={step}
            className={cn(
              "h-1.5 w-5 rounded-full",
              cancelled
                ? "bg-line"
                : i < current
                  ? "bg-muted"
                  : i === current
                    ? STATUS_DOT[status]
                    : "bg-line",
            )}
          />
        ))}
      </span>
      <span className="text-xs text-muted">{STATUS_LABEL[status]}</span>
    </div>
  );
}

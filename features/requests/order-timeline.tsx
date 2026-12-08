import { Check, X } from "lucide-react";
import type { Order } from "@/lib/domain/schemas";
import { timelineSteps } from "@/lib/domain/timeline";
import { cn, formatClock } from "@/lib/utils";

export function OrderTimeline({ order }: { order: Order }) {
  const steps = timelineSteps(order);
  return (
    <ol className="flex flex-col" aria-label="Progress">
      {steps.map((step, i) => (
        <li
          key={step.key}
          aria-current={step.state === "current" ? "step" : undefined}
          className="relative flex gap-3 pb-5 last:pb-0"
        >
          {i < steps.length - 1 && (
            <span
              aria-hidden
              className={cn(
                "absolute top-6 bottom-0 left-[11px] w-0.5",
                step.state === "done" ? "bg-primary" : "bg-line",
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              "relative z-10 grid size-6 shrink-0 place-items-center rounded-full border-2",
              step.state === "done" && "border-primary bg-primary text-primary-ink",
              step.state === "current" &&
                "border-accent bg-accent text-accent-ink ring-4 ring-accent/25",
              step.state === "upcoming" && "border-line-strong bg-surface",
              step.state === "cancelled" && "border-danger bg-danger text-white",
            )}
          >
            {step.state === "done" && <Check className="size-3.5" strokeWidth={3} />}
            {step.state === "cancelled" && <X className="size-3.5" strokeWidth={3} />}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
            <div className="min-w-0">
              <p className={cn("text-sm font-medium", step.state === "upcoming" && "text-muted")}>
                {step.label}
                <span className="sr-only">
                  {step.state === "done"
                    ? " (done)"
                    : step.state === "current"
                      ? " (current step)"
                      : ""}
                </span>
              </p>
              {step.detail && <p className="text-sm break-words text-muted">{step.detail}</p>}
            </div>
            {step.at && (
              <time dateTime={step.at} className="font-mono text-xs text-muted">
                {formatClock(step.at)}
              </time>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

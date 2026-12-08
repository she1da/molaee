import { StatusDot } from "@/components/ui/status-badge";
import { STATUS_LABEL } from "@/lib/domain/labels";
import type { OrderStatus } from "@/lib/domain/schemas";

const FLOW: OrderStatus[] = ["requested", "approved", "picking", "in_transit", "delivered"];

/**
 * The open-to-delivered path every request follows. A highlight runs along it a few times,
 * then stops (under 5 s, so no pause control is needed).
 */
export function LifecycleStrip() {
  return (
    <div className="relative">
      <div aria-hidden className="absolute inset-x-[10%] top-4 hidden h-0.5 bg-line sm:block">
        <span className="absolute top-1/2 size-3 -translate-1/2 rounded-full bg-accent opacity-0 shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_25%,transparent)] motion-safe:animate-[pr-travel_2.4s_ease-in-out_2] motion-safe:opacity-100 motion-safe:[animation-fill-mode:forwards]" />
      </div>
      <ol className="relative grid gap-3 sm:grid-cols-5 sm:gap-2">
        {FLOW.map((status, i) => (
          <li key={status} className="flex items-center gap-3 sm:flex-col sm:text-center">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface ring-1 ring-line">
              <StatusDot status={status} className="size-2.5" />
            </span>
            <span className="text-sm">
              <span className="block font-medium">{STATUS_LABEL[status]}</span>
              <span className="text-xs text-muted">Step {i + 1}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

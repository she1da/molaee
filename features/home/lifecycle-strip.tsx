import { StatusDot } from "@/components/ui/status-badge";
import { STATUS_LABEL } from "@/lib/domain/labels";
import type { OrderStatus } from "@/lib/domain/schemas";
import { Doodle } from "./doodles";

const FLOW: OrderStatus[] = ["requested", "approved", "picking", "in_transit", "delivered"];

/** The path every request follows, sketched as circled steps joined by pen arrows. */
export function LifecycleStrip() {
  return (
    <ol className="grid gap-4 sm:grid-cols-5 sm:gap-2">
      {FLOW.map((status, i) => (
        <li
          key={status}
          className="relative flex items-center gap-3 sm:flex-col sm:gap-2 sm:text-center"
        >
          {i > 0 && (
            <Doodle
              shape="arrowStep"
              delay={i * 180}
              className="absolute top-3 right-[calc(50%+2.25rem)] hidden h-5 w-[calc(100%-4.5rem)] text-muted sm:block"
            />
          )}
          <span className="sketch-circle grid size-12 shrink-0 place-items-center bg-surface font-hand text-2xl font-bold">
            {i + 1}
          </span>
          <span className="flex items-center gap-2 text-base font-medium sm:flex-col sm:gap-1">
            <StatusDot status={status} className="size-2.5" />
            {STATUS_LABEL[status]}
          </span>
        </li>
      ))}
    </ol>
  );
}

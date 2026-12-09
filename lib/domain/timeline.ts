import { carrierRole, getExpert } from "@/lib/catalog/data";
import { EXPERT_STAGE_LABEL, STATUS_LABEL } from "./labels";
import type { ExpertStage, Order, OrderStatus } from "./schemas";

export type StepState = "done" | "current" | "upcoming" | "cancelled";

export interface TimelineStep {
  key: string;
  label: string;
  detail?: string;
  at?: string;
  state: StepState;
}

type Milestone = { kind: "status"; status: OrderStatus } | { kind: "expert"; stage: ExpertStage };

const RUNNER_PATH: Milestone[] = (
  ["requested", "approved", "picking", "in_transit", "delivered"] as const
).map((status) => ({ kind: "status", status }));

const EXPERT_PATH: Milestone[] = [
  { kind: "status", status: "requested" },
  { kind: "status", status: "approved" },
  ...(["accepted", "picked_up", "on_site", "completed"] as const).map((stage) => ({
    kind: "expert" as const,
    stage,
  })),
];

function reachedAt(order: Order, m: Milestone): string | undefined {
  const event = order.events.findLast((e) =>
    m.kind === "status"
      ? e.type === "status" && e.status === m.status
      : e.type === "expert" && e.stage === m.stage,
  );
  return event?.at;
}

/** The steps a technician sees for an order, in order, each marked done/current/upcoming. */
export function timelineSteps(order: Order): TimelineStep[] {
  const path = order.delivery === "expert" ? EXPERT_PATH : RUNNER_PATH;
  const reached = path.map((m) => reachedAt(order, m));
  const lastReached = reached.findLastIndex((at) => at !== undefined);
  const cancelled = order.status === "cancelled";
  const expertName = order.expertId ? getExpert(order.expertId)?.name : undefined;

  const steps: TimelineStep[] = path.map((m, i) => {
    const key = m.kind === "status" ? m.status : m.stage;
    const label = m.kind === "status" ? STATUS_LABEL[m.status] : EXPERT_STAGE_LABEL[m.stage];
    let detail: string | undefined;
    if (m.kind === "expert" && m.stage === "accepted" && expertName) detail = expertName;
    if (m.kind === "status" && m.status === "in_transit" && order.runner)
      detail = `${carrierRole(order.runner)}: ${order.runner}`;

    let state: StepState = "upcoming";
    if (i < lastReached || (i === lastReached && (cancelled || i === path.length - 1)))
      state = "done";
    else if (i === lastReached) state = "current";
    return { key, label, detail, at: reached[i], state };
  });

  if (cancelled) {
    const visible = steps.slice(0, lastReached + 1);
    return [
      ...visible,
      {
        key: "cancelled",
        label: STATUS_LABEL.cancelled,
        detail: order.cancelReason,
        at: reachedAt(order, { kind: "status", status: "cancelled" }),
        state: "cancelled",
      },
    ];
  }
  return steps;
}

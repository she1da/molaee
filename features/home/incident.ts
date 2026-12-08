import { EXPERT_STAGE_LABEL } from "@/lib/domain/labels";
import type { OrderStatus } from "@/lib/domain/schemas";

export type Role = "Technician" | "Dispatcher" | "Field expert";

export const LOCATION = "Line 3 · Assembly, Robot cell A";

/** One machine-down request, start to finish, as the three roles live it. */
export const INCIDENT: { minute: number; role: Role; status: OrderStatus; log: string }[] = [
  {
    minute: 0,
    role: "Technician",
    status: "requested",
    log: "Alex requests a servo drive for Robot cell A",
  },
  {
    minute: 2,
    role: "Dispatcher",
    status: "approved",
    log: "Dispatcher approves it, top of the board",
  },
  { minute: 3, role: "Field expert", status: "picking", log: "Lena Vogt accepts the job" },
  { minute: 11, role: "Field expert", status: "in_transit", log: EXPERT_STAGE_LABEL.picked_up },
  { minute: 20, role: "Field expert", status: "in_transit", log: EXPERT_STAGE_LABEL.on_site },
  {
    minute: 28,
    role: "Technician",
    status: "delivered",
    log: "Installed. Line 3 is running again",
  },
];

export const DOWNTIME_MINUTES = INCIDENT.at(-1)!.minute;

/** How many real milliseconds one minute of downtime takes to play. */
export const MS_PER_MINUTE = 400;

/** Index of the last step that has happened by `minute`. */
export function stepAt(minute: number) {
  let index = 0;
  INCIDENT.forEach((step, i) => {
    if (step.minute <= minute) index = i;
  });
  return index;
}

/** "07:05" style clock for elapsed downtime, given in minutes (fractions allowed). */
export function formatDowntime(minutes: number) {
  const total = Math.max(0, Math.round(minutes * 60));
  const mm = String(Math.floor(total / 60)).padStart(2, "0");
  const ss = String(total % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

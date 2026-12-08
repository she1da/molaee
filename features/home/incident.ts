import type { OrderStatus } from "@/lib/domain/schemas";

export type Role = "Mechanic" | "Parts desk" | "Parts runner";

export const LOCATION = "Line 3 · Assembly, Robot cell A";

/** One stopped-line request, start to finish, as the three people involved live it. */
export const INCIDENT: { minute: number; role: Role; status: OrderStatus; log: string }[] = [
  {
    minute: 0,
    role: "Mechanic",
    status: "requested",
    log: "Alex asks for a proximity sensor for Robot cell A",
  },
  {
    minute: 2,
    role: "Parts desk",
    status: "approved",
    log: "The parts desk approves it: top of the board",
  },
  { minute: 4, role: "Parts desk", status: "picking", log: "Picked from the shelf" },
  {
    minute: 6,
    role: "Parts runner",
    status: "in_transit",
    log: "Jonas grabs it and runs to Line 3",
  },
  { minute: 11, role: "Parts runner", status: "delivered", log: "Handed to Alex at Robot cell A" },
  {
    minute: 18,
    role: "Mechanic",
    status: "delivered",
    log: "Alex fits the sensor. Line 3 rolls again",
  },
];

export const DOWNTIME_MINUTES = INCIDENT.at(-1)!.minute;

/** How many real milliseconds one minute of downtime takes to play. */
export const MS_PER_MINUTE = 550;

/** Index of the last step that has happened by `minute`. */
export function stepAt(minute: number) {
  let index = 0;
  INCIDENT.forEach((step, i) => {
    if (step.minute <= minute) index = i;
  });
  return index;
}

export type RunnerPose = "away" | "running" | "arrived";

/** Where the runner is in the drawing at a given step. */
export function runnerAt(index: number, finished: boolean): RunnerPose {
  if (finished) return "arrived";
  const status = INCIDENT[index]?.status;
  if (status === "in_transit") return "running";
  return status === "delivered" ? "arrived" : "away";
}

/** Whole minutes of downtime, the way people on the floor talk about it. */
export function formatDowntime(minutes: number) {
  return `${Math.max(0, Math.floor(minutes))} min`;
}

import type { Role } from "@/lib/domain/flow";
import type { OrderStatus } from "@/lib/domain/schemas";

export type IncidentRole = Extract<Role, "Mechanic" | "Parts desk" | "Field expert">;

export const LOCATION = "Line 3 · Assembly, Robot cell A";

/**
 * One stopped-line request, start to finish. The homepage draws it with a jet and a
 * parachute (that part is a joke); the steps themselves are the app's real lifecycle.
 */
export const INCIDENT: { minute: number; role: IncidentRole; status: OrderStatus; log: string }[] =
  [
    {
      minute: 0,
      role: "Mechanic",
      status: "requested",
      log: "Alex asks for a servo drive for Robot cell A",
    },
    {
      minute: 1,
      role: "Parts desk",
      status: "approved",
      log: "The parts desk approves it at once",
    },
    {
      minute: 2,
      role: "Field expert",
      status: "picking",
      log: "Lena, a field expert, takes the job",
    },
    {
      minute: 4,
      role: "Field expert",
      status: "in_transit",
      log: "Lena collects the part and heads out",
    },
    { minute: 9, role: "Field expert", status: "in_transit", log: "Lena lands at Robot cell A" },
    {
      minute: 16,
      role: "Field expert",
      status: "delivered",
      log: "Lena installs it with Alex. Line 3 rolls again",
    },
  ];

export const DOWNTIME_MINUTES = INCIDENT.at(-1)!.minute;

/** Whole minutes of downtime, the way people on the floor talk about it. */
export function formatDowntime(minutes: number) {
  return `${Math.max(0, Math.floor(minutes))} min`;
}

/** The drawing's scenes, in order. One loop plays them all, then starts again. */
export const SCENES = [
  { id: "breakdown", until: 3000, caption: "clunk! Robot cell A just stopped." },
  { id: "request", until: 5000, caption: "Alex taps one request…" },
  { id: "jet", until: 8000, caption: "…and the part is on its way!" },
  { id: "parachute", until: 11000, caption: "Lena the field expert drops right in." },
  { id: "install", until: 13000, caption: "Lena installs it with Alex." },
  { id: "driveoff", until: 15500, caption: "vroom! Off the line again." },
  { id: "rollin", until: 16000, caption: "Next car, please." },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];

export const LOOP_MS = SCENES.at(-1)!.until;

/** When the part is installed: the downtime clock stops here. */
const FIXED_AT_MS = SCENES.find((s) => s.id === "install")!.until;

/** Index of the scene playing `ms` into the story, wrapping round at the end of the loop. */
export function sceneAt(ms: number): number {
  const t = ((ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
  return SCENES.findIndex((s) => t < s.until);
}

/** Minutes on the downtime clock `ms` into the loop: counts up until the fix, then holds. */
export function downtimeAt(ms: number): number {
  const t = ((ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
  return Math.min(t / FIXED_AT_MS, 1) * DOWNTIME_MINUTES;
}

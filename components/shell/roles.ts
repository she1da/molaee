import { ClipboardList, HardHat, Package, Wrench, type LucideIcon } from "lucide-react";
import type { Route } from "next";
import type { Role } from "@/lib/domain/flow";

export type RoleKey = "mechanic" | "partsDesk" | "runner" | "expert";

export interface RoleInfo {
  key: RoleKey;
  label: Role;
  href: Route;
  /** Paths that belong to this role, for marking it current. */
  match: readonly string[];
  icon: LucideIcon;
  /** Position in the flow. Runner and field expert share step 3: one or the other delivers. */
  step: 1 | 2 | 3;
  /** What this role does, in one word, for the role switcher. */
  verb: string;
  /** The one job this screen is for. */
  job: string;
  /** Who picks the request up after this role, and what they do with it. */
  handsOffTo: { label: string; href: Route; does: string }[];
}

/** The four people a request passes through, in order. Shared by the role switcher and each screen's intro. */
export const ROLES: readonly RoleInfo[] = [
  {
    key: "mechanic",
    label: "Mechanic",
    href: "/parts",
    match: ["/parts", "/requests"],
    icon: Wrench,
    step: 1,
    verb: "asks",
    job: "Ask for the part your machine needs, then follow it until it reaches you.",
    handsOffTo: [{ label: "Parts desk", href: "/dispatch", does: "approves it" }],
  },
  {
    key: "partsDesk",
    label: "Parts desk",
    href: "/dispatch",
    match: ["/dispatch"],
    icon: ClipboardList,
    step: 2,
    verb: "approves",
    job: "Approve requests, stopped machines first, and pick the part off the shelf.",
    handsOffTo: [
      { label: "Runner", href: "/runner", does: "drops it off" },
      { label: "Field expert", href: "/expert", does: "installs it" },
    ],
  },
  {
    key: "runner",
    label: "Runner",
    href: "/runner",
    match: ["/runner"],
    icon: Package,
    step: 3,
    verb: "delivers",
    job: "Collect picked parts at the parts desk and drop them off with the mechanic who asked.",
    handsOffTo: [{ label: "Mechanic", href: "/requests", does: "installs it" }],
  },
  {
    key: "expert",
    label: "Field expert",
    href: "/expert",
    match: ["/expert"],
    icon: HardHat,
    step: 3,
    verb: "installs",
    job: "Take jobs that need a specialist, bring the part and install it at the machine.",
    handsOffTo: [{ label: "Mechanic", href: "/requests", does: "gets the machine back" }],
  },
];

export const FLOW_LENGTH = 3;

export function getRole(key: RoleKey): RoleInfo {
  return ROLES.find((r) => r.key === key)!;
}

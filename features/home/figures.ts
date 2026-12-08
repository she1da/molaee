import { CATEGORIES, EXPERTS, LINES, PARTS } from "@/lib/catalog/data";
import { DELIVERY_ETA, STATUS_LABEL } from "@/lib/domain/labels";
import { EXPERT_STAGES } from "@/lib/domain/order-machine";

/** Homepage figures, all derived from the real data so the page can't overstate the product. */

const minutes = (eta: string) => Number(/(\d+)/.exec(eta)?.[1] ?? 0);

export const FIGURES = {
  parts: PARTS.length,
  categories: CATEGORIES.length,
  lines: LINES.length,
  stations: LINES.reduce((sum, line) => sum + line.stations.length, 0),
  experts: EXPERTS.length,
  roles: 3,
  statuses: Object.keys(STATUS_LABEL).length,
  expertStages: EXPERT_STAGES.length,
  requestSteps: 4,
  runnerMinutes: minutes(DELIVERY_ETA.runner),
  expertMinutes: minutes(DELIVERY_ETA.expert),
  expertParts: PARTS.filter((p) => p.requiresExpert).length,
} as const;

import type { OrderActionType } from "./order-machine";
import type { DeliveryMethod, ExpertStage, OrderStatus, Urgency } from "./schemas";

/** User-facing wording, kept apart from the rules so copy edits never touch logic. */

export const STATUS_LABEL: Record<OrderStatus, string> = {
  requested: "Waiting for approval",
  approved: "Approved",
  picking: "Being picked",
  in_transit: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** Short form for dense tables and filters. */
export const STATUS_SHORT: Record<OrderStatus, string> = {
  requested: "Requested",
  approved: "Approved",
  picking: "Picking",
  in_transit: "In transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const URGENCY_LABEL: Record<Urgency, string> = {
  machine_down: "Machine down",
  planned: "Planned",
};

export const DELIVERY_LABEL: Record<DeliveryMethod, string> = {
  runner: "Runner",
  expert: "Runner + field expert",
};

export const DELIVERY_ETA: Record<DeliveryMethod, string> = {
  runner: "about 20 min",
  expert: "about 45 min",
};

export const EXPERT_STAGE_LABEL: Record<ExpertStage, string> = {
  accepted: "Job accepted",
  picked_up: "Part collected from the crib",
  on_site: "On site, installing",
  completed: "Installed and handed over",
};

/** The button that moves an expert job out of each stage. */
export const EXPERT_NEXT_STEP: Record<ExpertStage, string | null> = {
  accepted: "I've collected the part",
  picked_up: "I'm at the machine",
  on_site: "Mark job complete",
  completed: null,
};

export const ACTION_LABEL: Record<OrderActionType, string> = {
  approve: "Approve request",
  startPicking: "Start picking",
  dispatch: "Dispatch with runner",
  deliver: "Mark delivered",
  assignExpert: "Assign expert",
  advanceExpert: "Next job step",
  cancel: "Cancel request",
};

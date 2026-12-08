import { CURRENT_TECHNICIAN, getPart } from "@/lib/catalog/data";
import { applyAction, type OrderAction } from "@/lib/domain/order-machine";
import type { DeliveryMethod, Order, Urgency } from "@/lib/domain/schemas";

export interface Database {
  version: 1;
  nextNumber: number;
  orders: Order[];
}

interface SeedSpec {
  partId: string;
  lineId: string;
  station: string;
  urgency: Urgency;
  delivery: DeliveryMethod;
  minutesAgo: number;
  requestedBy?: string;
  quantity?: number;
  note?: string;
  /** Actions replayed through the real state machine, one minute apart. */
  actions?: OrderAction[];
}

const SEED: SeedSpec[] = [
  {
    partId: "prox-sensor-m12",
    lineId: "line-1",
    station: "Press 2",
    urgency: "machine_down",
    delivery: "runner",
    minutesAgo: 6,
    note: "Die-protect sensor cracked, press is locked out.",
  },
  {
    partId: "hydraulic-pump-16cc",
    lineId: "line-4",
    station: "Molder",
    urgency: "machine_down",
    delivery: "expert",
    minutesAgo: 14,
    requestedBy: "tech-sam",
  },
  {
    partId: "timing-belt-htd8m",
    lineId: "line-3",
    station: "End-of-line test",
    urgency: "planned",
    delivery: "runner",
    minutesAgo: 22,
    requestedBy: "tech-sam",
  },
  {
    partId: "servo-drive-400w",
    lineId: "line-1",
    station: "Feeder",
    urgency: "machine_down",
    delivery: "expert",
    minutesAgo: 38,
    actions: [{ type: "approve" }],
  },
  {
    partId: "contactor-32a",
    lineId: "line-2",
    station: "CNC 3",
    urgency: "machine_down",
    delivery: "runner",
    minutesAgo: 47,
    requestedBy: "tech-ines",
    actions: [{ type: "approve" }, { type: "startPicking" }],
  },
  {
    partId: "light-curtain-600",
    lineId: "line-3",
    station: "Robot cell B",
    urgency: "planned",
    delivery: "expert",
    minutesAgo: 65,
    requestedBy: "tech-ines",
    actions: [
      { type: "approve" },
      { type: "assignExpert", expertId: "exp-tomasz" },
      { type: "advanceExpert" },
    ],
  },
  {
    partId: "seal-kit-63",
    lineId: "line-1",
    station: "Press 3",
    urgency: "planned",
    delivery: "runner",
    minutesAgo: 80,
    quantity: 2,
    actions: [
      { type: "approve" },
      { type: "startPicking" },
      { type: "dispatch", runner: "Mira Hoffmann" },
    ],
  },
  {
    partId: "solenoid-valve-52",
    lineId: "line-4",
    station: "Palletizer",
    urgency: "machine_down",
    delivery: "runner",
    minutesAgo: 140,
    actions: [
      { type: "approve" },
      { type: "startPicking" },
      { type: "dispatch", runner: "Jonas Weber" },
      { type: "deliver" },
    ],
  },
  {
    partId: "ball-screw-2005",
    lineId: "line-2",
    station: "CNC 1",
    urgency: "planned",
    delivery: "expert",
    minutesAgo: 230,
    requestedBy: "tech-ines",
    actions: [
      { type: "approve" },
      { type: "assignExpert", expertId: "exp-lena" },
      { type: "advanceExpert" },
      { type: "advanceExpert" },
      { type: "advanceExpert" },
    ],
  },
  {
    partId: "frl-unit-12",
    lineId: "line-2",
    station: "Deburring",
    urgency: "planned",
    delivery: "runner",
    minutesAgo: 300,
    requestedBy: "tech-sam",
    actions: [{ type: "cancel", reason: "Out of stock — ordered from supplier instead." }],
  },
];

export function createSeed(now: Date): Database {
  const orders = SEED.map((spec, index) => {
    const part = getPart(spec.partId);
    if (!part) throw new Error(`Seed references unknown part ${spec.partId}`);
    const created = new Date(now.getTime() - spec.minutesAgo * 60_000);
    let order: Order = {
      id: `PR-${1000 + SEED.length - index}`,
      partId: part.id,
      partName: part.name,
      quantity: spec.quantity ?? 1,
      location: { lineId: spec.lineId, station: spec.station },
      urgency: spec.urgency,
      delivery: spec.delivery,
      note: spec.note,
      requestedBy: spec.requestedBy ?? CURRENT_TECHNICIAN.id,
      status: "requested",
      createdAt: created.toISOString(),
      events: [{ type: "status", status: "requested", at: created.toISOString() }],
    };
    (spec.actions ?? []).forEach((action, step) => {
      const at = new Date(created.getTime() + (step + 1) * 4 * 60_000);
      order = applyAction(order, action, at);
    });
    return order;
  });
  return { version: 1, nextNumber: 1000 + SEED.length + 1, orders };
}

import type { Category, DeliveryMethod, Expert, Line, Part } from "@/lib/domain/schemas";

/**
 * Reference data. It is static, so server components can render the catalog without
 * waiting for the client-side order store.
 */

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "motion", label: "Motion" },
  { id: "hydraulics", label: "Hydraulics" },
  { id: "sensors", label: "Sensors" },
  { id: "electrical", label: "Electrical" },
  { id: "pneumatics", label: "Pneumatics" },
];

export const PARTS: Part[] = [
  {
    id: "servo-drive-400w",
    name: "Servo drive 400 W",
    partNumber: "SD-400-A2",
    category: "motion",
    description:
      "Single-axis AC servo drive with EtherCAT. Replaces faulted drives on press feeders.",
    compatibleMachines: ["Press P-200", "Robot cell R-12"],
    unitCost: 640,
    stock: 4,
    requiresExpert: true,
  },
  {
    id: "servo-motor-750w",
    name: "Servo motor 750 W",
    partNumber: "SM-750-K",
    category: "motion",
    description: "Low-inertia servo motor, 3000 rpm, 17-bit absolute encoder, keyed shaft.",
    compatibleMachines: ["Robot cell R-12", "Packaging line PK-1"],
    unitCost: 520,
    stock: 2,
    requiresExpert: true,
  },
  {
    id: "ball-screw-2005",
    name: "Ball screw 20×5, 600 mm",
    partNumber: "BS-2005-600",
    category: "motion",
    description: "Ground C5 ball screw with flanged nut for machining-centre Z axes.",
    compatibleMachines: ["CNC mill VM-5"],
    unitCost: 310,
    stock: 3,
    requiresExpert: true,
  },
  {
    id: "linear-guide-hgh20",
    name: "Linear guide block HGH20",
    partNumber: "LG-HGH20-CA",
    category: "motion",
    description: "Heavy-load carriage block, preload Z0. Swap in pairs on the same rail.",
    compatibleMachines: ["CNC mill VM-5", "Conveyor C-3"],
    unitCost: 48,
    stock: 26,
    requiresExpert: false,
  },
  {
    id: "timing-belt-htd8m",
    name: "Timing belt HTD 8M, 1200 mm",
    partNumber: "TB-8M-1200-30",
    category: "motion",
    description: "30 mm wide neoprene belt with glass-fibre cords for conveyor drives.",
    compatibleMachines: ["Conveyor C-3", "Packaging line PK-1"],
    unitCost: 36,
    stock: 14,
    requiresExpert: false,
  },
  {
    id: "hydraulic-pump-16cc",
    name: "Gear pump 16 cc/rev",
    partNumber: "HP-16-GR",
    category: "hydraulics",
    description:
      "External gear pump for press and molder power units. Needs bleeding after install.",
    compatibleMachines: ["Press P-200", "Injection molder IM-450"],
    unitCost: 890,
    stock: 1,
    requiresExpert: true,
  },
  {
    id: "proportional-valve-43",
    name: "Proportional valve 4/3, NG6",
    partNumber: "PV-43-NG6-24",
    category: "hydraulics",
    description: "Directional proportional valve with onboard electronics, 24 V DC.",
    compatibleMachines: ["Injection molder IM-450"],
    unitCost: 1150,
    stock: 0,
    requiresExpert: true,
  },
  {
    id: "seal-kit-63",
    name: "Cylinder seal kit Ø63",
    partNumber: "SK-63-PU",
    category: "hydraulics",
    description: "Polyurethane rod and piston seals, wipers and O-rings for 63 mm cylinders.",
    compatibleMachines: ["Press P-200"],
    unitCost: 42,
    stock: 18,
    requiresExpert: false,
  },
  {
    id: "hose-12-1m",
    name: "High-pressure hose ½″, 1 m",
    partNumber: "HH-12-1000",
    category: "hydraulics",
    description: "2-wire braided hose, 275 bar, with JIC female swivel ends.",
    compatibleMachines: ["Press P-200", "Injection molder IM-450"],
    unitCost: 29,
    stock: 32,
    requiresExpert: false,
  },
  {
    id: "prox-sensor-m12",
    name: "Inductive proximity sensor M12",
    partNumber: "IS-M12-PNP-4",
    category: "sensors",
    description: "PNP NO, 4 mm sensing range, M12 connector. The most-requested part on the floor.",
    compatibleMachines: ["Press P-200", "Conveyor C-3", "Robot cell R-12", "Packaging line PK-1"],
    unitCost: 24,
    stock: 60,
    requiresExpert: false,
  },
  {
    id: "photo-sensor-10m",
    name: "Photoelectric sensor, 10 m",
    partNumber: "PS-RT-10",
    category: "sensors",
    description: "Retro-reflective sensor with polarisation filter, IO-Link.",
    compatibleMachines: ["Conveyor C-3", "Packaging line PK-1"],
    unitCost: 89,
    stock: 9,
    requiresExpert: false,
  },
  {
    id: "light-curtain-600",
    name: "Safety light curtain, 600 mm",
    partNumber: "SLC-600-14",
    category: "sensors",
    description:
      "Type 4 safety light curtain, 14 mm resolution. Must be re-validated after install.",
    compatibleMachines: ["Press P-200", "Robot cell R-12"],
    unitCost: 1380,
    stock: 2,
    requiresExpert: true,
  },
  {
    id: "pressure-transducer-250",
    name: "Pressure transducer 0–250 bar",
    partNumber: "PT-250-420",
    category: "sensors",
    description: "4–20 mA output, G¼ thread, stainless diaphragm.",
    compatibleMachines: ["Press P-200", "Injection molder IM-450"],
    unitCost: 165,
    stock: 5,
    requiresExpert: false,
  },
  {
    id: "encoder-2048",
    name: "Incremental encoder 2048 ppr",
    partNumber: "EN-2048-HT",
    category: "sensors",
    description: "Hollow-shaft encoder, HTL push-pull, 10 mm bore.",
    compatibleMachines: ["Conveyor C-3", "CNC mill VM-5"],
    unitCost: 210,
    stock: 3,
    requiresExpert: false,
  },
  {
    id: "contactor-32a",
    name: "Contactor 32 A, 24 V DC coil",
    partNumber: "CT-32-24DC",
    category: "electrical",
    description: "3-pole contactor with auxiliary contact block 1NO+1NC.",
    compatibleMachines: ["Press P-200", "Conveyor C-3", "Injection molder IM-450"],
    unitCost: 74,
    stock: 11,
    requiresExpert: false,
  },
  {
    id: "motor-breaker-10a",
    name: "Motor protection breaker 6–10 A",
    partNumber: "MPB-6-10",
    category: "electrical",
    description: "Thermal-magnetic motor protection with adjustable trip current.",
    compatibleMachines: ["Conveyor C-3", "Packaging line PK-1"],
    unitCost: 58,
    stock: 7,
    requiresExpert: false,
  },
  {
    id: "plc-di-16",
    name: "PLC input module, 16 DI",
    partNumber: "PLC-DI16-24",
    category: "electrical",
    description: "16-channel 24 V digital input card. Hot-swap needs a controls engineer on site.",
    compatibleMachines: ["Robot cell R-12", "Packaging line PK-1", "Injection molder IM-450"],
    unitCost: 340,
    stock: 4,
    requiresExpert: true,
  },
  {
    id: "psu-24v-10a",
    name: "Power supply 24 V, 10 A",
    partNumber: "PSU-24-10",
    category: "electrical",
    description: "DIN-rail switched-mode supply with DC-OK relay.",
    compatibleMachines: ["Robot cell R-12", "CNC mill VM-5", "Conveyor C-3"],
    unitCost: 119,
    stock: 6,
    requiresExpert: false,
  },
  {
    id: "solenoid-valve-52",
    name: "Solenoid valve 5/2, G¼",
    partNumber: "SV-52-G14",
    category: "pneumatics",
    description: "Single solenoid, spring return, 24 V DC with LED connector.",
    compatibleMachines: ["Robot cell R-12", "Packaging line PK-1"],
    unitCost: 67,
    stock: 15,
    requiresExpert: false,
  },
  {
    id: "pneumatic-cylinder-32",
    name: "Pneumatic cylinder Ø32 × 100",
    partNumber: "PC-32-100-M",
    category: "pneumatics",
    description: "ISO 15552 profile cylinder with magnetic piston and cushioning.",
    compatibleMachines: ["Packaging line PK-1", "Robot cell R-12"],
    unitCost: 95,
    stock: 8,
    requiresExpert: false,
  },
  {
    id: "frl-unit-12",
    name: "FRL unit ½″",
    partNumber: "FRL-12-5",
    category: "pneumatics",
    description: "Filter, regulator and lubricator with 5 µm element and gauge.",
    compatibleMachines: ["CNC mill VM-5", "Packaging line PK-1"],
    unitCost: 128,
    stock: 0,
    requiresExpert: false,
  },
];

export const LINES: Line[] = [
  {
    id: "line-1",
    name: "Line 1 · Stamping",
    stations: ["Press 1", "Press 2", "Press 3", "Feeder"],
  },
  { id: "line-2", name: "Line 2 · Machining", stations: ["CNC 1", "CNC 2", "CNC 3", "Deburring"] },
  {
    id: "line-3",
    name: "Line 3 · Assembly",
    stations: ["Robot cell A", "Robot cell B", "Screwing", "End-of-line test"],
  },
  {
    id: "line-4",
    name: "Line 4 · Packaging",
    stations: ["Molder", "Filler", "Labeler", "Palletizer"],
  },
];

/** The expert the field-expert view starts as. */
export const DEFAULT_EXPERT: Expert = {
  id: "exp-lena",
  name: "Lena Vogt",
  skills: ["hydraulics", "motion"],
};

export const EXPERTS: Expert[] = [
  DEFAULT_EXPERT,
  { id: "exp-tomasz", name: "Tomasz Nowak", skills: ["electrical", "sensors"] },
  { id: "exp-aylin", name: "Aylin Demir", skills: ["pneumatics", "motion", "sensors"] },
];

export const TECHNICIANS = [
  { id: "tech-alex", name: "Alex Moreau" },
  { id: "tech-sam", name: "Sam Okafor" },
  { id: "tech-ines", name: "Inês Costa" },
] as const;

/** The demo has no login: the technician view always acts as Alex. */
export const CURRENT_TECHNICIAN = TECHNICIANS[0];

export const RUNNERS = ["Jonas Weber", "Mira Hoffmann", "Felix Braun"] as const;

/** One person staffs the parts desk in the demo. */
export const PARTS_DESK_CLERK = "Nadia Ortiz";

const partsById = new Map(PARTS.map((p) => [p.id, p]));
const linesById = new Map(LINES.map((l) => [l.id, l]));
const expertsById = new Map(EXPERTS.map((e) => [e.id, e]));

export const getPart = (id: string) => partsById.get(id);
export const getLine = (id: string) => linesById.get(id);
export const getExpert = (id: string) => expertsById.get(id);
export const technicianName = (id: string) => TECHNICIANS.find((t) => t.id === id)?.name ?? id;

export const categoryLabel = (id: Category) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

/**
 * How a part may reach the machine. A part that needs a specialist always goes with a field
 * expert, who brings and installs it. Any other part can go with a runner or an expert.
 */
export function deliveryOptions(part: Pick<Part, "requiresExpert">): DeliveryMethod[] {
  return part.requiresExpert ? ["expert"] : ["runner", "expert"];
}

/**
 * Who is carrying a runner delivery. Anyone can carry a part that needs no installing, so a
 * field expert passing by may take one too.
 */
export function carrierRole(name: string): "Runner" | "Field expert" {
  return EXPERTS.some((e) => e.name === name) ? "Field expert" : "Runner";
}

/** Experts whose skills cover the part's category. */
export function expertsFor(partId: string): Expert[] {
  const part = getPart(partId);
  if (!part) return [];
  return EXPERTS.filter((e) => e.skills.includes(part.category));
}

export type StockLevel = "in_stock" | "low" | "out";

export function stockLevel(stock: number): StockLevel {
  if (stock === 0) return "out";
  return stock <= 3 ? "low" : "in_stock";
}

export function searchParts(parts: Part[], query: string, category: Category | "all"): Part[] {
  const q = query.trim().toLowerCase();
  return parts.filter((p) => {
    if (category !== "all" && p.category !== category) return false;
    if (!q) return true;
    return [p.name, p.partNumber, ...p.compatibleMachines].some((s) => s.toLowerCase().includes(q));
  });
}

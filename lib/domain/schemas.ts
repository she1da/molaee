import { z } from "zod";

export const categorySchema = z.enum([
  "motion",
  "hydraulics",
  "sensors",
  "electrical",
  "pneumatics",
]);
export type Category = z.infer<typeof categorySchema>;

export const orderStatusSchema = z.enum([
  "requested",
  "approved",
  "picking",
  "in_transit",
  "delivered",
  "cancelled",
]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const urgencySchema = z.enum(["machine_down", "planned"]);
export type Urgency = z.infer<typeof urgencySchema>;

export const deliveryMethodSchema = z.enum(["runner", "expert"]);
export type DeliveryMethod = z.infer<typeof deliveryMethodSchema>;

export const expertStageSchema = z.enum(["accepted", "picked_up", "on_site", "completed"]);
export type ExpertStage = z.infer<typeof expertStageSchema>;

export const partSchema = z.object({
  id: z.string(),
  name: z.string(),
  partNumber: z.string(),
  category: categorySchema,
  description: z.string(),
  compatibleMachines: z.array(z.string()),
  /** Unit cost in whole euros. */
  unitCost: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  requiresExpert: z.boolean(),
});
export type Part = z.infer<typeof partSchema>;

export const lineSchema = z.object({
  id: z.string(),
  name: z.string(),
  stations: z.array(z.string()).min(1),
});
export type Line = z.infer<typeof lineSchema>;

export const expertSchema = z.object({
  id: z.string(),
  name: z.string(),
  skills: z.array(categorySchema),
});
export type Expert = z.infer<typeof expertSchema>;

export const orderEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("status"), status: orderStatusSchema, at: z.iso.datetime() }),
  z.object({ type: z.literal("expert"), stage: expertStageSchema, at: z.iso.datetime() }),
]);
export type OrderEvent = z.infer<typeof orderEventSchema>;

export const orderSchema = z.object({
  id: z.string(),
  partId: z.string(),
  /** Snapshot of the part name at request time. */
  partName: z.string(),
  quantity: z.number().int().min(1),
  location: z.object({ lineId: z.string(), station: z.string() }),
  urgency: urgencySchema,
  delivery: deliveryMethodSchema,
  note: z.string().optional(),
  requestedBy: z.string(),
  status: orderStatusSchema,
  createdAt: z.iso.datetime(),
  events: z.array(orderEventSchema),
  runner: z.string().optional(),
  expertId: z.string().optional(),
  expertStage: expertStageSchema.optional(),
  cancelReason: z.string().optional(),
});
export type Order = z.infer<typeof orderSchema>;

export const MAX_QUANTITY = 10;
export const MAX_NOTE_LENGTH = 200;

/** What a technician submits. The server-side fields (id, status, events) are added by the API. */
export const newOrderSchema = z.object({
  partId: z.string().min(1),
  quantity: z
    .number({ error: "Enter a quantity" })
    .int("Whole numbers only")
    .min(1, "At least 1")
    .max(MAX_QUANTITY, `At most ${MAX_QUANTITY} per request`),
  lineId: z.string().min(1, "Choose a line"),
  station: z.string().min(1, "Choose a station"),
  urgency: urgencySchema,
  delivery: deliveryMethodSchema,
  note: z.string().trim().max(MAX_NOTE_LENGTH, `Keep it under ${MAX_NOTE_LENGTH} characters`),
});
export type NewOrder = z.infer<typeof newOrderSchema>;

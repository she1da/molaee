import { z } from "zod";
import {
  CURRENT_TECHNICIAN,
  deliveryOptions,
  expertsFor,
  getLine,
  getPart,
  LINES,
  PARTS,
  RUNNERS,
} from "@/lib/catalog/data";
import { applyAction, availableActions, type OrderAction } from "@/lib/domain/order-machine";
import { newOrderSchema, orderSchema, type NewOrder, type Order } from "@/lib/domain/schemas";
import { createSeed, type Database } from "./seed";

/**
 * A fake backend. It behaves like a remote API — async, with latency and occasional
 * failures — but keeps its data in `localStorage`. Swapping it for real HTTP calls
 * means rewriting this file only; the UI talks to it through TanStack Query hooks.
 */

export const STORAGE_KEY = "partrunner:db:v1";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface ApiOptions {
  storage: StorageLike;
  now?: () => Date;
  random?: () => number;
  /** Simulated round-trip time in ms. */
  latency?: () => number;
  /** Probability (0–1) that a call fails, to exercise error states. */
  failureRate?: number;
  /** Called after every successful write, e.g. to notify other tabs. */
  onChange?: () => void;
}

export class ApiError extends Error {
  override name = "ApiError";
  constructor(
    message: string,
    readonly code: "network" | "not_found" | "invalid" | "conflict",
  ) {
    super(message);
  }
}

const databaseSchema = z.object({
  version: z.literal(1),
  nextNumber: z.number().int(),
  orders: z.array(orderSchema),
});

export type Api = ReturnType<typeof createApi>;

export function createApi({
  storage,
  now = () => new Date(),
  random = Math.random,
  latency = () => 0,
  failureRate = 0,
  onChange,
}: ApiOptions) {
  function read(): Database {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        return databaseSchema.parse(JSON.parse(raw));
      } catch {
        // Corrupt or outdated data: fall through and start again from the seed.
      }
    }
    const seeded = createSeed(now());
    storage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  function write(db: Database) {
    storage.setItem(STORAGE_KEY, JSON.stringify(db));
    onChange?.();
  }

  async function roundTrip() {
    const ms = latency();
    if (ms > 0) await new Promise((resolve) => setTimeout(resolve, ms));
    if (random() < failureRate) {
      throw new ApiError("The parts server did not answer. Try again.", "network");
    }
  }

  function findOrder(db: Database, id: string): Order {
    const order = db.orders.find((o) => o.id === id);
    if (!order) throw new ApiError(`Request ${id} does not exist`, "not_found");
    return order;
  }

  function update(db: Database, id: string, action: OrderAction): Order {
    const order = findOrder(db, id);
    if (action.type === "assignExpert") {
      const qualified = expertsFor(order.partId).some((e) => e.id === action.expertId);
      if (!qualified) throw new ApiError("That expert is not qualified for this part", "invalid");
    }
    let updated: Order;
    try {
      updated = applyAction(order, action, now());
    } catch (error) {
      // Someone else changed the order first (another tab, the simulation).
      throw new ApiError(
        error instanceof Error ? error.message : "This request changed in the meantime",
        "conflict",
      );
    }
    db.orders = db.orders.map((o) => (o.id === id ? updated : o));
    return updated;
  }

  function create(db: Database, input: NewOrder, requestedBy: string): Order {
    const parsed = newOrderSchema.safeParse(input);
    if (!parsed.success) throw new ApiError("Some request details are invalid", "invalid");
    const data = parsed.data;
    const part = getPart(data.partId);
    const line = getLine(data.lineId);
    if (!part) throw new ApiError("Unknown part", "invalid");
    if (!line?.stations.includes(data.station)) throw new ApiError("Unknown station", "invalid");
    if (data.quantity > part.stock) throw new ApiError(`Only ${part.stock} in stock`, "invalid");
    if (!deliveryOptions(part).includes(data.delivery))
      throw new ApiError("This part must be brought and installed by a field expert", "invalid");

    const at = now().toISOString();
    const order: Order = {
      id: `PR-${db.nextNumber}`,
      partId: part.id,
      partName: part.name,
      quantity: data.quantity,
      location: { lineId: line.id, station: data.station },
      urgency: data.urgency,
      delivery: data.delivery,
      note: data.note || undefined,
      requestedBy,
      status: "requested",
      createdAt: at,
      events: [{ type: "status", status: "requested", at }],
    };
    db.nextNumber += 1;
    db.orders = [order, ...db.orders];
    return order;
  }

  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;

  /** The next forward step for an order, with plausible details filled in. */
  function simulatedAction(order: Order): OrderAction | undefined {
    const next = availableActions(order).find((a) => a !== "cancel");
    switch (next) {
      case "dispatch":
        return { type: "dispatch", runner: pick(RUNNERS) };
      case "assignExpert":
        return { type: "assignExpert", expertId: pick(expertsFor(order.partId)).id };
      case "approve":
      case "startPicking":
      case "deliver":
      case "advanceExpert":
        return { type: next };
      default:
        return undefined;
    }
  }

  return {
    async listOrders(): Promise<Order[]> {
      await roundTrip();
      return read().orders;
    },

    async getOrder(id: string): Promise<Order> {
      await roundTrip();
      return findOrder(read(), id);
    },

    async createOrder(
      input: NewOrder,
      requestedBy: string = CURRENT_TECHNICIAN.id,
    ): Promise<Order> {
      await roundTrip();
      const db = read();
      const order = create(db, input, requestedBy);
      write(db);
      return order;
    },

    async updateOrder(id: string, action: OrderAction): Promise<Order> {
      await roundTrip();
      const db = read();
      const order = update(db, id, action);
      write(db);
      return order;
    },

    async reset(): Promise<void> {
      write(createSeed(now()));
    },

    /**
     * One tick of fake shopfloor traffic: either a new request from another technician
     * or one step forward on an open order. No latency or failures: it stands in for
     * other people's activity, not for this user's network.
     */
    simulateStep(): void {
      const db = read();
      const open = db.orders.filter((o) => availableActions(o).some((a) => a !== "cancel"));

      if (open.length === 0 || random() < 0.3) {
        const part = pick(PARTS.filter((p) => p.stock > 0));
        const line = pick(LINES);
        create(
          db,
          {
            partId: part.id,
            quantity: 1,
            lineId: line.id,
            station: pick(line.stations),
            urgency: random() < 0.4 ? "machine_down" : "planned",
            delivery: part.requiresExpert ? "expert" : "runner",
            note: "",
          },
          pick(["tech-sam", "tech-ines"]),
        );
      } else {
        const order = pick(open);
        const action = simulatedAction(order);
        if (action) update(db, order.id, action);
      }
      write(db);
    },
  };
}

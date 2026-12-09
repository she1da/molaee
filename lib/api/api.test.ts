import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NewOrder } from "@/lib/domain/schemas";
import { ApiError, createApi, STORAGE_KEY, type StorageLike } from "./api";

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem = (key: string, value: string) => void this.data.set(key, value);
}

const now = () => new Date("2026-12-08T09:00:00.000Z");

const validRequest: NewOrder = {
  partId: "prox-sensor-m12",
  quantity: 2,
  lineId: "line-1",
  station: "Press 1",
  urgency: "machine_down",
  delivery: "runner",
  note: "  Sensor flag bent  ",
};

let storage: MemoryStorage;
beforeEach(() => {
  storage = new MemoryStorage();
});

describe("loading", () => {
  it("seeds the store on first use", async () => {
    const api = createApi({ storage, now });
    const orders = await api.listOrders();
    expect(orders.length).toBeGreaterThan(5);
    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it("covers every status in the seed so each screen has something to show", async () => {
    const statuses = new Set((await createApi({ storage, now }).listOrders()).map((o) => o.status));
    expect([...statuses].sort()).toEqual(
      ["approved", "cancelled", "delivered", "in_transit", "picking", "requested"].sort(),
    );
  });

  it("recovers from corrupt storage by reseeding", async () => {
    storage.setItem(STORAGE_KEY, "{not json");
    const orders = await createApi({ storage, now }).listOrders();
    expect(orders.length).toBeGreaterThan(0);
  });

  it("throws not_found for an unknown order", async () => {
    await expect(createApi({ storage, now }).getOrder("PR-1")).rejects.toMatchObject({
      code: "not_found",
    });
  });
});

describe("createOrder", () => {
  it("creates a requested order with the next id and notifies listeners", async () => {
    const onChange = vi.fn();
    const api = createApi({ storage, now, onChange });
    const before = await api.listOrders();
    const order = await api.createOrder(validRequest);

    expect(order).toMatchObject({
      status: "requested",
      partName: "Inductive proximity sensor M12",
      quantity: 2,
      note: "Sensor flag bent",
      requestedBy: "tech-alex",
      createdAt: now().toISOString(),
    });
    expect(Number(order.id.slice(3))).toBeGreaterThan(
      Math.max(...before.map((o) => Number(o.id.slice(3)))),
    );
    expect((await api.listOrders())[0]).toEqual(order);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("rejects a station that is not on the chosen line", async () => {
    const api = createApi({ storage, now });
    await expect(api.createOrder({ ...validRequest, station: "CNC 1" })).rejects.toMatchObject({
      code: "invalid",
    });
  });

  it("rejects more than the stock on hand", async () => {
    const api = createApi({ storage, now });
    await expect(
      api.createOrder({ ...validRequest, partId: "hydraulic-pump-16cc", quantity: 2 }),
    ).rejects.toThrow(/only 1 in stock/i);
  });

  it("sends parts that need a specialist with a field expert, never a runner", async () => {
    const api = createApi({ storage, now });
    await expect(
      api.createOrder({ ...validRequest, partId: "hydraulic-pump-16cc", quantity: 1 }),
    ).rejects.toMatchObject({ code: "invalid", message: expect.stringMatching(/field expert/) });
    const order = await api.createOrder({
      ...validRequest,
      partId: "hydraulic-pump-16cc",
      quantity: 1,
      delivery: "expert",
    });
    expect(order.delivery).toBe("expert");
  });

  it("rejects unknown parts and invalid input", async () => {
    const api = createApi({ storage, now });
    await expect(api.createOrder({ ...validRequest, partId: "nope" })).rejects.toBeInstanceOf(
      ApiError,
    );
    await expect(api.createOrder({ ...validRequest, quantity: 0 })).rejects.toBeInstanceOf(
      ApiError,
    );
  });
});

describe("updateOrder", () => {
  it("applies a legal action and persists it", async () => {
    const api = createApi({ storage, now });
    const created = await api.createOrder(validRequest);
    await api.updateOrder(created.id, { type: "approve" });
    expect((await api.getOrder(created.id)).status).toBe("approved");
  });

  it("reports an illegal action as a conflict", async () => {
    const api = createApi({ storage, now });
    const created = await api.createOrder(validRequest);
    await expect(api.updateOrder(created.id, { type: "deliver" })).rejects.toMatchObject({
      code: "conflict",
    });
  });

  it("only lets a qualified expert take a job", async () => {
    const api = createApi({ storage, now });
    const created = await api.createOrder({
      ...validRequest,
      partId: "hydraulic-pump-16cc",
      quantity: 1,
      delivery: "expert",
    });
    await api.updateOrder(created.id, { type: "approve" });
    await expect(
      api.updateOrder(created.id, { type: "assignExpert", expertId: "exp-tomasz" }),
    ).rejects.toMatchObject({ code: "invalid" });
    const assigned = await api.updateOrder(created.id, {
      type: "assignExpert",
      expertId: "exp-lena",
    });
    expect(assigned.expertStage).toBe("accepted");
  });
});

describe("network simulation", () => {
  it("fails calls at the configured rate", async () => {
    const api = createApi({ storage, now, failureRate: 1 });
    await expect(api.listOrders()).rejects.toMatchObject({ code: "network" });
  });

  it("waits for the configured latency", async () => {
    vi.useFakeTimers();
    const api = createApi({ storage, now, latency: () => 300 });
    let done = false;
    const pending = api.listOrders().then(() => (done = true));
    await vi.advanceTimersByTimeAsync(299);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(done).toBe(true);
    vi.useRealTimers();
  });
});

describe("reset", () => {
  it("restores the seed", async () => {
    const api = createApi({ storage, now });
    const seeded = await api.listOrders();
    await api.createOrder(validRequest);
    await api.reset();
    expect(await api.listOrders()).toEqual(seeded);
  });
});

describe("simulateStep", () => {
  it("creates a new request when the random draw says so", async () => {
    // Every draw below 0.3 chooses "new request".
    const api = createApi({ storage, now, random: () => 0.1 });
    const before = (await api.listOrders()).length;
    api.simulateStep();
    expect((await api.listOrders()).length).toBe(before + 1);
  });

  it("otherwise moves an open order one step forward", async () => {
    const api = createApi({ storage, now, random: () => 0.5 });
    const before = await api.listOrders();
    api.simulateStep();
    const after = await api.listOrders();
    expect(after).toHaveLength(before.length);
    const changed = after.filter(
      (o, i) => o.status !== before[i]?.status || o.expertStage !== before[i]?.expertStage,
    );
    expect(changed).toHaveLength(1);
  });

  it("keeps the store valid over many ticks", async () => {
    let seed = 42;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const api = createApi({ storage, now, random });
    for (let i = 0; i < 200; i++) api.simulateStep();
    const orders = await api.listOrders();
    expect(orders.length).toBeGreaterThan(10);
  });
});

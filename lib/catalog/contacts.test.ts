import { describe, expect, it } from "vitest";
import type { Order } from "@/lib/domain/schemas";
import { LINES } from "./data";
import {
  bringerContact,
  directionsUrl,
  formatPhone,
  mechanicContact,
  stationPin,
} from "./contacts";

const order = (over: Partial<Order> = {}): Order => ({
  id: "PR-1",
  partId: "seal-kit-63",
  partName: "Seal kit",
  quantity: 1,
  location: { lineId: "line-3", station: "Robot cell B" },
  urgency: "machine_down",
  delivery: "runner",
  requestedBy: "tech-ines",
  status: "in_transit",
  createdAt: "2026-01-01T08:00:00.000Z",
  events: [],
  ...over,
});

describe("contacts", () => {
  it("finds the mechanic who asked", () => {
    expect(mechanicContact(order())).toEqual({ name: "Inês Costa", phone: "+447700900103" });
  });

  it("finds whoever is bringing the part, runner or expert", () => {
    expect(bringerContact(order({ runner: "Felix Braun" }))).toMatchObject({
      name: "Felix Braun",
      role: "Runner",
    });
    expect(
      bringerContact(order({ delivery: "expert", expertId: "exp-lena", status: "picking" })),
    ).toMatchObject({ name: "Lena Vogt", role: "Field expert" });
    expect(bringerContact(order({ runner: "Lena Vogt" }))).toMatchObject({
      phone: "+447700900301",
      role: "Field expert",
    });
    expect(bringerContact(order({ status: "approved" }))).toBeNull();
  });

  it("formats numbers for reading", () => {
    expect(formatPhone("+447700900103")).toBe("+44 7700 900103");
  });
});

describe("station pins", () => {
  it("gives every station its own spot", () => {
    const pins = LINES.flatMap((l) => l.stations.map((s) => JSON.stringify(stationPin(l.id, s))));
    expect(pins).not.toContain("null");
    expect(new Set(pins).size).toBe(pins.length);
  });

  it("links to walking directions to the station", () => {
    const url = new URL(directionsUrl(order()) ?? "");
    expect(url.origin + url.pathname).toBe("https://www.google.com/maps/dir/");
    expect(url.searchParams.get("travelmode")).toBe("walking");
    const pin = stationPin("line-3", "Robot cell B");
    expect(url.searchParams.get("destination")).toBe(`${pin?.lat},${pin?.lng}`);
    expect(directionsUrl(order({ location: { lineId: "line-9", station: "?" } }))).toBeNull();
  });
});

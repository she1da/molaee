import { carrierRole, EXPERTS, getExpert, LINES, technicianName } from "@/lib/catalog/data";
import type { Order } from "@/lib/domain/schemas";

/**
 * Demo phone numbers, from the UK's range reserved for fiction (07700 900000–900999), so a
 * tap never rings a real person. Replace with the plant's directory.
 */
const PHONES: Record<string, string> = {
  // Mechanics, by id
  "tech-alex": "+447700900101",
  "tech-sam": "+447700900102",
  "tech-ines": "+447700900103",
  // Runners, by name
  "Jonas Weber": "+447700900201",
  "Mira Hoffmann": "+447700900202",
  "Felix Braun": "+447700900203",
  // Field experts, by id
  "exp-lena": "+447700900301",
  "exp-tomasz": "+447700900302",
  "exp-aylin": "+447700900303",
};

export interface Contact {
  name: string;
  /** E.164, for `tel:` links. */
  phone: string;
}

function contact(key: string, name: string): Contact | null {
  const phone = PHONES[key];
  return phone ? { name, phone } : null;
}

/** The mechanic who asked for the part: who the runner or expert meets at the machine. */
export function mechanicContact(order: Order): Contact | null {
  return contact(order.requestedBy, technicianName(order.requestedBy));
}

/** Whoever is bringing the part, once someone has taken it on. */
export function bringerContact(order: Order): (Contact & { role: string }) | null {
  if (order.delivery === "expert" && order.expertId) {
    const expert = getExpert(order.expertId);
    const found = expert && contact(expert.id, expert.name);
    return found ? { ...found, role: "Field expert" } : null;
  }
  if (order.delivery === "runner" && order.runner) {
    // A field expert may carry a runner delivery; their number is filed under their id.
    const name = order.runner;
    const expert = EXPERTS.find((e) => e.name === name);
    const found = contact(expert?.id ?? name, name);
    return found ? { ...found, role: carrierRole(name) } : null;
  }
  return null;
}

/** Shows a phone number the way people read it: +44 7700 900103. */
export function formatPhone(phone: string): string {
  const m = /^\+44(\d{4})(\d{6})$/.exec(phone);
  return m ? `+44 ${m[1]} ${m[2]}` : phone;
}

/**
 * Where each station is, for phone navigation. Demo coordinates: the lines run east–west,
 * about 28 m apart, with stations about 14 m apart along each line. Replace with the plant's
 * surveyed positions.
 */
const ORIGIN = { lat: 50.9795, lng: 11.0283 };
const LINE_SPACING = 0.00025;
const STATION_SPACING = 0.0002;

export function stationPin(lineId: string, station: string): { lat: number; lng: number } | null {
  const lineIndex = LINES.findIndex((l) => l.id === lineId);
  const stationIndex = LINES[lineIndex]?.stations.indexOf(station) ?? -1;
  if (lineIndex < 0 || stationIndex < 0) return null;
  const round = (n: number) => Math.round(n * 1e6) / 1e6;
  return {
    lat: round(ORIGIN.lat - lineIndex * LINE_SPACING),
    lng: round(ORIGIN.lng + stationIndex * STATION_SPACING),
  };
}

/**
 * Walking directions to the order's station. Google's universal Maps link opens the Maps app
 * on Android and iOS when it's installed, and the website otherwise.
 */
export function directionsUrl(order: Order): string | null {
  const pin = stationPin(order.location.lineId, order.location.station);
  if (!pin) return null;
  const params = new URLSearchParams({
    api: "1",
    destination: `${pin.lat},${pin.lng}`,
    travelmode: "walking",
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

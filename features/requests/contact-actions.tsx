import { Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type Contact, directionsUrl, formatPhone } from "@/lib/catalog/contacts";
import type { Order } from "@/lib/domain/schemas";

/** Rings the person from the phone's dialler. */
export function CallButton({ contact }: { contact: Contact }) {
  const first = contact.name.split(" ")[0];
  return (
    <Button asChild variant="secondary" size="sm">
      <a
        href={`tel:${contact.phone}`}
        aria-label={`Call ${contact.name}, ${formatPhone(contact.phone)}`}
      >
        <Phone aria-hidden />
        Call {first}
      </a>
    </Button>
  );
}

/** Opens walking directions to the order's station in the phone's maps app. */
export function DirectionsButton({ order }: { order: Order }) {
  const url = directionsUrl(order);
  if (!url) return null;
  return (
    <Button asChild variant="secondary" size="sm">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Directions to ${order.location.station} (opens maps)`}
      >
        <Navigation aria-hidden />
        Directions
      </a>
    </Button>
  );
}

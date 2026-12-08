/**
 * Change notifications between browser tabs. Every write to the store calls
 * `notifyChange`; every tab, including the writer, hears it through `subscribeToChanges`
 * and refetches. The data itself always comes from storage, never from the message.
 */

const CHANNEL_NAME = "partrunner:changes";

type Listener = () => void;

const listeners = new Set<Listener>();
let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === "undefined") return null;
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = () => listeners.forEach((listener) => listener());
  }
  return channel;
}

export function notifyChange(): void {
  listeners.forEach((listener) => listener());
  getChannel()?.postMessage("changed");
}

export function subscribeToChanges(listener: Listener): () => void {
  getChannel();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

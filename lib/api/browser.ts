import { createApi, type Api } from "./api";
import { notifyChange } from "./sync";

let api: Api | null = null;

/** The app-wide API instance, backed by this browser's localStorage. Client-only. */
export function getApi(): Api {
  if (typeof window === "undefined") {
    throw new Error("getApi() is browser-only; call it from effects, handlers or query functions");
  }
  api ??= createApi({
    storage: window.localStorage,
    // Feels like a real network without slowing the demo down.
    latency: () => 150 + Math.random() * 250,
    onChange: notifyChange,
  });
  return api;
}

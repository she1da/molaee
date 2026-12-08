import { describe, expect, it, vi } from "vitest";
import { notifyChange, subscribeToChanges } from "./sync";

describe("change notifications", () => {
  it("tells local subscribers about a change, and stops after unsubscribing", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToChanges(listener);
    notifyChange();
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
    notifyChange();
    expect(listener).toHaveBeenCalledOnce();
  });

  it("hears changes broadcast from another tab", async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToChanges(listener);
    const otherTab = new BroadcastChannel("partrunner:changes");
    otherTab.postMessage("changed");
    await vi.waitFor(() => expect(listener).toHaveBeenCalled());
    otherTab.close();
    unsubscribe();
  });
});

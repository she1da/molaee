import { describe, expect, it } from "vitest";
import { getApi } from "./browser";

describe("getApi", () => {
  it("returns one shared instance backed by localStorage", async () => {
    expect(getApi()).toBe(getApi());
    await getApi().reset();
    expect(window.localStorage.getItem("partrunner:db:v1")).not.toBeNull();
  });
});

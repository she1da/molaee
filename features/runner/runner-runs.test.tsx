import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createApi } from "@/lib/api/api";
import { fastBrowserApi, renderWithQuery, stored } from "@/tests/render";
import { deliveredBy, onTheWay, readyToCollect, RunnerRuns } from "./runner-runs";

vi.mock("@/lib/api/browser", () => fastBrowserApi());

describe("runner lists", () => {
  it("splits seeded runner deliveries into ready, carried and delivered", async () => {
    const orders = await createApi({ storage: window.localStorage }).listOrders();
    expect(readyToCollect(orders).map((o) => o.partId)).toEqual(["contactor-32a"]);
    expect(onTheWay("Mira Hoffmann", orders).map((o) => o.partId)).toEqual(["seal-kit-63"]);
    expect(onTheWay("Jonas Weber", orders)).toEqual([]);
    expect(deliveredBy("Jonas Weber", orders).map((o) => o.partId)).toEqual(["solenoid-valve-52"]);
  });
});

describe("RunnerRuns", () => {
  it("lets a runner collect a part and hand it over", async () => {
    const { user } = renderWithQuery(<RunnerRuns />);
    expect(await screen.findByText("Hands free")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Collect it: Contactor/ }));
    const carrying = await screen.findByRole("region", { name: /On my way/ });
    expect(await within(carrying).findByText(/Contactor/)).toBeInTheDocument();

    await user.click(within(carrying).getByRole("button", { name: /Mark delivered/ }));
    expect(await screen.findByText("Hands free")).toBeInTheDocument();
    await waitFor(() => {
      const order = stored()?.orders.find((o) => o.partId === "contactor-32a");
      expect(order?.status).toBe("delivered");
      expect(order?.runner).toBe("Jonas Weber");
    });
  });

  it("switches the working runner and remembers the choice", async () => {
    const { user } = renderWithQuery(<RunnerRuns />);
    await screen.findByText("Hands free");
    await user.selectOptions(screen.getByLabelText("Working as"), "Mira Hoffmann");

    const carrying = screen.getByRole("region", { name: /On my way/ });
    expect(
      await within(carrying).findByRole("heading", { name: /Cylinder seal kit Ø63/ }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("partrunner:pref:runner")).toBe("Mira Hoffmann");
  });
});

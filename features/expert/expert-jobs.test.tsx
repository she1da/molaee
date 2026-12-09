import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createApi } from "@/lib/api/api";
import { EXPERTS } from "@/lib/catalog/data";
import { fastBrowserApi, renderWithQuery, stored } from "@/tests/render";
import { ExpertJobs, ExpertPicker, openJobsFor } from "./expert-jobs";

/** The "Needs you now" section has nothing in it. */
const needsYouIsEmpty = async () =>
  within(await screen.findByRole("region", { name: /Needs you now/ })).findByText(
    "Nothing here yet.",
  );

vi.mock("@/lib/api/browser", () => fastBrowserApi());

describe("openJobsFor", () => {
  it("lists approved, unassigned expert jobs in the expert's skill areas only", async () => {
    const orders = await createApi({ storage: window.localStorage }).listOrders();
    const [lena, tomasz] = EXPERTS;
    expect(openJobsFor(lena!, orders).map((o) => o.partName)).toEqual(["Servo drive 400 W"]);
    expect(openJobsFor(tomasz!, orders)).toEqual([]);
  });
});

describe("ExpertJobs", () => {
  it("lets an expert accept a job and work it to completion", async () => {
    const { user } = renderWithQuery(<ExpertJobs />);
    expect(await needsYouIsEmpty()).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Accept job .*Servo drive 400 W/ }));
    const active = await screen.findByRole("region", { name: /Needs you now/ });
    expect(within(active).getByRole("heading", { name: "Servo drive 400 W" })).toBeInTheDocument();

    for (const step of ["I've collected the part", "I'm at the machine", "Mark job complete"]) {
      await user.click(await within(active).findByRole("button", { name: step }));
    }
    expect(await needsYouIsEmpty()).toBeInTheDocument();
    await waitFor(() =>
      expect(stored()?.orders.find((o) => o.partId === "servo-drive-400w")?.status).toBe(
        "delivered",
      ),
    );
    expect(screen.getByRole("heading", { name: "Done recently" })).toBeInTheDocument();
  });

  it("lets an expert carry a part that needs no installing, like a runner", async () => {
    const { user } = renderWithQuery(<ExpertJobs />);
    expect(await needsYouIsEmpty()).toBeInTheDocument();

    const deliveries = screen.getByRole("region", { name: /Deliveries you can take/ });
    await user.click(within(deliveries).getByRole("button", { name: /Collect it: Contactor/ }));

    const active = await screen.findByRole("region", { name: /Needs you now/ });
    expect(await within(active).findByText("Next: Field expert drops it off")).toBeInTheDocument();
    expect(within(active).getByRole("link", { name: /^Directions to / })).toBeInTheDocument();
    await user.click(within(active).getByRole("button", { name: /Mark delivered/ }));

    expect(await needsYouIsEmpty()).toBeInTheDocument();
    await waitFor(() => {
      const order = stored()?.orders.find((o) => o.partId === "contactor-32a");
      expect(order?.status).toBe("delivered");
      expect(order?.runner).toBe("Lena Vogt");
    });
    expect(await screen.findByText(/^Delivered /)).toBeInTheDocument();
  });

  it("switches the working expert and remembers the choice", async () => {
    const { user } = renderWithQuery(
      <>
        <ExpertPicker />
        <ExpertJobs />
      </>,
    );
    await needsYouIsEmpty();
    await user.selectOptions(screen.getByLabelText("Working as"), "exp-tomasz");

    const active = screen.getByRole("region", { name: /Needs you now/ });
    expect(await within(active).findByText("Safety light curtain, 600 mm")).toBeInTheDocument();
    expect(window.localStorage.getItem("partrunner:pref:expert")).toBe("exp-tomasz");
  });
});

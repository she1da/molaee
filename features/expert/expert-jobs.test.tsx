import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createApi } from "@/lib/api/api";
import { EXPERTS } from "@/lib/catalog/data";
import { fastBrowserApi, renderWithQuery, stored } from "@/tests/render";
import { ExpertJobs, openJobsFor } from "./expert-jobs";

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
    expect(await screen.findByText("No active job")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Accept job .*Servo drive 400 W/ }));
    const active = await screen.findByRole("region", { name: /My active jobs/ });
    expect(within(active).getByRole("heading", { name: "Servo drive 400 W" })).toBeInTheDocument();

    for (const step of ["I've collected the part", "I'm at the machine", "Mark job complete"]) {
      await user.click(await within(active).findByRole("button", { name: step }));
    }
    expect(await screen.findByText("No active job")).toBeInTheDocument();
    await waitFor(() =>
      expect(stored()?.orders.find((o) => o.partId === "servo-drive-400w")?.status).toBe(
        "delivered",
      ),
    );
    expect(screen.getByRole("heading", { name: "Recently completed" })).toBeInTheDocument();
  });

  it("switches the working expert and remembers the choice", async () => {
    const { user } = renderWithQuery(<ExpertJobs />);
    await screen.findByText("No active job");
    await user.selectOptions(screen.getByLabelText("Working as"), "exp-tomasz");

    const active = screen.getByRole("region", { name: /My active jobs/ });
    expect(await within(active).findByText("Safety light curtain, 600 mm")).toBeInTheDocument();
    expect(window.localStorage.getItem("partrunner:pref:expert")).toBe("exp-tomasz");
  });
});

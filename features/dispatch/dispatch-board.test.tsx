import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { fastBrowserApi, renderWithQuery, stored } from "@/tests/render";
import { DispatchBoard } from "./dispatch-board";

vi.mock("@/lib/api/browser", () => fastBrowserApi());

// jsdom applies no CSS, so the phone card list renders too: scope queries to the table.
const table = () => within(screen.getByRole("table"));
const bodyRows = () => table().getAllByRole("row").slice(1);

async function renderBoard() {
  const result = renderWithQuery(<DispatchBoard />);
  await screen.findByRole("table");
  return result;
}

describe("DispatchBoard", () => {
  it("puts stopped machines waiting for approval at the top, longest wait first", async () => {
    await renderBoard();
    const [first, second, third] = bodyRows();
    expect(first).toHaveTextContent("Gear pump 16 cc/rev");
    expect(first).toHaveTextContent("Machine down");
    expect(second).toHaveTextContent("Inductive proximity sensor M12");
    expect(third).not.toHaveTextContent("Requested");
    expect(screen.getByText(/10 of 10 requests · sorted by priority/)).toBeInTheDocument();
  });

  it("filters by status from the KPI strip and clears again", async () => {
    const { user } = await renderBoard();
    const strip = screen.getByRole("group", { name: "Filter by status" });
    await user.click(within(strip).getByRole("button", { name: /Delivered/ }));

    expect(within(strip).getByRole("button", { name: /Delivered/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(bodyRows()).toHaveLength(2);
    expect(screen.getByLabelText("Status")).toHaveValue("delivered");

    await user.click(screen.getAllByRole("button", { name: "Clear filters" })[0]!);
    expect(bodyRows()).toHaveLength(10);
  });

  it("combines search and delivery filters, and shows an empty state", async () => {
    const { user } = await renderBoard();
    await user.selectOptions(screen.getByLabelText("Delivery"), "Runner + field expert");
    expect(bodyRows().every((row) => row.textContent?.includes("Expert"))).toBe(true);

    await user.type(screen.getByRole("searchbox", { name: "Search requests" }), "Molder");
    expect(bodyRows()).toHaveLength(1);

    await user.type(screen.getByRole("searchbox", { name: "Search requests" }), "zzz");
    expect(screen.getByText("No requests match these filters")).toBeInTheDocument();
  });

  it("sorts by a column and goes back to priority order", async () => {
    const { user } = await renderBoard();
    await user.click(table().getByRole("button", { name: /^Part/ }));
    expect(screen.getByRole("columnheader", { name: /Part/ })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    expect(bodyRows()[0]).toHaveTextContent("Ball screw");

    await user.click(screen.getByRole("button", { name: "Sort by priority" }));
    expect(bodyRows()[0]).toHaveTextContent("Gear pump 16 cc/rev");
  });

  it("approves a request from the detail panel and saves it", async () => {
    const { user } = await renderBoard();
    await user.click(table().getByRole("button", { name: "Inductive proximity sensor M12" }));
    const panel = await screen.findByRole("dialog");
    await user.click(within(panel).getByRole("button", { name: "Approve request" }));

    expect(await within(panel).findByRole("button", { name: "Start picking" })).toBeInTheDocument();
    await waitFor(() => expect(within(panel).getByRole("status")).toHaveTextContent("Saved"));
    const saved = stored()?.orders.find(
      (o) => o.partId === "prox-sensor-m12" && o.requestedBy === "tech-alex",
    );
    expect(saved?.status).toBe("approved");
  });

  it("only offers qualified experts", async () => {
    const { user } = await renderBoard();
    await user.click(table().getByRole("button", { name: "Servo drive 400 W" }));
    const panel = await screen.findByRole("dialog");
    const options = within(within(panel).getByLabelText("Qualified expert")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["Lena Vogt", "Aylin Demir"]);
  });

  it("needs a reason before cancelling", async () => {
    const { user } = await renderBoard();
    await user.click(table().getByRole("button", { name: "Timing belt HTD 8M, 1200 mm" }));
    const panel = await screen.findByRole("dialog");
    await user.click(within(panel).getByRole("button", { name: "Cancel request" }));

    const confirm = await screen.findByRole("alertdialog");
    const confirmButton = within(confirm).getByRole("button", { name: "Cancel request" });
    expect(confirmButton).toBeDisabled();
    await user.type(within(confirm).getByLabelText("Reason"), "Duplicate of PR-1008");
    await user.click(confirmButton);

    await waitFor(() =>
      expect(stored()?.orders.find((o) => o.partId === "timing-belt-htd8m")?.status).toBe(
        "cancelled",
      ),
    );
  });
});

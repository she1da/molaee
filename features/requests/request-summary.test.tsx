import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Order } from "@/lib/domain/schemas";
import { RequestSummary } from "./request-summary";

const base: Order = {
  id: "PR-2001",
  partId: "contactor-32a",
  partName: "Contactor 32 A, 24 V DC coil",
  quantity: 2,
  location: { lineId: "line-2", station: "CNC 3" },
  urgency: "machine_down",
  delivery: "runner",
  requestedBy: "tech-alex",
  status: "picking",
  createdAt: "2026-12-09T08:00:00.000Z",
  events: [],
};

describe("RequestSummary", () => {
  it("shows the ID, part, who brings it, the step and whose move it is", () => {
    render(<RequestSummary order={base} now={new Date("2026-12-09T08:12:00.000Z")} />);
    expect(screen.getByText("PR-2001")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Contactor 32 A, 24 V DC coil × 2" })).toBeVisible();
    expect(screen.getByText("Machine down")).toBeInTheDocument();
    expect(screen.getByText(/Brought by Runner/)).toBeInTheDocument();
    expect(screen.getByText("Picking")).toBeInTheDocument();
    expect(screen.getByText("Next: Runner collects it")).toBeInTheDocument();
    expect(screen.getByText(/CNC 3 · waiting 12 min · Brought by Runner/)).toBeInTheDocument();
  });

  it("has no next step once delivered or cancelled", () => {
    const { rerender } = render(<RequestSummary order={{ ...base, status: "delivered" }} />);
    expect(screen.queryByText(/^Next:/)).not.toBeInTheDocument();
    rerender(<RequestSummary order={{ ...base, status: "cancelled" }} />);
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.queryByText(/^Next:/)).not.toBeInTheDocument();
  });

  it("renders this screen's action", () => {
    render(<RequestSummary order={base} action={<button type="button">Collect it</button>} />);
    expect(screen.getByRole("button", { name: "Collect it" })).toBeInTheDocument();
  });
});

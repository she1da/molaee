import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PARTS } from "@/lib/catalog/data";
import { PartCatalog } from "./part-catalog";

describe("PartCatalog", () => {
  it("narrows by category and search, then recovers from an empty result", async () => {
    const user = userEvent.setup();
    render(<PartCatalog parts={PARTS} />);
    expect(screen.getByText("21 parts")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Pneumatics" }));
    expect(screen.getByText("3 of 21 parts")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Search parts" }), "servo");
    expect(screen.getByText("No parts match")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("21 parts")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "All" })).toHaveAttribute("aria-checked", "true");
  });

  it("links each part to its page and flags expert installs and stock", () => {
    render(<PartCatalog parts={PARTS} />);
    const link = screen.getByRole("link", { name: /Gear pump 16 cc\/rev/ });
    expect(link).toHaveAttribute("href", "/parts/hydraulic-pump-16cc");
    expect(link).toHaveTextContent("Needs field expert");
    expect(link).toHaveTextContent("Low stock · 1");
    expect(screen.getByRole("link", { name: /FRL unit/ })).toHaveTextContent("Out of stock");
  });
});

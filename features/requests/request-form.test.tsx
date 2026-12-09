import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getPart } from "@/lib/catalog/data";
import type { Part } from "@/lib/domain/schemas";
import { routerMock } from "@/tests/navigation-mock";
import { fastBrowserApi, renderWithQuery, stored } from "@/tests/render";
import { RequestForm } from "./request-form";

vi.mock("@/lib/api/browser", () => fastBrowserApi());

function part(id: string): Part {
  const found = getPart(id);
  if (!found) throw new Error(id);
  return found;
}

describe("RequestForm", () => {
  it("won't continue until a line and station are chosen", async () => {
    const { user } = renderWithQuery(<RequestForm part={part("seal-kit-63")} />);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("Choose a line", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByLabelText("Line")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("heading", { name: "Where is it needed?" })).toBeInTheDocument();
  });

  it("only offers stations on the chosen line, and resets the station when the line changes", async () => {
    const { user } = renderWithQuery(<RequestForm part={part("seal-kit-63")} />);
    expect(screen.getByLabelText("Station")).toBeDisabled();
    await user.selectOptions(screen.getByLabelText("Line"), "line-2");
    await user.selectOptions(screen.getByLabelText("Station"), "CNC 3");
    await user.selectOptions(screen.getByLabelText("Line"), "line-1");
    expect(screen.getByLabelText("Station")).toHaveValue("");
    expect(screen.queryByRole("option", { name: "CNC 3" })).not.toBeInTheDocument();
  });

  it("rejects more than the stock on hand", async () => {
    const { user } = renderWithQuery(<RequestForm part={part("hydraulic-pump-16cc")} />);
    await user.selectOptions(screen.getByLabelText("Line"), "line-4");
    await user.selectOptions(screen.getByLabelText("Station"), "Molder");
    const quantity = screen.getByLabelText("Quantity");
    await user.clear(quantity);
    await user.type(quantity, "2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("Only 1 in stock")).toBeInTheDocument();
  });

  it("treats Enter in a field as Continue, never as Send", async () => {
    const { user } = renderWithQuery(<RequestForm part={part("seal-kit-63")} />);
    await user.selectOptions(screen.getByLabelText("Line"), "line-1");
    await user.selectOptions(screen.getByLabelText("Station"), "Press 2");
    await user.type(screen.getByLabelText("Quantity"), "{Enter}");
    expect(await screen.findByRole("heading", { name: "How urgent is it?" })).toHaveFocus();
    expect(stored()?.orders.length ?? 0).toBe(0);
  });

  it("only offers a field expert for parts that need one", async () => {
    const { user } = renderWithQuery(<RequestForm part={part("servo-drive-400w")} />);
    await user.selectOptions(screen.getByLabelText("Line"), "line-1");
    await user.selectOptions(screen.getByLabelText("Station"), "Feeder");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Continue" }));

    expect(await screen.findByText("A field expert brings and installs it")).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Send request" }));
    await waitFor(() =>
      expect(
        stored()?.orders.find((o) => o.partId === "servo-drive-400w" && o.status === "requested")
          ?.delivery,
      ).toBe("expert"),
    );
  });

  it("still lets the mechanic choose for parts anyone can bring", async () => {
    const { user } = renderWithQuery(<RequestForm part={part("seal-kit-63")} />);
    await user.selectOptions(screen.getByLabelText("Line"), "line-1");
    await user.selectOptions(screen.getByLabelText("Station"), "Press 2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("radio", { name: "A runner drops it off" })).toBeChecked();
    expect(
      screen.getByRole("radio", { name: "A field expert brings and installs it" }),
    ).toBeEnabled();
  });

  it("sends the request after review and opens it", async () => {
    const { user } = renderWithQuery(<RequestForm part={part("seal-kit-63")} />);
    await user.selectOptions(screen.getByLabelText("Line"), "line-1");
    await user.selectOptions(screen.getByLabelText("Station"), "Press 2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("radio", { name: /Planned/ }));
    await user.type(screen.getByLabelText(/Note for the parts desk/), "Leaking at the rod seal");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("heading", { name: "Check and send" })).toBeInTheDocument();
    expect(screen.getByText("Line 1 · Stamping, Press 2")).toBeInTheDocument();
    expect(screen.getByText("Leaking at the rod seal")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Back/ }));
    expect(await screen.findByRole("heading", { name: "How should it arrive?" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(await screen.findByRole("button", { name: "Send request" }));

    // From Send until the request page opens: a skeleton, never the form again.
    expect(await screen.findByRole("status")).toHaveTextContent("Sending your request");
    expect(screen.queryByRole("button", { name: /Send request|Continue/ })).not.toBeInTheDocument();
    await waitFor(() => expect(routerMock.push).toHaveBeenCalledOnce());
    expect(screen.getByRole("status")).toHaveTextContent("Sending your request");
    expect(screen.queryByLabelText("Line")).not.toBeInTheDocument();
    const created = stored()?.orders.find(
      (o) => o.partId === "seal-kit-63" && o.status === "requested",
    );
    expect(created).toBeDefined();
    expect(routerMock.push).toHaveBeenCalledWith(`/requests/${created?.id}?sent=1`);
  });

  it("explains instead of showing a form when the part is out of stock", () => {
    renderWithQuery(<RequestForm part={part("proportional-valve-43")} />);
    expect(
      screen.getByRole("heading", { name: "Out of stock at the parts desk" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Continue" })).not.toBeInTheDocument();
  });
});

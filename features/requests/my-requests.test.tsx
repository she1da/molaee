import { act, screen } from "@testing-library/react";
import { Suspense } from "react";
import { describe, expect, it, vi } from "vitest";
import { navigationState } from "@/tests/navigation-mock";
import { fastBrowserApi, renderWithQuery } from "@/tests/render";
import { MyRequests } from "./my-requests";
import { RequestDetail } from "./request-detail";

vi.mock("@/lib/api/browser", () => fastBrowserApi());

describe("MyRequests", () => {
  it("shows only the signed-in technician's requests, split by progress", async () => {
    renderWithQuery(<MyRequests />);
    expect(await screen.findByRole("heading", { name: /In progress/ })).toHaveTextContent("(3)");
    expect(screen.getByRole("heading", { name: /Finished/ })).toHaveTextContent("(1)");
    expect(screen.getByRole("link", { name: /Inductive proximity sensor M12/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/requests\/PR-\d+$/),
    );
    // Sam's gear pump request belongs to someone else.
    expect(screen.queryByText("Gear pump 16 cc/rev")).not.toBeInTheDocument();
  });
});

describe("RequestDetail", () => {
  // `use(params)` resolves inside act() so React can retry the suspended render.
  const renderDetail = (id: string) =>
    act(async () => {
      renderWithQuery(
        <Suspense fallback="loading">
          <RequestDetail params={Promise.resolve({ requestId: id })} />
        </Suspense>,
      );
    });

  it("confirms a just-sent request and shows its timeline", async () => {
    navigationState.searchParams = new URLSearchParams("sent=1");
    await renderDetail("PR-1010");
    expect(await screen.findByText("Request sent")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Inductive proximity sensor M12" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Progress" })).toBeInTheDocument();
    navigationState.searchParams = new URLSearchParams();
  });

  it("explains a missing request instead of failing", async () => {
    await renderDetail("PR-1");
    expect(await screen.findByText("Request PR-1 not found")).toBeInTheDocument();
  });
});

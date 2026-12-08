import { expect, type Page } from "@playwright/test";

/** Walks the technician's request form for a part and returns the new request id. */
export async function requestPart(
  page: Page,
  {
    partId,
    line,
    station,
    urgency = "Machine down",
  }: { partId: string; line: string; station: string; urgency?: "Machine down" | "Planned" },
): Promise<string> {
  await page.goto(`/parts/${partId}`);
  await page.getByLabel("Line").selectOption({ label: line });
  await page.getByLabel("Station").selectOption({ label: station });
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "How urgent is it?" })).toBeFocused();
  await page.getByRole("radio", { name: new RegExp(urgency) }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "How should it arrive?" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Check and send" })).toBeVisible();
  await page.getByRole("button", { name: "Send request" }).click();

  await expect(page.getByText("Request sent")).toBeVisible();
  const match = /\/requests\/(PR-\d+)/.exec(page.url());
  if (!match?.[1]) throw new Error(`Unexpected URL after sending: ${page.url()}`);
  return match[1];
}

/** Opens a request's detail panel on the dispatch board. */
export async function openOnBoard(page: Page, id: string, partName: RegExp) {
  await page.goto("/dispatch");
  await page.getByRole("searchbox", { name: "Search requests" }).fill(id);
  await page.getByRole("button", { name: partName }).first().click();
  await expect(page.getByRole("dialog", { name: new RegExp(id) })).toBeVisible();
}

/**
 * Waits until the store holds the expected status. Actions update the screen optimistically,
 * so a test that navigates right away could otherwise abandon the save mid-flight.
 */
export async function waitForStored(page: Page, id: string, status: string) {
  await expect
    .poll(() =>
      page.evaluate((orderId) => {
        const raw = localStorage.getItem("partrunner:db:v1");
        const db = raw ? (JSON.parse(raw) as { orders: { id: string; status: string }[] }) : null;
        return db?.orders.find((o) => o.id === orderId)?.status;
      }, id),
    )
    .toBe(status);
}

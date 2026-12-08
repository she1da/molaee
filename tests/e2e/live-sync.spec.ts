import { expect, test } from "@playwright/test";
import { requestPart } from "./helpers";

test("a new request appears on an open dispatch board in another tab within a second", async ({
  context,
}) => {
  const board = await context.newPage();
  await board.goto("/dispatch");
  await expect(board.getByRole("table")).toBeVisible();

  const technician = await context.newPage();
  const id = await requestPart(technician, {
    partId: "solenoid-valve-52",
    line: "Line 3 · Assembly",
    station: "Robot cell A",
  });

  await expect(board.getByRole("cell", { name: id })).toBeVisible({ timeout: 1_000 });
});

test("simulated activity changes the data without anyone clicking", async ({ page }) => {
  await page.goto("/dispatch");
  await expect(page.getByRole("table")).toBeVisible();
  const stored = () => page.evaluate(() => localStorage.getItem("partrunner:db:v1"));
  const before = await stored();
  await page.getByRole("switch", { name: "Simulate activity" }).click();
  // Each tick either adds a request or moves one forward.
  await expect.poll(stored, { timeout: 10_000 }).not.toBe(before);
  await page.getByRole("switch", { name: "Simulate activity" }).click();
});

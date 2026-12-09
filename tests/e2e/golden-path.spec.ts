import { expect, test } from "@playwright/test";
import { openOnBoard, requestPart, waitForStored } from "./helpers";

test("a stopped machine gets its part installed by an expert @mobile", async ({ page }) => {
  // Mechanic: request a part that needs an expert.
  const id = await requestPart(page, {
    partId: "hydraulic-pump-16cc",
    line: "Line 4 · Packaging",
    station: "Molder",
  });
  await expect(page.getByText("Requested").first()).toBeVisible();

  // Mechanic: the request is listed under its ID, and says whose move it is.
  await page.goto("/requests");
  const mine = page.getByRole("link", { name: new RegExp(id) });
  await expect(mine).toContainText("Next: Parts desk approves it");

  // Parts desk: approve and assign a qualified expert.
  await openOnBoard(page, id, /Gear pump 16 cc\/rev/);
  const panel = page.getByRole("dialog", { name: new RegExp(id) });
  await panel.getByRole("button", { name: "Approve request" }).click();
  await expect(panel.getByLabel("Qualified expert")).toHaveValue("exp-lena");
  await panel.getByRole("button", { name: "Assign" }).click();
  await expect(panel.getByText("The expert reports each step")).toBeVisible();
  await waitForStored(page, id, "picking");
  await page.keyboard.press("Escape");

  // Field expert: work the job to completion.
  await page.goto("/expert");
  await expect(page.getByLabel("Working as")).toHaveValue("exp-lena");
  const needsYou = page.getByRole("region", { name: /Needs you now/ });
  await expect(needsYou.getByText(id)).toBeVisible();
  await expect(needsYou).toContainText("Next: Field expert collects the part");
  for (const step of ["I've collected the part", "I'm at the machine", "Mark job complete"]) {
    await page.getByRole("button", { name: step }).click();
  }
  await expect(needsYou.getByText("Nothing here yet.")).toBeVisible();
  await waitForStored(page, id, "delivered");

  // Mechanic: the request shows as delivered with a full history.
  await page.goto(`/requests/${id}`);
  await expect(page.getByText("Delivered").first()).toBeVisible();
  await expect(page.getByText("Installed and handed over")).toBeVisible();
  await expect(page.getByText("Lena Vogt")).toBeVisible();
});

test("a runner delivers a planned part", async ({ page }) => {
  const id = await requestPart(page, {
    partId: "prox-sensor-m12",
    line: "Line 2 · Machining",
    station: "CNC 2",
    urgency: "Planned",
  });

  await openOnBoard(page, id, /Inductive proximity sensor M12/);
  const panel = page.getByRole("dialog", { name: new RegExp(id) });
  await panel.getByRole("button", { name: "Approve request" }).click();
  await panel.getByRole("button", { name: "Start picking" }).click();
  await panel.getByLabel("Runner").selectOption("Felix Braun");
  await panel.getByRole("button", { name: "Dispatch" }).click();
  await panel.getByRole("button", { name: "Mark delivered" }).click();
  await expect(panel.getByText("Next step")).toBeHidden();
  await waitForStored(page, id, "delivered");

  await page.goto(`/requests/${id}`);
  await expect(page.getByText("Runner: Felix Braun")).toBeVisible();
});

test("a parts runner collects a part on their own screen and hands it over @mobile", async ({
  page,
}) => {
  const id = await requestPart(page, {
    partId: "prox-sensor-m12",
    line: "Line 3 · Assembly",
    station: "Robot cell A",
    urgency: "Machine down",
  });

  // Parts desk: approve and start picking; the runner takes it from there.
  await openOnBoard(page, id, /Inductive proximity sensor M12/);
  const panel = page.getByRole("dialog", { name: new RegExp(id) });
  await panel.getByRole("button", { name: "Approve request" }).click();
  await panel.getByRole("button", { name: "Start picking" }).click();
  await waitForStored(page, id, "picking");

  // Runner.
  await page.goto("/runner");
  await page.getByLabel("Working as").selectOption("Mira Hoffmann");
  await page.getByRole("button", { name: new RegExp(`Collect it: .*${id}`) }).click();
  await page.getByRole("button", { name: new RegExp(`Mark delivered: .*${id}`) }).click();
  await waitForStored(page, id, "delivered");

  // Mechanic.
  await page.goto(`/requests/${id}`);
  await expect(page.getByText("Runner: Mira Hoffmann")).toBeVisible();
});

test("the parts desk can cancel with a reason, and the mechanic sees it", async ({ page }) => {
  const id = await requestPart(page, {
    partId: "contactor-32a",
    line: "Line 1 · Stamping",
    station: "Press 1",
  });

  await openOnBoard(page, id, /Contactor 32 A/);
  await page.getByRole("button", { name: "Cancel request" }).click();
  const confirm = page.getByRole("alertdialog", { name: `Cancel ${id}?` });
  await expect(confirm.getByRole("button", { name: "Cancel request" })).toBeDisabled();
  await confirm.getByLabel("Reason").fill("Spare found in the line cabinet");
  await confirm.getByRole("button", { name: "Cancel request" }).click();
  await waitForStored(page, id, "cancelled");

  await page.goto(`/requests/${id}`);
  await expect(page.getByText("Spare found in the line cabinet")).toBeVisible();
});

test("the form will not continue without a location", async ({ page }) => {
  await page.goto("/parts/seal-kit-63");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Choose a line", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Line")).toHaveAttribute("aria-invalid", "true");
});

test("search finds parts by machine and shows an empty state @mobile", async ({ page }) => {
  await page.goto("/parts");
  const search = page.getByRole("searchbox", { name: "Search parts" });
  await search.fill("VM-5");
  await expect(page.getByRole("link", { name: /Ball screw/ })).toBeVisible();
  await search.fill("flux capacitor");
  await expect(page.getByText("No parts match")).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.getByText("21 parts")).toBeVisible();
});

test("sending shows a skeleton, then the request; asking again starts a fresh form", async ({
  page,
}) => {
  await requestPart(page, { partId: "seal-kit-63", line: "Line 1 · Stamping", station: "Press 2" });

  // Back to the same part without a reload: the kept-alive form must not still be sending.
  await page.getByRole("link", { name: "Request this part again" }).click();
  await expect(page.getByRole("heading", { name: "Where is it needed?" })).toBeVisible();
  await expect(page.getByLabel("Line")).toHaveValue("");
  await expect(page.getByText("Sending your request")).toHaveCount(0);
});

// Captures README screenshots from a running production build.
// Usage: pnpm build && pnpm start --port 3100 & node scripts/screenshots.mjs
import { chromium, devices } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const OUT = "docs/screenshots";

const browser = await chromium.launch();

async function shoot(
  name,
  path,
  { theme = "light", device = devices["Desktop Chrome"], prepare } = {},
) {
  const context = await browser.newContext({
    ...device,
    viewport: device.viewport.width > 1000 ? { width: 1440, height: 900 } : device.viewport,
  });
  await context.addInitScript((t) => localStorage.setItem("partrunner:pref:theme", t), theme);
  const page = await context.newPage();
  await page.goto(BASE + path);
  await page.waitForLoadState("networkidle");
  if (prepare) await prepare(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  await context.close();
}

await shoot("dispatch", "/dispatch", {
  prepare: (page) => page.getByRole("table").waitFor(),
});
await shoot("request-form", "/parts/hydraulic-pump-16cc", {
  prepare: async (page) => {
    await page.getByLabel("Line").selectOption({ index: 4 });
    await page.getByLabel("Station").selectOption({ index: 1 });
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
  },
});
await shoot("expert", "/expert", { theme: "dark" });
await shoot("mobile-dispatch", "/dispatch", { device: devices["Pixel 7"] });

await browser.close();
console.log("Screenshots written to", OUT);

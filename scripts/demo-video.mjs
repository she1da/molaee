// Records the README demo: one request moving through all four roles, plus glove mode.
// Usage: pnpm build && pnpm start --port 3100 & node scripts/demo-video.mjs
// Writes docs/demo.mp4 and docs/demo.gif (needs ffmpeg on PATH).
import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const SIZE = { width: 1280, height: 720 };
const videoDir = mkdtempSync(join(tmpdir(), "partrunner-demo-"));

/** A visible cursor with a click ripple, and a caption bar. Lives outside <body> so React leaves it alone. */
const overlay = () => {
  const add = () => {
    const root = document.documentElement;
    if (document.getElementById("demo-cursor")) return;
    const style = document.createElement("style");
    style.textContent = `
      #demo-cursor{position:fixed;z-index:2147483647;width:22px;height:22px;margin:-3px 0 0 -3px;pointer-events:none;
        background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M3 2l7 19 2.6-8.4L21 10z' fill='%23111' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat;transition:transform .1s}
      #demo-cursor.down{transform:scale(.85)}
      .demo-ripple{position:fixed;z-index:2147483646;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;
        border:3px solid #f2b705;pointer-events:none;animation:demo-ripple .5s ease-out forwards}
      @keyframes demo-ripple{from{transform:scale(.3);opacity:1}to{transform:scale(1.4);opacity:0}}
      #demo-caption{position:fixed;z-index:2147483645;left:50%;bottom:22px;transform:translateX(-50%);max-width:86%;
        padding:12px 20px;border-radius:12px;background:rgba(17,24,23,.92);color:#fff;font:600 19px/1.35 system-ui,sans-serif;
        box-shadow:0 8px 30px rgba(0,0,0,.3);transition:opacity .25s;text-align:center}
      #demo-caption b{color:#f5c430;font-weight:700}
      #demo-caption:empty{opacity:0}`;
    const cursor = Object.assign(document.createElement("div"), { id: "demo-cursor" });
    const caption = Object.assign(document.createElement("div"), { id: "demo-caption" });
    caption.innerHTML = sessionStorage.getItem("demo-caption") ?? "";
    root.append(style, cursor, caption);
    const [x, y] = (sessionStorage.getItem("demo-xy") ?? "640,360").split(",");
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    addEventListener(
      "mousemove",
      (e) => {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
        sessionStorage.setItem("demo-xy", `${e.clientX},${e.clientY}`);
      },
      true,
    );
    addEventListener(
      "mousedown",
      (e) => {
        cursor.classList.add("down");
        const ripple = Object.assign(document.createElement("div"), { className: "demo-ripple" });
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        root.append(ripple);
        setTimeout(() => ripple.remove(), 600);
      },
      true,
    );
    addEventListener("mouseup", () => cursor.classList.remove("down"), true);
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", add);
  else add();
};

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: SIZE,
  deviceScaleFactor: 1,
  recordVideo: { dir: videoDir, size: SIZE },
});
await context.addInitScript(() => {
  if (!sessionStorage.getItem("demo-started")) {
    localStorage.clear();
    localStorage.setItem("partrunner:pref:theme", "light");
    sessionStorage.setItem("demo-started", "1");
  }
});
await context.addInitScript(overlay);
const page = await context.newPage();

const pause = (ms) => page.waitForTimeout(ms);
async function caption(html, hold = 0) {
  await page.evaluate((h) => {
    sessionStorage.setItem("demo-caption", h);
    const el = document.getElementById("demo-caption");
    if (el) el.innerHTML = h;
  }, html);
  if (hold) await pause(hold);
}
/** Glide the cursor to an element, then click it. */
async function click(locator, wait = 600) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error(`Not visible: ${locator}`);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 22 });
  await pause(180);
  await locator.click();
  await pause(wait);
}
async function select(locator, label) {
  await click(locator, 300);
  await locator.selectOption({ label });
  await pause(600);
}
async function role(name) {
  await click(page.getByRole("navigation", { name: "Role" }).getByRole("link", { name }), 1200);
}

// ── 0 · Intro
await page.goto(BASE + "/");
await page.getByRole("heading", { level: 1 }).waitFor();
await caption(
  "<b>Partrunner</b> · gets a spare part to a stopped machine on a car plant line, fast",
  3000,
);
await caption("One request, and the part and the expert drop right in", 5000);

// ── 1 · Mechanic
await caption(
  "<b>Four people, one flow</b> · the mechanic asks, the parts desk approves, a runner or a field expert delivers",
  3200,
);
await caption(
  "<b>Mechanic</b> · Line 4's molder is down. Search by part name, the number on the old part, or the machine.",
);
await role("Mechanic");
const search = page.getByRole("searchbox", { name: "Search parts" });
await click(search, 200);
await search.pressSequentially("gear pump", { delay: 90 });
await pause(1200);
await click(page.getByRole("link", { name: /Gear pump 16 cc\/rev/ }), 1200);
await caption("<b>One question per step</b> · where it's needed, how urgent, how it should arrive");
await select(page.getByLabel("Line", { exact: true }), "Line 4 · Packaging");
await select(page.getByLabel("Station"), "Molder");
await click(page.getByRole("button", { name: "Continue" }), 900);
await click(page.getByRole("radio", { name: /Machine down/ }), 700);
await click(page.getByRole("button", { name: "Continue" }), 900);
await caption("This part needs a specialist, so a <b>field expert</b> is already chosen", 2200);
await click(page.getByRole("button", { name: "Continue" }), 1200);
await caption("Check and send");
await pause(1200);
await click(page.getByRole("button", { name: "Send request" }), 600);
await page.getByText("Request sent").waitFor();
const id = /\/requests\/(PR-\d+)/.exec(page.url())[1];
await caption(`Request <b>${id}</b> is sent. Next: the parts desk approves it`, 2400);

// ── 2 · Parts desk
await caption(
  "<b>Parts desk</b> · a stopped machine nobody has approved yet is highlighted and pinned to the top, longest wait first",
);
await role("Parts desk");
await pause(1600);
await caption("Every screen opens with your job and who gets the request next", 2600);
await click(
  page
    .getByRole("row")
    .filter({ hasText: id })
    .getByRole("button", { name: /Gear pump/ }),
  1300,
);
const panel = page.getByRole("dialog", { name: new RegExp(id) });
await caption("Only the actions this status allows are shown");
await pause(1200);
await click(panel.getByRole("button", { name: "Approve request" }), 1300);
await caption("Only experts qualified for this part can be assigned");
await pause(1400);
await click(panel.getByRole("button", { name: "Assign" }), 1600);
await page.keyboard.press("Escape");
await pause(600);

// ── 3 · Field expert
await caption("<b>Field expert</b> · Lena reports each step from the shop floor");
await role("Field expert");
await pause(600);
for (const step of ["I've collected the part", "I'm at the machine", "Mark job complete"]) {
  await click(page.getByRole("button", { name: step }), 1300);
}
await page
  .getByRole("region", { name: /Needs you now/ })
  .getByText("Nothing here yet.")
  .waitFor();
await pause(800);

// ── 4 · Back to the mechanic
await caption("<b>Mechanic</b> · the timeline shows who did what, and when");
await role("Mechanic");
await click(page.getByRole("link", { name: "My requests" }), 1000);
await click(page.locator(`a[href="/requests/${id}"]`), 800);
await page.getByText("Installed and handed over").waitFor();
await page.mouse.move(900, 420, { steps: 20 });
await pause(1000);
await page.mouse.wheel(0, 320);
await pause(2200);

// ── 5 · Runner
await caption("<b>Runner</b> · collect parts at the desk, drop them off at the line");
await role("Runner");
await pause(500);
await click(page.getByRole("button", { name: /^Collect it/ }).first(), 1500);
await click(page.getByRole("button", { name: /^Mark delivered/ }).first(), 1700);

// ── 6 · Glove mode
await caption(
  "<b>Glove mode</b> · big text and big buttons for gloved hands, or reading from a step away",
);
await pause(1200);
await click(page.getByRole("button", { name: /Glove mode/ }), 2200);
await role("Parts desk");
await pause(2200);

// ── 7 · Live sync
await caption(
  "Every open tab updates within a second · no login, and the data stays in your browser",
  3200,
);
await caption("");
await pause(400);

await context.close();
await browser.close();

const [webm] = readdirSync(videoDir).filter((f) => f.endsWith(".webm"));
const input = join(videoDir, webm);
const ffmpeg = (args) => {
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${args.join(" ")}`);
};
// Skip the blank first frames before the homepage paints.
ffmpeg([
  "-ss",
  "0.6",
  "-i",
  input,
  "-c:v",
  "libx264",
  "-preset",
  "slow",
  "-crf",
  "26",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  "docs/demo.mp4",
]);
ffmpeg([
  "-ss",
  "0.6",
  "-i",
  input,
  "-vf",
  "fps=6,scale=880:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
  "docs/demo.gif",
]);
rmSync(videoDir, { recursive: true, force: true });
console.log("Wrote docs/demo.mp4 and docs/demo.gif");

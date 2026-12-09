// Runs the visual regression tests in Playwright's Linux image, so screenshots match CI
// whatever system you're on. Extra arguments go to Playwright, e.g.:
//   pnpm e2e:visual                       check against the baselines
//   pnpm e2e:visual --update-snapshots    accept the current look as the new baseline
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { version } = require("@playwright/test/package.json");
const { packageManager } = require("../package.json");

const args = process.argv
  .slice(2)
  .map((a) => `'${a.replaceAll("'", "'\\''")}'`)
  .join(" ");
// pnpm is installed from outside the project, which pins a Node version the image may not have;
// pnpm then fetches that version itself.
const script = [
  `(cd / && npm install -g --silent ${packageManager})`,
  "pnpm install --frozen-lockfile --reporter=silent --store-dir /pnpm-store",
  `pnpm exec playwright test tests/e2e/visual.spec.ts ${args}`,
].join(" && ");

const { status } = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "--ipc=host",
    // The host's node_modules and build are for the host OS: keep the container's apart.
    ...["-v", `${process.cwd()}:/work`, "-v", "/work/node_modules", "-v", "/work/.next"],
    ...["-v", "partrunner-pnpm-store:/pnpm-store"],
    ...["-w", "/work", `mcr.microsoft.com/playwright:v${version}-noble`],
    ...["bash", "-c", script],
  ],
  { stdio: "inherit" },
);
process.exit(status ?? 1);

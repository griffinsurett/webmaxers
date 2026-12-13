// scripts/astro7/_shared.mjs
// Helpers shared by the Astro 7 verification scripts. See ASTRO-7-MIGRATION.md.
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

/** Every .html file under `dir`, as paths relative to it (e.g. "./solar/index.html"). */
export function htmlFiles(dir) {
  return execSync(`cd "${dir}" && find . -name '*.html'`).toString().trim().split("\n").filter(Boolean);
}

export const read = (path) => readFileSync(path, "utf8");

/**
 * Import a package as the *site* resolves it (from the current working
 * directory), not as this script's own location would. Lets one copy of these
 * scripts check any site's node_modules.
 */
export async function importFromSite(name) {
  const require = createRequire(`${process.cwd()}/`);
  return import(pathToFileURL(require.resolve(name)).href);
}

/**
 * Playwright, driving the installed Google Chrome. None of the sites depend on
 * Playwright, so point PLAYWRIGHT_CORE at any checkout that has it installed.
 */
export async function launchChrome() {
  const path =
    process.env.PLAYWRIGHT_CORE ??
    "/Users/griffinsurett/coding/2026/griffinswebservices/node_modules/playwright-core/index.mjs";
  const { chromium } = await import(pathToFileURL(path).href);
  return chromium.launch({
    executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
  });
}

/** Requests to anything but the local test servers are third-party. */
export const THIRD_PARTY = /^https?:\/\/(?!(localhost|127\.0\.0\.1)[:/])/;

/** Open `url` with third-party requests blocked and scroll animations frozen. */
export async function openPage(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.route(THIRD_PARTY, (r) => r.abort());
  await page.goto(url, { waitUntil: "load" });
  await page.addStyleTag({
    content:
      "*{animation:none!important;transition:none!important}" +
      "[data-animate]{opacity:1!important;transform:none!important}",
  });
  // Let islands hydrate and lazy images settle. Measuring right at `load`
  // produced false layout diffs during the Koi upgrade.
  await page.waitForTimeout(2500);
  return page;
}

export const pagesArg = (argv, fallback) => (argv.length ? argv : fallback);

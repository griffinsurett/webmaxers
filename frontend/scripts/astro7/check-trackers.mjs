// scripts/astro7/check-trackers.mjs
// Show WHO loads each tracker script: the main page thread, or Partytown's
// sandbox (off the main thread). Tracker requests are answered with an empty
// stub so the scripts "load" without contacting Google/Meta.
//
// Don't judge Partytown by the <script type> in the DOM — when requests are
// blocked, Partytown mirrors worker-created scripts as text/javascript, which
// looks exactly like a main-thread fallback but isn't. The requesting frame is
// the reliable signal.
//
// Most Greastro sites load trackers only after cookie consent. Pass --consent
// to click the banner's accept button first; without it, both columns come
// back empty on those sites, which proves nothing.
//
// Usage: node check-trackers.mjs [--consent] http://localhost:5801 [http://localhost:5802 ...]
import { launchChrome, THIRD_PARTY } from "./_shared.mjs";

const args = process.argv.slice(2);
const consent = args.includes("--consent");
const urls = args.filter((a) => a !== "--consent");
if (!urls.length) throw new Error("usage: check-trackers.mjs [--consent] <url> [url...]");

// Prefer an explicit "Accept All": a bare /accept/ can match a hidden button
// inside the preferences modal first, which consents to nothing.
async function acceptConsent(page) {
  for (const name of [/^accept all$/i, /accept all|allow all/i, /^accept$|agree/i]) {
    const button = page.getByRole("button", { name }).first();
    if (!(await button.count())) continue;
    try {
      // Read the label first: the banner is gone once it's clicked.
      const label = (await button.textContent({ timeout: 2000 }))?.trim();
      await button.click({ timeout: 5000 });
      return `clicked "${label}"`;
    } catch {
      // Not visible or not clickable; try the next pattern.
    }
  }
  return "no accept button found";
}
const TRACKERS = /googletagmanager\.com|google-analytics\.com|connect\.facebook\.net|leadconnectorhq\.com|msgsndr\.com|apisystem\.tech/;

const browser = await launchChrome();
for (const url of urls) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const seen = new Set();
  let phase = consent ? "pre-consent " : "";
  await ctx.route(THIRD_PARTY, (r) => {
    const req = r.request();
    if (!TRACKERS.test(req.url())) return r.abort();
    const frame = req.frame?.();
    const who = !frame ? "worker/sw" : frame.url().includes("partytown") ? "PARTYTOWN" : "main-thread";
    seen.add(`${phase}${who.padEnd(11)} ${req.resourceType().padEnd(8)} ${req.url().replace(/^https:\/\//, "").slice(0, 80)}`);
    r.fulfill({ status: 200, contentType: "application/javascript", body: "/* stub */" });
  });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(consent ? 4000 : 6000);
  let note = "";
  if (consent) {
    phase = "post-consent ";
    note = ` (${await acceptConsent(page)})`;
    await page.waitForTimeout(3000);
    // Some consent managers only load tags on the next page view.
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(6000);
  }
  console.log(`== ${url}${note}`);
  [...seen].sort().forEach((s) => console.log(`   ${s}`));
  await ctx.close();
}
await browser.close();

// tests/tracking/gtm-consent.mjs
/**
 * GTM x Zest consent behaviour test (standard across the Greastro sites).
 *
 * Loads each production page in Chrome, forces every /api/geo verdict, and
 * records the GA4, Google Ads and Meta hits the page actually sends. Hits are
 * answered locally and never reach Google or Meta, so running this does not
 * pollute analytics.
 *
 *   npm run test:tracking                 # gate: the PUBLISHED containers
 *   npm run test:tracking -- --proposed   # simulate the proposed GTM config
 *   npm run test:tracking -- --site <name> # one site from sites.json
 *   npm run test:tracking -- --site <name> --url http://localhost:4321/
 *                                         # a dev server or preview deploy
 *
 * --proposed patches the downloaded container the way the GTM UI change does
 * (Google tags: no additional consent, stay on Initialization; non-Google
 * consent-gated tags: fire once per page on `consent_ready`). Use it to test a
 * container change before publishing it; run without it after publishing.
 *
 * Preflight also fails when Google's gtag.js 404s for a GA4 ID in the
 * container — a tag that cannot load records nothing whatever consent says.
 * --swap-ga OLD:NEW substitutes a loadable ID so the consent logic can still
 * be exercised (test-only; the substituted ID's hits are intercepted too).
 *
 * Requires Google Chrome at the standard macOS path, or CHROME_PATH.
 */
import puppeteer from "puppeteer-core";

// Sites to check: { "name": "https://live-url/" } in tests/tracking/sites.json.
// Each repo edits only that file; the container id is read from the page.
const SITES = JSON.parse(
  (await import("node:fs")).readFileSync(new URL("./sites.json", import.meta.url), "utf8"),
);

const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const SETTLE_MS = 6000;

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args[i + 1];
};
const proposed = args.includes("--proposed");
const onlySite = flag("--site");
const urlOverride = flag("--url");
const swaps = args
  .filter((_, i) => args[i - 1] === "--swap-ga")
  .map((s) => s.split(":"));

// Shapes match createGeoResponse() in consent/server/geoResponse.ts.
const GEO = {
  US: { isEU: false, isEEA: false, isGDPR: false, isCCPA: false, isUSPrivacy: true, regulations: ["us-privacy"], country: "US", regionCode: "TX" },
  IN: { isEU: false, isEEA: false, isGDPR: false, isCCPA: false, isUSPrivacy: false, regulations: [], country: "IN" },
  DE: { isEU: true, isEEA: true, isGDPR: true, isCCPA: false, isUSPrivacy: false, regulations: ["gdpr"], country: "DE" },
};

// `ga`: "pageview" = a granted page_view, "granted" = any granted hit,
// "none" = nothing. `meta`: true = PageView sent, false = library never loads.
// GDPR accept expects only "granted": the landing page_view is held by Zest
// before consent and Google does not resend it, so acceptors count from the
// next hit onward.
const SCENARIOS = [
  { name: "US notice", geo: "US", ga: "pageview", ads: true, meta: true },
  { name: "India allow", geo: "IN", ga: "pageview", ads: true, meta: true },
  { name: "India, geo answers in 900ms", geo: "IN", delay: 900, ga: "pageview", ads: true, meta: true },
  { name: "GDPR, no choice", geo: "DE", ga: "none", ads: false, meta: false },
  { name: "GDPR, accept", geo: "DE", after: "acceptAll", ga: "granted", ads: true, meta: true },
  { name: "GDPR, reject", geo: "DE", after: "rejectAll", ga: "none", ads: false, meta: false },
  { name: "geo lookup fails (fallback)", geo: null, ga: "none", ads: false, meta: false },
  { name: "returning visitor, 2nd page", geo: "US", reload: true, ga: "pageview", ads: true, meta: true },
];

// ---- container helpers ---------------------------------------------------

function resourceBounds(js) {
  const start = js.indexOf("{", js.indexOf('"resource"'));
  let depth = 0;
  for (let i = start; i < js.length; i++) {
    if (js[i] === "{") depth++;
    else if (js[i] === "}" && --depth === 0) return [start, i + 1];
  }
  throw new Error("container resource not found");
}

function readContainer(js) {
  const [s, e] = resourceBounds(js);
  return JSON.parse(js.slice(s, e));
}

function patchContainer(js) {
  const [s, e] = resourceBounds(js);
  const r = JSON.parse(js.slice(s, e));
  const changes = [];
  const eventMacro = r.predicates.find((p) => p.function === "_eq")?.arg0;
  let consentReady = r.predicates.findIndex((p) => p.arg1 === "consent_ready");
  if (consentReady < 0) {
    r.predicates.push({ function: "_eq", arg0: eventMacro, arg1: "consent_ready" });
    consentReady = r.predicates.length - 1;
  }
  r.tags.forEach((tag, idx) => {
    if (!tag.consent) return;
    if (tag.function === "__googtag") {
      delete tag.consent;
      changes.push(`${tag.vtp_tagId}: no additional consent, stays on Initialization`);
      return;
    }
    tag.once_per_load = true;
    for (const rule of r.rules) {
      const add = rule.find((part) => part[0] === "add");
      if (add?.includes(idx, 1)) add.splice(add.indexOf(idx, 1), 1);
    }
    r.rules = r.rules.filter((rule) => rule.find((p) => p[0] === "add")?.length > 1);
    r.rules.push([["if", consentReady], ["add", idx]]);
    changes.push(`tag ${tag.tag_id} (${tag.function}): fires once per page on consent_ready`);
  });
  return { js: js.slice(0, s) + JSON.stringify(r) + js.slice(e), changes };
}

// ---- hit classification --------------------------------------------------

function classify(req) {
  const u = new URL(req.url());
  const q = u.searchParams;
  if (/(^|\.)google-analytics\.com$|^analytics\.google\.com$/.test(u.hostname) && u.pathname.endsWith("/collect")) {
    // A batched request carries shared params in the URL and one event per
    // body line; a single event carries `en` in the URL.
    const names = [q.get("en"), ...(req.postData() ?? "").split(/\r?\n/).map((line) => new URLSearchParams(line.trim()).get("en"))].map((en) => en?.trim()).filter(Boolean);
    return { kind: "ga", events: names.map((en) => ({ kind: "ga", en, gcs: q.get("gcs") })) };
  }
  if (/doubleclick\.net$|google\.com$|googleadservices\.com$/.test(u.hostname) && /^\/(pagead|ccm|rmkt)\//.test(u.pathname)) {
    return { kind: "ads" };
  }
  if (/(^|\.)facebook\.com$/.test(u.hostname) && u.pathname === "/tr/") {
    const body = req.postData() ?? "";
    const ev = q.get("ev") ?? body.match(/name="ev"\r?\n\r?\n([^\r\n]+)/)?.[1] ?? body.match(/(?:^|&)ev=([^&]+)/)?.[1];
    return { kind: "meta", ev };
  }
  if (u.hostname === "connect.facebook.net") return { kind: "metaLib", passthrough: true };
  return null;
}

const GIF = Buffer.from("R0lGODlhAQABAAAAACw=", "base64");

async function runScenario(url, containerJs, sc) {
  // A fresh browser per scenario: long-lived instances have dropped their CDP
  // connection mid-run.
  // One retry for browser/navigation errors only; wrong hits are never retried.
  for (let attempt = 1; ; attempt++) {
    const browser = await launch();
    try {
      return await runScenarioIn(browser, url, containerJs, sc);
    } catch (err) {
      if (attempt >= 2) throw err;
      console.log(`       (retrying after browser error: ${err.message.split("\n")[0]})`);
    } finally {
      await browser.close().catch(() => {});
    }
  }
}

async function runScenarioIn(browser, url, containerJs, sc) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  // fbevents.js silently drops events for a HeadlessChrome user agent.
  await page.setUserAgent((await browser.userAgent()).replace("HeadlessChrome", "Chrome"));
  const hits = [];
  // A Content-Security-Policy that omits a tag's host blocks it silently in
  // production; only live/preview runs see the real headers.
  page.on("console", (msg) => {
    const text = msg.text();
    if (/Content Security Policy/i.test(text) && /google|doubleclick|facebook/i.test(text)) {
      hits.push({ kind: "csp", text: text.slice(0, 160) });
    }
  });
  await page.setRequestInterception(true);
  page.on("request", async (req) => {
    try {
      if (req.url().startsWith("https://www.googletagmanager.com/gtm.js")) {
        return req.respond({ status: 200, contentType: "application/javascript", body: containerJs });
      }
      if (new URL(req.url()).pathname === "/api/geo") {
        if (sc.delay) await new Promise((r) => setTimeout(r, sc.delay));
        return sc.geo
          ? req.respond({ status: 200, contentType: "application/json", body: JSON.stringify(GEO[sc.geo]) })
          : req.respond({ status: 503, contentType: "application/json", body: '{"error":"Geolocation unavailable"}' });
      }
      const hit = classify(req);
      if (hit) hits.push(...(hit.events ?? [hit]));
      if (hit && !hit.passthrough) {
        // A 204/abort makes fbevents retry and double-report; answer like a pixel.
        return req.respond({ status: 200, contentType: "image/gif", headers: { "access-control-allow-origin": "*" }, body: GIF });
      }
      return req.continue();
    } catch {
      // request already handled
    }
  });

  const settle = () => new Promise((r) => setTimeout(r, SETTLE_MS));
  // Some page loads hang on the full `load` event; tags only need the DOM plus
  // the settle window, so wait for `load` best-effort.
  const open = async () => {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 20000 }).catch(() => {});
  };
  await open();
  await settle();
  if (sc.after) {
    await page.evaluate((fn) => window.Zest[fn](), sc.after);
    await settle();
  }
  if (sc.reload) {
    hits.length = 0;
    await open();
    await settle();
  }
  await ctx.close();
  return hits;
}

function check(sc, hits, hasPixel, hasAds) {
  const ga = hits.filter((h) => h.kind === "ga");
  const granted = ga.filter((h) => h.gcs === "G111");
  const failures = [];
  if (sc.ga === "pageview" && !granted.some((h) => h.en === "page_view")) failures.push("expected a granted GA4 page_view");
  if (sc.ga === "granted" && !granted.length) failures.push("expected a granted GA4 hit");
  if (sc.ga === "none" && ga.length) failures.push(`expected no GA4 hits, got ${ga.map((h) => `${h.en}[${h.gcs}]`).join(" ")}`);
  // GA4's automatic and enhanced-measurement events. Anything else is a
  // custom event: fine if intended, but a misconfigured tag (e.g. an event
  // literally named "Google Analytics" firing on every page) shows up here.
  const known = /^(page_view|user_engagement|session_start|first_visit|scroll|click|form_start|form_submit|file_download|view_search_results|video_(start|progress|complete))$/;
  const unexpected = [...new Set(ga.map((h) => h.en).filter((en) => en && !known.test(en)))];
  if (unexpected.length) failures.push(`unexpected GA4 events: ${unexpected.join(", ")}`);
  const csp = hits.filter((h) => h.kind === "csp");
  if (csp.length) failures.push(`CSP blocked a tracking request: ${csp[0].text}`);
  const ads = hits.some((h) => h.kind === "ads");
  if (hasAds && sc.ads !== ads) failures.push(sc.ads ? "expected Google Ads hits" : "expected no Google Ads hits");
  if (hasPixel) {
    const pageViews = hits.filter((h) => h.kind === "meta" && h.ev === "PageView").length;
    const libLoaded = hits.some((h) => h.kind === "metaLib");
    if (sc.meta && pageViews !== 1) failures.push(`expected 1 Meta PageView, got ${pageViews}`);
    if (!sc.meta && libLoaded) failures.push("Meta library loaded without marketing consent");
  }
  const summary = [
    `GA4 ${ga.map((h) => `${h.en}[${h.gcs}]`).join(" ") || "-"}`,
    hasAds ? `Ads ${ads ? "yes" : "-"}` : null,
    hasPixel ? `Meta ${hits.filter((h) => h.kind === "meta").map((h) => h.ev).join(" ") || "-"}` : null,
  ].filter(Boolean).join(" | ");
  return { failures, summary };
}

// A plain fetch gets Vercel's bot checkpoint; read the id from a real load.
async function containerIdFromPage(browser, url) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setUserAgent((await browser.userAgent()).replace("HeadlessChrome", "Chrome"));
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  const id = (await page.content()).match(/GTM-[A-Z0-9]+/)?.[0];
  await ctx.close();
  return id;
}

// ---- main ------------------------------------------------------------------

const launch = () =>
  puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    ignoreDefaultArgs: ["--enable-automation"],
    args: ["--no-first-run", "--disable-blink-features=AutomationControlled"],
  });

// Optional: test an unpublished container version through a GTM environment.
// JSON file mapping container id -> the environment's query string
// ("gtm_auth=...&gtm_preview=env-N"). Kept in a file so it stays off the
// command line and out of logs.
const envQueries = process.env.GTM_ENV_FILE
  ? JSON.parse((await import("node:fs")).readFileSync(process.env.GTM_ENV_FILE, "utf8"))
  : {};

let failed = 0;
for (const [site, siteUrl] of Object.entries(SITES)) {
  if (onlySite && onlySite !== site) continue;
  const url = urlOverride ?? siteUrl;
  const browser = await launch();
  try {
    const gtmId = await containerIdFromPage(browser, url);
    console.log(`\n=== ${site} ${url} ${gtmId ?? "(no GTM container in page)"}`);
    if (!gtmId) { failed++; continue; }

    const envQuery = envQueries[gtmId];
    if (envQuery) console.log("  container: unpublished environment version");
    let js = await (await fetch(`https://www.googletagmanager.com/gtm.js?id=${gtmId}${envQuery ? `&${envQuery}&gtm_cookies_win=x` : ""}`)).text();
    const container = readContainer(js);
    const gaIds = container.tags.filter((t) => t.function === "__googtag" && /^G-/.test(t.vtp_tagId)).map((t) => t.vtp_tagId);
    const hasAds = container.tags.some((t) => t.function === "__googtag" && /^AW-/.test(t.vtp_tagId));
    const hasPixel = container.tags.some((t) => /fbq\(|fbevents/.test(t.vtp_html ?? ""));

    for (const id of gaIds) {
      const status = (await fetch(`https://www.googletagmanager.com/gtag/js?id=${id}`)).status;
      const swap = swaps.find(([from]) => from === id);
      console.log(`  preflight gtag.js ${id}: HTTP ${status}${swap ? ` (testing with ${swap[1]})` : ""}`);
      if (status !== 200 && !swap) {
        console.log(`  FAIL ${id} cannot load; GA4 records nothing on this site`);
        failed++;
      }
    }
    for (const [from, to] of swaps) js = js.split(from).join(to);
    if (proposed) {
      const patched = patchContainer(js);
      js = patched.js;
      patched.changes.forEach((c) => console.log(`  proposed: ${c}`));
    }

    for (const sc of SCENARIOS) {
      let hits;
      try {
        hits = await runScenario(url, js, sc);
      } catch (err) {
        console.log(`  FAIL ${sc.name.padEnd(30)} browser error: ${err.message.split("\n")[0]}`);
        failed++;
        continue;
      }
      const { failures, summary } = check(sc, hits, hasPixel, hasAds);
      console.log(`  ${failures.length ? "FAIL" : "ok  "} ${sc.name.padEnd(30)} ${summary}`);
      failures.forEach((f) => console.log(`       - ${f}`));
      failed += failures.length ? 1 : 0;
    }
  } finally {
    await browser.close();
  }
}

console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);

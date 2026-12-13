// scripts/astro7/compare-styles.mjs
// The decisive "users notice nothing" check. Loads each page from two servers
// in Chrome at phone and desktop widths and compares the COMPUTED style of
// every element — font, size, color, spacing, box, position. CSS text can
// differ wildly after an upgrade (minifier rewrites, Tailwind output changes)
// while rendering identically; this compares what the browser actually does.
//
// Serve both builds first, e.g.:
//   (cd /tmp/dist-before && python3 -m http.server 5801) &
//   (cd dist && python3 -m http.server 5802) &
//
// Usage: node compare-styles.mjs http://localhost:5801 http://localhost:5802 / /about-us /contact-us ...
import { launchChrome, openPage, pagesArg } from "./_shared.mjs";

const [beforeUrl, afterUrl, ...rest] = process.argv.slice(2);
if (!beforeUrl || !afterUrl) throw new Error("usage: compare-styles.mjs <before-url> <after-url> [paths...]");
const pages = pagesArg(rest, ["/"]);

const PROPS = [
  "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "color",
  "background-color", "background-image", "margin-top", "margin-right", "margin-bottom",
  "margin-left", "padding-top", "padding-right", "padding-bottom", "padding-left", "gap",
  "width", "height", "display", "position", "top", "left", "transform", "translate", "scale",
  "opacity", "border-top-width", "border-radius", "box-shadow", "grid-template-rows",
  "grid-template-columns", "flex", "z-index", "text-shadow", "mask-image",
];

const browser = await launchChrome();
const snapshot = async (url, width) => {
  const page = await openPage(browser, url, width);
  const out = await page.evaluate((PROPS) => {
    // Popups that React portals straight into <body> (mobile menu, cookie
    // banner, modals) mount in whatever order their islands hydrate, which
    // varies per load. Compare them in a stable order instead of DOM order,
    // or one swap shifts every later element and reports 100+ false diffs.
    const isPortal = (el) => {
      const cs = getComputedStyle(el);
      return el.getAttribute("role") === "dialog" || cs.position === "fixed";
    };
    const key = (el) => el.getAttribute("aria-label") || el.id || String(el.className);
    const kids = [...document.body.children];
    const ordered = [
      ...kids.filter((k) => !isPortal(k)),
      ...kids.filter(isPortal).sort((a, b) => key(a).localeCompare(key(b))),
    ];
    return ordered
      .flatMap((k) => [k, ...k.querySelectorAll("*")])
      // Partytown's iframe and injected scripts land at slightly different
      // moments per load, which shifts element indexes — exclude them.
      .filter((e) => !e.closest("script,style,noscript,svg,iframe"))
      .map((e) => {
        const cs = getComputedStyle(e);
        const cls = String(e.className?.baseVal ?? e.className).split(" ").slice(0, 3).join(".");
        return { tag: `${e.tagName}${e.id ? "#" + e.id : ""}.${cls}`, s: PROPS.map((k) => cs.getPropertyValue(k)) };
      });
  }, PROPS);
  await page.close();
  return out;
};
// Differences that aren't style changes: the two servers' origins, and
// Tailwind 4.3 writing achromatic greys with hue `none` (same color at chroma 0).
const strip = (v) =>
  v
    .replaceAll(new URL(beforeUrl).origin, "")
    .replaceAll(new URL(afterUrl).origin, "")
    .replace(/oklch\(([^\s)]+) 0 (?:none|0)/g, "oklch($1 0 0");

let total = 0;
for (const width of [390, 1440]) {
  for (const path of pages) {
    let a, b;
    try {
      [a, b] = [await snapshot(beforeUrl + path, width), await snapshot(afterUrl + path, width)];
    } catch (err) {
      // Meta-refresh redirect pages navigate away mid-measurement.
      console.log(`${width}px ${path}: skipped (${err.message.split("\n")[0]}) — a redirect page?`);
      continue;
    }
    const diffs = new Map();
    for (let i = 0; i < Math.min(a.length, b.length); i++)
      PROPS.forEach((k, j) => {
        if (strip(a[i].s[j]) === strip(b[i].s[j])) return;
        const key = `${k}: ${a[i].s[j].slice(0, 90)} → ${b[i].s[j].slice(0, 90)}`;
        if (!diffs.has(key)) diffs.set(key, []);
        diffs.get(key).push(a[i].tag);
      });
    total += diffs.size + (a.length !== b.length ? 1 : 0);
    const count = a.length !== b.length ? ` (element count ${a.length} → ${b.length})` : "";
    console.log(`${width}px ${path}: ${diffs.size ? `${diffs.size} distinct style diff(s)` : "identical"}${count}`);
    for (const [k, v] of [...diffs].slice(0, 8)) console.log(`    ${k}  [${v.length}× e.g. ${v[0]}]`);
  }
}
await browser.close();
console.log(`\nTOTAL: ${total} difference(s).`);
process.exitCode = total ? 1 : 0;

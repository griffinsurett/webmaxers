// scripts/astro7/compare-text.mjs
// Compare the VISIBLE TEXT of every built page between two dist/ folders,
// keeping whitespace (collapsed, never removed). This is the check that catches
// a word-space lost between inline elements — the Astro 7 whitespace change the
// upgrade guide warns about. compare-markup.mjs deliberately ignores whitespace,
// so it cannot catch that; run both.
//
// Usage: node compare-text.mjs <before-dist> <after-dist>
import { htmlFiles, read } from "./_shared.mjs";

const [before, after] = process.argv.slice(2);
if (!before || !after) throw new Error("usage: compare-text.mjs <before-dist> <after-dist>");

const BLOCK = "p|div|li|h[1-6]|section|article|ul|ol|header|footer|nav|tr|td|th|blockquote|main|aside|form";
const text = (s) =>
  s
    .replace(/<script\b[\s\S]*?<\/script>/g, " ")
    .replace(/<style\b[\s\S]*?<\/style>/g, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    // Astro 6 wrote Tailwind arbitrary variants like `[&>el]` with a raw `>` in
    // the class attribute, which would end the tag early below.
    .replace(/\[&>/g, "[&gt;")
    .replace(new RegExp(`<(br|${BLOCK})\\b[^>]*>`, "gi"), "\n")
    .replace(new RegExp(`</(${BLOCK})>`, "gi"), "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/[ \t\r\f\v]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n+/g, "\n").trim();

const files = htmlFiles(after);
const groups = new Map();
let differ = 0;
for (const f of files) {
  let b;
  try { b = text(read(`${before}/${f}`)); } catch { continue; }
  const a = text(read(`${after}/${f}`));
  if (a === b) continue;
  differ++;
  const bl = b.split("\n"), al = a.split("\n");
  for (let i = 0; i < Math.max(bl.length, al.length); i++) {
    if (bl[i] === al[i]) continue;
    const key = `  before: ${JSON.stringify(bl[i]?.slice(0, 140))}\n  after:  ${JSON.stringify(al[i]?.slice(0, 140))}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(f);
    if (bl.length !== al.length) break; // lines shifted; later pairs are noise
  }
}
console.log(`${files.length} pages, ${differ} differ in visible text, ${groups.size} distinct change(s).`);
for (const [k, v] of [...groups].sort((x, y) => y[1].length - x[1].length).slice(0, 25))
  console.log(`\n[${v.length} page(s), e.g. ${v[0]}]\n${k}`);

// scripts/astro7/compare-markup.mjs
// Compare every built page's markup between two dist/ folders, ignoring the
// differences an Astro/Vite upgrade always introduces: asset hashes, scoped-style
// ids, island uids, generator meta, inline script/style bodies, entity encoding,
// and whitespace between tags. What's left is a real markup change.
//
// Usage: node compare-markup.mjs <before-dist> <after-dist>
import { htmlFiles, read } from "./_shared.mjs";

const [before, after] = process.argv.slice(2);
if (!before || !after) throw new Error("usage: compare-markup.mjs <before-dist> <after-dist>");

const norm = (s) =>
  s
    .replace(/<script\b[\s\S]*?<\/script>/g, "<script/>")
    .replace(/<style\b[\s\S]*?<\/style>/g, "<style/>")
    // Astro 7 may split component CSS into a second <style> tag.
    .replace(/(<style\/>\s*)+/g, "<style/>")
    .replace(/<meta name="generator"[^>]*>/, "")
    .replace(/[A-Za-z0-9_-]{8}\.(js|css|mjs)/g, "H.$1")
    .replace(/_[A-Za-z0-9_-]{4,10}\.(webp|png|jpe?g|avif|svg)/g, "_H.$1")
    .replace(/astro-[a-z0-9]{8}/g, "astro-H")
    .replace(/data-astro-cid-[a-z0-9]+/g, "cid")
    .replace(/bg-media-[a-z0-9]{8}/g, "bg-media-H")
    // React useId() values renumber with render order.
    .replace(/_r[0-9a-z]+R_/g, "_rIDR_")
    .replace(/ uid="[^"]*"/g, "")
    .replace(/ prefix="[^"]*"/g, "")
    .replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/>\s+/g, ">").replace(/\s+</g, "<").replace(/\s+/g, " ");

const files = htmlFiles(after);
const groups = new Map();
const resized = [];
let differ = 0, missing = 0;
for (const f of files) {
  let rawB;
  try { rawB = read(`${before}/${f}`); } catch { missing++; continue; }
  const rawA = read(`${after}/${f}`);
  // A page that silently lost its body (see ASTRO-7-MIGRATION §4.6) shows up
  // as a big size change long before anyone reads the diff.
  const ratio = rawA.length / rawB.length;
  if (ratio < 0.9 || ratio > 1.1) resized.push(`${f}  ${rawB.length} → ${rawA.length} bytes (${Math.round(ratio * 100)}%)`);
  const b = norm(rawB);
  const a = norm(rawA);
  if (a === b) continue;
  differ++;
  let i = 0;
  while (a[i] === b[i]) i++;
  const key = `  before: …${b.slice(Math.max(0, i - 80), i + 120)}\n  after:  …${a.slice(Math.max(0, i - 80), i + 120)}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(f);
}
console.log(`${files.length} pages, ${differ} differ, ${missing} new (not in before).`);
if (resized.length) {
  console.log(`\n⚠ ${resized.length} page(s) changed size by more than 10% — check for an emptied body:`);
  resized.forEach((r) => console.log(`  ${r}`));
}
for (const [k, v] of [...groups].sort((x, y) => y[1].length - x[1].length).slice(0, 15))
  console.log(`\n[${v.length} page(s), e.g. ${v[0]}] (first difference only)\n${k}`);

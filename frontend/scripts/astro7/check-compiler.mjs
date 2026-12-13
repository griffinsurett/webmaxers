// scripts/astro7/check-compiler.mjs
// Compile every .astro file with Astro 7's Rust compiler and list ALL errors.
// `astro build` stops at the first bad file; this finds them in one pass.
//
// Also flags a literal `<script` inside frontmatter comments, which breaks the
// dev-server dependency scan (not the build) under Vite 8.
//
// Usage (from the site root, after installing Astro 7):
//   node ../greastro/scripts/astro7/check-compiler.mjs
import { execSync } from "node:child_process";
import { read, importFromSite } from "./_shared.mjs";

const { transform } = await importFromSite("@astrojs/compiler-rs");
const files = execSync("find src -name '*.astro'").toString().trim().split("\n").filter(Boolean);

let errors = 0;
for (const f of files) {
  const source = read(f);
  for (const d of transform(source, { filename: f }).diagnostics.filter((d) => d.severity === "error")) {
    errors++;
    const loc = d.location ?? d.labels?.[0] ?? {};
    console.log(`COMPILER  ${f}:${loc.line ?? "?"}:${loc.column ?? "?"}  ${d.text ?? d.message}`);
  }

  // Frontmatter = between the first two `---` lines.
  const fm = source.startsWith("---") ? source.slice(3, source.indexOf("\n---", 3)) : "";
  fm.split("\n").forEach((line, i) => {
    // `<script type="...">` with a non-JS type is skipped by the scanner; a bare
    // `<script>` or `<script src=...>` is not.
    if (/<script(?![^>]*type=["'](application\/ld\+json|text\/plain|text\/partytown))/.test(line)) {
      errors++;
      console.log(`DEV-SCAN  ${f}:${i + 1}  literal <script in frontmatter — reword it (e.g. "script tag")`);
    }
  });
}
console.log(`\n${files.length} .astro files checked, ${errors} problem(s).`);
process.exitCode = errors ? 1 : 0;

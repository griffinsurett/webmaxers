# Astro 6 → 7 Migration

**Date:** 2026-09-22
**Pilot site:** KoiRoofingandSolar (upgraded and verified first)
**Applies to:** greastro and every Greastro-based site

---

## Overview

Astro 7 swaps most of its toolchain for Rust:

- a new `.astro` compiler that no longer auto-corrects HTML,
- a new Markdown/MDX processor (Sätteri),
- Vite 8, which bundles with Rolldown instead of Rollup/esbuild,
- a new default for how whitespace between tags is stripped.

The official guides are the [Astro 7 announcement](https://astro.build/blog/astro-7/), the [upgrade guide](https://docs.astro.build/en/guides/upgrade-to/v7/) and the [Vite 8 migration guide](https://vite.dev/guide/migration).

Most of the upgrade is mechanical. The risk is **silent visual change**, because several Astro 6 behaviours hid bugs:

- stray tags were auto-closed,
- invalid CSS selectors were emitted and ignored by the browser,
- references to missing entries were never validated.

Astro 7 removes those safety nets, so sites need to be fixed and then **verified against the Astro 6 build**, not just "it builds".

**Acceptance bar:** the upgraded site renders identically to the Astro 6 site, and the trackers load the same way. The Koi pilot finished with:

- 0 computed-style differences across 14 pages at 390px and 1440px,
- 1 visible-text change in 1,790 pages (a curly quote that is now correct),
- trackers loading identically.

Verification scripts live in [`scripts/astro7/`](scripts/astro7/). Run them from the **site's** root; they resolve packages from the site's own `node_modules`.

---

## 0. Before you start

**Why:** you need a known-good Astro 6 baseline to compare against. Without it, "users notice nothing" can't be proven.

```sh
cd <site>
git status                       # start clean, or know exactly what's uncommitted
npm run build
cp -R dist /tmp/<site>-dist-a6    # the baseline every check compares to
npx astro check 2>&1 | tail -3    # record the error count — upgrade must not raise it
```

**If the build hangs forever at 0% CPU, or macOS says "Apple could not verify fsevents.node is free of malware"**, the repo arrived by AirDrop or download, and macOS has quarantined it (i75-websites). The file is the genuine `fsevents` package. Clear the flag on that repo: `xattr -dr com.apple.quarantine <repo>`.

**If the Astro 6 build fails with `Cannot find module @rollup/rollup-darwin-arm64`** (or a missing `sharp-darwin-arm64` / esbuild binary), `node_modules` was installed for Intel (x64) and you're on Apple Silicon. Run `npm ci` first. It reinstalls from the unchanged lockfile, so it changes no tracked files. **7 of the 9 rollout sites needed this.**

**`astro check` needs `@astrojs/check` and `typescript`.** Many sites don't declare them, and then `npx astro check` either picks up a copy from a parent folder or stops at an install prompt. If the site doesn't have them, install them for the check only with `npm i --no-save @astrojs/check typescript`, so `package.json` isn't touched.

**Is the build static or Vercel-adapter?** Sites using `@astrojs/vercel` write pages to `dist/client`, not `dist`. Baseline and compare **that** folder in every step below.

**Don't run `npm i` while `npm run dev` is running.** Astro restarts the dev server whenever `package.json` changes. If that restart lands mid-startup, the log shows:

```
[ERROR] Failed to create the dev server app: transport was disconnected, cannot call "fetchModule"
[vite] server restarted.
```

That's harmless and it recovers on its own, but it looks like a real failure. Stop the dev server before installing, then restart it.

---

## 1. Upgrade packages

**Why:** Astro 7 needs matching major versions of the official integrations. `npm audit fix` alone can't get there, because the fixes for astro, sharp and esbuild all require the major bump.

```sh
npm i astro@^7.3.4 @astrojs/mdx@^8.0.2 @astrojs/react@^7.0.0 \
      @astrojs/sitemap@latest @tailwindcss/vite@^4.3.3 tailwindcss@^4.3.3
npm dedupe
npm audit fix        # plain, never --force — clears leftovers like fast-uri / yaml
```

Also upgrade **only the ones the site actually declares** in `package.json`:

| If the site has… | Upgrade to | Why |
|---|---|---|
| `@astrojs/partytown` | `@latest` (2.1.8) | Astro 7 support. Many sites declare it but don't use it (they copy Partytown via their own integration); upgrade anyway so npm resolves. |
| `@astrojs/vercel` | `^11` | **Required.** v10 needs Astro 6, so `npm i` fails with `ERESOLVE`. |
| `@astrojs/check` | `@latest` | Don't add it if it isn't there (see §0). |
| `sharp` (direct dependency) | `^0.35.4` | Matches Astro 7's copy and clears the libvips advisories. The metadata/resize/webp API is unchanged. |

Leave a direct `@qwik.dev/partytown` or `@builder.io/partytown` at its current version. The site's own integration uses it only to copy lib files, and the `~partytown/` output stays byte-identical.

**Vercel-adapter sites keep 3 high `npm audit` findings.** They're all `path-to-regexp@6.1.0`, which `@vercel/routing-utils` pins exactly inside `@astrojs/vercel@11`. The same chain was already there on Astro 6, and npm's only suggested fix is `--force`, which downgrades the adapter to a version without Astro 7 support. They only affect build tooling (the routing config), not the site. Accept them until Vercel updates the pin. An `overrides` entry is possible but untested against Vercel's route generation.

| Package | Koi before | Koi after |
|---|---|---|
| `astro` | 6.4.2 | 7.3.4 |
| `@astrojs/mdx` | 6.x | 8.0.2 |
| `@astrojs/react` | 5.x | 7.0.0 |
| `@astrojs/sitemap` | 3.7.3 | 3.7.4 |
| `@astrojs/partytown` | 2.1.7 | 2.1.8 (`@qwik.dev/partytown` 0.14.2 → 0.14.4) |
| `@tailwindcss/vite` / `tailwindcss` | 4.1.x | 4.3.3 |

**Why Tailwind too:** `@tailwindcss/vite` 4.1 installed its **own copy of Vite 7** next to Astro's Vite 8. Tailwind 4.3 supports Vite 8.

**Why `npm dedupe`:** even after the Tailwind bump, the stale lockfile kept a top-level `vite@7.3.6`, and Tailwind's plugin resolved that one. Dedupe collapses everything onto Vite 8. Confirm it:

```sh
npm ls vite     # every line must say vite@8.x (or "deduped")
npm audit       # expect: found 0 vulnerabilities
```

---

## 2. Install-script approvals (npm 11)

**Why:** npm 11 won't run install scripts for packages you haven't approved. It warns on every `npm i`. None of the remaining ones are needed for the build to work, but approving them silences the warning.

Approve **only what npm actually lists**, since the set varies by site (some have no `@vercel/speed-insights`, and one had no `fsevents`):

```sh
npm install-scripts ls
npm install-scripts approve <each listed package>
# typically: esbuild fsevents @ffmpeg-installer/darwin-arm64 @vercel/speed-insights
```

This writes an `allowScripts` block to `package.json`, **pinned to exact versions**:

```json
"allowScripts": {
  "esbuild@0.28.2": true,
  "fsevents@2.3.3": true,
  "@ffmpeg-installer/darwin-arm64@4.1.5": true,
  "@vercel/speed-insights@1.2.0": true
}
```

When one of these packages updates, npm asks again for the new version. That's expected.

| Package | What its script does | Deployed? |
|---|---|---|
| `esbuild` | finds its native binary faster | no — build tool |
| `fsevents` | builds macOS file-watching from source if the prebuilt binary is missing | no — macOS dev only; skipped on Vercel (Linux) |
| `@ffmpeg-installer/darwin-arm64` | `chmod u+x ffmpeg` | no — build tool |
| `@vercel/speed-insights` | prints a setup message | no |

`sharp` and `@tailwindcss/oxide` dropped off the list after the upgrade, because their new versions don't need install scripts.

---

## 3. Config (`astro.config.mjs`)

### 3.1 `compressHTML: true` — confirm it's set

**Why:** Astro 7 changes the default from `true` to `'jsx'`, which strips whitespace using JSX rules. Newlines between inline elements (`<a>`, `<strong>`, `<span>`, buttons) stop producing a space, so words can run together.

**Every Greastro site already sets `compressHTML: true` explicitly**, because it comes from the template. That keeps the Astro 6 behaviour, so there's nothing to change. Just confirm it's there. If a site doesn't have it, add it:

```js
export default defineConfig({
  // Astro 7 changed the default to 'jsx' (JSX whitespace rules). `true` keeps
  // the Astro 6 behaviour this site was built and verified against.
  compressHTML: true,
});
```

### 3.2 Vite 8: `rollupOptions` → `rolldownOptions`, `manualChunks` → `codeSplitting`

**Why:** Vite 8 bundles with Rolldown. Both old names still work but are deprecated. **Every Greastro site has these**; they come from the template's `vite.chunks.js`.

```js
// Before
build: {
  rollupOptions: {
    output: { assetFileNames, manualChunks },
  },
},

// After
build: {
  // Vite 8 (Astro 7) bundles with Rolldown: `rollupOptions` became
  // `rolldownOptions`, and the `manualChunks` function became a
  // `codeSplitting` group — the same conversion Rolldown applied
  // internally to the deprecated option.
  rolldownOptions: {
    output: {
      assetFileNames,
      codeSplitting: {
        groups: [{ name: manualChunks }],
      },
    },
  },
},
```

The `manualChunks` function itself doesn't change. The conversion is **exact**: several sites built once each way on Astro 7 and got byte-identical chunk hashes.

**But Rolldown groups chunks differently from Astro 6's Rollup**, whichever config form you use. On Koi the chunks happened to come out identical; on most other sites they didn't:

- The `react` package now lands in the chunk named `modal` (2.6 KB → 14 KB). `react-dom` stays in `react-core`, which shrinks by the same amount.
- New small chunks appear: `vendor` (`@vercel/analytics`), `rolldown-runtime`, `preload-helper`.
- On webmaxxers, the scroll-observer, hooks and UI helpers folded into the `accordion` chunk.

Total JS per page stays within about 0.1%, and rendering and hydration are identical, so this is acceptable. Restoring the old grouping would mean retuning `vite.chunks.js`. Rolldown's `includeDependenciesRecursively: false` would do it, but it conflicts with Astro's `preserveEntrySignatures`. That's a follow-up for the template, not part of the upgrade.

> Koi's `vite.chunks.js` has rules for `/components/preferences/{consent,accessibility,language}/`. Those paths don't exist; the code lives in `src/integrations/preferences/`. They're dead rules, and were in Astro 6 too. Not changed, because fixing them would change chunking.

### 3.3 `cssMinify: 'esbuild'` — keep it

**Why:** Vite 8's default CSS minifier is now Lightning CSS. `'esbuild'` still works but needs esbuild installed, and Astro 7 installs it directly (0.28.2, a patched version). Switching to Lightning CSS would rewrite the site's CSS for no benefit, so leave it as it is.

### 3.4 Experimental flags

Remove any of these from `experimental`, because they're now stable or default: `logger` (move to top level), `queuedRendering`, `rustCompiler`, `advancedRouting`, `cache`/`routeRules` (move to top level).

`experimental.clientPrerender` is **still valid** in Astro 7, so leave it.

### 3.5 Tailwind 4.3 font stack — pin `--font-sans` if fonts changed

**Why:** Tailwind 4.3 replaced its default sans-serif list. Before, it was `ui-sans-serif, system-ui, …`; now it's `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, …`. Any text that falls back to Tailwind's default font renders in a different font.

That isn't only sites that set no font. johns-pro-roofing sets fonts, but its body text still resolved to the default. **The test is §8.4:** `font-family` differences on many elements mean you need the pin. That happened on greastro (≈1,000 diffs), FariasDemolition and johns-pro-roofing.

**How visible this is:** mostly not at all. Chrome reports a different *font list*, but the font actually drawn is the same on the platforms nearly all visitors use. It was measured with Chrome's rendered-font API on greastro, Farias and johns.

| Platform | 4.1 list resolves to | 4.3 list resolves to |
|---|---|---|
| macOS / iOS | San Francisco | San Francisco |
| Windows | Segoe UI | Segoe UI |
| Android | Roboto | Roboto |
| Linux desktop | the desktop's system font | can fall to Noto Sans / Arial |

The pin keeps the output exactly as it was, even on Linux, and costs nothing. That's why the rollout used it. Dropping it later is a deliberate, near-invisible design choice, not a regression.

In `src/styles/global.css`, inside `@theme`:

```css
  /* Tailwind 4.3 changed its default sans stack; pin 4.1's so text renders
     exactly as it did before the Astro 7 upgrade. */
  --font-sans: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji",
    "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
```

### 3.6 Things to confirm are absent

These are breaking changes in the guide, but no Greastro site used them in the §9 scan:

- `src/fetch.ts` is now a reserved filename (advanced routing). Rename the file, or set `fetchFile: null`.
- remark/rehype plugins. The new Sätteri processor doesn't run them; install `@astrojs/markdown-remark` and set `markdown: { processor: unified() }` to keep them.
- `@astrojs/db` (removed), `astro:transitions` internals (removed), and `getContainerRenderer()` from an integration's root (moved to `…/container-renderer`).

---

## 4. Rust compiler — fix markup Astro 6 silently corrected

**Why:** the new compiler treats markup exactly as written. Unclosed tags, stray closing tags and invalid JSX used to be auto-corrected; now they fail the build. `astro build` stops at the **first** bad file, so find them all at once:

```sh
node ../greastro/scripts/astro7/check-compiler.mjs
```

Patterns seen so far:

**4.1 Stray closing tag** — Koi, `src/layouts/FrontPageHero.astro`. One `</div>` too many at the end of the hero. Astro 6 dropped it.

```diff
       <slot name="belowButtons" />
-      </div>
-    </div>
-  </div>
+    </div>
+  </div>
```

**4.2 HTML comment inside a JSX expression** — Koi, `StepListVariant.astro`. `{cond && ( <!-- … --> <ol> )}` gives two sibling nodes where one is allowed. Move it to a JS comment above the expression. The comment no longer appears in page source, which is harmless.

```diff
-    {steps.length > 0 && (
-      <!--
-        Use the explicit 56rem value here. …
-      -->
-      <ol …>
+    {/*
+      Use the explicit 56rem value here. …
+    */}
+    {steps.length > 0 && (
+      <ol …>
```

**4.3 Unclosed tag** — Koi-Crest-Marketing, `MissionVisionVariant.astro`. The outer `<div class="relative container …">` (line 14) is never closed. Add `</div>` at the end of the file.

**4.4 Curly quotes in component code** — i75-websites, `src/components/TestimonialCard/TextCard.astro:48–50`: `size=”sm”`, `className={i < rating ? “text-yellow-400” : …}`. These were probably pasted from a document. Replace them with straight quotes. ⚠️ Astro 6 accepted this and most likely rendered broken attributes, so fixing it **may visibly change the star rating**. Check the live site first, and expect a style diff in §8.

**4.5 Literal `<script>` in frontmatter comments** — Koi, `src/components/Form/GhlForm.astro`. This one doesn't fail the build, only `npm run dev`:

```
[vite] (!) Failed to run dependency scan. Skipping dependency pre-bundling.
[PARSE_ERROR] … GhlForm.astro?id=0:1:7
```

Vite 8's dev dependency scanner finds `<script>` tags with a regex, so a comment mentioning `<script>` makes it treat the following prose as JavaScript. `<script type="application/ld+json">` and `type="text/plain"` are skipped; a bare `<script>` isn't. Reword the comment to say "script tag". `check-compiler.mjs` flags these too.

**Also test `npm run dev`, not just `npm run build`.** The build passed while the dev server was broken.

**4.5b Duplicate imports now fail the build** — i75-websites, `src/layouts/Static-Sections/WhyChooseUs.astro` had `import { Image } from "astro:assets";` twice. Astro 7/Rolldown fails with `PARSE_ERROR Identifier 'Image' has already been declared`; Astro 6 allowed it. Delete the duplicate. The error names the file, so the build tells you; `check-compiler.mjs` doesn't catch it.

**4.6 MDX: a top-level export that reads `frontmatter` empties the page** — certified-bag-chasers, `src/content/products/discord-community.mdx`. **The most dangerous finding of the rollout: no error, no warning, just a blank page.**

```mdx
export const discordJoinLink = frontmatter.link;   {/* ← breaks the whole page */}
```

The new MDX compiler (Sätteri, `@astrojs/mdx` 8) defines `frontmatter` at the *end* of the compiled module, after your exports. Reading it in a top-level export throws when the module loads, and Astro swallows the error: `<Content>` renders nothing, in both build and dev. Reading `frontmatter` inside the markup is fine, because that runs later. **Fix:** use `frontmatter.link` directly where it's needed.

```sh
grep -rnE '^\s*export\s+(const|let|var|function)\b.*\bfrontmatter\b' src --include='*.mdx'
```

A top-level export that doesn't touch `frontmatter` is fine; several sites have `export let sectionNumber = 0` in legal pages. `check-compiler.mjs` can't see this one. The page-size check in §8.2 is what catches it: that page was 40 KB smaller.

**4.7 Line breaks inside a JSX fragment now become spaces** — webmaxxers, `src/components/Logo/TextLogoStatic.astro`. The logo rendered **"Webm @ xxers"** on every page. The new compiler keeps a newline between `{expressions}` or elements inside `<>…</>` as a space, **even with `compressHTML: true`**. Put the fragment on one line wherever the parts must touch:

```astro
{/* One line: the Astro 7 compiler turns line breaks inside a fragment into spaces. */}
<>{before}<span class="accent">@</span>{after}</>
```

The same mechanism adds spaces that are usually **invisible**, because they sit between flex items or next to a hidden element. Leave those alone:

- breadcrumbs `"/Faq"` → `"/ Faq"`, and `"AboutTestimonials"` → `"About Testimonials"` in tab rows (flex)
- `"1/14/2024By …"` → `"1/14/2024 By …"` in post meta (flex)
- two phone links where one is always `display:none` (hymanson-law)

§8.3 lists them all. For each one, **§8.4 decides**: if the computed styles are identical, it's invisible. The logo was visible.

The same applies to a newline between an expression and a component. In i75's `MemeStatItem.astro`, `{valuePrefix}` followed on the next line by `<Counter …/>` rendered "# 0 Rated Videos" instead of "#0". Join them on one line.

A space that is *written in the source* and that Astro 6 used to drop now appears. For example, webmaxxers' `Published: {date}` now reads "Published: Saturday…" instead of "Published:Saturday…". It's visible, but it's what the source says, so keep it or remove it deliberately.

---

## 5. Content collections — references are now validated

**Why:** Astro 7 walks every entry's data after loading and logs `Invalid content reference` for any `{ collection, id }` object whose entry doesn't exist. It flags **any** object with that shape, whatever produced it, including your own schema transforms.

**Koi's case:** `serviceLines: refSchema(["roofing", "solar"])` held values like `"roofing"`. Those name a **collection**, not an entry in it; there is no entry called `roofing` inside `roofing`. Astro 6 never checked. The union also tagged every `"solar"` value as `collection: "roofing"`, because the first branch accepted any string. It never showed because every consumer read only `.id`.

**Fix:** a plain string enum in `src/content/schema.ts`:

```ts
const serviceLine = z.enum(["roofing", "solar"]);
export const serviceLinesSchema = z.union([serviceLine, z.array(serviceLine)]).optional();
```

Then swap it into `content.config.ts`, and fix any consumer that read it through `normalizeReference()`, which drops strings:

```ts
// Before
const serviceLine = (normalizeReference(data.serviceLines)[0]?.id ?? "roofing") as "roofing" | "solar";
// After
const serviceLine: "roofing" | "solar" = [data.serviceLines ?? []].flat()[0] ?? "roofing";
```

`related(coll, "serviceLines", "roofing")` already matches plain strings, so it needed no change.

**Check:** after the upgrade, the build log must contain **zero** `Invalid content reference` lines. The build still exits 0 when they appear, which is why they're easy to miss.

**Other causes found in the rollout:**

- **A menu `parent` that doesn't match the generated id** — hydraIV. `menu-items.json` gave items `parent: "treatments"`, but the collection's `addToMenu` entry was generated as `treatments-0`. Astro 6 matched the parent loosely by URL, so the dropdown still worked. **Fix:** give the `addToMenu` entry an explicit `id: "treatments"` in the collection's `_meta.mdx`.

  Don't put a YAML `#` comment inside an `addToMenu:` list. Greastro's own frontmatter parser (`src/utils/filesystem/frontmatter.ts`) mis-reads it and merges two entries into one.

- **Stale references to deleted entries** — webmaxxers had 32: capability ids like `ai` and `hosting` on 15 technologies and 5 FAQs, and `industry: "legal"` on one project. These are real data errors that Astro 6 never checked. Before removing any, check whether the raw id is *displayed*. A project card showed "legal" as its label because no entry existed, so removing that reference changes the page. These are content decisions for the site owner, not something to fix mechanically during the upgrade.

### ⚠️ Clear the right content cache

After changing a schema file other than `content.config.ts` itself, Astro may keep serving cached entry data. **In build mode the cache is `node_modules/.astro/data-store.json`**, not `.astro/data-store.json`:

```sh
rm -f node_modules/.astro/data-store.json .astro/data-store.json
```

Deleting only `.astro/` changes nothing, and the old errors keep appearing.

---

## 6. Scoped CSS — `:global()` inside `:has()`

**Why:** Astro 6 didn't compile `:global()` inside `:has()`. It emitted `:has(>:global(*:only-child))` verbatim. That's invalid CSS, so browsers **dropped the whole rule**. Astro 7 compiles it correctly, so rules that were dead for the site's entire life suddenly apply.

**Koi's case:** `TestimonialShowcaseVariant.astro` had two contradictory lone-card rules, both dead:

```css
.showcase-stack:has(> :global(*:only-child)) { grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); }
/* … */
.showcase-stack:has(> :global(*:only-child)) { grid-template-rows: 1fr; }   /* stretches the card */
```

Once revived, the second one stretched a lone testimonial to full column height, twice what users had always seen. **Fix:** keep what the live site actually rendered. Here that meant deleting the second rule, which also matches the first rule's comment.

**Find them:**

```sh
grep -rnE ':has\([^)]*:global\(' src
```

For each match, work out what the live site renders today (the rule was dead), then make the Astro 7 CSS produce that.

---

## 7. Expected, harmless differences

Seeing these doesn't mean anything broke:

| What | Why |
|---|---|
| `[&>astro-island]` → `[&amp;&gt;astro-island]` in class attributes | Same value once the browser decodes it |
| Extra spaces inside spans, e.g. `> Koi Solar <` | Rust compiler whitespace; renders identically at block edges |
| Different island `uid` / `prefix`, scoped `data-astro-cid-*`, asset hashes | Generated ids |
| Differently minified inline JS | Oxc minifier instead of esbuild |
| CSS written more compactly (`flex:1 1 auto` → `flex:auto`, `rgba()` → hex, `calc(var(--spacing)*0)` → `0`) | Minifier and Tailwind 4.3 output; same computed values |
| Tailwind 4.3's fallback sans font stack changed | Only applies when a site sets no font; Koi's computed fonts were identical |
| Curly-quote direction in MDX (Koi privacy policy: `”Personally` → `“Personally`) | Sätteri's smart quotes pick the correct opening quote where remark picked a closing one. Same words. |
| New `~partytown/partytown-sandbox-sw.html` | Partytown 0.14.4 |
| ~60 `[MODULE_LEVEL_DIRECTIVE] "use astro:head-inject"` warnings on blog MDX | Rolldown warning about Astro's own generated code |
| `[INEFFECTIVE_DYNAMIC_IMPORT]` warnings | Rolldown noting a module is imported both ways; no behaviour change |
| `npm ls` showing esbuild 0.28.2 under astro | Astro 7 depends on it directly |
| Island setup `<style>`/`<script>` (`astro-island{display:contents}`, `customElements.define`) sits next to a different island | Astro attaches it to whichever island *renders* first, and render order changed. Astro 6 already moved it between pages. Hydration is unchanged. |
| Component CSS in a second `<style>` tag instead of appended to the first | Same rules, same order |
| Generated section ids swap (`menu-items-faq-1` ↔ `-2`), React `useId` values renumber (`_r25R_` → `_r26R_`) | Render-order counters. Check nothing references the swapped ids; every `url(#id)` still resolved on webmaxxers. |
| Tailwind 4.3 neutral colors as `oklch(98.5% 0 none)` instead of `oklch(98.5% 0 0)` | Hue is irrelevant at chroma 0, so it's the same color. `compare-styles` counts it. |
| `&apos;` in MDX no longer becomes a curly `’` | Sätteri leaves entities alone. If the curl matters, write `&rsquo;` (hymanson-law did, to match exactly). |
| Unused original images no longer copied to `dist/assets` | Only the optimized variants the pages reference are emitted |
| Sitemap home URL gains a trailing slash (`https://site.com` → `https://site.com/`) | Same URL; now matches the canonical tag |
| `.vercel/output/config.json`: `/_astro` cache-control route moves before `handle: filesystem` | `@astrojs/vercel` 11. Hashed assets now actually get the long-cache header. |
| `[WARN] The collection "blog" does not exist or is empty` | New Astro 7 warning; true when a collection has only `_meta.mdx` |
| Tracked `.astro/*` files show as modified | Only when a repo commits `.astro/` (yungskarz does). Better to untrack it. |

---

## 8. Verify — the actual acceptance test

Run these after `npm run build` succeeds. Paths assume the site sits next to `greastro/`.

```sh
G=../greastro/scripts/astro7
A6=/tmp/<site>-dist-a6
```

**8.1 Build is clean**

```sh
rm -f node_modules/.astro/data-store.json && npm run build 2>&1 | tee /tmp/build.log
grep -c "Invalid content reference" /tmp/build.log     # must be 0
grep -iE "deprecat" /tmp/build.log                     # should be empty
```

**8.2 Markup** — every page, with hash and id noise stripped:

```sh
node $G/compare-markup.mjs $A6 dist
```

It also flags **any page whose size changed by more than 10%**, which is how the empty-page bug in §4.6 shows up. The script reports only the *first* difference on each page, so one noisy difference can hide a real one behind it. If a page differs for a known-harmless reason, confirm there isn't a second difference before moving on.

**8.3 Visible text, whitespace kept** — catches words that ran together (§3.1). 8.2 ignores whitespace on purpose, so **it can't catch this one**; run both.

```sh
node $G/compare-text.mjs $A6 dist
```

**8.4 Computed styles** — Chrome compares the final font, size, color, spacing and box of every element at 390px and 1440px. CSS text can change a lot while rendering identically, so this is the step that proves it.

```sh
(cd $A6 && python3 -m http.server 5801 >/dev/null 2>&1 &)
(cd dist && python3 -m http.server 5802 >/dev/null 2>&1 &)
node $G/compare-styles.mjs http://localhost:5801 http://localhost:5802 \
  / /about-us /contact-us /blog <one of each collection page type…>
```

Pick one page of every layout: home, each collection index, one item per collection, legal, 404, one service-area page. Skip meta-refresh redirect pages, since they navigate away mid-measurement. Expect `TOTAL: 0 difference(s)`.

- **Popups can race.** The mobile menu (`client:media`) and cookie banner (`client:idle`) each attach a `fixed` dialog to `<body>`, and whichever mounts first comes first in the DOM. The script sorts those dialogs before comparing, so their order doesn't create false diffs. Earlier versions reported 100+ bogus diffs per page from this.
- **Run it twice** if a single page shows a few flipping values, like a footer `margin-top` on 404. Timing noise shows up even when comparing the Astro 6 build against itself.

**8.5 Trackers** — the tracker IDs in the HTML **and** who loads each script:

```sh
node $G/check-trackers.mjs http://localhost:5801 http://localhost:5802
pkill -f "http.server 580[12]"
```

Both columns must match. GTM and GA4 should come from `PARTYTOWN`, and Meta Pixel and chat widgets from `main-thread`, if that's how the site was built.

**Most Greastro sites load trackers only after cookie consent**, and tracker IDs often exist only in Vercel env vars. In that case both columns come back **empty**, which proves nothing. For those sites:

```sh
node $G/check-trackers.mjs --consent http://localhost:5801 http://localhost:5802
```

`--consent` clicks "Accept All" (or sets the consent cookie) before recording. If `.env` has no tracker ids, build both versions with a test id first, e.g. `PUBLIC_GTM_ID=GTM-TEST123 npm run build`, as hymanson-law did.

> Don't judge Partytown by the `<script type>` in the DOM. With requests blocked, Partytown mirrors worker-created scripts as `text/javascript`, which looks exactly like a main-thread fallback but isn't. This produced a false alarm on Koi; the requesting frame is the reliable signal.

**8.6 Type check didn't regress**

```sh
npx astro check 2>&1 | tail -3     # same error count as step 0
```

Koi had 57 errors before and after, all pre-existing. Only line numbers moved.

**8.7 Dev server**

Stop any running dev server, then `npm run dev` and load a few pages. There should be no `Failed to run dependency scan` (§4.5).

> Astro 7 detects when an AI agent starts `astro dev` and runs it in the background. Read its output with `npx astro dev logs`, and stop it with `npx astro dev stop`. Only one dev server can run per project.

**8.8 Preview deploy**

Push a branch and check the Vercel preview in a real browser before merging, especially forms, video, carousels and the chat widget.

---

## 9. Rollout status

A read-only pre-scan on 2026-09-22 ran the Astro 7 compiler and pattern greps against every site, before upgrading any of them.

| Site | Astro now | Compiler errors | Other findings | Needs |
|---|---|---|---|---|
| **KoiRoofingandSolar** | 7.3.4 ✅ | fixed (§4.1, 4.2, 4.5) | §5 serviceLines, §6 `:has`, §3.2 chunks | done — pending commit + preview |
| greastro | 6.4.2 | 0 | `compressHTML` unset | §1–3 — do this first so new sites start on 7 |
| FariasDemolition | 6.4.2 | 0 | `compressHTML` unset | §1–3, verify |
| Koi-Crest-Marketing | 6.4.2 | **1** — §4.3 unclosed `<div>` | `compressHTML` unset | §1–4, verify |
| certified-bag-chasers | 6.4.8 | 0 | `compressHTML` unset | §1–3, verify |
| hydraIV | 6.4.2 | 0 | `compressHTML` unset | §1–3, verify |
| hymanson-law | 6.4.2 | 0 | `compressHTML` unset | §1–3, verify |
| i75-websites | 6.4.3 | **1** — §4.4 curly quotes | `compressHTML` unset | §1–4, check live stars, verify |
| johns-pro-roofing | 6.4.2 | 0 | `compressHTML` unset | §1–3, verify |
| pronto-junk-removal | 6.4.2 | 0 | `compressHTML` unset | §1–3, verify |
| webmaxxers | 6.4.8 | 0 | `compressHTML` unset | §1–3, verify |
| yungskarz | 6.4.2 | 0 | `compressHTML` unset | §1–3, verify |
| griffinswebservices | **5.16.2** | 0 | `compressHTML` unset | **Astro 6 first** ([`ASTRO-6-MIGRATION.md`](ASTRO-6-MIGRATION.md)), then this |

Not Greastro-based, and not scanned: `client project`, `mockups` (Astro 5), `2026_react/chikchak`, `2026_react/night-day`.

The pre-scan only catches what can be found statically. The §5 reference errors only appear when you build, and the §6-style revived rules only show up in §8.4. So every site still needs the full §8 verification.

---

## 10. Per-site checklist

Copy this for each site:

```
[ ] 0  git clean · build · cp -R dist /tmp/<site>-dist-a6 · note astro check count · stop dev server
[ ] 1  npm i astro@^7.3.4 @astrojs/mdx@^8.0.2 @astrojs/react@^7.0.0 @astrojs/sitemap@latest
       @astrojs/partytown@latest @astrojs/check@latest @tailwindcss/vite@^4.3.3 tailwindcss@^4.3.3
[ ] 1  npm dedupe · npm ls vite (all 8.x) · npm audit (0)
[ ] 2  npm install-scripts approve esbuild fsevents @ffmpeg-installer/darwin-arm64 @vercel/speed-insights
[ ] 3  compressHTML: true · rollupOptions→rolldownOptions / manualChunks→codeSplitting (if present)
       · remove stale experimental flags · confirm no src/fetch.ts / remark / rehype
[ ] 4  node ../greastro/scripts/astro7/check-compiler.mjs → 0 problems
[ ] 5  rm -f node_modules/.astro/data-store.json · build · 0 "Invalid content reference"
[ ] 6  grep -rnE ':has\([^)]*:global\(' src → resolve each to what the live site renders
[ ] 8  compare-markup · compare-text · compare-styles (TOTAL 0) · check-trackers · astro check · npm run dev
[ ] 8  update README/AGENTS "Astro 6" mentions · commit · Vercel preview check · merge
```

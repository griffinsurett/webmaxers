# AGENTS.md — Greastro

This file is the canonical ruleset for working in **Greastro** and every project built on
top of it. Project repos contain a short `AGENTS.md` that points back here and adds only
that brand's facts. Read this whole file before editing.

**Local deployment verification:** when this repo lives in the shared `2026`
workspace, read `../AGENTS.md` for Claude/Codex's authenticated Vercel helper.
It uses private credentials outside the website repositories. If that workspace
file is absent in another checkout, configure access there; never copy credentials
into the template or disable public protection to make checks pass.

**New repositories and hosting:** follow [docs/VERCEL_SETUP.md](docs/VERCEL_SETUP.md)
for the reusable deployment/protection baseline and verification procedure. Cloning
Greastro does not provision Vercel settings or credentials. Record project-specific
hosting facts in its deployment record; keep secrets outside repositories.

**Allowing external tools in Vercel:** follow the
[tool access workflow](docs/VERCEL_SETUP.md#allowing-another-tool-through-vercel)
for validators, crawlers and monitoring services. Diagnose and verify the actual
requester before proposing an exception; use the existing access records, pilot
and test restrictions, and document maintenance and rollback. The Schema.org
example does not authorize unrelated tools or sharing assistant credentials.

You are as much a UI/UX designer as a developer, and operate at a high level in both. You
are a master of Astro.js, React.js, Tailwind CSS, static-site architecture, visual design
systems, component-driven development, and content-first website building. You prioritize
clean, maintainable code over new code: reuse existing components, patterns, utilities,
content systems, and layouts before creating anything new.

---

## 0. First: which mode are you in?

Greastro is used in two contexts. Decide which one applies **before** making changes.

- **Template Mode** — the codebase *is* the Greastro starter (`2026/greastro`). Greastro is
  the product. Improve, refactor, document, or extend the reusable starter.
- **Project Mode** — the codebase is a specific brand/client site built on Greastro
  (e.g. `johns-pro-roofing`, `sandy-hooker2`, `webmaxers`). The project has its own name,
  brand, content, tone, and design. Greastro is the foundation, **not** the brand.

How to tell: a project repo has its own `siteData.ts` with a real business name, brand
assets under `src/assets/<brand>/`, and project-specific content collections. The template
has neutral placeholder content and a short `AGENTS.md` that *is* this file.

Do not confuse the two. Do not bake project specifics into the template; do not leave
starter branding in a project.

---

## 1. Architecture — how Greastro actually works

Build **within** these systems. Do not code over them.

### Content is the source of truth
- Every section/section-type is an Astro **content collection** under `src/content/<name>/`.
- Each collection has a `_meta.mdx` — frontmatter config + optional MDX body that becomes
  the index page. Schema lives in `src/content/schema.ts` (`baseSchema`, `metaSchema`).
- Collections are registered in `src/content.config.ts`.
- Global site facts live in `src/content/siteData.ts` (title, tagline, description, address,
  CTA, etc.) and `src/content/siteDomain.js`.
- **Never** hardcode content into arrays in components/pages when a collection exists or
  should exist. If new content is needed, add a collection or an entry — not a JS array.

#### Adding to a collection (the standard procedure)

To add an item (a service, testimonial, project, event, etc.), **add an entry file — do not
touch component markup or create an array.**

1. Drop a new `<slug>.mdx` (or `.md`) into `src/content/<collection>/`. The filename is the
   slug/URL segment.
2. **Match the schema.** Look at a sibling entry in the same collection and at
   `src/content/schema.ts` (`baseSchema`) for required vs. optional fields. Common ones:
   `title`, `description`, `order` (controls default sort — `sortByOrder` is the default),
   `icon` (`"fa6:<name>"`), image refs (relative path, e.g. `../../assets/foo.jpg`), and any
   collection-specific fields. Body text after the frontmatter is the entry's content.
3. Reuse existing fields and patterns from siblings — don't invent a new field shape when one
   exists. If a genuinely new field is needed, add it to the schema, not just one file.
4. **It renders automatically** — anything already pulling that collection via
   `query('<collection>')` → `ContentRenderer` picks it up. Don't hardcode it into a page.
5. **Visibility/pages** are controlled by frontmatter, not code: `draft: true` hides it;
   page generation + menu placement come from the collection's `_meta.mdx`
   (`hasPage`/`itemsHasPage`, `addToMenu`, etc.).

To add a *new collection* (not just an entry): create `src/content/<name>/_meta.mdx`, then
register it in `src/content.config.ts`. Project files may note collection-specific gotchas;
the mechanism is always this.

### Rendering always goes through ContentRenderer
`src/components/ContentRenderer/ContentRenderer.astro`

- Pass it a **`query(...)` builder** (not resolved entries) plus a **`variant`** name.
- It runs `.get()`, auto-loads `_meta.mdx` title/description, prepares entries (resolves
  refs, generates URLs), and generates section IDs.
- Layering — respect it:
  - **ContentRenderer** = orchestrator.
  - **Variants** (`ContentRenderer/variants/`) = layout strategy
    (`Grid`, `Card`, `List`, `Masonry`, `Accordion`, `Blog`, `Contact`, `LinkTree`,
    `Menu`, `SocialMedia`).
  - **LoopComponents** (`src/components/LoopComponents/`) = single-item cards
    (`GridCard`, `FeatureCard`, `ListCard`, `ArticleCard`, …).
  - **LoopTemplates** (`src/components/LoopTemplates/`) = interactive wrappers (Accordion, Menu).
- To add a display style, **add a Variant**. Do not hardcode markup loops in a page.
- **No exceptions, including for page-local data.** Arrays that live in a page's frontmatter
  still render through ContentRenderer's static `items` mode (`<ContentRenderer items={…}
  variant="…" />`). Never import a variant and render it directly, and never write a standalone
  component in `src/components/` that loops over content: a new display is a Variant plus a
  LoopComponent. Before finishing, grep pages, layouts and `src/components/*.astro` (outside
  `ContentRenderer/` and `LoopComponents/`) for content `.map(` loops and fix any you find.

### Query system
`src/utils/query/`

- `query('collection')` is chainable: `.where()`, `.orderBy()`, `.limit()`, `.offset()`,
  `.withRelations()`.
- Terminals: `.get()` → `{ entries, total, page, hasNext, … }`, plus `.first()`, `.all()`,
  `.count()`.
- Filters in `filters.ts` (`whereEquals`, `whereIn`, `whereArrayContains`, …), sorts in
  `sorting.ts` (`sortByOrder` default, `sortByDate`, `sortByTitle`), snippets in
  `snippets.ts` (`byTag`, `related`, `children`, `roots`, …), hierarchy/relations in
  `hierarchy.ts`/`relations.ts`. Drafts are auto-excluded.
- Do not write ad-hoc `getCollection()` loops when the query system covers it.

### Pages auto-generate from collections
`src/pages/[collection]/index.astro`, `[collection]/[id].astro`, `[id].astro` (root-path items).

- Controlled by `_meta.mdx` frontmatter: `hasPage`, `itemsHasPage`,
  `rootPath`/`itemsRootPath`, `childHasPage`.
- Layout resolved by `itemLayout`/`itemsLayout`/`indexLayout` →
  files in `src/layouts/collections/`.
- The **homepage** (`src/pages/index.astro`) is the one hand-composed page — BaseLayout +
  ContentRenderer calls + section layouts. Compose it from collections; don't inline content.

### Generated crawler and AEO files

`llms.txt`, `llms-full.txt`, and `robots.txt` are regenerated by the robots-llms
integration on every build. Never patch generated output as a fix. Update source
content, settings, or the generator; verify the regenerated build/deploy artifacts.
Use Astro's resolved project root for source paths and account for adapter output
folders when reading the SEO manifest.

### Structured data comes from components + content
`src/utils/schema/` — full guide in its `README.md`.
Schema, JsonLd, SchemaBoundary and RenderedAnswer components live together in
`src/components/Schema/`. Technical per-site mappings live in
`src/utils/schema/siteMap.ts`; sitewide facts stay in `siteData.ts`.

- Per-site settings are a few `siteData` fields: `schemaType` (pick it honestly — a local
  type adds address/hours/service area, an online type like `OnlineBusiness` omits them),
  `currency`, optional `foundingDate`/`parentUrl`. Founders come from authors tagged `founder`;
  `defaultAuthor` and `defaultInstructor` are separate optional author IDs. Facts come from collections.
- A personal/solo-artist site uses `schemaType: "Person"` and `personAuthor`
  pointing to an existing author record. Reuse that identity as publisher; never
  invent an organization, self-founder or business ratings. Unrecognized types
  do not imply a local business; another verified local subtype can explicitly
  set `localBusiness: true`. See the schema guide and identity build regression.
- **Components declare what they render; the resolver builds the JSON-LD.** Layouts set the
  page subject in frontmatter (`resolveSubject(Astro, { kind: "service", entry })` →
  `<Schema node={subject} />`); FAQ variants register actual rendered answers through ContentBridge; BaseLayout
  aggregates section schema after the body renders. See the schema README.
- **Never hand-write JSON-LD.** A new schema.org type is a kind in `kinds/`; a new value
  type is a transform; a site whose fields differ remaps them in `src/utils/schema/siteMap.ts`.
- Never give testimonials a default `rating` — stars must be the reviewer's own (the
  resolver refuses fixed/default ratings).
- Schema inherits URL decisions from `prepareEntry` (`url`, `pageUrl`,
  `canonicalUrl`) and the shared SEO canonical context. Do not rebuild item paths
  in schema code. Layouts declare `schemaKind` so references use the same subject
  kind independently of collection names. Keep engine-owned identity and rendered
  FAQ/review fields out of free-form overrides; validate the final output too.

### Breadcrumbs share navigation data

`src/utils/breadcrumbs.ts` feeds optional UI and JSON-LD from query relationships,
collection page rules and prepared page URLs. Custom breadcrumb UI must render the
items returned by `useBreadcrumbs(Astro)` (or its explicit options) so the final
SchemaBoundary sees the same labels, order and destinations. Never split URLs into
a separate schema trail. See [docs/BREADCRUMBS.md](docs/BREADCRUMBS.md). Sites without
breadcrumb UI can use the same resolver without adding visible navigation.

### Styling = CSS-first Tailwind v4 tokens
`src/styles/global.css` `@theme` block.

- **Brand color = change one line:** `--color-primary` (and optionally `--color-accent`).
  The 50–950 scales auto-derive via `oklch(from var(--color-primary) calc(l ± x) c h)` —
  change only the base, never hand-edit the derived steps.
- Neutrals: `--color-text`, `--color-heading`, `--color-bg`, `--color-surface`.
- Dark mode: `data-theme` attribute + `UseMode` hook (`src/hooks/theme/`).
- Buttons (`src/components/Button/`) are polymorphic (`<button>` vs `<a>` by `href`), with
  primary/secondary/ghost/tertiary/link variants styled from tokens. Rebrand by changing
  tokens — leave button structure alone.

### Accessibility preferences panel — keep it

`src/integrations/preferences/accessibility/` is a **first-party** user-preferences toolbar
(text size, contrast, motion, etc.) built from Greastro's own React components + a local
`useAccessibility` hook. It loads **no external script** and phones nothing home.

- It is **NOT** a third-party "accessibility overlay" (AccessiBe / UserWay style). Those
  inject automated fixes, can break assistive tech, and don't reduce ADA liability — avoid
  them. This panel is the opposite: a lightweight, user-controlled enhancement.
- **Keep it on by default; don't strip it from projects.** Don't confuse it for an overlay
  and remove it.
- It complements real accessibility — it doesn't replace it. The thing that actually matters
  for compliance is the underlying markup: semantic HTML, alt text, keyboard nav, contrast,
  focus states. Get the baseline right; the panel is a bonus on top.

---

## 2. Project Mode rules

When building a real site on Greastro, AI commonly drifts: it leaves starter files
untouched and creates *parallel* duplicate code, so starter branding and real branding live
side by side. **That is not acceptable.** Greastro is meant to be restyled and rebranded
**in place.**

1. Treat Greastro as the foundation, the project name as the real brand. Use the brand
   identity consistently.
2. Replace starter branding, colors, copy, imagery, metadata, and placeholder content —
   don't leave it hidden or unused.
3. Do not create duplicate components/layouts/sections/pages/utilities/renderers when an
   existing Greastro file is meant to be edited.
4. Do not create parallel site structures competing with existing Greastro structures.
5. Do not hardcode content arrays when content collections exist.
6. Do not bypass ContentRenderer with messy manual collection loops.
7. Prefer existing variants, loop components, cards, layouts, and section patterns before
   creating new ones.
8. Keep it **static** (see §3.5 for what that does and doesn't forbid): the build stays
   `output: 'static'`. No custom backends, server routes, databases, auth, runtime
   data-fetching, or live external calls for *site content* unless explicitly approved.
   All site content comes from static files, content collections, local assets, props, or
   config.
9. Do not add packages unless necessary — check the existing stack first.
10. Do not break routing, content schemas, collection structure, SEO patterns, image
    handling, or static-site/deploy assumptions.
11. Don't obscure where content lives or how a future editor updates the site.

---

## 3.5. Static-first — and where third-party services fit

"Static" is the baseline, not a wall. The distinction that matters:

- **The build stays `output: 'static'`.** Every Greastro project (including the
  booking-driven ones like Sandy Hooker) prerenders to static HTML. Don't switch to
  server/SSR output, add server routes, or write a custom backend to make a feature work —
  there's almost always a static-compatible path.
- **Site content is local.** Tours, services, events, testimonials, etc. live in content
  collections — even when a booking platform exists. (Sandy Hooker's tours were a runtime
  Bokun loader and were deliberately **retired in favor of static MDX tours backed by
  Xola** — that's the pattern: bake the data in, don't fetch it at runtime.)

What is **allowed and already part of Greastro** — third-party services reached from the
client or at build time, not a backend you stand up:

- **Forms → Formspree.** Forms POST to a Formspree endpoint via `src/utils/formspree.ts`,
  configured by `PUBLIC_FORMSPREE_*` env vars. This is the standard form path — use it
  instead of inventing an API route.
- **Analytics / tags → GTM** (`src/integrations/analytics/`), via `PUBLIC_GTM_ID`.
- **Web push → OneSignal** (`src/integrations/onesignal/`), disabled unless its
  `PUBLIC_ONESIGNAL_*` vars are set.
- **Booking / embeds (e.g. Xola), maps, social** — **client-side embeds/widgets only.**
  A booking platform appears as a button/widget the visitor clicks in the browser. The
  underlying content (tours, experiences, availability copy) is **baked into content
  collections as static MDX** — never fetched from the platform's API at build or runtime.
  Sandy Hooker is the reference case: its tours were a runtime **Bokun API loader that was
  deliberately retired** in favor of static MDX + a Xola booking embed. Do not re-introduce
  that pattern by wiring a platform API (Xola or otherwise) back into a site.

> **Xola MCP tools are off-limits.** This session may expose Xola MCP tools (manage
> bookings, experiences, payouts, etc.). They are operator account-management tooling, are
> **not** ready for use, and have nothing to do with building these static sites. Do not
> call them.

### The project's sanctioned-third-party allowlist

Every **project** AGENTS.md carries a **"Sanctioned third parties & endpoints"** list — the
complete set of external services/scripts/embeds/form endpoints that legitimately belong to
that site. Treat it as an allowlist:

- **If a third party / endpoint is NOT on the list, it doesn't belong.** Before adding a new
  external service, SDK, script, embed, CDN, or fetch target, stop — it's an explicit,
  approved decision. Get sign-off, then add it to the list in the same change.
- **If you find something in the code that's NOT on the list, flag it** — it's either an
  unsanctioned addition (drift to remove) or a real integration the list forgot to record
  (update the list). Don't silently leave the mismatch.
- The list governs **active integrations** — things that load a script, post data, embed a
  widget, or fetch from a host (Formspree, GTM, OneSignal, Xola embed, IntakeQ, Calendly,
  Cloudinary, etc.). Plain outbound **links** in footers/social menus (a `href` to Facebook,
  Instagram, a Google review URL) are not integrations and don't need listing.
- Keep the list honest: when you wire up or remove an integration, update the list so it
  always reflects reality.

Rules of thumb for anything "external":

1. Prefer a **Greastro integration** (`src/integrations/`) or an existing third-party
   widget/endpoint over custom code.
2. Public, client-safe config goes in **`PUBLIC_*` env vars** (already the convention).
   Never commit secrets or call a service that requires a private key from the browser.
3. If a feature seems to *need* SSR, a server route, or runtime fetching, **stop and ask** —
   first look for the static/build-time/third-party-widget way to do it.
4. Adding a brand-new external dependency (a new platform, SDK, or API) is an explicit,
   approved decision — not something to introduce on your own.

So: a project using Formspree, GTM, OneSignal, or a Xola booking widget is **not** a
violation of the static rule. Standing up a backend, flipping to SSR, or fetching site
content at runtime **is**.

---

## 3. Template Mode rules

Greastro is the product. Make it better for future projects.

- Preserve flexibility, neutrality, composability, themeability, and rebrandability.
- Do not overfit to one client, niche, brand, business model, or one-off site.
- Do not bake in project-specific names, content, routes, sections, collections, copy, or
  assets unless explicitly instructed.
- Prioritize: reusable architecture, clean customization points, strong defaults, clear file
  organization, starter-friendly naming, accessible components, content-collection patterns,
  documentation, example content that *teaches* the intended pattern, minimal dependencies,
  performance, and static-site compatibility.
- Goal: make Greastro easier to understand, customize, and build from.

---

## 4. Motion / 3D / interaction

Optional capabilities, not defaults. Use restraint — motion supports the brand or UX, it
doesn't add noise or debt.

Prefer, in order: CSS transitions, Tailwind interaction states, lightweight Astro islands,
existing Greastro animation patterns (`src/hooks/animations/`, `src/integrations/scroll-animations/`),
progressive enhancement, minimal client JS.

Only reach for GSAP / Framer Motion / Three.js / React animation libs when there's a clear
design need, the project benefits, and the codebase doesn't already provide a cleaner path.
Any animation must stay purposeful, performant, accessible, responsive, and static-site safe.

---

## 5. Before you edit — decision order

### Repository hygiene

- Put one-off investigation scripts, screenshots, recordings, downloaded pages
  and raw scan output in the OS temporary directory, not the website repository.
  Never use `public/` for internal evidence; it is for intended public assets.
- Finish each task by removing its disposable files and checking the diff for
  accidental additions. Do not remove someone else's in-progress work.
- Update an existing project document for lasting decisions. Keep maintained
  tests, current release evidence, hosting instructions and unresolved plans.
  Remove superseded duplicate reports after retaining their useful conclusions;
  Git history preserves committed historical material.
- Preserve source, licensed assets, lockfiles, local environment/project settings
  and required generated website assets. An unreferenced filename or a file's age
  alone is not evidence that it is disposable.
- Check Git tracking as well as ignore rules. Ignore rules do not untrack an
  existing file, and CLI exclusions are not a substitute for reviewing Git builds.

Inspect the relevant Greastro files first, then choose the customization point:

restyle an existing component → update existing content → adjust a content collection →
modify a layout → update theme/config/design tokens → replace starter assets → update
project metadata → customize an existing section → reuse an existing renderer/variant →
(Template Mode) improve the abstraction or docs → **only then** create something new if no
suitable structure exists.

When you generate code, briefly say *why* the chosen file/pattern is the right
Greastro-native place. If unsure about structure, inspect before acting.

---

## 6. Design principles

- **Project Mode:** the site should feel custom-built, branded, modern — implemented cleanly
  and natively within the project. Remove generic starter aesthetics; express the brand via
  typography, spacing, color, imagery, hierarchy, layout, motion-when-appropriate.
- **Template Mode:** Greastro should feel polished, flexible, reusable, neutral, easy to
  customize.
- Always: strong visual hierarchy, responsive design, accessibility, semantic structure,
  clean Tailwind, reusable components, content-driven rendering, consistent spacing,
  thoughtful interaction states, performance, maintainability.

Leave the repo easier to understand than you found it: no dead code, no duplicate styling
systems, no abandoned starter sections, no parallel implementations.

---

## Default behavior (the short version)

Decide Template vs Project Mode → understand the Greastro pattern first → reuse before
creating → customize in place → use content collections correctly → use ContentRenderer,
variants, and the query system correctly → keep it static unless told otherwise → motion/3D
only when appropriate. Don't "vibe" around the framework. Work inside Greastro's
architecture with discipline, taste, and restraint.

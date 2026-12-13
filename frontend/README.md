# Greastro

**Griffin's Web Services + React + Astro = Greastro**
A type-safe, enterprise-ready static site generator built on **Astro 7** with a database-like content query system, automatic page generation, hierarchical content relationships, a flexible variant-driven component architecture, and a zero-load user-preferences layer.

[![Built with Astro](https://astro.badg.es/v2/built-with-astro/tiny.svg)](https://astro.build)

> **Status:** Fully migrated and running on **Astro 7.3.4 / React 19 / Tailwind 4**. For the file-by-file migration record and the checklist for porting the Astro 5→6 changes into a forked client project, see [`ASTRO-6-MIGRATION.md`](./ASTRO-6-MIGRATION.md); for the Astro 6→7 upgrade, see [`ASTRO-7-MIGRATION.md`](./ASTRO-7-MIGRATION.md). This README documents how the template works *as it exists today* (post-migration); Astro-6-specific conventions are flagged inline with **`[Astro 6]`**.

---

## Table of Contents

- [Overview](#overview)
- [Mental Model](#mental-model-how-a-page-comes-to-exist)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Content Collections](#content-collections)
  - [Loaders](#loaders-globload--fileload-astro-6)
  - [Schemas](#schemas)
  - [`_meta.mdx` Configuration](#_metamdx-configuration)
  - [The Override Pattern](#the-override-pattern)
  - [PreparedItem & Rendering](#prepareditem--rendering-astro-6)
- [Automatic Page Generation](#automatic-page-generation)
- [The Query System](#the-query-system)
  - [Query Builder API](#query-builder-api)
  - [Filters](#filters)
  - [Sorting](#sorting)
  - [Relations & the Relationship Graph](#relations--the-relationship-graph)
  - [Hierarchy](#hierarchy)
  - [Query Snippets](#query-snippets)
- [The ContentRenderer System](#the-contentrenderer-system)
  - [Variants](#variants)
  - [Creating a Custom Variant](#creating-a-custom-variant)
- [Component Library](#component-library)
  - [Button (polymorphic)](#button-polymorphic)
  - [Icon system](#icon-system)
  - [Forms](#forms)
  - [Pagination](#pagination)
  - [Video](#video)
  - [Modal / ClientOnly](#modal--clientonly)
- [Layout System](#layout-system)
- [SEO & Structured Data](#seo--structured-data)
- [Robots & LLM Discovery Files](#robots--llm-discovery-files)
- [Menu System](#menu-system)
- [Link Tree Page](#link-tree-page)
- [Redirect System](#redirect-system)
- [Image & Background Media](#image--background-media-astro-6)
- [User Preferences System](#user-preferences-system)
  - [Cookie Consent](#cookie-consent)
  - [Multi-Language](#multi-language)
  - [Dark Mode & Accent Color](#dark-mode--accent-color)
  - [Accessibility](#accessibility)
- [Integrations](#integrations)
- [Scroll Animations](#scroll-animations)
- [Custom Client Directives](#custom-client-directives)
- [Configuration & Environment](#configuration--environment)
- [Performance Architecture](#performance-architecture)
- [Astro 6 Conventions Reference](#astro-6-conventions-reference)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)
- [Maintenance](#maintenance)

---

## Overview

Greastro extends Astro's content collections into a small content platform. You author content as MDX/JSON files in `src/content/`, describe each collection's behavior in a single `_meta.mdx` file, and Greastro:

- **generates pages automatically** (collection index pages, item pages, root-level pages) from configuration rather than hand-written routes;
- exposes a **database-like query builder** (`query('blog').where(...).orderBy(...).get()`) with relational and hierarchical traversal built on a relationship graph computed at build time;
- renders any query through a **single `ContentRenderer` component** with swappable layout variants (Grid, Blog, Accordion, …);
- builds **menus, redirects, SEO metadata, `robots.txt`, and `llms.txt`** from the same content;
- ships a **zero-load preferences layer** (consent, translation, theme, accessibility) that costs 0 KB of JavaScript until a user actually interacts with it.

The whole thing prerenders to static HTML (`output: 'static'`), so the runtime cost is whatever interactive islands you opt into.

---

## Mental Model: how a page comes to exist

Understanding this flow makes the rest of the document fall into place:

```
1.  src/content/<collection>/_meta.mdx          ← you configure the collection
        + src/content/<collection>/*.mdx        ← you write items
                     │
2.  src/content.config.ts                       ← defineCollection + loader + schema  [Astro 6]
                     │
3.  Build time:
      • contentScanner reads the filesystem
      • pageGeneration decides which routes exist (hasPage / itemsHasPage / rootPath)
      • query/graph.ts builds the relationship graph
      • redirects collector builds the redirect map → astro.config.mjs
                     │
4.  src/pages/[id].astro,  [collection]/index.astro,  [collection]/[id].astro   [Astro 6: [id] not [slug]]
      • getStaticPaths() emits one route per qualifying item
      • prepareItemPageData() resolves the layout + SEO props + rendered Content
                     │
5.  Layout (CollectionLayout / BlogLayout / custom) wraps BaseLayout
      • BaseLayout → HeadTags (SEO, analytics) + Header + <slot> + Footer + BodyTags
      • SEO.astro writes a per-page entry to dist/__seo/*.json
                     │
6.  Post-build: robots-llms integration reads dist/__seo/*.json
      → emits robots.txt, llms.txt, llms-full.txt
```

Everything below is a detailed expansion of one of these steps.

---

## Getting Started

For a new repository's hosting, protection settings and release checks, follow
[Vercel setup](docs/VERCEL_SETUP.md). Repository creation alone does not configure
the Vercel project or assistant access.

### Prerequisites
- **Node.js 24 LTS** (tested); the installed Astro 7 toolchain requires Node 22.12.0 or newer
- npm / pnpm / yarn

### Installation
```bash
git clone https://github.com/griffinswebservices/greastro.git
cd greastro
npm install
npm run dev          # dev server on http://localhost:9999
```

> The dev server runs on **port 9999** (`server.port` in `astro.config.mjs`), not Astro's default 4321.

### Create your first collection

1. **Create the directory and config:**
```bash
mkdir src/content/products
```
```mdx
---
# src/content/products/_meta.mdx
title: "Products"
description: "Our product catalog"
hasPage: true          # generate /products index page
itemsHasPage: true     # generate a page per product
---
```

2. **Register it** in `src/content.config.ts` (see [Content Collections](#content-collections)):
```ts
"products": defineCollection({
  loader: GlobLoad("products"),
  schema: ({ image }) =>
    baseSchema({ image }).extend({
      price: z.string().optional(),
      features: z.array(z.string()).default([]),
    }),
}),
```

3. **Add an item:**
```mdx
---
# src/content/products/widget-pro.mdx
title: "Widget Pro"
description: "Professional widget for serious users"
price: "$99"
---

The Widget Pro is our flagship product…
```

4. **Display it anywhere:**
```astro
<ContentRenderer query={query('products')} variant="CardVariant" columns={3} />
```

That's the full loop: configure → write → query → render. No route files, no manual data fetching.

---

## Project Structure

```
src/
├── components/
│   ├── Button/               # Polymorphic button system (button vs <a>)
│   ├── ContentRenderer/      # Universal content renderer + variants + ContentBridge
│   ├── Form/                 # Formspree contact/quote forms + multi-step engine
│   ├── LoopComponents/       # Card primitives (GridCard, ArticleCard, ContactCard…)
│   ├── LoopTemplates/        # Accordion + Menu list/dropdown wrappers
│   ├── Menu/                 # Hamburger button + mobile drawer
│   ├── Pagination/           # Query-param pagination (server + client)
│   ├── Video/                # Lazy video player + auto poster thumbnail
│   ├── BackgroundMedia.astro # Responsive raster image/video background  [Astro 6: raster only]
│   ├── Icon.tsx              # Unified icon component (Lucide/FA/SimpleIcons/…)
│   ├── Modal.tsx
│   └── ClientOnly.tsx
├── content/
│   ├── config.ts             # ❌ removed in Astro 6 — see content.config.ts
│   ├── schema.ts             # baseSchema, MenuSchema, MenuItemFields, refSchema
│   ├── siteData.ts           # siteData + ctaData objects
│   ├── siteDomain.js         # SITE_DOMAIN / SITE_URL (single source of truth)
│   └── <collection>/         # _meta.mdx + *.mdx | *.json content
├── content.config.ts         # [Astro 6] collection definitions (was content/config.ts)
├── hooks/
│   ├── theme/UseMode.ts       # theme state + DOM sync + cross-tab
│   ├── interactions/          # click/hover/touch/scroll/pointer/keyboard hooks
│   ├── autoplay/ autoscroll/  # engagement-aware media hooks
│   ├── useLocalStorageState.ts# SSR-safe localStorage hook (foundation of prefs)
│   ├── useCookieStorage.ts useFilter.ts useAccentColor.ts useMotionPreference.ts …
├── integrations/
│   ├── analytics/             # Google Tag Manager (Consent Mode v2)
│   ├── client-directives/     # custom hydration directives (click/hover/scroll/firstInteraction)
│   ├── icons/                 # build-time icon-map generation + runtime loader
│   ├── partytown/             # conditional Partytown (only when needed)
│   ├── preferences/           # consent / language / accessibility / shared UI
│   ├── robots-llms/           # robots.txt + llms.txt + llms-full.txt generation
│   ├── scroll-animations/     # CSS scroll-timeline + IntersectionObserver fallback
│   ├── onesignal/             # web push (consent-gated)
│   └── IntHeadScripts / IntBodyScripts / IntFooterScripts.astro   # injection points
├── layouts/
│   ├── BaseLayout.astro        # root HTML document
│   ├── HeadTags / BodyTags / Header / Footer / Theme / SEO.astro
│   ├── FrontPageHero / SecondaryHero.astro
│   ├── PreferencesLayout.astro # mounts consent/language/a11y/theme UI
│   └── collections/            # CollectionLayout, BlogLayout, *IndexLayout, LegalLayout + helpers
├── pages/
│   ├── index.astro
│   ├── [id].astro              # [Astro 6] root-level item pages (was [slug].astro)
│   ├── [collection]/index.astro
│   ├── [collection]/[id].astro # [Astro 6] collection item pages (was [slug].astro)
│   ├── links.astro             # Linktree-style page
│   └── 404.astro
├── utils/
│   ├── query/                  # query builder, filters, sorting, graph, relations, hierarchy, snippets
│   ├── collections/            # core, meta, prepare, index
│   ├── filesystem/             # contentScanner, frontmatter parser, pageLogic
│   ├── loaders/                # loaderUtils (GlobLoad/FileLoad), MenuItemsLoader
│   ├── pages/                  # pageGeneration, pageRules, pagination
│   ├── redirects/              # collector, pathAliasCollector, validation
│   ├── links/linkBehavior.ts   # URL building per item (standard/root/prefixed/field/none)
│   ├── seo.ts content.ts images.ts string.ts tree.ts idRegistry.ts storage.ts cookies.ts theme.ts …
└── styles/
    ├── global.css  legal.css  system.css
```

---

## Content Collections

Collections live in `src/content/<name>/`. A collection is a directory of items plus a `_meta.mdx` config file. Items are **MDX** (file-based, via `GlobLoad`) or **JSON** (data, via `FileLoad`).

All collections are registered in **`src/content.config.ts`**.

> **`[Astro 6]` Config file location.** Astro 6 looks for `src/content.config.ts` (project-root-relative to `src/`), **not** the old `src/content/config.ts`. The old path triggers a legacy warning and an auto-generation fallback. The file was moved and every importer updated (`@/content/config` → `@/content.config`), including a sneaky *dynamic* import in `src/utils/query/graph.ts`.

### Loaders (`GlobLoad` / `FileLoad`) `[Astro 6]`

Astro 6 requires every `defineCollection` to declare an explicit `loader:`. The directory-convention auto-detection from older Astro is gone. Greastro wraps the two loaders it needs in `src/utils/loaders/loaderUtils.ts`:

```ts
import { glob as astroGlob, file as astroFile } from "astro/loaders";

// MDX-based collections — note the _*.{md,mdx} exclusion
export const GlobLoad = (collection: string) =>
  astroGlob({
    pattern: ["**/*.{md,mdx}", "!**/_*.{md,mdx}"],
    base: `./src/content/${collection}`,
  });

// JSON-based collections
export const FileLoad = (collection: string, filename: string) =>
  astroFile(`src/content/${collection}/${filename}`);
```

> **`[Astro 6]` `_meta.mdx` exclusion.** Astro 6's `glob()` loader does **not** auto-exclude underscore-prefixed files the way the legacy system did. The negation pattern `"!**/_*.{md,mdx}"` is what keeps `_meta.mdx` out of the collection's *entries* (its frontmatter is still read separately as configuration). Every `GlobLoad` call carries this exclusion.

Usage in `content.config.ts`:

```ts
"blog": defineCollection({
  loader: GlobLoad("blog"),
  schema: ({ image }) =>
    baseSchema({ image }).extend({
      author: refSchema("authors"),
      tags: z.array(z.string()).default([]),
      readingTime: z.number().optional(),
    }),
}),

"menus": defineCollection({
  loader: FileLoad("menus", "menus.json"),
  schema: MenuSchema,
}),

"menu-items": defineCollection({
  loader: MenuItemsLoader(),   // bespoke loader, see Menu System
  schema: MenuItemFields,
}),
```

The collections that ship with the template: `menus`, `menu-items`, `contact-us`, `social-media`, `legal`, `about-us`, `blog`, `authors`, `services`, `testimonials`, `projects`, `faq`.

### Schemas

`src/content/schema.ts` defines `baseSchema({ image })` — the shared field set every collection extends — plus `MenuSchema`, `MenuItemFields`, and `refSchema(...)`.

> **`[Astro 6]` `z` import source.** `import { z } from "astro:content"` is deprecated in Astro 6 (removed in Astro 7). `z` now comes from **`astro/zod`**, while `reference` and the `CollectionKey` type still come from `astro:content`:
> ```ts
> import { z } from "astro/zod";
> import { reference, type CollectionKey } from "astro:content";
> ```
> This split was applied to `schema.ts`, `utils/query/schema.ts`, and `utils/collections/meta.ts`.

`baseSchema` provides (authoritative list in `schema.ts`): `title` (required), `description`, `featuredImage` + `bannerImage` (validated `image()`), `icon`, `heading`, `tags` (default `[]`), `publishDate` (string→`Date` coerced), `draft` (default `false`), `order` (default `0`), `parent` (self-reference for hierarchy), the page/URL overrides `hasPage` / `childHasPage` / `rootPath` / `itemLayout` / `linkBehavior`, `addToMenu`, `redirectFrom`, `seo`, and `llms`. (Note: the OG/Twitter image lives under `seo.ogImage` / `seo.twitterImage`, not at the top level; `robots` is set via `seo.robots`.) Each collection extends `baseSchema` with its own fields:

```ts
"testimonials": defineCollection({
  loader: GlobLoad("testimonials"),
  schema: ({ image }) =>
    baseSchema({ image }).extend({
      role: z.string(),
      company: z.string().optional(),
      rating: z.number().min(1).max(5).default(5),
    }),
}),
```

`refSchema("authors")` (and the lower-level `reference()` from `astro:content`) declares a typed cross-collection reference, which the [relationship graph](#relations--the-relationship-graph) later resolves.

### `_meta.mdx` Configuration

Every collection has one `_meta.mdx`. Its **frontmatter configures the collection**; its **body becomes the index-page content** (rendered above/instead of the default grid on `/collection`).

```mdx
---
# src/content/blog/_meta.mdx
title: "Blog"
description: "Latest articles"
featuredImage: "./hero.jpg"      # hero image for the /blog index page

hasPage: true                    # generate the /blog index page
itemsHasPage: true               # generate a page per blog post
itemsLayout: "BlogLayout"        # which layout wraps each post page
itemsRootPath: false             # items live at /blog/<id>, not /<id>

itemsAddToMenu:                  # auto-add every item to a menu
  - menu: "main-menu"

llms:
  addToLLMs: true                # include the /blog index in llms.txt
  itemsAddToLLMs: false          # exclude individual posts

seo:
  metaTitle: "The Greastro Blog"
---

Optional MDX shown on the /blog index page, above the post grid.
```

**Field reference** (collection-level fields in `_meta.mdx`; `items*` variants set the default for every item in the collection):

| Field | Controls |
|---|---|
| `title`, `description` | Display name + description (used in SEO and headings) |
| `featuredImage` | Hero image for the collection index page |
| `hasPage` | Generate the `/[collection]` **index** page (default `true`) |
| `itemsHasPage` | Generate a page for **each item** (default `true`) |
| `itemsChildHasPage` | Default `hasPage` for items that *have* a parent |
| `indexLayout` | Layout for the collection **index** page (default `CollectionIndexLayout.astro`) |
| `itemsLayout` | Layout wrapping each **item** page (default `CollectionLayout.astro`; e.g. `"BlogLayout"`) |
| `itemsRootPath` | If `true`, items render at `/<id>` instead of `/[collection]/<id>` |
| `itemsLinkBehavior` | Default URL strategy for items (`standard`/`root`/`prefixed`/`field`/`none`) |
| `itemsAddToMenu` | Auto-add every item to one or more menus |
| `order` | Sort weight for the collection itself (in menus, listings) |
| `redirectFrom` | Legacy path(s) that 301 to the collection index |
| `seo` | SEO overrides for the index page |
| `llms.addToLLMs` / `llms.itemsAddToLLMs` | Include/exclude the index page / items from `llms.txt` |

**Item-level frontmatter** can set any of the non-`items*` equivalents (`hasPage`, `rootPath`, `linkBehavior`, `addToMenu`, `redirectFrom`, `seo`, `robots`, `llms.addToLLMs`, `order`, `parent`, `itemLayout`) to override the collection default for that one item.

### The Override Pattern

Greastro resolves several behaviors through a fixed precedence chain — **item wins over collection wins over system default**:

```
hasPage:       Item.hasPage  →  Parent.childHasPage  →  Meta.itemsChildHasPage  →  Meta.itemsHasPage  →  true
rootPath:      Item.rootPath  →  Meta.itemsRootPath  →  false
linkBehavior:  Item.linkBehavior  →  Meta.itemsLinkBehavior  →  "standard"
layout:        Item.itemLayout  →  Meta.itemsLayout  →  CollectionLayout.astro
SEO:           { ...Meta.seo, ...Item.seo }     (item keys overwrite collection keys)
addToLLMs:     Item.llms.addToLLMs  →  Meta.llms.itemsAddToLLMs  →  true
```

This is implemented in `src/utils/collections/meta.ts` and `src/utils/pages/pageRules.ts` (pure data logic) and consumed by the page-generation and layout code.

### PreparedItem & Rendering `[Astro 6]`

`src/utils/collections/prepare.ts` turns a raw `CollectionEntry` into a **`PreparedItem`** — the normalized shape the content pipeline and `ContentRenderer` consume.

> **`[Astro 6]` `slug` → `id`.** `CollectionEntry.slug` was removed in Astro 6; `CollectionEntry.id` is the identifier. Accordingly, `PreparedItem`'s `slug` field was renamed to **`id`**, and the old `getItemKey()` compatibility shim (which tried `.slug` then `.id`) was **deleted** — `entry.id` is now used directly everywhere. When porting a forked project, grep for `getItemKey`, `entry.slug`, and `.slug` on entry objects until they return nothing (the migration doc lists every call site).

> **`[Astro 6]` rendering.** `entry.render()` was removed. The standalone `render()` imported from `astro:content` is the replacement. `prepare.ts` stores a lazy closure so downstream components (e.g. `ContentBridge.astro`) can still call `item.render()`:
> ```ts
> import { render as renderEntry } from "astro:content";
> const hasBody = "body" in entry;
> const renderFn = hasBody ? () => renderEntry(entry as any) : undefined;
> ```
> No rendering happens during preparation — content renders only when actually displayed.

---

## Automatic Page Generation

Greastro emits routes from three page files. There are **no per-collection route files** — these three handle everything via `getStaticPaths()`:

| Route file | Emits | Driven by |
|---|---|---|
| `src/pages/[collection]/index.astro` | `/blog`, `/services`, … | `hasPage` on each collection's `_meta.mdx` |
| `src/pages/[collection]/[id].astro` `[Astro 6]` | `/blog/<id>` | `itemsHasPage` + `rootPath:false` |
| `src/pages/[id].astro` `[Astro 6]` | `/<id>` (root-level) | `itemsHasPage` + `rootPath:true` |

> **`[Astro 6]` route param renamed `[slug]` → `[id]`.** With `CollectionEntry.slug` gone, the dynamic-segment files were renamed `[slug].astro` → `[id].astro` and `[collection]/[slug].astro` → `[collection]/[id].astro`, and the path-building helpers' `slug` params renamed to `id`. The bracket filename is a Vite/Astro convention, so the rename is cosmetic — but it removes the misleading holdover.

`src/utils/pages/pageGeneration.ts` and its `pageGeneration/` helpers do the work:

- `generateItemPaths(filter, buildParams)` — generic engine: scans content, filters items, builds `{ params, props }`.
- `collectionIndexHelpers.ts` — builds index-page paths for collections with `hasPage:true`.
- `itemPageHelpers.ts` — `prepareItemPageData()` resolves: which layout, the SEO props (`buildItemSEOProps`), and the rendered `Content` component (via the standalone `renderEntry`).

Routing decision per item: `rootPath` (resolved through the override chain) chooses **root-level** vs **collection-level**; `hasPage`/`itemsHasPage` decide whether the item gets a page at all. The same `rootPath` decision drives the **path-alias redirects** (see [Redirect System](#redirect-system)) so the *other* URL form 301s to the canonical one.

---

## The Query System

`src/utils/query/` is a fluent, type-safe, lazy query builder over content collections — think "a tiny in-memory ORM that runs at build time." Import everything from the barrel:

```ts
import {
  query, find, findWhere, findAll,
  whereEquals, whereArrayContains, whereAfter, and, or, not,
  sortByDate, sortByOrder, sortByTitle, sortByMultiple,
  getChildren, getTree, getBreadcrumbs, getRelations, related, byTag,
} from "@/utils/query";
```

> **Design note.** Every `astro:content` import inside the query system is a **dynamic `await import('astro:content')`**, never a top-level import. This avoids circular dependencies and makes the builder safe to call from MDX. Entry loading goes through `getPublishedCollection()`, which excludes `draft: true` entries automatically. `[Astro 6]` benign warnings about dynamic imports of `astro:content` are expected during build.

### Query Builder API

`query(collection)` returns a `Query<T>` builder. Chainable methods return `this`; terminal methods are `async`.

**Chainable:**

| Method | Effect |
|---|---|
| `.from(collection \| collection[])` | Set the collection(s). Multiple → union query. |
| `.where(filterFn)` | Add a filter. Multiple `.where()` are **AND**-ed. |
| `.whereAll(...filterFns)` | Add several filters at once (AND). |
| `.orderBy(sortFn \| {field,direction})` | Add a sort. Multiple sorts apply in order (tie-break). |
| `.limit(n)` / `.offset(n)` | Pagination window (applied after filter+sort). |
| `.withRelations(true, maxDepth?)` | Populate `result.relations` (a `Map<"collection:id", RelationMap>`). |

**Terminal:**

| Method | Returns |
|---|---|
| `.get()` | `QueryResult<T>` — `{ entries, total, page?, pageSize?, hasNext?, hasPrev?, relations? }` |
| `.all()` | `CollectionEntry<T>[]` — ignores limit/offset, raw array |
| `.first()` | `CollectionEntry<T> \| undefined` |
| `.count()` | `number` (the `total` before pagination) |

**Shorthand factories:** `find(collection, id)`, `findWhere(collection, filterFn)`, `findAll(collection, filterFn?)`.

```ts
const posts = await query('blog')
  .where(whereEquals('status', 'published'))
  .where(whereAfter('publishDate', '2024-01-01'))
  .orderBy(sortByDate('publishDate', 'desc'))
  .limit(10)
  .get();

posts.entries;   // CollectionEntry<'blog'>[]
posts.total;     // total matching before .limit()
posts.hasNext;   // pagination metadata
```

**Execution pipeline:** load published entries → apply filters → apply sort (defaults to `sortByOrder()` if none given) → slice for pagination → (optionally) build relation maps for the page.

### Filters

All filters are `FilterFn<T> = (entry) => boolean`, operating on `entry.data`:

| Function | Matches |
|---|---|
| `whereEquals(field, value)` | `data[field] === value` |
| `whereExists(field)` | field is defined & non-null |
| `whereIn(field, values[])` | `values.includes(data[field])` |
| `whereContains(field, substr, caseSensitive?)` | string field contains substring |
| `whereStartsWith(field, prefix, caseSensitive?)` | string field starts with prefix |
| `whereGreaterThan / whereLessThan(field, n)` | numeric comparison |
| `whereBetween(field, min, max)` | numeric range |
| `whereAfter / whereBefore(field, date)` | date comparison |
| `whereArrayContains(field, value)` | array field includes value (or string field equals it) |
| `whereArrayContainsAny(field, values[])` | array field includes **any** of the values |
| `whereNoParent(field='parent')` | entry has no parent (root) |

**Combinators:** `and(...fns)`, `or(...fns)`, `not(fn)`.

```ts
const recentFeatured = await query('blog')
  .where(and(
    whereArrayContains('tags', 'featured'),
    whereAfter('publishDate', '2024-01-01'),
    or(whereEquals('lang', 'en'), whereExists('translation')),
  ))
  .all();
```

### Sorting

`SortFn<T> = (a, b) => number`:

| Function | Behavior |
|---|---|
| `sortBy(field, dir='asc')` | generic; string→`localeCompare`, date→timestamp, number→numeric; nulls to end |
| `sortByDate(field='publishDate', dir='desc')` | date sort, newest-first default |
| `sortByTitle(dir='asc')` | alphabetical by `title` |
| `sortByOrder(dir='asc')` | by `order` field — **the default sort** when none specified |
| `sortByMultiple(...fns)` | apply in order; later fns break ties |

You may also pass a config object: `.orderBy({ field: 'publishDate', direction: 'desc' })`.

### Relations & the Relationship Graph

Greastro builds a **relationship graph** of the whole content set (`src/utils/query/graph.ts`) and caches it. The graph resolves:

- **`reference`** — A references B (from a `refSchema`/`reference()` field)
- **`referenced-by`** — the reverse edge (B is referenced by A)
- **`parent` / `child` / `sibling`** — hierarchy from the `parent` field (multi-parent supported)
- **`ancestor` / `descendant`** — transitive hierarchy, with `depth`
- **`indirect`** — multi-hop (A → B → C), with `depth` and the collection `path`

Build phases: (1) load entries & index by collection; (2) walk reference fields, add forward+reverse edges; (3) build hierarchy + compute ancestors/descendants/siblings/`depth`/`isRoot`/`isLeaf`; (4) BFS indirect relations up to `maxIndirectDepth` (default 3, cycle-guarded). The graph is cached by a key combining `collections | indirect | depth`; clear it with `clearGraphCache()`.

Per-entry result shape (`RelationMap`): `references`, `referencedBy`, `parent`, `parents`, `children`, `siblings`, `ancestors`, `descendants`, `indirect`, plus metadata `depth`, `hasChildren`, `isRoot`, `isLeaf`.

**High-level relation API** (`relations.ts`):

```ts
// what this entry points at
await getReferencedEntries('blog', 'my-post', { field: 'author', resolve: true });
// what points at this entry
await getReferencingEntries('authors', 'jane-doe', { fromCollection: 'blog', resolve: true });
// both directions (+ optional indirect)
await getAllRelatedEntries('blog', 'my-post', { includeIndirect: true, maxDepth: 2, resolve: true });
```

`resolve: true` lazily loads each related entry (via `getEntry`) onto `relation.entry`. Or attach `.withRelations(true)` to a query and read `result.relations.get('blog:my-post')`.

### Hierarchy

`src/utils/query/hierarchy.ts` turns the `parent` field into navigable trees:

```ts
getParent(collection, id, resolve?)
getChildren(collection, id, { resolve?, recursive?, maxDepth? })
getSiblings(collection, id, resolve?)
getAncestors(collection, id, { resolve?, includeRoot? })   // each has .depth
getDescendants(collection, id, { resolve?, maxDepth? })
getRoots(collection, resolve?)        // top-level entries
getLeaves(collection)                 // entries with no children
getTree(collection, id, maxDepth=Infinity)   // → TreeNode { entry, children[], depth, hasChildren, isLeaf }
getBreadcrumbs(collection, id, resolve?)      // root → … → current
isAncestorOf / isDescendantOf / getLevel
```

```yaml
# parent/child via frontmatter
---
title: "Frontend Development"
parent: "web-development"   # references the parent item's id
order: 1
---
```
```ts
const tree = await getTree('services', 'web-development', 3);
const crumbs = await getBreadcrumbs('docs', 'env-vars'); // [docs-root, getting-started, configuration, env-vars]
```

### Query Snippets

`src/utils/query/snippets.ts` packages common patterns (each returns a `Query` you can keep chaining):

| Snippet | Purpose |
|---|---|
| `byTag(collection, tags, limit?)` | filter by one or more tags |
| `byItemKeys(collection, keys)` | fetch by id list, **preserving key order** (great for pinned/hero items) |
| `roots(collection)` / `leaves(collection)` | top / bottom of a hierarchy |
| `children(collection, parentId)` | direct children query |
| `parent(collection, childOrId)` | the parent of an item |
| `siblings(collection, item)` | same-parent items |
| `related(collection, field, targetId)` | items whose `field` references `targetId` |
| `relatedRoots(collection, field, targetId)` | as above but root-level only |
| `withReferencesTo(collection, field)` | items that have any reference in `field` |

```ts
const caps = await related('capabilities', 'solutions', 'blogs').all();
const heroes = await byItemKeys('projects', ['flagship', 'runner-up']).all();
```

---

## The ContentRenderer System

`ContentRenderer` is the single component you use to display any query. You give it a `query` (a builder or a resolved array) and a `variant`, and it handles fetching, metadata, IDs, and rendering.

```astro
---
import ContentRenderer from "@/components/ContentRenderer/ContentRenderer.astro";
import { query } from "@/utils/query";
---

<ContentRenderer query={query('services')}            variant="GridVariant" columns={3} />
<ContentRenderer query={query('blog').limit(5)}       variant="BlogVariant" />
<ContentRenderer query={query('faq')}                 variant="AccordionVariant" />
```

**Core props** (`ContentRenderer.types.ts`):

| Prop | Meaning |
|---|---|
| `query` | A `Query` builder (resolved internally) **or** a pre-fetched entry array |
| `variant` | Which variant component renders the entries (default `GridVariant`) |
| `columns` | Column count for grid-like variants (1–6 depending on variant) |
| `title`, `description` | Optional section heading/intro |
| `id` | Section id; auto-generated & de-duplicated via the scoped id registry if omitted |
| plus variant-specific props | passed through to the chosen variant |

Internally it resolves the query, derives metadata (single-collection vs multi-collection), assigns a unique section id, and renders the chosen variant. Item bodies render lazily through **`ContentBridge.astro`**, which calls the `render()` closure set up in `prepare.ts` `[Astro 6]`.

### Variants

`src/components/ContentRenderer/variants/`. Each implements `BaseVariantProps` (`{ entries, title?, description?, id? }`) plus its own props.

| Variant | Layout | Notable props |
|---|---|---|
| `GridVariant` | Responsive grid | `columns` (1–6) |
| `ListVariant` | Vertical stack of horizontal cards | — |
| `CardVariant` | Feature/showcase cards with hover | `columns` (1–4) |
| `BlogVariant` | Article cards w/ author, date, tags | `columns` (1–3) |
| `MasonryVariant` | Pinterest-style columns (`react-masonry-css`) | `columns` |
| `AccordionVariant` | Collapsible Q&A; lazy bodies via ContentBridge | — |
| `ContactVariant` | Contact-info cards (+ optional embedded form) | — |
| `SocialMediaVariant` | Social icon row/grid | layout opts |
| `MenuVariant` | Navigation menu (desktop + mobile) | `mode="responsive"` |
| `LinkTreeVariant` | Full-width link cards for `/links` | — |

The card primitives the variants compose live in `src/components/LoopComponents/` (`GridCard`, `FeatureCard`, `ArticleCard`, `MasonryCard`, `ContactCard`, `SocialIcon`, `Menu/MenuItem`), and the wrappers in `src/components/LoopTemplates/` (`Accordion`, `Menu/MenuList`, `Menu/MenuDropdown`).

### Creating a Custom Variant

```astro
---
// src/components/ContentRenderer/variants/CustomVariant.astro
import type { BaseVariantProps } from "../ContentRenderer.types";

interface Props extends BaseVariantProps {
  customProp?: string;
}
const { entries, title, description, customProp } = Astro.props;
---
<section>
  {title && <h2>{title}</h2>}
  {description && <p>{description}</p>}
  <div class="custom-layout">
    {entries.map((entry) => (
      <article>
        <h3>{entry.data.title}</h3>
        <p>{entry.data.description}</p>
      </article>
    ))}
  </div>
</section>
```
Then use `variant="CustomVariant"`. (Wire it into the variant resolver if the project uses an explicit map.)

---

## Component Library

### Button (polymorphic)

`src/components/Button/Button.tsx` renders **`<a>` when `href` is present, `<button>` otherwise**, with a TypeScript discriminated union enforcing the right props per mode. Five visual variants: `PrimaryButton`, `SecondaryButton`, `GhostButton`, `TertiaryButton`, `LinkButton`. Integrates the [Icon system](#icon-system) with a size map.

```tsx
<Button href="/contact-us" variant="primary" icon="lu:arrow-right">Get Started</Button>
<Button variant="ghost" onClick={openModal}>Open</Button>
```

### Icon system

`src/components/Icon.tsx` is a unified icon component backed by **`react-icons`**, with a build-time generated map (`src/integrations/icons/utils/iconMap.generated.ts`, regenerated by `npm run generate:icons`).

- **String form with library prefix:** `"lu:search"` (Lucide), `"fa:github"` / `fa6-solid`, `"si:react"` (Simple Icons), plus Feather, Bootstrap, Ant, Material — any installed `react-icons` pack.
- **Emoji:** `"🔍"`.
- **Object form:** `{ type: 'svg' | 'emoji' | 'text' | 'src', value }`.
- **Size map:** `sm 16 · md 20 · lg 24 · xl 32 · 2xl 40 · 3xl 48`.
- **A11y:** `aria-label` (or `aria-hidden` when decorative).

### Forms

`src/components/Form/` — a Formspree-backed system with a multi-step engine:

- `FormWrapper.tsx` + `FormContext.tsx` — submission state, validation, multi-step orchestration.
- Inputs: `Input`, `Textarea`, `Checkbox`, `Select`. Messages: `Success`, `Error`, `Loading`.
- Step components: `FormStep`, `FormStepIndicator`, `FormNavigation`; `MultiStepQuoteForm.tsx`.
- Prebuilt forms: `forms/ContactForm.astro` (uses `PUBLIC_FORMSPREE_CONTACT_ID`), `forms/QuoteForm.astro` (uses `PUBLIC_FORMSPREE_QUOTE_ID`); both fall back to `PUBLIC_FORMSPREE_ID`.

> Native form submission is used (not AJAX) to avoid reCAPTCHA issues. `vercel.json` CSP must allow `https://formspree.io` in **both** `connect-src` and `form-action`.

### Pagination

`src/components/Pagination/QueryParamPagination.astro` + `queryParamPagination.client.ts` — **query-param based** (`?page=2`). The server component renders links/controls with data attributes; the tiny client script handles navigation. Used by `BlogIndexLayout` (10 items/page).

### Video

`src/components/Video/` — lazy video player (`Video.astro` + `Video.tsx`) that auto-generates a poster thumbnail from a video frame, lazy-loads via `IntersectionObserver` (sets `src` from `data-video-src` on viewport entry), and integrates with the scroll-animation system (`lazyVideoScrollAnimationPlugin.ts`). Thumbnail generation helpers in `src/utils/videoThumbnails.ts` (build-time, uses `@ffmpeg-installer/ffmpeg`).

### Modal / ClientOnly

- `Modal.tsx` — portal-based modal with focus management; used by the hamburger drawer and preference panels.
- `ClientOnly.tsx` — SSR-safety wrapper that renders children only in the browser.

---

## Layout System

`BaseLayout.astro` is the root document. It accepts arbitrary SEO props (spread) and composes:

```
<head>: Theme (favicons + theme bootstrap) · SEO.astro · HeadTags (→ IntHeadScripts)
<body>: Header · BodyTags (→ IntBodyScripts) · <main #app> <slot/> </main> · Footer
```

The `#app` wrapper uses `flex flex-col min-h-screen` with `Footer` pinned via `mt-auto` (sticky footer regardless of content height). `HeadTags`/`BodyTags` are thin injection points so third-party scripts never clutter `BaseLayout`.

**Collection layout selection** (`layouts/collections/helpers/layoutUtils.ts`) follows the override chain: item `itemLayout` → `_meta.itemsLayout` → default `CollectionLayout.astro`. Layouts are resolved with `import.meta.glob('../*.astro', { eager: true })`, so any `.astro` file in `layouts/collections/` is addressable by name.

Shipped layouts:

| Layout | Used for |
|---|---|
| `CollectionLayout.astro` | default item page |
| `BlogLayout.astro` | blog post page (featured image above content) |
| `CollectionIndexLayout.astro` | collection index; renders `_meta.mdx` body or a default grid |
| `BlogIndexLayout.astro` | blog index w/ pagination + recent-posts sidebar + async author resolution |
| `LegalLayout.astro` | legal docs (`prose` styling, last-updated/effective dates) |

**Heroes:** `FrontPageHero.astro` (full-width, CTAs, `minHeight` default `95vh`, `aboveTheFold` LCP flag) and `SecondaryHero.astro` (inner pages, default `60vh`, optional eyebrow + date/author/reading-time metadata). Both feed `BackgroundMedia`.

> **`[Astro 6]` hero backgrounds are `.jpg`, not `.svg`.** The default hero background imports were switched from `background.svg` to `background.jpg` because Astro 6 disables SVG through `getImage()` (see below).

---

## SEO & Structured Data

`src/layouts/SEO.astro` (props built by `src/utils/seo.ts`) emits, for every page:

- `<title>` / `<meta description>` with a fallback chain: `seo.metaTitle` → base prop + ` | siteData.title` → site defaults.
- **Open Graph** (`og:title/description/image/type`) and **Twitter Card** (`summary_large_image` default), each cascading from `seo.*` → OG → base.
- **Canonical URL** (`trailingSlash: 'never'` is honored).
- **JSON-LD**: schema type is `Article` when `publishDate` is present, else `WebSite`; includes `publisher`, `author` (Person/Organization), `datePublished`/`dateModified`, `mainEntityOfPage`.

`buildItemSEOProps(item, collectionMeta)` resolves the author name (async, from the `authors` collection), merges `{ ...collectionMeta.seo, ...item.seo }`, and computes the effective `addToLLMs`.

### The SEO manifest

During a non-dev build, `SEO.astro` writes **one JSON file per page** to `dist/__seo/` (`{ path, title, description, robots, addToLLMs }`). This manifest is the single source of truth the robots/LLM generator reads — so **a page only appears in `robots.txt`/`llms.txt` if it rendered through the standard layout/SEO flow.**

---

## Robots & LLM Discovery Files

`src/integrations/robots-llms/robots-llms.integration.ts` is an Astro integration that, on build completion, reads `dist/__seo/*.json` and emits three files:

- **`robots.txt`** — sitemap reference, blocks `/404` by default, optional per-bot blocks and query-URL blocking.
- **`llms.txt`** — compact Markdown index of public pages grouped by section.
- **`llms-full.txt`** — long-form export with collection summaries + item content for LLM ingestion.

**Per-page control** via frontmatter:

```yaml
seo:
  robots: "noindex, nofollow"   # also excludes the page from llms.txt / llms-full.txt
```
```yaml
llms:
  addToLLMs: true        # collection index
  itemsAddToLLMs: false  # individual items
```

Rules: `noindex` pages are dropped from the LLM indexes; `addToLLMs` defaults to `true`; collection `_meta.mdx` controls both the index and its items, and items can override.

Optional integration config:
```ts
robotsLlmsIntegration({
  disallow: ['/admin', '/staging'],
  blockBots: ['GPTBot', 'CCBot'],
  blockQueryUrls: true,
});
```

---

## Menu System

Menus are content, not config. Two collections drive them:

- **`menus`** (`menus.json`) — menu definitions.
- **`menu-items`** (`menu-items.json` + frontmatter contributions) — items, loaded by the bespoke **`MenuItemsLoader`** (`src/utils/loaders/MenuItemsLoader.ts`).

`MenuItemsLoader` merges items from multiple sources in stages: base JSON → items contributed by collection/item `addToMenu` frontmatter → `itemsAddToMenu` bulk contributions. It resolves `parent` references (multi-pass, with circular-reference detection) and determines each item's URL from `hasPage` / `rootPath` / `linkBehavior`.

**Adding items to a menu** via frontmatter:
```yaml
addToMenu:
  menu: "main-menu"     # or { id: "main-menu" }
  parent: "services"    # optional parent (nesting)
  order: 10
  title: "Override"     # optional label override
  openInNewTab: true
```

**Semantic IDs:** menu item ids are generated from titles via `slugify` + `SimpleIdRegistry` (`src/utils/idRegistry.ts`), which guarantees uniqueness (`base`, `base-1`, `base-2`, …) and prevents collisions.

`src/utils/menuQueries.ts` (`buildMenuTree`, `getMenuWithTree`) queries `menu-items` by menu, builds the hierarchy via `buildTree` (`src/utils/tree.ts`), and sorts recursively by `order`. Rendered through `MenuVariant` / the `Menu` components (`HamburgerButton`, `HamburgerMenuDrawer`, `MobileMenuItem` for the responsive drawer).

---

## Link Tree Page

`src/pages/links.astro` is a mobile-first Linktree-style page at `/links`. It renders `menu-items` filtered to the `links-menu` (sorted by `order`) through `LinkTreeVariant` — full-width cards with icons and external-link indicators. It sets `addToLLMs={false}` so it stays out of the LLM indexes.

---

## Redirect System

`src/utils/redirects/` collects redirects at build time; `astro.config.mjs` calls `await buildRedirectConfig()` and passes the result to `redirects`. Two sources:

1. **Manual** (`collector.ts`) — `redirectFrom` frontmatter on a collection or item:
   ```yaml
   redirectFrom: "/old-path"     # or an array
   ```
   Target is computed from `rootPath` (`/<id>` vs `/<collection>/<id>`).

2. **Path-alias** (`pathAliasCollector.ts`) — automatic bidirectional canonicalization. For each item with a page: if `rootPath:true`, `/<collection>/<id>` → `/<id>`; if `rootPath:false`, `/<id>` → `/<collection>/<id>`. This guarantees both URL forms resolve, with one canonical destination.

**Validation** (`validation.ts`, sharing `pathValidation.ts`) blocks the build on: external URLs / protocol handlers (`javascript:`, `data:`, …) / XSS characters, self-redirects, and circular chains (`A→B→C→A`). Conflicting duplicate sources error; manual redirects overriding a path alias warn (manual wins).

---

## Image & Background Media `[Astro 6]`

`src/components/BackgroundMedia.astro` is the responsive background image/video pipeline (the **only** component calling `getImage()` directly). It emits a `<picture>` with mobile/tablet/desktop WebP sources, quality tuned by position (lower for above-the-fold LCP, higher below), and `loading`/`fetchpriority`/`decoding` derived from the `aboveTheFold`/`priority` flags.

> **`[Astro 6]` raster-only — no SVG through `getImage()`.** Astro 6 disables SVG processing in the image service by default; passing an SVG throws `UnsupportedImageFormat` at runtime. The old SVG-bypass code and the `isSvgSource`/`resolveSrcString` helpers in `src/utils/images.ts` were **removed**, and all background/featured `background.svg` references were switched to `background.jpg`. **Rule going forward: never pass an SVG as `src` to `BackgroundMedia`** — use JPG/PNG/WebP. (To display an SVG elsewhere, use a plain `<img>`/inline SVG, not the image service.)

`src/utils/images.ts` keeps the safe helpers: `getImageUrl(img, fallback)` (unwraps `ImageMetadata`/nested `{src}`), `resolveImageMetadata`, and cropped-preview generation for portfolio thumbnails.

---

## User Preferences System

Four subsystems (consent, language, theme, accessibility) share one architecture: **inline detection script (no flicker) → localStorage/cookie persistence → cross-tab sync → lazy-loaded UI that ships 0 KB until used.** Mounted via `src/layouts/PreferencesLayout.astro`. The foundation hook is `src/hooks/useLocalStorageState.ts` (SSR-safe, cross-tab, validation), with pure helpers in `src/utils/storage.ts` and `src/utils/cookies.ts`.

**Storage keys at a glance:**

| Key | Store | Purpose |
|---|---|---|
| `cookie-consent` | cookie (365d, Secure, SameSite=Strict) | consent categories (JSON) |
| `user-language` | localStorage | language code (`"es"`, `"zh-CN"`, …) |
| `googtrans` | cookie | Google Translate (`/en/<code>`) |
| `user-a11y-prefs` | localStorage | full accessibility object (JSON) |
| `theme` | localStorage | `"light"` / `"dark"` (default dark) |
| `accent` | localStorage | accent CSS var or hex |

### Cookie Consent

GDPR/CCPA consent (`integrations/preferences/consent/`). Categories: **necessary, functional, performance, targeting**. Pure logic in `core/utils/consent.ts` (`getConsent`, `hasConsentFor`, `hasDoNotTrack`, `optOutOfSale`) works in SSR and browser. **Script gating:** third-party `<script>`s are written as `type="text/plain"` with `data-consent="<category>"`; `core/scripts/scriptManager.ts` enables them when consent is granted, and a `consent-changed` event fires on updates. The `useConsent()` hook re-applies on change. Zero-load: a tiny inline check skips banner hydration for users who've already consented.

### Multi-Language

`integrations/preferences/language/`. Stores the chosen language in `user-language`; sets the `googtrans` cookie for the Google path. **Native-first:** uses the browser **Translator API** where available (no consent needed), falling back to **Google Translate** — and the Google fallback is **gated by functional-cookie consent**. `LanguageDetectionScript` runs in `<head>` to pick up browser/stored language with an English fallback; `TranslationLoader` is a ~2 KB stub that pulls the full script on demand; a `MutationObserver` translates content added after load. Add languages in `core/utils/languages.ts`.

### Dark Mode & Accent Color

`UseMode` (`src/hooks/theme/UseMode.ts`) reads/writes `theme`, sets `data-theme` + `color-scheme` on `<html>`, updates `<meta name="theme-color">`, and syncs across tabs. An inline `is:inline` bootstrap (in `Theme.astro`) applies the stored theme **before** paint to prevent flash. CSS is driven by `[data-theme]` + CSS variables in `styles/global.css`. `useAccentColor` sets `--color-accent` from the `accent` key.

```tsx
const [isLight, setIsLight] = UseMode();
<button onClick={() => setIsLight(!isLight)}>{isLight ? 'Dark' : 'Light'}</button>
```

### Accessibility

`integrations/preferences/accessibility/`. One JSON blob in `user-a11y-prefs`, four groups:

- **Text:** font size, line height, letter/word spacing, alignment, weight, dyslexia-friendly font.
- **Visual:** link/title highlight, high contrast, saturation (normal/low/high/monochrome), big cursor, focus indicator.
- **Reading aids:** reading guide (line), reading mask (focus window), reduced motion / pause animations.
- **Content:** hide images (replaced with alt-text placeholders via `MutationObserver`), mute sounds.

Applied as `data-a11y-*` attributes + CSS variables (`--a11y-font-size`, `--a11y-line-height`, `--a11y-animation-duration`, mask `--cursor-x/y`) on `<html>`. Two-phase init: inline script blocks FOUC, deferred script wires listeners. `useAccessibility()` exposes `preferences` / `setPreferences` / `resetPreferences`. 0 KB until the panel is opened (`AccessibilityButton client:idle`).

---

## Integrations

`astro.config.mjs` `integrations` array (order matters):

```ts
integrations: [
  clientDirectivesIntegration(),   // custom client:* hydration directives
  iconGeneratorIntegration(),      // build-time icon map generation
  mdx(),
  react(),                         // [Astro 6] no `include` filter — see below
  sitemap(),
  conditionalPartytown(),          // loads Partytown only when a partytown script exists
  robotsLlmsIntegration(),         // robots.txt + llms.txt + llms-full.txt
]
```

> **`[Astro 6]` `react()` has no `include` filter.** `@astrojs/react` 5 (shipped with Astro 6) no longer needs an `include` glob. The old narrow filter caused files outside its patterns (e.g. hooks under `src/integrations/`) to load React **outside** the renderer context — producing duplicate React instances and "Invalid hook call" errors. The fix is simply `react()`.

Other wired integrations:

- **Google Tag Manager** (`analytics/GoogleTagManager.astro`) — **Consent Mode v2**: denies all by default, maps cookie categories → GTM consent (`functional`→functionality/personalization, `performance`→analytics, `targeting`→ad\_\*), updates on `consent-changed`. The GTM `<script>` is `type="text/plain" data-consent="performance"`.
- **OneSignal** (`onesignal/OneSignalPush.astro`) — web push, gated on `targeting` consent; needs `PUBLIC_ONESIGNAL_APP_ID` + `PUBLIC_ONESIGNAL_SAFARI_WEB_ID` and the worker files in `public/`.
- **Partytown** (`partytown/PartytownLoader.astro`) — loads only if a `script[type="text/partytown"]` exists; runs third-party scripts off the main thread. CSP needs `worker-src 'self' blob:`.
- **Script bundles** — `IntHeadScripts` (GTM, OneSignal, consent/a11y/language detection), `IntBodyScripts` (TranslationLoader, Vercel Analytics + Speed Insights, Partytown loader), `IntFooterScripts` (extension point).

---

## Scroll Animations

`src/integrations/scroll-animations/` provides two paths, auto-selected:

- **CSS-only (zero JS)** via `data-animate-css="fade-in-up"` using native scroll-driven animations (Chrome 115+/Safari 17.5+/Edge 115+). Ranges: default `0–30%`, delayed `20–50%`, cover `0–100%`, contain, exit. Stagger via `staggeredCSSAnimationProps()`; custom ranges via `--animation-range-start/end`.
- **JS fallback** via `data-animate="fade-in-up"` using the `IntersectionObserver` in `observer.ts` (options: `once`, `delay`, `threshold`, `rootMargin`, directional exit).

The `plugin-registry.ts` lets features (like lazy video) hook into the observer. Prop builders live in `props.ts`.

---

## Custom Client Directives

`src/integrations/client-directives/` registers fine-grained hydration triggers beyond Astro's built-ins, via `clientDirectivesIntegration()`:

| Directive | Hydrates when… |
|---|---|
| `client:firstInteraction` | first scroll / click / touch / keypress (most aggressive deferral) |
| `client:scroll={{ threshold: 100 }}` | the page scrolls past a pixel threshold |
| `client:hover` | the target is hovered/focused (`selector`, `events`, `once`, `includeFocus`) |
| `client:click` | the target is clicked — the original event is cloned & **replayed** after hydration |

Shared helpers handle event matching, hydration control, and the click-handler registry (`shared/`).

```astro
<HeavyWidget client:firstInteraction />
<MapEmbed     client:scroll={{ threshold: 400 }} />
<Tooltip      client:hover />
```

---

## Configuration & Environment

### Site identity
`src/content/siteDomain.js` is the single source of truth for the domain:
```js
export const SITE_DOMAIN = "greastro.com";
export const SITE_URL = `https://${SITE_DOMAIN}`;
```
`src/content/siteData.ts` consumes it for site-wide data + the default CTA:
```ts
import { SITE_DOMAIN, SITE_URL } from "./siteDomain.js";
export const siteData = {
  title: "Greastro",
  legalName: "Greastro LLC",
  tagline: "Build fast. Stay typesafe. Ship with confidence.",
  description: "Finest Typesafe Static Sites with Astro…",
  domain: SITE_DOMAIN, url: SITE_URL,
  location: "New Jersey, USA",
  address: "123 Main St, Springfield, NJ 07081",
};
export const ctaData = { text: "Get Started with Greastro", link: "/contact-us" };
```

### `astro.config.mjs` essentials
`site: SITE_URL` · `trailingSlash: 'never'` · `output: 'static'` · `server.port: 9999` · `compressHTML: true` · `build.inlineStylesheets: 'always'` · Tailwind 4 via `@tailwindcss/vite` · custom Rolldown `manualChunks` (as a `codeSplitting` group)/`assetFileNames` (`vite.chunks.js`) · `redirects` from `buildRedirectConfig()`.

### `tsconfig.json`
Extends `astro/tsconfigs/strict`; path alias `@/* → src/*`; `jsx: react-jsx`, `jsxImportSource: react`.

### `vercel.json` (security headers)
Strict CSP (`default-src 'none'`, allowing Google Translate + `formspree.io` in `connect-src`/`form-action`, `worker-src 'self' blob:` for Partytown), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, HSTS (2 yr, preload), restrictive `Permissions-Policy`, and a dedicated relaxed CSP block for the Partytown sandbox route.

### Environment variables
```env
PUBLIC_FORMSPREE_CONTACT_ID=your_contact_form_id
PUBLIC_FORMSPREE_QUOTE_ID=your_quote_form_id
PUBLIC_FORMSPREE_ID=your_default_form_id   # fallback for the above
PUBLIC_GTM_ID=GTM-XXXXXXX
PUBLIC_ONESIGNAL_APP_ID=...                # if using web push
PUBLIC_ONESIGNAL_SAFARI_WEB_ID=...
```

---

## Performance Architecture

- **Static-first:** `output: 'static'`; every page prerenders.
- **Zero-load preferences:** consent banner, translation, accessibility, push all ship 0 KB until first use; returning, already-consented users load nothing.
- **Inline detection scripts:** theme/language/a11y applied `is:inline` before paint — no flash.
- **Granular hydration:** built-in `client:visible`/`idle`/`load` plus the custom `client:firstInteraction`/`scroll`/`hover`/`click` directives.
- **Image pipeline:** responsive WebP `<picture>`, LCP-tuned quality, lazy below the fold.
- **Build splitting:** custom `manualChunks`, CSS code-split + esbuild-minified, small assets inlined (`assetsInlineLimit: 10240`), `compressHTML`.

Typical Lighthouse: Performance 95–100 · Accessibility 90–100 · Best Practices 95–100 · SEO 90–100.

---

## Astro 6 Conventions Reference

A quick consolidated list of the Astro-6-specific rules this template now follows (full record in [`ASTRO-6-MIGRATION.md`](./ASTRO-6-MIGRATION.md)):

1. **Config file:** `src/content.config.ts` (not `src/content/config.ts`); import via `@/content.config`.
2. **Explicit loaders:** every `defineCollection` has a `loader:` (`GlobLoad`/`FileLoad`); `glob()` patterns must exclude `_*` files explicitly (`"!**/_*.{md,mdx}"`).
3. **`z` from `astro/zod`** (not `astro:content`); `reference`/`CollectionKey` stay in `astro:content`.
4. **No `entry.render()`** — use the standalone `render()` from `astro:content` (Greastro wraps it in a lazy closure in `prepare.ts`).
5. **No `entry.slug`** — use `entry.id`. `PreparedItem.slug` → `.id`; the `getItemKey` shim is deleted.
6. **Route params `[id]`** not `[slug]`.
7. **`react()` with no `include` filter.**
8. **No SVG through `getImage()`** — raster backgrounds only.

When porting a forked client project, the migration doc provides a grep-driven checklist for each of these.

---

## Scripts

```bash
# Development
npm run dev                     # dev server (port 9999)
npx astro dev --host            # expose on the network

# Production
npm run build                   # build → dist/ (also emits robots.txt / llms*.txt)
npm run preview                 # preview the production build

# Utilities
npm run generate:icons          # regenerate the icon map (node generate-icon-map.mjs)
npm run astro -- check          # Astro + TypeScript checks
npm run astro -- sync           # regenerate content/collection types

# Maintenance
rm -rf .astro node_modules/.astro dist   # clear caches
```

---

## Troubleshooting

**Types out of sync** → `npm run astro -- sync`.

**Build cache issues** → `rm -rf .astro node_modules/.astro dist && npm install && npm run build`.

**Query returns nothing** → check the collection name and `hasPage`/`itemsHasPage` in `_meta.mdx`; ensure items have frontmatter; clear cache and rebuild. Remember `draft: true` items are excluded.

**Menu items missing** → verify `addToMenu.menu` matches a `menus.json` id; ensure any referenced `parent` exists; check loader warnings.

**Dark mode flash** → confirm the `Theme.astro` inline bootstrap runs and `UseMode` sets `data-theme` on `<html>`.

**Translation not working** → clear `localStorage`; check the Translator API / Google Translate console errors; confirm the language exists in `languages.ts`; check the `googtrans` cookie and functional consent.

**`UnsupportedImageFormat` at runtime** `[Astro 6]` → an SVG was passed to `BackgroundMedia`/`getImage()`. Switch it to a raster image.

**"Invalid hook call" at runtime** `[Astro 6]` → a leftover `include` filter on `react()` in `astro.config.mjs`; remove it.

**`getEntryBySlug`/`entry.render`/`entry.slug` errors after an upgrade** → see [`ASTRO-6-MIGRATION.md`](./ASTRO-6-MIGRATION.md) and `MAINTENANCE.md`.

---

## Maintenance

See **[`MAINTENANCE.md`](./MAINTENANCE.md)** for the update schedule, dependency risk matrix, testing checklist, rollback procedures, and performance budget.

---

## Credits

Built with [Astro 7](https://astro.build) · [React 19](https://react.dev) · [Tailwind CSS 4](https://tailwindcss.com) · [Zod](https://zod.dev) (via `astro/zod`) · [react-icons](https://react-icons.github.io/react-icons/).

**Made with ❤️ by [Griffin's Web Services](https://griffinswebservices.com)** — MIT License (see [LICENSE](./LICENSE)).

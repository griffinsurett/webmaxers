# Schema integration: cross-project drift audit

Source audit: 2026-09-28. No production code changed during this audit.

**Implementation update, 2026-09-29:** the findings below record the original
audit, not the current completion status. The shared schema path has since been
ported to all nine standalone sites. Koi's 126 JSON FAQs are now MDX, CBC authors
are JSON with their existing biography preserved, and rating/default-founder,
rendered-answer and layout-wiring adapters have been applied. See the
[standalone rollout checkpoint](../SCHEMA_INTEGRATION_PLAN.md#standalone-rollout-checkpoint--2026-09-29)
for exact checks and remaining gates. I-75 remains on hold and Koi Crest excluded.

## Scope

Template: Greastro. Active Greastro projects inspected: I-75 (CPA, CMA, EA,
hub), John's Pro Roofing, Koi Roofing and Solar, Farias Demolition, Griffin's
Web Services, Hymanson Law, Yungskarz, Webmaxxers, HydraIV, and Certified Bag
Chasers. Certified Bag Chasers was missed by the earlier JSON-author inventory;
this audit explicitly includes it.

Koi Crest is excluded from migration/work. Archived `no-longer/` and
`2025-leftover/` projects, React-only projects, applications, and mockups are not
rollout targets. A broad discovery search surfaced an excluded Koi Crest match;
it was not used for a finding or modification.

This is an audit of schema-relevant source paths, not a claim to have validated
every component, route, or generated graph. Pattern searches identify candidates;
findings below distinguish inspected behavior from follow-up validation.

## Blocking findings

### 1. Defaults manufacture review ratings before the resolver sees them

Evidence:

- `FariasDemolition/src/content.config.ts:113`
- `KoiRoofingandSolar/src/content.config.ts:315`
- `hydraIV/src/content.config.ts:211`
- `i75-websites/sites/cpa/src/content.config.ts:317`
- I-75 CMA/EA `src/content.config.ts:316`

These schemas default missing `rating` to 5. Koi Roofing's
`src/components/LoopComponents/TestimonialCard.astro:51` and HydraIV's equivalent
card also default the displayed rating to 5.

Impact: a resolver that rejects fixed/default schema mappings cannot distinguish
an actual rating from a default already inserted by collection parsing.

Preparation: make ratings optional at their source, preserve explicit ratings,
and update cards to omit stars when absent. Verify existing source ratings rather
than treating all explicit historical values as proven reviews. Do this before
review-schema migration, with visual checks because star display can change.

### 2. Matching utilities do not mean matching integration

Greastro's core identity, resolver, section kinds, and Schema component were
byte-identical in seven standalone projects in the initial audit. However:

- `griffinswebservices/src/layouts/SEO.astro` emits its older inline
  `structuredData` rather than invoking the installed identity builders.
- `hydraIV/src/layouts/SEO.astro` uses older inline output and lacks the common
  resolver/identity implementation.
- I-75 main uses `organization.ts`, `courseSchema.ts`, `faqSchema.ts`, and
  `reviewSchema.ts`, with inline SEO output and separate variant emitters.
- Webmaxxers and Certified Bag Chasers do invoke common identity builders in
  their SEO layout. They are not equivalent to Griffin's just because some
  utilities match.

Preparation: inventory live call sites, not just copied utility files. Install
an adapter in the actual layout and remove its previous emitter in the same
change. Revise the earlier pilot assumption: Griffin's has useful real author
content but needs SEO wiring work before it is a representative integrated pilot.

### 3. Author storage and identity content vary

- Most inspected author collections use `FileLoad(..., "authors.json")`.
- Certified Bag Chasers uses `GlobLoad("authors")` and
  `src/content/authors/arold-norelus.mdx`. Its content identifies Arold as founder,
  but the earlier JSON-only tagging pass did not tag him. Its siteData still
  names him as founder. This is a preparation gap, not an unknown founder fact.
- I-75 repeats Darius in three JSON files; the hub has no authors registration.
  The approved shared-author composition has not yet been implemented.
- John's, Farias, Hymanson, Yungskarz, and HydraIV retain Jane Doe placeholders.
- Hymanson's `src/content/schemaMap.ts` separately embeds Gerald S. Hymanson as
  founder, contradicting the tagged placeholder author.
- Yungskarz's `src/content/siteData.ts` still contains `legalName: "Greastro LLC"`.

Preparation: query the loaded authors collection regardless of JSON/MDX storage.
The collection API should remain storage-independent. Subsequent user direction explicitly requests converting Certified Bag Chasers authors to JSON; preserve its full rendered biography during that conversion. Correct
verified identity content before enabling tag discovery. Preserve explicit blog
authors; don't infer new authorship from founder tags.

### 4. Relationships must be typed before reverse lookup works

`greastro/src/utils/query/schema.ts` discovers references shaped as
`{ collection, id }`, including arrays. `graph.ts` builds forward and reverse
edges from those parsed fields. A plain string association is not automatically
a graph relationship merely because it resembles a slug.

I-75 already declares `author`, `categories`, `parts`, `specials`, and `pricing`
with `refSchema` in its CPA collection config. Preserve these pathways.

Preparation: check each intended instructor/reviewed-item relationship in the
collection schema and parsed entries. Use existing reference fields or extend
them through the existing reference helpers. Do not bolt on reverse-lookup scans
in schema code. A relationship to a service for display does not necessarily mean
that service is the reviewed subject.

## Shared template problems, not individual-site drift

### 5. Visual variants currently decide semantics too broadly

`greastro/src/components/ContentRenderer/variants/AccordionVariant.astro`
defaults `schema` to `faq`, even though an accordion can render other content.
`src/utils/schema/kinds/sections.ts` attaches reviews to `locals.schemaSubject`
or the business, irrespective of an explicit reviewed-item relationship.

Preparation: pass collection/semantic context through ContentRenderer and use
actual content relationships. Do not require editors to remember a schema opt-out
for every non-FAQ accordion or turn a general testimonial into a course review.

### 6. Dedupe currently discards later sections

`src/utils/schema/resolve.ts` claims a locals key and skips subsequent matches;
section kinds use one FAQ key and one review key per subject.

Preparation: replace skip-first behavior with deliberate aggregation in the
section slice. Verify nested and repeated sections, conflicting question answers,
and duplicate carousel cards. Do not use module-level state.

### 7. Prepared content is raw MDX, not the final answer

`src/utils/collections/prepare.ts` exposes raw `entry.body` as `content` and a lazy
render closure. `ContentBridge.astro` performs actual rendering later. Schema
text conversion cannot safely assume the raw body equals displayed prose.

Preparation: obtain answer/review text through the existing render boundary,
retaining meaningful content while omitting imports and executable MDX syntax.
Do not trigger a second unrelated rendering pass or replace long answers with
short descriptions. Validate simple Markdown and component-based MDX cases.

### 8. Serialization is not script-safe yet

The common `src/components/JsonLd.astro` writes `JSON.stringify(schema)` through
`set:html`; several SEO layouts bypass it with equivalent inline output.

Preparation: use one tested script-safe serializer, including a closing-script
payload case, and migrate inline emitters to it. Valid JSON alone does not ensure
safe embedding inside HTML.

### 9. Price conversion is narrower than future site coverage

`greastro/src/utils/schema/transforms.ts:parsePrice` strips nonnumeric characters
and accepts only positive values. It excludes zero/free prices and can interpret
ranges or other textual pricing incorrectly rather than rejecting ambiguity.

Preparation: prefer existing structured pricing data, distinguish zero from
missing, and decline ambiguous text. Document monthly billing versus access
length as distinct concepts. This is necessary for broad template coverage, not
an excuse to rework every project's pricing UI.

## Rendering paths needing adapters

- **Webmaxxers:** `src/components/TestimonialCarousel/TestimonialCarousel.astro`
  reads testimonials with `getCollection`, manually filters drafts/sorts, prepares
  images, and passes a separate serialized shape to React. This bypasses the
  standard ContentRenderer path, although it does explicitly exclude drafts.
  Reuse existing query/preparation helpers and register schema from the exact
  displayed items; keep its design and carousel. Do not add another schema query.
- **Griffin's / Webmaxxers:** menu/link variants query social-media directly.
  Review these when connecting identity profiles, but don't classify every raw
  getCollection call as a bug. A direct collection read inside collection plumbing
  is normal; duplicate filtering/preparation in display components is the concern.
- **Hymanson:** served-state utility and contact form query custom collections.
  Its routed `AreasOfPracticeLayout.astro` already resolves the Service subject.
  Preserve that route boundary and verify visibility policies for raw reads.
- **John's:** `ServicePageLayout.astro` owns schema while content may invoke visual
  layouts in MDX. Preserve this separation; wiring both layers would duplicate
  subjects. Multiple testimonial variants already emit schema.
- **Koi Roofing:** its testimonial carousel repeats items for animation but emits
  from `safeItems` before duplication. Preserve that distinction so animation
  copies never inflate review counts.
- **I-75:** both standard and marquee testimonials emit reviews; pricing and FAQ
  variants emit FAQs. `PartPricingLayout.astro` has separate conditional rendering
  branches with course emission: two call sites alone do not prove duplication.
  Validate actual generated pages before changing this behavior.

## Intentional differences to preserve

- Koi Roofing's hierarchical service areas, place builders, JSON content scanner
  fixes, business hours sourced from siteData, and custom business mappings.
  Flattening its 577 location entries into a template-style list would regress it.
- Hymanson's `where-we-serve` / `areas-of-practice` collections and explicit
  suppression of placeholder social profiles.
- Certified Bag Chasers' product-page layout and author biography content. Its MDX
  author loader was intentional, but the user subsequently selected JSON storage;
  preserve content and UI while changing that storage path.
- Project branding, visual variants, route choices, and site-specific content
  fields are not themselves DRY violations. Supply mappings/adapters where they
  preserve one source of truth.

## Site readiness summary

| Project | Preparation needed before relevant schema rollout |
| --- | --- |
| Greastro | Fix common semantics, serialization, founder lookup, section lifecycle, and conversion gaps. |
| I-75 four sites | Shared authors/hub registration, active-site settings, old emitter migration, rating defaults, explicit relationship handling. |
| John's Pro Roofing | Replace placeholder author; preserve routed subject wrapper and testimonial variants. |
| Koi Roofing and Solar | Remove rating defaults safely; preserve hierarchy/mappings and animation deduplication. |
| Farias Demolition | Replace placeholder author and remove rating default; retain collection-based content. |
| Griffin's Web Services | Wire its installed identity system into the actual SEO layout; preserve real author and explicit defaults. |
| Hymanson Law | Consolidate verified founder into authors; remove conflicting placeholder/hardcoded founder; retain custom collections. |
| Yungskarz | Correct starter legal identity/author before business/founder rollout. |
| Webmaxxers | Adapt custom testimonial renderer; retire siteData founder only after replacement; verify brand/company identity. |
| HydraIV | Migrate legacy SEO pipeline, verify business fields, replace placeholder author, remove rating defaults. |
| Certified Bag Chasers | Convert author to JSON per user direction; preserve biography/body and product integration; tag verified founder; retire old founder setting after migration. |

## Order of repair and verification

1. Correct source identity and fabricated-default risks on each pilot before
   enabling the corresponding schema types.
2. Implement shared-author and active-site prerequisites without changing visible
   content or URLs.
3. Harden serialization and wire identity through actual layouts.
4. Prove collection/emission lifecycle, answer extraction, and section semantics.
5. Adapt custom renderers using existing queries and resolved relations; migrate
   offering/review logic with explicit subject and pricing behavior.
6. Compare generated HTML and JSON-LD across representative routes: homepage,
   article, service/course/product, FAQ/contact, paginated content, and custom
   location pages. Include missing fields, drafts, repeated sections, MDX authors,
   shared overrides, and multiple sites built together.

No broad layout rewrite is justified by this audit. Shared fixes belong upstream;
site adapters should preserve project-specific content and design. Record and
compare the shared-file revision during rollout so copied core code cannot
silently diverge again.

## Limits / remaining checks

No full multi-project build, browser review, or Google/Schema.org validation was
run for this read-only source audit. Route filters need execution-level checks
before alleging draft leakage; existing direct getCollection calls alone do not
prove it. Complete emitter coverage and loader watch behavior must be verified
per migrated site. Working trees may change between chats, so recheck touched
files before implementation rather than treating hashes as permanent guarantees.


## Revision policy and current preparation direction

The plan's “Pre-schema preparation — revised user direction” section supersedes
conflicting storage recommendations here. Findings must be reverified against
current files and actual output before edits. Record confirmed, intentional,
already fixed, and not-reproduced cases separately. Preserve testimonial UI while
reusing preparation utilities; convert Certified Bag Chasers authors to JSON
without losing MDX body content; remove manufactured ratings and consolidate
verified identities. Unknown business facts must not be guessed. No code was
changed in this documentation revision.

## Confirmed setup defect: enabled but undeveloped author pages

The user identified I-75's generated Darius page as a title/description-only
page with no developed author-page content. Author metadata enabled both index
and detail routes despite that missing experience. This was a page-generation
configuration defect, not a need to build new author pages for schema.

Fix applied: Greastro and I-75 CPA/CMA/EA authors metadata now sets `hasPage: false`
and `itemsHasPage: false`. Template and all four I-75 builds passed; generated
author routes were absent. Author records remain usable for bylines, references,
and Person nodes. Other sites have not had their author routes disabled blindly.

Setup rule: data/reference collections should not generate public pages unless
the site intentionally supplies a useful page experience. Inspect both collection
and item flags, plus entry overrides, when preparing a new site. Author pages
can be enabled later when designed; they are not prerequisites for Person schema.

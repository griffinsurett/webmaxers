# Greastro schema integration plan

## Current scope and I75 deployment authorization — 2026-09-30

The user confirmed **no HydraIV; Yungskarz is the final standalone site**.
Griffin's Web Services, Koi Crest and archived projects remain excluded.
The user approved I75 implementation and local testing, then explicitly authorized
trying deployment of the I75 changes. This supersedes the earlier manual-deployment
hold. Deploy and verify CPA, CMA, EA and the hub using their existing Vercel projects;
preserve hosting protections and the existing server/hybrid build configuration.
Earlier implementation/deployment holds below are historical.

**Current release status:** I75 commit `32832f9` is pushed to main and deployed
through the existing Git integration. CPA, CMA, EA and the hub are all Ready.
All 92 live schema pages match local output; schema/breadcrumb audits, 24 generated
files, runtime routes, expected author 404s and 20 additional protection/redirect/
media checks pass. Public CPA FAQ expansion and its new-tab reference link pass
in Chrome Incognito. Other live visual checks remain pending after the user
switched Chrome to their own work. Hosting/protection settings are unchanged.
The earlier CMA hold and CLI upload blocker are resolved through this release.
See I75's migration record for full evidence and remaining limitations.

### After-rollout checklist — architecture review, 2026-09-30

The user asked to defer the following review findings to this checklist while
continuing the I75 deployment. These are unresolved, not newly implemented fixes.
Reproduce against current source before changing the shared template; carry verified
fixes to affected sites without overwriting their content, UI or publication policies.

- [ ] **Reviewer identity:** replace the template's author → company → title fallback
  with explicit reviewer identity shared by UI/schema. The existing Greastro build
  wrongly describes TechCorp Solutions as a Person. Missing names must not become
  companies/headlines; I75 already adapts its displayed reviewer names.
- [ ] **FAQ HTML conversion:** fix reproduced double-escaping of `&amp;` in link
  attributes and lost separators between div/table/block content. Add regression
  cases for entities, tables, adjacent blocks, links and rendered MDX.
- [ ] **Ratings and aggregate visibility:** define the review population and make
  emitted aggregates match a visible aggregate score/count. Avoid silently treating
  page-specific featured subsets as an overall business rating. Resolve fractional
  rating mismatch (template card rounds 4.5 to five while schema retains 4.5).
  Preserve genuine ratings and the prohibition on fabricated defaults.
- [ ] **Override/collector contracts:** later section build callbacks/`extra` are
  currently discarded; section entry additions can be accepted then ignored by
  builders; property-order-only differences can trigger false section conflicts.
  Define override scope and merge rules, reject unsupported settings and compare
  normalized data. Do not regress later-section item aggregation.
- [ ] **Page/entity graph:** give page nodes stable identities and connect the
  resolved Course/Service/Product through the page's mainEntity. Review shared
  identity/conflict registration across SEO, item and section construction paths.
  Multiple JSON-LD blocks alone are not the defect.
- [ ] **Semantic type discovery:** decouple reference target semantics from loading
  Astro layout modules. Reuse one content/page declaration in both layouts and
  reference resolution. Cover conditional/mixed layouts: I75 PartPricingLayout
  exports course but emits it only for part entries, not all pricing entries.
- [ ] **Existing publication/query rules:** schema's raw draft gate conflicts with
  I75's active-campaign publication policy. Inherit the existing policy. Also isolate
  PartPricingLayout's `.limit(2)` preview: `.all()` clears pagination for schema,
  while the reused UI query remains limited. Add a three-plan regression; current
  content did not demonstrate that conditional mismatch.
- [ ] **One resolved site identity:** business and review adapters must consume the
  same company facts rather than independently restating them. Keep company and
  website-brand identity distinct. Move schema logo/social-image setup out of
  hardcoded SEO imports into existing central site/brand configuration.
- [ ] **Validation and release gates:** strengthen typed mapping/transform contracts,
  vocabulary/property-shape checks and reporting of dropped nodes. The focused
  runtime validator accepts an unknown type and an empty Course provider. Eight
  existing unit tests passed despite reproduced edge cases. Add a standard template
  verification command and automated enforcement; preserve honest typecheck
  baselines instead of treating unrelated pre-existing errors as passing checks.
- [ ] **Rendering lifecycle and repeated work:** retain the useful request-local
  boundary, but test hydration, nested/repeated boundaries, request isolation and
  Astro upgrades. Whole-body slot rendering buffers HTML; no measured performance
  regression was established. Pass known route entries to breadcrumbs instead of
  repeatedly rediscovering them where possible.
- [ ] **Future coverage and distribution:** registry currently has service, course,
  product, faq and reviews, with identity/page types handled separately. Finish
  prioritized video/event/music/other real use cases, independent modification
  dates, available author profile/image data, explicit billing semantics and the
  planned setup capability selection/pruning. Add a small versioned sync manifest
  and compatibility checks for copied template code; avoid an unnecessary packaging
  rewrite. Course/Product kinds still require layout wiring.
- [ ] **Current SEO/AEO expectations:** update the obsolete Course info comment and
  distinguish Schema.org validity from Google eligibility and measured outcomes.
  Google retired Course info in 2025 and FAQ rich results from May 7, 2026. Its AI
  features do not require a special Schema.org type. Keep useful semantic markup
  without promising retired rich results or automatic AEO gains.

References: [Course info retirement](https://developers.google.com/search/blog/2025/06/simplifying-search-results),
[FAQ retirement](https://developers.google.com/search/updates#may-2026),
[review visibility/eligibility](https://developers.google.com/search/docs/appearance/structured-data/review-snippet#guidelines),
[Google AI guidance](https://developers.google.com/search/docs/appearance/ai-features).

Retain the earlier after-rollout reminders: Vercel access/bypass limitations,
Webmaxxers's deferred typecheck backlog, I75's recorded pre-existing diagnostics,
pending browser checks on prior sites and the separately deferred LLMs review.
Deployment success does not close this checklist.

Yungskarz implementation `bdd01cf` and Greastro Person support `42583ab` are pushed
to main and both Vercel deployments are Ready. All 74 Yungskarz and 28 Greastro
HTTP checks pass, including graph parity and positive/negative authentication probes.
Final HTTP evidence is recorded in
[Yungskarz's migration record](../yungskarz/docs/SCHEMA_MIGRATION.md).
The template's real-build regression covers Person publisher/author deduplication,
missing owner failures, existing local-business properties, nonlocal types and
explicit local subtype opt-in. Person never inherits company premises, founders
or business-style ratings. Ten unit tests, typecheck and output audits pass.

Yungskarz uses one JSON author for its existing biography and Person identity.
All 33 schema pages pass local assertions; five Schema.org samples report zero
errors/warnings. The empty blog index is disabled; no author pages were added.
Canonical URLs use its verified `yungskarz.vercel.app` alias. Its demo artwork,
releases, reused videos, example.com tickets, platform-homepage social links and
developer contact details remain launch content work; they do not establish
MusicAlbum/Event/VideoObject or artist contact/profile facts. Browser QA remains
pending: Chrome's browser provider is unavailable and the native connection
fails with `cgWindowNotFound`. These limitations are not test passes.

### I75 implementation and verification

The shared Greastro schema migration is implemented across CPA, CMA, EA and the
hub, with one company/Darius identity, actual rendered FAQ answers, displayed
text reviews, optional factual ratings, Course offers from existing pricing,
safe output and shared breadcrumb data. Existing pending content/prerequisites
and content commit `ca64f6e` are preserved. Migration commit `32832f9` and the
earlier content commit are pushed to main and deployed. CLI upload attempts
failed before deployment; the existing Git integration succeeded without changing
hosting settings.

Four builds, twelve unit tests, all 92 schema pages, 11 courses/17 offers,
88 breadcrumb graphs/18 visible trails and six Schema.org samples pass. Native
Chrome desktop checks now work and passed across all four sites; this does not
retroactively finish prior sites' pending browser checks. Body text/links are
preserved except removing default stars from unrated testimonials; six blog
metadata titles now correctly use the post instead of the collection index.

Expanded typechecks include the shared source and expose a pre-existing backlog:
CPA 198 → 193, CMA/EA 199 → 194 each, hub 308 → 302, with no new diagnostics.
They are **not passing typechecks**. Known legacy inactive-campaign aliases and
empty optional-collection warnings remain documented. The broader LLMs review
is still deferred. Shared schema code matches Greastro; adaptations stay in
I75's map, layouts and variants.

Full implementation/testing details and the release checklist are in
[I75's migration record](../i75-websites/docs/SCHEMA_MIGRATION.md). Live HTTP/schema
validation passes. Pending visual checks and the after-rollout checklist remain;
deployment success does not mean every follow-up is complete.
Keep the deferred Vercel access/bypass reminder and Webmaxxers backlog for the
end of the complete standalone/multisite rollout.

### I75 read-only readiness review (before implementation)


The approved model remains OnlineBusiness + genuine Course offerings, with one
Darius Clark Person shared across CPA/CMA/EA/hub. Existing preparation already
composes shared siteData and JSON authors through layered FileLoad; local roles
override the shared Darius record and preserve Lindsey Garcia. The four existing
author tests pass. No I75 files were changed during this review.

Implementation tasks identified from current source:

1. Preserve the existing dirty prerequisites and the unpushed content commit
   `ca64f6e`; establish the release baseline before selecting schema changes.
2. Replace the older organization/founder builder with Greastro's identity path.
   Select the hub through the agreed shared settings so business/Darius IDs do
   not split across four domains. Discover founders from tags; keep default
   author/instructor references distinct. Preserve explicit guest bylines.
3. Replace legacy FAQ/review/course emitters and root JsonLd component as a unit.
   Current FAQ/testimonial variants emit their own blocks, SEO embeds raw JSON,
   and breadcrumb schema still builds a separate URL-derived trail. Reuse rendered
   answers, prepared quotes, shared navigation and safe final serialization.
4. Adapt the actual parts/pricing relationships and the existing custom card/
   marquee UI. Current course code has its own permissive price parser and hardcoded
   instructor/currency; use the tested transforms and confirmed defaults. Do not
   equate a pricing bundle with a course or invent workload/schedule values.
5. Preserve the four `@site` aliases, workspace builds, existing hybrid/server
   configuration and `/api/geo` function. This is intentional deployment behavior;
   copying standalone Astro/output settings would break it. Test all four sites,
   their page rules, offers, rendered sections, IDs and generated outputs before
   any release. The broader LLMs review remains deferred.

This earlier review identified the migration path. Implementation was subsequently
approved and tested as recorded above; the latest instruction now authorizes deployment. Keep prior sites' pending
browser checks and Webmaxxers's deferred 53-error backlog visible. Remind the user
about deferred access/bypass follow-up after the full standalone/multisite work.

## LLMs review deferred — user-directed rollback

The later MDX filtering change from `8e49bff` (Greastro) and `ff20d70`
(John's) is reverted. Restore the prior body extractor, remove `staticMdx.ts`,
its five tests and direct Satteri declaration; Astro still uses its own parser.
Keep the earlier draft exclusions, collection LLMs settings and schema migration.
Do not propagate the reverted filter to another site.

Rollback verification: isolated builds, typechecks (zero errors/warnings), existing
unit suites (Greastro 10; John's 6), schema/breadcrumb audits and John's site audit
pass. The earlier draft-export build fixture still passes. All 17 Greastro and
20 John's page graphs match the pre-rollback builds; collection settings are
unchanged. Unrelated video work is excluded.

LLMs work is deferred for a separate review. Preserve the intended split:
`llms.txt` is a page index; `llms-full.txt` includes supporting collection content
without individual URLs. Review the existing `llms.addToLLMs` /
`llms.itemsAddToLLMs` controls before proposing changes. Findings to revisit:
Koi's JSON collection support, Webmaxxers's top-level promo/stats exclusion flags,
root-path classification, item override consistency and dynamic MDX extraction.
The rollback restores the earlier source-export behavior, including unresolved
conditional expressions in John's full file. Do not claim that limitation fixed.
Do not edit generated files. Earlier validation JSON remains historical evidence
for the exact deployed commits it names, not a claim about the rolled-back filter.

The user confirmed John's intended custom domain has not been purchased. Purchase
and domain connection are separate launch tasks; Vercel is the current live host.

## Rollout continuation — 2026-09-29

The user has directed us to carry the consolidated breadcrumb system into **every
remaining site**. CBC and Hymanson are deployed; the latest request authorizes
**John's Pro Roofing**, now deployed and HTTP-verified; **Yungskarz is next**,
while keeping pending browser checks recorded. For each port,
inherit the resolver, primary-parent query helper, URL/page preparation, boundary
emission and documentation as one unit. Adapt existing UI to `useBreadcrumbs`;
retain sites without UI. Test canonical URLs, parent-page rules, destinations
and visible UI/schema parity before marking a port verified.

CBC now inherits the current runtime. Separate layout ownership fixes its mixed
offering collection: Product (books/download), Service (community/mentorship),
Course (upcoming course). Founder/biography, FAQ and custom social-proof behavior
are preserved. Baseline consent errors are resolved; current typecheck has zero
errors/warnings. No default ratings or prices were added. Demo blog is unpublished.
AEO testing caught draft entries leaking through the non-paged collection exporter;
Greastro and CBC now reuse `isDraft` there. Carry that generator correction into
all remaining migrations and backport it to previously migrated sites at the next
shared maintenance pass. Do not edit generated LLMs output.

Browser checks remain pending: concurrent Chrome use interrupted Webmaxxers's
carousel review and the alternate browser tool timed out. The latest user request
authorizes continuing John's technical work; it does **not** turn pending visual
checks into passes. CBC release evidence and remaining gates are in
[its migration record](../certified-bag-chasers/docs/SCHEMA_MIGRATION.md).
Webmaxxers's 53-error backlog is still deferred until the entire standalone and
multisite rollout is finished. Yungskarz follows John's; I75 follows the standalone work.

CBC implementation `d662db1` is pushed to main and deployed as
`dpl_14aiLqE6Ep5u4j1fDjfLV2H4pxhs` (Ready). Its isolated staged build passes six
unit tests, typecheck (0 errors/warnings), offering/FAQ/founder/AEO assertions and
all output audits. All 16 live page graphs match that build exactly. Seven
Schema.org samples report zero errors/warnings. The template draft fix
`556de3a` is also deployed (Ready) with its dedicated build regression passing.
Browser verification remains pending as described above.

### Hymanson Law continuation

Implementation `4fce24c` is pushed to main and Vercel reports Ready for
`dpl_DAJB3uQhnws3cMwnJL7Zy2mjB4LG`. All 44 authenticated live checks pass, including
all 17 page graphs matching the isolated release, generated crawler files,
missing routes, 15 existing HTML redirects and the exact deployment. The isolated
release and working builds pass six unit tests, typecheck (zero errors/warnings)
and all generated-output assertions: 17 schema pages, five Service subjects,
three State service areas, 16 breadcrumb trails and four FAQs on five pages.
Five Schema.org snippets have zero errors/warnings. See
[Hymanson's migration record](../hymanson-law/docs/SCHEMA_MIGRATION.md).

Port-specific findings to preserve for future migrations:

- Custom root routes and disabled indexes need the shared navigation/page rules;
  don't infer collection breadcrumbs or add visible UI to a site without it.
- State entry titles are taglines. The existing servedStates utility now feeds
  prose, lists, forms and the schema map with published state names. Its small
  preparation adapter is intentional and documented, not a second schema engine.
- MDX module-level queries can cycle through eagerly imported collection metadata.
  Query at render time. Check actual generated routes, not just process exit status:
  the first failed attempt exited zero before page generation completed.
- The Las Vegas address belonged to another firm, Hymanson & Hymanson. Removed
  that address/location and unused starter social profiles; retain Gerald's
  established phone/founder identity. Physical office address remains unverified.
- This project still uses the first-party consent engine. CBC's obsolete-consent
  cleanup must not be copied into sites where those components are mounted.
- Vercel currently lists only `hymanson-law.vercel.app`. The intended canonical
  domain `hymansonlaw.com` is not attached. Domain connection is a separate launch
  task; successful Vercel tests do not establish custom-domain deployment.

All 32 Hymanson HTML files retain their links and images. Only homepage/About
state names and the unsupported address on three legal pages changed text.
Browser QA remains pending (no computer/browser tool in this continuation),
alongside CBC/Webmaxxers's previously recorded checks. Separate video-thumbnail
work is preserved outside the schema release. No Vercel access settings changed.


### John's Pro Roofing continuation

Implementation `3f59b50` is pushed to main and deployed Ready as
`dpl_HbT3WQfNk21YoTWC9LXb4w557rJ8`; all 48 authenticated live checks passed.
The later MDX filter and its extra tests are reverted as directed above;
its previous deployment evidence remains historical. John's retains six unit tests,
and its schema/breadcrumb implementation is unchanged.
The prior release passed typecheck (zero errors/warnings, 57 hints),
all schema/breadcrumb audits and site-specific output assertions. Twenty page
graphs match across builds. Six Schema.org samples report zero errors/warnings.
See [John's migration record](../johns-pro-roofing/docs/SCHEMA_MIGRATION.md).

- The shared engine is identical to Greastro except the local review map.
  Charlie John is the user-confirmed founder; no public author page is generated.
- Eight services reuse the existing related-reference query for 80 service FAQ
  answers, plus 22 general FAQs. Schema captures their rendered body content.
- CSS marquees repeat cards for animation. Register the original 16 reviews
  once per page; share the existing excerpt helper and omit undisplayed ratings.
  The legacy Google badge's 4.7/20 display must not become AggregateRating.
- No visible breadcrumb UI was previously present. Schema and optional UI share
  Home → Services → service navigation from prepared URLs and page rules.
- Unconfirmed warranty/insurance/HIC values stay unset; conditional copy avoids
  rendering placeholders. The draft certification example and its missing
  collection page controls no longer generate two unintended public pages.
- The integration allowlist now records already-mounted Vercel analytics and
  Translate. The existing Google Fonts stylesheet now has its narrow CSP allowance.
  No new external service, backend, credential or Vercel protection change.
- All 35 retained HTML files preserve links/images; text changes only remove
  unfinished credential claims on eight service pages. Separate video utility,
  integration and generated thumbnails are preserved outside the schema commit.
- Vercel lists only `johns-pro-roofing.vercel.app`. Connecting the intended
  `johnsproroofing.com` custom domain has not been purchased; purchase and connection
  are separate launch tasks. Browser QA remains
  pending; computer/browser tools are unavailable in this continuation.


### Historical AEO filter deployment — reverted

`8e49bff` (Greastro) and `ff20d70` (John's) were built and deployed with the MDX
source filter. Their recorded tests and deployment results describe that former
state. The user requested reverting the filter and reviewing the LLMs system later.
See the current rollback scope at the top; do not backport that implementation.
[Historical AEO evidence](docs/schema-validation/greastro-aeo-2026-09-29.json).

## Breadcrumb consolidation — 2026-09-29

User-approved goal: one navigation-data system for breadcrumb UI, schema and other
consumers. Audit found Farias `/demolitions` displayed Home → Services → Demolitions
while JSON-LD omitted Services. Schema syntax validation had not caught this.

Implemented in Greastro and applied to Koi, Farias and Webmaxxers: existing query
primary-parent traversal + metadata/page rules + prepared URLs, one shared resolver,
optional stock UI, adapters for branded UI, and post-body schema serialization.
Repeated UI is deduped; explicit alternate trails are supported; unavailable parent
pages are skipped; hand-written routes don't invent URL-segment parents. Existing
UI styles stay intact; Koi has no new visible breadcrumbs. Future ports must inherit
this wiring together. See [the shared guide](docs/BREADCRUMBS.md).

The breadcrumb fix is committed, pushed and deployed on all four sites. All 21
authenticated production/immutable-deployment checks passed. Built output checks
covered 673 schema-bearing pages and 36 visible trails, with zero mismatches or
missing destinations. Four Schema.org samples had zero errors and warnings.
Farias's branded breadcrumb appearance and Services navigation were checked in
Chrome. Webmaxxers's two blog trails passed HTML parity; screenshot capture there
was unavailable. Greastro/Farias/Koi typecheck clean; Webmaxxers has no new errors.
Release evidence: each repo's `docs/schema-validation/breadcrumbs-2026-09-29.json`.
Existing unrelated Greastro video edits and Farias FAQ/testimonial metadata edits
were present before this work and are excluded from breadcrumb commits. The
Webmaxxers carousel visual gate and 53 deferred type errors remain separate work.


Status: Greastro's implemented schema migration is checkpointed on main at `c71c801`. The previous production deployment is validated; the later index/item SEO inheritance regression fix is tested locally. Koi's port and video thumbnail work are committed, pushed and deployed at `f78d4b9`; subsequent validation documentation records the newly authorized Claude/Codex automation access. Local, browser and all 20 authenticated production checks passed. Anonymous automated access remains subject to existing Vercel Bot Protection. Standalone completion follows the latest user-approved order below. Earlier planning and audit sections are historical where superseded by checkpoints. The future schema catalog and setup-time pruning remain unfinished. This document is a living specification, not a reason to preserve an incorrect assumption.

Latest implementation: the reliability and inheritance passes below repair item
identity, canonical and override gaps and consolidate author lookup, relationship
queries, section preparation and parent-page rules. These changes are now
deployed to Greastro with the schema folder relocation. Koi's port is deployed;
Farias's port is also pushed and deployed, with its release checks recorded below. The other
sites' rollout gates and the future catalog remain. Validation results are
recorded at each checkpoint.

## Latest Greastro production recheck — 2026-09-29

The user approved the site types below and explicitly requested this deployment
and recheck before starting other sites. Deployment
`dpl_Cs2LcQkKQB1gk2B3SZzau4eamaZK` is Ready at
[greastro.vercel.app](https://greastro.vercel.app). The local working tree was
uploaded with Vercel CLI; no Git commit or push was made.

- All 28 authenticated HTTP checks passed, including the expected 404s for the
  disabled author and removed integration fixtures.
- Audited 17 live HTML pages and 22 JSON-LD blocks: no errors, two FAQ pages,
  four question/answer pairs and two reviews matching their page content.
- All 17 pages match the tested local production build's parsed JSON-LD,
  visible text, links and canonicals. Generated robots/LLMs files match local
  output; all three sitemap endpoints parse as XML.
- Chrome FAQ interactions passed: both answers open, the previous answer closes,
  MDX content renders, and no extra site header appears inside an answer.
- Schema.org code-snippet validation of the live homepage, FAQ, service and blog
  graphs passed: **0 errors, 0 warnings, 10 top-level items**.
- External fetch limitation remains: the public homepage returned real HTML
  with HTTP 200, but public FAQ/robots requests returned Vercel security checkpoint
  HTTP 429. Schema.org's direct URL fetch reported unreachable. Authenticated
  downloads and Chrome worked. Markup validity is verified; unrestricted crawler
  access is not. No protection settings were changed.

Greastro's implemented schema is ready to port to Koi first. Preserve the hosting
limitation as an open deployment concern; don't claim every future schema kind
or setup-time pruning is finished. See the
[deployment report](docs/SCHEMA_DEPLOYMENT_VALIDATION.md) for current evidence.

## Current remaining work — readiness review, 2026-09-29

### Deferred Webmaxxers type-error follow-up — user decision

The user explicitly deferred Webmaxxers's **54 pre-existing type-check errors**
until the schema work is finished across the sites **and multisites**. Continue
schema migration now, preserve the recorded diagnostic baseline, and fix any new
errors introduced by this migration. The existing 54 are not a release blocker
for this scope. **Remind the user to revisit this backlog after the complete
site and multisite schema rollout**, not merely after Webmaxxers or the standalone
sites finish. This deferral does not waive build, schema, UI or deployment checks.

### Webmaxxers port — deployed, final carousel check pending

Inherit the shared runtime while retaining the OnlineBusiness/DBA identity,
custom layouts, media, carousel and integrations. The initial 54-error baseline
is preserved; shared author resolution removes one existing error, leaving 53
with no new diagnostics. Do not expand into the deferred backlog.

Browser inspection uncovered a custom FAQ integration gap: all 22 questions
display descriptions, but the old bridge registered only the one MDX answer.
The complete displayed answer must flow through the same bridge. Greastro now
provides opt-in `includeDescription`/`descriptionClassName` on ContentBridge;
Webmaxxers uses these and removes the separate React paragraph. Paragraph styles
and answer text remain. The default stays off for existing body-only renderers.
Greastro's build regression fixtures cover description-only, description plus
body, escaping and opt-out. All pass. Carry this check into later site audits:
validate schema coverage against every displayed FAQ, not just emitted nodes.

Webmaxxers currently builds 17 HTML files / 15 JSON-LD blocks, with 22 questions
and four reviews, zero audit errors. Schema.org validation of homepage, FAQ,
blog and a temporary custom capability fixture has zero errors/warnings. The
fixture confirms Service canonical identity and is removed before release.
The shared fix is committed/pushed as Greastro `70f377c`. Its isolated checkout
passes the build regression suite, production build, output audit and typecheck
(zero errors/warnings). Deployment `dpl_7QptASGkXweSaYSePYfLj7uXFxmd` is Ready;
seven live checks match the tested output, including disabled fixture/author
routes. Unrelated uncommitted video-thumbnail work remains separate.

Webmaxxers implementation `0a88d7f9` is pushed to main; deployment
`dpl_8yyCAHvWVDqHd8hY3Z15M5ZCJPVX` is Ready. All 21 automated release checks pass
across 12 live pages / 14 JSON-LD blocks, expected 404s, crawler files and sitemaps.
The local Formspree contact ID differs from production, but production's endpoint
matches the pre-migration deployment; no destination was changed. Live FAQ
coverage confirms all 22 displayed answers. Both approved bypass keys work;
missing/invalid keys redirect to login. Three anonymous requests also returned
200 without a challenge. The fully merged old schema branch was removed.

**Live FAQ interactions passed:** a description-only answer opens, Space closes
it, and the hosting answer displays its introduction and complete MDX body.
Opening a different question closes the previous answer. **Final carousel QA
remains pending:** its first tab changes the rendered attribution, but all four
slides have not been visually verified. Concurrent Chrome activity interrupted
the check, followed by `noWindowsAvailable`. The user was asked for a brief
uninterrupted browser window. This is unrelated to the working Vercel bypass.
Do not call Webmaxxers visually verified until that check passes. The later user
instruction above authorizes continuing CBC technical work while this stays pending.
Details live in
[its migration record](../webmaxxers/docs/SCHEMA_MIGRATION.md).

### Farias port — pushed, deployed and verified

The next ordered site is now migrated locally on main at `7a81c01`, preserving its
previous uncommitted prerequisites and custom UI. The shared resolver, canonical context,
preparation/page rules, author resolution and schema-folder organization match
Greastro. Its contact/social adapter, checkbox FAQ, testimonial cards, breadcrumbs
and branded ServicesLayout remain site-specific and documented.

Verified Vercel domains exposed a real canonical mismatch: source said
`fariasdemo.com`, while the project serves `fariasdemolition.com`. Corrected siteData
to the verified production domain. Removed the unused root-level `content` starter
tree after confirming loaders and redirect scanning use `src/content`; retained
the source/output baseline. Do not copy that obsolete tree into future ports.

Final local build: 37 HTML pages; 41 JSON-LD blocks; two FAQ pages with 12 question
instances; nine review instances; zero schema-audit errors. Typecheck: zero errors,
zero warnings, 61 hints. The same routes and visible content/links/images/forms/
trackers are retained. Only the verified domain and homepage canonical slash
change metadata/crawler output. Schema.org code-snippet validation of three
actual page graphs passes with zero errors/warnings (eight top-level items).

Chrome interaction QA on the local production build passed: FAQ open/close and
keyboard controls, rendered MDX answers, testimonial cards and quote fields.
Implementation `7a81c01` and browser checkpoint `3fb4529` are pushed to main.
Vercel deployed `3fb4529` as `dpl_GomTYGBRNnxHs54w321xFMnvJFNY`; all 18 production
checks passed across 11 HTML pages / 15 JSON-LD blocks, the author 404, crawler
files and sitemaps. Image comparison accounts only for Vercel's deployment-ID
query suffix. Three public requests also returned 200 without credentials.
Both approved keys work on the protected deployment; missing/invalid keys
redirect to login. Final documentation commit `26fcf66` is pushed and its
deployment `dpl_iJixJbYoi1Rtfr1wpeeix1BAqcb3` is Ready. The site is ready for
handoff; Webmaxxers is next.

A later incognito live-page attempt was interrupted by active-window changes;
that browser recheck is not claimed as passed. Local interaction QA and live
HTTP/output comparison are distinct evidence. No form submission, video playback
or unrestricted search-crawler access is claimed. Records:
[Farias migration](../FariasDemolition/docs/SCHEMA_MIGRATION.md) and its compact
[validation evidence](../FariasDemolition/docs/schema-validation/farias-2026-09-29.json).

The reusable new-project hosting procedure is now in
[VERCEL_SETUP.md](docs/VERCEL_SETUP.md), linked from AGENTS/CLAUDE instructions.
Workspace inventory, final access tests and private keys are retained separately.
Superseded Vercel setup scripts and trial audits were deleted; no credentials
or hosting exceptions were added during the migration.

### Koi migration pushed and deployed — 2026-09-29

Rechecked Koi's current source before porting. Its collection/item SEO separation
is a necessary compatibility fix: index titles, social images and canonical URLs
must not become every item's identity. Promoted that rule into Greastro's shared
`mergeItemSEO` so page SEO and schema preparation use the same policy. Item-level
overrides and collection-wide robots/keywords remain supported. Expanded the
actual-build fixture to prove both paths agree. Ten focused tests, both build
fixtures, the final UTC build and output audit pass; typecheck has zero errors
and warnings (56 hints). All 17 previously downloaded live pages retain identical
text and parsed JSON-LD. This added regression fix is local, not a new deployment.

Koi's previous schema branch and main had the same HEAD; switched to main with
all existing changes preserved. Baseline build: 606 pages plus generated aliases
and support files (1,787 HTML files total). Baseline source/output snapshots are
preserved before edits. Retain its metadata image loader, JSON redirect scanner,
service-area hierarchy, branded layouts and custom animated testimonial variants.

The required exposure audit found no private environment keys locally. Active
GHL/Google/Meta integrations match the established source configuration. Existing
Vercel Analytics/Speed Insights are now documented in Koi's allowlist; no new
integration was added. Seven stale PUBLIC_FORMSPREE keys were removed locally
after the user reconfirmed that Koi uses GHL exclusively. OneSignal is present in
source but unconfigured and emits no loader. Tracker behavior is unchanged.

Ported the shared resolver, schema components, author/query/preparation helpers
and canonical context while retaining Koi's intentional adapters. Moved its site
mapping beside the shared schema utilities. Local production build passed (606
pages; 1,787 HTML files including aliases); typecheck has zero errors/warnings.
The output audit found no errors in 1,205 JSON-LD blocks. All before/after routes,
visible text, links, images, forms, metadata and tracker markup match; generated
robots/LLMs files are identical. Chrome FAQ and testimonial checks passed.
Schema.org snippet validation of four representative built pages passed with
zero errors/warnings (13 items).

Final implementation commit `8175f35` includes the schema port and existing video
thumbnail work; all Koi changes were pushed to main. Vercel's Git integration
deployed that commit to production with 606 pages built. The final documentation
commit `f78d4b9` is also pushed and its production deployment is Ready. Koi's
working tree is clean. Final local typecheck: zero errors/warnings, 69 hints.
The real-ffmpeg thumbnail regression test passed; all referenced posters exist.
On the live roofing page, Chrome confirmed GHL form fields, FAQ opening/closing,
MDX answers, testimonial quotes, images and video posters. Form submission and
video playback were not tested.

Initially, twenty automated public HTTP checks returned Vercel Security Checkpoint (429),
and Schema.org's direct URL fetch reported unreachable. Existing Bot Protection
has used Challenge since May 14, before this migration; security settings were
not changed. Normal Chrome navigation works. These results limit automated live
verification and do not establish that verified search-engine bots are blocked.
The user subsequently authorized separate Claude/Codex automation credentials.
With the bypass header, all 20 production checks passed, including the expected
author 404. Across 13 HTML pages, 20 JSON-LD blocks and the tested content/metadata
match local output; crawler files match and all three sitemaps parse. Public
firewall rules are unchanged. Authenticated live-versus-local comparison is now
verified; unrestricted anonymous crawlability remains unverified.
The full drift record and release evidence are in
[`SCHEMA_MIGRATION.md`](../KoiRoofingandSolar/docs/SCHEMA_MIGRATION.md) and
[`SCHEMA_DEPLOYMENT_VALIDATION.md`](../KoiRoofingandSolar/docs/SCHEMA_DEPLOYMENT_VALIDATION.md).

Farias is next after Koi's final handoff; no Farias work was started during this
finalization. Greastro's implemented foundation has passed its checks; this is not completion of every site's migration
or the broader future-template scope. Keep these remaining items explicit:

- **Reproducible baseline:** Greastro checkpoint `c71c801` is complete. Record this
  template revision and each site's intentional adaptations, preserving unrelated
  work and a clear rollback path. Koi's local source/output comparison is saved.
- **Per-site completion:** Recheck earlier findings against current source before
  changing anything. Known areas include Koi's service-area hierarchy and hydrated
  MDX FAQ, Farias's custom FAQ, Webmaxxers' diagnostics/carousel, CBC's consent
  leftovers and offering layouts, and Yungskarz's artist identity adapter. Earlier
  standalone build results do not substitute for tests after the latest port.
- **Crawler access:** Greastro's mixed public HTTP results and Koi's automated
  request challenges remain open hosting concerns. Check real public crawlability separately from markup validity on each
  deployed site; do not silently weaken protection settings.
- **Future template scope:** The broader schema catalog and setup-time removal of
  unused schema remain unfinished. Existing kinds and extension points are usable;
  new domain-specific kinds need implementation and verification before use.
- **Scope settled:** HydraIV is excluded; its founder remains unknown. I75 remains
  after the seven standalone sites and requires the user's next approval.
  Griffin's Web Services is excluded; Webmaxxers is the main site.

Historical unchecked lists and earlier "next" instructions below must be read
alongside the later completed checkpoints and the current scope above.

## Latest user-approved project order — 2026-09-29

Complete the remaining migration and validation work in this order. This supersedes
earlier pilot/rollout ordering; it does not mark the sites complete or authorize
production deployments to them.

| Order | Project | Site context for the migration |
| --- | --- | --- |
| 1 | Koi Roofing and Solar | Local roofing and solar business; preserve its service-area hierarchy. |
| 2 | Farias Demolition | Local demolition business. |
| 3 | Webmaxxers | User's main web-services site; current siteData uses `OnlineBusiness`. |
| 4 | Certified Bag Chasers | Education/community, courses and mentorship; the user groups it with I-75. Preserve the distinctions between these offerings. |
| 5 | Hymanson Law | Law practice; current siteData uses `LegalService`. |
| 6 | John's Pro Roofing | Local roofing business. |
| 7 | Yungskarz | Solo rapper; the user confirmed **Yungskarz** is the artist name. Use a `Person` identity with `jobTitle: "Rapper"`; this supersedes the earlier MusicGroup choice. |

These contexts record user direction and current content/settings, not a completed
audit of every site's entity classification. The active ordered list contains
seven projects. The user removed Griffin's Web Services from the rollout because
Webmaxxers is the main site. Do not migrate or deploy `griffinswebservices` as part
of this plan. Earlier audit results for that repository remain historical evidence,
not pending work or a completion gate.

HydraIV was in the original nine-site scope but was omitted from the user's new
order. Keep its existing findings and work; its rollout position is unassigned,
without treating the omission as either removal or permission to assign it a position.
This does not block starting Koi. I-75 remains on hold until the standalone gates
are complete and the outstanding HydraIV scope/priority is resolved. Koi Crest
and archived projects remain excluded.

## Approved entity types — 2026-09-29

The user approved these classifications and requested one more Greastro deployment
and live validation before other-site work. Apply the agreed types as each site
migrates; this approval does not mean those site changes are already implemented.
Koi remains first after Greastro's deployment checks pass. New domain-specific
support still has to be implemented/tested before its site uses it. HydraIV's
MedicalBusiness classification is accepted; its rollout position remains unassigned.

Compared each site's local siteData/content with industry peers' official sites
and current Schema.org definitions. Peer examples establish business context,
not a ranking claim or a requirement to copy their markup. Public HTML snapshots
were inspected for JSON-LD and microdata where retrievable; this is a sample of
pages, not a whole-site/browser-hydration audit. Detailed observations and fetch
limitations are saved in [peer evidence](docs/schema-validation/business-type-peers-2026-09-29.json).

| Order/site | Approved main entity | Site facts and peer comparison |
| --- | --- | --- |
| 1. Koi Roofing and Solar | `RoofingContractor` | Roofing plus solar installation. [Green Power Energy](https://greenpowerenergy.com/about-us/) publishes `LocalBusiness` with separate solar and roofing `Service` nodes. Koi can use the more specific roofing subtype; its solar offering stays a Service. Preserve its existing service-area hierarchy. |
| 2. Farias Demolition | `HomeAndConstructionBusiness` | Local demolition, disposal and cleanouts; its FAQ says it subcontracts to GCs. [Brothers Recycling / NJG](https://brothersrecyclingllc.com/) distinguishes its removal business (`LocalBusiness`) from the separate construction company (`GeneralContractor`). [Two Brothers](https://tbcdemo.com/) also provides a demolition-industry comparison, but raw markup retrieval failed. Farias' content supports a construction-trade business without claiming it runs entire builds as a GC. |
| 3. Webmaxxers | `OnlineBusiness` | Remote website development/management, no public customer office in current content. [Splendor](https://splendordesign.com/) is a comparable web agency with published physical offices; its HTML fetch was blocked, so no markup claim is made. [WebFX's Harrisburg page](https://www.webfx.com/locations/harrisburg-pa/) includes Organization plus an office LocalBusiness. Model Webmaxxers' actual remote business and services; do not manufacture office facts to mirror competitors. |
| 4. Certified Bag Chasers | `OnlineBusiness` | Paid online trading education, community and mentorship. [Bear Bull Traders](https://bearbulltraders.com/education) has a similar education/community model; no JSON-LD or itemtype markup was found in the fetched education-page HTML. Keep genuine courses as Course, mentorship/community services as appropriate Services, and book/product identity distinct. It is not being classified as a brokerage merely because it teaches trading. |
| 5. Hymanson Law | `LegalService` | A law practice providing estate planning and other legal services. [Hanlon Niemann & Wright](https://hnwlaw.com/) is a relevant peer; fetched homepage markup uses Organization. LegalService describes Hymanson more specifically. Gerald remains a Person from author content. |
| 6. John's Pro Roofing | `RoofingContractor` | Commercial roofing with asphalt paving as another service line. [Pfister Roofing](https://pfisterroofing.com/contact/) is a commercial-roofing comparison; raw markup was blocked, so classification is based on its published services and John's own content. Keep paving as a separate Service. |
| 7. Yungskarz | `Person` | User clarified that the site represents Yungskarz himself, a solo rapper. Use `name: "Yungskarz"` and `jobTitle: "Rapper"`, reusing his existing author/bio and social data. [Russ's official site](https://www.russworld.com/) remains an industry comparison; its fetched homepage emits only WebSite, not a useful artist-type precedent. Do not create a band, company or founder relationship to represent this person. This replaces the earlier MusicGroup classification. |

Primary vocabulary references: [RoofingContractor](https://schema.org/RoofingContractor),
[HomeAndConstructionBusiness](https://schema.org/HomeAndConstructionBusiness),
[OnlineBusiness](https://schema.org/OnlineBusiness),
[LegalService](https://schema.org/LegalService), and
[Person](https://schema.org/Person).

Key distinctions to retain:

- OnlineBusiness explicitly includes online learning. EducationalOrganization is
  also an actual vocabulary type, but an education business need not become a
  school/college entity to describe its courses. This is a modeling recommendation,
  not a claim that education organizations require accreditation or cannot operate online.
- [Attorney](https://schema.org/Attorney) and
  [ProfessionalService](https://schema.org/ProfessionalService) are deprecated.
  Prefer the current specific types above. Multiple services do not automatically
  require multiple company entities or repeated parent types.
- Main entity types do not replace page/section types: existing layouts and rendered
  content still own Service, Course, FAQPage, reviews and other appropriate nodes.
- Artist identity confirmed by the user: **Yungskarz**, a solo rapper. Model him
  as a `Person` with `jobTitle: "Rapper"`. Reuse one Person identity from existing
  author/bio content for the artist and any matching author references. Sitewide
  identity selection stays in siteData; do not duplicate his biography there.
  The name is settled; do not ask for a legal name to enable this schema or infer
  a company/founder relationship from the artist name.
- The Person prerequisite is now implemented and tested in Greastro `42583ab`:
  unfamiliar types no longer default to local businesses, Person uses its author
  identity, and company fields/ratings are omitted. Yungskarz inherits this engine.
- For Webmaxxers, the main site: preserve its documented DBA relationship to
  Griffin's Web Services LLC using truthful legal-name/brand relationships and
  the existing identity utilities. Removing the separate website from the rollout
  does not change the business's legal name or make the DBA a subsidiary.
- Verify factual contact details per site. Hymanson's location copy spans multiple
  states and its contact collection currently contains only a phone; don't infer
  branch offices from service areas. Missing public premises do not justify an
  invented address or automatically determine the business type.

Outside the ordered seven: HydraIV's approved classification is
[MedicalBusiness](https://schema.org/MedicalBusiness), based on its mobile IV-care
model and the [Drip Hydration NJ](https://driphydration.com/coverage-areas/new-jersey/)
industry comparison (content comparison only). Do not imply a walk-in clinic or
invent its unknown founder. The user has now excluded HydraIV from this rollout. I-75 remains
on hold; OnlineBusiness for its online education business and Course for genuine
course offerings remains consistent with these classifications. Koi Crest stays excluded.

## Schema folder organization — implemented locally, 2026-09-29

- Moved `Schema.astro`, `JsonLd.astro`, `SchemaBoundary.astro` and the answer-capture
  `RenderedAnswer.astro` into `src/components/Schema/`.
- Moved the technical field mapping from `src/content/schemaMap.ts` to
  `src/utils/schema/siteMap.ts`. The export remains `schemaMap`; active-site imports
  now use `@site/utils/schema/siteMap`. This is a relocation, not the separately
  discussed optional-loader redesign. Preserve each site's actual mappings when
  porting rather than replacing them with Greastro's empty map.
- Updated runtime imports, fixture imports, README and AGENTS guidance. The
  collection/Zod schema remains `src/content/schema.ts`, and sitewide settings
  remain in `siteData.ts`. Historical audit paths below refer to their original
  snapshots and are superseded by this checkpoint for new ports.
- No site classifications or other projects changed in this pass. No commit,
  push or deployment. Ten focused tests, both integration fixtures, the UTC
  production build and output audit passed. Astro check: zero errors/warnings,
  56 existing hints. All 19 generated HTML files, including support pages,
  retained the same visible text, anchor links and parsed JSON-LD as before the
  move; no route or fixture artifacts remained. Evidence:
  [folder-move validation](docs/schema-validation/greastro-folder-move-2026-09-29.json).

## Goal

Integrate structured data into Greastro's existing content, querying, and rendering systems across the template, standalone websites, and multisite projects.

An editor updates content where it already lives, and schema follows. Routine content changes must not require writing JSON-LD, duplicating facts, or changing application code.

## Agreed decisions

### Sitewide configuration

- Sitewide settings belong in `siteData.ts`.
- Content facts and relationships stay in their existing collections.
- Do not create a separate business configuration file that competes with siteData.
- I-75 shared/per-site composition is implemented: shared defaults in the root siteData file, then explicit overrides in each site’s file. Any further interface normalization is engineering work, not an open user decision.

### Founders come from author tags

- Mark each founding author with the existing `founder` tag:

  ```yaml
  tags: ["founder"]
  ```

- Use the existing content query/tag filtering system to discover all founding authors automatically. Confirm the actual query API during implementation; do not introduce a parallel lookup system.
- Build or reference the corresponding Person nodes from those author entries.
- Connect them to the business using Schema.org's singular `founder` property, supporting multiple values.
- If no authors are tagged, omit the founder relationship.
- Do not add `siteData.founder` or a separate `isFounder` field.
- Setup/migration rule approved by the user: tag Greastro’s initial author and the sole author of each existing single-author site as `founder`. Persist this in content; runtime schema discovery still queries tags rather than inferring founder status from collection size or order.
- Leave multi-author sites unchanged until founders are explicitly selected.
- Founder status and post authorship are separate relationships. A founder tag does not automatically make that person every post's author.

Reference: https://schema.org/founder

### Work from the current foundation

- Disregard I-75's `feat/schema-v2` branch as an implementation plan. The user identified it as insufficiently planned.
- Audit the current template and project implementations rather than assuming either is correct.
- Preserve existing content, routing, and rendering patterns unless a specific integration problem requires a focused change.
- Avoid parallel schema systems and project-specific copies of generic schema logic.

## Proposed responsibilities — to validate during planning

| Location | Responsibility |
| --- | --- |
| `siteData.ts` | Sitewide identity and configuration |
| Existing content collections | Authors, FAQs, services, courses, pricing, testimonials, contacts, and social profiles |
| Existing query system | Resolve content relationships, tags, and visibility |
| Page/layout | Identify the subject of the page |
| ContentRenderer and variants | Supply the content actually displayed |
| Shared schema implementation | Convert those inputs into linked JSON-LD |

These boundaries are the proposed architecture, not a finalized API.

## Engineering work — resolve through inspection

These are implementation responsibilities, not questions for the user. Investigate the repository, make the smallest compatible design choice, and record findings here. An item being pending does not make it a user blocker.

- **Inventory:** Trace current schema emitters and their actual content sources across the template, a standalone site, and I-75 main.
- **Configuration access:** Normalize active-site access while preserving the existing siteData exports and multisite overrides. Avoid creating another configuration layer.
- **Page assembly:** Collect all displayed FAQ questions into one coherent page-level representation; deduplicate repeated questions without silently dropping later sections.
- **Pricing:** Reuse the resolved offers the page displays, including campaign and visibility rules. Avoid a second independently maintained pricing query.
- **Identity references:** Derive stable IDs from canonical URLs and existing content IDs. Keep explicit post authorship separate from founder tags; preserve existing author behavior unless a concrete conflict requires a decision.
- **Migration:** Identify and replace old emitters incrementally so old and new schema systems do not emit competing markup.
- **Validation:** Inspect generated JSON-LD for content agreement, entity references, duplicates, missing fields, and representative standalone/multisite behavior. Check current authoritative guidance when assessing search-feature eligibility.
- **Maintenance:** Inspect how template changes currently reach projects and recommend the smallest workable synchronization process. Do not introduce a package/distribution overhaul merely to add schema.

## User direction and facts that cannot be inferred

Only ask when a decision materially affects the next step and cannot be established from existing content or prior instructions.

- **Rollout scope and priority:** The latest seven-project order is recorded at the top of this document; do not ask the user to repeat it. Webmaxxers is the user's main site; Griffin's Web Services is excluded from further rollout work. HydraIV is excluded by the user's latest clarification; Yungskarz is last. Koi Crest and archived projects remain excluded.
- **Unverified business facts:** If existing content cannot establish whether domains represent one business or separate legal entities, request the real relationship. Likewise, request real identities for remaining placeholder authors before publishing them as founders. Use known facts from the conversation/content first; do not ask again for established facts.
- **Material change of direction:** Seek direction if investigation shows a need to change how the user maintains/distributes Greastro, or to alter visible site behavior beyond schema integration. Routine code organization, query selection, and testing do not require a user decision.

No answer to these items is needed to continue the technical audit and design work.

## Proposed sequence

1. Inventory Greastro, a representative standalone site, and I-75 on its current main branch.
2. Record existing data paths and concrete duplication or incompatibilities.
3. Derive the minimal configuration, identity, query, and rendering contracts from the agreed principles and repository findings. Escalate only unresolved product direction or business facts.
4. Document the exact files and focused refactors required before implementation.
5. Implement incrementally using existing Greastro extension points.
6. Verify generated markup against visible content across representative standalone and multisite pages.
7. Document the editor workflow and how changes propagate to other projects.

## Verification goals

- Tagged founders resolve correctly for zero, one, and multiple authors.
- Founder selection respects the existing content visibility rules.
- Content facts are not copied into a separate schema configuration.
- Generated questions, answers, prices, and reviews match the displayed content.
- Entity references are stable and point to the correct site/business/person.
- Multiple rendered sections do not silently lose content or create duplicate entities.
- Missing optional facts are omitted rather than invented.
- Builds and meaningful generated-output checks pass for the template, standalone site, and multisite setup.

## Planning log

- 2026-09-28: Created this planning record. Confirmed siteData for sitewide settings and founder discovery through author tags and the existing query system. No schema implementation changes made as part of this planning step.

## Initial founder-tag setup

- Applied to Greastro and nine top-level sites with exactly one author in their existing `src/content/authors/authors.json`.
- CPA, CMA, and EA each contain two authors and were left unchanged.
- Archived projects under `no-longer/` and `2025-leftover/` were not modified.
- Several sites retain a Jane Doe starter record. Tagging follows the requested setup convention; those identities still need replacement with real site facts before founder schema is published.
- This step changes author content only; schema discovery has not yet been implemented.

## Pre-schema configuration refactor — implemented

- I-75 now has shared defaults in `i75-websites/src/content/siteData.ts`.
- Each of its four siteData files imports and spreads shared settings before its explicit overrides.
- Shared defaults cover existing common site fields, checkout settings, CTA, top bar, hero, popup, and footer options.
- Domains, titles, legal names, descriptions, exam names, campaign selections, and site-specific differences remain in the individual site files.
- Existing consumers continue using `@site/content/siteData`; no schema integration or new business identity assumptions were introduced.
- Compared all four modules' exported settings before and after the refactor: values are unchanged.

- Planning clarification: technical investigation and routine architecture choices are agent responsibilities. Keep user-facing questions limited to unresolved direction and facts unavailable in the project or conversation.

## Source audit — 2026-09-28

### Scope and evidence limits

Inspected Greastro, I-75 main, John's Pro Roofing, Koi Roofing and Solar,
Farias Demolition, Griffin's Web Services, Hymanson Law, Yungskarz, Webmaxxers,
and HydraIV. Koi Crest is explicitly excluded from further work. Archived
projects are excluded. This is a source-level audit, not a certification of
runtime schema or search-feature eligibility. No schema code was changed.

### Findings and required preparation

| Site(s) | Finding / evidence | Impact and smallest preparation |
| --- | --- | --- |
| Greastro and seven standalone sites: John's, Koi Roofing, Farias, Griffin's, Hymanson, Yungskarz, Webmaxxers | `src/utils/schema/identity.ts`, `resolve.ts`, `kinds/sections.ts`, and `src/components/Schema.astro` are byte-identical across these projects. | Reuse this common baseline; do not rewrite each project's schema engine. Review correctness before propagating changes. |
| Same common baseline | `identity.ts` reads `siteData.founder`; Greastro `SEO.astro` uses that field to select Person nodes, and `BlogLayout.astro` uses it as an author fallback. | Founder tags alone currently do nothing. Update discovery, business references, and emitted Person nodes together. Audit and preserve existing post-author behavior separately instead of turning all founders into authors. |
| Greastro/query | `src/utils/query/snippets.ts` already exports `byTag(collection, tags, limit?)`; author schemas extend `baseSchema`, which accepts tags. | Use `byTag("authors", "founder").all()` without a limit. No new boolean, collection, or tag-query implementation is needed. |
| I-75 | `src/utils/schema/organization.ts` hardcodes Darius's ID/name and OnlineBusiness; each domain gets its own organization ID. `sites/index/src/content.config.ts` has no authors collection. CPA/CMA/EA have two authors each. | Move type configuration into siteData; use author content for Darius, whose founder status is already established in the current code and conversation. Supply the hub's author collection via existing loader patterns before removing its hardcoded fallback. Decide entity relationships from established business facts, not folder names. |
| I-75 | Root shared siteData is now present; site modules compose its defaults. Existing generic template modules import `@/content/siteData`, while I-75 active-site consumers use `@site/content/siteData`. | Never point generic identity code at I-75's root defaults as though they were the complete active site. Introduce a consistent active-site import contract with matching standalone aliases; keep schema logic independent of filesystem layout. |
| I-75 | `courseSchema.ts` already receives pricing entries and builds offers from them; it also hardcodes USD and references the founder as instructor. | Preserve the existing displayed-pricing data flow rather than adding a second pricing query. Read currency from siteData. Keep instructor facts separate from founder discovery, especially when supporting multiple founders. |
| HydraIV | No common `identity.ts`, `resolve.ts`, or `Schema.astro`; `SEO.astro` emits its older inline structuredData. | Requires an explicit adapter/migration, not copying only the founder resolver. Inventory its existing metadata fields and preserve them while replacing the old emitter. |
| Hymanson Law | `schemaMap.ts` hardcodes Gerald S. Hymanson as founder, while the authors collection still contains the Jane Doe starter tagged during setup. | Concrete content conflict: do not publish Jane Doe as founder. Move the already-established Gerald identity into author content and remove the hardcoded mapping as one migration. Check page-generation controls so this does not unintentionally create a public author page. Preserve its custom service-area mapping and suppression of placeholder social links. |
| John's, Farias, Hymanson, Yungskarz, HydraIV | Sole author records are still Jane Doe placeholders. | Setup tags are not verified real-world identities. Replace with facts supported by site content where possible; request only missing facts. These sites are blocked from publishing tag-derived founder claims until corrected. The template's Jane Doe remains example content. |
| Yungskarz | `src/content/siteData.ts` still sets `legalName: "Greastro LLC"`. | Starter identity must be corrected from verified project facts before business schema rollout. Do not guess a legal name. |
| Griffin's / Webmaxxers | Both still configure `founder: "griffin-surett"` in siteData despite the new author tags. | Retire that field once discovery and author fallback migration are complete. Their matching identity may be intentional; verify brand/company relationships rather than assuming duplication is wrong. |
| Koi Roofing and Solar (not Koi Crest) | `schemaMap.ts` reads businessHours/businessData from siteData and uses custom hierarchical service-area mappings. | Intentional adaptation, not a reason to flatten or replace its collections. Preserve hierarchy and mappings; the generic flat service-area list is not a suitable substitute. |
| Common resolver | `resolve.ts` claims a page-local dedupe key and skips later sections; FAQ kind uses a single `faq` key. | Multiple FAQ sections can lose later questions. Plan aggregation before broad FAQ migration. This is shared engine behavior, not an individual site's drift. |

### Implementation order derived from the audit

1. Establish active-site configuration access for standalone and multisite builds,
   without changing effective exported settings.
2. Prepare real author data on pilot sites, including the missing I-75 hub
   collection. Correct known identity conflicts before enabling discovery.
3. In Greastro's common engine, resolve all tagged founders once for business
   references and Person emission. Separate founder discovery from blog author
   and course instructor fallback behavior. Update documentation and types that
   still prescribe siteData.founder.
4. Validate with Griffin's Web Services as the first standalone pilot (existing
   named author and explicit founder configuration), then I-75 for multisite
   behavior. Preserve their current entity IDs unless an intentional relationship
   correction requires migration.
5. Carry the verified change to other compatible sites after content blockers
   are resolved. Handle HydraIV as a legacy migration. Preserve intentional Koi
   Roofing and Hymanson mappings.
6. Address page-level FAQ aggregation and continue subject/offer/review work
   using rendered inputs, with generated-output checks for each slice.

### Maintenance recommendation

The inspected projects contain copied source modules, with an identical schema
core in eight repositories but differences in renderers and SEO wiring. No shared
package integration was found in the inspected paths. Start with a tracked,
file-by-file migration of the common core plus explicit per-site adapters; do not
replace entire layouts or ContentRenderer implementations. Record the template
revision and compare shared-core files during rollout. Broader package extraction
is not a prerequisite for this integration; the full existing update workflow
still needs inspection before choosing a permanent distribution mechanism.

### Remaining audit work

Trace prepared content through each affected renderer and verify draft filtering,
MDX-to-answer conversion, route/canonical IDs, and any additional schema emitters
before implementation. Source hashes establish common files, not complete site
compatibility. Search-feature eligibility and actual generated graphs remain to
be checked during the corresponding implementation slices.

## Confirmed I-75 identity and authorship

- User confirmed Darius Clark founded I-75 and is its main blog author; all I-75 courses are his teaching offerings.
- His existing CPA, CMA, and EA author entries are now tagged `founder`. Other authors are not marked as founders.
- Use Darius as I-75’s default blog author when a post has no explicit author; retain explicit authors such as Lindsey Garcia.
- Course instructor/provider-person references should resolve to Darius’s author entry. This is a confirmed I-75 fact, not a generic rule that every founder teaches every course.
- The hub still needs access to Darius’s author content through the planned collection integration. Do not invent another person record in schema code.
- These facts no longer require clarification. They do not establish new legal-entity names or corporate relationships between domains.

## Agreed shared authors model

- Reuse the authors collection for founder, blog-author, and course-instructor relationships. Do not create an instructor collection.
- I-75 will have one shared Darius Clark author record available to all four sites.
- Shared author content owns identity, photo, profile links, founder tag, and default description.
- Per-site author content can override the description for CPA, CMA, or EA. The hub uses the shared default unless explicitly overridden.
- Compose shared content and explicit site overrides through the existing author loading system, keyed by author ID. Existing queries and components should consume the resulting authors collection unchanged.
- The four sites describe the same person; schema identity must not split him into unrelated people merely because descriptions differ.
- SiteData holds settings and references; it does not duplicate author biographies.
- This shared-author composition is approved in principle but is not implemented yet.

## Immediate next work

1. Inspect the existing JSON author loader, reference resolution, and collection registration to determine the smallest compatible shared-author composition change.
2. Trace blog author defaults and course instructor references; preserve explicit author assignments and confirmed I-75 defaults.
3. Consolidate Darius into shared authors content, preserving any existing course-specific descriptions as explicit overrides, and expose him through the hub authors collection. Preserve other authors.
4. Verify all four collections resolve Darius once, overrides work, existing references remain valid, and no unintended author pages are introduced.
5. After these prerequisites, implement business identity and founder-tag discovery. Do not merge the discarded schema branch.

Steps 1–2 are technical investigation owned by the agent, not further questions for the user.

## Required reuse of Greastro's existing relationship systems

- Before adding schema-specific logic, trace the existing reference resolution, reverse references, relationship graph, hierarchy helpers, query snippets, and content preparation for that use case.
- Reuse those mechanisms to obtain linked authors, instructors, reviewed subjects, related offerings, and other relationships. Do not introduce a second relationship graph, custom ID parser, reverse-lookup scan, or independently maintained association table where Greastro already handles it.
- Prefer already prepared entries and resolved relationships passed by the page or component. When further resolution is necessary, use the existing query/reference APIs and their visibility rules.
- A relationship's existence does not automatically authorize emitting every related item. Schema must still match the page's displayed content and the relationship's actual meaning; reverse references do not by themselves mean a testimonial reviews the current page's subject.
- The schema resolver maps resolved content into schema properties and stable references. It is not a replacement for Greastro's content resolver.
- If a required reusable capability is missing, document that concrete gap and extend the appropriate existing Greastro layer rather than burying a general-purpose workaround in schema code.
- Add a reuse map to the technical audit: for each schema input, identify its existing collection field, query/reference helper, preparation step, and rendering consumer before implementing a new path.

## Readiness requirements before schema rollout

Architecture direction is agreed; a broad rollout is not yet approved as technically ready.
The following are agent-owned engineering requirements, not additional user questionnaires.

- Prove page collection/emission against Astro's actual rendering lifecycle. No assumptions that the head runs last; no global mutable collector leaking between pages or concurrent multisite builds. Multiple linked JSON-LD blocks are acceptable; one script is not itself a requirement.
- Specify kind-specific merge rules: stable IDs, FAQ question union, review deduplication, and actionable warnings for contradictory values. Do not blindly overwrite equal IDs or attach all related records.
- Use canonical URL and asset-resolution helpers for absolute production URLs and entity IDs. Separate a shared person's identity from site-specific biographies and preserve existing IDs when possible.
- Resolve FAQ answers from displayed content, including MDX and links, not a short SEO description when the full answer exists. Confirm draft, filtering, pagination, and interactive-content behavior from the actual rendering paths.
- Missing optional fields are omitted. Missing essential facts produce an actionable build warning identifying the entry and schema kind; malformed output must not ship. Broken internal references and contradictory identity should fail validation. Do not invent values to satisfy a validator.
- Serialize JSON-LD through the existing safe serializer, verifying that content containing closing script tags cannot break out of the script element.
- Separate valid Schema.org representation from current Google search-feature requirements. Do not discard semantically useful nodes solely because Google lacks a rich-result feature for the type.
- Reviews require the correct reviewed subject and real ratings. Do not use founder status to imply employment or teaching, or general testimonials to imply course-specific reviews.
- First implementation scope: shared authors and active-site configuration prerequisites, then business/website/person identity. Follow with page subjects/breadcrumbs, then displayed sections and offerings. Additional types are supported when real content requires them, not speculatively.
- Gate rollout on generated-output checks for zero/one/multiple founders, explicit author overrides, shared-author description overrides, repeated sections, missing references, safe serialization, canonical URLs, and cross-page/site isolation. Preserve visible content and routing.
- Migrate in isolated commits, remove superseded emitters in the same slice, and retain a straightforward rollback. Koi Crest and archived projects remain excluded.

### Search expectations checked 2026-09-28

- Google states FAQ rich results stopped appearing May 7, 2026. FAQPage markup must not be sold as a Google FAQ-dropdown benefit. Source: https://developers.google.com/search/updates (May 8 and June 15, 2026 entries).
- Organization/LocalBusiness reviews controlled by the reviewed business are not eligible for Google's self-serving review stars. Do not relabel them as product/course reviews to bypass that restriction. Source: https://developers.google.com/search/docs/appearance/structured-data/review-snippet
- Structured data must represent actual page content; valid markup does not guarantee rich-result appearance. Source: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
- Validate Schema.org semantics and supported Google features separately; assess actual search impact after deployment without promising rankings or rich-result appearance.

## Vocabulary reference and AEO objective

- Schema.org (https://schema.org/) is the primary reference for types, properties, and relationships. Check the relevant type/property definitions as each kind is implemented.
- AEO is an explicit project objective alongside SEO. Favor clear identities, accurate relationships, and structured answers grounded in accessible visible content.
- Evaluate three concerns separately: Schema.org correctness, eligibility for a particular search engine's features, and usefulness of the content to answer engines.
- Google's supported rich-result types do not define the limits of this integration. Conversely, valid Schema.org markup does not guarantee rankings, rich results, AI inclusion, or citations.
- Add types when they accurately describe existing content; do not expand markup merely to increase the number of types emitted.

## Concrete implementation map

Status: source paths inspected; design below is the implementation specification.
The page-collection lifecycle still requires a small executable proof before adoption.
No schema implementation or shared-author loader changes were made during this step.

### Reuse map

| Input | Existing mechanism | Schema integration boundary |
| --- | --- | --- |
| Tagged founders | `src/utils/query/snippets.ts`: `byTag("authors", "founder").all()` | Identity resolver consumes published author entries, produces Person nodes and founder references together. |
| Explicit author / instructor | `src/utils/query/relations.ts`: `getReferencedEntries`, existing reference normalization and author-resolution helpers | Resolve the specified field and target collection; do not assume all person references mean authorship or instruction. |
| Reverse associations | `getReferencingEntries` / `getRelations` in the same module | Use only when the relationship is needed; do not re-scan collections or automatically emit all reverse matches. |
| Parent/child hierarchy | `src/utils/query/hierarchy.ts` and `query/graph.ts` | Reuse for relationships; use existing route/breadcrumb helpers for actual navigational breadcrumbs, not every content parent. |
| Published entries | `query/query.ts` uses `getPublishedCollection`; `graph.ts` also builds from published content | Retain draft filtering through the existing paths. |
| Displayed section entries | `ContentRenderer.astro` → `prepareCollectionEntries` / `prepareEntry` in `utils/collections/prepare.ts` → variant | Pass the same prepared items to schema; do not run a second display-selection query. |
| URLs and link behavior | `prepareEntry` invokes `shouldItemHavePage`, `shouldItemUseRootPath`, `mergeLinkBehavior`, and `applyLinkBehavior` | Preserve resolved URLs. An entry without its own page must not receive a fabricated page URL. |
| Full FAQ answer | `prepareEntry` retains raw `body` as `content` plus a lazy `render` closure; `ContentBridge` renders it | Raw MDX is NOT the visible answer. Reuse the rendering result at the bridge/answer boundary; do not simply strip imports/tags with regex or fall back to a short description when a full answer exists. |
| I-75 course pricing | Current `courseSchema.ts` receives pricing entries from its caller | Preserve the caller-supplied offers and trace filtering at `PartPricingLayout.astro`; no independent schema pricing query. |
| Serialization | `src/components/JsonLd.astro` | Currently uses raw `JSON.stringify` in `set:html`. Centralize script-safe escaping here before increasing use. |

### Shared authors: exact data and loader design

Files in I-75:

- New shared content: `src/content/authors/authors.json` containing Darius's common fields and `founder` tag.
- Existing `sites/{cpa,cma,ea}/src/content/authors/authors.json`: retain Lindsey as a full local author; reduce Darius to ID plus intentional site-specific fields.
- Existing Darius descriptions are all `Author`; do not invent new biographies. His role differs by course (`CPA`, `CMA`, `EA` instructor), so preserve that as a local override too.
- Add hub authors registration in `sites/index/src/content.config.ts` and collection metadata controlling page generation. Do not introduce new public author routes as a side effect.
- Extend `src/utils/loaders/loaderUtils.ts` with an optional layered-file mode, preserving the existing `FileLoad(collection, filename)` behavior. Implement reusable merging once in the loader layer and carry that capability to Greastro.
- Register the same resolved `authors` collection name on every site; queries, references, and cards remain unchanged.

Composition rules:

1. Resolve shared and local paths relative to the configured Astro project root, not an assumed shell working directory.
2. Merge entries by stable `id`; reject duplicate IDs within a single source.
3. Local scalar fields override shared values. Merge object fields by key; arrays replace when explicitly supplied. Missing fields inherit; explicit empty values retain their ordinary schema meaning. Document array replacement so tags are not accidentally lost.
4. Validate the final merged author against the existing collection schema; partial overrides are not independent author records.
5. Preserve local-only authors. Removing an override reverts to the shared value. Removing an entry from all sources removes it from the loader store.
6. Watch both sources in development and refresh content on changes. Do not use a built-in file parser that silently misses updates to its second input.
7. Fail with a useful source/entry diagnostic for malformed content or invalid references.

Astro's current FileLoad wrappers only call `astroFile` with one path. The extension
therefore belongs in the existing loader layer, not in the schema resolver.
Reference: https://docs.astro.build/en/reference/content-loader-reference/

### Active-site configuration contract

- Use `@site/content/siteData` for active-site configuration consumed by portable schema code.
- Standalone projects: add `@site` → local `src` in `astro.config.mjs` and the matching TypeScript path in `tsconfig.json`.
- I-75: retain its existing per-workspace `@site` Vite alias; verify matching TypeScript paths in each workspace before implementation.
- Keep `@` pointing at shared implementation code. The I-75 root `src/content/siteData.ts` remains shared defaults, not a complete active-site identity.
- Apply the same active-site convention to schema mappings if they are consumed by the shared resolver. Do not duplicate mappings just to satisfy an import: a workspace can re-export shared mapping code when appropriate.
- Only update relevant consumers; no repository-wide alias replacement.

### Page collection and emission design

Current behavior: `Schema.astro` resolves and immediately outputs a block;
`SEO.astro` outputs the identity/page graph in the head; `resolve.ts` uses locals
to skip repeated section kinds. There is no complete page collector today.

Identity slice: retain direct SEO emission initially. It does not depend on
sections, so founder migration does not need to wait for whole-page aggregation.

Section slice candidate:

- Keep contribution state on the render/request's `Astro.locals`, never a module singleton.
- Prototype a render boundary that awaits the contributing slot before serializing section nodes. `Astro.slots.render()` provides asynchronous slot rendering, but preserving islands, scoped styles, head contributions, and avoiding double rendering must be demonstrated against the installed Astro version.
- Inspect `BaseLayout.astro`, `MainLayout.astro`, and named head slots in each pilot. Include header/footer contributors if they contain schema-bearing content. Merely putting an emitter at the bottom of a template does not prove evaluation order.
- Keep identity output in the head and aggregated section output in the body if that simplifies correctness. One script is not a requirement.
- Resolve page subjects before section contribution; use explicit subjects from content relationships for reviews rather than defaulting every review to the current page subject.
- If a full-page boundary breaks rendering behavior, use an explicit section registration boundary or another proven existing lifecycle integration. Do not ship an unverified collector or parse the entire page to guess its schema.

Reference: https://docs.astro.build/en/reference/astro-syntax/#astroslotsrender
This is a design candidate, not a claim of verified rendering behavior.

### First implementation slice: files and checks

| Change | Files / locations | Acceptance checks |
| --- | --- | --- |
| Shared authors prerequisite | I-75 shared/local author JSON; `utils/loaders/loaderUtils.ts`; four `content.config.ts` registrations; hub authors metadata | One Darius per site; role overrides retained; shared edits propagate; Lindsey retained; source changes/deletions refresh; no new routes. |
| Active-site contract | Greastro and standalone pilot `astro.config.mjs`, `tsconfig.json`; schema imports | Correct domain/settings per build; root defaults never mistaken for a site; current exports unchanged. |
| Founder discovery | `utils/schema/identity.ts`; `layouts/SEO.astro` | Zero/one/multiple tagged founders; every emitted founder reference has matching Person data; explicit page authors still emitted; no draft founders. |
| Separate authorship | `layouts/collections/BlogLayout.astro`, existing `utils/seo.ts` helpers; relevant siteData exports | I-75 defaults to Darius; explicit Lindsey assignments preserved; adding another founder does not change post authorship. Use ordinary author references for any explicit sitewide default. |
| Person identity | Identity helpers plus shared author metadata only if existing canonical fields are insufficient | Same Darius identity across sites; descriptions may differ without contradictory global identity; no new schema-specific person collection. |
| Safe output | `components/JsonLd.astro`; replace remaining direct serializers as their slices migrate | JSON parses; closing-script text is escaped; no executable content escapes the data block. |
| Documentation | `utils/schema/README.md`, relevant AGENTS schema guidance, this plan | Remove obsolete instructions to configure founder in siteData; document author tags, shared overrides, and separation of default authorship. |

Do not remove I-75's `organization.ts` until all imports of its organization and
instructor IDs have been migrated. Replace old and new emission together so both
do not run. Preserve existing business identities until any change is deliberately
justified; the same founder does not alone prove multiple domains are one legal entity.

Readiness: prerequisites and identity work have a concrete implementation path.
FAQ aggregation is gated on the rendering proof; broader rollout remains gated on
the recorded site-specific content issues. These are agent-owned tasks, not user questions.

## Expanded cross-project drift audit

See [SCHEMA_DRIFT_AUDIT.md](docs/SCHEMA_DRIFT_AUDIT.md) for the site-by-site
integration risks, concrete source paths, intentional adaptations, and repair order.
This supersedes the earlier assumption that matching schema-core files establish
site readiness. It also adds Certified Bag Chasers, whose MDX author was missed
by the JSON-only inventory. Koi Crest remains excluded.

New preparation priorities: remove manufactured rating defaults before review
migration; distinguish installed utilities from actual layout integration; support
MDX authors; preserve typed reference/reverse-reference paths; adapt custom
renderers rather than querying schema content independently. These findings are
source-level; generated-output validation remains an implementation gate.

## Pre-schema preparation — revised user direction

This section supersedes conflicting earlier recommendations, especially keeping
Certified Bag Chasers authors in MDX. Current task: revise planning documents;
no application-code migration is performed by this documentation step.

### 1. Stop manufacturing testimonial ratings

Proposed fix:

- Replace collection `rating.default(5)` with an optional validated rating, using
  the existing rating scale (currently 1–5 where inspected).
- Remove presentation fallbacks such as `rating = 5`. Show stars only when a real
  rating exists; unrated testimonials retain their text, author, media, and card.
- Preserve explicit source ratings. Check provenance where prior imports may
  have persisted defaults; neither delete nor certify historical ratings blindly.
- Compute aggregates from genuine rated reviews of the same subject. Keep rated
  counts distinct from total testimonial counts; do not pretend unrated reviews
  supplied stars.
- Preserve layout, typography, carousel behavior, and design. Absence of fabricated
  stars is an intentional data-correctness change, not a redesign. Verify card
  spacing for unrated entries.

### 2. Connect the actual rendering path

Installed schema utilities are code files, not automatically active behavior.
For each pilot, trace the routed page → layout → SEO/component emitter. Reuse
existing utilities at those actual call sites and retire superseded output in the
same change. Do not introduce a parallel layout or replace brand-specific layouts.
Verify generated output rather than inferring readiness from matching filenames.
Identity wiring belongs to the first schema implementation slice; the pre-schema
step establishes the call-site map and removes blockers, not a half-migrated graph.

### 3. Keep testimonial UI; reuse preparation wherever it renders

- Yes: use the existing query/preparation utilities wherever testimonials are
  rendered, including custom carousels. Do not rebuild those UIs to match the
  template's visual variant.
- Extract duplicated data-selection/preparation only when the existing utility
  truly covers it. Keep local image sizing, animation copies, and presentation
  props in the renderer.
- Schema consumes the exact logical testimonial set shown by the renderer before
  decorative carousel duplication. No extra schema-only testimonial query.
- Reuse explicit content references for the reviewed subject. Mere placement on
  a course/service page must not reclassify a business testimonial.
- If the renderer already follows the required path, leave it alone. A raw
  collection call is a candidate for investigation, not automatic proof of a bug.

### 4. Certified Bag Chasers authors become JSON

User selected JSON author storage for this project.

- Inspect the full MDX author and every consuming component before conversion.
- Move frontmatter fields into `src/content/authors/authors.json`, preserving the
  `arold-norelus` ID, founder tag, image, social links, credentials, and other data.
- Inspect and preserve the MDX body and any dynamic siteData expressions. If
  visible prose or component composition lives there, retain its rendering using
  an existing content/layout mechanism; do not silently drop it or store JSX as
  a JSON string. Record any necessary narrow adapter before replacing the loader.
- Switch the authors registration to the existing JSON FileLoad pathway. Remove
  the superseded author source only once parity is demonstrated.
- Validate references, route stability, rendered biography, images, and author
  schema. This decision does not imply every other collection must become JSON.

### 5. Correct founder and business identity sources across in-scope sites

- Use existing verified site content and the user's confirmed facts to replace
  placeholder author/business identities. Tag actual founders in author content.
- Darius Clark and Arold Norelus are established facts; Hymanson's current content
  identifies Gerald S. Hymanson. Do not ask for those names again.
- Remove hardcoded founder objects and siteData founder fields when the tagged
  author path is ready, preserving explicit/default post authorship separately.
- Do not fabricate legal names, founder relationships, employment, or biographies.
  If the real fact cannot be established, list the exact missing fact and omit
  the unsupported schema claim pending clarification.
- Keep the template's example author useful and clearly illustrative. Client
  sites must not publish template identities as real founders.
- Koi Crest and archived projects remain excluded. Do not undo unrelated existing
  edits or broaden cleanup to all project content.

### 6. Template plumbing fixes owned by the agent

- FAQ semantics: derive actual question/answer usage from content/collection
  context, not the visual choice of an accordion. Trace existing metadata before
  adding a new switch.
- Repeated sections: aggregate rather than discard later contributions; dedupe
  by stable identity, retain distinct questions, and diagnose conflicting values.
- Answer text: reuse rendered answer content. Verify raw Markdown/MDX behavior
  before choosing a conversion method; preserve readable links and paragraphs.
- Serialization: centralize script-safe JSON serialization and migrate inline
  output through it; test closing-script content and JSON round-tripping.
- Lifecycle: prove collection timing and isolation in the installed Astro version
  before adopting a collector. No shared mutable state across pages or sites.

## Execution gates and change-of-plan policy

The audit is evidence to investigate, not an immutable specification.

1. **Recheck:** Inspect the current file, caller, content, and output before each
   edit. Earlier line numbers/hashes can be stale; comments are not runtime proof.
2. **Reproduce:** Capture the actual mismatch or establish the missing capability
   with a focused fixture/generated page. Classify it as confirmed, intentional,
   already fixed, or not reproduced.
3. **Choose the smallest fix:** Reuse the existing Greastro mechanism when it
   works. If the proposed fix is wrong, revise the plan before implementing a
   different approach. Do not force code to fit this document.
4. **Preserve behavior:** Compare routes, visible content, author references,
   selections/order, media, and UI before/after. Schema correctness does not
   justify losing content or changing design.
5. **Verify:** Run focused tests and representative builds/output checks; perform
   visual checks for renderer changes and removal of rating fallbacks.
6. **Record:** For each preparation item, log evidence, chosen files, result,
   validation, and any deviation. Mark pending/blocked accurately rather than
   declaring all sites ready because a pilot passed.
7. **Isolate:** Keep changes in small reviewable commits; do not mix unrelated
   fixes or merge the discarded I-75 schema branch. Preserve existing user work.

Routine engineering corrections require no additional user approval. Ask only
when the new evidence requires a real business fact, changes the agreed UI or
scope, or changes the user's maintenance workflow materially.

### Preparation exit checklist

- [ ] Source/call-site findings reverified for each pilot.
- [ ] Rating defaults removed safely; genuine ratings preserved.
- [ ] Shared Darius record and site overrides resolve correctly on all four sites.
- [ ] Certified Bag Chasers JSON author conversion preserves rendered content.
- [ ] Real founder/business data established on pilots; unresolved sites explicitly listed.
- [ ] Active-site configuration access works without changing existing values.
- [ ] Testimonial preparation reused without UI redesign or selection changes.
- [ ] Script-safe serializer verified.
- [ ] Collector/answer-extraction proof completed before section schema rollout.
- [ ] Old-emitter replacement plan and baseline output captured.

Identity implementation can start when its own prerequisites pass; unrelated
later section work need not block it. Broad site rollout requires per-site checks.

## Preparation progress: template foundation and abandoned branches

- Started implementation in Greastro on main; existing unrelated edits preserved.
- Added `@site` alias to Vite and TypeScript, pointing to local `src` for standalone
  template use. Identity/resolver/transforms now consume active-site settings
  through it; resolver mapping access uses the same active-site contract.
- Added `src/utils/schema/serialize.ts` and wired `JsonLd.astro` through it.
  Closing-script input and Unicode separators are safely escaped; JSON round-trip
  assertion passed with original content preserved.
- Greastro production build passed. It reported a robots-llms warning about absent
  manifest entries in `dist/__seo/`; this is recorded for follow-up, not counted
  as proof of schema correctness or silently attributed to this change.
- Deleted abandoned local schema branches: Greastro `feat/schema-system`; I-75
  `feat/schema` and `feat/schema-v2`. Verified recovery bundles were saved first
  at `/private/tmp/greastro-schema-branch-recovery/{greastro,i75}.bundle`.
  Unrelated branches and all current working-tree edits were left intact. Deleting
  branch names does not revert schema code previously merged into main.
- No commits or pushes performed. Shared authors, rating cleanup, and subsequent
  schema slices remain pending; the entire preparation checklist is not complete.


## Cross-site instruction preservation and follow-up verification

- Read each target site's current AGENTS.md and referenced project instructions
  before editing that site; do not replace them with the template's file.
- Preserve sanctioned integrations, deployment mode, custom collection mappings,
  routing, legal copy, and UI requirements. Existing approved project differences
  take precedence over a blanket template replacement.
- Keep Koi Crest and archived projects excluded. Preserve all unrelated working
  changes, including current video-thumbnail work.
- Roll out the active-site alias in both Vite and TypeScript before migrating
  schema imports. Standalone maps to local src; multisite maps to workspace src.
- Follow-up review found `kinds/offerings.ts` and `breadcrumbSchema.ts` still using
  the old siteData import; both now use the active-site contract in Greastro.
- The reviewed Greastro, John's Pro Roofing, Koi Roofing and Solar, and I-75
  AGENTS.md files show no working-tree changes. Site-specific instructions were
  not rewritten during preparation.

## Author page settings verified before shared loading

- Current Greastro and I-75 CPA/CMA/EA author metadata explicitly sets both
  `hasPage: true` and `itemsHasPage: true`. No author-entry page overrides were
  found in those inspected author files. This differs from the user's usual
  no-author-page setup; do not silently remove their existing routes.
- `hasPage` on collection metadata controls the collection index;
  `itemsHasPage` controls author detail pages. Entry-level `hasPage` takes
  precedence through the existing page rules.
- Shared author records remain usable for queries/references/schema even when
  both page-generation flags are false. Schema must not require public profiles.
- The new hub authors collection should set both flags false to avoid adding
  routes. Existing sites retain their current flags during consolidation.
- I-75's author registrations directly call Astro `file(...)`, not FileLoad;
  switch those registrations to the planned shared loader explicitly. Do not
  assume extending loaderUtils alone will activate shared authors.

## Author page default — user correction

- Author index/detail pages should normally be disabled. Set `hasPage: false` and `itemsHasPage: false` in authors metadata; opt into public profiles only when intentional.
- Applied to Greastro and I-75 CPA/CMA/EA. This supersedes the earlier instruction to retain their enabled author routes. The future hub collection uses the same disabled defaults.
- Author content, bylines, references, and Person schema remain available without public author pages. Other existing sites require checking their intended author-page use before changing routes.

### Defect recorded: undeveloped author pages

Enabled author metadata generated thin title-only profiles even though no useful
author-page experience had been built. This is now recorded in the drift audit,
with the applied disabled defaults and build verification. No new author-page
design is required for the schema integration. Extend setup checks to other
reference-only collections rather than assuming every registered collection
should generate routes.

Next implementation task remains shared-author loading: extend the existing
loader, consolidate Darius with per-site overrides, register hub authors with
pages disabled, and verify reference/content parity and source-change handling.

## Greastro implementation checkpoint — 2026-09-28

Execution order confirmed by user: finish Greastro, then migrate in-scope sites,
then move to later work. Koi Crest and archived projects remain excluded.
Earlier planning statements that these template capabilities are unimplemented
are superseded by this checkpoint; site rollout is still pending.

Implemented in the template:

- Optional layered JSON FileLoad; shared/local merging by ID, duplicate detection,
  validation after merging, and watch handling for change/removal/restoration.
  Ordinary standalone FileLoad calls remain unchanged. Shared assets should use
  public root-relative URLs; relative asset provenance across layers is not
  automatically rebased (documented in the schema README).
- Founder discovery through the existing byTag query, with matching Person nodes.
  Removed siteData.founder; independent defaultAuthor/defaultInstructor settings
  preserve role separation. No automatic worksFor assertion for authors.
- ContentBridge captures the actual rendered answer, retaining prose/list/link
  markup while excluding script/navigation/hydration content using ultrahtml
  (already in the dependency tree, now declared directly). Rendering failures in
  schema-bearing answers fail rather than falling back to unrendered MDX.
- FAQ semantics come from collection context, not every accordion. Prepared
  entries now retain their collection name for stable deduplication.
- Request-local section collector and awaited body boundary retain later sections,
  dedupe matching content, detect conflicts and include header/footer contributors.
  Existing identity and page-subject emitters remain; one script is not required.
- Reviews aggregate the displayed set; unrated cards no longer invent stars.
  Explicit reviewedItem references use existing query/reference/page preparation;
  unspecified business reviews do not become offering reviews based on location.
- Exact nonnegative prices support zero, reject ranges/promotional copy, and avoid
  mismatched currency symbols. No invented stock availability or course mode.
  Instructor data belongs on a CourseInstance and resolves an actual author.
- Updated schema README and the schema paragraph in AGENTS.md to remove obsolete
  founder settings. All unrelated instructions and video-thumbnail edits retained.

Verification:

- Six focused tests pass: source merging/watching, section isolation/dedupe,
  answer HTML, numeric truthfulness and script-safe serialization.
- Actual Astro build fixture passes: multiple overlapping FAQ sections, a non-FAQ
  accordion, complete MDX list output, founder graph, business review association,
  rated/unrated aggregate counts and surviving React hydration markup.
- Chrome interaction verified `/faq`: the accordion opens and displays the
  rendered answer after the body-boundary change. Verification tab closed.
- Production build passes; 22 generated JSON-LD blocks parse successfully. Fixture
  route removed and final build excludes it. Author routes remain disabled.
- Full astro check matches a temporary checkout of HEAD exactly: 58 existing
  errors, zero newly introduced errors. This is not a clean full-project typecheck.
- Existing robots-llms manifest-directory warning remains a separate AEO issue;
  the schema work did not introduce it. No commits or pushes performed.

Next rollout remains I-75 (shared Darius + per-site role overrides, all four
workspace identities, source/caller migration together), then audited standalone
sites with their documented customizations. Missing business facts must be
reported rather than replaced with guesses. Additional domain-specific schema
kinds remain future extensions, not implemented coverage of all Schema.org types.

## Generated AEO output and I-75 shared authors — 2026-09-28

- User reaffirmed: `llms.txt` is generated on every build. Never hand-edit it;
  fixes belong in the source content/configuration or generator. The same applies
  to `llms-full.txt` and `robots.txt`. This is a migration invariant.
- Reproduced the Greastro warning: adapter builds pass `dist/client` to the
  completion hook, while SEO writes manifests under `dist/__seo`. Reused I-75's
  existing parent-directory manifest lookup in Greastro, including cleanup.
- Both generators now take the source-content root from Astro's resolved config
  instead of guessing from the output directory. That fixes source lookup in
  adapter builds and respects the active multisite workspace.
- Greastro build passes without the missing-manifest warning. Its regenerated
  llms.txt contains page links, and llms-full.txt contains 4,735 characters.
  This supersedes the previous checkpoint's unresolved AEO warning.
- I-75 now uses the template's layered loader unchanged. Darius's common record
  lives in `src/content/authors/authors.json`; local records retain course-specific
  roles. Lindsey remains local and unchanged. The hub has an authors collection
  with both page flags false and inherits the shared Darius record.
- Before/after merged JSON comparison confirmed exact value parity for existing
  CPA/CMA/EA author records. Four persisted tests verify shared description updates,
  local roles, founder tags, Lindsey preservation and page flags across all sites.
- All four I-75 production builds passed. Each regenerated llms.txt has its own
  site heading and links; no author routes were generated. Existing working-tree
  blog/FAQ/layout/settings changes were preserved. No commits or pushes.
- This completes I-75's shared-author prerequisite, not its complete schema
  migration. Next: migrate organization/person/course consumers together,
  preserving current organization IDs and caller-selected pricing, followed by
  FAQ/testimonial emitters and generated-output checks. Do not leave old and new
  schema emitters active simultaneously. Other sites remain queued.


## Current rollout gate — 2026-09-29

This supersedes earlier rollout ordering: finish and test Greastro, then all nine
in-scope standalone sites, before resuming I-75 schema wiring. Koi Crest and
archived projects remain excluded. No commit or push has been performed.

- Greastro's 58 baseline type errors are repaired: `astro check` reports zero
  errors and zero warnings (56 hints). Six focused tests and the expanded Astro
  build fixture pass; final production build passes after fixture removal.
- Schema.org Validator accepted the built integration fixture graph with zero
  errors and zero warnings (six top-level items, including nested identity,
  review, rating, offer and instructor data). This checks vocabulary/structure;
  it does not certify business facts or Google rich-result eligibility.
- All nine standalone baseline builds pass. Route/text snapshots are preserved
  in temporary audit artifacts for comparison after migration.
- User-confirmed founder facts: Farias Demolition — Kenn Faria; John's Pro
  Roofing — Charlie John. HydraIV's founder is unknown: omit the claim.
- Existing Vercel Analytics and Speed Insights mounts in John's and Koi Roofing
  are absent from their AGENTS allowlist tables. This documentation mismatch was
  reported; migration preserves existing integrations, without adding trackers.

### Standalone rollout checkpoint — 2026-09-29

The shared resolver, safe JSON-LD output, rendered-answer collection, active-site
alias, founder discovery, optional ratings and generated crawler-file fixes are
now ported into all nine standalone sites. Site-specific layouts and mappings
remain adapters around the shared code. This is a **tested implementation
checkpoint, not final rollout approval**. I-75 remains on hold; Koi Crest and
archived projects remain excluded. Nothing has been committed or pushed.

**Koi FAQ conversion requested by the user is complete.** All 126 entries moved
from `src/content/faq/faqs.json` to individual MDX files, with answers in the body.
`GlobLoad("faq")` and the existing ContentBridge now supply rendered answers to
both the accordion and schema. A comparison against the pre-conversion JSON
verified every answer, ID, title, order and relationship field. Numeric IDs are
deliberately retained as filenames. Service-line membership remains plain strings;
`post` and `monmouthPage` associations are preserved. No FAQ routes were enabled.
The production build passes with 1,787 HTML files including redirects, and
`astro check` reports zero errors/warnings. The generated HTML contains 596
FAQ-bearing pages; all emitted question/answer text matches that page's HTML.

Other completed adapters:

- John's uses Charlie John and Farias uses Kenn Faria as tagged founders.
  HydraIV and Yungskarz emit no unverified founder claims. Thin author pages are
  disabled; CBC's existing useful author page remains enabled.
- CBC authors now load from JSON. Arold's existing MDX biography lives in its
  content collection and is reused by the existing card and author-page layout.
  The comparison found no visible page-text changes from that move.
- Koi retains its location hierarchy, local content scanner, roofing/solar
  collections, route behavior, design and established tracker configuration.
- Farias and HydraIV's custom FAQ shells capture their rendered MDX answers
  through the same answer boundary rather than handing raw MDX to schema.
- John's review schema uses the card's shared excerpt helper and omits ratings
  that its cards do not show. Koi excludes video-only cards whose written quotes
  are not rendered. Missing ratings no longer turn into five-star defaults.
- Griffin/Webmaxxers carousels use the existing query/preparation path. Their
  schema uses the same descriptions passed to the carousel, with no invented
  ratings. Three later slides per site still require browser interaction QA.
- CBC's actual product wrapper now registers priced products. Its local map
  reads the published FREE status as zero and the published `/month` price note
  as monthly billing. Commented-out written testimonials stay out of schema.
- The shared query snippets preserve their concrete collection types. Local
  component type adapters preserve each site's custom fields and presentation.

Latest checks (type hints are not counted as errors):

| Project | Production build | `astro check` errors | FAQ pages |
|---|---|---:|---:|
| Greastro | Pass | 0 | 2 |
| John's Pro Roofing | Pass | 0 | 9 |
| Koi Roofing and Solar | Pass | 0 | 596 |
| Farias Demolition | Pass | 0 | 2 |
| Griffin's Web Services | Pass | 64 | 1 |
| Hymanson Law | Pass | 0 | 4 |
| Yungskarz | Pass | 0 | 0 |
| Webmaxxers | Pass | 54 | 1 |
| HydraIV | Pass | 0 | 2 |
| Certified Bag Chasers | Pass | 5 | 0 |

Six focused Greastro tests pass. `tests/schema-output.py` now provides a reusable
audit of the production HTML: JSON parsing, one FAQPage per page, question/answer
parity, review-text parity, numeric offers/ratings, founder-reference resolution
and the presence of regenerated robots/LLMs files. All ten outputs pass those
assertions. Later client-only carousel slides are reported separately as requiring
browser checks; serialized props alone do not prove they render correctly.

Run from Greastro after building the relevant projects:

```sh
node --test tests/schema-core.test.mjs tests/schema-serialization.test.mjs tests/layered-file.test.mjs
python3 tests/schema-output.py . ../johns-pro-roofing ../KoiRoofingandSolar ../FariasDemolition ../griffinswebservices ../hymanson-law ../yungskarz ../webmaxxers ../hydraIV ../certified-bag-chasers
```

Remaining gates before calling the standalone rollout complete:

1. Resolve/review the remaining Griffin/Webmaxxers type errors in their custom
   media, filters, experimental sections and legacy collection callers. Do not
   hide them with TypeScript exclusions or blanket `any`. CBC's five remaining
   errors are in unmounted legacy consent components that refer to removed core
   files; Zest currently owns consent. Reconcile those obsolete components with
   the existing Zest integration rather than adding a second consent engine.
2. Complete browser QA for Koi's hydrated MDX accordion, Farias's custom FAQ,
   CBC's retained author biography and both interactive review carousels. The
   build/text comparisons do not replace interaction checks.
3. Validate representative **actual standalone** graphs externally. Only the
   Greastro integration fixture has a confirmed Schema.org Validator result
   (zero errors/warnings). The browser clipboard failed while submitting the
   combined standalone samples; that attempt is not a successful validation.
4. Finish remaining content/coverage adapters: CBC's unpriced mentorship and
   upcoming course currently produce no Product (the kind requires offers).
   Give these their appropriate Service/Course ownership via existing layout
   conventions, without inventing prices. CBC's FAQ index currently renders a
   card grid, not a declared full-answer FAQ section; inspect its actual content
   before changing semantics. HydraIV/Yungskarz still have starter image fallbacks
   in SEO; use verified brand assets/settings, not a fabricated logo or identity.
5. Review per-repository diffs and commit boundaries, then obtain a clean final
   production build/output audit. Do not resume I-75 until these gates are done.

### Greastro production deployment — 2026-09-29

At the user's request, deployed the current Greastro working tree to
https://greastro.vercel.app. Final deployment
`dpl_GVMUQvv6X9LbztNL4tUVw9iUocNh` is Ready. No Git commit/push was made.

The final deployment passed 25 HTTP checks and the generated-schema audit
(22 JSON-LD blocks, no audit errors). Chrome confirmed both FAQ answers work.
Testing exposed a sample FAQ's embedded navigation header; removed it from the
MDX source and redeployed. Schema.org Validator accepted the downloaded live
page/FAQ/service/blog/review samples with zero errors/warnings. Direct URL
validation is blocked by Vercel's checkpoint; code-snippet validation used actual
HTML retrieved through authenticated Vercel CLI requests. Details, limitations,
deployment links and saved evidence are in
[the production validation record](docs/SCHEMA_DEPLOYMENT_VALIDATION.md).

This completes the requested Greastro deployment/live test. It does not complete
the remaining standalone rollout gates or the future schema catalog. I-75 stays
on hold and no other site was deployed.

### Extension-readiness review — 2026-09-29

Historical findings before the reliability pass below; preserve these examples
as regression cases, not as a claim that the repairs are still pending.

The user asked whether less usual renderers and future content types can safely
use the system. The shared content/rendering boundary, page-local collector and
safe serializer remain useful foundations. Readiness of the existing demo does
not establish coverage of all extension scenarios.

All six existing focused tests passed again. An isolated executable check used
the actual resolver, offering/section kinds and collector, with Astro-dependent
identity and transforms stubbed. It reproduced the following behaviors; it was
not a full Astro build or browser test. The results are saved in
`docs/schema-validation/greastro-extension-review-2026-09-29.json`.

| Confirmed case | Current behavior | Required follow-up |
| --- | --- | --- |
| Two distinct item subjects of the same kind on one page | Both get the page URL plus `#service` (or the respective kind), regardless of entry ID. | Distinguish page-subject identity from embedded item identity using existing prepared URLs and collection IDs. Preserve established IDs where they already identify the correct entity. Test multiple same-kind items and cross-page references. |
| Explicit canonical URL | SEO accepts `seo.canonicalUrl`, while the subject/section resolver reconstructs a URL from siteData + pathname and ignores that override. | Share the resolved canonical context using the existing URL/SEO mechanisms; test canonical overrides, trailing slashes and references together. Do not blindly equate every entity URL with its display page. |
| Entry/component overrides | An entry's `schema.offers` can supply a negative price after the price transform; a section's `extra.mainEntity` can replace the captured FAQ answers. Both reproductions emitted without warnings. | Validate the final composed node and constrain changes to identity and content-derived fields. Keep useful custom mappings without allowing overrides to bypass numeric/content checks. Add regression tests and output-audit coverage. |

Additional source-inspection findings to address when relevant:

- `identity.entriesOf` catches all query errors and returns an empty array. A
  genuinely absent optional collection should be distinguishable from a broken
  lookup; unexpected failures must not silently remove identity/contact data.
- `transforms.reviewTarget` recognizes the literal collection names `services`,
  `courses` and `products`. Custom collection names fall back to `Thing` and an
  `#item` identity. Resolve offering kinds/identities through the existing layout,
  metadata and reference contracts instead of growing a second naming registry.
- Identity currently assumes a business plus author people and classifies
  local/online behavior using a short type list. A solo-artist site and more
  complex organizations need an explicit identity review; changing a type string
  alone does not establish appropriate properties or relationships.
- Missing required item fields omit the node with a warning; custom sections
  outside SchemaBoundary are not emitted. Client-only content, advanced pricing,
  new kinds and rich MDX beyond the current answer extractor require their own
  adapters and verification. These are integration requirements, not evidence
  that the tested FAQ pages are failing.

Recommended next work: repair the reproduced shared-core gaps, clarify lookup
errors and add focused coverage, then repeat the affected build/output checks
before continuing the approved site order. No wholesale rewrite is indicated.
The previously discussed optional mapping configuration / schema-folder move
is still a proposal; `src/content/schemaMap.ts` remains the active implementation.

### Greastro reliability pass — 2026-09-29

User authorized the fixes and specifically required reuse of the existing URL
system. Implemented in Greastro only; no commit, push or deployment in this pass.

**URL and identity ownership**

- `prepareEntry` continues to use `shouldItemHavePage`, `shouldItemUseRootPath`,
  `mergeLinkBehavior` and `applyLinkBehavior`. It now exposes `pageUrl` and
  `canonicalUrl` alongside the navigation `url`, so an external checkout/contact
  link cannot be mistaken for the generated page route. Individual preparation
  resolves the parent through the existing query system when no entry map is
  supplied. Explicit map-link fallbacks remain intact; an explicit link mode of
  `none` disables the link.
- Moved the canonical/absolute-web-link rules into the existing links utility;
  merged SEO settings and page-local canonical context live in `utils/seo.ts`.
  BaseLayout, SEO, page subjects, FAQ aggregation and breadcrumb destinations
  consume those rules. Conflicting canonical settings fail explicitly. Section
  IDs resolve after the page canonical is known, including early collection.
- `schema/itemIdentity.ts` consumes prepared results rather than recreating
  routing rules. Existing page subjects retain `canonical#kind`; embedded entries
  with pages reuse their prepared canonical. Page-less entries use fragments
  containing kind/collection/ID. Distinct items sharing a checkout remain distinct;
  contradictory descriptions claiming one item ID fail the build.
- Offering layouts export their registered `schemaKind`. Review references use
  existing layout selection plus preparation and the same identity helper, replacing
  the hardcoded services/courses/products collection-name table. ServiceLayout is
  wired; future site offering layouts need the same declaration when migrated.

**Validation and diagnostics**

- Free-form mappings/overrides cannot replace IDs, types, URLs, captured FAQ
  inputs or generated FAQ/review relationships. Final composed output is checked
  for valid numeric prices/currency, offer shape, rating bounds/counts and
  non-finite numbers; safe serialization repeats those checks at emission.
- Missing optional collections remain empty. Unexpected query failures for a
  configured collection now surface with context; explicit missing author or
  reviewed-item references fail rather than silently changing/losing identity.
- Updated the FAQ comments, schema README and AGENTS guidance to describe the
  actual ContentBridge path and the URL/layout contracts.

**Verification**

- Ten focused tests passed, including new final-output and identity-conflict cases.
- Final `astro check`: zero errors, zero warnings, 56 hints. Two type errors in
  the newly added test fixture were corrected before this final result; they
  required an async assertion callback and complete parsed link-behavior defaults.
- The original lifecycle fixture and the new reliability fixture passed through
  an actual Astro build. Coverage includes canonical overrides, trailing slashes,
  protocol-relative and contact links, root/collection paths, disabled pages,
  parent rules, shared checkout links, protected overrides and missing references.
- A temporary entry in `projects` selected ServiceLayout; its review target and
  emitted Service matched without depending on the collection name. The entry
  and both test routes were removed by the fixture runner, then production rebuilt.
- Final production audit: 19 HTML files (including support files), 22 JSON-LD
  blocks, two FAQ pages/four questions/two reviews, zero audit errors. Generated
  robots/LLMs files were regenerated and verified, never edited directly.
- Compared all 17 previously downloaded live HTML pages with a UTC production
  build: identical visible text and anchor links, no missing routes, no fixture
  content or paths left. The comparison caught and prompted correction of a map
  link regression before completion. Local non-UTC date formatting differs from
  Vercel's saved output; using UTC reproduced the deployed dates without changing
  date-rendering code in this schema pass.
- Saved results: [reliability validation record](docs/schema-validation/greastro-reliability-2026-09-29.json).
  Existing MDX head-directive/static-dynamic import build warnings remain. No new
  Vercel deployment or external validator run is claimed for this local pass.

Port the preparation/link/SEO changes, identity/validation helpers and layout
declarations together with the resolver when each site's turn arrives; do not
copy just the schema directory. Preserve each site's UI, content and sanctioned
integrations. Continue the approved order only after the relevant per-site
checks. Artist identities, new schema kinds and the broader future catalog still
need their own content contracts and validation; this pass does not implement them.
The optional schemaMap relocation remains a proposal, not part of this patch.

### Greastro inheritance audit and fixes — 2026-09-29

User authorized a further reuse audit before continuing to the sites. This pass
is complete locally in Greastro; no commit, deployment or changes to other sites.

**Changes**

- ServiceLayout now uses `query.related` and the existing count terminal for
  its FAQ selection. The same query still drives both visible answers and schema;
  reference matching/normalization and ordering belong to the query system.
- Added `resolveAuthorEntry` within the existing SEO utility. `resolveAuthor`,
  Person schema, the blog index and SecondaryHero use this shared published-author
  lookup. IDs use existing normalization; references to other collections are
  not treated as authors. Removed the parallel blog-index lookup/cache/error
  swallowing and the hero helper that displayed raw author IDs. The blog index
  now follows the same optional default author as BlogLayout.
- Section schema reuses `prepareSchemaEntry`/`prepareEntry` for raw collection
  entries, passes already-prepared items through and omits drafts. This replaces
  an independent body-flattening path. Section deduplication uses `getEntryKey`.
- TestimonialCard and the default review map share `getTestimonialQuote` in the
  existing collection-preparation module. An explicitly empty displayed quote
  no longer produces schema from a hidden description. Custom maps/renderers
  still need their own verified visible-field contract; this is not a blanket
  approval of every site's testimonial identity or star display.
- Found a real mismatch between preparation and static page generation:
  generation omitted the parent when applying `childHasPage`, and collection
  processing could skip children enabled by parent/collection child rules.
  Both paths now share `getFirstParentId` and the existing page-rule precedence.
  Static paths reuse published collection loading, so draft parents do not
  supply page overrides. Explicit child settings continue to take precedence.
  Empty parent arrays do not activate child-page defaults.
- Review targets reuse one resolved collection-meta value for both preparation
  and layout selection. Images, link behavior, SEO canonicals, rendered FAQ
  answers and founder-tag discovery already used their existing shared systems.
  Content-parent relationships are not automatically substituted for navigation
  breadcrumbs; the two have different meanings.

**Verification**

- Ten focused tests passed. Final `astro check`: zero errors, zero warnings,
  56 existing hints.
- Lifecycle and expanded reliability fixtures passed through an actual build:
  shared author IDs/names, prepared review bodies, empty/draft review omission,
  parent-disabled and parent/collection-enabled children, explicit overrides,
  root/collection path filters and related-FAQ query normalization.
- A temporary project child inherited `childHasPage: false` from its parent:
  neither its prepared page/canonical URL nor a generated HTML route existed.
  Temporary routes and content were removed by the runner.
- The first fixture run failed because its test expected a collection-level
  service URL despite inheriting Greastro's `itemsRootPath: true`. Corrected the
  test's metadata to explicitly select a collection-level route; no production
  behavior was weakened to satisfy the assertion.
- Final UTC production build passed. Audit: 19 HTML files including support
  files, 22 JSON-LD blocks, two FAQ pages/four questions/two reviews, zero errors.
  All 17 saved live pages retained identical visible text and anchor links.
  No fixture sources or output remained. Generated crawler/LLMs files came from
  the build, never manual edits. Existing MDX/import build warnings remain.
- Evidence: [inheritance validation record](docs/schema-validation/greastro-inheritance-2026-09-29.json).
  No external validator or fresh Vercel deployment is claimed for this pass.

**Porting requirement**

Carry the query helpers, page rules/static-route helpers, collection preparation,
SEO author utility and corresponding layout/card consumers with the schema fixes.
Check each site's intended parent/child routes and author reference shape before
porting; preserve custom markup and data. The approved project order and all
earlier site-specific exceptions remain in force. Optional map relocation and
new domain-specific schema kinds remain separate work.

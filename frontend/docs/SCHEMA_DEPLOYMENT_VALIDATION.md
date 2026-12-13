# Greastro production validation — 2026-09-29

Deployed at the user's explicit request to the existing
[Greastro Vercel site](https://greastro.vercel.app).

- Latest deployment: `dpl_Cs2LcQkKQB1gk2B3SZzau4eamaZK`, status **Ready**.
- [Deployment details](https://vercel.com/griffinjoshs-projects/greastro/Cs2LcQkKQB1gk2B3SZzau4eamaZK).
- [Immutable deployment URL](https://greastro-184d4c3va-griffinjoshs-projects.vercel.app).
- Includes the reliability/inheritance fixes and schema folder relocation.
- Deployed the local working tree through Vercel CLI. No Git commit or push was
  made; the displayed Git revision is the existing HEAD, not a commit containing
  all uploaded changes. Other projects were not deployed.

## Verified on the final deployment

- **28 HTTP checks passed:** 16 content pages; the custom 404; robots.txt,
  llms.txt, llms-full.txt and three sitemap endpoints; expected 404 responses for
  the disabled sample author page and all four removed schema fixture routes.
- The downloaded HTML contains **22 parseable JSON-LD blocks**, with FAQ markup
  on two pages. All four emitted question/answer pairs and both emitted reviews
  match the relevant page's HTML. Founder references resolve, and there is at
  most one FAQPage block per page.
- The sitemaps parse as XML. Generated llms.txt and llms-full.txt contain the site
  heading and page links and match the local production output. Generated files
  were not hand-edited.
- All 17 downloaded HTML pages match the tested local production build's parsed
  JSON-LD, visible text, anchor links and canonical URLs.
- Chrome interaction on `/faq`: both questions expand, the first closes when the
  second opens, and MDX list content/code render. The answer does not repeat the
  site navigation. The nested Header was fixed during the earlier deployment.
- Schema.org Validator accepted representative JSON-LD downloaded from the live
  homepage, FAQ, service and blog pages: **0 errors, 0 warnings, 10 top-level
  items**, with identity/person/review/rating data nested by their IDs.
  The grouped results were 3 WebPage, 3 BreadcrumbList, 1 Service, 1 BlogPosting
  and 2 FAQPage items. These are combined validation samples from four pages,
  not two FAQPage nodes on one deployed page.

## Validation method and limits

Public command-line checks were mixed: the homepage returned HTTP 200 with its
actual JSON-LD matching the authenticated download, while `/faq` and `/robots.txt`
returned Vercel's security checkpoint (HTTP 429). The Schema.org Validator's direct
URL fetch also reported the homepage unreachable; its specific cause is unverified.
Authenticated Vercel CLI requests returned the actual deployed HTML; its JSON-LD
was then submitted through the Validator's code-snippet input. This validates
the deployed markup, not unrestricted external crawler access. No firewall or
deployment-protection settings were disabled. Vercel CLI created an automation
protection-bypass token for authenticated testing; no token is stored in these
reports or source files. The earlier test created that token; this recheck used
the existing authenticated CLI workflow. The access limitation remains an open
hosting concern, not a JSON-LD validation failure.

The demo retains its configured canonical identity at `https://greastro.com`
and its template example identities. This deployment did not turn those examples
into verified business claims or change `siteDomain.js`. Product/Course behavior
was covered by the integration fixture; there are no live Product/Course example
pages in this demo. Schema validity does not promise Google rich-result display.

Before deployment, the UTC production build, ten focused tests, lifecycle and
reliability build fixtures, and local output audit passed after the folder move.
The full type check reports 0 errors and 0 warnings (56 hints). This recheck made
no further runtime changes. The remote Vercel production build also succeeded.

The user approved the site classifications in `SCHEMA_INTEGRATION_PLAN.md`.
Koi is next; other sites were not changed or deployed by this recheck. Approval
does not imply artist-specific schema support or the future catalog is complete.

Evidence:

- [Current representative live JSON-LD](schema-validation/greastro-recheck-live-2026-09-29.json)
- [Current HTTP response checks](schema-validation/greastro-recheck-http-2026-09-29.json)
- [Local/live comparison](schema-validation/greastro-recheck-comparison-2026-09-29.json)
- [Current validation summary](schema-validation/greastro-recheck-2026-09-29.json)
- [Pre-deployment checks](schema-validation/greastro-folder-move-2026-09-29.json)
- Reusable output audit: `python3 tests/schema-output.py <project-root>` after
  building, or against a downloaded `dist/client` tree.

Superseded raw JSON-LD and HTTP snapshots from the earlier
`dpl_GVMUQvv6X9LbztNL4tUVw9iUocNh` deployment were removed during repository
cleanup; their committed versions remain in Git history. The evidence linked
above is retained. Later releases are recorded in `SCHEMA_INTEGRATION_PLAN.md`
and `schema-validation/person-production-2026-09-30.json`.

# Vercel setup for a new Greastro site

This is the reusable hosting runbook. `AGENTS.md` links here and `CLAUDE.md`
imports `AGENTS.md`, so both assistants follow the same instructions. Keep site
facts in `siteData.ts`; hosting settings and private credentials do not belong
there. Copying a repository does **not** copy Vercel dashboard settings.

## Create and connect the project

1. Create the new repository from Greastro, replace its brand/content/domain,
   and keep the existing static Astro architecture and lockfile. Do not copy
   another project's `.git`, `.vercel`, `.env*`, or automation credentials.
2. Import the correct Git repository into the intended Vercel team. Select the
   Astro preset and `main` as production branch. Check the linked repository,
   project ID and team before deploying. A local `.vercel/project.json` is
   machine configuration, not a reusable project identity.
3. For a standalone site use the repository root. For a multisite create one
   Vercel project per site, with its approved root/build script and access to
   shared workspace files. Preserve the repository's existing build convention;
   don't apply standalone output settings to a multisite.
4. Use the lockfile's package manager and the site's `build` script. Match the
   Node major to the tested template and installed Astro version. Let the Astro
   preset/adapter select output unless this repository documents an override;
   don't force `dist` when the adapter produces Vercel Build Output API files.
5. Configure the production domain and redirects, then make `siteData`'s URL,
   the Astro `site` setting, canonical URLs and generated sitemaps agree with
   that verified domain. Domain ownership and redirect behavior must be checked,
   not inferred from the repository name.
6. Add only the project's sanctioned integration environment variables. Scope
   production/preview values intentionally. Keep private values out of
   `PUBLIC_*`, source files and generated browser bundles. Preserve the site's
   CSP/headers in `vercel.json`; review them against its actual integrations.

See [Vercel's Astro integration documentation](https://vercel.com/docs/frameworks/frontend/astro).
Build and dashboard defaults may change; confirm them when creating a project.

## Deployment protection baseline

Apply this baseline when provisioning an authorized new project. On existing
projects, inspect and preserve legitimate integrations; access changes still need
to fit the user's authorization. A runbook is not approval to revoke access on an
unrelated project or change team membership.

| Setting | Baseline |
| --- | --- |
| Public production domains | Public; normal bot/security checks remain enabled |
| Generated deployment URLs and previews | Vercel Authentication; project API `ssoProtection.deploymentType: all_except_custom_domains` |
| Firewall / Bot Protection | Enabled; bot rule active with `challenge` action |
| Automation bypass credentials | Exactly two separately revocable project keys, labeled `Claude - local website verification` and `Codex - local website verification` |
| Automatic same-repository CI access | Disabled: `trustedSources.enableVercelCiSameRepository: false` |
| Custom bypasses | No extra WAF/IP/system bypass, shared-link exception, OPTIONS exception or custom trusted project/provider without a documented need and authorization |
| Schema.org validator | For this workspace's sites, use the approved restricted WAF exception described below; no automation secret is shared with the validator |
| Team membership | Existing approved members; do not modify as part of website setup |

Read settings back after saving; firewall drafts must be published to take effect.
Do not disable public protection to get an automated test or validator to pass.
CI that depended on implicit access may need an approved credential. The CI switch
does not establish that all Vercel platform trust is disabled; understand the
[separate default OIDC rules](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/trusted-sources).

## Allowing another tool through Vercel

Use this workflow when Claude or Codex is asked to allow a validator, crawler,
monitor or other tool to reach a site. The Schema.org rule below is a worked
example. Reuse the process, but verify each tool's identity and requirements;
copying its name into the Schema.org rule is not sufficient.

1. **Establish scope and existing authorization.** Identify the tool, purpose,
   Vercel team/projects, public or private destinations and required operations.
   Read the project's instructions and current access records. Honor approval
   already given for that scope; ask only about missing authorization or a
   materially broader proposal, after making the proposal concrete. This guide
   does not authorize every future service. Follow the active tool's confirmation
   requirements as well.
2. **Identify the actual failure.** Trigger one real tool request and correlate
   its time, hostname, path, method, user-agent and source with Vercel traffic.
   Check status, redirect chain and the matched rule. Distinguish a WAF challenge
   from deployment login, DNS/TLS, robots restrictions or a tool-side failure.
   An HTTP error by itself is not proof of a bot challenge. CSP governs browser
   behavior; adding a validator domain to CSP does not unblock its server-side
   HTTP fetch. Change only the layer that evidence identifies.
3. **Choose access that fits the requester.** Use the decision table below.
   Verify identities through current official provider documentation and observed
   traffic. A user-agent or Referer alone is spoofable. Do not trust forwarded IP
   headers, all cloud-provider addresses or an entire ASN as proof of one tool.
   If reliable identification is unavailable, use a downloaded-content/snippet
   workflow where supported, or report the limitation before proposing broader
   access.
4. **Prepare a narrow pilot.** Use one approved project first. Restrict the rule
   to the verified identity, exact owned hosts, intended environment, necessary
   methods and paths. Public read-only tools normally need GET/HEAD and public
   content; exclude private deployments, API/auth/admin and transaction routes.
   Duplicate every restriction in each OR group. Check current Vercel limits and
   the chosen action's effect on later rules. Preserve the rest of the protection
   baseline and avoid persistent or System Bypass exceptions. Keep hosting rules
   out of `siteData`, client code and CSP.
5. **Stage, inspect, then publish.** Prefer the supported Vercel CLI/API for
   reproducible changes; check current help/docs rather than guessing payloads.
   Verify project/team ownership, save a nonsecret baseline and rollback details,
   and inspect active settings and pending drafts. Do not publish another task's
   draft or overwrite concurrent changes. Compare the staged change with the
   proposal, publish it, then read back the active rule. A saved draft is not a
   live exception. Check credential-related settings without printing secrets.
6. **Test both access and restrictions.** Run the real external tool without an
   assistant key and verify it receives the intended content. Separately test a
   copied user-agent from an unrelated source, a protected deployment URL and
   both existing assistant credentials. Check excluded methods/paths through
   rule inspection or harmless probes; never submit real forms or transactions
   as a negative test. Correlate the successful fetch with the intended rule.
   A public 200 alone does not prove a bypass matched. If the pilot fails, diagnose
   or disable the new rule before expanding it. Keep “configured,” “access
   verified” and “tool-specific validation passed” as separate results.
7. **Roll out and maintain the record.** After the pilot passes, apply the same
   constraints to each authorized project with its own verified hosts. Read back
   and test each project; preserve site-specific settings. Record the fields
   below in existing records, keep unresolved checks visible and remove disposable
   probes. Review provider identity/IP-feed changes and stale exceptions; a static
   IP snapshot is not automatically refreshed. Document who maintains it and when
   to recheck it. Rollback means disabling/removing this tool's specific rule or
   revoking its separately authorized credential, preserving unrelated access.

| Requester and need | Access approach |
| --- | --- |
| Local Claude/Codex verification | Reuse the workspace helper and that assistant's existing project credential; no new public exception |
| External tool reading public pages | Use an independently verifiable identity, such as an applicable platform-verified bot identity or official source ranges combined with the tool's exact user-agent, scoped to public requests |
| External tool requiring private deployment access | Treat the recipient, private content and credential sharing as a separate access decision; if explicitly authorized and supported, use a dedicated revocable credential through a secure header mechanism, never the Claude/Codex pair or a URL |

The current two-key baseline changes only with authorization covering a new
recipient/credential. Never send assistant secrets to a third-party validator.
If the tool's own service rate-limits requests or displays a CAPTCHA, pause that
external check and record the blocker. Do not weaken the site's firewall or keep
retrying to address a restriction imposed by the tool itself. Complete unaffected
checks and follow the active browser tool's CAPTCHA approval requirements.

Record the tool/purpose and authorization; affected project IDs and public hosts;
dated identity evidence and official sources; rule ID, published version and exact
conditions; preserved protection settings; dated positive/negative results and
pending checks; rollback instructions; maintenance owner and feed refresh trigger.
In this workspace, use `VERCEL_AUTOMATION_ACCESS.md` and
`VERCEL_SECURITY_AUDIT.json` at the workspace root. Elsewhere, use the project's
existing deployment record. Keep reusable steps here, project facts in those
records, and only discovery links in `AGENTS.md`/`CLAUDE.md`.

## Public Schema.org validation

The workspace owner approved access for `https://validator.schema.org/` on these
sites. Provision the same restricted exception when setting up an authorized new
site; cloning the template does not create a Vercel firewall rule.

Create one active custom rule named
`Schema.org validator - verified Google fetchers`, with action **Bypass** and
every following condition required together:

- Exact user-agent:
  `Mozilla/5.0 (compatible; Schema-Markup-Validator; +https://validator.schema.org/)`.
- Actual source IP in Google's official
  [Google-operated user-triggered fetcher feed](https://developers.google.com/static/crawling/ipranges/user-triggered-fetchers-google.json).
  Never substitute all Google ASN addresses, Google Cloud, a client-supplied
  forwarding header, or a user-agent-only rule.
- Exact verified public production hostname(s), including `www` only when owned
  by that project; `environment` equals `production`.
- Method is `GET` or `HEAD`.
- Public page/crawler-file paths only. Exclude API, underscore-prefixed internal,
  admin, account, auth, login/logout, cart/checkout and WordPress admin paths.
  The workspace audit stores the exact permitted/excluded path expressions.

Use separate IPv4 and IPv6 OR groups, duplicating **all** other restrictions in
both groups. Vercel accepts at most 75 values per condition; collapse only exactly
equivalent adjacent CIDRs, never widen a range. The initial 500 published prefixes
collapsed to 37 IPv4 and 50 IPv6 ranges. Store the feed timestamp and resulting
rule in the workspace's existing audit. This is a snapshot, not an automatically
refreshed IP list: recheck the current official feed if validation stops working.

This action skips subsequent custom/managed WAF checks for matching requests; it
is not a System Bypass. Keep system DDoS protection, bot challenge, deployment
authentication and both assistant keys unchanged. Do not add a persistent bypass
duration or include private preview/generated deployment hostnames.

Before publishing, check for unrelated pending firewall drafts. After publishing,
test an actual public URL in Schema.org, a non-Google request copying its
user-agent, and a protected deployment URL. Record access results separately from
schema errors and Google rich-result eligibility. An inaccessible URL is not a
markup validation result. Disabling this one custom rule reverses the exception.

## Private automation access

Generate new keys for the new project; never reuse another site's keys. A label
identifies the intended local assistant, not a personal OpenAI/Anthropic account.
These are bearer credentials, and anyone possessing one can use it. Vercel sets
one retained key as `VERCEL_AUTOMATION_BYPASS_SECRET` for deployments. Keep it out
of public bundles; key rotation may require rebuilding consumers of that value.
See [Vercel automation bypass](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation).

In the shared development workspace, use its existing `scripts/vercel-access.py`
and private `.vercel-automation/credentials.json`. Check workspace `AGENTS.md` for
the path; do not create another credential store in each website repository.
The directory must be owned by the local user with mode 700; the file uses 600
and a deny-all `.gitignore`. Register only domains/deployment hosts confirmed by
the authenticated Vercel project API. The entry contains the project ID, approved
hosts, preferred public host and the separate Claude/Codex credentials.

Use the helper with `--agent claude` or `--agent codex` and `--output` to save HTML.
It sends `x-vercel-protection-bypass` only to approved HTTPS hosts, checks private
file permissions and rejects redirects outside that project. It performs GETs,
not form submissions. Browser/cloud-fetch tools do not inherit its access.

In a new workspace, establish equivalent private storage and a checked HTTP
helper first, or use an authorized header-capable tool. Never put a secret in a
command argument, URL, screenshot, log, committed file or external validator.
Do not request a reusable bypass cookie for routine HTML verification.

## Verify and record the release

1. Run the site's typecheck, production build and relevant schema tests. Audit
   generated HTML/JSON-LD and regenerated `robots.txt`, `llms.txt`, `llms-full.txt`
   and sitemaps. Generated crawler files are never edited by hand.
2. Verify the deployed commit and Ready status. Fetch representative HTML with
   each approved key and compare it with the tested build.
3. On an **immutable protected deployment hostname**, verify that a valid key
   works and missing, invalid and revoked keys do not. Observe sign-in redirects
   without forwarding keys to Vercel login. An anonymous 200 on a public domain
   is not proof that an invalid bypass was accepted.
4. Open the public production domain in a fresh/incognito browser without login
   or bypass credentials. A command-line 429 bot challenge is a different check
   from normal browser access; record both. Neither proves search-crawler access.
5. Test public URLs in Schema.org through the approved exception. Use downloaded
   JSON-LD as a code snippet if another external validator cannot fetch through
   protection. Never give an external validator a bypass key.
6. Record nonsecret deployment facts and results in the site's existing deployment
   record: project/team/repository, root/build command, Node version, domains,
   deployed commit/URL, protection settings, key labels (not values), tests and
   remaining limitations. Keep the shared inventory current. New projects are
   enrolled deliberately; a new clone is not automatically protected/configured.

Keep the runbook, current inventory, final verification evidence and reusable
helper/tests. Delete superseded raw API responses, trial reports and one-off
mutation scripts after their results are recorded. Retain credentials privately;
cleanup must not revoke working access or remove unrelated project work.

## Content redirects and release checks

Keep `redirectFrom` and path aliases in content. Keep `adapter: vercel()` with
`output: 'static'`: the adapter turns Astro's redirect configuration into HTTP
redirects in `.vercel/output/config.json`. Without the adapter, a static build
can emit only HTML meta-refresh stubs. Do not duplicate content redirects in
`vercel.json`; reserve its rules for project-specific host/platform routing.
Do not override Vercel output to `dist` when using the adapter.

`npm run build` now runs `scripts/check-redirects.mjs` through `postbuild`.
The integration captures the final Astro redirect config in ignored `.astro/`.
The check requires matching status/Location in Vercel output, real local static
destinations, no built page shadowed by a redirect and no redirect chains.
Run `npm run test:redirects` for the scanner and negative validation fixtures.
This check targets exact static paths; dynamic redirects require concrete test
fixtures before introducing them. Existing host-level redirects in `vercel.json`
need separate release checks.

After an authorized preview deployment, verify representative old URLs using
GET **without automatically following redirects**: check the first response's
301/308 status and Location, then fetch the destination and require 200. Include
collection redirects, JSON item redirects, aliases, query strings and slash
normalization. Use the approved workspace helper/credential rules for protected
previews; never print credentials. A local output check does not establish live
routing or anonymous crawler access. Keep production unchanged until the preview
and any dashboard output override have been reviewed.

Filesystem scanning supports Markdown entries and JSON-only collections. JSON
arrays use entry `id`; object maps use their keys, matching Astro's file loader.
The conventional `<collection>.json` is preferred; a sole differently named
JSON file is also supported. Multiple ambiguous payload files require an explicit
scanner/loader mapping, not a guessed selection. The separate LLMs generator's
JSON support is outside this redirect change.

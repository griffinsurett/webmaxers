# GTM Partytown experiment — not ready for production

Branch: `feat/gtm-partytown`. Enable only in an isolated preview with
`PUBLIC_GTM_PARTYTOWN=true`. Without it, the existing main-thread GTM loader runs.
No GTM container changes or production deployment were made.

## MCP audit

The configured read-only Google Tag Manager MCP audited Webmaxxers container
`GTM-P6HHJC3Z`, published version 4, on September 24, 2026. Workspace status had
no pending changes. Its tags remain:

- Google Ads base: `AW-18471438772`, Initialization — All Pages.
- Google tag GA4: `G-MWPC04E67Q`, Initialization — All Pages.
- GA4 event named `Google Analytics`, with three firing triggers. This pre-existing
  repeated event is unchanged to isolate the transport experiment.

The MCP verifies configuration; it cannot prove browser execution or reporting.

## Implementation and findings

Zest stays on the main thread, with the existing Analytics consent gate and
separate advertising consent signals. Partytown runs the same GTM container.

Simply changing the script type failed: Zest's Arguments objects were serialized
without their command contents. A plain-array command journal now reconstructs
arguments inside the worker before GTM evaluates. Sequence numbers prevent
replaying updates twice during initialization; the journal also supports the
main-thread fallback. Non-command dataLayer events retain normal forwarding.

Partytown gets scoped CSP headers allowing its worker to fetch the existing
Google endpoints, same-origin sandbox framing, and same-origin synchronous XHR
for its service-worker transport. Page framing remains denied outside its library
path. The deployed header matching still needs preview verification.

## Browser verification

Run from this repo (Chrome installed locally; set CHROME_PATH if needed):

```sh
node scripts/test-gtm-partytown.mjs
TEST_TRANSPORT=main SCENARIOS=all node scripts/test-gtm-partytown.mjs
WAIT_MS=30000 SCENARIOS=all node scripts/test-gtm-partytown.mjs
```

The harness serves real Zest and Partytown with the proposed headers, downloads
the real published Google scripts, and intercepts measurement requests locally.
It does not submit test conversions or prove receipt by Google. It probes the
actual worker registry and consent state, rather than treating a downloaded tag
as successful measurement.

Verified in desktop Chrome:

- Reject and marketing-only: GTM stays unloaded, matching the existing gate.
- Analytics-only: Analytics granted; all three advertising consent types denied.
- Accept all and returning consent: both destinations initialize; consent restored.
- Withdrawal after loading and during worker startup: denied signals preserved.
- No service-worker support: main-thread fallback retains consent and produces Ads requests.
- GTM starts once, with default consent queued first.

**Blocking finding:** The main-thread baseline and fallback attempt the Ads
`googleads.g.doubleclick.net/pagead/viewthroughconversion/18471438772/` request.
Worker mode registers the Ads destination but does not attempt that request,
even with a 30-second observation. GA4 collection attempts are present. The suite
intentionally fails Ads parity in worker mode so this cannot be mistaken for a
successful migration. The precise third-party compatibility cause is unresolved.

Do not enable production until Ads parity passes. Additional release checks:
actual preview headers, Tag Assistant compatibility, Safari/mobile, navigations,
consent UI/geolocation, actual measurement receipt, and a performance comparison.
No PageSpeed improvement is claimed by this experiment.

// src/content/siteData.ts - Compatible with both Astro and React
import { SITE_DOMAIN, SITE_URL } from "./siteDomain.js";

/** Site facts. The structured-data fields are documented in src/utils/schema/README.md. */
export interface SiteData {
  title: string;
  /** Visual wordmark, rendered only by <TextLogoStatic>. */
  wordmark: string;
  /** Public company name — footer, legal pages and structured data. */
  legalName?: string;
  dbaNotice?: string;
  tagline?: string;
  description?: string;
  domain: string;
  url: string;
  location?: string;
  address?: string | null;
  /** BCP 47 language — <html lang> and schema inLanguage. */
  language: string;
  activePromoSlug: string;

  // ── Structured data — only what isn't already above or in a collection.
  // Contact details, hours and address come from `contact-us`, profiles from
  // `social-media`, people from `authors`. See src/utils/schema/README.md.
  /**
   * schema.org business type. A local type ("LocalBusiness",
   * "RoofingContractor", "Plumber", "LegalService", …) adds address, hours and
   * service area; an online type ("OnlineBusiness", "OnlineStore",
   * "Organization") leaves them out.
   */
  schemaType: string;
  /** Personal/artist sites: identity from this authors entry when schemaType is Person. */
  personAuthor?: string;
  /** For another LocalBusiness subtype not recognized by the shared defaults. */
  localBusiness?: boolean;
  /** Default blog author ID; founders are discovered from author tags. */
  defaultAuthor?: string;
  /** Default course instructor ID, independent of founder status. */
  defaultInstructor?: string;
  foundingDate?: string;
  /** ISO 4217 currency for prices. */
  currency: string;
  /** Multi-site brands: the company's home URL, shared by every site. */
  parentUrl?: string;
}

export const siteData = {
  // Plain-text brand name — used everywhere the name is READ rather than
  // displayed: SEO/meta, schema.org, image alt text, legal copy, share titles
  // and the chatbot prompts. Keep it free of stylization.
  title: "Webmaxxers",
  // Visual wordmark, rendered only by <TextLogoStatic>. The @ is emitted as its
  // own span there so it can be optically sized down — the glyph is drawn with
  // a ring that overshoots the surrounding lowercase letters, so at a matched
  // font-size it reads noticeably larger than they do.
  wordmark: "Webm@xxers",
  legalName: "Griffin’s Web Services LLC",
  // Shown in the footer. Kept out of `legalName` because that value is
  // interpolated mid-sentence in the legal pages, the schema.org publisher, and
  // the chatbot system prompt, where a full sentence breaks the grammar.
  dbaNotice: "Webmaxxers is a registered DBA of Griffin’s Web Services LLC.",
  description: "Webmaxxers sets up AI agents that answer, qualify and book, gets small businesses found on Google and in AI answers, and builds websites that bring in work.",
  domain: SITE_DOMAIN,
  url: SITE_URL,
  language: "en",
  location: "Freehold, New Jersey, United States",
  address: null,
  tagline: "Be the business AI powers and recommends.",
  /**
   * The live promo — an entry id in the `promos` collection (filename without
   * extension). Empty string or a slug that does not resolve = no popup, with
   * no code change needed. i75 calls this `activeSpecialSlug`.
   */
  activePromoSlug: "play-for-a-discount",
  // No public address or opening hours: the team works with clients remotely
  // (calls booked online, the contact form, the phone number in the
  // contact-us collection) and serves visitors worldwide (privacy policy), so
  // the business is typed as online.
  schemaType: "OnlineBusiness",
  // `authors` entry — "Founder of Webmaxxers".
  defaultAuthor: "griffin-surett",
  currency: "USD",
} satisfies SiteData as SiteData;

export const CALENDLY_URL = "https://calendly.com/griffinswebservices/30min";

export const ctaData = {
  text: "Book a Free Call",
  link: CALENDLY_URL,
  external: true,
};

export const contactCtaData = {
  text: "Book a Free Call",
  link: CALENDLY_URL,
  external: true,
};

/** A link button's label and target. */
export interface CtaLink {
  text: string;
  link: string;
}

/**
 * The footer's closing call to action. A page or page type overrides any of
 * it (BaseLayout's `footerCta`; services set `footerCta` in frontmatter);
 * whatever it leaves out comes from `closingCtaData`. `primaryCta` defaults
 * to `contactCtaData` (the free call).
 */
export interface ClosingCta {
  heading: string;
  lead?: string;
  text?: string;
  closing?: string;
  closingStrong?: string;
  primaryCta?: CtaLink;
  secondaryCta?: CtaLink;
  /** Show the testimonial circles beside the main button, linking here
   *  (the page's testimonials section). */
  clientsLink?: string;
}

/**
 * Sitewide closing call to action at the top of the footer (Footer.astro),
 * laid out like the homepage story's reveal: heading, bold lead, text, a
 * closing line (plain + bold half), then the main button and a quieter link.
 */
export const closingCtaData: ClosingCta = {
  heading: "Ready to bring in more of the right work?",
  lead: "AI, visibility and websites, built by one team.",
  text: "Start with a free call. We’ll look at how calls are handled today, how you show up on Google and in AI answers, and your website, then show you what’s costing you customers.",
  closing: "No guesswork.",
  closingStrong: "Just a clear plan and a quote.",
  secondaryCta: { text: "Get an instant estimate", link: "/blueprint" },
};

export const quoteCtaData = {
  text: "Get a Free Quote",
  link: "/contact-us",
};

/**
 * Popup DEFAULTS — timing and frequency only.
 *
 * The popup's CONTENT lives in the `promos` content collection, not here;
 * `activePromoSlug` (in siteData above) names the live entry, and each promo
 * may override any of these per-campaign. This split mirrors i75, where
 * `popupData` carries the mechanics and the `specials` collection carries the
 * copy.
 *
 * TIMING — `delayMs` races `scrollPercent`; whichever fires first opens it.
 * 8000ms matches i75. The island is hydrated `client:idle` and does no work
 * before that, so the delay costs nothing at load.
 */
export const popupData = {
  /** Off for now; set to true to bring the promo popup back. */
  enabled: false,
  /** "campaign" → localStorage (once per browser) · "session" → sessionStorage · "always" → every load. */
  frequencyMode: "campaign" as "campaign" | "session" | "always",
  delayMs: 8000,
  scrollPercent: 35,
  storageKeyPrefix: "play-for-discount",
};

// src/content.config.ts
/**
 * Collection structure:
 *
 * src/content/[collection]/
 *   _meta.mdx         ← Collection config (frontmatter) + index page content (body)
 *                        The _ prefix excludes it from collection entries
 *   item-one.mdx      ← Collection item
 *   item-two.mdx      ← Collection item
 *
 * _meta.mdx frontmatter controls:
 * - title: Display name for the collection
 * - description: Collection description
 * - hasPage: Whether to generate /[collection] index page
 * - itemsHasPage: Whether items get individual pages
 * - featuredImage: Hero image for index page
 * - seo: SEO overrides
 */
import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { baseSchema, MenuSchema, MenuItemFields, refSchema } from "./content/schema";
import { GlobLoad, FileLoad } from "@/utils/loaders/loaderUtils";
import { frontDeskSchema, searchSchema } from "./content/showcaseSchemas";
import { MenuItemsLoader } from "@/utils/loaders/MenuItemsLoader";

/** A page's own footer call to action (services and industries, read by
 *  ServiceLayout). Any field left out comes from siteData's closingCtaData;
 *  see ClosingCta. */
const footerCtaSchema = z
  .object({
    heading: z.string().optional(),
    lead: z.string().optional(),
    text: z.string().optional(),
    closing: z.string().optional(),
    closingStrong: z.string().optional(),
    primaryCta: z.object({ text: z.string(), link: z.string() }).optional(),
    secondaryCta: z.object({ text: z.string(), link: z.string() }).optional(),
    clientsLink: z.string().optional(),
  })
  .optional();

/** A service's free audit, requested through the audit popup (FreeAudit).
 *  Any link to `#free-audit` on the page opens it with this audit chosen. */
const auditSchema = z
  .object({
    /** The audit's name, sent with the request ("Free website review"). */
    name: z.string(),
    /** The popup's heading. */
    title: z.string(),
    /** What the visitor gets, under the heading. */
    description: z.string(),
    /** The form's fields, in order (FreeAudit.astro defines each one). Ask
     *  only what the audit needs; everything else waits for the call. */
    fields: z
      .array(z.enum(["name", "email", "phone", "company", "website", "serviceArea", "mainService", "challenge"]))
      .default(["name", "email", "company", "website"]),
    /** Make the phone number required (an audit done on a call). */
    phoneRequired: z.boolean().default(false),
    /** The popup after the request is sent: what happens next. */
    sent: z.object({
      title: z.string(),
      text: z.string(),
      /** Offer to book the call right away (the site's booking link). */
      booking: z.boolean().default(false),
    }),
  })
  .optional();

export const collections = {
  // ── menus.json ─────────────────────────────────────────
  "menus": defineCollection({
    loader: FileLoad("menus", "menus.json"),
    schema: MenuSchema,
  }),

  // ── menu-items.json ─────────────────────────────────────
  "menu-items": defineCollection({
    loader: MenuItemsLoader(),
    schema: ({ image }) => MenuItemFields({ image }),
  }),

  "contact-us": defineCollection({
    loader: FileLoad("contact-us", "contact-us.json"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        // The contact value itself (phone digits, email, etc.). This is the
        // canonical field — `description` is free for genuine subtext.
        value: z.string().optional(),
        linkPrefix: z.string().optional(),
        url: z.string().optional(),
        // Structured address parts (on the address entry) — the single source
        // of truth for schema.org PostalAddress, so builders don't parse the
        // display string. Fill these on whichever entry holds the address.
        streetAddress: z.string().optional(),
        addressLocality: z.string().optional(),
        addressRegion: z.string().optional(),
        postalCode: z.string().optional(),
        addressCountry: z.string().optional(),
        // Phone country dialing code (E.164 prefix without "+", e.g. "1"),
        // on the phone entry.
        phoneCountryCode: z.string().optional(),
        // Opening hours (local businesses), on whichever entry is tagged
        // "hours" — e.g. [{ dayOfWeek: ["Monday","Friday"], opens: "08:00",
        // closes: "17:00" }]. Read by the business schema.
        hours: z
          .array(
            z.object({
              dayOfWeek: z.array(z.string()),
              opens: z.string(),
              closes: z.string(),
            }),
          )
          .optional(),
      }),
  }),

  "social-media": defineCollection({
    loader: FileLoad("social-media", "socialmedia.json"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        link: z.string().optional(),
      }),
  }),

  // ── legal ───────────────────────────────────────────────
  "legal": defineCollection({
    loader: GlobLoad("legal"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        effectiveDate: z
          .union([z.date(), z.string()])
          .optional()
          .transform((val) => {
            if (!val) return undefined;
            if (val instanceof Date) return val;
            return new Date(val);
          }),
      }),
  }),

  "blog": defineCollection({
    loader: GlobLoad("blog"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        author: refSchema("authors"),
        tags: z.array(z.string()).default([]),
        readingTime: z.number().optional(),
        capabilities: refSchema("capabilities"),
        // Questions that belong to this post alone. Rendered as an FAQ section
        // (with FAQPage schema) after the article. Site-wide questions belong
        // in the `faq` collection instead, which feeds the /faq page.
        faqs: z
          .array(z.object({ question: z.string(), answer: z.string() }))
          .default([]),
      }),
  }),

  "authors": defineCollection({
    loader: FileLoad("authors", "authors.json"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        email: z.email().optional(),
        social: z
          .object({
            twitter: z.url().optional(),
            github: z.url().optional(),
            linkedin: z.url().optional(),
            website: z.url().optional(),
          })
          .optional(),
        role: z.string().optional(),
      }),
  }),

  // ── stats ──────────────────────────────────────────────
  // Headline numbers (e.g. "7+ Years", "$1M+ Clients") rendered as animated
  // count-up counters via HeroStatsVariant. `title` is the label under the number.
  "stats": defineCollection({
    loader: GlobLoad("stats"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        /** The number to count up to. Optional so the collection's _meta.mdx
         *  (which has no value) still validates; every real item sets it. */
        value: z.number().default(0),
        /** Optional text before the number (e.g. "$"). */
        prefix: z.string().optional(),
        /** Optional text after the number (e.g. "+", "%", "M"). */
        suffix: z.string().optional(),
        /** Decimal places to display (e.g. 1 for "4.9"). */
        decimals: z.number().optional(),
      }),
  }),

  /**
   * PROMOS — timed popup campaigns.
   *
   * Ported from i75's `specials` collection (see its `specialCampaignSchema`).
   * `siteData.activePromoSlug` names which entry is live, so swapping the promo
   * is a one-line change and adding a second one is a new .mdx file, not a code
   * change.
   *
   * Popup copy follows i75's override-with-fallback rule: `popup.heading` wins
   * if set, otherwise the entry's own `title`; `popup.description` otherwise
   * `description`. So the minimum viable promo is a title + description + a
   * `popup.enabled`.
   */
  "promos": defineCollection({
    loader: GlobLoad("promos"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        /** Where the promo's primary CTA goes (e.g. "/game"). */
        link: z.string().optional(),
        /** Small label above the heading. */
        eyebrow: z.string().optional(),
        popup: z
          .object({
            enabled: z.boolean().optional(),
            /** Overrides the entry's `title`. Supports \n for a line break. */
            heading: z.string().optional(),
            /** Overrides the entry's `description`. */
            description: z.string().optional(),
            eyebrow: z.string().optional(),
            buttonText: z.string().optional(),
            /** Overrides the entry's `link`. */
            href: z.string().optional(),
            /** Secondary action. Omit the text to render only one button. */
            secondaryButtonText: z.string().optional(),
            secondaryHref: z.string().optional(),
            secondaryExternal: z.boolean().optional(),
            /** Timing/frequency overrides; fall back to siteData.popupData. */
            delayMs: z.number().optional(),
            scrollPercent: z.number().optional(),
            frequencyMode: z.enum(["campaign", "session", "always"]).optional(),
            /** Routes the popup must never show on, e.g. ["/game"]. */
            excludePaths: z.array(z.string()).optional(),
          })
          .optional(),
      }),
  }),

  "testimonials": defineCollection({
    loader: GlobLoad("testimonials"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        author: z.string(),
        role: z.string(),
        company: z.string().optional(),
        // No default: a star rating must be the reviewer's own (Google's rule
        // for Review schema). Missing ratings remain unrated.
        reviewedItem: refSchema(["capabilities"]).optional(),
        rating: z.number().min(1).max(5).optional(),
        featured: z.boolean().default(false),
      }),
  }),

  "projects": defineCollection({
    loader: GlobLoad("projects"),
    schema: ({ image }) =>
      baseSchema({ image }).omit({ featuredImage: true }).extend({
        client: z.string().optional(),
        clientFeedback: z.object({
          summary: z.string(),
          attribution: z.string(),
        }).optional(),
        projectUrl: z.url().optional(),
        link: z
          .object({
            label: z.string(),
            url: z.url(),
          })
          .optional(),
        technologies: z.array(z.string()).default([]),
        industry: refSchema("industries"),
        featuredVideo: z.string().optional(),
        fullSiteImage: z
          .object({
            src: image(),
            alt: z.string(),
          })
          .optional(),
      }),
  }),

  "faq": defineCollection({
    loader: GlobLoad("faq"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        category: z.string().optional(),
        capabilities: refSchema("capabilities"),
      }),
  }),

  // ── capabilities ──────────────────────────────────────────
  "capabilities": defineCollection({
    loader: GlobLoad("capabilities"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        features: z.array(z.string()).default([]),
        technologyCards: refSchema("technologies"),
      }),
  }),

  // ── services ──────────────────────────────────────────────
  // The published offer: one page per service at a root URL (/websites,
  // /visibility, /ai). Each page is declared section by section in its own
  // MDX body (hero, About, projects, benefits… each with its own props), so
  // no two pages share copy. `description` feeds the homepage service cards
  // and SEO.
  "services": defineCollection({
    loader: GlobLoad("services"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        /** What the service card's screen plays (ServiceShowcase). The
         *  demos' copy comes from the `showcases` collection. */
        showcase: z.enum(["portfolio", "ai-search", "call-booking"]).optional(),
        /** What the service includes, one short line each: the /services
         *  "What's included" cards and the service page's own list. */
        included: z.array(z.string()).optional(),
        /** This service's footer call to action. See footerCtaSchema. */
        footerCta: footerCtaSchema,
        /** This service's free audit. See auditSchema. */
        audit: auditSchema,
      }),
  }),


  // ── showcases ─────────────────────────────────────────────
  // The copy behind a service card's animated example (ServiceShowcase), per
  // service and optionally per industry. The entry with no industry is the
  // service's default; an industry entry overrides only what it sets. See
  // src/content/showcaseSchemas.ts and src/utils/showcases.ts.
  "showcases": defineCollection({
    loader: GlobLoad("showcases"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        service: refSchema("services"),
        industry: refSchema("industries"),
        frontDesk: frontDeskSchema.optional(),
        search: searchSchema.optional(),
      }),
  }),

  // ── industries ────────────────────────────────────────────
  // One page per industry at a root URL (/roofing, /hvac…), declared section
  // by section in its MDX body in the homepage's order, with its own copy.
  "industries": defineCollection({
    loader: GlobLoad("industries"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        /** This industry's footer call to action. See footerCtaSchema. */
        footerCta: footerCtaSchema,
      }),
  }),

  // ── technologies ──────────────────────────────────────────
  "technologies": defineCollection({
    loader: GlobLoad("technologies"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        capabilities: refSchema("capabilities"),
      }),
  }),

  // ── benefits ──────────────────────────────────────────
  "benefits": defineCollection({
    loader: GlobLoad("benefits"),
    schema: ({ image }) =>
      baseSchema({ image }).extend({
        highlight: z.boolean().optional(),
      }),
  }),

};

export type ConsentCategory =
  | "essential"
  | "functional"
  | "analytics"
  | "marketing";

export interface ConsentCategoryInfo {
  id: ConsentCategory;
  title: string;
  description: string;
  required?: boolean;
}

export const CONSENT_CATEGORIES: ConsentCategoryInfo[] = [
  {
    id: "essential",
    title: "Strictly Necessary",
    description:
      "Essential for security, network management, accessibility, and the core operation of this website.",
    required: true,
  },
  {
    id: "functional",
    title: "Functionality",
    description:
      "Remembers choices such as your language, theme, and accessibility preferences.",
  },
  {
    id: "analytics",
    title: "Analytics",
    description:
      "Lets us count visits and traffic sources so we can measure and improve the website.",
  },
  {
    id: "marketing",
    title: "Advertising",
    description:
      "Allows advertising partners to measure campaigns and provide more relevant advertising.",
  },
];

export const zestConfig = {
  mode: "safe",
  respectDNT: true,
  dntBehavior: "reject",
  consentModeGoogle: true,
  expiration: 365,
  geo: {
    endpoint: "/api/geo",
    timeout: 1000,
    fallback: "consent",
  },

  // The GTM container itself must load unblocked so Consent Mode can gate the
  // tags inside it — see GoogleTagManager.astro for why blocking the container
  // would break consent rather than enforce it. googletagmanager.com is in
  // Zest's built-in known-tracker list, so without this its network
  // interceptor blocks the container request. Only the container host is
  // listed: google-analytics.com, connect.facebook.net and every other
  // tracker stay gated, and any tag GTM injects is still subject to Consent
  // Mode plus Zest's interceptors.
  allowedDomains: ["googletagmanager.com", "www.googletagmanager.com"],

  patterns: {
    functional: [
      "^user-language$",
      "^googtrans$",
      "^lang",
      "^locale",
      "^theme",
      "^preferences",
      "^ui_",
    ],
  },
} as const;

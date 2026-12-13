// src/pages/2dfavicons/site.webmanifest.ts
// Web app manifest, prerendered at /2dfavicons/site.webmanifest beside the
// icons it lists (the path the old site used). The name comes from siteData so
// it follows a rename.
import type { APIRoute } from "astro";
import { siteData } from "@/content/siteData";

/** Matches --color-bg in global.css: the splash and toolbar colour. */
const BG = "#080808";

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: siteData.title,
      short_name: siteData.title,
      icons: [
        { src: "/2dfavicons/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/2dfavicons/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
      ],
      theme_color: BG,
      background_color: BG,
      display: "standalone",
    }),
    { headers: { "Content-Type": "application/manifest+json" } },
  );

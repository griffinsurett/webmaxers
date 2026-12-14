// backend/src/config/brands.ts
// The sites this one backend serves. Each request is answered in the name of the site that sent it
// (matched on its Origin header), so the Blueprint Agent never speaks for the wrong brand. Requests
// from an unknown origin (curl, local development, tests) use the first brand.
//
// CORS_ORIGINS still decides which origins may call the API at all; this list only decides the name.
import { AsyncLocalStorage } from 'node:async_hooks';

export interface Brand {
  /** Public brand name, used in replies and model prompts ("the {name} team"). */
  name: string;
  /** Registrable domain; www and other subdomains match too. */
  domain: string;
}

export const BRANDS: readonly Brand[] = [
  { name: 'Webmaxxers', domain: 'webmaxxers.com' },
  { name: 'Griffin’s Web Services', domain: 'griffinswebservices.com' },
];

const DEFAULT_BRAND = BRANDS[0];

export function brandForOrigin(origin: string | undefined): Brand {
  if (!origin) return DEFAULT_BRAND;
  let host: string;
  try {
    host = new URL(origin).hostname.toLowerCase();
  } catch {
    return DEFAULT_BRAND;
  }
  return BRANDS.find((b) => host === b.domain || host.endsWith(`.${b.domain}`)) ?? DEFAULT_BRAND;
}

const storage = new AsyncLocalStorage<Brand>();

/** Runs `fn` (and any background work it starts) on behalf of `brand`. */
export const runWithBrand = <T>(brand: Brand, fn: () => T): T => storage.run(brand, fn);

/** The brand of the request being handled. */
export const currentBrand = (): Brand => storage.getStore() ?? DEFAULT_BRAND;

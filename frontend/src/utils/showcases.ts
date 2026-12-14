// src/utils/showcases.ts
/**
 * Finds the example a service card plays (ServiceShowcase), for an optional
 * industry: the service's default `showcases` entry (no industry), with the
 * matching industry entry merged over it. Objects merge field by field;
 * lists (transcripts, calendar jobs, results) are replaced whole.
 *
 * Adding an example is content only: a new file in src/content/showcases/
 * with `service:` and `industry:` set. See showcaseSchemas.ts.
 */
import { related } from "@/utils/query";
import type { FrontDeskExample, SearchExample } from "@/content/showcaseSchemas";

export interface ShowcaseExample {
  frontDesk?: FrontDeskExample;
  search?: SearchExample;
}

const refId = (ref: unknown): string | undefined => {
  const one = Array.isArray(ref) ? ref[0] : ref;
  if (!one) return undefined;
  return typeof one === "string" ? one : (one as { id?: string }).id;
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function merge<T>(base: T, override: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(override)) {
    return (override === undefined ? base : override) as T;
  }
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    out[key] = merge(out[key], value);
  }
  return out as T;
}

export async function getShowcaseExample(
  serviceId: string,
  industryId?: string,
): Promise<ShowcaseExample> {
  const entries = await related("showcases", "service", serviceId).all();
  const forIndustry = (id?: string) => entries.find((entry) => refId(entry.data.industry) === id);

  type Data = { frontDesk?: unknown; search?: unknown };
  const base: Data = forIndustry(undefined)?.data ?? {};
  const specific: Data | undefined = industryId ? forIndustry(industryId)?.data : undefined;
  const data = specific ? merge(base, specific) : base;

  return {
    frontDesk: data.frontDesk as FrontDeskExample | undefined,
    search: data.search as SearchExample | undefined,
  };
}

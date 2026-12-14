// src/utils/pageEntry.ts
/**
 * The collection entry a page is about, shared with the components inside it
 * through Astro.locals (per page render, like the schema collector). A
 * collection layout records it before its body renders; sections read it to
 * adapt themselves without per-page props. For example, ServiceShowcase reads
 * the industry on an industry page.
 */

const KEY = "__pageEntry";

export interface PageEntryRef {
  collection: string;
  id: string;
}

export function setPageEntry(locals: Record<string, any>, entry: PageEntryRef): void {
  locals[KEY] = { collection: entry.collection, id: entry.id };
}

export function getPageEntry(locals: Record<string, any>): PageEntryRef | undefined {
  return locals[KEY];
}

/** The page's industry id, when the page is an industry page. */
export function getPageIndustry(locals: Record<string, any>): string | undefined {
  const entry = getPageEntry(locals);
  return entry?.collection === "industries" ? entry.id : undefined;
}

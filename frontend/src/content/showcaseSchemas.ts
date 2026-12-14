// src/content/showcaseSchemas.ts
/**
 * The copy behind the animated examples on the service cards
 * (ServiceShowcase): what the AI front desk says and books, and what Google
 * and ChatGPT answer. Each `showcases` entry fills one of these for a service,
 * and optionally for one industry (src/content/showcases/).
 *
 * The service's default entry (no industry) sets every field. An industry
 * entry sets only what differs and is merged over the default
 * (src/utils/showcases.ts), so every field here is optional at the schema
 * level; the merged result is the full shape the demos read.
 *
 * In text, `{business}` is replaced with the business name (shown bold in the
 * search answers) and `**bold**` marks a bolded phrase.
 */
import { z } from "astro/zod";

// ── AI front desk (AIFrontDeskDemo) ─────────────────────────────────────────

const transcriptLine = z.object({
  who: z.enum(["desk", "caller"]),
  /** Call timer when the line is said, e.g. "0:12". */
  at: z.string(),
  say: z.string(),
});

/** A job already on the week calendar. day: 0 = Monday … 4 = Friday; start: 24-hour clock, 7–13. */
const calendarJob = z.object({
  day: z.number().int().min(0).max(4),
  start: z.number().min(7).max(13),
  hours: z.number().positive(),
  title: z.string(),
  detail: z.string().optional(),
});

export const frontDeskSchema = z
  .object({
    businessName: z.string(),
    /** Header icon, e.g. "lu:house". */
    icon: z.string(),
    /** Header pill, e.g. "AI front desk". */
    label: z.string(),
    /** What the assistant is called on the phone screens, e.g. "Front desk". */
    deskLabel: z.string(),
    booking: z
      .object({
        /** When the call happens, above the transcript. */
        callTime: z.string(),
        lines: z.array(transcriptLine),
        /** Above the calendar, e.g. "Next week". */
        calendarTitle: z.string(),
        jobs: z.array(calendarJob),
        /** The appointment the front desk books (Monday). */
        booked: z
          .object({
            title: z.string(),
            detail: z.string(),
            start: z.number().min(7).max(13),
            hours: z.number().positive(),
          })
          .partial(),
        /** The confirmation text the customer receives. */
        text: z.object({ time: z.string(), message: z.string(), reply: z.string() }).partial(),
        heading: z.string(),
        bookedHeading: z.string(),
        caption: z.string(),
        bookedCaption: z.string(),
      })
      .partial(),
    transfer: z
      .object({
        callTime: z.string(),
        lines: z.array(transcriptLine),
        /** "Why they're calling" on the owner's ringing phone. */
        note: z.string(),
        heading: z.string(),
        caption: z.string(),
      })
      .partial(),
  })
  .partial();

// ── Search and AI answers (AISearchVisibilityDemo) ──────────────────────────

const labelled = z.object({ label: z.string(), text: z.string() });

const organicResult = z.object({
  name: z.string(),
  site: z.string(),
  path: z.string(),
  title: z.string(),
  snippet: z.string(),
});

export const searchSchema = z
  .object({
    businessName: z.string(),
    domain: z.string(),
    /** Typed into Google. */
    searchQuery: z.string(),
    /** Asked of ChatGPT. */
    chatQuestion: z.string(),
    /** The AI Overview: its opening sentence (cited) and two bullets. */
    overview: z.object({ lead: z.string(), bullets: z.array(labelled) }).partial(),
    /** The second source card beside the AI Overview. */
    otherSource: z.object({ site: z.string(), title: z.string() }).partial(),
    /** The business's own result, at the top of the organic results. */
    result: organicResult.omit({ name: true, site: true }).partial(),
    /** Its star rating line, e.g. "4.9 · 212 reviews". */
    rating: z.string(),
    /** The competitors below it. */
    competitors: z.array(organicResult),
    /** ChatGPT: past chats in the sidebar, then the answer. */
    chat: z
      .object({ history: z.array(z.string()), lead: z.string(), bullets: z.array(labelled) })
      .partial(),
  })
  .partial();

export type FrontDeskInput = z.infer<typeof frontDeskSchema>;
export type SearchInput = z.infer<typeof searchSchema>;

/** Every field present: what the demos receive after the merge. */
type Complete<T> = T extends (infer U)[]
  ? Complete<U>[]
  : T extends object
    ? { [K in keyof T]-?: Complete<NonNullable<T[K]>> }
    : T;

export type FrontDeskExample = Complete<FrontDeskInput>;
export type SearchExample = Complete<SearchInput>;
export type TranscriptLine = z.infer<typeof transcriptLine>;

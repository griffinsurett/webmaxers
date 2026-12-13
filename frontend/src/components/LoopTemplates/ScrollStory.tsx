// src/components/LoopTemplates/ScrollStory.tsx
/**
 * Scroll Story — a short narrative told one statement at a time, ending in a
 * reveal, all on one pinned screen.
 *
 * While the visitor scrolls, the current line sits sharp in the centre, the
 * previous one dims and moves up and the next one waits below, blurred. Each
 * line holds still for most of its stretch before easing into the next. After
 * the last line the lines fade out where they are while a brand-blue glow
 * rises from the bottom; the stage sits empty for a beat, then the reveal
 * fades in: the heading, with the copy and the call to action just behind.
 * A thin bar along the bottom fills through the lines and fades into the glow;
 * once it has gone, the optional headline stats fade in at the bottom right
 * and count up.
 *
 * Before hydration, without JavaScript, or with reduced motion, it renders as
 * a plain list followed by the reveal, and nothing pins.
 */
import { useEffect, useRef, useState } from "react";
import StoryLine from "@/components/LoopComponents/StoryLine";
import StoryStat, { type StoryStatItem } from "@/components/LoopComponents/StoryStat";
import Button from "@/components/Button/Button";

export interface ScrollStoryReveal {
  title?: string;
  lead?: string;
  text?: string;
  /** Plain first half of the closing line. */
  closing?: string;
  /** Bold second half of the closing line. */
  closingStrong?: string;
  ctaText?: string;
  ctaLink?: string;
  /** Quieter text link beside the main button (e.g. case studies). */
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
}

interface ScrollStoryProps {
  lines: string[];
  reveal?: ScrollStoryReveal;
  /** Headline numbers for the final screen's bottom-right corner. */
  stats?: StoryStatItem[];
}

const clamp = (v: number, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/** Screens of scrolling spent on the reveal after the last line. */
const REVEAL_SCREENS = 2.2;

function prefersReducedMotion() {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.getAttribute("data-a11y-motion") === "reduced"
  );
}

export default function ScrollStory({ lines, reveal = {}, stats = [] }: ScrollStoryProps) {
  const [enhanced, setEnhanced] = useState(false);
  const [statsActive, setStatsActive] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<HTMLOListElement>(null);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);
  const glowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  const n = lines.length;
  const units = n + REVEAL_SCREENS;
  const linkAttrs = (link?: string) =>
    link && /^https?:\/\//.test(link) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const hasPrimary = reveal.ctaText && reveal.ctaLink;
  const hasSecondary = reveal.secondaryCtaText && reveal.secondaryCtaLink;

  // Reduced motion (OS setting or the accessibility panel) shows the stacked,
  // static story. Both can change after load, so follow them live.
  useEffect(() => {
    const update = () => setEnhanced(n > 0 && !prefersReducedMotion());
    update();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-a11y-motion"] });
    return () => {
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, [n]);

  useEffect(() => {
    if (!enhanced) return;
    let frame = 0;

    const fadeIn = (el: HTMLElement | null, amount: number) => {
      if (!el) return;
      el.style.opacity = String(amount);
      el.style.transform = `translateY(${((1 - amount) * 1.5).toFixed(3)}rem)`;
    };

    const update = () => {
      frame = 0;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const span = Math.max(rect.height - window.innerHeight, 1);
      const raw = clamp(-rect.top / span);
      const linear = raw * units;

      // Lines: hold each one for 60% of its screen, then ease to the next.
      // The last line stays put; the whole group then fades where it is.
      const lp = clamp(linear, 0, n - 1);
      const step = Math.floor(lp);
      const t = clamp((lp - step - 0.6) / 0.4);
      const p = step + t * t * (3 - 2 * t);

      lineRefs.current.forEach((line, i) => {
        if (!line) return;
        const d = i - p;
        let o: number;
        if (d <= 0) o = d >= -1 ? 1 + 0.78 * d : Math.max(0, 0.22 * (2 + d));
        else o = d <= 1 ? 1 - 0.65 * d : Math.max(0, 0.35 * (2 - d));
        const blur = d > 0 ? Math.min(d, 1) * 10 : 0;
        line.style.transform = `translateY(calc(-50% + ${(d * 9).toFixed(3)}rem))`;
        line.style.opacity = o.toFixed(3);
        line.style.filter = `blur(${blur.toFixed(2)}px)`;
      });

      // Outro, in screens after the last line has held: the lines fade out
      // as the glow rises, the stage sits empty for a beat, then the reveal
      // fades in — heading first, the copy and the button just behind it.
      const outro = linear - (n - 0.4);
      if (linesRef.current) linesRef.current.style.opacity = String(1 - smooth(outro / 0.7));

      const glow = smooth(outro / 1);
      if (glowRef.current) {
        glowRef.current.style.opacity = String(glow);
        glowRef.current.style.transform = `translateY(${((1 - glow) * 30).toFixed(2)}%)`;
      }
      fadeIn(titleRef.current, smooth((outro - 1.1) / 0.5));
      fadeIn(bodyRef.current, smooth((outro - 1.2) / 0.5));
      fadeIn(ctaRef.current, smooth((outro - 1.3) / 0.5));
      const revealVisible = outro > 1.1;
      [titleRef, bodyRef, ctaRef].forEach((ref) => {
        if (ref.current) ref.current.style.pointerEvents = revealVisible ? "auto" : "none";
      });

      // Progress bar tracks the lines only: it is full as the last line
      // holds, then fades out into the rising glow.
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${clamp(linear / (n - 0.4)).toFixed(4)})`;
        barRef.current.style.opacity = String(1 - glow);
      }

      // Stats: in once the bar has faded, counting up as they arrive.
      const statsIn = smooth((outro - 1) / 0.5);
      fadeIn(statsRef.current, statsIn);
      if (statsIn > 0.3) setStatsActive(true);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [enhanced, n, units]);

  const statList = stats.length > 0 && (
    <ul className="m-0 p-0 list-none flex items-start md:items-end justify-center gap-8 md:gap-[clamp(1.75rem,4vw,3.5rem)] text-left">
      {stats.map((stat, i) => (
        <li key={i} className="max-md:max-w-[10rem]">
          <StoryStat {...stat} active={enhanced ? statsActive : undefined} />
        </li>
      ))}
    </ul>
  );

  const hasClosing = reveal.closing || reveal.closingStrong;
  const revealContent = reveal.title && (
    // On the pinned desktop stage the container stays unpositioned so the stats
    // can anchor to the full-screen frame's corner instead of the column.
    <div
      className={`${enhanced ? "max-md:relative max-md:z-10" : "relative z-10"} container mx-auto px-6 max-w-5xl text-center flex flex-col items-center`}
    >
      <h2
        ref={titleRef}
        className="hero-title-gradient inline-block m-0 text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-light tracking-tight leading-[1.05]"
      >
        {reveal.title}
      </h2>
      <div ref={bodyRef} className="flex flex-col items-center">
        {reveal.lead && <p className="mt-4 md:mt-8 mb-0 text-xl md:text-2xl font-semibold text-heading/85">{reveal.lead}</p>}
        {reveal.text && (
          <p className="mt-3 md:mt-6 mb-0 max-w-3xl text-lg md:text-2xl font-light leading-relaxed text-heading/80">{reveal.text}</p>
        )}
        {hasClosing && (
          <p className="mt-4 md:mt-8 mb-0 text-lg md:text-2xl font-light text-heading/85">
            {reveal.closing}
            {reveal.closing && reveal.closingStrong && " "}
            {reveal.closingStrong && <strong className="font-semibold text-heading">{reveal.closingStrong}</strong>}
          </p>
        )}
      </div>
      {(hasPrimary || hasSecondary) && (
        <div ref={ctaRef} className="mt-6 md:mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
          {hasPrimary && (
            <Button
              href={reveal.ctaLink!}
              variant="primary"
              size="lg"
              rightIcon="lu:arrow-up-right"
              {...linkAttrs(reveal.ctaLink)}
            >
              {reveal.ctaText}
            </Button>
          )}
          {hasSecondary && (
            <Button
              href={reveal.secondaryCtaLink!}
              variant="link"
              size="lg"
              rightIcon="lu:arrow-right"
              className="!text-heading/80 hover:!text-heading hover:!no-underline gap-2"
              {...linkAttrs(reveal.secondaryCtaLink)}
            >
              {reveal.secondaryCtaText}
            </Button>
          )}
        </div>
      )}
      {statList && (
        <div
          ref={statsRef}
          className={enhanced ? "mt-4 md:mt-0 md:absolute md:z-10 md:bottom-12 md:right-12" : "mt-8 md:mt-16"}
          style={enhanced ? { opacity: 0 } : undefined}
        >
          {statList}
        </div>
      )}
    </div>
  );

  // The brand-blue glow that rises behind the reveal.
  const glow = (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{
        background:
          "linear-gradient(180deg, transparent 35%, color-mix(in oklch, var(--color-accent) 38%, var(--color-bg)) 100%)",
        ...(enhanced ? { opacity: 0 } : {}),
      }}
    />
  );

  if (!enhanced) {
    return (
      <div className="relative">
        <ol className="container mx-auto px-6 max-w-5xl text-center m-0 py-24 flex flex-col gap-12">
          {lines.map((line, i) => (
            <StoryLine key={i} title={line} />
          ))}
        </ol>
        {revealContent && (
          <div className="relative overflow-hidden pt-32 pb-56">
            {glow}
            {revealContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={trackRef} className="relative" style={{ height: `${(units + 1) * 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {glow}
        <ol ref={linesRef} className="relative h-full container mx-auto max-w-5xl text-center m-0 p-0">
          {lines.map((line, i) => (
            <StoryLine
              key={i}
              title={line}
              enhanced
              ref={(el) => {
                lineRefs.current[i] = el;
              }}
            />
          ))}
        </ol>
        {revealContent && (
          <div className="absolute inset-0 flex items-center max-md:pt-[var(--site-header-height)]">
            {revealContent}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-[3px]" aria-hidden="true">
          <span
            ref={barRef}
            className="block h-full origin-left"
            style={{
              transform: "scaleX(0)",
              background: "linear-gradient(90deg, var(--color-heading), var(--color-accent))",
            }}
          />
        </div>
      </div>
    </div>
  );
}

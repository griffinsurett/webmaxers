// src/components/LoopTemplates/CardCarousel.tsx
/**
 * Card Carousel — a horizontal, scroll-snapping row of cards with previous /
 * next buttons on either side, vertically centred on the row. Outside the row
 * from xl, over its edges below that. A button hides at its end of the row. The cards are server-rendered and passed in as
 * children (a list whose items are the slides); this island only adds the
 * buttons, which move one card at a time and disable at either end. The row
 * also scrolls by swipe, trackpad or keyboard (it is focusable), and works
 * as a plain scrolling row before hydration or without JavaScript.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Icon from "@/components/Icon";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface CardCarouselProps {
  children?: ReactNode;
  /** Accessible name for the scrolling region. */
  label: string;
}

export default function CardCarousel({ children, label }: CardCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useMotionPreference();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setAtStart(track.scrollLeft <= 2);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [update]);

  const step = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector("li");
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(card.parentElement!).columnGap) || 0;
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: reduceMotion ? "auto" : "smooth" });
  };

  const buttonClass = [
    "absolute top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-heading/15 bg-bg/70 text-heading backdrop-blur-sm transition-[color,border-color,opacity] xl:h-12 xl:w-12 xl:bg-transparent xl:backdrop-blur-none",
    "hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-0",
  ].join(" ");

  return (
    <div className="relative">
      <div
        ref={trackRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto snap-x snap-mandatory motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-2xl"
      >
        {children}
      </div>
      <button
        type="button"
        className={`${buttonClass} left-3 xl:-left-16`}
        onClick={() => step(-1)}
        disabled={atStart}
        aria-label="Previous"
      >
        <Icon icon="lu:arrow-left" className="h-5 w-5" />
      </button>
      <button
        type="button"
        className={`${buttonClass} right-3 xl:-right-16`}
        onClick={() => step(1)}
        disabled={atEnd}
        aria-label="Next"
      >
        <Icon icon="lu:arrow-right" className="h-5 w-5" />
      </button>
    </div>
  );
}

// src/components/LoopTemplates/Portfolio/PortfolioScreenShowcase.tsx
/**
 * Portfolio Screen Showcase — the old site's portfolio carousel, inside a
 * computer screen. Each project plays its desktop video to the end (or
 * scrolls its full-site screenshot to the bottom), then slides left to make
 * way for the next one, looping.
 *
 * The variant renders the first project as a still behind this island; it is
 * hidden once the island mounts. With reduced motion the island renders
 * nothing, so that still stays as a static preview.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import ScrollableViewport from "@/components/LoopComponents/Portfolio/ScrollableViewport";
import type { PortfolioItemData, PortfolioMediaEntry } from "@/components/LoopComponents/Portfolio/types";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface PortfolioScreenShowcaseProps {
  items?: PortfolioItemData[];
  mediaEntries?: (PortfolioMediaEntry | undefined)[];
}

interface SlideProps {
  item: PortfolioItemData;
  mediaEntry?: PortfolioMediaEntry;
  onCycleComplete?: () => void;
  isActive: boolean;
  isTransitioning: boolean;
}

const SLIDE_TRANSITION_DURATION_MS = 750;
type Stage = "idle" | "pre" | "animating";

function Slide({ item, mediaEntry, onCycleComplete, isActive, isTransitioning }: SlideProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Restart the video when its slide arrives; pause it as it leaves.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isActive && !isTransitioning) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isActive, isTransitioning]);

  if (item.featuredVideo) {
    return (
      <video
        ref={videoRef}
        src={item.featuredVideo}
        poster={mediaEntry?.src}
        muted
        playsInline
        preload="metadata"
        onEnded={onCycleComplete}
        aria-hidden="true"
        className="block h-full w-full object-cover object-top bg-black"
      />
    );
  }

  if (!mediaEntry?.src) return <div className="h-full w-full bg-black" />;

  return (
    <ScrollableViewport isActive={isActive} isTransitioning={isTransitioning} onScrollComplete={onCycleComplete}>
      <picture>
        {mediaEntry.sources?.map((source) => (
          <source key={source.type} type={source.type} srcSet={source.srcSet} sizes={source.sizes ?? mediaEntry.sizes} />
        ))}
        <img
          src={mediaEntry.src}
          srcSet={mediaEntry.srcSet}
          sizes={mediaEntry.sizes}
          alt=""
          width={mediaEntry.width}
          height={mediaEntry.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="block h-auto min-h-full w-full select-none object-cover object-top"
        />
      </picture>
    </ScrollableViewport>
  );
}

export default function PortfolioScreenShowcase({ items = [], mediaEntries = [] }: PortfolioScreenShowcaseProps) {
  const reduceMotion = useMotionPreference();
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const timerRef = useRef<number | null>(null);
  const frameRef = useRef<number | null>(null);

  // Once mounted, hide this screen's server-rendered still.
  useEffect(() => {
    if (reduceMotion) return;
    const still = rootRef.current?.closest("[data-portfolio-container]")?.querySelector("[data-ssr-placeholder]");
    if (still instanceof HTMLElement) still.style.visibility = "hidden";
    return () => {
      if (still instanceof HTMLElement) still.style.visibility = "";
    };
  }, [reduceMotion]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  const advance = useCallback(() => {
    if (items.length <= 1 || stage !== "idle") return;
    setPrevIndex(activeIndex);
    setActiveIndex((activeIndex + 1) % items.length);
    setStage("pre");
    // Two frames so the incoming slide paints off-screen before it slides in.
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = requestAnimationFrame(() => setStage("animating"));
    });
    timerRef.current = window.setTimeout(() => {
      setStage("idle");
      setPrevIndex(null);
    }, SLIDE_TRANSITION_DURATION_MS);
  }, [activeIndex, items.length, stage]);

  if (!items.length || reduceMotion) return null;

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden">
      {items.map((item, i) => {
        const isActive = i === activeIndex;
        const isLeaving = i === prevIndex && stage !== "idle";
        if (!isActive && !isLeaving) return null;

        const position = isLeaving ? "-translate-x-full" : stage === "pre" ? "translate-x-full" : "translate-x-0";
        return (
          <div
            key={item.id ?? i}
            className={`absolute inset-0 transition-transform duration-[750ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${position}`}
          >
            <Slide
              item={item}
              mediaEntry={mediaEntries[i]}
              onCycleComplete={items.length > 1 ? advance : undefined}
              isActive={isActive}
              isTransitioning={stage !== "idle"}
            />
          </div>
        );
      })}
    </div>
  );
}

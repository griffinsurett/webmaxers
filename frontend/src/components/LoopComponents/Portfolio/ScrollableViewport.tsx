// src/components/LoopComponents/Portfolio/ScrollableViewport.tsx
/**
 * Scrollable Viewport — shows a tall full-site screenshot inside the portfolio
 * screen and scrolls it top to bottom at a fixed speed, then reports
 * `onScrollComplete` so the carousel can move to the next project. Ported
 * from the old site's carousel; it is decorative, so the visitor can't scroll
 * it by hand (the card around it is the link).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useEngagementAutoScroll } from "@/hooks/autoscroll/useEngagementAutoScroll";

const AUTO_SCROLL_START_DELAY_MS = 200;
const AUTO_SCROLL_RESUME_DELAY_MS = 300;
/** Fixed speed, so every screenshot scrolls at the same visual rate. */
const AUTO_SCROLL_SPEED_PX_SEC = 98;
/** Lets the image lay out before scrolling starts. */
const CONTENT_READY_DELAY_MS = 350;
const BOTTOM_THRESHOLD_PX = 4;
const BETWEEN_SLIDE_PAUSE_MS = 450;

interface ScrollableViewportProps {
  children: ReactNode;
  isActive: boolean;
  isTransitioning?: boolean;
  onScrollComplete?: () => void;
}

export default function ScrollableViewport({
  children,
  isActive,
  isTransitioning = false,
  onScrollComplete,
}: ScrollableViewportProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [contentReady, setContentReady] = useState(false);

  const autoScroll = useEngagementAutoScroll({
    ref: viewportRef,
    active: isActive && contentReady && !isTransitioning,
    speed: AUTO_SCROLL_SPEED_PX_SEC,
    loop: false,
    startDelay: AUTO_SCROLL_START_DELAY_MS,
    resumeDelay: AUTO_SCROLL_RESUME_DELAY_MS,
    resumeOnUserInput: true,
    threshold: 0.05,
    resetOnInactive: false,
  });

  // Back to the top each time the slide becomes active.
  useEffect(() => {
    if (!isActive) {
      setContentReady(false);
      return;
    }
    autoScroll.resetPosition(0);
    viewportRef.current?.scrollTo({ top: 0, left: 0, behavior: "auto" });
    const timer = window.setTimeout(() => setContentReady(true), CONTENT_READY_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isActive, autoScroll.resetPosition]);

  // Advance once the screenshot has actually reached the bottom.
  const onCompleteRef = useRef(onScrollComplete);
  onCompleteRef.current = onScrollComplete;

  useEffect(() => {
    const el = viewportRef.current;
    if (!contentReady || !isActive || !el || !onCompleteRef.current) return;
    let fired = false;
    let pauseTimer: ReturnType<typeof setTimeout> | null = null;

    const checkBottom = () => {
      if (fired) return;
      if (el.scrollHeight - el.clientHeight - el.scrollTop <= BOTTOM_THRESHOLD_PX) {
        fired = true;
        pauseTimer = setTimeout(() => onCompleteRef.current?.(), BETWEEN_SLIDE_PAUSE_MS);
      }
    };

    el.addEventListener("scroll", checkBottom, { passive: true });
    checkBottom();
    return () => {
      el.removeEventListener("scroll", checkBottom);
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [isActive, contentReady]);

  return (
    <div ref={viewportRef} className="absolute inset-0 overflow-hidden pointer-events-none bg-black/40">
      {children}
    </div>
  );
}

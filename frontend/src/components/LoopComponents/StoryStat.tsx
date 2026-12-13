// src/components/LoopComponents/StoryStat.tsx
/**
 * Story Stat — one headline number with a small uppercase label, shown on the
 * ScrollStory's final screen. It counts up from zero when `active` first turns
 * true (ScrollStory sets it as the stats fade in) and otherwise shows the
 * final value: before hydration, without JavaScript, and with reduced motion.
 * The same visual as the Astro StatCounter, which counts on scroll-into-view
 * and so can't be timed to a pinned, faded element.
 */
import { useEffect, useRef, useState } from "react";

export interface StoryStatItem {
  value: number;
  title?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

interface StoryStatProps extends StoryStatItem {
  /** Start the count-up (once). Omit to show the final value. */
  active?: boolean;
  duration?: number;
}

export default function StoryStat({
  value,
  title,
  prefix = "",
  suffix = "",
  decimals = 0,
  active,
  duration = 1800,
}: StoryStatProps) {
  const format = (v: number) => v.toFixed(decimals);
  const final = format(value);
  const [shown, setShown] = useState(active === undefined ? final : format(0));
  const started = useRef(false);
  const frame = useRef(0);

  // Runs once; scrolling back out before it finishes doesn't stop it.
  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      setShown(format(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [active]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <div className="flex flex-col gap-1.5">
      <span
        className="text-[clamp(1.75rem,3.2vw,2.75rem)] font-light leading-none tracking-tight text-heading tabular-nums"
        role="img"
        aria-label={`${prefix}${final}${suffix}`}
      >
        <span aria-hidden="true">
          {prefix}
          {shown}
          {suffix}
        </span>
      </span>
      {title && <span className="text-xs font-medium uppercase tracking-[0.14em] text-text">{title}</span>}
    </div>
  );
}

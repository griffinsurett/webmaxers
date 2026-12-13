// src/components/LoopComponents/StoryLine.tsx
/**
 * Story Line — one statement in the ScrollStory template. ScrollStory moves,
 * dims and blurs it through the ref it passes in; without that (no JavaScript,
 * reduced motion) it is a plain paragraph in a stacked list.
 */
import { forwardRef } from "react";

interface StoryLineProps {
  title: string;
  /** Positioned on the pinned stage instead of stacked in a list. */
  enhanced?: boolean;
}

const StoryLine = forwardRef<HTMLLIElement, StoryLineProps>(({ title, enhanced = false }, ref) => (
  <li
    ref={ref}
    className={`list-none ${enhanced ? "absolute inset-x-6 top-1/2 opacity-0 will-change-[transform,opacity,filter]" : ""}`}
  >
    <p className="m-0 text-3xl md:text-4xl lg:text-5xl font-light leading-[1.18] tracking-tight text-heading text-balance">
      {title}
    </p>
  </li>
));

StoryLine.displayName = "StoryLine";
export default StoryLine;

// src/components/AnimatedExamples/SiteUpdateDemo.tsx
/**
 * "Stay in control" demo: someone on the team asks for a change in plain
 * words, the AI assistant connected to the site makes it, and the live page
 * updates, with no developer ticket. Same panel style and step loop as
 * SearchRankingDemo.
 */
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import DecorativeWrapper from "@/integrations/preferences/accessibility/ui/DecorativeWrapper";

export interface SiteUpdateDemoProps {
  className?: string;
  /** Who asks for the change. */
  teamMember?: string;
  /** The request, as typed. */
  request?: string;
  /** The field on the site that changes. */
  field?: string;
  oldValue?: string;
  newValue?: string;
}

const FINAL_STEP = 5;

export default function SiteUpdateDemo({
  className = "",
  teamMember = "Office manager",
  request = "Change Saturday hours to 8 AM – 2 PM",
  field = "Saturday",
  oldValue = "Closed",
  newValue = "8 AM – 2 PM",
}: SiteUpdateDemoProps) {
  const prefersReducedMotion = useMotionPreference();
  const [step, setStep] = useState(prefersReducedMotion ? FINAL_STEP : 0);
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStep(FINAL_STEP);
      return;
    }

    setStep(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    [300, 1500, 2600, 3600, 4600].forEach((delay, index) => {
      timers.push(setTimeout(() => setStep(index + 1), delay));
    });
    timers.push(setTimeout(() => setAnimationKey((k) => k + 1), 8000));
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [animationKey, prefersReducedMotion]);

  const asked = step >= 1;
  const working = step === 2;
  const updated = step >= 3;
  const live = step >= 4;
  const done = step >= 5;

  const statusLabel = done
    ? "Live on your site"
    : updated
      ? "Change made"
      : working
        ? "Updating your site"
        : asked
          ? "New request"
          : "Your website";

  const reveal = (shown: boolean) =>
    `transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
      shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
    }`;

  const hours = [
    { day: "Mon – Fri", value: "7 AM – 6 PM" },
    { day: field, value: updated ? newValue : oldValue, changed: true },
    { day: "Sunday", value: "Closed" },
  ];

  return (
    <DecorativeWrapper className={`pointer-events-none w-full select-none ${className}`}>
      <div className="relative mx-auto w-full max-w-[31rem] overflow-hidden rounded-[1.2rem] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(99,122,255,0.16),transparent_42%),linear-gradient(180deg,#111626,#0b1020)] shadow-[0_20px_64px_rgba(0,0,0,0.28)]">
        <div className="relative flex items-center justify-between border-b border-white/8 bg-white/4 px-3 py-3 text-[0.58rem] uppercase tracking-[0.16em] text-text/40">
          <span className="flex items-center gap-1.5">
            <Icon icon="lu:pencil-line" size="sm" className="text-primary" />
            Site editor
          </span>
          <span className="flex items-center gap-1">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                done ? "bg-emerald-400" : working ? "bg-primary animate-pulse" : asked ? "bg-primary" : "bg-white/15"
              }`}
            />
            {statusLabel}
          </span>
        </div>

        <div className="relative h-[15.5rem] space-y-2.5 px-3 py-3">
          {/* The team member's request */}
          <div className={`flex justify-end ${reveal(asked)}`}>
            <div className="max-w-[82%]">
              <p className="mb-0.5 text-right text-[0.55rem] uppercase tracking-[0.12em] text-text/40">{teamMember}</p>
              <p className="rounded-xl rounded-br-sm bg-primary/20 px-2.5 py-1 text-[0.64rem] text-text">{request}</p>
            </div>
          </div>

          {/* The assistant's reply */}
          <div className={`flex items-center gap-2 ${reveal(step >= 2)}`}>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
              <Icon icon="lu:bot" size="sm" className="text-primary" />
            </span>
            <p className="rounded-xl rounded-bl-sm border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[0.64rem] text-text/80">
              {updated ? `Done. ${field} hours are updated on the site.` : "On it…"}
            </p>
          </div>

          {/* The live page */}
          <div className={`rounded-[0.9rem] border border-white/8 bg-white/[0.04] px-3 py-2 ${reveal(step >= 1)}`}>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-[0.6rem] uppercase tracking-[0.14em] text-text/45">Hours · yourcompany.com</p>
              {live && (
                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[0.52rem] uppercase tracking-[0.12em] text-emerald-300">
                  Updated
                </span>
              )}
            </div>
            <ul className="space-y-1">
              {hours.map((row) => (
                <li
                  key={row.day}
                  className={`flex items-center justify-between rounded-md px-1.5 py-0.5 text-[0.64rem] transition-colors duration-500 ${
                    row.changed && live ? "bg-primary/15 text-text" : "text-text/70"
                  }`}
                >
                  <span>{row.day}</span>
                  <span className={row.changed && updated ? "font-semibold" : ""}>{row.value}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* No ticket needed */}
          <div className={`flex items-center gap-2 rounded-[0.9rem] border border-white/8 bg-white/[0.04] px-3 py-2 ${reveal(done)}`}>
            <Icon icon="lu:circle-check" size="sm" className="text-emerald-300" />
            <p className="text-[0.62rem] leading-relaxed text-text/75">
              No developer ticket. Your team keeps the site current.
            </p>
          </div>
        </div>
      </div>
    </DecorativeWrapper>
  );
}

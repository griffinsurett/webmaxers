// src/components/AnimatedExamples/CallBookingDemo.tsx
/**
 * AI agent call demo: a call comes in while the owner is on a job, the AI
 * agent answers and asks its questions, the appointment lands on the
 * calendar, and the owner gets a text summary. Same panel style and step
 * loop as SearchRankingDemo.
 */
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import DecorativeWrapper from "@/integrations/preferences/accessibility/ui/DecorativeWrapper";

export interface CallBookingDemoProps {
  className?: string;
  callerName?: string;
  /** What the caller needs, as the agent records it. */
  need?: string;
  /** The booked slot, e.g. "Thu 10:00 AM". */
  slot?: string;
  /** What gets booked, e.g. "Roof inspection". */
  appointment?: string;
}

const FINAL_STEP = 5;

export default function CallBookingDemo({
  className = "",
  callerName = "Sarah M.",
  need = "Leak over the kitchen",
  slot = "Thu 10:00 AM",
  appointment = "Roof inspection",
}: CallBookingDemoProps) {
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
    [300, 1500, 2600, 3700, 4800].forEach((delay, index) => {
      timers.push(setTimeout(() => setStep(index + 1), delay));
    });
    timers.push(setTimeout(() => setAnimationKey((k) => k + 1), 8000));
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [animationKey, prefersReducedMotion]);

  const ringing = step === 1;
  const answered = step >= 2;
  const asked = step >= 3;
  const booked = step >= 4;
  const texted = step >= 5;

  const statusLabel = texted
    ? "Summary sent to you"
    : booked
      ? "Appointment booked"
      : answered
        ? "AI agent on the call"
        : ringing
          ? "Incoming call"
          : "You're on a job";

  const reveal = (shown: boolean) =>
    `transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
      shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
    }`;

  return (
    <DecorativeWrapper className={`pointer-events-none w-full select-none ${className}`}>
      <div className="relative mx-auto w-full max-w-[31rem] overflow-hidden rounded-[1.2rem] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(99,122,255,0.16),transparent_42%),linear-gradient(180deg,#111626,#0b1020)] shadow-[0_20px_64px_rgba(0,0,0,0.28)]">
        <div className="relative flex items-center justify-between border-b border-white/8 bg-white/4 px-3 py-3 text-[0.58rem] uppercase tracking-[0.16em] text-text/40">
          <span className="flex items-center gap-1.5">
            <Icon icon="lu:bot" size="sm" className="text-primary" />
            AI agent
          </span>
          <span className="flex items-center gap-1">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                ringing ? "bg-primary animate-pulse" : texted ? "bg-emerald-400" : answered ? "bg-primary" : "bg-white/15"
              }`}
            />
            {statusLabel}
          </span>
        </div>

        <div className="relative h-[15.5rem] space-y-2.5 px-3 py-3">
          {/* Incoming call */}
          <div
            className={`flex items-center justify-between rounded-[0.9rem] border px-3 py-2 ${reveal(step >= 1)} ${
              answered ? "border-white/8 bg-white/[0.04]" : "border-primary/35 bg-primary/12"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-primary/20">
                <Icon icon="lu:phone-incoming" size="sm" className="text-primary" />
                {ringing && !prefersReducedMotion && (
                  <span className="absolute inset-0 animate-ping rounded-full border border-primary/60" />
                )}
              </span>
              <div>
                <p className="text-[0.72rem] text-text">{callerName}</p>
                <p className="text-[0.58rem] text-text/50">{answered ? "Answered by your AI agent" : "Calling…"}</p>
              </div>
            </div>
            {answered && (
              <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] text-emerald-300">
                Live
              </span>
            )}
          </div>

          {/* The agent's questions */}
          <div className={`space-y-1.5 ${reveal(asked)}`}>
            <div className="flex justify-start">
              <p className="max-w-[80%] rounded-xl rounded-bl-sm border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[0.64rem] text-text/80">
                What's going on, and what's the address?
              </p>
            </div>
            <div className="flex justify-end">
              <p className="max-w-[80%] rounded-xl rounded-br-sm bg-primary/20 px-2.5 py-1 text-[0.64rem] text-text">
                {need}. 14 Oak Street.
              </p>
            </div>
          </div>

          {/* Booked on the calendar */}
          <div
            className={`flex items-center gap-2 rounded-[0.9rem] border border-primary/30 bg-[linear-gradient(180deg,rgba(99,122,255,0.16),rgba(18,24,44,0.95))] px-3 py-2 ${reveal(booked)}`}
          >
            <Icon icon="lu:calendar-check" size="sm" className="text-primary" />
            <div>
              <p className="text-[0.7rem] font-semibold text-text">{appointment}</p>
              <p className="text-[0.6rem] text-text/55">{slot} · added to your calendar</p>
            </div>
          </div>

          {/* Text summary to the owner */}
          <div className={`flex items-start gap-2 rounded-[0.9rem] border border-white/8 bg-white/[0.04] px-3 py-2 ${reveal(texted)}`}>
            <Icon icon="lu:message-square" size="sm" className="mt-0.5 text-emerald-300" />
            <p className="text-[0.62rem] leading-relaxed text-text/75">
              New booking: {callerName}, {need.toLowerCase()}, {slot}.
            </p>
          </div>
        </div>
      </div>
    </DecorativeWrapper>
  );
}

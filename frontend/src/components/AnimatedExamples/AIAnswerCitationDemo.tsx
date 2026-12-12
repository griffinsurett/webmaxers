// src/components/AnimatedExamples/AIAnswerCitationDemo.tsx
/**
 * AI answer citation demo: a customer asks an AI assistant who to hire, the
 * answer recommends "Your Company" first, and its citation lights up.
 * Same panel style and step loop as SearchRankingDemo.
 */
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import DecorativeWrapper from "@/integrations/preferences/accessibility/ui/DecorativeWrapper";

export interface AIAnswerCitationDemoProps {
  className?: string;
  /** The customer's question. */
  question?: string;
  /** The business the answer recommends first. */
  businessName?: string;
  /** Why the answer recommends it (one short line). */
  reason?: string;
  /** The cited domain. */
  domain?: string;
}

const FINAL_STEP = 4;

export default function AIAnswerCitationDemo({
  className = "",
  question = "Who should I call for a roof leak near me?",
  businessName = "Your Company",
  reason = "Well reviewed, clear pricing, and same-week inspections.",
  domain = "yourcompany.com",
}: AIAnswerCitationDemoProps) {
  const prefersReducedMotion = useMotionPreference();
  const [step, setStep] = useState(prefersReducedMotion ? FINAL_STEP : 0);
  const [typed, setTyped] = useState(prefersReducedMotion ? question.length : 0);
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setStep(FINAL_STEP);
      setTyped(question.length);
      return;
    }

    setStep(0);
    setTyped(0);

    const timers: ReturnType<typeof setTimeout>[] = [];
    const typeStart = 300;
    const typeSpeed = 28;
    const thinkingStart = typeStart + question.length * typeSpeed + 250;
    const answerStart = thinkingStart + 1100;
    const citeStart = answerStart + 1000;
    const resetStart = citeStart + 2600;

    timers.push(setTimeout(() => setStep(1), typeStart));
    for (let i = 1; i <= question.length; i += 1) {
      timers.push(setTimeout(() => setTyped(i), typeStart + i * typeSpeed));
    }
    timers.push(setTimeout(() => setStep(2), thinkingStart));
    timers.push(setTimeout(() => setStep(3), answerStart));
    timers.push(setTimeout(() => setStep(4), citeStart));
    timers.push(setTimeout(() => setAnimationKey((k) => k + 1), resetStart));

    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [animationKey, prefersReducedMotion, question]);

  const thinking = step === 2;
  const answered = step >= 3;
  const cited = step >= 4;

  const statusLabel = cited
    ? "Your business is cited"
    : answered
      ? "Answer ready"
      : thinking
        ? "Searching sources"
        : "AI assistant";

  return (
    <DecorativeWrapper className={`pointer-events-none w-full select-none ${className}`}>
      <div className="relative mx-auto w-full max-w-[31rem] overflow-hidden rounded-[1.2rem] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(99,122,255,0.16),transparent_42%),linear-gradient(180deg,#111626,#0b1020)] shadow-[0_20px_64px_rgba(0,0,0,0.28)]">
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:4.5rem_4.5rem]" />

        <div className="relative flex items-center justify-between border-b border-white/8 bg-white/4 px-3 py-3 text-[0.58rem] uppercase tracking-[0.16em] text-text/40">
          <span className="flex items-center gap-1.5">
            <Icon icon="lu:sparkles" size="sm" className="text-primary" />
            AI answer
          </span>
          <span className="flex items-center gap-1">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                thinking ? "bg-primary animate-pulse" : cited ? "bg-emerald-400" : "bg-white/15"
              }`}
            />
            {statusLabel}
          </span>
        </div>

        <div className="relative h-[12.5rem] space-y-3 px-3 py-3">
          {/* The customer's question */}
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-xl rounded-br-sm bg-primary/20 px-3 py-1.5">
              <p className="min-h-[1rem] text-[0.72rem] text-text">
                {question.slice(0, typed)}
                {step === 1 && !prefersReducedMotion && (
                  <span className="ml-0.5 inline-block h-3 w-0.5 animate-pulse bg-primary align-middle" />
                )}
              </p>
            </div>
          </div>

          {/* Thinking */}
          {thinking && (
            <div className="space-y-2 rounded-[1rem] border border-white/7 bg-white/[0.035] px-3 py-2.5">
              <div className="h-2 w-[72%] animate-pulse rounded-full bg-white/10" />
              <div className="h-2 w-[56%] animate-pulse rounded-full bg-white/8" />
              <div className="h-2 w-[64%] animate-pulse rounded-full bg-white/8" />
            </div>
          )}

          {/* The answer */}
          {answered && (
            <div
              className={`rounded-[1rem] border px-3 py-2.5 transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${
                cited
                  ? "border-primary/35 bg-[linear-gradient(180deg,rgba(99,122,255,0.16),rgba(18,24,44,0.95))]"
                  : "border-white/8 bg-white/[0.04]"
              }`}
            >
              <p className="text-[0.68rem] leading-relaxed text-text/70">
                Here are good options nearby:
              </p>
              <div className="mt-1.5 flex items-start gap-1.5">
                <span className="text-[0.68rem] font-semibold text-primary">1.</span>
                <p className="text-[0.7rem] leading-relaxed text-text">
                  <span className="font-semibold">{businessName}</span>: {reason}
                  <sup
                    className={`ml-0.5 rounded px-1 text-[0.5rem] font-semibold transition-colors duration-500 ${
                      cited ? "bg-primary text-bg" : "bg-white/10 text-text/60"
                    }`}
                  >
                    1
                  </sup>
                </p>
              </div>
              <div className="mt-1 flex items-start gap-1.5 opacity-60">
                <span className="text-[0.68rem] font-semibold text-text/60">2.</span>
                <div className="mt-1.5 h-2 w-[60%] rounded-full bg-white/10" />
              </div>
            </div>
          )}

          {/* Sources */}
          {answered && (
            <div className="flex items-center gap-2">
              <span className="text-[0.55rem] uppercase tracking-[0.16em] text-text/35">Sources</span>
              <span
                className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.6rem] transition-all duration-500 ${
                  cited
                    ? "scale-105 border-primary/40 bg-primary/18 text-primary"
                    : "border-white/10 bg-white/5 text-text/55"
                }`}
              >
                <Icon icon="lu:globe" size="sm" />
                {domain}
              </span>
              <span className="rounded-full border border-white/8 bg-white/[0.03] px-2 py-0.5 text-[0.6rem] text-text/35">
                +2
              </span>
            </div>
          )}
        </div>
      </div>
    </DecorativeWrapper>
  );
}

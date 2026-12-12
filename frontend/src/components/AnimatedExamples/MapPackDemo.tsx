// src/components/AnimatedExamples/MapPackDemo.tsx
/**
 * Local map pack demo: a map with three pins and the local listings under
 * it. "Your Company" climbs from third to first, its pin lights up, and its
 * Call button pulses. Same panel style and step loop as SearchRankingDemo.
 */
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import DecorativeWrapper from "@/integrations/preferences/accessibility/ui/DecorativeWrapper";

export interface MapPackDemoProps {
  className?: string;
  /** The search shown above the map. */
  search?: string;
  businessName?: string;
}

type Listing = { id: string; name: string; rating: string; reviews: number; mine?: boolean };

const FINAL_STEP = 3;
const ROW_HEIGHT = 46; // px, one listing row including its gap

export default function MapPackDemo({
  className = "",
  search = "plumber near me",
  businessName = "Your Company",
}: MapPackDemoProps) {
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
    timers.push(setTimeout(() => setStep(1), 400)); // listings appear
    timers.push(setTimeout(() => setStep(2), 1800)); // yours climbs to #1
    timers.push(setTimeout(() => setStep(3), 2900)); // call pulses
    timers.push(setTimeout(() => setAnimationKey((k) => k + 1), 5600));
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [animationKey, prefersReducedMotion]);

  const listings: Listing[] = [
    { id: "a", name: "Another Company", rating: "4.6", reviews: 88 },
    { id: "b", name: "Third Company", rating: "4.4", reviews: 41 },
    { id: "mine", name: businessName, rating: "4.9", reviews: 212, mine: true },
  ];

  const climbed = step >= 2;
  const calling = step >= 3;
  // Rank of each listing: before the climb yours is third, after it first.
  const rankOf = (listing: Listing, index: number) =>
    climbed ? (listing.mine ? 0 : index + 1) : index;

  const pins = [
    { id: "a", left: "28%", top: "38%" },
    { id: "b", left: "66%", top: "62%" },
    { id: "mine", left: "52%", top: "30%" },
  ];

  return (
    <DecorativeWrapper className={`pointer-events-none w-full select-none ${className}`}>
      <div className="relative mx-auto w-full max-w-[31rem] overflow-hidden rounded-[1.2rem] border border-white/10 bg-[linear-gradient(180deg,#111626,#0b1020)] shadow-[0_20px_64px_rgba(0,0,0,0.28)]">
        {/* Search bar */}
        <div className="flex items-center gap-2 border-b border-white/8 bg-white/4 px-3 py-2.5">
          <Icon icon="lu:search" size="sm" className="text-text/45" />
          <span className="text-[0.72rem] text-text/70">{search}</span>
        </div>

        {/* Map */}
        <div className="relative h-[6.5rem] overflow-hidden bg-[#0f172a]">
          <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:1.6rem_1.6rem]" />
          <div className="absolute left-0 right-0 top-[55%] h-2 -rotate-6 bg-white/8" />
          <div className="absolute bottom-0 left-[40%] top-0 w-2 rotate-12 bg-white/6" />
          {pins.map((pin) => {
            const mine = pin.id === "mine";
            const lit = mine && climbed;
            return (
              <div
                key={pin.id}
                className={`absolute -translate-x-1/2 -translate-y-full transition-all duration-500 ${
                  step >= 1 ? "opacity-100" : "opacity-0"
                } ${lit ? "scale-125" : "scale-100"}`}
                style={{ left: pin.left, top: pin.top }}
              >
                <Icon
                  icon="lu:map-pin"
                  size="md"
                  className={lit ? "text-primary drop-shadow-[0_0_10px_rgba(99,122,255,0.7)]" : "text-red-400/80"}
                />
              </div>
            );
          })}
        </div>

        {/* Listings */}
        <div className="relative px-3 py-3" style={{ height: ROW_HEIGHT * 3 + 24 }}>
          {listings.map((listing, index) => {
            const rank = rankOf(listing, index);
            const lit = listing.mine && climbed;
            return (
              <div
                key={listing.id}
                className={`absolute left-3 right-3 flex items-center justify-between rounded-[0.8rem] border px-3 py-1.5 transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${
                  step >= 1 ? "opacity-100" : "opacity-0"
                } ${
                  lit
                    ? "border-primary/35 bg-[linear-gradient(180deg,rgba(99,122,255,0.18),rgba(18,24,44,0.95))]"
                    : "border-white/8 bg-white/[0.04]"
                }`}
                style={{ top: 12 + rank * ROW_HEIGHT }}
              >
                <div className="min-w-0">
                  <p className={`truncate text-[0.74rem] ${lit ? "font-semibold text-text" : "text-text/75"}`}>
                    {listing.name}
                  </p>
                  <p className="flex items-center gap-1 text-[0.6rem] text-text/50">
                    <span className="text-amber-300">★</span>
                    {listing.rating} ({listing.reviews})
                    {lit && <span className="ml-1 text-emerald-300">· Open now</span>}
                  </p>
                </div>
                <span
                  className={`relative flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.6rem] transition-colors duration-500 ${
                    lit ? "border-primary/40 bg-primary text-bg" : "border-white/10 text-text/45"
                  }`}
                >
                  <Icon icon="lu:phone" size="sm" />
                  Call
                  {lit && calling && !prefersReducedMotion && (
                    <span className="absolute inset-0 animate-ping rounded-full border border-primary/60" />
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </DecorativeWrapper>
  );
}

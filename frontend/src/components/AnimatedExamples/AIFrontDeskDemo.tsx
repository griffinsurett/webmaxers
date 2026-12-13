// src/components/AnimatedExamples/AIFrontDeskDemo.tsx
/**
 * AI front desk demo, for a roofer, built to look like the system itself
 * (the same screens as our roofing front-desk proposal). It plays two scenes
 * on a navy stage with a caption bar, like a product walkthrough:
 *   1. Answered and booked: a call comes in on the phone and the transcript
 *      plays line by line; when the caller says yes, the inspection drops onto
 *      the week calendar, and the phone switches to the confirmation text the
 *      homeowner gets.
 *   2. Put through: a caller asks for the owner; the front desk says so, and
 *      the owner's phone rings with a note on why they're calling.
 * The canvas is a fixed 800×500 (16:10) screen that ServiceShowcase scales to
 * fit. It is labelled "Illustration". With reduced motion it shows the
 * finished booking and does not alternate.
 */
import { useEffect, useState, type ReactNode } from "react";
import Icon from "@/components/Icon";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import DecorativeWrapper from "@/integrations/preferences/accessibility/ui/DecorativeWrapper";

export interface AIFrontDeskDemoProps {
  className?: string;
  businessName?: string;
  /** The town the caller asks about. */
  town?: string;
}

type Scene = "booking" | "transfer";
type Line = { who: "desk" | "caller"; say: string; at: string };

const FONT = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";
const LINE_GAP = 1300;

/** Icon at an exact pixel size (the icon presets stop at 16px). */
const Glyph = ({ icon, px, color }: { icon: string; px: number; color?: string }) => (
  <Icon icon={icon} color={color} style={{ width: px, height: px, fontSize: px }} />
);

/** A phone: status bar, notch, a header and a scrolling body. */
function Phone({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex h-[372px] w-[236px] flex-col rounded-[30px] bg-[#0b0f19] p-[7px] shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${className}`}>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] bg-white">
        <div className="relative flex items-center justify-between px-4 pt-2 text-[9px] font-semibold text-[#111827]">
          <span>9:41</span>
          <span className="absolute left-1/2 top-1.5 h-[13px] w-[62px] -translate-x-1/2 rounded-full bg-[#0b0f19]" />
          <span className="tracking-[0.1em]">•••</span>
        </div>
        <div className="border-b border-[#eef0f4] px-3 pb-2 pt-2.5 text-center">
          <p className="m-0 text-[13px] font-bold text-[#111827]">{title}</p>
          <p className="m-0 mt-0.5 text-[9px] text-[#6b7280]">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

/** A transcript bubble: the front desk on the left, the caller on the right. */
function Bubble({ line }: { line: Line }) {
  const desk = line.who === "desk";
  return (
    <div className={`flex animate-[fd-in_0.35s_ease-out] ${desk ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[84%] rounded-[10px] px-2.5 py-1.5 ${desk ? "bg-[#eef0fb]" : "bg-[#f1f3f6]"}`}>
        <p className={`m-0 text-[7.5px] font-bold uppercase tracking-[0.08em] ${desk ? "text-[#4f5bd5]" : "text-[#6b7280]"}`}>
          {desk ? "Front desk" : "Caller"}
        </p>
        <p className="m-0 mt-0.5 text-[10px] leading-[1.4] text-[#111827]">{line.say}</p>
      </div>
    </div>
  );
}

/** The transcript, newest line at the bottom; older lines scroll off the top. */
function Transcript({ lines, label }: { lines: Line[]; label: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden px-2.5 pb-3">
      <p className="m-0 mb-auto pt-2 text-center text-[8.5px] text-[#9ca3af]">{label}</p>
      {lines.map((line) => (
        <Bubble key={line.at + line.say} line={line} />
      ))}
    </div>
  );
}

// The week on the calendar: [day column, start hour, length in hours, title, detail].
const JOBS: [number, number, number, string, string?][] = [
  [0, 10, 3, "Roof replacement", "Crew A"],
  [1, 7, 4, "Roof replacement", "Crew A"],
  [1, 12, 1, "Gutter estimate"],
  [2, 8, 2, "Repair visit"],
  [2, 11, 1, "Roof inspection"],
  [4, 7, 3, "Flat roof membrane", "Crew B"],
  [4, 11, 1, "Roof estimate"],
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const HOURS = [7, 8, 9, 10, 11, 12, 13];
const ROW = 40;
const hourLabel = (h: number) => `${h > 12 ? h - 12 : h} ${h >= 12 ? "PM" : "AM"}`;

export default function AIFrontDeskDemo({
  className = "",
  businessName = "Your Roofing Co.",
  town = "Westfield",
}: AIFrontDeskDemoProps) {
  const reduceMotion = useMotionPreference();

  const callLines: Line[] = [
    { who: "desk", at: "0:00", say: `Thanks for calling ${businessName}, this is the virtual assistant. How can I help?` },
    { who: "caller", at: "0:04", say: "Hi, we've got water dripping through the bedroom ceiling. It started with the rain tonight." },
    { who: "desk", at: "0:12", say: "Sorry to hear that. I can get someone out to inspect the roof. Is the leak still active right now?" },
    { who: "caller", at: "0:21", say: `Yes, slowly. Do you come out to ${town}?` },
    { who: "desk", at: "0:26", say: "We do. The earliest inspection is Monday at 8 AM. Should I book that for you?" },
    { who: "caller", at: "0:33", say: "Yes please." },
  ];
  const transferLines: Line[] = [
    { who: "desk", at: "0:00", say: `Thanks for calling ${businessName}, this is the virtual assistant. How can I help?` },
    { who: "caller", at: "0:05", say: "We manage three buildings nearby with flat roofs. I'd like to talk to the owner." },
    { who: "desk", at: "0:11", say: "Of course. I'll put you through to the owner now." },
  ];

  const [scene, setScene] = useState<Scene>("booking");
  /** Booking: lines shown, then booked (calendar), then texted (phone). Transfer: lines shown, then ringing. */
  const [shown, setShown] = useState(reduceMotion ? callLines.length : 0);
  const [booked, setBooked] = useState(reduceMotion);
  const [texted, setTexted] = useState(reduceMotion);
  const [ringing, setRinging] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reduceMotion) {
      setScene("booking");
      setShown(callLines.length);
      setBooked(true);
      setTexted(true);
      setRinging(false);
      setVisible(true);
      return;
    }

    setShown(0);
    setBooked(false);
    setTexted(false);
    setRinging(false);
    setVisible(true);

    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));
    const lines = scene === "booking" ? callLines : transferLines;

    lines.forEach((_, i) => at(600 + i * LINE_GAP, () => setShown(i + 1)));
    const done = 600 + (lines.length - 1) * LINE_GAP;

    let end: number;
    if (scene === "booking") {
      at(done + 1100, () => setBooked(true));
      at(done + 2900, () => setTexted(true));
      end = done + 6200;
    } else {
      at(done + 1200, () => setRinging(true));
      end = done + 5200;
    }
    at(end, () => setVisible(false));
    at(end + 500, () => setScene((s) => (s === "booking" ? "transfer" : "booking")));

    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, reduceMotion]);

  const caption =
    scene === "booking"
      ? booked
        ? "On your calendar, with a text to the homeowner."
        : "Someone calls your number. The front desk answers, any hour."
      : "Asked for the owner? Put through, with a note on why.";
  const heading =
    scene === "booking"
      ? booked
        ? "Booked straight into your calendar"
        : "Every call answered in your name"
      : "Put through to you when it matters";

  const callShown = callLines.slice(0, shown);
  const lastAt = callShown.length ? callShown[callShown.length - 1].at : "0:00";

  const calendar = (
    <div className="h-[372px] w-[492px] overflow-hidden rounded-[14px] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between px-4 py-2.5">
        <p className="m-0 text-[13px] font-bold text-[#111827]">Next week</p>
        <span className="rounded-full border border-[#e5e7eb] px-2.5 py-0.5 text-[9.5px] text-[#4b5563]">Week</span>
      </div>
      <div className="grid border-t border-[#eef0f4]" style={{ gridTemplateColumns: `40px repeat(5, 1fr)` }}>
        <span />
        {DAYS.map((d, i) => (
          <span key={d} className="border-l border-[#eef0f4] py-1.5 text-center text-[10px] font-semibold text-[#374151]">
            {d} {23 + i}
          </span>
        ))}
      </div>
      <div className="relative grid border-t border-[#eef0f4]" style={{ gridTemplateColumns: `40px repeat(5, 1fr)` }}>
        <div>
          {HOURS.map((h) => (
            <p key={h} className="m-0 pr-1.5 pt-0.5 text-right text-[8px] text-[#9ca3af]" style={{ height: ROW }}>
              {hourLabel(h)}
            </p>
          ))}
        </div>
        {DAYS.map((d, col) => (
          <div key={d} className="relative border-l border-[#eef0f4]">
            {HOURS.map((h) => (
              <div key={h} className="border-b border-[#f3f4f6]" style={{ height: ROW }} />
            ))}
            {JOBS.filter(([c]) => c === col).map(([, start, len, title, detail]) => (
              <div
                key={title + start}
                className="absolute inset-x-1 rounded-md bg-[#e2e8f0] px-1.5 py-1"
                style={{ top: (start - 7) * ROW + 2, height: len * ROW - 4 }}
              >
                <p className="m-0 text-[8.5px] font-semibold leading-tight text-[#334155]">{title}</p>
                {detail && <p className="m-0 text-[8px] leading-tight text-[#64748b]">{detail}</p>}
              </div>
            ))}
            {col === 0 && booked && (
              <div
                className="absolute inset-x-1 animate-[fd-pop_0.5s_ease-out] rounded-md bg-[#5b6cf0] px-1.5 py-1 shadow-[0_0_0_2px_rgba(91,108,240,0.35),0_6px_14px_rgba(91,108,240,0.35)]"
                style={{ top: 1 * ROW + 2, height: ROW * 1.5 - 4 }}
              >
                <p className="m-0 text-[8.5px] font-semibold leading-tight text-white">Roof leak inspection</p>
                <p className="m-0 text-[7.5px] leading-tight text-white/85">{town} · booked by the front desk</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const bookingPhone = texted ? (
    <Phone title={businessName} subtitle="Text message">
      <div className="flex flex-1 flex-col gap-2 px-2.5 pt-2">
        <p className="m-0 text-center text-[8.5px] text-[#9ca3af]">Saturday 9:44 PM</p>
        <div className="max-w-[88%] animate-[fd-in_0.35s_ease-out] self-start rounded-[12px] bg-[#f1f3f6] px-2.5 py-1.5 text-[10px] leading-[1.4] text-[#111827]">
          Hi from {businessName}! Your roof leak inspection is booked for Monday, November 23 at 8:00 AM in {town}. Reply here if you need to change it.
        </div>
        <div className="animate-[fd-in_0.35s_ease-out_0.9s_both] self-end rounded-[12px] bg-[#2f6fed] px-2.5 py-1.5 text-[10px] text-white">
          Thank you!
        </div>
      </div>
    </Phone>
  ) : (
    <Phone title={businessName} subtitle={`Front desk · on call ${lastAt}`}>
      <Transcript lines={callShown} label="Saturday 9:41 PM" />
    </Phone>
  );

  const transferScene = (
    <div className="flex h-full items-center justify-center gap-10">
      <Phone title={businessName} subtitle="Front desk · on call">
        <Transcript lines={transferLines.slice(0, shown)} label="Sunday 2:18 PM" />
      </Phone>
      <span className={`transition-opacity duration-500 ${ringing ? "opacity-100" : "opacity-30"}`}>
        <Glyph icon="lu:arrow-right" px={26} color="#cbd5e1" />
      </span>
      <Phone title="Your phone" subtitle={ringing ? "Incoming call" : "Locked"}>
        {ringing ? (
          <div className="flex flex-1 animate-[fd-in_0.4s_ease-out] flex-col items-center px-3 pt-6">
            <p className="m-0 text-[15px] font-bold text-[#111827]">Front desk</p>
            <p className="m-0 mt-1 text-[9.5px] text-[#6b7280]">is putting a caller through</p>
            <div className="mt-4 w-full rounded-[10px] bg-[#f6f7f9] px-2.5 py-2">
              <p className="m-0 text-[7.5px] font-bold uppercase tracking-[0.08em] text-[#4b5563]">Why they're calling</p>
              <p className="m-0 mt-1 text-[9.5px] leading-[1.4] text-[#111827]">
                Commercial flat roofs: three buildings nearby. Asked to speak with the owner.
              </p>
            </div>
            <div className="mt-6 flex w-full justify-around">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ef4444] text-[8.5px] font-bold text-white">Decline</span>
              <span className="flex h-11 w-11 animate-[fd-ring_1.2s_ease-in-out_infinite] items-center justify-center rounded-full bg-[#10b981] text-[8.5px] font-bold text-white">Answer</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="m-0 text-[28px] font-light text-[#d1d5db]">9:41</p>
          </div>
        )}
      </Phone>
    </div>
  );

  return (
    <DecorativeWrapper className={`pointer-events-none select-none ${className}`}>
      <style>{`
        @keyframes fd-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes fd-pop { 0% { opacity: 0; transform: scale(0.85); } 70% { transform: scale(1.04); } 100% { opacity: 1; transform: none; } }
        @keyframes fd-ring { 0%, 100% { box-shadow: 0 0 0 0 rgba(16,185,129,0.55); } 50% { box-shadow: 0 0 0 9px rgba(16,185,129,0); } }
      `}</style>
      <div
        className="relative h-[500px] w-[800px] overflow-hidden text-left"
        style={{ fontFamily: FONT, background: "radial-gradient(120% 90% at 30% 0%, #2a3a5e 0%, #1a2440 55%, #141b30 100%)" }}
      >
        <div className={`flex h-full flex-col transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`}>
          {/* Top bar: the walkthrough's label and the step's title. */}
          <div className="flex items-center gap-2.5 px-5 pt-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
              <Glyph icon="lu:house" px={14} color="#1a2440" />
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#fbbf24]">AI front desk</span>
            <span className="text-[12.5px] font-semibold text-white">{heading}</span>
            <span className="ml-auto rounded-full border border-white/25 px-2.5 py-0.5 text-[9.5px] text-white/75">Illustration</span>
          </div>

          <div className="min-h-0 flex-1 px-5 pt-4">
            {scene === "booking" ? (
              <div className="flex h-full items-start justify-between">
                {calendar}
                {bookingPhone}
              </div>
            ) : (
              transferScene
            )}
          </div>

          {/* Caption bar, like a walkthrough's subtitles. */}
          <div className="flex justify-center pb-4">
            <p key={caption} className="m-0 animate-[fd-in_0.4s_ease-out] rounded-lg bg-[#0f1526]/90 px-4 py-1.5 text-[13.5px] font-semibold text-white">
              {caption}
            </p>
          </div>
        </div>
      </div>
    </DecorativeWrapper>
  );
}

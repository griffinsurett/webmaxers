// src/components/AnimatedExamples/frontDesk.tsx
/**
 * The AI front desk's screens, shared by AIFrontDeskDemo (the service
 * showcase) and FrontDeskMoment (the benefit cards): the phone, transcript
 * bubbles, the navy stage they sit on and the keyframes they animate with.
 * Light app UI on navy, the way the system really looks.
 */
import type { ReactNode } from "react";
import Icon from "@/components/Icon";
import type { TranscriptLine as Line } from "@/content/showcaseSchemas";

export type { Line };

export const FONT = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

export const STAGE_BACKGROUND = "radial-gradient(120% 90% at 30% 0%, #2a3a5e 0%, #1a2440 55%, #141b30 100%)";

export const FD_KEYFRAMES = `
  @keyframes fd-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  @keyframes fd-pop { 0% { opacity: 0; transform: scale(0.85); } 70% { transform: scale(1.04); } 100% { opacity: 1; transform: none; } }
  @keyframes fd-ring { 0%, 100% { box-shadow: 0 0 0 0 rgba(16,185,129,0.55); } 50% { box-shadow: 0 0 0 9px rgba(16,185,129,0); } }
`;

/** Icon at an exact pixel size (the icon presets stop at 16px). */
export const Glyph = ({ icon, px, color }: { icon: string; px: number; color?: string }) => (
  <Icon icon={icon} color={color} style={{ width: px, height: px, fontSize: px }} />
);

/** A phone: status bar, notch, a header and a scrolling body. */
export function Phone({
  title,
  subtitle,
  children,
  width = 236,
  height = 372,
  className = "",
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <div
      className={`flex shrink-0 flex-col rounded-[30px] bg-[#0b0f19] p-[7px] shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${className}`}
      style={{ width, height }}
    >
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
export function Bubble({ line, deskLabel }: { line: Line; deskLabel: string }) {
  const desk = line.who === "desk";
  return (
    <div className={`flex animate-[fd-in_0.35s_ease-out] ${desk ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[84%] rounded-[10px] px-2.5 py-1.5 ${desk ? "bg-[#eef0fb]" : "bg-[#f1f3f6]"}`}>
        <p className={`m-0 text-[7.5px] font-bold uppercase tracking-[0.08em] ${desk ? "text-[#4f5bd5]" : "text-[#6b7280]"}`}>
          {desk ? deskLabel : "Caller"}
        </p>
        <p className="m-0 mt-0.5 text-[10px] leading-[1.4] text-[#111827]">{line.say}</p>
      </div>
    </div>
  );
}

/** The transcript, newest line at the bottom; older lines scroll off the top. */
export function Transcript({ lines, label, deskLabel }: { lines: Line[]; label: string; deskLabel: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden px-2.5 pb-3">
      <p className="m-0 mb-auto pt-2 text-center text-[8.5px] text-[#9ca3af]">{label}</p>
      {lines.map((line) => (
        <Bubble key={line.at + line.say} line={line} deskLabel={deskLabel} />
      ))}
    </div>
  );
}

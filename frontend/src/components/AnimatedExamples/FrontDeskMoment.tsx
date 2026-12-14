// src/components/AnimatedExamples/FrontDeskMoment.tsx
/**
 * One moment of the AI front desk, drawn as the real screens (the phone,
 * calendar, inbox and settings from frontDesk.tsx) for a benefit card:
 *   - inbox:    calls, texts and web chats come in and each gets an answer.
 *   - booking:  the call transcript plays, the appointment drops onto the
 *               day's calendar and the owner gets the booking notification.
 *   - handoff:  a caller needs a person; the owner's phone rings with a note.
 *   - summary:  summaries land on the owner's lock screen, one opened.
 *   - settings: the owner's settings, and a call that follows them.
 * Every word comes from props (the benefit's MDX). The canvas is a fixed
 * 600×336 screen scaled down to the card's width. It is labelled
 * "Illustration"; with reduced motion it shows the finished moment.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import DecorativeWrapper from "@/integrations/preferences/accessibility/ui/DecorativeWrapper";
import { Bubble, FD_KEYFRAMES, FONT, Glyph, Phone, STAGE_BACKGROUND, Transcript, type Line } from "./frontDesk";

const W = 600;
const H = 336;
const PHONE = { width: 196, height: 288 };
const GAP = 1300;
const HOLD = 3600;

interface Shared {
  className?: string;
  businessName: string;
  /** What the agent is called in transcripts, e.g. "Front desk". */
  deskLabel?: string;
}

interface Conversation {
  channel: "call" | "text" | "chat";
  name: string;
  preview: string;
  result: string;
  time: string;
}

interface CalendarJob {
  /** Start hour, 24h (e.g. 10.5 for 10:30). */
  start: number;
  hours: number;
  title: string;
  detail?: string;
}

export type FrontDeskMomentProps = Shared &
  (
    | { scene: "inbox"; conversations: Conversation[]; lines: Line[] }
    | {
        scene: "booking";
        lines: Line[];
        callTime: string;
        day: string;
        jobs: CalendarJob[];
        booked: CalendarJob;
        notification: string;
      }
    | { scene: "handoff"; lines: Line[]; callTime: string; note: string }
    | {
        scene: "summary";
        notifications: { title: string; body: string; time: string }[];
        details: { label: string; value: string }[];
      }
    | {
        scene: "settings";
        greeting: string;
        questions: string[];
        transfers: string[];
        lines: Line[];
        callTime: string;
      }
  );

/** How many steps each scene plays. */
function stepCount(props: FrontDeskMomentProps): number {
  switch (props.scene) {
    case "inbox":
      return Math.max(props.conversations.length, props.lines.length);
    case "booking":
      return props.lines.length + 2;
    case "handoff":
      return props.lines.length + 1;
    case "summary":
      return props.notifications.length + 1;
    case "settings":
      return props.lines.length;
  }
}

/** Scale the fixed canvas down (never up) to the card's width. */
function useFitScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const fit = () => setScale(Math.min(1, box.clientWidth / W));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return { ref, scale };
}

const panel = "overflow-hidden rounded-[14px] bg-white shadow-[0_18px_40px_rgba(0,0,0,0.35)]";
const CHANNEL_ICON = { call: "lu:phone", text: "lu:message-square", chat: "lu:messages-square" } as const;
const CHANNEL_LABEL = { call: "Call", text: "Text", chat: "Web chat" } as const;
const hourLabel = (h: number) => {
  const whole = Math.floor(h);
  return `${whole > 12 ? whole - 12 : whole}${h % 1 ? ":30" : ""} ${whole >= 12 ? "PM" : "AM"}`;
};

function PanelHeader({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-[#eef0f4] px-4 py-2.5">
      <p className="m-0 text-[13px] font-bold text-[#111827]">{title}</p>
      {aside}
    </div>
  );
}

export default function FrontDeskMoment(props: FrontDeskMomentProps) {
  const { className = "", businessName, deskLabel = "Front desk" } = props;
  const reduceMotion = useMotionPreference();
  const total = stepCount(props);
  const [step, setStep] = useState(reduceMotion ? total : 0);
  const [loop, setLoop] = useState(0);
  const [visible, setVisible] = useState(true);
  const { ref, scale } = useFitScale();

  useEffect(() => {
    if (reduceMotion) {
      setStep(total);
      setVisible(true);
      return;
    }
    setStep(0);
    setVisible(true);
    const timers = Array.from({ length: total }, (_, i) => setTimeout(() => setStep(i + 1), 600 + i * GAP));
    const end = 600 + (total - 1) * GAP + HOLD;
    timers.push(setTimeout(() => setVisible(false), end));
    timers.push(setTimeout(() => setLoop((n) => n + 1), end + 600));
    return () => timers.forEach(clearTimeout);
  }, [loop, reduceMotion, total]);

  let body: ReactNode;

  if (props.scene === "inbox") {
    body = (
      <div className="flex h-full items-start justify-between">
        <div className={`${panel} h-[288px] w-[364px]`}>
          <PanelHeader
            title="Conversations"
            aside={<span className="rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[9px] font-semibold text-[#047857]">All answered</span>}
          />
          {props.conversations.slice(0, step).map((c) => (
            <div key={c.name} className="flex animate-[fd-in_0.35s_ease-out] items-center gap-2.5 border-b border-[#f3f4f6] px-4 py-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f1f3f6]">
                <Glyph icon={CHANNEL_ICON[c.channel]} px={14} color="#4b5563" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="m-0 flex items-baseline justify-between text-[11px] font-semibold text-[#111827]">
                  {c.name}
                  <span className="text-[9px] font-normal text-[#9ca3af]">
                    {CHANNEL_LABEL[c.channel]} · {c.time}
                  </span>
                </p>
                <p className="m-0 mt-0.5 truncate text-[10px] text-[#6b7280]">{c.preview}</p>
                <p className="m-0 mt-1 flex items-center gap-1 text-[9px] font-semibold text-[#047857]">
                  <Glyph icon="lu:check" px={10} color="#047857" />
                  {c.result}
                </p>
              </div>
            </div>
          ))}
        </div>
        <Phone {...PHONE} title={props.conversations[0]?.name ?? businessName} subtitle={`Text · ${deskLabel}`}>
          <div className="flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden px-2.5 pb-3">
            {props.lines.slice(0, step).map((line) => (
              <Bubble key={line.at + line.say} line={line} deskLabel={deskLabel} />
            ))}
          </div>
        </Phone>
      </div>
    );
  } else if (props.scene === "booking") {
    const n = props.lines.length;
    const booked = step > n;
    const notified = step > n + 1;
    const first = Math.min(...props.jobs.map((j) => j.start), props.booked.start);
    const hours = Array.from({ length: 6 }, (_, i) => Math.floor(first) + i);
    const ROW = 38;
    const top = (start: number) => (start - hours[0]) * ROW + 2;
    body = (
      <div className="flex h-full items-start justify-between">
        <Phone {...PHONE} title={businessName} subtitle={`${deskLabel} · on call`}>
          <Transcript lines={props.lines.slice(0, step)} label={props.callTime} deskLabel={deskLabel} />
        </Phone>
        <div className={`${panel} relative h-[288px] w-[364px]`}>
          <PanelHeader
            title={props.day}
            aside={<span className="rounded-full border border-[#e5e7eb] px-2.5 py-0.5 text-[9.5px] text-[#4b5563]">Day</span>}
          />
          <div className="relative grid" style={{ gridTemplateColumns: "48px 1fr" }}>
            <div>
              {hours.map((h) => (
                <p key={h} className="m-0 pr-2 pt-0.5 text-right text-[8.5px] text-[#9ca3af]" style={{ height: ROW }}>
                  {hourLabel(h)}
                </p>
              ))}
            </div>
            <div className="relative border-l border-[#eef0f4]">
              {hours.map((h) => (
                <div key={h} className="border-b border-[#f3f4f6]" style={{ height: ROW }} />
              ))}
              {props.jobs.map((job) => (
                <div
                  key={job.title + job.start}
                  className="absolute inset-x-2 rounded-md bg-[#e2e8f0] px-2 py-1"
                  style={{ top: top(job.start), height: job.hours * ROW - 4 }}
                >
                  <p className="m-0 text-[9.5px] font-semibold leading-tight text-[#334155]">{job.title}</p>
                  {job.detail && <p className="m-0 text-[8.5px] leading-tight text-[#64748b]">{job.detail}</p>}
                </div>
              ))}
              {booked && (
                <div
                  className="absolute inset-x-2 animate-[fd-pop_0.5s_ease-out] rounded-md bg-[#5b6cf0] px-2 py-1 shadow-[0_0_0_2px_rgba(91,108,240,0.35),0_6px_14px_rgba(91,108,240,0.35)]"
                  style={{ top: top(props.booked.start), height: props.booked.hours * ROW - 4 }}
                >
                  <p className="m-0 text-[9.5px] font-semibold leading-tight text-white">{props.booked.title}</p>
                  {props.booked.detail && <p className="m-0 text-[8.5px] leading-tight text-white/85">{props.booked.detail}</p>}
                </div>
              )}
            </div>
          </div>
          {notified && (
            <div className="absolute inset-x-3 bottom-3 flex animate-[fd-in_0.4s_ease-out] items-start gap-2.5 rounded-[12px] border border-[#e5e7eb] bg-white/95 px-3 py-2.5 shadow-[0_10px_24px_rgba(15,23,42,0.18)]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#111827]">
                <Glyph icon="lu:calendar-check" px={14} color="#ffffff" />
              </span>
              <div className="min-w-0">
                <p className="m-0 flex justify-between text-[10px] font-semibold text-[#111827]">
                  {deskLabel}
                  <span className="ml-3 font-normal text-[#9ca3af]">now</span>
                </p>
                <p className="m-0 mt-0.5 text-[10px] leading-[1.4] text-[#374151]">{props.notification}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  } else if (props.scene === "handoff") {
    const ringing = step > props.lines.length;
    body = (
      <div className="flex h-full items-start justify-center gap-8">
        <Phone {...PHONE} title={businessName} subtitle={`${deskLabel} · on call`}>
          <Transcript lines={props.lines.slice(0, step)} label={props.callTime} deskLabel={deskLabel} />
        </Phone>
        <span className={`self-center transition-opacity duration-500 ${ringing ? "opacity-100" : "opacity-30"}`}>
          <Glyph icon="lu:arrow-right" px={24} color="#cbd5e1" />
        </span>
        <Phone {...PHONE} title="Your phone" subtitle={ringing ? "Incoming call" : "Locked"}>
          {ringing ? (
            <div className="flex flex-1 animate-[fd-in_0.4s_ease-out] flex-col items-center px-3 pt-5">
              <p className="m-0 text-[14px] font-bold text-[#111827]">{deskLabel}</p>
              <p className="m-0 mt-1 text-[9.5px] text-[#6b7280]">is putting a caller through</p>
              <div className="mt-3 w-full rounded-[10px] bg-[#f6f7f9] px-2.5 py-2">
                <p className="m-0 text-[7.5px] font-bold uppercase tracking-[0.08em] text-[#4b5563]">Why they're calling</p>
                <p className="m-0 mt-1 text-[9.5px] leading-[1.4] text-[#111827]">{props.note}</p>
              </div>
              <div className="mt-auto mb-5 flex w-full justify-around">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ef4444] text-[8px] font-bold text-white">Decline</span>
                <span className="flex h-10 w-10 animate-[fd-ring_1.2s_ease-in-out_infinite] items-center justify-center rounded-full bg-[#10b981] text-[8px] font-bold text-white">
                  Answer
                </span>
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
  } else if (props.scene === "summary") {
    const opened = step > props.notifications.length;
    body = (
      <div className="flex h-full items-start justify-between">
        <Phone {...PHONE} title="Your phone" subtitle="Notifications">
          <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden bg-[#f6f7f9] px-2 pt-2">
            {props.notifications
              .slice(0, step)
              .reverse()
              .map((n) => (
                <div key={n.title + n.time} className="animate-[fd-in_0.35s_ease-out] rounded-[10px] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
                  <p className="m-0 flex justify-between text-[9px] font-semibold text-[#111827]">
                    {n.title}
                    <span className="font-normal text-[#9ca3af]">{n.time}</span>
                  </p>
                  <p className="m-0 mt-0.5 text-[9px] leading-[1.4] text-[#4b5563]">{n.body}</p>
                </div>
              ))}
          </div>
        </Phone>
        <div className={`${panel} h-[288px] w-[364px]`}>
          <PanelHeader
            title="Call summary"
            aside={<span className="rounded-full bg-[#eef0fb] px-2 py-0.5 text-[9px] font-semibold text-[#4f5bd5]">{deskLabel}</span>}
          />
          {opened ? (
            <dl className="m-0 animate-[fd-in_0.4s_ease-out] px-4 py-1">
              {props.details.map((d) => (
                <div key={d.label} className="flex gap-3 border-b border-[#f3f4f6] py-2 last:border-0">
                  <dt className="w-[86px] shrink-0 text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#9ca3af]">{d.label}</dt>
                  <dd className="m-0 text-[11px] leading-[1.4] text-[#111827]">{d.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="m-0 px-4 py-6 text-[11px] text-[#9ca3af]">Waiting for the next call…</p>
          )}
        </div>
      </div>
    );
  } else {
    const n = props.lines.length;
    const greeted = step >= 1;
    const transferred = step >= n;
    const ring = (on: boolean) => (on ? "ring-2 ring-[#5b6cf0]/60" : "ring-0");
    body = (
      <div className="flex h-full items-start justify-between">
        <div className={`${panel} h-[288px] w-[364px]`}>
          <PanelHeader
            title="Agent settings"
            aside={<span className="rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[9px] font-semibold text-[#047857]">Live</span>}
          />
          <div className="space-y-3 px-4 py-3">
            <div>
              <p className="m-0 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#6b7280]">Greeting</p>
              <p className={`m-0 mt-1 rounded-[8px] border border-[#e5e7eb] px-2.5 py-1.5 text-[10px] leading-[1.45] text-[#111827] transition-shadow ${ring(greeted && !transferred)}`}>
                {props.greeting}
              </p>
            </div>
            <div>
              <p className="m-0 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#6b7280]">Questions it asks</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {props.questions.map((q) => (
                  <span key={q} className="rounded-full bg-[#f1f3f6] px-2 py-0.5 text-[9.5px] text-[#374151]">
                    {q}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="m-0 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#6b7280]">Transfers to you when</p>
              <div className={`-mx-2 mt-1 rounded-[8px] px-2 transition-shadow ${ring(transferred)}`}>
                {props.transfers.map((t) => (
                  <p key={t} className="m-0 flex items-center justify-between py-1 text-[10px] text-[#111827]">
                    {t}
                    <span className="relative h-[13px] w-[24px] rounded-full bg-[#10b981]">
                      <span className="absolute right-[2px] top-[2px] h-[9px] w-[9px] rounded-full bg-white" />
                    </span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
        <Phone {...PHONE} title={businessName} subtitle={`${deskLabel} · on call`}>
          <Transcript lines={props.lines.slice(0, step)} label={props.callTime} deskLabel={deskLabel} />
        </Phone>
      </div>
    );
  }

  return (
    <DecorativeWrapper className={`pointer-events-none w-full select-none ${className}`}>
      <style>{FD_KEYFRAMES}</style>
      <div ref={ref} data-fd-moment className="mx-auto w-full max-w-[600px]" style={{ height: H * scale }}>
        <div
          className="relative overflow-hidden rounded-[16px] text-left"
          style={{ width: W, height: H, fontFamily: FONT, background: STAGE_BACKGROUND, transform: `scale(${scale})`, transformOrigin: "top left" }}
        >
          <div className={`h-full p-4 transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`}>{body}</div>
          <span className="absolute bottom-2 right-3 rounded-full border border-white/25 px-2 py-0.5 text-[8.5px] text-white/70">Illustration</span>
        </div>
      </div>
    </DecorativeWrapper>
  );
}

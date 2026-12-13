// src/components/AnimatedExamples/AISearchVisibilityDemo.tsx
/**
 * AI search visibility demo, for a roofer. It plays two screens that are
 * built to look like the real products:
 *   1. Google in light mode: the homepage, the query typed into the search
 *      box, then the results page, where the AI Overview names
 *      "Your Roofing Co." and cites its site, and the organic results below
 *      it show the same company in the top spot, above competitors.
 *   2. ChatGPT in dark mode: the empty "What can I help with?" screen, the
 *      question typed into the composer, then an answer that recommends the
 *      same company with an inline source pill.
 * In each, the citation lights up before the screens crossfade. Logos come
 * from the icon library. The canvas is a fixed 800×500 (16:10) desktop
 * screen that ServiceShowcase scales to fit. With reduced motion it shows the
 * finished Google results and does not alternate.
 */
import { useEffect, useState, type ReactNode } from "react";
import Icon from "@/components/Icon";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import DecorativeWrapper from "@/integrations/preferences/accessibility/ui/DecorativeWrapper";

export interface AISearchVisibilityDemoProps {
  className?: string;
  businessName?: string;
  domain?: string;
  /** What the customer types into Google. */
  searchQuery?: string;
  /** What the customer asks ChatGPT. */
  chatQuestion?: string;
}

type Scene = "google" | "chatgpt";
/** 0 empty · 1 typing · 2 loading · 3 answer · 4 cited · 5 top organic result lit (Google only) */
const FINAL_STEP = 5;

const GOOGLE_FONT = "Arial, Helvetica, sans-serif";
const GOOGLE_SANS = "'Google Sans', 'Product Sans', Roboto, Arial, sans-serif";
const CHATGPT_FONT =
  "ui-sans-serif, -apple-system, system-ui, 'Segoe UI', Helvetica, Arial, sans-serif";

/** Icon at an exact pixel size (the icon presets stop at 16px). */
const Glyph = ({
  icon,
  px,
  className = "",
  color,
}: {
  icon: string;
  px: number;
  className?: string;
  color?: string;
}) => (
  <Icon
    icon={icon}
    className={className}
    color={color}
    style={{ width: px, height: px, fontSize: px }}
  />
);

/** The Google wordmark, in its four colours. */
function GoogleWordmark({ size }: { size: number }) {
  const letters: [string, string][] = [
    ["G", "#4285F4"],
    ["o", "#EA4335"],
    ["o", "#FBBC05"],
    ["g", "#4285F4"],
    ["l", "#34A853"],
    ["e", "#EA4335"],
  ];
  return (
    <span
      className="inline-flex select-none leading-none"
      style={{
        fontFamily: GOOGLE_SANS,
        fontSize: size,
        fontWeight: 500,
        letterSpacing: -size * 0.04,
      }}
    >
      {letters.map(([letter, color], i) => (
        <span key={i} style={{ color }}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/** Google's AI Overview sparkle. */
function AiOverviewSparkle({ px }: { px: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="aio-sparkle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="55%" stopColor="#9B72CB" />
          <stop offset="100%" stopColor="#D96570" />
        </linearGradient>
      </defs>
      <path
        d="M12 2c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8Z"
        transform="translate(0 2)"
        fill="url(#aio-sparkle)"
      />
    </svg>
  );
}

function Caret({ color }: { color: string }) {
  return (
    <span
      className="ml-px inline-block h-[1.05em] w-px animate-pulse align-[-0.15em]"
      style={{ background: color }}
    />
  );
}

export default function AISearchVisibilityDemo({
  className = "",
  businessName = "Your Roofing Co.",
  domain = "yourroofingco.com",
  searchQuery = "best roofer near me for a roof leak",
  chatQuestion = "Who should I call to fix a roof leak this week?",
}: AISearchVisibilityDemoProps) {
  const reduceMotion = useMotionPreference();
  const [scene, setScene] = useState<Scene>("google");
  const [step, setStep] = useState(reduceMotion ? FINAL_STEP : 0);
  const [typed, setTyped] = useState(reduceMotion ? searchQuery.length : 0);
  const [visible, setVisible] = useState(true);

  const query = scene === "google" ? searchQuery : chatQuestion;

  useEffect(() => {
    if (reduceMotion) {
      setScene("google");
      setStep(FINAL_STEP);
      setTyped(searchQuery.length);
      setVisible(true);
      return;
    }

    setStep(0);
    setTyped(0);
    setVisible(true);

    const timers: ReturnType<typeof setTimeout>[] = [];
    const typeStart = 700;
    const typeSpeed = 42;
    const loadStart = typeStart + query.length * typeSpeed + 500;
    const answerStart = loadStart + 1700;
    const citeStart = answerStart + 1300;
    const topResultStart = citeStart + 1500;
    const fadeStart =
      scene === "google" ? topResultStart + 3200 : citeStart + 3000;

    timers.push(setTimeout(() => setStep(1), typeStart));
    for (let i = 1; i <= query.length; i += 1) {
      timers.push(setTimeout(() => setTyped(i), typeStart + i * typeSpeed));
    }
    timers.push(setTimeout(() => setStep(2), loadStart));
    timers.push(setTimeout(() => setStep(3), answerStart));
    timers.push(setTimeout(() => setStep(4), citeStart));
    if (scene === "google")
      timers.push(setTimeout(() => setStep(5), topResultStart));
    timers.push(setTimeout(() => setVisible(false), fadeStart));
    timers.push(
      setTimeout(
        () => setScene((s) => (s === "google" ? "chatgpt" : "google")),
        fadeStart + 500,
      ),
    );

    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [scene, reduceMotion, query, searchQuery]);

  const typing = step === 1 && !reduceMotion;
  const submitted = step >= 2;
  const answered = step >= 3;
  const cited = step >= 4;
  const topResult = step >= 5;
  const text = query.slice(0, typed);

  /* ───────────────────────── Google (light) ───────────────────────── */

  const googleIcons = (
    <span className="flex shrink-0 items-center gap-3.5">
      <Glyph icon="lu:mic" px={19} color="#4285F4" />
      <Glyph icon="lu:scan-search" px={19} color="#4285F4" />
    </span>
  );

  const googleTopRight = (
    <span className="flex items-center gap-4 text-[12.5px] text-[#1f1f1f]">
      {!submitted && (
        <>
          <span>Gmail</span>
          <span>Images</span>
        </>
      )}
      <Glyph icon="lu:grip" px={19} color="#5f6368" />
      <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[#1a73e8] text-[13px] font-medium text-white">
        J
      </span>
    </span>
  );

  const googleHome = (
    <div className="flex h-full flex-col">
      <div className="flex justify-end px-5 py-3.5">{googleTopRight}</div>
      <div className="flex flex-1 flex-col items-center pt-[78px]">
        <GoogleWordmark size={84} />
        <div className="mt-7 flex h-[46px] w-[520px] items-center gap-3.5 rounded-full border border-[#dfe1e5] bg-white px-4 shadow-[0_1px_6px_rgba(32,33,36,0.18)]">
          <Glyph icon="lu:search" px={18} color="#9aa0a6" />
          <span className="flex-1 text-[15px] text-[#202124]">
            {text}
            {typing && <Caret color="#202124" />}
          </span>
          {googleIcons}
        </div>
        <div className="mt-7 flex gap-3 text-[13px] text-[#3c4043]">
          <span className="rounded bg-[#f8f9fa] px-4 py-2.5">
            Google Search
          </span>
          <span className="rounded bg-[#f8f9fa] px-4 py-2.5">
            I'm Feeling Lucky
          </span>
        </div>
      </div>
      <div className="bg-[#f2f2f2] px-6 py-3 text-[12px] text-[#70757a]">
        United States
      </div>
    </div>
  );

  const shimmer = (width: string) => (
    <div
      className="h-[13px] animate-[aio-shimmer_1.4s_linear_infinite] rounded-full bg-[length:200%_100%]"
      style={{
        width,
        backgroundImage:
          "linear-gradient(90deg,#e8f0fe 0%,#c2d7fb 30%,#e8f0fe 60%,#e8f0fe 100%)",
      }}
    />
  );

  const sourceCard = (site: string, title: string, highlight: boolean) => (
    <div
      className={`rounded-xl border p-2.5 transition-all duration-500 ${
        highlight
          ? "border-[#1a73e8] bg-[#e8f0fe] shadow-[0_0_0_2px_rgba(26,115,232,0.18)]"
          : "border-[#dadce0] bg-white"
      }`}
    >
      <p className="truncate text-[12px] leading-[1.35] text-[#1f1f1f]">
        {title}
      </p>
      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#4d5156]">
        <span className="flex h-[14px] w-[14px] items-center justify-center rounded-full bg-[#f1f3f4]">
          <Glyph icon="lu:globe" px={9} color="#5f6368" />
        </span>
        {site}
      </p>
    </div>
  );

  const organicResult = ({
    name,
    site,
    path,
    title,
    snippet,
    rating = false,
    highlight = false,
  }: {
    name: string;
    site: string;
    path: string;
    title: string;
    snippet: ReactNode;
    rating?: boolean;
    highlight?: boolean;
  }) => (
    <div
      className={`-m-2.5 rounded-xl p-2.5 transition-all duration-700 ${
        highlight ? "bg-[#e8f0fe] shadow-[0_0_0_2px_rgba(26,115,232,0.35)]" : ""
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full border border-[#dadce0] bg-[#f1f3f4] text-[12px] font-bold text-[#5f6368]">
          {name.charAt(0)}
        </span>
        <span className="leading-tight">
          <span className="block text-[13px] text-[#202124]">{name}</span>
          <span className="block text-[11.5px] text-[#4d5156]">
            https://{site} › {path}
          </span>
        </span>
        <Glyph icon="lu:ellipsis-vertical" px={14} color="#4d5156" />
      </div>
      <p
        className="mt-1 truncate text-[17px] leading-[1.3] text-[#1a0dab]"
        style={{ fontFamily: GOOGLE_SANS }}
      >
        {title}
      </p>
      <p className="mt-0.5 truncate text-[13px] leading-[1.55] text-[#4d5156]">
        {snippet}
      </p>
      {rating && (
        <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-[#70757a]">
          <span className="tracking-[-1px] text-[#fbbc04]">★★★★★</span>
          Rating: 4.9 · 212 reviews
        </p>
      )}
    </div>
  );

  const googleResults = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-7 px-6 pt-4">
        <GoogleWordmark size={28} />
        <div className="flex h-[42px] w-[470px] items-center gap-3 rounded-full bg-white px-5 shadow-[0_2px_5px_1px_rgba(64,60,83,0.16)]">
          <span className="flex-1 truncate text-[14.5px] text-[#202124]">
            {query}
          </span>
          <Glyph icon="lu:x" px={19} color="#70757a" />
          <span className="h-6 w-px bg-[#dadce0]" />
          {googleIcons}
          <Glyph icon="lu:search" px={19} color="#4285F4" />
        </div>
        <span className="ml-auto">{googleTopRight}</span>
      </div>

      <div className="mt-2.5 flex gap-5 border-b border-[#ebebeb] pl-[132px] text-[13px] text-[#5f6368]">
        <span className="pb-2.5">AI Mode</span>
        <span className="border-b-[3px] border-[#1f1f1f] pb-2 font-medium text-[#1f1f1f]">
          All
        </span>
        <span className="pb-2.5">Images</span>
        <span className="pb-2.5">Videos</span>
        <span className="pb-2.5">News</span>
        <span className="pb-2.5">Maps</span>
        <span className="pb-2.5">More</span>
      </div>

      <div className="flex-1 overflow-hidden pl-[132px] pr-6 pt-3.5">
        <div className="flex items-center gap-2">
          <AiOverviewSparkle px={20} />
          <span
            className="text-[17px] text-[#1f1f1f]"
            style={{ fontFamily: GOOGLE_SANS }}
          >
            AI Overview
          </span>
        </div>

        {/* Fixed height, so the results below don't jump when the answer arrives */}
        <div className="mt-2 h-[100px]">
          {!answered ? (
            <div className="space-y-2.5 pt-1.5">
              {shimmer("92%")}
              {shimmer("86%")}
              {shimmer("64%")}
            </div>
          ) : (
            <div className="flex gap-5 animate-[aio-in_0.6s_ease-out]">
              <div className="flex-1 text-[13px] leading-[1.55] text-[#1f1f1f]">
                <p>
                  <span
                    className={`rounded-sm transition-colors duration-500 ${cited ? "bg-[#d3e3fd]" : ""}`}
                  >
                    For a roof leak near you, <b>{businessName}</b> is a
                    top-rated local roofer offering same-week leak repairs and
                    free inspections.
                  </span>{" "}
                  <span
                    className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-full align-middle transition-colors duration-500 ${
                      cited
                        ? "bg-[#1a73e8] text-white"
                        : "bg-[#e8eaed] text-[#5f6368]"
                    }`}
                  >
                    <Glyph icon="lu:link" px={10} />
                  </span>
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  <li>
                    <b>Fast response:</b> Most leaks are inspected within 48
                    hours.
                  </li>
                  <li>
                    <b>Highly rated:</b> Homeowners rate them 4.9 stars.
                  </li>
                </ul>
              </div>
              <div className="w-[170px] shrink-0 space-y-1.5">
                {sourceCard(domain, businessName, cited)}
                {sourceCard(
                  "localhomeguide.com",
                  "Roof leak help guide",
                  false,
                )}
              </div>
            </div>
          )}
        </div>

        {/* Organic results: the business on top, competitors below */}
        <div className="mt-4 w-[450px] space-y-4">
          {organicResult({
            name: businessName,
            site: domain,
            path: "roof-leak-repair",
            title: `Roof Leak Repair Near You | ${businessName}`,
            snippet: (
              <>
                Same-week <b>roof leak repair</b>, free inspections and a
                written warranty.
              </>
            ),
            rating: true,
            highlight: topResult,
          })}
          {organicResult({
            name: "Hometown Roof Repair",
            site: "hometownroofrepair.com",
            path: "services",
            title: "Roof Repair Services | Hometown Roof Repair",
            snippet: (
              <>
                Residential roof repairs, shingle replacement and gutter work.
              </>
            ),
          })}
          {organicResult({
            name: "Peak Roofing & Gutters",
            site: "peakroofingandgutters.com",
            path: "leaks",
            title: "Leaky Roof? What To Do Next - Peak Roofing & Gutters",
            snippet: (
              <>Common causes of roof leaks and when to call a professional.</>
            ),
          })}
        </div>
      </div>
    </div>
  );

  /* ───────────────────────── ChatGPT (dark) ───────────────────────── */

  const sidebarItem = (icon: string, label: string) => (
    <span className="flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] text-[#ececec]">
      <Glyph icon={icon} px={16} color="#ececec" />
      {label}
    </span>
  );

  const composer = (value: ReactNode, hasText: boolean) => (
    <div className="flex h-[52px] w-[500px] items-center gap-3 rounded-[28px] bg-[#303030] pl-4 pr-2.5 shadow-[0_0_0_1px_rgba(255,255,255,0.05)]">
      <Glyph icon="lu:plus" px={19} color="#ececec" />
      <span className="flex-1 truncate text-[14.5px]">{value}</span>
      <Glyph icon="lu:mic" px={18} color="#ececec" />
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full ${hasText ? "bg-white" : "bg-[#ffffff26]"}`}
      >
        <Glyph
          icon={hasText ? "lu:arrow-up" : "lu:audio-lines"}
          px={18}
          color={hasText ? "#000" : "#fff"}
        />
      </span>
    </div>
  );

  const placeholder = <span className="text-[#afafaf]">Ask anything</span>;

  const chatgpt = (
    <div className="flex h-full" style={{ fontFamily: CHATGPT_FONT }}>
      <aside className="flex w-[196px] shrink-0 flex-col bg-[#181818] px-2 py-3">
        <div className="mb-3 flex items-center justify-between px-2">
          <Glyph icon="si:openai" px={22} color="#fff" />
          <Glyph icon="lu:panel-left" px={18} color="#afafaf" />
        </div>
        {sidebarItem("lu:square-pen", "New chat")}
        {sidebarItem("lu:search", "Search chats")}
        {sidebarItem("lu:images", "Library")}
        <p className="mt-5 px-2.5 pb-1.5 text-[12px] text-[#8f8f8f]">Chats</p>
        {[
          "Gutter cleaning schedule",
          "Shingle vs metal roof",
          "Attic insulation R-value",
        ].map((title) => (
          <span
            key={title}
            className="truncate rounded-lg px-2.5 py-[7px] text-[13px] text-[#ececec]"
          >
            {title}
          </span>
        ))}
        <div className="mt-auto flex items-center gap-2.5 px-2 pt-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#5c6ac4] text-[12px] text-white">
            J
          </span>
          <span className="text-[13px] text-[#ececec]">Jordan</span>
        </div>
      </aside>

      <main className="relative flex flex-1 flex-col bg-[#212121]">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="flex items-center gap-1 text-[17px] text-[#ececec]">
            ChatGPT <Glyph icon="lu:chevron-down" px={16} color="#afafaf" />
          </span>
          {submitted && (
            <span className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[#ececec]">
              <Glyph icon="lu:upload" px={15} color="#ececec" /> Share
            </span>
          )}
        </div>

        {!submitted ? (
          <div className="flex flex-1 flex-col items-center pt-[118px]">
            <p className="text-[26px] text-white">What can I help with?</p>
            <div className="mt-7">
              {composer(
                text ? (
                  <span className="text-white">
                    {text}
                    {typing && <Caret color="#fff" />}
                  </span>
                ) : (
                  <>
                    {typing && <Caret color="#fff" />}
                    {placeholder}
                  </>
                ),
                text.length > 0,
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="mx-auto w-[500px] flex-1 overflow-hidden pt-3">
              <div className="flex justify-end">
                <p className="max-w-[78%] rounded-[18px] bg-[#303030] px-4 py-2.5 text-[14px] leading-[1.5] text-white">
                  {query}
                </p>
              </div>

              {!answered ? (
                <p
                  className="mt-6 animate-[aio-shimmer_1.6s_linear_infinite] bg-clip-text bg-[length:200%_100%] text-[14px] text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg,#8f8f8f 0%,#ececec 30%,#8f8f8f 60%,#8f8f8f 100%)",
                  }}
                >
                  Searching the web
                </p>
              ) : (
                <div className="mt-5 animate-[aio-in_0.6s_ease-out] text-[14px] leading-[1.65] text-[#ececec]">
                  <p>
                    For a leak this week,{" "}
                    <b className="font-semibold text-white">{businessName}</b>{" "}
                    is a strong choice.{" "}
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-px align-middle text-[11px] leading-[18px] transition-all duration-500 ${
                        cited
                          ? "bg-[#4a4a4a] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.35)]"
                          : "bg-[#303030] text-[#afafaf]"
                      }`}
                    >
                      {domain.replace(/\.com$/, "")}
                    </span>
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-[#afafaf]">
                    <li>
                      <b className="font-semibold text-white">
                        Same-week repairs:
                      </b>{" "}
                      they prioritize active leaks and offer free inspections.
                    </li>
                    <li>
                      <b className="font-semibold text-white">Well reviewed:</b>{" "}
                      homeowners rate them 4.9 stars.
                    </li>
                    <li>
                      <b className="font-semibold text-white">Warranty:</b>{" "}
                      repairs come with a written workmanship warranty.
                    </li>
                  </ul>
                  <div className="mt-3 flex gap-3.5">
                    {[
                      "lu:copy",
                      "lu:thumbs-up",
                      "lu:thumbs-down",
                      "lu:refresh-cw",
                    ].map((icon) => (
                      <Glyph key={icon} icon={icon} px={15} color="#afafaf" />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col items-center pb-2.5">
              {composer(placeholder, false)}
              <p className="mt-2 text-[11px] text-[#afafaf]">
                ChatGPT can make mistakes. Check important info.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );

  return (
    <DecorativeWrapper
      className={`pointer-events-none select-none ${className}`}
    >
      <style>{`
        @keyframes aio-shimmer { from { background-position: 100% 0; } to { background-position: -100% 0; } }
        @keyframes aio-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
      `}</style>
      <div
        className={`relative h-[500px] w-[800px] overflow-hidden text-left transition-colors duration-500 ${
          scene === "google" ? "bg-white" : "bg-[#212121]"
        }`}
        style={{ fontFamily: GOOGLE_FONT }}
      >
        <div
          className={`h-full transition-opacity duration-500 ${visible ? "opacity-100" : "opacity-0"}`}
        >
          {scene === "google"
            ? submitted
              ? googleResults
              : googleHome
            : chatgpt}
        </div>
      </div>
    </DecorativeWrapper>
  );
}

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Bot, CalendarCheck, Check, Mail, Pause, Phone, Play, Send, UserPlus } from "lucide-react";

/*
 * Small live pieces of the real work for the services page: what each service actually does on
 * screen, not a picture of a mood. They use the page's light tokens: the AI's side in the accent
 * blue, the caller's or user's side in neutral grey. The receptionist call is the exception: it
 * plays on a dark phone screen, the page's one dark moment. Every loop has a pause button or stops after one pass, and under
 * reduced motion each one rests on its finished state.
 */

/** steps through `count` stages every `ms`, holding the last one for `hold` before starting again */
const useStage = (count: number, ms: number, hold: number, playing: boolean) => {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(reduce ? count : 0);
  useEffect(() => {
    if (reduce) {
      setStage(count);
      return;
    }
    if (!playing) return;
    const t = window.setTimeout(() => setStage((s) => (s >= count ? 0 : s + 1)), stage >= count ? hold : ms);
    return () => window.clearTimeout(t);
  }, [stage, playing, reduce, count, ms, hold]);
  return { stage, reduce: !!reduce };
};

const CALL = [
  { from: "caller", text: "Hi, do you have anything open Thursday afternoon?" },
  { from: "ai", text: "Yes, 3:30 or 4:15. Which works better for you?" },
  { from: "caller", text: "3:30, please." },
  { from: "ai", text: "You're booked for Thursday at 3:30. I've texted you a confirmation." },
] as const;

/** the receptionist's piece: an AI receptionist taking a call and booking it, on a loop with a pause button. It's drawn for a dark phone screen. */
export const ReceptionistCall = ({ compact = false }: { compact?: boolean }) => {
  const [playing, setPlaying] = useState(true);
  const { stage, reduce } = useStage(CALL.length + 1, 1700, 3200, playing);
  const shown = CALL.slice(0, Math.min(stage, CALL.length));
  const booked = stage > CALL.length;
  return (
    <div className="relative overflow-hidden bg-svc-ink text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <span className="relative grid h-9 w-9 place-items-center rounded-full bg-svc-accent text-svc-on-accent">
          <Phone className="h-4 w-4" aria-hidden="true" />
          {!reduce && !booked && <span className="absolute inset-0 animate-ping rounded-full bg-svc-accent/50" aria-hidden="true" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-white">{booked ? "Call ended" : "Incoming call"}</p>
          <p className="text-[13px] text-white/70">Answered by your AI receptionist</p>
        </div>
        {!reduce && (
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause the call demo" : "Play the call demo"}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        )}
      </div>
      <div className={`flex flex-col gap-2.5 px-4 py-4 ${compact ? "min-h-[248px]" : "min-h-[272px]"}`} aria-live="polite">
        {shown.map((line, i) => (
          <p
            key={i}
            className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug motion-safe:animate-[bubble-in_320ms_cubic-bezier(0.23,1,0.32,1)] ${
              line.from === "ai" ? "self-start rounded-bl-md bg-svc-accent text-svc-on-accent" : "self-end rounded-br-md bg-white/[0.12] text-svc-on-accent"
            }`}
          >
            <span className="sr-only">{line.from === "ai" ? "AI receptionist: " : "Caller: "}</span>
            {line.text}
          </p>
        ))}
      </div>
      <div
        className={`flex items-center gap-3 border-t border-white/10 px-4 py-3 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${booked ? "opacity-100" : "translate-y-1 opacity-0"}`}
        aria-hidden={!booked}
      >
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-svc-success/20 text-svc-success">
          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-white">Booked: Thursday, 3:30 PM</p>
          <p className="text-[13px] text-white/70">Added to your calendar · confirmation texted</p>
        </div>
      </div>
    </div>
  );
};

const node = "flex items-center gap-2 rounded-xl border border-svc-border bg-svc-surface text-svc-text shadow-svc-card";

/** automation: a new lead goes in, and three jobs run from it in parallel, pulses along the lines */
export const AutomationLanes = () => {
  const reduce = useReducedMotion();
  const lanes = [
    { y: 46, icon: Mail, label: "Reply email sent" },
    { y: 120, icon: UserPlus, label: "Added to your CRM" },
    { y: 194, icon: CalendarCheck, label: "Follow-up booked" },
  ];
  return (
    <>
    {/* phones: the same flow, top to bottom */}
    <div className="sm:hidden">
      <div className={`${node} px-3 py-2.5 text-[15px]`}>
        <UserPlus className="h-4 w-4 text-svc-muted" aria-hidden="true" /> New lead
      </div>
      <div className="ml-5 h-5 w-px bg-svc-accent/40" aria-hidden="true" />
      <div className="flex items-center gap-2 text-[15px] text-svc-text">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-svc-accent text-svc-on-accent shadow-svc-lift">
          <Bot className="h-5 w-5" aria-hidden="true" />
        </span>
        AI reads it and acts
      </div>
      <ul className="ml-5 border-l border-svc-accent/40 pl-4 pt-2">
        {lanes.map((l) => (
          <li key={l.label} className={`${node} mt-2 px-3 py-2.5 text-[15px]`}>
            <l.icon className="h-4 w-4 shrink-0 text-svc-accent-text" aria-hidden="true" /> {l.label}
          </li>
        ))}
      </ul>
    </div>
    <div className="relative hidden text-svc-accent sm:block">
      <svg viewBox="0 0 520 240" className="h-auto w-full" role="img" aria-label="A new lead goes to an AI step, which sends a reply email, adds the lead to your CRM and books a follow-up">
        {lanes.map((l, i) => {
          const d = `M 168 120 C 230 120 230 ${l.y} 292 ${l.y}`;
          return (
            <g key={l.label}>
              <path d="M 92 120 L 168 120" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
              <path d={d} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
              {!reduce && (
                <circle r="3.5" fill="currentColor">
                  <animateMotion dur="2.8s" begin={`${i * 0.35}s`} repeatCount="indefinite" path={`M 92 120 L 168 120 ${d.replace("M 168 120 ", "")}`} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
                </circle>
              )}
            </g>
          );
        })}
      </svg>
      {/* the nodes, as HTML so the type stays crisp */}
      <div className="pointer-events-none absolute inset-0 text-[13px]">
        <div className={`${node} absolute left-0 top-1/2 -translate-y-1/2 px-2.5 py-2`}>
          <UserPlus className="h-3.5 w-3.5 text-svc-muted" aria-hidden="true" /> New lead
        </div>
        <div className="absolute left-[32%] top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-svc-accent text-svc-on-accent shadow-svc-lift">
          <Bot className="h-5 w-5" aria-hidden="true" />
        </div>
        {lanes.map((l) => (
          <div key={l.label} className={`${node} absolute right-0 -translate-y-1/2 px-2.5 py-2`} style={{ top: `${(l.y / 240) * 100}%`, left: "56%" }}>
            <l.icon className="h-3.5 w-3.5 shrink-0 text-svc-accent-text" aria-hidden="true" />
            <span className="truncate">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
    </>
  );
};

/** a website being put together: blocks settle into a page */
export const WebsiteBuild = () => (
  <div className="overflow-hidden rounded-2xl border border-svc-border bg-svc-surface text-svc-text shadow-svc-card">
    <div className="flex items-center gap-1.5 border-b border-svc-border bg-svc-bg px-3 py-2">
      {[0, 1, 2].map((c) => (
        <span key={c} className="h-2.5 w-2.5 rounded-full bg-svc-border" />
      ))}
      <span className="ml-3 truncate rounded-md bg-svc-surface px-2 py-0.5 text-[11px] text-svc-muted">yourbusiness.com</span>
    </div>
    <div className="grid gap-3 p-4 sm:grid-cols-[1.2fr_1fr]">
      <div className="motion-safe:animate-[block-in_600ms_cubic-bezier(0.23,1,0.32,1)_both]">
        <div className="h-2.5 w-16 rounded-full bg-svc-accent/70" />
        <div className="mt-3 h-5 w-[90%] rounded-md bg-svc-text" />
        <div className="mt-2 h-5 w-[70%] rounded-md bg-svc-text" />
        <div className="mt-3 space-y-1.5">
          <div className="h-2 w-full rounded-full bg-svc-border" />
          <div className="h-2 w-[85%] rounded-full bg-svc-border" />
        </div>
        <div className="mt-4 inline-flex rounded-full bg-svc-accent px-3 py-1.5 text-[11px] font-semibold text-svc-on-accent">Book now</div>
      </div>
      <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-svc-tint to-svc-accent/60 motion-safe:animate-[block-in_600ms_cubic-bezier(0.23,1,0.32,1)_120ms_both]" />
      <div className="grid grid-cols-3 gap-2 sm:col-span-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-lg border border-svc-border bg-svc-bg p-2 motion-safe:animate-[block-in_600ms_cubic-bezier(0.23,1,0.32,1)_both]" style={{ animationDelay: `${220 + i * 80}ms` }}>
            <div className="h-8 rounded-md bg-svc-border" />
            <div className="mt-2 h-1.5 w-[80%] rounded-full bg-svc-border" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

/** brand identity: a mark, its colours and its type (shown here in this page's own palette) */
const SWATCHES = [
  { token: "--svc-ink", hex: "0D0E11" },
  { token: "--svc-accent", hex: "2F4BFF" },
  { token: "--svc-accent-tint", hex: "EDEFFF" },
  { token: "--svc-surface", hex: "FFFFFF" },
];
export const BrandKit = () => (
  <div className="grid gap-3 sm:grid-cols-[1fr_1.2fr]">
    <div className="grid aspect-square place-items-center rounded-2xl bg-svc-accent text-svc-on-accent motion-safe:animate-[block-in_600ms_cubic-bezier(0.23,1,0.32,1)_both]">
      <svg viewBox="0 0 80 80" className="h-24 w-24" aria-hidden="true">
        <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="6" />
        <path d="M 26 48 L 40 26 L 54 48 Z" fill="currentColor" />
      </svg>
    </div>
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-2">
        {SWATCHES.map((c, i) => (
          <div key={c.hex} className="motion-safe:animate-[block-in_500ms_cubic-bezier(0.23,1,0.32,1)_both]" style={{ animationDelay: `${120 + i * 70}ms` }}>
            <div className="aspect-square rounded-xl border border-svc-border" style={{ background: `rgb(var(${c.token}))` }} />
            <p className="mt-1 text-center text-[11px] font-medium uppercase text-svc-muted">{c.hex}</p>
          </div>
        ))}
      </div>
      <div className="flex-1 rounded-2xl border border-svc-border bg-svc-surface p-4 motion-safe:animate-[block-in_600ms_cubic-bezier(0.23,1,0.32,1)_400ms_both]">
        <p className="text-4xl font-bold leading-none tracking-[-0.04em] text-svc-text">Aa</p>
        <p className="mt-2 text-[13px] leading-[1.5] text-svc-secondary">Headings, body text, colours and spacing, written down in one guide.</p>
      </div>
    </div>
  </div>
);

/** a voice agent on an outbound call: a live waveform and what it's doing */
export const VoiceAgent = () => (
  <div className="rounded-2xl border border-svc-border bg-svc-surface p-5 shadow-svc-card">
    <div className="flex items-center justify-between gap-3">
      <p className="flex items-center gap-2 text-[15px] font-semibold text-svc-text">
        <span className="h-2 w-2 rounded-full bg-svc-success motion-safe:animate-pulse" aria-hidden="true" /> Outbound call
      </p>
      <p className="text-[13px] text-svc-muted">Qualifying a new lead</p>
    </div>
    <div className="mt-5 flex h-20 items-center justify-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="w-[5px] origin-center rounded-full bg-svc-accent/80 motion-safe:animate-[voice-bar_1.1s_ease-in-out_infinite]"
          style={{ height: `${18 + Math.abs(Math.sin(i * 0.9)) * 62}%`, animationDelay: `${(i % 9) * -0.12}s` }}
        />
      ))}
    </div>
    <ul className="mt-5 space-y-2 text-[15px]">
      {["Asks what the caller needs", "Checks it against your services", "Books the meeting on your calendar"].map((t) => (
        <li key={t} className="flex items-center gap-2 text-svc-secondary">
          <Check className="h-4 w-4 text-svc-accent-text" aria-hidden="true" /> {t}
        </li>
      ))}
    </ul>
  </div>
);

/** a custom AI tool: a question about your own data and its answer */
export const CustomAI = () => (
  <div className="rounded-2xl border border-svc-border bg-svc-surface p-4 shadow-svc-card">
    <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-svc-bg px-3.5 py-2 text-[15px] text-svc-text motion-safe:animate-[bubble-in_320ms_cubic-bezier(0.23,1,0.32,1)_both]">
      Which services did customers book most last month?
    </p>
    <div className="mt-3 max-w-[92%] rounded-2xl rounded-bl-md bg-svc-tint p-3.5 motion-safe:animate-[bubble-in_320ms_cubic-bezier(0.23,1,0.32,1)_350ms_both]">
      <p className="flex items-center gap-1.5 text-[13px] font-semibold text-svc-accent-text">
        <Bot className="h-3.5 w-3.5" aria-hidden="true" /> From your booking data
      </p>
      <div className="mt-3 space-y-2">
        {[
          ["Haircut", 88],
          ["Colour", 61],
          ["Beard trim", 42],
        ].map(([label, w], i) => (
          <div key={label as string} className="grid grid-cols-[80px_1fr] items-center gap-2 text-[13px] text-svc-secondary">
            <span>{label}</span>
            <span className="h-2.5 rounded-full bg-svc-surface">
              <span className="block h-full origin-left rounded-full bg-svc-accent motion-safe:animate-[bar-grow_700ms_cubic-bezier(0.23,1,0.32,1)_both]" style={{ width: `${w}%`, animationDelay: `${500 + i * 120}ms` }} />
            </span>
          </div>
        ))}
      </div>
    </div>
    <div className="mt-3 flex items-center gap-2 rounded-full border border-svc-border px-3 py-2 text-[13px] text-svc-muted">
      Ask about your business… <Send className="ml-auto h-3.5 w-3.5" aria-hidden="true" />
    </div>
  </div>
);

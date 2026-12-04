import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Pause, PhoneIncoming, Play } from "lucide-react";
import { EASE_OUT, Magnetic, RiseLine } from "./motion";

/*
 * The first screen. Its headline is written against the visitor's own clock: late at night it says
 * you're closed, in the middle of the day that you're with a customer, and either way the phone
 * still gets answered. The time ticks. Beside it, a call card steps through what the receptionist
 * does on a call (marked as a demo), with a pause button.
 *
 * Kept neat and readable: a plain heading line (no tracked capitals), the scene darkened behind the
 * text so nothing busy sits under the words, every line at readable contrast, and a short entrance.
 * The demo card isn't a live region (it would talk over a screen reader every few seconds).
 */

/** what you're doing at this hour, when the phone rings */
function situation(d: Date) {
  const h = d.getHours();
  const day = d.getDay();
  if (day === 0 || day === 6) return h < 10 || h >= 17 ? "It's the weekend, and you're off." : "It's the weekend, and you're slammed.";
  if (h < 8) return "You're still asleep.";
  if (h < 12) return "You're with a customer.";
  if (h < 13) return "You're on your lunch.";
  if (h < 18) return "You're halfway through a job.";
  return "You're closed for the day.";
}

const CALL = [
  { label: "Incoming call", text: "“Hi, do you have anything open Thursday?”" },
  { label: "AI receptionist", text: "“I have 3:30 or 4:15. Which works?”" },
  { label: "Booked", text: "Thursday, 3:30 PM · added to your calendar" },
  { label: "Texted", text: "Confirmation sent to the caller" },
  { label: "Answered", text: "“Are you open Sunday?” · “Yes, 10 to 4.”" },
];

const LiveCall = () => {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = !reduce && !paused;
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % CALL.length), 3000);
    return () => window.clearInterval(t);
  }, [running]);
  const step = CALL[i];
  return (
    <div role="group" aria-label="Demo of an AI receptionist handling a call" className="flex w-full max-w-[380px] items-center gap-3 rounded-2xl border border-white/10 bg-[#0b0c0f]/85 p-3 backdrop-blur-md">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#ffb35c] text-[#1a0f04]">
        <PhoneIncoming className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={i}
            initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(8px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-8px)" }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
          >
            <p className="text-xs font-medium text-[#ffb35c]">{step.label}</p>
            <p className="truncate text-sm text-white/90">{step.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      {/* the line is live: a small voice meter */}
      <span className="flex h-6 items-center gap-[3px]" aria-hidden="true">
        {[0.5, 0.9, 0.6, 1, 0.7].map((s, k) => (
          <span
            key={k}
            className={`w-[3px] origin-center rounded-full bg-white/60 ${running ? "animate-[voice-bar_1s_ease-in-out_infinite]" : ""}`}
            style={{ height: `${s * 100}%`, animationDelay: `${k * 0.12}s` }}
          />
        ))}
      </span>
      {!reduce && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play the call demo" : "Pause the call demo"}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb35c]"
        >
          {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
};

export const Hero = ({ jump }: { jump: (id: string) => (e: MouseEvent) => void }) => {
  const reduce = useReducedMotion();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(t);
  }, []);
  const time = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const fade = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, transform: "translateY(10px)" }, animate: { opacity: 1, transform: "translateY(0px)" }, transition: { duration: 0.7, ease: EASE_OUT, delay } };

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
      {/* the desk behind, set back so the type leads */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(10,10,11,0.92)_0%,rgba(10,10,11,0.78)_38%,rgba(10,10,11,0.2)_70%,transparent_100%),linear-gradient(0deg,#0a0a0b_0%,rgba(10,10,11,0.75)_30%,transparent_60%)]" aria-hidden="true" />
      {/* on a phone the text covers the frame, so the scene sits further back */}
      <div className="pointer-events-none absolute inset-0 bg-[#0a0a0b]/55 lg:hidden" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-10 pt-28 sm:px-10 sm:pb-14">
        <motion.h1 {...fade(0)} className="text-[15px] font-medium text-white/85 sm:text-base">
          <span className="text-[#ffb35c]">AI receptionists and websites</span> for small businesses · London, Ontario
        </motion.h1>

        <p className="mt-5 max-w-[16ch] text-[2.5rem] font-medium leading-[1] tracking-[-0.04em] text-white sm:max-w-none sm:text-[4rem] lg:text-[5.2rem]">
          <RiseLine delay={0.04}>
            It's <time dateTime={now.toISOString()} className="font-editorial font-normal italic tracking-[-0.02em] text-[#ffb35c]">{time}</time>.
          </RiseLine>
          <RiseLine delay={0.1} className="text-white/75">
            {situation(now)}
          </RiseLine>
          <RiseLine delay={0.16}>
            Your phone still gets <span className="font-editorial font-normal italic tracking-[-0.02em]">answered.</span>
          </RiseLine>
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <motion.p {...fade(0.3)} className="max-w-[46ch] text-base leading-relaxed text-white/85 sm:text-lg">
              I build AI receptionists that book, answer and follow up for you, and the websites they live on. Planned, built and handed over by one person.
            </motion.p>
            <motion.div {...fade(0.36)} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Magnetic>
                <a
                  href="#contact"
                  onClick={jump("contact")}
                  className="group inline-flex min-h-[56px] items-center gap-3 rounded-full bg-[#ffb35c] pl-6 pr-2 text-[15px] font-semibold text-[#1a0f04] transition-colors duration-150 hover:bg-[#ffc67f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb35c]"
                >
                  Start a project
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#1a0f04] text-[#ffb35c] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:rotate-[-45deg]">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </a>
              </Magnetic>
              <a
                href="#work"
                onClick={jump("work")}
                className="inline-flex min-h-[44px] items-center gap-2 text-[15px] text-white/90 underline-offset-[6px] transition-colors hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffb35c]"
              >
                See the work <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </motion.div>
          </div>
          <motion.div {...fade(0.42)} className="flex flex-col items-start gap-2 lg:items-end">
            <span className="text-xs text-white/70">Demo: what a call looks like</span>
            <LiveCall />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

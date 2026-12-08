import { useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useState } from "react";

/*
 * How a project runs, as a line that draws itself down the page as you read: each step lights up
 * as the line reaches it. Under reduced motion the line is simply drawn and every step is lit.
 */

const STEPS = [
  { title: "Send a short brief", text: "What your business does and what's slowing you down. A few lines is enough; the form below sends it straight to me.", when: "Day 1" },
  { title: "Get a plan and a quote", text: "I reply with what I'd build, how long it takes and what it costs, so you know before any work starts.", when: "Within a few days" },
  { title: "Build, with you in the loop", text: "You see it working early and often, on your own calls and your own customers, not in a slide deck.", when: "Weeks, not months" },
  { title: "It goes live, then it's yours", text: "I set it up, test it with you, and hand over the logins and a short guide.", when: "Launch" },
] as const;

export const Process = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [reached, setReached] = useState(reduce ? STEPS.length : 0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (reduce) return;
    setReached(Math.min(STEPS.length, Math.floor(v * STEPS.length + 0.35)));
  });

  return (
    <ol ref={ref} className="relative ml-2 sm:ml-4">
      <span className="absolute left-0 top-2 h-[calc(100%-1rem)] w-px bg-svc-border" aria-hidden="true" />
      <motion.span className="absolute left-0 top-2 h-[calc(100%-1rem)] w-px origin-top bg-svc-accent" style={{ scaleY: reduce ? 1 : line }} aria-hidden="true" />
      {STEPS.map((s, i) => {
        const lit = i < reached;
        return (
          <li key={s.title} className="relative grid gap-3 pb-12 pl-10 last:pb-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:gap-10 sm:pl-16">
            <span
              className={`absolute left-[-6px] top-2 h-[13px] w-[13px] rounded-full border transition-[background-color,border-color,transform] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${lit ? "scale-100 border-svc-accent bg-svc-accent" : "scale-75 border-svc-muted/50 bg-svc-bg"}`}
              aria-hidden="true"
            />
            <div>
              <p className={`text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors duration-500 ${lit ? "text-svc-accent-text" : "text-svc-muted"}`}>
                {String(i + 1).padStart(2, "0")} · {s.when}
              </p>
              <p className={`mt-2 text-[1.6rem] font-bold leading-[1.1] tracking-[-0.02em] transition-colors duration-500 sm:text-[2rem] ${lit ? "text-svc-text" : "text-svc-muted"}`}>{s.title}</p>
            </div>
            <p className={`max-w-[50ch] text-[17px] leading-[1.6] transition-colors duration-500 sm:pt-7 ${lit ? "text-svc-secondary" : "text-svc-muted"}`}>{s.text}</p>
          </li>
        );
      })}
    </ol>
  );
};

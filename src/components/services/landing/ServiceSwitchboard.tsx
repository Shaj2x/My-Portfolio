import { useEffect, useState, type MouseEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowDown, Bot, Globe, Megaphone, Sparkles } from "lucide-react";
import { focusRing } from "./ui";

/*
 * What I do, as a switchboard beside the monitor: each service is a line on the board, and a signal
 * runs down the rail on the left, lighting one line at a time ("Live") the way an incoming call lights
 * a phone line, which echoes the rings behind the monitor. Hovering or focusing a line lights it
 * instead. Under reduced motion the board is still and the first line stays lit.
 */

const LINES = [
  { icon: Bot, name: "AI Systems", text: "Receptionists, voice agents and automations that run your front desk." },
  { icon: Globe, name: "Web Design", text: "Fast, clean sites that turn visitors into bookings." },
  { icon: Megaphone, name: "SMMA", text: "Social media marketing that brings customers through the door." },
  { icon: Sparkles, name: "Brand & Custom", text: "Logos, identities and AI tools built around your business." },
];

export const ServiceSwitchboard = () => {
  const reduce = useReducedMotion();
  const [live, setLive] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (reduce || held) return;
    const t = window.setInterval(() => setLive((i) => (i + 1) % LINES.length), 2600);
    return () => window.clearInterval(t);
  }, [reduce, held]);

  const toServices = (e: MouseEvent) => {
    const el = document.getElementById("build");
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", "#build");
  };

  return (
    <div className="relative rounded-[24px] border border-svc-border bg-svc-surface/85 p-5 shadow-svc-lift backdrop-blur-md sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-accent-text">What I do</p>
        <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-svc-muted">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            {!reduce && <span className="absolute inset-0 rounded-full bg-svc-success motion-safe:animate-ping" />}
            <span className="relative h-2 w-2 rounded-full bg-svc-success" />
          </span>
          Taking projects
        </p>
      </div>

      <ol className="relative mt-5" onMouseLeave={() => setHeld(false)}>
        {/* the rail the signal runs down */}
        <span className="absolute bottom-5 left-[19px] top-5 w-px bg-svc-border" aria-hidden="true" />
        <span
          className="absolute left-[19px] top-5 w-px origin-top bg-svc-accent transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ height: "calc(100% - 2.5rem)", transform: `scaleY(${live / (LINES.length - 1)})` }}
          aria-hidden="true"
        />
        {LINES.map((l, i) => {
          const on = i === live;
          return (
            <li
              key={l.name}
              tabIndex={0}
              onMouseEnter={() => {
                setHeld(true);
                setLive(i);
              }}
              onFocus={() => {
                setHeld(true);
                setLive(i);
              }}
              onBlur={() => setHeld(false)}
              className={`relative flex gap-4 rounded-2xl py-3 pl-0 pr-3 outline-none transition-colors duration-300 ${focusRing} ${on ? "bg-svc-tint/70" : ""}`}
            >
              {/* the line's light on the rail */}
              <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center" aria-hidden="true">
                {on && !reduce && <span className="absolute inset-0 rounded-full bg-svc-accent/30 motion-safe:animate-ping" />}
                <span
                  className={`relative grid h-10 w-10 place-items-center rounded-full border transition-colors duration-300 ${
                    on ? "border-svc-accent bg-svc-accent text-svc-on-accent" : "border-svc-border bg-svc-surface text-svc-muted"
                  }`}
                >
                  <l.icon className="h-[18px] w-[18px]" />
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className={`font-unbounded text-[1.15rem] font-bold leading-tight tracking-[-0.02em] transition-colors duration-300 sm:text-[1.3rem] ${on ? "text-svc-text" : "text-svc-secondary"}`}>
                    {l.name}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.1em] transition-opacity duration-300 ${on ? "bg-svc-accent text-svc-on-accent opacity-100" : "opacity-0"}`}
                    aria-hidden="true"
                  >
                    Live
                  </span>
                </div>
                <p className="mt-1 text-[15px] leading-[1.5] text-svc-secondary">{l.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <a
        href="#build"
        onClick={toServices}
        className={`mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full px-1 text-[15px] font-semibold text-svc-accent-text underline-offset-4 hover:underline ${focusRing}`}
      >
        See everything I do <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
};

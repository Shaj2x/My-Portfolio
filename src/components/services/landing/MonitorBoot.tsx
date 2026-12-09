import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/*
 * What the monitor shows while the 3D room loads: the room sketching itself in thin lines (the back
 * wall, the window, the bed, the desk with its monitor, the lamp coming on), a scan line sweeping down
 * as if the screen were powering up, and a caption that works through getting the room ready. It
 * says plainly that something is about to appear here. Under reduced motion it's the finished sketch
 * and one line of text. If the room can't load at all (no WebGL), it says so and points at the way in.
 */

const STEPS = ["Booting up my room", "Hanging the posters", "Making the bed", "Switching on the lamp", "Almost there"];

/** the sketch, as lines drawn one after another: [path, delay in seconds] */
const LINES: [string, number][] = [
  // back wall and the room's edges running out toward you
  ["M100 42 H220 V130 H100 Z", 0.0],
  ["M100 42 L34 6", 0.21],
  ["M220 42 L286 6", 0.21],
  ["M100 130 L26 194", 0.35],
  ["M220 130 L294 194", 0.35],
  // the window, with its cross
  ["M142 56 H182 V92 H142 Z M162 56 V92 M142 74 H182", 0.63],
  // posters on the left wall
  ["M58 58 L84 68 V100 L58 92 Z", 0.84],
  ["M64 108 L84 114 V134 L64 128 Z", 0.98],
  // the bed: headboard, mattress, blanket fold
  ["M88 132 V118 H132 V132", 1.19],
  ["M88 132 L62 168 H128 L132 132 Z", 1.33],
  ["M70 156 H130", 1.47],
  // the desk, its legs, and the monitor on it
  ["M190 140 H262 L276 156 H198 Z", 1.61],
  ["M200 156 V186 M272 156 V186", 1.75],
  ["M214 116 H246 V136 H214 Z M230 136 V140", 1.89],
  // the lamp
  ["M266 140 V92 M256 92 H276 L270 80 H262 Z", 2.1],
];

export const MonitorBoot = ({ failed = false }: { failed?: boolean }) => {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduce || failed) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 950);
    return () => window.clearInterval(t);
  }, [reduce, failed]);

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-hidden bg-svc-ink px-6 text-white" aria-hidden={!failed}>
      {/* the screen's own glow and a scan line, like a monitor warming up */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(var(--svc-accent)/0.22),transparent_65%)]" />
      {!reduce && !failed && <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-svc-accent/15 to-transparent motion-safe:animate-[svc-scan_2.4s_linear_infinite]" />}

      <svg viewBox="0 0 320 200" className="relative w-[58%] max-w-[420px] text-svc-accent-text" fill="none" aria-hidden="true">
        {/* the lamp's light, fading up once it's drawn */}
        <circle cx="266" cy="96" r="26" fill="currentColor" className={reduce ? "opacity-20" : "opacity-0 motion-safe:animate-[svc-glow_5.2s_ease-out_infinite]"} style={{ filter: "blur(10px)" }} />
        {LINES.map(([d, delay]) => (
          <path
            key={d}
            d={d}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={reduce || failed ? "" : "motion-safe:animate-[svc-draw_5.2s_cubic-bezier(0.65,0,0.35,1)_infinite]"}
            style={reduce || failed ? undefined : { strokeDasharray: 1, strokeDashoffset: 1, animationDelay: `${delay}s` }}
          />
        ))}
      </svg>

      <div className="relative flex flex-col items-center gap-2.5">
        {failed ? (
          <p className="text-[14px] font-medium text-white/85 sm:text-[15px]">The 3D preview can't run here. Click to step inside.</p>
        ) : (
          <>
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/85 sm:text-[14px]">
              {reduce ? "Loading my room" : STEPS[step]}
              <span className="inline-block w-[1.2em] text-left">{reduce ? "…" : <span className="motion-safe:animate-[svc-dots_1.2s_steps(4)_infinite] inline-block overflow-hidden align-bottom">…</span>}</span>
            </p>
            <span className="relative h-[3px] w-28 overflow-hidden rounded-full bg-white/15">
              <span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-svc-accent motion-safe:animate-[svc-load_1.4s_cubic-bezier(0.65,0,0.35,1)_infinite]" />
            </span>
          </>
        )}
      </div>
    </div>
  );
};

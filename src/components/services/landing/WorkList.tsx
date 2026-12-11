import { useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { EASE_OUT, useMedia } from "./motion";

/*
 * Selected work as a list of big rows. On a desktop, hovering a row brings up its screen recording,
 * which follows the cursor on a spring and tilts a little with its speed. On a phone each row
 * carries its picture inline. Every line here is from the project's own write-up.
 */

export const WORK = [
  {
    title: "Digital Dash",
    kind: "Live product",
    year: "2025",
    text: "A study dashboard students style their own way: focus timers, tasks, grades, a calendar and study rooms with friends.",
    media: "digitaldash",
    href: "https://www.digitaldashdaily.com",
  },
  {
    title: "DevAssist",
    kind: "AI agents",
    year: "2026",
    text: "Takes a plain-English change request and has five AI agents plan, write and test it in a locked sandbox before a person approves it.",
    media: "devassist",
    href: "/work/devassist",
  },
  {
    title: "Schematica",
    kind: "Circuit simulator",
    year: "2026",
    text: "Turns a photo of a circuit schematic, hand-drawn or from a textbook, into a working simulation: a Rust solver running in the browser with live plots, and an AI that explains the answer step by step.",
    media: "schematica-circuits",
    href: "https://shaj2x.github.io/schematica-circuits/",
  },
  {
    title: "Marq Living",
    kind: "Web app + building automation",
    year: "2026",
    text: "A resident app for The Marq, my building in London, Ontario: a live shuttle map with delay alerts, laundry that shows which machines are free, and room booking that switches the lights and HVAC on for you.",
    media: "Marq-Living-Platform",
    href: "/work/marq-living",
  },
] as const;

const Media = ({ name, title, still }: { name: string; title: string; still: boolean }) =>
  still ? (
    <img src={`/projects/demos/${name}.jpg`} alt={`${title}, a screen from the app`} loading="lazy" className="h-full w-full object-cover object-top" />
  ) : (
    <video className="h-full w-full object-cover object-top" autoPlay muted loop playsInline preload="metadata" poster={`/projects/demos/${name}.jpg`} aria-hidden="true">
      <source src={`/projects/demos/${name}.webm`} type="video/webm" />
      <source src={`/projects/demos/${name}.mp4`} type="video/mp4" />
    </video>
  );

export const WorkList = () => {
  const reduce = useReducedMotion() ?? false;
  const desktop = useMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
  const [active, setActive] = useState<number | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.5 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.5 });
  const rotate = useSpring(0, { stiffness: 200, damping: 20 });
  const lastX = useRef(0);
  const onMove = (e: MouseEvent) => {
    mx.set(e.clientX);
    my.set(e.clientY);
    rotate.set(Math.max(-8, Math.min(8, (e.clientX - lastX.current) * 0.4)));
    lastX.current = e.clientX;
  };

  return (
    <div onMouseMove={desktop ? onMove : undefined} onMouseLeave={() => setActive(null)}>
      <ul className="border-t border-svc-border">
        {WORK.map((w, i) => {
          const external = w.href.startsWith("http");
          const body = (
            <>
              {!desktop && (
                <div className="mb-5 aspect-[16/10] overflow-hidden rounded-2xl border border-svc-border bg-svc-surface">
                  <Media name={w.media} title={w.title} still={reduce} />
                </div>
              )}
              <div className="grid items-baseline gap-x-8 gap-y-3 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)_auto]">
                <h3 className="flex items-baseline gap-4 font-unbounded text-[2rem] font-bold leading-none tracking-[-0.03em] text-svc-text transition-[color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:text-svc-accent-text sm:text-[3rem] lg:group-hover:translate-x-3">
                  <span className="text-[13px] font-semibold tracking-normal text-svc-accent-text">{String(i + 1).padStart(2, "0")}</span>
                  {w.title}
                </h3>
                <p className="max-w-[48ch] text-[17px] leading-[1.6] text-svc-secondary">{w.text}</p>
                <div className="flex items-center gap-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-muted lg:flex-col lg:items-end">
                  <span>{w.kind}</span>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-svc-accent-text">
                    {external ? "Live site" : "Case study"} <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </>
          );
          const cls =
            "group block border-b border-svc-border group-last/row:border-b-0 py-8 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-svc-accent sm:py-10";
          return (
            <li key={w.title} className="group/row" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
              {external ? (
                <a href={w.href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {body}
                </a>
              ) : (
                <Link to={w.href} className={cls}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      {/* the floating preview that follows the cursor */}
      {desktop && (
        <motion.div className="pointer-events-none fixed left-0 top-0 z-40 h-[240px] w-[380px]" style={{ x, y, rotate, translateX: "-50%", translateY: "-60%" }} aria-hidden="true">
          <AnimatePresence>
            {active !== null && (
              <motion.div
                key="preview"
                className="relative h-full w-full overflow-hidden rounded-2xl border border-svc-border bg-svc-surface shadow-svc-lift"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
              >
                {WORK.map((w, i) => (
                  <div key={w.title} className={`absolute inset-0 transition-opacity duration-200 ${i === active ? "opacity-100" : "opacity-0"}`}>
                    <Media name={w.media} title={w.title} still={reduce} />
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ENTER_ROOM, RoomMonitor } from "./RoomMonitor";
import { ServiceSwitchboard } from "./ServiceSwitchboard";
import { Silk } from "./Silk";
import { EASE_OUT } from "./motion";
import { btnPrimary, tag } from "./ui";

/*
 * The first screen: light blue silk, ink and one electric blue. The name is set in Unbounded, like
 * the page's other titles; everything else is Archivo. Behind the monitor, thin signal rings spread out
 * from the screen, as if it's ringing: the page sells a phone that always gets answered. The monitor
 * runs the real 3D room: drag to look around, click to step in, and a button under it says the same.
 * The page's one nav sits over it. Under it, the band runs the services. It enters once; under reduced motion
 * everything stands still.
 */


/** a soft patch of light behind something, so the rings fade out behind it (on the silk it reads as a glow) */
const Halo = ({ className = "-inset-x-10 -inset-y-6", blur = "blur-xl" }: { className?: string; blur?: string }) => (
  <span className={`pointer-events-none absolute -z-10 rounded-[48px] bg-svc-halo/90 ${blur} ${className}`} aria-hidden="true" />
);

/**
 * thin rings rippling out from behind the monitor, as if it's ringing: each one starts small, grows
 * slowly until it has passed the edges of the screen, fading as it goes, and a new one follows, so it
 * never stops. Under reduced motion the rings stand still.
 */
const RING_COUNT = 6;
const RING_PERIOD = 34; // seconds for one ring to travel out (a new one starts every ~5.7s)
const SignalRings = () => {
  const reduce = useReducedMotion();
  return (
    <svg data-svc-fade className="pointer-events-none absolute left-1/2 text-svc-accent top-[56%] lg:left-[calc(50%-230px)] h-[3000px] w-[3000px] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 3000 3000" fill="none" aria-hidden="true">
      {reduce
        ? [260, 420, 580, 740, 900].map((r, i) => <circle key={r} cx={1500} cy={1500} r={r} stroke="currentColor" strokeOpacity={0.26 - i * 0.04} strokeWidth={1.5} />)
        : Array.from({ length: RING_COUNT }, (_, i) => (
            <motion.circle
              key={i}
              cx={1500}
              cy={1500}
              r={100}
              stroke="currentColor"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              style={{ transformOrigin: "1500px 1500px" }}
              initial={{ scale: 1, opacity: 0 }}
              animate={{ scale: 15, opacity: [0, 0.42, 0.3, 0] }}
              transition={{
                duration: RING_PERIOD,
                ease: "linear",
                repeat: Infinity,
                delay: (i * RING_PERIOD) / RING_COUNT,
                opacity: { duration: RING_PERIOD, times: [0, 0.06, 0.55, 1], repeat: Infinity, ease: "linear", delay: (i * RING_PERIOD) / RING_COUNT },
              }}
            />
          ))}
    </svg>
  );
};

export const Hero = () => {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, transform: "translateY(24px)" }, animate: { opacity: 1, transform: "translateY(0px)" }, transition: { duration: 0.7, ease: EASE_OUT, delay } };

  return (
    <section data-svc-hero className="relative overflow-hidden bg-svc-bg text-svc-text">
      <Silk />
      <SignalRings />

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 pt-28 sm:px-8 sm:pt-32">
        <div className="text-center">
          <motion.div data-svc-fade className="relative isolate z-10 mx-auto flex w-fit flex-wrap justify-center gap-2" {...rise(0)}>
            <Halo className="-inset-x-8 -inset-y-1" blur="blur-md" />
            {["AI receptionists", "Websites", "For small businesses"].map((t) => (
              <span key={t} className={`${tag} whitespace-nowrap px-4 py-1.5 sm:text-[14px]`}>
                {t}
              </span>
            ))}
          </motion.div>
          <h1 data-svc-fade className="font-unbounded relative isolate mx-auto mt-6 w-fit text-[13vw] font-bold leading-[0.98] tracking-[-0.04em] sm:text-[6.5rem] lg:text-[8rem]">
            <Halo className="-inset-x-12 -inset-y-6" />
            <motion.span className="block" {...rise(0.06)}>
              Shajith&rsquo;s
            </motion.span>
            <motion.span className="block text-svc-accent-text" {...rise(0.12)}>
              Studio
            </motion.span>
            <span className="sr-only">: AI receptionists and websites for small businesses, by Shajith Sasikumar in Toronto, Ontario.</span>
          </h1>
        </div>

        {/* the room on the monitor (left), and what I do as a switchboard (right) */}
        <div className="mb-12 mt-10 grid items-center gap-10 sm:mt-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
          <div>
            {/* the room, live on the monitor: drag to look, click to go in */}
            <motion.div data-svc-zoom-layer className="relative isolate mx-auto max-w-[860px] lg:max-w-none" {...rise(0.2)}>
              <Halo className="-inset-8" />
              <RoomMonitor />
            </motion.div>
            <motion.div data-svc-fade className="relative isolate mx-auto mt-6 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-5 gap-y-3 lg:mx-0 lg:justify-start" {...rise(0.28)}>
          <Halo className="-inset-x-10 -inset-y-5" />
          <Link
            to="/"
            onClick={(e) => {
              // a plain click zooms into the monitor first; new-tab clicks behave as links do
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              window.dispatchEvent(new Event(ENTER_ROOM));
            }}
            className={`group ${btnPrimary} min-h-[52px] pr-2`}
          >
            Step into my room
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
          <span className="text-base text-svc-secondary lg:max-w-[34ch]">A 3D model of my room that you can walk around. Click anything to explore.</span>
            </motion.div>
          </div>
          <motion.div data-svc-fade className="relative isolate" {...rise(0.34)}>
            <ServiceSwitchboard />
          </motion.div>
        </div>
      </div>

    </section>
  );
};

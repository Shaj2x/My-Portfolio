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
    <svg data-svc-fade className="pointer-events-none absolute left-1/2 top-1/2 text-svc-accent h-[3000px] w-[3000px] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 3000 3000" fill="none" aria-hidden="true">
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
    <section data-svc-hero className="relative flex min-h-[calc(100svh-3rem)] flex-col overflow-hidden bg-svc-bg text-svc-text">
      <Silk />
      <SignalRings />

      {/* the hero fills the window less a strip at the bottom, where the band peeks in to say there's more below; its content is sized to fit a laptop screen */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 2xl:max-w-[1440px] flex-col justify-center px-5 pb-8 pt-28 sm:px-8 sm:pt-32 lg:pb-[3vh] lg:pt-[calc(4.5rem+1.5vh)]">
        <div className="text-center">
          <motion.div data-svc-fade className="relative isolate z-10 mx-auto flex w-fit flex-wrap justify-center gap-2" {...rise(0)}>
            <Halo className="-inset-x-8 -inset-y-1" blur="blur-md" />
            {["AI receptionists", "Websites", "For small businesses"].map((t) => (
              <span key={t} className={`${tag} whitespace-nowrap px-4 py-1.5 sm:text-[14px]`}>
                {t}
              </span>
            ))}
          </motion.div>
          {/* two lines on phones; one line on wide screens, sized by the window's height so it always fits */}
          <h1 data-svc-fade className="font-unbounded relative isolate mx-auto mt-6 w-fit text-[13vw] font-bold leading-[0.98] tracking-[-0.04em] sm:text-[6.5rem] lg:mt-[2.2vh] lg:whitespace-nowrap lg:text-[clamp(4rem,10.5vh,7.25rem)]">
            <Halo className="-inset-x-12 -inset-y-6" />
            <motion.span className="block lg:inline-block" {...rise(0.06)}>
              Shajith&rsquo;s
            </motion.span>{" "}
            <motion.span className="block text-svc-accent-text lg:inline-block" {...rise(0.12)}>
              Studio
            </motion.span>
            <span className="sr-only">: AI receptionists and websites for small businesses, by Shajith Sasikumar in Toronto, Ontario.</span>
          </h1>
        </div>

        {/* the room on the monitor (left), and what I do with the way in (right) */}
        <div className="mt-10 grid items-center gap-10 sm:mt-12 lg:mt-[4vh] lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-12">
          {/* the room, live on the monitor: drag to look, click to go in. On wide screens its width is
              capped by the window's height, so monitor and stand always fit above the fold */}
          <motion.div data-svc-zoom-layer className="relative isolate mx-auto w-full max-w-[860px] lg:max-w-[calc(121svh-22rem)]" {...rise(0.2)}>
            <Halo className="-inset-8" />
            <RoomMonitor />
          </motion.div>
          <div className="flex flex-col gap-6">
            <motion.div data-svc-fade className="relative isolate order-2 lg:order-1" {...rise(0.28)}>
              <ServiceSwitchboard />
            </motion.div>
            <motion.div data-svc-fade className="relative isolate order-1 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-5 gap-y-3 lg:order-2 lg:mx-0 lg:justify-start" {...rise(0.34)}>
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
              <span className="text-base text-svc-secondary lg:hidden">A 3D model of my room that you can walk around. Click anything to explore.</span>
              <span className="hidden text-[15px] leading-snug text-svc-secondary lg:block lg:max-w-[22ch]">A 3D model of my room. Click anything to explore.</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { RoomMonitor } from "./RoomMonitor";
import { Silk } from "./Silk";
import { EASE_OUT } from "./motion";

/*
 * The first screen: white silk, ink and one electric cobalt, in one typeface (Archivo, its
 * extra-condensed black cut for the headline). Behind the monitor, thin signal rings spread out
 * from the screen, as if it's ringing: the page sells a phone that always gets answered. The monitor
 * runs the real 3D room: drag to look around, click to step in, and a button under it says the same.
 * Under it, the page's black and gold band runs the services. It enters once; under reduced motion
 * everything stands still.
 */

const COBALT = "#2f4bff";
const INK = "#111114";
/** Archivo at its narrowest, set both ways so every browser picks the condensed cut */
const CONDENSED = { fontStretch: "62%", fontVariationSettings: '"wdth" 62' } as const;

/** a soft patch of light behind something, so the rings fade out behind it (on the silk it reads as a glow) */
const Halo = ({ className = "-inset-x-10 -inset-y-6", blur = "blur-xl" }: { className?: string; blur?: string }) => (
  <span className={`pointer-events-none absolute -z-10 rounded-[48px] bg-[#faf9f7]/90 ${blur} ${className}`} aria-hidden="true" />
);

/**
 * thin rings rippling out from behind the monitor, as if it's ringing: each one starts small, grows
 * slowly until it has passed the edges of the screen, fading as it goes, and a new one follows, so it
 * never stops. Under reduced motion the rings stand still.
 */
const RING_COUNT = 6;
const RING_PERIOD = 18; // seconds for one ring to travel out
const SignalRings = () => {
  const reduce = useReducedMotion();
  return (
    <svg className="pointer-events-none absolute left-1/2 top-[56%] h-[3000px] w-[3000px] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 3000 3000" fill="none" aria-hidden="true">
      {reduce
        ? [260, 420, 580, 740, 900].map((r, i) => <circle key={r} cx={1500} cy={1500} r={r} stroke={COBALT} strokeOpacity={0.26 - i * 0.04} strokeWidth={1.5} />)
        : Array.from({ length: RING_COUNT }, (_, i) => (
            <motion.circle
              key={i}
              cx={1500}
              cy={1500}
              r={100}
              stroke={COBALT}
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

export const Hero = ({ jump }: { jump: (id: string) => (e: MouseEvent) => void }) => {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, transform: "translateY(24px)" }, animate: { opacity: 1, transform: "translateY(0px)" }, transition: { duration: 0.7, ease: EASE_OUT, delay } };
  const tag = "inline-block whitespace-nowrap rounded-full border px-4 py-2 font-archivo text-[13px] font-medium sm:text-[15px]";

  return (
    <section className="relative overflow-hidden bg-[#f3f1ee] font-archivo" style={{ color: INK }}>
      <Silk />
      <SignalRings />

      {/* the hero's own top bar */}
      <div className="relative z-20 mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-5 pt-5 sm:px-10 sm:pt-7">
        <Link to="/" className="relative isolate text-[28px] font-black uppercase leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f4bff]" style={CONDENSED}>
          <Halo className="-inset-x-5 -inset-y-3" />
          Shajith<span style={{ color: COBALT }}>.</span>
        </Link>
        <nav aria-label="On this page" className="relative isolate flex items-center gap-1 sm:gap-6">
          <Halo className="-inset-x-6 -inset-y-3" />
          {[
            ["#work", "Work"],
            ["#build", "Services"],
          ].map(([href, l]) => (
            <a
              key={href}
              href={href}
              onClick={jump(href.slice(1))}
              className="hidden min-h-[44px] items-center px-1 text-[15px] font-medium underline-offset-[6px] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4bff] sm:inline-flex"
            >
              {l}
            </a>
          ))}
          <a
            href="#contact"
            onClick={jump("contact")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[14px] font-medium text-white transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-[#2238d9] active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4bff]"
            style={{ background: COBALT }}
          >
            Start a project
          </a>
        </nav>
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-10 sm:px-10 sm:pt-12">
        <div className="text-center">
          <motion.div className="relative isolate z-10 mx-auto flex w-fit flex-wrap justify-center gap-2" {...rise(0)}>
            <Halo className="-inset-x-8 -inset-y-1" blur="blur-md" />
            <span className={tag} style={{ borderColor: INK }}>
              AI receptionists
            </span>
            <span className={tag} style={{ borderColor: INK }}>
              Websites
            </span>
            <span className={`${tag} text-white`} style={{ background: COBALT, borderColor: COBALT }}>
              For small businesses
            </span>
          </motion.div>
          <h1 className="relative isolate mx-auto mt-5 w-fit font-archivo text-[21vw] font-black uppercase leading-[0.84] tracking-[-0.01em] sm:text-[9rem] lg:text-[10.5rem]" style={CONDENSED}>
            <Halo className="-inset-x-12 -inset-y-6" />
            <motion.span className="block" {...rise(0.06)}>
              Always
            </motion.span>
            <motion.span className="block" style={{ color: COBALT }} {...rise(0.12)}>
              answered
            </motion.span>
            <span className="sr-only">: AI receptionists and websites for small businesses, by Shajith Sasikumar in Toronto, Ontario.</span>
          </h1>
        </div>

        {/* the room, live on the monitor: drag to look, click to go in */}
        <motion.div className="relative isolate mx-auto mt-10 max-w-[860px] sm:mt-12" {...rise(0.2)}>
          <Halo className="-inset-8" />
          <RoomMonitor />
        </motion.div>
        <motion.div className="relative isolate mx-auto mb-12 mt-6 flex w-fit max-w-full flex-wrap items-center justify-center gap-x-5 gap-y-3" {...rise(0.28)}>
          <Halo className="-inset-x-10 -inset-y-5" />
          <Link
            to="/"
            className="group inline-flex min-h-[52px] items-center gap-3 rounded-full py-1.5 pl-6 pr-1.5 text-[15px] font-medium text-white transition-[transform] duration-150 hover:-translate-y-px active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f4bff]"
            style={{ background: INK }}
          >
            Step into my room
            <span className="grid h-10 w-10 place-items-center rounded-full text-white transition-transform duration-200 group-hover:translate-x-0.5" style={{ background: COBALT }}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
          <span className="text-[14px] text-[#45454d]">A 3D model of my room that you can walk around. Click anything to explore.</span>
        </motion.div>
      </div>

    </section>
  );
};

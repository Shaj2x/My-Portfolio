import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { RoomMonitor } from "./RoomMonitor";
import { EASE_OUT } from "./motion";

/*
 * The first screen: warm paper, ink and one electric cobalt, in one typeface (Archivo, its
 * extra-condensed black cut for the headline). Behind the monitor, thin signal rings spread out
 * from the screen, as if it's ringing: the page sells a phone that always gets answered. The monitor
 * runs the real 3D room: drag to look around, click to step in, and a button under it says the same.
 * A straight cobalt strip runs the services along the bottom. It enters once; under reduced motion
 * everything stands still.
 */

const COBALT = "#2f4bff";
const INK = "#111114";
/** Archivo at its narrowest, set both ways so every browser picks the condensed cut */
const CONDENSED = { fontStretch: "62%", fontVariationSettings: '"wdth" 62' } as const;
const SERVICES = ["AI receptionists", "Websites", "Automation", "Voice agents", "Brand identity", "Custom AI"];

/** thin rings spreading from behind the monitor; the outer one breathes slowly */
const SignalRings = () => {
  const reduce = useReducedMotion();
  return (
    <svg className="pointer-events-none absolute left-1/2 top-[56%] h-[1500px] w-[1500px] -translate-x-1/2 -translate-y-1/2" viewBox="0 0 1500 1500" fill="none" aria-hidden="true">
      {[260, 380, 500, 620, 740].map((r, i) => (
        <motion.circle
          key={r}
          cx={750}
          cy={750}
          r={r}
          stroke={COBALT}
          strokeOpacity={0.28 - i * 0.045}
          strokeWidth={1.5}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.15 + i * 0.08 }}
        />
      ))}
      {!reduce && (
        <motion.circle
          cx={750}
          cy={750}
          r={260}
          stroke={COBALT}
          strokeWidth={2}
          initial={{ scale: 1, opacity: 0.45 }}
          animate={{ scale: 2.85, opacity: 0 }}
          transition={{ duration: 3.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.6, delay: 1.4 }}
          style={{ transformOrigin: "750px 750px" }}
        />
      )}
    </svg>
  );
};

export const Hero = ({ jump }: { jump: (id: string) => (e: MouseEvent) => void }) => {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, transform: "translateY(24px)" }, animate: { opacity: 1, transform: "translateY(0px)" }, transition: { duration: 0.7, ease: EASE_OUT, delay } };
  const tag = "inline-block whitespace-nowrap rounded-full border px-4 py-2 font-archivo text-[13px] font-medium sm:text-[15px]";

  return (
    <section className="relative overflow-hidden bg-[#efece6] font-archivo" style={{ color: INK }}>
      <SignalRings />

      {/* the hero's own top bar */}
      <div className="relative z-20 mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-5 pt-5 sm:px-10 sm:pt-7">
        <Link to="/" className="text-[28px] font-black uppercase leading-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2f4bff]" style={CONDENSED}>
          Shajith<span style={{ color: COBALT }}>.</span>
        </Link>
        <nav aria-label="On this page" className="flex items-center gap-1 sm:gap-6">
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
          <motion.div className="flex flex-wrap justify-center gap-2" {...rise(0)}>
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
          <h1 className="mt-5 font-archivo text-[21vw] font-black uppercase leading-[0.84] tracking-[-0.01em] sm:text-[9rem] lg:text-[10.5rem]" style={CONDENSED}>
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
        <motion.div className="relative mx-auto mt-10 max-w-[860px] sm:mt-12" {...rise(0.2)}>
          <RoomMonitor />
        </motion.div>
        <motion.div className="relative mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 pb-12" {...rise(0.28)}>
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

      {/* the services along the bottom, on a straight cobalt strip */}
      <div className="relative z-10 overflow-hidden py-4 text-white sm:py-5" style={{ background: COBALT }}>
        <div className={`flex w-max whitespace-nowrap font-archivo text-[20px] font-bold uppercase sm:text-[26px] ${reduce ? "" : "animate-[ticker_40s_linear_infinite]"}`} style={CONDENSED}>
          {[0, 1].map((k) => (
            <span key={k} className="flex gap-10 pr-10" aria-hidden={k === 1}>
              {SERVICES.map((s) => (
                <span key={s} className="flex items-center gap-10">
                  {s}
                  <ArrowUpRight className="h-5 w-5 opacity-70" aria-hidden="true" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

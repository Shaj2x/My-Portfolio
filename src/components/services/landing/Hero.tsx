import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { RoomMonitor } from "./RoomMonitor";
import { EASE_OUT } from "./motion";

/*
 * The first screen, in one typeface (Archivo: extra-condensed black for the headline, regular width
 * for everything else) and two colours (cream and one orange, with black pills). A big slogan, three
 * pills saying what it is, and a desktop monitor whose screen is the real 3D room, live: click it
 * to step inside. Orange loops draw in on either side, and a curved band along the bottom carries
 * the services. It enters once; under reduced motion everything stands still.
 */

const ORANGE = "#ff5a1f";
/** Archivo at its narrowest: set both ways so every browser picks the condensed cut */
const CONDENSED = { fontStretch: "62%", fontVariationSettings: '"wdth" 62' } as const;
const BAND = "AI receptionists · Websites · Automation · Voice agents · Brand identity · Custom AI · ";

/** a pill tag laid over the headline at a slight angle */
const Pill = ({ children, className, delay }: { children: string; className: string; delay: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={`z-10 inline-block whitespace-nowrap rounded-full bg-[#111] px-4 py-2 font-archivo text-[13px] font-medium text-white sm:absolute sm:px-5 sm:text-[17px] ${className}`}
      initial={reduce ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.span>
  );
};

/** an orange loop, drawn in once */
const Loop = ({ d, className }: { d: string; className: string }) => {
  const reduce = useReducedMotion();
  return (
    <svg className={`pointer-events-none absolute ${className}`} viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <motion.path
        d={d}
        stroke={ORANGE}
        strokeWidth={22}
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.2 }}
      />
    </svg>
  );
};

export const Hero = ({ jump }: { jump: (id: string) => (e: MouseEvent) => void }) => {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce ? {} : { initial: { opacity: 0, transform: "translateY(24px)" }, animate: { opacity: 1, transform: "translateY(0px)" }, transition: { duration: 0.7, ease: EASE_OUT, delay } };

  return (
    <section className="relative overflow-hidden bg-[#f7e9e4] font-archivo text-[#111]">
      {/* the hero's own top bar: two pills, the wordmark, the action */}
      <div className="relative z-20 mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-5 pt-5 sm:px-10 sm:pt-7">
        <nav aria-label="On this page" className="flex gap-2">
          {[
            ["#work", "Work"],
            ["#build", "Services"],
          ].map(([href, l]) => (
            <a
              key={href}
              href={href}
              onClick={jump(href.slice(1))}
              className="inline-flex min-h-[44px] items-center rounded-full bg-white px-4 text-[14px] font-medium transition-[transform,background-color] duration-150 hover:-translate-y-px active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
            >
              {l}
            </a>
          ))}
        </nav>
        <Link
          to="/"
          className="hidden text-[30px] font-black uppercase leading-none tracking-[-0.01em] sm:block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]"
          style={{ color: ORANGE, ...CONDENSED }}
        >
          Shajith S.
        </Link>
        <a
          href="#contact"
          onClick={jump("contact")}
          className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#111] py-1 pl-4 pr-1 text-[14px] font-medium text-white transition-transform duration-150 hover:-translate-y-px active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
        >
          Let's talk
          <span className="grid h-9 w-9 place-items-center rounded-full transition-transform duration-200 group-hover:rotate-45" style={{ background: ORANGE }}>
            <ArrowUpRight className="h-4 w-4 text-white" aria-hidden="true" />
          </span>
        </a>
      </div>

      {/* the loops behind everything */}
      <Loop className="-left-40 top-[46%] hidden h-[420px] w-[420px] md:block xl:-left-24" d="M30 360 C 60 200, 260 160, 300 240 C 340 320, 200 380, 160 300 C 120 220, 220 90, 380 60" />
      <Loop className="-right-44 top-[40%] hidden h-[460px] w-[460px] md:block xl:-right-28" d="M380 380 C 300 330, 120 330, 100 220 C 80 110, 230 60, 280 140 C 330 220, 220 300, 120 240 C 40 190, 60 60, 20 20" />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-10 sm:px-10 sm:pt-12">
        {/* the slogan, with the pills that say what it is */}
        <div className="relative mx-auto w-fit text-center">
          <h1
            className="font-archivo text-[21vw] font-black uppercase leading-[0.84] tracking-[-0.01em] sm:text-[9rem] lg:text-[10.5rem]"
            style={{ color: ORANGE, ...CONDENSED }}
          >
            <motion.span className="block" {...rise(0)}>
              Always
            </motion.span>
            <motion.span className="block" {...rise(0.08)}>
              answered
            </motion.span>
            <span className="sr-only">: AI receptionists and websites for small businesses, by Shajith Sasikumar in London, Ontario.</span>
          </h1>
          <div className="mt-5 flex flex-wrap justify-center gap-2 sm:mt-0 sm:block">
            <Pill className="sm:-left-24 sm:top-[10%] sm:-rotate-[8deg]" delay={0.35}>
              AI receptionists
            </Pill>
            <Pill className="sm:-right-24 sm:top-[40%] sm:rotate-[6deg]" delay={0.45}>
              &amp; websites
            </Pill>
            <Pill className="sm:-bottom-4 sm:left-[14%] sm:-rotate-[4deg]" delay={0.55}>
              for small businesses
            </Pill>
          </div>
        </div>

        {/* the room, live on the monitor: click to go in */}
        <motion.div className="relative mx-auto mt-10 max-w-[860px] sm:mt-14" {...rise(0.2)}>
          <RoomMonitor />
        </motion.div>
      </div>

      {/* the curved band along the bottom, carrying the services */}
      <div className="relative -mt-10 h-[150px] sm:-mt-16 sm:h-[200px]" aria-hidden="true">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 200" preserveAspectRatio="none">
          <path d="M0 120 Q 720 0 1440 60 L 1440 200 L 0 200 Z" fill={ORANGE} />
        </svg>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 200" preserveAspectRatio="xMidYMid slice">
          <defs>
            <path id="band-curve" d="M -40 168 Q 720 48 1480 108" />
          </defs>
          <text className="fill-white font-archivo text-[44px] font-bold [font-stretch:87.5%]">
            <textPath href="#band-curve">
              {!reduce && <animate attributeName="startOffset" from="0%" to="-50%" dur="28s" repeatCount="indefinite" />}
              {BAND.repeat(6)}
            </textPath>
          </text>
        </svg>
      </div>
    </section>
  );
};

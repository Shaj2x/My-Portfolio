import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { services } from "@/data/portfolio";
import { AutomationLanes, BrandKit, CustomAI, ReceptionistCall, VoiceAgent, WebsiteBuild } from "@/components/services/ServiceDemos";
import { useMedia } from "./motion";

/*
 * The six services as a pinned, sideways track: on a wide screen the section holds still while the
 * page scrolls, and the panels slide past right to left, each one showing its service working.
 * The scroll distance matches the track's width, so it moves at the speed you scroll. On phones,
 * and under reduced motion, it's a plain vertical list.
 */

const DEMOS: ReactNode[] = [<ReceptionistCall key="r" compact />, <AutomationLanes key="a" />, <WebsiteBuild key="w" />, <BrandKit key="b" />, <VoiceAgent key="v" />, <CustomAI key="c" />];

const Panel = ({ i, wide }: { i: number; wide: boolean }) => {
  const s = services[i];
  return (
    <article className={`flex min-w-0 shrink-0 flex-col rounded-[28px] border border-white/[0.08] bg-[#111214] p-6 sm:p-9 ${wide ? "h-[min(70vh,620px)] w-[min(78vw,1080px)]" : "w-full"}`}>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-editorial text-[4.5rem] italic leading-none text-[#ffb35c] sm:text-[6rem]">{String(i + 1).padStart(2, "0")}</span>
        <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-white/40 sm:inline">{s.tags.slice(0, 2).join(" · ")}</span>
      </div>
      <div className={`mt-6 grid min-w-0 flex-1 gap-8 ${wide ? "grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-center" : ""}`}>
        <div className="min-w-0">
          <h3 className="text-[1.9rem] font-medium leading-[1.05] tracking-[-0.035em] text-white sm:text-[2.6rem]">{s.title}</h3>
          <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-white/65">{s.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {s.tags.map((t) => (
              <li key={t} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70">
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-h-[280px] min-w-0 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0a0a0b] p-3 sm:p-5">{DEMOS[i]}</div>
      </div>
    </article>
  );
};

export const ServicesTrack = () => {
  const reduce = useReducedMotion();
  const wideScreen = useMedia("(min-width: 1024px)");
  const pinned = wideScreen && !reduce;
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    if (!pinned || !track.current) return;
    const measure = () => setDistance(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);

  const heading = (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/45">(02) Services</p>
        <h2 className="mt-3 text-[2.2rem] font-medium leading-[1] tracking-[-0.04em] text-white sm:text-[3.4rem]">
          Six things I set up <span className="font-editorial font-normal italic text-white/70">for you</span>
        </h2>
      </div>
      {pinned && <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/40">Keep scrolling →</p>}
    </div>
  );

  if (!pinned) {
    return (
      <section id="build" className="scroll-mt-16 px-5 py-24 sm:px-10">
        <div className="mx-auto max-w-[1320px]">
          {heading}
          <div className="mt-12 grid gap-5">
            {services.map((_, i) => (
              <Panel key={i} i={i} wide={false} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="build" ref={section} className="relative scroll-mt-0" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-10 overflow-hidden">
        <div className="mx-auto w-full max-w-[1320px] px-10">{heading}</div>
        <motion.div ref={track} className="flex w-max gap-6 pl-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] pr-[10vw]" style={{ x }}>
          {services.map((_, i) => (
            <Panel key={i} i={i} wide />
          ))}
        </motion.div>
        <div className="mx-auto h-px w-full max-w-[1320px] px-10">
          <div className="h-px w-full bg-white/10">
            <motion.div className="h-px w-full origin-left bg-[#ffb35c]" style={{ scaleX: smooth }} />
          </div>
        </div>
      </div>
    </section>
  );
};

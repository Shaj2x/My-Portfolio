import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ChevronsDown } from "lucide-react";
import { services } from "@/data/portfolio";
import { AutomationLanes, BrandKit, CustomAI, ReceptionistCall, VoiceAgent, WebsiteBuild } from "@/components/services/ServiceDemos";
import { useMedia } from "./motion";
import { accentWord, eyebrow, focusRing, h2, tag } from "./ui";

/*
 * The six services as a pinned, sideways track: on a wide screen the section holds still while the
 * page scrolls, and the panels slide past right to left, each one showing its service working.
 * The scroll distance matches the track's width, so it moves at the speed you scroll. It plays on
 * the way down only: the moment it reaches its last panel, the extra scroll length is taken out
 * (and the page shifted to match, so nothing moves on screen), leaving the last panels standing
 * still, so going back up doesn't run it in reverse. It sets itself up again once you're back above
 * it. A Skip button jumps straight to the next section. On phones, and under reduced motion, it's a
 * plain vertical list.
 */

const DEMOS: ReactNode[] = [<ReceptionistCall key="r" compact />, <AutomationLanes key="a" />, <WebsiteBuild key="w" />, <BrandKit key="b" />, <VoiceAgent key="v" />, <CustomAI key="c" />];

const Panel = ({ i, wide }: { i: number; wide: boolean }) => {
  const s = services[i];
  // the receptionist is the page's one dark moment: its demo sits on a phone screen
  const phone = i === 0;
  return (
    <article
      className={`flex min-w-0 shrink-0 flex-col rounded-[20px] border border-svc-border bg-svc-surface p-6 shadow-svc-card transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-svc-lift motion-reduce:hover:translate-y-0 sm:p-9 ${
        wide ? "h-[min(72vh,620px)] w-[min(80vw,1040px)]" : "w-full"
      }`}
    >
      <div className={`grid min-w-0 flex-1 gap-8 ${wide ? "grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-center" : ""}`}>
        <div className="min-w-0">
          <span className="font-condensed block text-[5rem] font-black leading-[0.8] text-svc-accent-text sm:text-[7rem]">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-6 text-[1.9rem] font-bold leading-[1.08] tracking-[-0.02em] text-svc-text sm:text-[2.4rem]">{s.title}</h3>
          <p className="mt-4 max-w-[42ch] text-[17px] leading-[1.6] text-svc-secondary">{s.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {s.tags.map((t) => (
              <li key={t} className={tag}>
                {t}
              </li>
            ))}
          </ul>
        </div>
        {phone ? (
          <div className="mx-auto w-full max-w-[380px] rounded-[40px] bg-svc-ink p-2.5 shadow-svc-lift ring-1 ring-svc-border">
            <div className="relative overflow-hidden rounded-[32px] bg-svc-ink pt-6">
              <span className="absolute left-1/2 top-2 h-1.5 w-20 -translate-x-1/2 rounded-full bg-white/15" aria-hidden="true" />
              {DEMOS[i]}
            </div>
          </div>
        ) : (
          <div className="min-h-[280px] min-w-0 overflow-hidden rounded-2xl border border-svc-border bg-svc-bg p-3 sm:p-5">{DEMOS[i]}</div>
        )}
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
  const stage = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  // the pinned stage is only as tall as what's on it (heading, panels, progress line), held in the
  // middle of the window below the nav, so no empty band is left above or below it
  const [stageH, setStageH] = useState(0);
  const [viewH, setViewH] = useState(() => (typeof window === "undefined" ? 900 : window.innerHeight));
  const NAV = 80;
  const top = Math.max(NAV, Math.round((viewH - stageH) / 2));

  useLayoutEffect(() => {
    if (!pinned || !track.current) return;
    const measure = () => {
      setDistance(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth));
      setStageH(stage.current?.offsetHeight ?? 0);
      setViewH(window.innerHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track.current);
    if (stage.current) ro.observe(stage.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  // played: the track has been scrolled past, so it rests on its last panels and the section is only as tall as its stage
  const [played, setPlayed] = useState(false);
  const playedRef = useRef(false);
  /** where the page should sit once the section is shorter, worked out before it shrinks */
  const collapseTo = useRef<number | null>(null);
  // the section just lost `distance` of height above the screen: move the page up the same amount.
  // The target was taken before it shrank, because the browser trims the scroll position as soon as
  // the page gets shorter.
  useLayoutEffect(() => {
    if (played && collapseTo.current !== null) {
      window.scrollTo({ top: Math.max(0, collapseTo.current), behavior: "instant" as ScrollBehavior });
      collapseTo.current = null;
    }
  }, [played]);

  const skip = () => {
    const next = document.getElementById("process");
    if (!next) return;
    next.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", "#process");
  };

  // how far through the track the page is: 0 when the stage pins, 1 when it lets go
  const scrollYProgress = useMotionValue(0);
  useEffect(() => {
    if (!pinned) return;
    const update = () => {
      const el = section.current;
      if (!el || distance <= 0) return;
      const start = el.getBoundingClientRect().top + window.scrollY - top;
      scrollYProgress.set(Math.min(1, Math.max(0, (window.scrollY - start) / distance)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pinned, distance, top, scrollYProgress]);
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3, restDelta: 0.0005 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);

  // Play once: as soon as the track reaches its end on the way down, take out its extra scroll length
  // (and shift the page to match, so nothing moves on screen). After that, scrolling back up passes
  // the last panels standing still. While a smooth jump (a nav link, Skip) is passing through, wait
  // for it to finish so it isn't cut short; real wheel, touch or key scrolling collapses at once.
  useEffect(() => {
    if (!pinned) return;
    let lastInput = 0;
    let lastScroll = 0;
    let retry = 0;
    const input = () => {
      lastInput = performance.now();
    };
    const check = () => {
      const el = section.current;
      if (!el || distance <= 0) return;
      const r = el.getBoundingClientRect();
      // the stage lets go when the section's bottom reaches the bottom of the pinned stage
      const end = top + stageH + 1;
      if (!playedRef.current && r.bottom <= end) {
        const now = performance.now();
        const user = now - lastInput < 600;
        const settled = now - lastScroll > 150;
        // the eased track must have caught up with the scroll, so it's already at its end when it locks
        if ((user || settled) && scrollYProgress.get() >= 1 && smooth.get() >= 0.98) lock();
        else {
          window.clearTimeout(retry);
          retry = window.setTimeout(check, 160);
        }
      } else if (playedRef.current && r.top > window.innerHeight) {
        playedRef.current = false;
        setPlayed(false);
      }
    };
    const onScroll = () => {
      lastScroll = performance.now();
      check();
    };
    const lock = () => {
      const el = section.current;
      if (!el || playedRef.current) return;
      if (el.getBoundingClientRect().bottom > top + stageH + 1) return;
      playedRef.current = true;
      collapseTo.current = window.scrollY - distance;
      setPlayed(true);
    };
    window.addEventListener("wheel", input, { passive: true });
    window.addEventListener("touchmove", input, { passive: true });
    window.addEventListener("keydown", input);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", input);
      window.removeEventListener("touchmove", input);
      window.removeEventListener("keydown", input);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(retry);
    };
  }, [pinned, distance, smooth, scrollYProgress, top, stageH]);


  const heading = (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className={eyebrow}>(02) Services</p>
        <h2 className={`mt-4 ${h2}`}>
          Six things I set up <span className={accentWord}>for you</span>
        </h2>
      </div>
      <div className="flex items-center gap-4">
        {pinned && !played && <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-muted">Keep scrolling →</p>}
        <button
          type="button"
          onClick={skip}
          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-svc-border bg-svc-surface px-3.5 text-[13px] font-semibold text-svc-secondary transition-[border-color,color,transform] duration-150 hover:border-svc-accent/50 hover:text-svc-accent-text active:scale-[0.97] ${focusRing}`}
        >
          Skip <ChevronsDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  if (!pinned) {
    return (
      <section id="build" className="scroll-mt-20 px-5 pb-20 pt-4 sm:px-8 sm:pb-28 sm:pt-6">
        <div className="mx-auto max-w-[1200px]">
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
    <section id="build" ref={section} className="relative scroll-mt-20" style={{ height: stageH ? (played ? stageH : stageH + distance) : `calc(100vh + ${distance}px)` }}>
      <div ref={stage} className="sticky flex flex-col gap-8 overflow-hidden py-4" style={{ top }}>
        <div className="mx-auto w-full max-w-[1200px] px-8">{heading}</div>
        <motion.div ref={track} className="flex w-max gap-6 pl-[max(2rem,calc((100vw-1200px)/2+2rem))] pr-[10vw]" style={{ x: played ? -distance : x }}>
          {services.map((_, i) => (
            <Panel key={i} i={i} wide />
          ))}
        </motion.div>
        <div className="mx-auto h-px w-full max-w-[1200px] px-8">
          <div className="h-px w-full bg-svc-border">
            <motion.div className="h-px w-full origin-left bg-svc-accent" style={{ scaleX: played ? 1 : smooth }} />
          </div>
        </div>
      </div>
    </section>
  );
};

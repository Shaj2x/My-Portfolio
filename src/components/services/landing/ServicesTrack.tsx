import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { Check } from "lucide-react";
import { services } from "@/data/portfolio";
import { AutomationLanes, BrandKit, CustomAI, ReceptionistCall, VoiceAgent, WebsiteBuild } from "@/components/services/ServiceDemos";
import { EASE_OUT, useMedia } from "./motion";

/*
 * The page's one dealt moment (Taste: pinned-chapters). The six services are listed beside one
 * frame; on a wide screen the section is two screens tall and holds still while you scroll, the
 * list steps from one service to the next, and the frame shows the chosen one working. It runs
 * back on the way up, and a click on a service scrolls to it. On phones and under reduced motion
 * it's a plain list, each service with its demo under it.
 */

const DEMOS: ReactNode[] = [<ReceptionistCall key="r" compact />, <AutomationLanes key="a" />, <WebsiteBuild key="w" />, <BrandKit key="b" />, <VoiceAgent key="v" />, <CustomAI key="c" />];

const Heading = () => (
  <div>
    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/45">Services</p>
    <h2 className="mt-3 text-[2.2rem] font-medium leading-[1] tracking-[-0.04em] text-white sm:text-[3.2rem]">
      What I set up <span className="font-editorial font-normal italic text-white/70">for you</span>
    </h2>
  </div>
);

const Tags = ({ tags }: { tags: readonly string[] }) => (
  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/60">
    {tags.map((t) => (
      <li key={t} className="flex items-center gap-2">
        <Check className="h-3.5 w-3.5 text-[#ffb35c]" aria-hidden="true" />
        {t}
      </li>
    ))}
  </ul>
);

export const ServicesTrack = () => {
  const reduce = useReducedMotion();
  const wide = useMedia("(min-width: 1024px)");
  const pinned = wide && !reduce;
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const n = Math.min(services.length - 1, Math.max(0, Math.floor(v * services.length)));
    setActive((a) => (a === n ? a : n));
  });
  /** scroll to the place in the section where a service is the chosen one */
  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + ((i + 0.5) / services.length) * travel, behavior: "smooth" });
  };

  if (!pinned) {
    return (
      <section id="build" className="scroll-mt-16 px-5 py-24 sm:px-10">
        <div className="mx-auto max-w-[1320px]">
          <Heading />
          <ul className="mt-12 grid gap-14">
            {services.map((s, i) => (
              <li key={s.title} className="grid gap-6 border-t border-white/10 pt-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10">
                <div className="min-w-0">
                  <s.icon className="h-6 w-6 text-[#ffb35c]" aria-hidden="true" />
                  <h3 className="mt-4 text-[1.6rem] font-medium leading-[1.1] tracking-[-0.03em] text-white sm:text-[2rem]">{s.title}</h3>
                  <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-white/65">{s.description}</p>
                  <Tags tags={s.tags} />
                </div>
                <div className="min-h-[280px] min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111214] p-3 sm:p-5">{DEMOS[i]}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  const s = services[active];
  return (
    <section id="build" ref={section} data-moment="pinned-chapters" className="relative h-[200vh] scroll-mt-0">
      <div className="sticky top-0 flex h-screen items-center">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-16 px-10">
          <div>
            <Heading />
            <ol className="mt-10 border-t border-white/10">
              {services.map((sv, i) => {
                const on = i === active;
                return (
                  <li key={sv.title}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={on ? "step" : undefined}
                      className="group flex min-h-[52px] w-full items-center gap-4 border-b border-white/10 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb35c]"
                    >
                      <sv.icon className={`h-5 w-5 shrink-0 transition-colors duration-300 ${on ? "text-[#ffb35c]" : "text-white/30 group-hover:text-white/60"}`} aria-hidden="true" />
                      <span className={`text-lg tracking-[-0.01em] transition-colors duration-300 ${on ? "font-medium text-white" : "text-white/45 group-hover:text-white/75"}`}>{sv.title}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="min-w-0">
            <div className="min-h-[320px] overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#111214] p-5">
              {/* keyed so the chosen service plays from its start */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE_OUT }}>
                  {DEMOS[active]}
                </motion.div>
              </AnimatePresence>
            </div>
            <h3 className="mt-6 text-[1.7rem] font-medium leading-[1.1] tracking-[-0.03em] text-white">{s.title}</h3>
            <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-white/65">{s.description}</p>
            <Tags tags={s.tags} />
          </div>
        </div>
      </div>
    </section>
  );
};

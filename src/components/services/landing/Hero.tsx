import type { MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import DeskBackdrop from "@/components/services/DeskBackdrop";
import { EASE_OUT } from "./motion";

/*
 * The first screen, set to the Taste skill's dealt system (Hanken Grotesk at 400, an off-white
 * ground, one green action): what's sold and to whom in the h1, one plain sentence, two actions and
 * one hard fact, in a clean column. The desk from the 3D room sits in its own frame beside it, so no
 * words ever lie over the picture. It enters once, in under a second.
 */

export const primaryBtn =
  "inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1f6b3a] px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#185730] active:translate-y-0 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]";
export const secondaryBtn =
  "inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#cfcfcf] px-6 text-[15px] font-medium text-[#0a0a0a] transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-[#0a0a0a] active:translate-y-0 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]";

export const Hero = ({ jump }: { jump: (id: string) => (e: MouseEvent) => void }) => {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, transform: "translateY(10px)" }, animate: { opacity: 1, transform: "translateY(0px)" }, transition: { duration: 0.7, ease: EASE_OUT, delay } };

  return (
    <section className="relative flex min-h-[100svh] items-center pb-12 pt-24 lg:pb-10">
      <div className="mx-auto grid w-full max-w-[1320px] gap-12 px-5 sm:px-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
        <div>
          <motion.p {...enter(0)} className="text-[13px] font-medium text-[#555]">
            Shajith Sasikumar · London, Ontario
          </motion.p>
          <motion.h1 {...enter(0.05)} className="mt-5 max-w-[14ch] text-[2.4rem] font-normal leading-[1.02] tracking-[-0.038em] text-[#0a0a0a] sm:text-[3.6rem] lg:text-[4.5rem]">
            AI receptionists and websites for small businesses
          </motion.h1>
          <motion.p {...enter(0.12)} className="mt-6 max-w-[44ch] text-lg leading-relaxed text-[#2a2a2a] sm:text-xl">
            An AI that answers your phone, books the appointment and follows up, plus the website it lives on. Planned, built and handed over by one person.
          </motion.p>
          <motion.div {...enter(0.18)} className="mt-9 flex flex-wrap gap-3">
            <a href="#contact" onClick={jump("contact")} className={primaryBtn}>
              Start a project <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#work" onClick={jump("work")} className={secondaryBtn}>
              See recent work
            </a>
          </motion.div>
          <motion.p {...enter(0.24)} className="mt-10 border-t border-[#e3e3e3] pt-5 text-[14px] leading-relaxed text-[#555]">
            Electrical Engineering + Ivey HBA at Western University. Every project is built and supported by me.
          </motion.p>
        </div>
        <motion.div {...enter(0.1)}>
          <DeskBackdrop className="aspect-[4/3] w-full rounded-[20px] lg:aspect-[4/5] lg:max-h-[74vh]" />
        </motion.div>
      </div>
    </section>
  );
};

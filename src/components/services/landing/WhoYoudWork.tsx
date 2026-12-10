import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Github, Linkedin, MapPin } from "lucide-react";
import { profile } from "@/data/portfolio";
import { EASE_OUT } from "./motion";
import { focusRing } from "./ui";
import { WorldClock } from "./WorldClock";

/*
 * Who you'd work with: a profile card (who, where, links) beside a picture of the claim in the
 * heading. At a typical agency a brief passes through six people; here it's one.
 */

const AGENCY = ["Account manager", "Project manager", "Designer", "Developer", "QA tester", "Support desk"];

const link = `inline-flex items-center gap-1.5 rounded-full border border-svc-border bg-svc-bg/60 px-3.5 py-2 text-[13px] font-semibold text-svc-text transition-colors duration-150 hover:border-svc-accent hover:text-svc-accent-text ${focusRing}`;

export const WhoYoudWork = () => {
  const reduce = useReducedMotion();
  // the card reveals once as a whole; its parts follow in order. Without motion, everything just shows.
  const parent = reduce ? {} : { initial: "hidden", whileInView: "shown", viewport: { once: true, amount: 0.25 } };
  const rise = (i: number) =>
    reduce
      ? {}
      : {
          variants: {
            hidden: { opacity: 0, transform: "translateY(8px)" },
            shown: { opacity: 1, transform: "translateY(0px)", transition: { duration: 0.4, ease: EASE_OUT, delay: 0.1 + i * 0.06 } },
          },
        };

  return (
    <div className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* the profile card */}
      <div className="flex flex-col rounded-[24px] border border-svc-border bg-svc-surface p-6 shadow-svc-card sm:p-8">
        <div className="flex items-center gap-4">
          {profile.photo ? (
            <img src={profile.photo} alt={profile.name} width={80} height={80} className="h-20 w-20 shrink-0 rounded-[20px] object-cover shadow-svc-lift ring-1 ring-svc-border" />
          ) : (
            <span className="font-unbounded grid h-16 w-16 shrink-0 place-items-center rounded-[18px] bg-svc-accent text-xl font-bold tracking-[-0.04em] text-svc-on-accent shadow-svc-lift" aria-hidden="true">
              SS
            </span>
          )}
          <div className="min-w-0">
            <p className="font-unbounded text-[1.35rem] font-bold leading-tight tracking-[-0.03em] text-svc-text sm:text-[1.55rem]">{profile.name}</p>
            <p className="mt-1 text-[14px] font-medium text-svc-muted">Engineer and builder</p>
          </div>
        </div>

        <dl className="mt-7 grid gap-4 border-t border-svc-border pt-6 text-[15px] leading-[1.5]">
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.1em] text-svc-muted">Studied</dt>
            <dd className="mt-1 font-medium text-svc-text">Electrical Engineering + Ivey HBA, Western University</dd>
          </div>
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.1em] text-svc-muted">Based in</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-x-2 font-medium text-svc-text">
              <MapPin className="h-4 w-4 text-svc-accent-text" aria-hidden="true" /> Toronto, Ontario
              <span className="basis-full text-svc-muted">I work with businesses anywhere.</span>
            </dd>
          </div>
        </dl>

        <WorldClock />

        <div className="mt-auto flex flex-wrap gap-2 pt-7">
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={link}>
            <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className={link}>
            <Github className="h-4 w-4" aria-hidden="true" /> GitHub
          </a>
        </div>
      </div>

      {/* the claim, drawn: six hand-offs at an agency, none here */}
      <motion.div {...parent} className="flex flex-col rounded-[24px] border border-svc-border bg-svc-surface p-6 shadow-svc-card sm:p-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-svc-muted">Who touches your project</p>

        <p className="mt-6 text-[14px] font-semibold text-svc-secondary">At a typical agency</p>
        <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2" aria-label="At a typical agency">
          {AGENCY.map((r, i) => (
            <motion.li key={r} className="flex items-center gap-1.5" {...rise(i)}>
              <span className="rounded-full border border-dashed border-svc-border px-3 py-1.5 text-[13px] font-medium text-svc-muted">{r}</span>
              {i < AGENCY.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-svc-muted/70" aria-hidden="true" />}
            </motion.li>
          ))}
        </ol>
        <p className="mt-3 text-[13px] text-svc-muted">Your brief is retold five times before anyone builds it.</p>

        <p className="mt-8 text-[14px] font-semibold text-svc-secondary">With me</p>
        <motion.div className="mt-3 flex items-center gap-3 rounded-[18px] bg-svc-tint px-4 py-3.5" {...rise(AGENCY.length)}>
          <span className="font-unbounded grid h-9 w-9 shrink-0 place-items-center rounded-full bg-svc-accent text-[12px] font-bold text-svc-on-accent" aria-hidden="true">
            SS
          </span>
          <p className="text-[15px] font-semibold leading-snug text-svc-text">Shajith, every step: planning, design, code, testing and support.</p>
        </motion.div>

        <ul className="mt-6 grid gap-3 border-t border-svc-border pt-6 text-[15px] leading-[1.5] text-svc-text sm:grid-cols-2">
          <li>
            <span className="font-semibold">Nothing lost in hand-offs.</span> <span className="text-svc-secondary">You explain it once, to the person writing the code.</span>
          </li>
          <li>
            <span className="font-semibold">One person to call.</span> <span className="text-svc-secondary">After launch, the person who answers is the one who built it.</span>
          </li>
        </ul>

        {/* a short about me */}
        <div className="mt-auto pt-8">
          <div className="rounded-[18px] border border-svc-border bg-svc-bg/60 p-5 sm:p-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-svc-muted">About me</p>
            <p className="mt-3 text-[15px] leading-[1.6] text-svc-secondary">
              I'm studying <span className="font-semibold text-svc-text">Electrical Engineering</span> at Western alongside an{" "}
              <span className="font-semibold text-svc-text">Ivey HBA</span>, because I never wanted to choose between building things and understanding the business behind
              them. At 15 I co-founded a streetwear brand that grew to <span className="font-semibold text-svc-text">10K+ followers</span>, which taught me marketing faster
              than any class.
            </p>
            <p className="mt-3 text-[15px] leading-[1.6] text-svc-secondary">
              Now I build AI tools and websites for businesses. The goal is simple: make the tech feel easy, so owners can get back to the work they actually love.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

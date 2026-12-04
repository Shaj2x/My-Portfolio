import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

/*
 * Selected work as rows: a still from each project's recording beside what it is and does. A row
 * answers the pointer the way the Taste skill's hover layer does (the picture zooms a little inside
 * its frame, the title steps, the link arrow moves); nothing follows the cursor or tilts. Every line
 * is from the project's own write-up.
 */

export const WORK = [
  {
    title: "Marq Living",
    kind: "Web app + building automation",
    text: "A resident app for The Marq, my building in London, Ontario: a live shuttle map with delay alerts, laundry that shows which machines are free, and room booking that switches the lights and HVAC on for you.",
    media: "Marq-Living-Platform",
    href: "/work/marq-living",
  },
  {
    title: "DevAssist",
    kind: "AI agents",
    text: "Takes a plain-English change request and has five AI agents plan, write and test it in a locked sandbox before a person approves it.",
    media: "devassist",
    href: "/work/devassist",
  },
  {
    title: "Digital Dash",
    kind: "Live product",
    text: "A study dashboard students style their own way: focus timers, tasks, grades, a calendar and study rooms with friends.",
    media: "digitaldash",
    href: "https://usedigitaldash.vercel.app",
  },
] as const;

export const WorkList = () => (
  <ul className="border-t border-white/10">
    {WORK.map((w) => {
      const external = w.href.startsWith("http");
      const body = (
        <div className="grid items-center gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
          <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111214]">
            <img
              src={`/projects/demos/${w.media}.jpg`}
              alt={`${w.title}, a screen from the app`}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-hover:scale-[1.03]"
            />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">{w.kind}</p>
            <h3 className="mt-2 text-[2rem] font-medium leading-none tracking-[-0.04em] text-white transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:group-hover:translate-x-1 sm:text-[2.8rem]">
              {w.title}
            </h3>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-white/60">{w.text}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#ffb35c]">
              {external ? "Open the live site" : "Read the case study"}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      );
      const cls = "group block border-b border-white/10 py-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb35c] sm:py-12";
      return (
        <li key={w.title}>
          {external ? (
            <a href={w.href} target="_blank" rel="noopener noreferrer" className={cls}>
              {body}
            </a>
          ) : (
            <Link to={w.href} className={cls}>
              {body}
            </Link>
          )}
        </li>
      );
    })}
  </ul>
);

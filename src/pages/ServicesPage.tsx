import { useEffect, useId, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Github, Linkedin, Mail, Phone } from "lucide-react";
import { profile, training } from "@/data/portfolio";
import { GamePocket } from "@/components/services/landing/GamePocket";
import { ContactLetter } from "@/components/services/landing/ContactLetter";
import { LiveSite } from "@/components/services/landing/LiveSite";
import { Hero } from "@/components/services/landing/Hero";
import { WorkList } from "@/components/services/landing/WorkList";
import { ServicesTrack } from "@/components/services/landing/ServicesTrack";
import { Process } from "@/components/services/landing/Process";
import { EASE_OUT, Marquee } from "@/components/services/landing/motion";
import { Rings } from "@/components/services/landing/Rings";
import { SectionDivider } from "@/components/services/landing/SectionDivider";
import { ThemePicker } from "@/components/services/landing/ThemePicker";
import { THEME_CHANGE, loadThemeId, saveThemeId, themeById, themeVars } from "@/components/services/landing/themes";
import { accentWord, body, btnPrimary, btnSecondary, card, eyebrow, focusRing, h2, section, shell } from "@/components/services/landing/ui";

/*
 * What I build, for the small businesses I build it for: the services landing page. Clicking the
 * desk chair in the 3D room sits you down here, so the first screen is the desk seen from the chair
 * The whole page is one light theme built from its hero: paper, white cards, ink and one electric
 * blue, in Archivo, with section titles in Unbounded (the hero keeps Archivo's condensed black cut). The one dark moment is the AI
 * receptionist taking a call, shown on a phone screen in the services track.
 *
 * Its moments, one per section and each about the thing it sells: the clock headline and a live
 * call card; a marquee pushed by the scroll; the work list whose recordings follow the cursor; the
 * services as a pinned sideways track, each panel showing its service working; a process line that
 * draws itself; and a close with a magnetic button. Everything below the first screen sits on a
 * solid ground. Every claim is the site's own (projects from their write-ups). Under reduced motion
 * each piece rests in its finished state.
 */

const bookHref = `mailto:${profile.email}?subject=${encodeURIComponent(`${training.name}: free first session`)}&body=${encodeURIComponent(
  "Hi Shajith,\n\nI'd like to book a free first session.\n\nStudent's grade:\nSubject:\nWhat's been hard:\nIn person or online:\n\nThanks.",
)}`;


/**
 * a headline whose lines rise into place the first time it scrolls into view. The heading itself is
 * what's watched: each line starts hidden below its own mask, where it can never be "in view" itself.
 */
const RevealOnView = ({ lines, className }: { lines: ReactNode[]; className: string }) => {
  const reduce = useReducedMotion();
  return (
    <motion.h2 className={className} initial="hidden" whileInView="shown" viewport={{ once: true, margin: "0px 0px -10% 0px" }}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className="block"
            variants={{
              hidden: reduce ? { opacity: 0 } : { transform: "translateY(105%)" },
              shown: reduce ? { opacity: 1 } : { transform: "translateY(0%)" },
            }}
            transition={{ duration: reduce ? 0.3 : 1, ease: EASE_OUT, delay: i * 0.08 }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
};

const MARQUEE = ["AI receptionists", "Automation", "Websites", "Brand identity", "Voice agents", "Custom AI"];
/** the band sets each service in its own typeface, sized so they all read about the same height */
const MARQUEE_TYPE = [
  "font-condensed font-black uppercase text-[2.8rem] sm:text-[4.6rem]",
  "font-editorial italic text-[2.9rem] sm:text-[4.8rem]",
  "font-sans font-bold tracking-[-0.04em] text-[2.3rem] sm:text-[3.8rem]",
  "font-mono font-medium uppercase tracking-[-0.02em] text-[1.9rem] sm:text-[3.1rem]",
  "font-['Caveat'] font-bold text-[3rem] sm:text-[5rem]",
  "font-black uppercase tracking-[-0.02em] text-[2.1rem] sm:text-[3.5rem] [font-stretch:125%] [font-variation-settings:'wdth'_125]",
];

const ServicesPage = () => {
  const reduce = useReducedMotion();
  const formId = useId();
  const [scrolled, setScrolled] = useState(false);
  // the colour scheme: remembered per browser, applied as CSS variables on the page
  const [themeId, setThemeId] = useState(loadThemeId);
  const theme = themeById(themeId);
  const pickTheme = (id: string) => {
    setThemeId(id);
    saveThemeId(id);
  };
  useEffect(() => {
    window.dispatchEvent(new Event(THEME_CHANGE));
  }, [themeId]);

  useEffect(() => {
    // the nav draws its bottom line once the page has moved
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const prevScroll = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    return () => {
      root.style.scrollBehavior = prevScroll;
    };
  }, []);

  /** an in-page jump: smooth unless motion is reduced */
  const jump = (id: string) => (e: MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  };

  useEffect(() => {
    const prev = document.title;
    document.title = "AI receptionists and websites · Shajith Sasikumar";
    // land on a section when linked to one (e.g. /services#training), otherwise at the top
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div className="svc relative min-h-screen overflow-x-clip bg-svc-bg text-svc-text selection:bg-svc-accent/20" style={themeVars(theme) as CSSProperties}>
      <ThemePicker value={theme.id} onChange={pickTheme} />
      {/* the one nav: sticky, light and see-through, the same on the hero and below it */}
      <header data-svc-fade className={`fixed inset-x-0 top-0 z-30 border-b bg-svc-bg/70 backdrop-blur-md transition-[border-color,background-color] duration-300 ${scrolled ? "border-svc-border" : "border-transparent"}`}>
        <div className={`${shell} flex items-center justify-between gap-4 py-3`}>
          <Link to="/" aria-label="Shajith Sasikumar, back to the 3D room" className={`font-unbounded rounded-md text-[22px] font-bold leading-none tracking-[-0.03em] text-svc-text ${focusRing}`}>
            Shajith<span className="text-svc-accent-text">.</span>
          </Link>
          <nav aria-label="On this page" className="hidden items-center gap-8 text-[15px] font-medium text-svc-secondary md:flex">
            {[
              ["#work", "Work"],
              ["#build", "Services"],
              ["#process", "Process"],
              ["#contact", "Contact"],
            ].map(([href, l]) => (
              <a key={href} href={href} onClick={jump(href.slice(1))} className={`inline-flex min-h-[44px] items-center rounded-sm transition-colors hover:text-svc-text ${focusRing}`}>
                {l}
              </a>
            ))}
          </nav>
          <a href="#contact" onClick={jump("contact")} className={`${btnPrimary} min-h-[44px] px-5 text-[15px]`}>
            Start a project
          </a>
        </div>
      </header>

      <main className="relative z-10">
        <Hero />

        {/* the band: what I build, pushed along by the scroll; it loops for ever */}
        <div className="bg-svc-navy py-6 sm:py-8">
          <Marquee>
            {MARQUEE.map((m, i) => (
              <span key={m} className="flex items-center leading-none text-svc-band-text">
                <span className={MARQUEE_TYPE[i]}>{m}</span>
                <span className="mx-6 text-[1.6rem] text-svc-band-text/50 sm:mx-10 sm:text-[2.6rem]" aria-hidden="true">
                  ✳
                </span>
              </span>
            ))}
          </Marquee>
        </div>

        <SectionDivider n="01" label="Selected work" />
        {/* proof first */}
        <section id="work" className={`${shell} scroll-mt-20 pb-4 pt-4 sm:pb-6 sm:pt-6`}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
            <div className="relative isolate">
              <Rings />
              <p className={eyebrow}>(01) Selected work</p>
              <RevealOnView
                className={`mt-4 ${h2}`}
                lines={[
                  "Built end to end,",
                  <span key="b" className={accentWord}>
                    by me.
                  </span>,
                ]}
              />
            </div>
            <p className={`max-w-[38ch] ${body}`}>Each one with a recording of it in use and a write-up of how it works.</p>
          </div>
          <WorkList />
        </section>

        <SectionDivider n="02" label="Game collection" />
        {/* every game I've built, playable on a pocket handheld */}
        <section id="games" className={`${shell} scroll-mt-20 pb-4 pt-4 sm:pb-6 sm:pt-6`}>
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
            <div className="relative isolate">
              <Rings />
              <p className={eyebrow}>(02) Game collection</p>
              <RevealOnView
                className={`mt-4 ${h2}`}
                lines={[
                  "Games I built,",
                  <span key="p" className={accentWord}>
                    play them here.
                  </span>,
                ]}
              />
              <p className={`mt-6 max-w-[40ch] ${body}`}>
                Nine games, from a full platformer to NBA trivia, all on one handheld. Pick a cartridge on the bottom screen and press A.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {["Platformer", "Puzzle", "Sports trivia", "Casino", "Strategy", "Arcade"].map((t) => (
                  <li key={t} className="rounded-full bg-svc-tint px-3 py-1 text-[13px] font-medium text-svc-accent-text">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <GamePocket />
          </div>
        </section>

        <SectionDivider n="03" label="Services" />
        <ServicesTrack />

        <SectionDivider n="04" label="Process" />

        <section id="process" className={`${shell} scroll-mt-20 pb-4 pt-4 sm:pb-6 sm:pt-6`}>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className={eyebrow}>(04) Process</p>
              <RevealOnView
                className={`mt-4 ${h2}`}
                lines={[
                  "How a project",
                  <span key="r" className={accentWord}>
                    runs.
                  </span>,
                ]}
              />
              <p className={`mt-6 max-w-[34ch] ${body}`}>You know what you're getting and what it costs before anything is built.</p>
            </div>
            <Process />
          </div>
        </section>

        <SectionDivider n="05" label="Who you'd work with" />
        {/* who you'd be working with */}
        <section className="border-y border-svc-border bg-svc-tint/40">
          <div className={`${shell} ${section}`}>
            <p className={eyebrow}>(05) Who you'd work with</p>
            <p className={`mt-4 max-w-[18ch] ${h2}`}>
              The person you brief is the person who <span className={accentWord}>builds it.</span>
            </p>
            <div className="mt-12 grid gap-4 sm:grid-cols-3 sm:gap-5">
              {[
                ["Shajith Sasikumar", "Electrical Engineering + Ivey HBA, Western University"],
                ["Based in", "Toronto, Ontario, working with businesses anywhere"],
                ["Every project", "Planned, built, tested and supported by me, not handed to a team"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-[20px] border border-svc-border bg-svc-surface p-6 shadow-svc-card sm:p-7">
                  <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-muted">{k}</p>
                  <p className="mt-3 text-[19px] font-medium leading-[1.45] text-svc-text">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <SectionDivider n="06" label="Additional" />
        {/* tutoring: a different audience. The pitch on the left, its own site live on the right */}
        <section id="training" className="mx-auto w-full max-w-[1560px] scroll-mt-20 px-5 pb-4 pt-4 sm:px-8 sm:pb-6 sm:pt-6">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(340px,4fr)_minmax(0,9fr)] lg:gap-8">
            <div className={`${card} p-7 sm:p-10`}>
              <p className={eyebrow}>(06) Also · {training.name}</p>
              <h2 className="font-unbounded mt-4 text-[1.9rem] font-bold leading-[1.08] tracking-[-0.03em] text-svc-text sm:text-[2.4rem]">
                1-on-1 tutoring, <span className={accentWord}>first session free.</span>
              </h2>
              <p className={`mt-5 ${body}`}>{training.intro}</p>
              <p className="mt-4 text-base leading-[1.6] text-svc-muted">{training.subjects.map((s) => s.name).join(" · ")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={bookHref} className={btnPrimary}>
                  <Mail className="h-4 w-4" aria-hidden="true" /> Book a free session
                </a>
                <a href={`tel:${training.tel}`} className={btnSecondary}>
                  <Phone className="h-4 w-4" aria-hidden="true" /> {training.phone}
                </a>
              </div>
            </div>
            {/* the tutoring site itself, live: scroll and click around in it */}
            <LiveSite url={training.site} title={`${training.name} website, live preview`} />
          </div>
        </section>

        <SectionDivider n="07" label="Contact" />
        {/* the close: a note to finish and send */}
        <section id="contact" className="scroll-mt-20">
          <div className={`${shell} grid gap-12 pb-20 pt-4 sm:pb-28 sm:pt-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16`}>
            <div className="relative isolate">
              <Rings />
              <p className={eyebrow}>(07) Contact</p>
              <h2 className={`mt-4 ${h2}`}>
                Write me a <span className={accentWord}>note.</span>
              </h2>
              <p className={`mt-6 max-w-[36ch] ${body}`}>Say it your way and send it from here. It comes straight to my inbox, and I reply myself.</p>
              <ul className="mt-8 flex gap-6 text-base">
                {[
                  { href: profile.linkedin, icon: Linkedin, l: "LinkedIn" },
                  { href: profile.github, icon: Github, l: "GitHub" },
                ].map((c) => (
                  <li key={c.l}>
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[44px] items-center gap-2 font-medium text-svc-secondary transition-colors hover:text-svc-accent-text ${focusRing}`}>
                      <c.icon className="h-4 w-4" aria-hidden="true" /> {c.l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <ContactLetter />
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-svc-border bg-svc-bg">
        <div className={`${shell} flex flex-wrap items-center justify-between gap-3 py-6 text-[15px] text-svc-muted`}>
          <p>Shajith Sasikumar · Toronto, Ontario · {new Date().getFullYear()}</p>
          <Link to="/" className={`inline-flex min-h-[44px] items-center rounded-sm font-medium text-svc-secondary transition-colors hover:text-svc-accent-text ${focusRing}`}>
            Back to the 3D room
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default ServicesPage;

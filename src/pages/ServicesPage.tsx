import { useEffect, useId, useState, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Github, Linkedin, Mail, Phone } from "lucide-react";
import { profile, training } from "@/data/portfolio";
import { ContactLetter } from "@/components/services/landing/ContactLetter";
import { LiveSite } from "@/components/services/landing/LiveSite";
import { Hero } from "@/components/services/landing/Hero";
import { WorkList } from "@/components/services/landing/WorkList";
import { ServicesTrack } from "@/components/services/landing/ServicesTrack";
import { Process } from "@/components/services/landing/Process";
import { EASE_OUT, Magnetic, Marquee } from "@/components/services/landing/motion";

/*
 * What I build, for the small businesses I build it for: the services landing page. Clicking the
 * desk chair in the 3D room sits you down here, so the first screen is the desk seen from the chair
 * The first screen is cream and orange in one typeface, with the room live on a monitor: click it to
 * step inside. The rest of the page is dark.
 *
 * Its moments, one per section and each about the thing it sells: the clock headline and a live
 * call card; a marquee pushed by the scroll; the work list whose recordings follow the cursor; the
 * services as a pinned sideways track, each panel showing its service working; a process line that
 * draws itself; and a close with a magnetic button. Everything below the first screen sits on a
 * solid ground. Every claim is the site's own (projects from their write-ups). Under reduced motion
 * each piece rests in its finished state.
 */

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb35c]";
const shell = "mx-auto w-full max-w-[1320px] px-5 sm:px-10";
const label = "font-mono text-[11px] uppercase tracking-[0.16em] text-white/45";
const h2 = "text-[2.2rem] font-medium leading-[1] tracking-[-0.04em] text-white sm:text-[3.4rem]";
const serif = "font-editorial font-normal italic";

const bookHref = `mailto:${profile.email}?subject=${encodeURIComponent(`${training.name}: free first session`)}&body=${encodeURIComponent(
  "Hi Shajith,\n\nI'd like to book a free first session.\n\nStudent's grade:\nSubject:\nWhat's been hard:\nIn person or online:\n\nThanks.",
)}`;


/** a headline whose lines rise into place the first time it scrolls into view */
const RevealOnView = ({ lines, className }: { lines: ReactNode[]; className: string }) => {
  const reduce = useReducedMotion();
  return (
    <h2 className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className="block"
            initial={reduce ? { opacity: 0 } : { transform: "translateY(105%)" }}
            whileInView={reduce ? { opacity: 1 } : { transform: "translateY(0%)" }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: reduce ? 0.3 : 1, ease: EASE_OUT, delay: i * 0.08 }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </h2>
  );
};

const MARQUEE = ["AI receptionists", "Automation", "Websites", "Brand identity", "Voice agents", "Custom AI"];

const ServicesPage = () => {
  const reduce = useReducedMotion();
  const formId = useId();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // the hero has its own top bar, so the site header only comes in once the hero has scrolled away
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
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
    <div className="relative min-h-screen overflow-x-clip bg-[#0a0a0b] text-white selection:bg-[#ffb35c]/30">

      <header className={`fixed inset-x-0 top-0 z-30 border-b border-white/[0.06] bg-[#0a0a0b]/85 backdrop-blur-md transition-[transform,visibility] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${scrolled ? "visible translate-y-0" : "invisible -translate-y-full"}`}>
        <div className={`${shell} flex items-center justify-between gap-4 py-3`}>
          <Link to="/" className={`inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm text-white/75 transition-colors hover:text-white ${focusRing}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Shajith Sasikumar
          </Link>
          <nav aria-label="On this page" className="hidden items-center gap-8 text-[15px] text-white/80 md:flex">
            {[
              ["#work", "Work"],
              ["#build", "Services"],
              ["#process", "Process"],
              ["#contact", "Contact"],
            ].map(([href, l]) => (
              <a key={href} href={href} onClick={jump(href.slice(1))} className={`inline-flex min-h-[44px] items-center rounded-sm transition-colors hover:text-white ${focusRing}`}>
                {l}
              </a>
            ))}
          </nav>
          <a href="#contact" onClick={jump("contact")} className={`inline-flex min-h-[40px] items-center rounded-full bg-white px-4 text-sm font-semibold text-[#0a0a0b] transition-colors duration-150 hover:bg-[#ffb35c] ${focusRing}`}>
            Start a project
          </a>
        </div>
      </header>

      <main className="relative z-10">
        <Hero jump={jump} />

        <div className="bg-[#0a0a0b]">
          {/* the band: what I build, black and gold, pushed along by the scroll; it loops for ever */}
          <div className="border-y border-white/[0.06] py-6 sm:py-8">
            <Marquee>
              {MARQUEE.map((m, i) => (
                <span key={m} className="flex items-center text-[2.4rem] font-medium tracking-[-0.04em] sm:text-[4.2rem]">
                  <span className={i % 2 ? `${serif} text-white/45` : "text-white"}>{m}</span>
                  <span className="mx-6 text-[#ffb35c] sm:mx-10" aria-hidden="true">
                    ✳
                  </span>
                </span>
              ))}
            </Marquee>
          </div>
          {/* proof first */}
          <section id="work" className={`${shell} scroll-mt-16 py-24 sm:py-32`}>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6 sm:mb-16">
              <div>
                <p className={label}>(01) Selected work</p>
                <RevealOnView
                  className={`mt-3 ${h2}`}
                  lines={[
                    "Built end to end,",
                    <span key="b" className={`${serif} text-white/70`}>
                      by me.
                    </span>,
                  ]}
                />
              </div>
              <p className="max-w-[38ch] text-[15px] leading-relaxed text-white/55">Each one with a recording of it in use and a write-up of how it works.</p>
            </div>
            <WorkList />
          </section>

          <ServicesTrack />

          <section id="process" className={`${shell} scroll-mt-16 py-24 sm:py-32`}>
            <div className="grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <p className={label}>(03) Process</p>
                <RevealOnView
                  className={`mt-3 ${h2}`}
                  lines={[
                    "How a project",
                    <span key="r" className={`${serif} text-white/70`}>
                      runs.
                    </span>,
                  ]}
                />
                <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-white/55">You know what you're getting and what it costs before anything is built.</p>
              </div>
              <Process />
            </div>
          </section>

          {/* who you'd be working with */}
          <section className="border-y border-white/[0.06]">
            <div className={`${shell} py-24 sm:py-32`}>
              <p className={label}>(04) Who you'd work with</p>
              <p className="mt-8 max-w-[22ch] text-[2.1rem] font-medium leading-[1.08] tracking-[-0.035em] text-white sm:text-[3.6rem]">
                The person you brief is the person who <span className={`${serif} text-[#ffb35c]`}>builds it.</span>
              </p>
              <div className="mt-12 grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-3">
                {[
                  ["Shajith Sasikumar", "Electrical Engineering + Ivey HBA, Western University"],
                  ["Based in", "Toronto, Ontario, working with businesses anywhere"],
                  ["Every project", "Planned, built, tested and supported by me, not handed to a team"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className={label}>{k}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/75">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* tutoring: a different audience. The pitch on the left, its own site live on the right */}
          <section id="training" className={`${shell} scroll-mt-16 py-24 sm:py-28`}>
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
              <div className="rounded-[28px] border border-white/[0.08] bg-[#111214] p-7 sm:p-10">
                <p className={label}>(05) Also · {training.name}</p>
                <h2 className="mt-3 text-[1.9rem] font-medium leading-[1.05] tracking-[-0.035em] text-white sm:text-[2.4rem]">
                  1-on-1 tutoring, <span className={`${serif} text-white/70`}>first session free.</span>
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-white/70">{training.intro}</p>
                <p className="mt-4 text-sm leading-relaxed text-white/55">{training.subjects.map((s) => s.name).join(" · ")}</p>
                <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a href={bookHref} className={`inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06] ${focusRing}`}>
                    <Mail className="h-4 w-4" aria-hidden="true" /> Book a free session
                  </a>
                  <a href={`tel:${training.tel}`} className={`inline-flex min-h-[44px] items-center gap-2 text-sm text-white/75 transition-colors hover:text-white ${focusRing}`}>
                    <Phone className="h-4 w-4" aria-hidden="true" /> {training.phone}
                  </a>
                </div>
              </div>
              {/* the tutoring site itself, live: scroll and click around in it */}
              <LiveSite url={training.site} title={`${training.name} website, live preview`} />
            </div>
          </section>

          {/* the close: a note to finish and send */}
          <section id="contact" className="scroll-mt-16 border-t border-white/[0.06]">
            <div className={`${shell} grid gap-12 py-24 sm:py-28 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16`}>
              <div>
                <p className={label}>(06) Contact</p>
                <h2 className="mt-3 text-[2.2rem] font-medium leading-[1.02] tracking-[-0.04em] text-white sm:text-[3.2rem]">Fill in the blanks.</h2>
                <p className="mt-5 max-w-[36ch] text-base leading-relaxed text-white/65">Finish the note and send it. It opens already written in your email, and I reply myself.</p>
                <ul className="mt-8 flex gap-6 text-sm">
                  {[
                    { href: profile.linkedin, icon: Linkedin, l: "LinkedIn" },
                    { href: profile.github, icon: Github, l: "GitHub" },
                  ].map((c) => (
                    <li key={c.l}>
                      <a href={c.href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[44px] items-center gap-2 text-white/65 transition-colors hover:text-white ${focusRing}`}>
                        <c.icon className="h-4 w-4" aria-hidden="true" /> {c.l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <ContactLetter />
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] bg-[#0a0a0b]">
        <div className={`${shell} flex flex-wrap items-center justify-between gap-3 py-6 text-sm text-white/55`}>
          <p>Shajith Sasikumar · Toronto, Ontario · {new Date().getFullYear()}</p>
          <Link to="/" className={`inline-flex min-h-[44px] items-center rounded-sm transition-colors hover:text-white ${focusRing}`}>
            Back to the 3D room
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default ServicesPage;

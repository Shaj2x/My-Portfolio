import { useEffect, useId, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Github, Linkedin, Mail, Phone } from "lucide-react";
import { profile, training } from "@/data/portfolio";
import { StartProject } from "@/components/ServicesShowcase";
import DeskBackdrop from "@/components/services/DeskBackdrop";
import { Hero } from "@/components/services/landing/Hero";
import { WorkList } from "@/components/services/landing/WorkList";
import { ServicesTrack } from "@/components/services/landing/ServicesTrack";
import { Process } from "@/components/services/landing/Process";

/*
 * What I build, for the small businesses I build it for: the services landing page. Clicking the
 * desk chair in the 3D room sits you down here, so the first screen is the desk seen from the chair
 * (DeskBackdrop) with a headline written against the visitor's own clock.
 *
 * Deslopped with the Taste skill: the hero enters once, in about a second; the page has one dealt
 * moment (the services as pinned chapters, two screens); nothing else moves because the page
 * scrolled; no marquee, magnetic button, pointer follower or tilt; anything that keeps moving has a
 * pause button; numbers only on the steps that happen in order; hover is the plain layer (pictures
 * zoom inside their frames, buttons step and press, arrows move). Every claim is the site's own.
 */

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb35c]";
const shell = "mx-auto w-full max-w-[1320px] px-5 sm:px-10";
const label = "font-mono text-[11px] uppercase tracking-[0.16em] text-white/45";
const h2 = "text-[2.2rem] font-medium leading-[1] tracking-[-0.04em] text-white sm:text-[3.4rem]";
const serif = "font-editorial font-normal italic";

const bookHref = `mailto:${profile.email}?subject=${encodeURIComponent(`${training.name}: free first session`)}&body=${encodeURIComponent(
  "Hi Shajith,\n\nI'd like to book a free first session.\n\nStudent's grade:\nSubject:\nWhat's been hard:\nIn person or online:\n\nThanks.",
)}`;

/** a section heading in two parts, the second in the editorial italic */
const Title = ({ a, b, className = h2 }: { a: string; b: string; className?: string }) => (
  <h2 className={className}>
    {a} <span className={`${serif} text-white/70`}>{b}</span>
  </h2>
);

const ServicesPage = () => {
  const reduce = useReducedMotion();
  const formId = useId();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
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
      <DeskBackdrop />

      <header className={`fixed inset-x-0 top-0 z-30 transition-[background-color,border-color] duration-300 ${scrolled ? "border-b border-white/[0.06] bg-[#0a0a0b]/80 backdrop-blur-md" : "border-b border-transparent"}`}>
        <div className={`${shell} flex items-center justify-between gap-4 py-3`}>
          <Link to="/" className={`inline-flex min-h-[44px] items-center gap-2 rounded-md text-sm text-white/75 transition-colors hover:text-white ${focusRing}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Shajith Sasikumar
          </Link>
          <nav aria-label="On this page" className="hidden items-center gap-8 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55 md:flex">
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
          {/* proof first */}
          <section id="work" className={`${shell} scroll-mt-16 py-24 sm:py-32`}>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6 sm:mb-16">
              <div>
                <p className={label}>Selected work</p>
                <Title className={`mt-3 ${h2}`} a="Built end to end," b="by me." />
              </div>
              <p className="max-w-[38ch] text-[15px] leading-relaxed text-white/55">Each one with a recording of it in use and a write-up of how it works.</p>
            </div>
            <WorkList />
          </section>

          <ServicesTrack />

          <section id="process" className={`${shell} scroll-mt-16 py-24 sm:py-32`}>
            <div className="grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <p className={label}>Process</p>
                <Title className={`mt-3 ${h2}`} a="How a project" b="runs." />
                <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-white/55">You know what you're getting and what it costs before anything is built.</p>
              </div>
              <Process />
            </div>
          </section>

          {/* who you'd be working with */}
          <section className="border-y border-white/[0.06]">
            <div className={`${shell} py-24 sm:py-32`}>
              <p className={label}>Who you'd work with</p>
              <p className="mt-8 max-w-[22ch] text-[2.1rem] font-medium leading-[1.08] tracking-[-0.035em] text-white sm:text-[3.6rem]">
                The person you brief is the person who <span className={`${serif} text-[#ffb35c]`}>builds it.</span>
              </p>
              <div className="mt-12 grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-3">
                {[
                  ["Shajith Sasikumar", "Electrical Engineering + Ivey HBA, Western University"],
                  ["Based in", "London, Ontario, working with businesses anywhere"],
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

          {/* tutoring: a different audience, a quieter section */}
          <section id="training" className={`${shell} scroll-mt-16 py-24 sm:py-28`}>
            <div className="grid gap-10 rounded-[28px] border border-white/[0.08] bg-[#111214] p-7 sm:p-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
              <div>
                <p className={label}>Also · {training.name}</p>
                <h2 className="mt-3 text-[1.9rem] font-medium leading-[1.05] tracking-[-0.035em] text-white sm:text-[2.6rem]">
                  1-on-1 tutoring, <span className={`${serif} text-white/70`}>first session free.</span>
                </h2>
                <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-white/60">{training.intro}</p>
                <p className="mt-4 text-sm text-white/45">{training.subjects.map((s) => s.name).join(" · ")}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
                <a href={bookHref} className={`inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06] ${focusRing}`}>
                  <Mail className="h-4 w-4" aria-hidden="true" /> Book a free session
                </a>
                <a href={`tel:${training.tel}`} className={`inline-flex min-h-[44px] items-center gap-2 text-sm text-white/70 transition-colors hover:text-white ${focusRing}`}>
                  <Phone className="h-4 w-4" aria-hidden="true" /> {training.phone}
                </a>
                <a href={training.site} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm text-white/50 transition-colors hover:text-white ${focusRing}`}>
                  Website <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* the close */}
          <section id="contact" className="scroll-mt-16 border-t border-white/[0.06]">
            <div className={`${shell} py-24 sm:py-32`}>
              <p className={label}>Contact</p>
              <h2 className="mt-6 text-[3rem] font-medium leading-[0.95] tracking-[-0.05em] text-white sm:text-[5.5rem] lg:text-[7.5rem]">
                Let's build <span className={`${serif} text-[#ffb35c]`}>yours.</span>
              </h2>
              <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
                <div>
                  <p className="max-w-[40ch] text-base leading-relaxed text-white/65 sm:text-lg">Pick what you're interested in and add a line or two about your business. It opens in your email, addressed to me, and I reply myself.</p>
                  <div className="mt-8">
                    <a href={`mailto:${profile.email}`} className={`inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 px-5 text-[15px] text-white transition-[border-color,color,transform] duration-150 hover:-translate-y-px hover:border-[#ffb35c] hover:text-[#ffb35c] active:translate-y-0 active:scale-[0.97] ${focusRing}`}>
                      <Mail className="h-4 w-4" aria-hidden="true" /> {profile.email}
                    </a>
                  </div>
                  <ul className="mt-6 flex gap-6 text-sm">
                    {[
                      { href: profile.linkedin, icon: Linkedin, l: "LinkedIn" },
                      { href: profile.github, icon: Github, l: "GitHub" },
                    ].map((c) => (
                      <li key={c.l}>
                        <a href={c.href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[44px] items-center gap-2 text-white/60 transition-colors hover:text-white ${focusRing}`}>
                          <c.icon className="h-4 w-4" aria-hidden="true" /> {c.l}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <StartProject id={formId} variant="page" />
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] bg-[#0a0a0b]">
        <div className={`${shell} flex flex-wrap items-center justify-between gap-3 py-6 font-mono text-[11px] uppercase tracking-[0.14em] text-white/40`}>
          <p>Shajith Sasikumar · London, Ontario · {new Date().getFullYear()}</p>
          <Link to="/" className={`inline-flex min-h-[44px] items-center rounded-sm transition-colors hover:text-white ${focusRing}`}>
            Back to the 3D room
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default ServicesPage;

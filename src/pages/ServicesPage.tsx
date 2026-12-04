import { useEffect, useId, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Github, Linkedin, Mail, Phone } from "lucide-react";
import { profile, training } from "@/data/portfolio";
import { StartProject } from "@/components/ServicesShowcase";
import { Hero, primaryBtn, secondaryBtn } from "@/components/services/landing/Hero";
import { WorkList } from "@/components/services/landing/WorkList";
import { ServicesTrack } from "@/components/services/landing/ServicesTrack";
import { Process } from "@/components/services/landing/Process";

/*
 * What I build, for the small businesses I build it for: the services landing page. Clicking the
 * desk chair in the 3D room sits you down here.
 *
 * Set to the Taste skill's dealt system for a service business: Hanken Grotesk throughout (headlines
 * at 400, tight tracking; text 400, labels and buttons 500, sentence case), an off-white ground with
 * near-black ink and one green action, and one dark band (the services). One heading scale (h1 72,
 * h2 48, h3 28 at desktop), one primary and one secondary button, every heading naming its subject.
 * One dealt moment (the services as pinned chapters); nothing else moves on scroll. The desk from
 * the room sits framed beside the hero's text, never under it.
 */

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f6b3a]";
const shell = "mx-auto w-full max-w-[1320px] px-5 sm:px-10";
const label = "text-[13px] font-medium text-[#555]";
const h2 = "text-[1.9rem] font-normal leading-[1.08] tracking-[-0.03em] text-[#0a0a0a] sm:text-[3rem]";
const lede = "max-w-[46ch] text-base leading-relaxed text-[#2a2a2a] sm:text-lg";

const bookHref = `mailto:${profile.email}?subject=${encodeURIComponent(`${training.name}: free first session`)}&body=${encodeURIComponent(
  "Hi Shajith,\n\nI'd like to book a free first session.\n\nStudent's grade:\nSubject:\nWhat's been hard:\nIn person or online:\n\nThanks.",
)}`;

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

  // the page's own ground behind everything (the rest of the site is dark), and instant in-page jumps
  useEffect(() => {
    const root = document.documentElement;
    const prev = { scroll: root.style.scrollBehavior, bg: document.body.style.backgroundColor };
    root.style.scrollBehavior = "auto";
    document.body.style.backgroundColor = "#f8f8f8";
    return () => {
      root.style.scrollBehavior = prev.scroll;
      document.body.style.backgroundColor = prev.bg;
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
    <div className="relative min-h-screen overflow-x-clip bg-[#f8f8f8] font-hanken text-[#0a0a0a] antialiased selection:bg-[#1f6b3a]/20">
      <header className={`fixed inset-x-0 top-0 z-30 border-b transition-[background-color,border-color] duration-300 ${scrolled ? "border-[#e3e3e3] bg-[#f8f8f8]/90 backdrop-blur-md" : "border-transparent bg-[#f8f8f8]"}`}>
        <div className={`${shell} flex items-center justify-between gap-4 py-3`}>
          <Link to="/" className={`inline-flex min-h-[44px] items-center gap-2 rounded-md text-[15px] font-medium text-[#0a0a0a] ${focusRing}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Shajith Sasikumar
          </Link>
          <nav aria-label="On this page" className="hidden items-center gap-8 text-[15px] text-[#2a2a2a] md:flex">
            {[
              ["#work", "Work"],
              ["#build", "Services"],
              ["#process", "Process"],
              ["#training", "Tutoring"],
            ].map(([href, l]) => (
              <a
                key={href}
                href={href}
                onClick={jump(href.slice(1))}
                className={`inline-flex min-h-[44px] items-center rounded-sm bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[left_bottom_12px] bg-no-repeat transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] hover:text-[#0a0a0a] ${focusRing}`}
              >
                {l}
              </a>
            ))}
          </nav>
          <a href="#contact" onClick={jump("contact")} className={`${primaryBtn} min-h-[44px] px-5 text-[14px]`}>
            Start a project
          </a>
        </div>
      </header>

      <main className="relative">
        <Hero jump={jump} />

        <section id="work" className={`${shell} scroll-mt-16 py-24 sm:py-28`}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
            <div>
              <p className={label}>Built end to end, by me</p>
              <h2 className={`mt-3 ${h2}`}>Recent work</h2>
            </div>
            <p className="max-w-[40ch] text-[15px] leading-relaxed text-[#2a2a2a]">Each with a recording of it in use and a write-up of how it works.</p>
          </div>
          <WorkList />
        </section>

        <ServicesTrack />

        <section id="process" className={`${shell} scroll-mt-16 py-24 sm:py-28`}>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
            <div>
              <p className={label}>From brief to launch</p>
              <h2 className={`mt-3 ${h2}`}>How a project runs</h2>
              <p className={`mt-5 ${lede}`}>You know what you're getting and what it costs before anything is built.</p>
            </div>
            <Process />
          </div>
        </section>

        <section className="border-y border-[#e3e3e3] bg-[#eeeeee]">
          <div className={`${shell} grid gap-10 py-24 sm:py-28 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-end lg:gap-20`}>
            <div>
              <p className={label}>Who you'll work with</p>
              <h2 className={`mt-3 max-w-[18ch] ${h2}`}>The person you brief is the person who builds it</h2>
            </div>
            <dl className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1">
              {[
                ["Shajith Sasikumar", "Electrical Engineering + Ivey HBA, Western University"],
                ["Based in", "London, Ontario, working with businesses anywhere"],
                ["Every project", "Planned, built, tested and supported by me"],
              ].map(([k, v]) => (
                <div key={k} className="border-t border-[#d6d6d6] pt-4">
                  <dt className={label}>{k}</dt>
                  <dd className="mt-1.5 text-base leading-relaxed text-[#0a0a0a]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* tutoring: a different audience, a quieter section */}
        <section id="training" className={`${shell} scroll-mt-16 py-24 sm:py-28`}>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end lg:gap-20">
            <div>
              <p className={label}>Also · {training.name}</p>
              <h2 className={`mt-3 ${h2}`}>1-on-1 tutoring, first session free</h2>
              <p className={`mt-5 ${lede}`}>{training.intro}</p>
              <p className="mt-4 text-[15px] text-[#2a2a2a]">{training.subjects.map((s) => s.name).join(" · ")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <a href={bookHref} className={secondaryBtn}>
                <Mail className="h-4 w-4" aria-hidden="true" /> Book a free session
              </a>
              <a href={`tel:${training.tel}`} className={`inline-flex min-h-[48px] items-center gap-2 px-2 text-[15px] font-medium text-[#0a0a0a] ${focusRing}`}>
                <Phone className="h-4 w-4" aria-hidden="true" /> {training.phone}
              </a>
              <a href={training.site} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[48px] items-center gap-1.5 px-2 text-[15px] font-medium text-[#1f6b3a] ${focusRing}`}>
                Tutoring website <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-16 border-t border-[#e3e3e3]">
          <div className={`${shell} grid gap-12 py-24 sm:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20`}>
            <div>
              <p className={label}>Contact</p>
              <h2 className={`mt-3 ${h2}`}>Start a project</h2>
              <p className={`mt-5 ${lede}`}>Pick what you're interested in and add a line or two about your business. It opens in your email, addressed to me, and I reply myself.</p>
              <ul className="mt-8 grid gap-1 text-[15px]">
                {[
                  { href: `mailto:${profile.email}`, icon: Mail, l: profile.email },
                  { href: profile.linkedin, icon: Linkedin, l: "LinkedIn" },
                  { href: profile.github, icon: Github, l: "GitHub" },
                ].map((c) => (
                  <li key={c.l}>
                    <a
                      href={c.href}
                      target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-[44px] items-center gap-3 rounded-sm text-[#0a0a0a] underline-offset-4 hover:underline ${focusRing}`}
                    >
                      <c.icon className="h-4 w-4 text-[#555]" aria-hidden="true" /> {c.l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <StartProject id={formId} variant="page" />
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e3e3e3]">
        <div className={`${shell} flex flex-wrap items-center justify-between gap-3 py-6 text-[14px] text-[#555]`}>
          <p>Shajith Sasikumar · London, Ontario · {new Date().getFullYear()}</p>
          <Link to="/" className={`inline-flex min-h-[44px] items-center rounded-sm text-[#0a0a0a] underline-offset-4 hover:underline ${focusRing}`}>
            Back to the 3D room
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default ServicesPage;

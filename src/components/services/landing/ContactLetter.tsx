import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { profile } from "@/data/portfolio";
import { btnPrimary, card, focusRing } from "./ui";

/*
 * The brief as a note you finish: a few short sentences to me with blanks to fill (your name, your
 * business, what you'd like help with, the short version). One button sends it with Gmail, already
 * written; quieter links open your own email app or copy my address. Nothing is sent from the page.
 */

const NEEDS = ["an AI receptionist", "a website", "automating admin", "a voice agent", "a brand", "something custom"];

const blank =
  "mx-1 inline-block min-w-[9ch] border-0 border-b-2 border-svc-border bg-transparent px-1 pb-0.5 font-semibold text-svc-accent placeholder:font-normal placeholder:text-svc-muted outline-none transition-colors focus:border-svc-accent";

export const ContactLetter = () => {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [more, setMore] = useState("");
  const [copied, setCopied] = useState(false);

  const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
  const subject = needs.length ? `Project: ${list(needs)}` : "Starting a project";
  const body = [
    "Hi Shajith,",
    "",
    `I'm ${name.trim() || "___"}, and I run ${business.trim() || "___"}.`,
    needs.length ? `I'd love help with ${list(needs)}.` : "",
    more.trim(),
    "",
    "Thanks!",
  ]
    .filter((l, i, all) => l !== "" || all[i - 1] !== "")
    .join("\n");
  const q = encodeURIComponent;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${q(profile.email)}&su=${q(subject)}&body=${q(body)}`;
  const mailto = `mailto:${profile.email}?subject=${q(subject)}&body=${q(body)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // the address is on the page to select by hand
    }
  };

  return (
    <div className={`${card} p-6 sm:p-10`}>
      <div className="text-[1.25rem] leading-[2.1] text-svc-text sm:text-[1.5rem] sm:leading-[2]">
        <p>Hi Shajith,</p>
        <p className="mt-2">
          I'm
          <input aria-label="Your name" className={blank} value={name} onChange={(e) => setName(e.target.value)} placeholder="your name" autoComplete="name" size={Math.max(8, name.length)} />,
          and I run
          <input aria-label="Your business" className={blank} value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="a dental clinic" size={Math.max(12, business.length)} />.
        </p>
        <fieldset className="mt-2">
          <legend className="float-left mr-2">I'd love help with</legend>
          <span className="inline-flex flex-wrap gap-2 align-middle">
            {NEEDS.map((n) => {
              const on = needs.includes(n);
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setNeeds((xs) => (on ? xs.filter((x) => x !== n) : [...xs, n]))}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-[15px] font-medium leading-none transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96] ${focusRing} ${
                    on ? "border-svc-accent bg-svc-accent text-white" : "border-svc-border bg-svc-surface text-svc-secondary hover:border-svc-accent/50 hover:text-svc-accent"
                  }`}
                >
                  {on && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  {n}
                </button>
              );
            })}
          </span>
        </fieldset>
        <label className="mt-4 block">
          <span>The short version:</span>
          <textarea
            className="mt-2 block min-h-[84px] w-full resize-y rounded-xl border border-svc-border bg-svc-bg px-4 py-3 text-base leading-[1.6] text-svc-text placeholder:text-svc-muted outline-none transition-colors focus:border-svc-accent"
            value={more}
            onChange={(e) => setMore(e.target.value)}
            placeholder="We miss calls after 5 and lose bookings. Ideally live in a month."
          />
        </label>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-svc-border pt-6">
        <a
          href={gmail}
          target="_blank"
          rel="noopener noreferrer"
          className={`group ${btnPrimary} min-h-[52px] pr-2`}
        >
          Send it with Gmail
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition-transform duration-200 group-hover:rotate-45">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] font-medium text-svc-secondary">
          <a href={mailto} className={`inline-flex min-h-[44px] items-center underline-offset-4 hover:text-svc-accent hover:underline ${focusRing}`}>
            or use your email app
          </a>
          <button type="button" onClick={copy} className={`inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 hover:text-svc-accent hover:underline ${focusRing}`}>
            {copied ? <Check className="h-4 w-4 text-svc-accent" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied" : profile.email}
          </button>
        </div>
      </div>
    </div>
  );
};

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { profile } from "@/data/portfolio";
import { btnPrimary, card, focusRing } from "./ui";

/*
 * A plain email you write yourself: who you are, a subject, and a message in your own words. The
 * topic chips are optional shortcuts that fill the subject while it's still empty. One button opens
 * the email in Gmail, ready to send; quieter links open your own email app or copy my address.
 * Nothing is sent from the page.
 */

const TOPICS = ["An AI receptionist", "A website", "Automating admin", "A voice agent", "A brand", "Something custom"];

const field =
  "mt-2 block w-full rounded-xl border border-svc-border bg-svc-bg px-4 py-3 text-base leading-[1.5] text-svc-text placeholder:text-svc-muted outline-none transition-colors focus:border-svc-accent focus:bg-svc-surface";
const label = "text-[15px] font-semibold text-svc-text";

export const ContactLetter = () => {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const who = [name.trim(), business.trim()].filter(Boolean).join(", ");
  const body = [message.trim(), who ? `\n${who}` : ""].filter(Boolean).join("\n");
  const q = encodeURIComponent;
  const su = subject.trim() || "Hello";
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${q(profile.email)}&su=${q(su)}&body=${q(body)}`;
  const mailto = `mailto:${profile.email}?subject=${q(su)}&body=${q(body)}`;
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
      <p className="text-[15px] text-svc-secondary">
        To <span className="font-semibold text-svc-text">{profile.email}</span>
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Your name</span>
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Lee" autoComplete="name" />
        </label>
        <label className="block">
          <span className={label}>
            Business <span className="font-normal text-svc-muted">(optional)</span>
          </span>
          <input className={field} value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Lee Family Dental" autoComplete="organization" />
        </label>
      </div>

      <label className="mt-5 block">
        <span className={label}>Subject</span>
        <input className={field} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="What it's about" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick subjects">
        {TOPICS.map((t) => {
          const on = subject === t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => setSubject(on ? "" : t)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-[14px] font-medium leading-none transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96] ${focusRing} ${
                on ? "border-svc-accent bg-svc-accent text-white" : "border-svc-border bg-svc-surface text-svc-secondary hover:border-svc-accent/50 hover:text-svc-accent"
              }`}
            >
              {on && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              {t}
            </button>
          );
        })}
      </div>

      <label className="mt-5 block">
        <span className={label}>Message</span>
        <textarea
          className={`${field} min-h-[180px] resize-y`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write whatever you like: what your business does, what's slowing you down, and when you'd like it done."
        />
      </label>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-svc-border pt-6">
        <a href={gmail} target="_blank" rel="noopener noreferrer" className={`group ${btnPrimary} min-h-[52px] pr-2`}>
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
            {copied ? "Copied" : "Copy my address"}
          </button>
        </div>
      </div>
    </div>
  );
};

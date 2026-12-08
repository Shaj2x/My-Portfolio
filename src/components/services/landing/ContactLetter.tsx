import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Loader2, Send } from "lucide-react";
import { profile } from "@/data/portfolio";
import { btnPrimary, btnSecondary, card, focusRing } from "./ui";

/*
 * An email you write yourself and send from the page: your name and address, a subject (quick-pick
 * topics fill it in), and a message in your own words. It posts to Formspree, which forwards it to
 * me with your address as the reply-to. If Formspree isn't set up, or a send fails, the same email
 * opens in Gmail instead; quieter links open your own email app or copy my address.
 */

const TOPICS = ["An AI receptionist", "A website", "Automating admin", "A voice agent", "A brand", "Something custom"];

const field =
  "mt-2 block w-full rounded-xl border border-svc-border bg-svc-bg px-4 py-3 text-base leading-[1.5] text-svc-text placeholder:text-svc-muted outline-none transition-colors focus:border-svc-accent focus:bg-svc-surface";
const label = "text-[15px] font-semibold text-svc-text";

type Status = "idle" | "sending" | "sent" | "error";

export const ContactLetter = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [business, setBusiness] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [copied, setCopied] = useState(false);

  const su = subject.trim() || "Hello";
  const who = [name.trim(), business.trim(), email.trim()].filter(Boolean).join(", ");
  const body = [message.trim(), who ? `\n${who}` : ""].filter(Boolean).join("\n");
  const q = encodeURIComponent;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${q(profile.email)}&su=${q(su)}&body=${q(body)}`;
  const mailto = `mailto:${profile.email}?subject=${q(su)}&body=${q(body)}`;

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile.formspreeId) {
      window.open(gmail, "_blank", "noopener,noreferrer");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${profile.formspreeId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), business: business.trim(), _subject: su, message: message.trim() }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // the address is on the page to select by hand
    }
  };

  if (status === "sent") {
    return (
      <div className={`${card} p-6 sm:p-10`} role="status">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-svc-tint text-svc-accent-text">
          <Check className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="font-unbounded mt-6 text-[1.8rem] font-bold leading-[1.1] tracking-[-0.03em] text-svc-text">
          Sent. <span className="text-svc-accent-text">Thanks{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}.</span>
        </p>
        <p className="mt-3 text-base leading-[1.6] text-svc-secondary">
          Your message is in my inbox. I'll reply to {email.trim() || "you"} myself, usually within a day or two.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubject("");
            setMessage("");
            setStatus("idle");
          }}
          className={`${btnSecondary} mt-8`}
        >
          Write another
        </button>
      </div>
    );
  }

  const sending = status === "sending";
  return (
    <form onSubmit={send} className={`${card} p-6 sm:p-10`}>
      <p className="text-[15px] text-svc-secondary">
        To <span className="font-semibold text-svc-text">Shajith Sasikumar</span>
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Your name</span>
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Lee" autoComplete="name" required />
        </label>
        <label className="block">
          <span className={label}>Your email</span>
          <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@leedental.ca" autoComplete="email" required />
        </label>
      </div>
      <label className="mt-5 block">
        <span className={label}>
          Business <span className="font-normal text-svc-muted">(optional)</span>
        </span>
        <input className={field} value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Lee Family Dental" autoComplete="organization" />
      </label>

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
                on ? "border-svc-accent bg-svc-accent text-svc-on-accent" : "border-svc-border bg-svc-surface text-svc-secondary hover:border-svc-accent/50 hover:text-svc-accent-text"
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
          required
        />
      </label>

      {status === "error" && (
        <p className="mt-5 rounded-xl border border-svc-border bg-svc-bg px-4 py-3 text-[15px] leading-[1.5] text-svc-text" role="alert">
          That didn't go through.{" "}
          <a href={gmail} target="_blank" rel="noopener noreferrer" className={`font-semibold text-svc-accent-text underline underline-offset-4 ${focusRing}`}>
            Send the same email with Gmail
          </a>{" "}
          instead, or try again.
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-svc-border pt-6">
        <button type="submit" disabled={sending} className={`group ${btnPrimary} min-h-[52px] pr-2 disabled:cursor-wait disabled:opacity-80`}>
          {profile.formspreeId ? (sending ? "Sending…" : "Send message") : "Send it with Gmail"}
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5">
            {sending ? (
              <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
            ) : profile.formspreeId ? (
              <Send className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </button>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] font-medium text-svc-secondary">
          <a href={mailto} className={`inline-flex min-h-[44px] items-center underline-offset-4 hover:text-svc-accent-text hover:underline ${focusRing}`}>
            or use your email app
          </a>
          <button type="button" onClick={copy} className={`inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 hover:text-svc-accent-text hover:underline ${focusRing}`}>
            {copied ? <Check className="h-4 w-4 text-svc-accent-text" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy my address"}
          </button>
        </div>
      </div>
    </form>
  );
};

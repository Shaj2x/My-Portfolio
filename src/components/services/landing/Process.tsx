/*
 * How a project runs: four steps in order, on one line. These are the page's only numbers, because
 * they're the only things that happen in sequence. It doesn't animate (Taste: outside the dealt
 * moment, nothing moves because the page scrolled).
 */

const STEPS = [
  { title: "Send a short brief", text: "What your business does and what's slowing you down. A few lines is enough; the form below sends it straight to me.", when: "Day 1" },
  { title: "Get a plan and a quote", text: "I reply with what I'd build, how long it takes and what it costs, so you know before any work starts.", when: "Within a few days" },
  { title: "Build, with you in the loop", text: "You see it working early and often, on your own calls and with your own customers.", when: "While it's built" },
  { title: "It goes live, then it's yours", text: "I set it up, test it with you, and hand over the logins and a short guide.", when: "Launch" },
] as const;

export const Process = () => (
  <ol className="relative ml-2 sm:ml-4">
    <span className="absolute left-0 top-2 h-[calc(100%-1rem)] w-px bg-white/15" aria-hidden="true" />
    {STEPS.map((s, i) => (
      <li key={s.title} className="relative grid gap-3 pb-14 pl-10 last:pb-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:gap-10 sm:pl-16">
        <span className="absolute left-[-6px] top-2 h-[13px] w-[13px] rounded-full border border-[#ffb35c] bg-[#0a0a0b]" aria-hidden="true" />
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#ffb35c]">
            {String(i + 1).padStart(2, "0")} · {s.when}
          </p>
          <p className="mt-2 text-[1.6rem] font-medium leading-[1.1] tracking-[-0.03em] text-white sm:text-[2rem]">{s.title}</p>
        </div>
        <p className="max-w-[50ch] text-base leading-relaxed text-white/65 sm:pt-7">{s.text}</p>
      </li>
    ))}
  </ol>
);

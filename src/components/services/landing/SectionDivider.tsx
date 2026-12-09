import { shell } from "./ui";

/*
 * A quiet marker between two parts of the page: a hairline across the content column with the next
 * section's number and name in a small pill at its centre, and a tiny set of the hero's rings, so it's
 * clear the page is moving on to something new.
 */
export const SectionDivider = ({ n, label }: { n: string; label: string }) => (
  <div className={`${shell} py-10 sm:py-14`} role="separator" aria-label={`Next: ${label}`}>
    <div className="flex items-center gap-4">
      <span className="h-px flex-1 bg-svc-border" aria-hidden="true" />
      <span className="inline-flex items-center gap-2.5 rounded-full border border-svc-border bg-svc-surface px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-secondary shadow-svc-card">
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-svc-accent-text" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="2.5" fill="currentColor" />
          <circle cx="10" cy="10" r="5.5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
          <circle cx="10" cy="10" r="8.6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.2" />
        </svg>
        <span className="text-svc-accent-text">{n}</span>
        <span aria-hidden="true">·</span>
        {label}
      </span>
      <span className="h-px flex-1 bg-svc-border" aria-hidden="true" />
    </div>
  </div>
);

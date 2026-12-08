/*
 * The services page's shared styles, so every section is built from the same few pieces: one
 * container width, one eyebrow, one heading style (Unbounded, with the accent word in blue), one primary button and one secondary button. Colours come from the svc tokens.
 */

export const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-svc-accent";

/** the page's content column */
export const shell = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

/** the vertical rhythm between sections */
export const section = "py-20 sm:py-28";

/** the small label above a heading, e.g. "(02) Services" */
export const eyebrow = "text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-accent-text";

/** a section heading: Unbounded, rounded and bold, so the titles sit apart from the condensed hero */
export const h2 = "font-unbounded text-[2.1rem] font-bold leading-[1.05] tracking-[-0.03em] text-svc-text sm:text-[3rem] lg:text-[3.6rem]";

/** the word in a heading that carries the accent */
export const accentWord = "text-svc-accent-text";

export const body = "text-base leading-[1.6] text-svc-secondary";

const button =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 text-[16px] font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] " +
  focusRing;

/** filled accent blue, white text */
export const btnPrimary = `${button} bg-svc-accent text-svc-on-accent hover:bg-svc-accent-hover`;

/** white, a 1px border, dark text */
export const btnSecondary = `${button} border border-svc-border bg-svc-surface text-svc-text hover:border-svc-text/30`;

/** a white card on the paper */
export const card = "rounded-[20px] border border-svc-border bg-svc-surface shadow-svc-card";

/** a small, non-interactive tag */
export const tag = "inline-flex items-center rounded-full bg-svc-tint px-3 py-1 text-[13px] font-medium text-svc-accent-text";

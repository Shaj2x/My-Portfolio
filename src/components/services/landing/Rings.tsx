/*
 * The hero's signal rings, still and very faint, behind a section heading: a quiet echo of the first
 * screen so the page reads as one piece. Purely decorative.
 */
export const Rings = ({ className = "-left-40 -top-44" }: { className?: string }) => (
  <svg className={`pointer-events-none absolute -z-10 h-[520px] w-[520px] text-svc-accent ${className}`} viewBox="0 0 520 520" fill="none" aria-hidden="true">
    {[70, 130, 190, 250].map((r, i) => (
      <circle key={r} cx={260} cy={260} r={r} stroke="currentColor" strokeOpacity={0.11 - i * 0.02} strokeWidth={1.25} />
    ))}
  </svg>
);

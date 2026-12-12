import { useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/*
 * A few of my favourite things, as polaroids pinned at angles: basketball, cologne, building bricks
 * and web design. The drawings are inline SVG, so they're sharp at any size and need no images.
 * Hovering one straightens it and lifts it to the front.
 */

const Ball = () => (
  <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
    <defs>
      <radialGradient id="fav-ball" cx="38%" cy="32%" r="70%">
        <stop offset="0" stopColor="#ffb067" />
        <stop offset="0.55" stopColor="#ee7a2b" />
        <stop offset="1" stopColor="#b8501a" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="34" fill="url(#fav-ball)" />
    <g fill="none" stroke="#3a1a08" strokeWidth="2.4" strokeLinecap="round">
      <path d="M16 50h68" />
      <path d="M50 16v68" />
      <path d="M26 25c10 9 10 41 0 50" />
      <path d="M74 25c-10 9-10 41 0 50" />
    </g>
    <ellipse cx="50" cy="90" rx="22" ry="3.5" fill="#000" opacity="0.18" />
  </svg>
);

const Cologne = () => (
  <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
    <defs>
      <linearGradient id="fav-glass" x1="0" x2="1">
        <stop offset="0" stopColor="#f3e3c4" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.75" />
        <stop offset="1" stopColor="#e2c99c" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id="fav-scent" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e9a23b" />
        <stop offset="1" stopColor="#a8591a" />
      </linearGradient>
    </defs>
    {/* the mist */}
    <g fill="#fff" opacity="0.9">
      <circle cx="72" cy="20" r="1.8" />
      <circle cx="78" cy="15" r="1.3" />
      <circle cx="80" cy="24" r="1.1" />
      <circle cx="85" cy="18" r="0.9" />
    </g>
    <rect x="41" y="16" width="18" height="12" rx="2" fill="#1d1d1f" />
    <rect x="46" y="26" width="8" height="7" fill="#c9a24a" />
    <rect x="27" y="33" width="46" height="52" rx="9" fill="url(#fav-glass)" stroke="#c9a24a" strokeWidth="1.5" />
    <rect x="31" y="48" width="38" height="33" rx="6" fill="url(#fav-scent)" opacity="0.9" />
    <rect x="38" y="54" width="24" height="13" rx="2" fill="#1d1d1f" />
    <rect x="42" y="59" width="16" height="2" rx="1" fill="#c9a24a" />
    <rect x="33" y="37" width="5" height="40" rx="2.5" fill="#fff" opacity="0.55" />
  </svg>
);

const Bricks = () => {
  const brick = (x: number, y: number, w: number, color: string, top: string, studs: number) => (
    <g>
      {Array.from({ length: studs }, (_, i) => {
        const cx = x + (w / studs) * (i + 0.5);
        return (
          <g key={i}>
            <rect x={cx - 5} y={y - 6} width="10" height="6" fill={color} />
            <ellipse cx={cx} cy={y - 6} rx="5" ry="2" fill={top} />
          </g>
        );
      })}
      <rect x={x} y={y} width={w} height="18" rx="1.5" fill={color} />
      <rect x={x} y={y} width={w} height="3" fill={top} opacity="0.7" />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      {brick(20, 68, 44, "#2f6fd6", "#5b93ef", 4)}
      {brick(46, 68, 34, "#f2b705", "#ffd447", 3)}
      {brick(28, 44, 44, "#d62f2f", "#f06060", 4)}
      {brick(40, 20, 22, "#26a35a", "#4fd184", 2)}
      <ellipse cx="50" cy="90" rx="34" ry="3.5" fill="#000" opacity="0.15" />
    </svg>
  );
};

const Web = () => (
  <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
    <rect x="12" y="20" width="76" height="58" rx="6" fill="#ffffff" stroke="#1d1d1f" strokeWidth="2" />
    <rect x="12" y="20" width="76" height="11" rx="6" fill="#1d1d1f" />
    <rect x="12" y="27" width="76" height="4" fill="#1d1d1f" />
    <circle cx="19" cy="25.5" r="1.8" fill="#ff5f57" />
    <circle cx="25" cy="25.5" r="1.8" fill="#febc2e" />
    <circle cx="31" cy="25.5" r="1.8" fill="#28c840" />
    <rect x="19" y="37" width="30" height="5" rx="2.5" fill="#1d1d1f" />
    <rect x="19" y="45" width="22" height="3" rx="1.5" fill="#9aa0a6" />
    <rect x="19" y="51" width="14" height="6" rx="3" fill="#7b5cff" />
    <rect x="55" y="36" width="26" height="22" rx="3" fill="#e9e3ff" />
    <circle cx="62" cy="43" r="3.5" fill="#7b5cff" />
    <path d="M57 56l8-7 5 4 4-3 7 6z" fill="#7b5cff" opacity="0.7" />
    <rect x="19" y="62" width="62" height="10" rx="2" fill="#f1f3f4" />
    {/* the cursor */}
    <path d="M70 62l0 16 4-4 3 7 3-1.5-3-6.5h6z" fill="#1d1d1f" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

const FAVOURITES: { label: string; art: ReactNode; bg: string; tilt: number }[] = [
  { label: "Basketball", art: <Ball />, bg: "from-[#ffe7d1] to-[#ffc79a]", tilt: -6 },
  { label: "Cologne", art: <Cologne />, bg: "from-[#3a2a1a] to-[#1a120b]", tilt: 5 },
  { label: "Legos", art: <Bricks />, bg: "from-[#e4f0ff] to-[#c4dcff]", tilt: 4 },
  { label: "Web design", art: <Web />, bg: "from-[#efeaff] to-[#d6ccff]", tilt: -4 },
];

/** the polaroids in one overlapping row, each pinned at its own angle */
export const FavouritesCollage = () => {
  const reduce = useReducedMotion();
  return (
    <figure className="mx-auto flex w-full max-w-[440px] items-start justify-center px-1 pt-2" aria-label="A few of my favourite things: basketball, cologne, Legos and web design">
      {FAVOURITES.map((f, i) => (
        <div
          key={f.label}
          className={`group relative w-1/4 min-w-0 rounded-[8px] bg-white p-1.5 pb-0.5 shadow-svc-card ring-1 ring-black/5 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:z-10 hover:shadow-svc-lift ${i > 0 ? "-ml-1" : ""} ${i % 2 ? "mt-3" : ""}`}
          style={{ transform: reduce ? undefined : `rotate(${f.tilt}deg)`, zIndex: i % 2 ? 2 : 1 }}
          onPointerEnter={(e) => !reduce && (e.currentTarget.style.transform = "rotate(0deg) scale(1.08)")}
          onPointerLeave={(e) => !reduce && (e.currentTarget.style.transform = `rotate(${f.tilt}deg)`)}
        >
          <div className={`aspect-square overflow-hidden rounded-[5px] bg-gradient-to-br ${f.bg} p-2`}>{f.art}</div>
          <figcaption className="font-['Caveat'] whitespace-nowrap py-0.5 text-center text-[clamp(12px,3.1vw,18px)] font-bold leading-tight tracking-[-0.01em] text-neutral-800 lg:text-[clamp(13px,1.2vw,18px)]">{f.label}</figcaption>
          {/* a strip of tape holding it up */}
          <span className="absolute -top-1.5 left-1/2 h-3 w-9 -translate-x-1/2 rotate-[-4deg] rounded-[2px] bg-white/70 shadow-sm ring-1 ring-black/5" aria-hidden="true" />
        </div>
      ))}
    </figure>
  );
};

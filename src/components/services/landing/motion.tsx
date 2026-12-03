import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";

/*
 * The services landing page's motion pieces. Each one is built to the animate skill's rules:
 * transforms and opacity only, strong ease-out curves for entrances, springs for anything the
 * pointer drives, hover effects only where a real pointer can hover, and a still version under
 * reduced motion.
 */

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** true on screens wide enough, and pointers fine enough, for the big desktop moments */
export function useMedia(query: string) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** a line of a headline that rises out of its own mask, once, on load */
export const RiseLine = ({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className}`}>
      <motion.span
        className="block"
        initial={reduce ? { opacity: 0 } : { transform: "translateY(105%)" }}
        animate={reduce ? { opacity: 1 } : { transform: "translateY(0%)" }}
        transition={{ duration: reduce ? 0.3 : 1.05, ease: EASE_OUT, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
};

/**
 * A line of large type that runs sideways forever, and runs faster (and the other way) while the
 * page is being scrolled, as if the scroll pushed it.
 */
export const Marquee = ({ children, speed = 3 }: { children: ReactNode; speed?: number }) => {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-1000, 0, 1000], [-4, 0, 4], { clamp: false });
  const direction = useRef(1);
  const x = useTransform(base, (v) => `${wrap(-25, -50, v)}%`);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const f = factor.get();
    if (f < 0) direction.current = -1;
    else if (f > 0) direction.current = 1;
    base.set(base.get() + direction.current * speed * (delta / 1000) * (1 + Math.abs(f)));
  });
  return (
    <div className="overflow-hidden whitespace-nowrap" aria-hidden="true">
      <motion.div className="flex w-max" style={{ x: reduce ? "-25%" : x }}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex shrink-0">
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

/** a button that leans toward the pointer while it's near, and springs back when it leaves */
export const Magnetic = ({ children, strength = 0.35, className = "" }: { children: ReactNode; strength?: number; className?: string }) => {
  const reduce = useReducedMotion();
  const fine = useMedia("(hover: hover) and (pointer: fine)");
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  const ref = useRef<HTMLSpanElement>(null);
  const active = fine && !reduce;
  return (
    <motion.span
      ref={ref}
      className={`inline-block ${className}`}
      style={active ? { x, y } : undefined}
      onPointerMove={(e) => {
        if (!active || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
};

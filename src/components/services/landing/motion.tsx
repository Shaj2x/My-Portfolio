import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/*
 * The services landing page's shared motion, kept to what the Taste skill allows: the hero enters
 * once on load (about a second, never longer), and the page's one dealt moment is the services
 * chapters. No magnetic buttons, marquees, scroll reveals or pointer followers.
 */

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** true while a media query matches (and tracks it as it changes) */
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

/** a line of the hero's headline rising out of its own mask, once, on load */
export const RiseLine = ({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className}`}>
      <motion.span
        className="block"
        initial={reduce ? false : { transform: "translateY(105%)" }}
        animate={{ transform: "translateY(0%)" }}
        transition={{ duration: 0.85, ease: EASE_OUT, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
};

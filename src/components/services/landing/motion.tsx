import { useEffect, useState } from "react";

/*
 * The services landing page's shared motion, kept to what the Taste skill allows: the hero enters
 * once on load (under a second), and the page's one dealt moment is the services chapters. No
 * magnetic buttons, marquees, scroll reveals or pointer followers.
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

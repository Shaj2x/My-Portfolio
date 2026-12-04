import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/*
 * Now and then a shooting star crosses the hero's background: a thin cobalt streak with a bright
 * head and a fading tail, at a random place, angle, length and speed, every second or two at random.
 * It sits behind everything (the words and the monitor hide it). Off under reduced motion, and none
 * start while the tab is hidden.
 */

interface Star {
  id: number;
  x: number; // start, in % of the hero's width
  y: number; // start, in % of the hero's height
  angle: number; // degrees below horizontal
  length: number; // px of tail
  distance: number; // px travelled
  duration: number; // s
  dir: 1 | -1; // left to right, or right to left
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export const ShootingStars = ({ color = "#2f4bff" }: { color?: string }) => {
  const reduce = useReducedMotion();
  const [stars, setStars] = useState<Star[]>([]);
  const next = useRef(0);

  useEffect(() => {
    if (reduce) return;
    let timer = 0;
    const spawn = () => {
      if (!document.hidden) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        const star: Star = {
          id: next.current++,
          x: dir === 1 ? rand(-5, 55) : rand(45, 105),
          y: rand(0, 45),
          angle: rand(14, 34),
          length: rand(90, 180),
          distance: rand(380, 720),
          duration: rand(0.8, 1.4),
          dir,
        };
        setStars((s) => [...s, star]);
        window.setTimeout(() => setStars((s) => s.filter((x) => x.id !== star.id)), star.duration * 1000 + 200);
      }
      timer = window.setTimeout(spawn, rand(500, 2200));
    };
    timer = window.setTimeout(spawn, rand(300, 1200));
    return () => window.clearTimeout(timer);
  }, [reduce]);

  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {stars.map((s) => {
          const rad = (s.angle * Math.PI) / 180;
          const dx = Math.cos(rad) * s.distance * s.dir;
          const dy = Math.sin(rad) * s.distance;
          return (
            <motion.span
              key={s.id}
              className="absolute block h-[2.5px] rounded-full"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.length,
                rotate: s.dir === 1 ? s.angle : 180 - s.angle,
                transformOrigin: "100% 50%",
                background: `linear-gradient(90deg, transparent, ${color}aa 55%, ${color})`,
                boxShadow: `0 0 10px ${color}88, 3px 0 6px 1px ${color}`,
              }}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ x: dx, y: dy, opacity: [0, 1, 1, 0] }}
              transition={{ duration: s.duration, ease: "easeIn", opacity: { duration: s.duration, times: [0, 0.15, 0.7, 1] } }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
};

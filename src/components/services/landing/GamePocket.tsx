import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { BarChart3, Cherry, Crown, ExternalLink, Gamepad2, LayoutGrid, Maximize2, Minimize2, Sparkles, Timer, Trophy, Volume2, VolumeX, type LucideIcon } from "lucide-react";
import { useGameSound } from "@/components/gameSound";
import { demoLinks, projectPreviews } from "@/data/portfolio";
import { focusRing } from "./ui";

/*
 * The game collection as a pocket handheld with two screens, "SS Pocket": every game I've built in
 * one place. The bottom screen is the library (tap a cartridge, or use the D-pad and A); the top screen
 * shows the chosen game's cover, then plays it. Super S, Pong, Snake, Stop the Clock and Ma's Garden
 * run right on the top screen; the games that live on their own sites (StatStack, the Raptors games,
 * Mercatus) load there too, with a link to open them full size. The D-pad and A/B buttons work like a
 * controller: in the library they move and pick, in a game they press the game's own keys. The
 * arrow keys and Space only drive it while you're using it, so they never hijack the page's scroll.
 * The games load only when one is started.
 *
 * It's built in 3D: the lid leans on its hinge over a base that lies back, both halves have real
 * thickness, and the whole handheld turns toward the cursor when it comes near (springing back when it
 * leaves), with a soft glare sliding over the screens. While a game is running the tilt settles almost
 * flat so playing stays precise. Touch screens and reduced motion get it still.
 */

const SuperShajith = lazy(() => import("@/components/room/console/SuperShajith"));
const PongGame = lazy(() => import("@/components/PongGame"));
const SnakeGame = lazy(() => import("@/components/SnakeGame"));
const TimerGame = lazy(() => import("@/components/room/console/TimerGame"));

type Id = "super" | "garden" | "timer" | "pong" | "snake" | "statstack" | "slots" | "blackjack" | "mercatus";
interface Game {
  id: Id;
  title: string;
  blurb: string;
  icon: LucideIcon;
  /** cartridge colours */
  art: [string, string];
  /** a game on its own site, played in a frame */
  site?: string;
  /** a real screenshot, for its cartridge and the top screen's banner */
  cover: string;
  /** the kind of game, shown on its cartridge and banner */
  genre: string;
  /** how to play, shown on the bottom screen while it runs */
  how: string;
}

const GAMES: Game[] = [
  { id: "super", title: "Super S", blurb: "A platformer through the grind and the hustle: nine worlds, coins, power-ups, ground pounds.", icon: Crown, art: ["#e8a33a", "#2a1306"], cover: "/projects/games/super.jpg", genre: "Platformer", how: "D-pad move · A jump · B run and shoot" },
  { id: "statstack", title: "StatStack", blurb: "NBA Higher or Lower on a six-second shot clock, card packs and leaderboards.", icon: BarChart3, art: ["#2f6fd6", "#06122b"], site: demoLinks["StatStack"], cover: projectPreviews["StatStack"], genre: "Sports trivia", how: "Tap and click on the screen" },
  { id: "garden", title: "Ma's Garden", blurb: "A fruit-matching game made for Ma: swap fruit, clear weeds and vines, endless gardens.", icon: Cherry, art: ["#ff7aa8", "#3d7a2e"], site: "/ma", cover: "/projects/games/garden.jpg", genre: "Puzzle", how: "Swipe or drag a fruit to swap it" },
  { id: "slots", title: "Raptors Slots", blurb: "A Toronto Raptors slot machine with paylines, bets and a running balance.", icon: Trophy, art: ["#ce1141", "#1a0207"], site: demoLinks["Raptors-Slot-Machine"], cover: projectPreviews["Raptors-Slot-Machine"], genre: "Casino", how: "Tap and click on the screen" },
  { id: "blackjack", title: "Raptors BlackJack", blurb: "Blackjack at a Raptors table, dealt by Scottie Barnes, with chips and a record.", icon: Trophy, art: ["#a1a1a4", "#1c0b0d"], site: demoLinks["Raptors-BlackJack"], cover: projectPreviews["Raptors-BlackJack"], genre: "Casino", how: "Tap and click on the screen" },
  { id: "mercatus", title: "Mercatus", blurb: "A strategy game about stocks, crypto and timing the market.", icon: Sparkles, art: ["#e2a33a", "#1d1204"], site: demoLinks["Mercatus"], cover: projectPreviews["Mercatus"], genre: "Strategy", how: "Tap and click on the screen" },
  { id: "timer", title: "Stop the Clock", blurb: "Stop a hidden timer as close to the target as you can. One to six players.", icon: Timer, art: ["#1fb6c9", "#04232a"], cover: "/projects/games/timer.jpg", genre: "Party", how: "A to start and stop" },
  { id: "pong", title: "Pong", blurb: "First to 5 against the CPU.", icon: Gamepad2, art: ["#d4202c", "#2a0507"], cover: "/projects/games/pong.jpg", genre: "Arcade", how: "D-pad up and down" },
  { id: "snake", title: "Snake", blurb: "Eat the SS logo to grow. Don't bite your tail.", icon: Gamepad2, art: ["#1f9d55", "#03200f"], cover: "/projects/games/snake.jpg", genre: "Arcade", how: "D-pad to steer" },
];

const COLS = 3;
/** the arrow keys and Space, which the games use and the page would otherwise scroll with */
const STEER = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]);

/** scales a game's canvas to the largest size that fits the screen, keeping its shape */
const Fit = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    const fit = () => {
      const canvas = stage.querySelector("canvas");
      const inner = stage.firstElementChild as HTMLElement | null;
      if (!canvas || !inner) return;
      const around = inner.offsetHeight - canvas.offsetHeight;
      const ratio = canvas.width / canvas.height;
      const w = Math.floor(Math.max(120, Math.min(stage.clientWidth, (stage.clientHeight - around) * ratio)));
      if (canvas.style.width !== `${w}px`) {
        canvas.style.width = `${w}px`;
        canvas.style.height = "auto";
      }
    };
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    const mo = new MutationObserver(fit);
    mo.observe(stage, { childList: true, subtree: true });
    fit();
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);
  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center overflow-hidden [&_canvas]:max-w-none">
      <div className="max-w-full">{children}</div>
    </div>
  );
};

/**
 * Lays a game out at a fixed size and scales it to fit the screen, so a whole page shows at once
 * instead of being cut off. With no height, the content's own height is used. When the screen is
 * bigger than that size (full screen), the game simply fills it.
 */
const ScaleFit = ({ w, h, children }: { w: number; h?: number; children: ReactNode }) => {
  const stage = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ k: 1, fill: false, bw: w });
  useLayoutEffect(() => {
    const el = stage.current;
    const kid = inner.current;
    if (!el || !kid) return;
    const fit = () => {
      const sw = el.clientWidth;
      const sh = el.clientHeight;
      const bh = h ?? kid.scrollHeight;
      if (!sw || !sh || !bh) return;
      // a page with a fixed height widens to the screen's shape, so a wide screen has no bands
      const bw = h ? Math.max(w, Math.round((h * sw) / sh)) : w;
      const k = Math.min(sw / bw, sh / bh);
      setBox((b) => (Math.abs(b.k - k) < 0.001 && b.fill === k >= 1 && b.bw === bw ? b : { k, fill: k >= 1, bw }));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    ro.observe(kid);
    fit();
    return () => ro.disconnect();
  }, [w, h]);
  return (
    <div ref={stage} className="relative h-full w-full overflow-hidden">
      <div
        ref={inner}
        className="absolute left-1/2 top-1/2"
        style={
          box.fill && h
            ? { width: "100%", height: "100%", transform: "translate(-50%, -50%)" }
            : { width: box.bw, height: h, transform: `translate(-50%, -50%) scale(${Math.min(box.k, h ? 1 : box.k)})`, transformOrigin: "50% 50%" }
        }
      >
        {children}
      </div>
    </div>
  );
};

/** press a key the way a keyboard would, for the games (they listen on the window) */
const press = (key: string, down: boolean) => window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { key, bubbles: true }));

/** a hardware button: presses its key while held (pointer or touch), or runs an action on tap */
const HwButton = ({ label, onDown, onUp, className, children }: { label: string; onDown: () => void; onUp?: () => void; className: string; children?: ReactNode }) => (
  <button
    type="button"
    aria-label={label}
    onPointerDown={(e) => {
      e.preventDefault();
      try {
        // keep getting the release even if the finger slides off the button
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // no capture available: the press still counts
      }
      onDown();
    }}
    onPointerUp={() => onUp?.()}
    onPointerCancel={() => onUp?.()}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!e.repeat) onDown();
      }
    }}
    onKeyUp={(e) => (e.key === "Enter" || e.key === " ") && onUp?.()}
    className={`touch-none select-none transition-transform duration-75 active:scale-90 ${focusRing} ${className}`}
  >
    {children}
  </button>
);

/** the shell's thickness: copies of a half's outline stacked behind it, so its edge shows as it turns */
const Depth = ({ radius }: { radius: string }) => (
  <>
    {[3, 6, 9, 12, 15, 18, 21].map((z) => (
      <span key={z} className={`pointer-events-none absolute inset-0 ${radius} bg-svc-ink ring-1 ring-black/40`} style={{ transform: `translateZ(-${z}px)` }} aria-hidden="true" />
    ))}
  </>
);

export const GamePocket = () => {
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState<Game | null>(null);
  const [soundOn, setSoundOn] = useGameSound();
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  /** the top screen zoomed up to fill the window (and then the whole screen) */
  const [full, setFull] = useState(false);
  /** a touch screen, where the zoomed-in arcade games need on-screen controls */
  const [touch] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches);
  const fullRef = useRef(false);
  fullRef.current = full;
  const active = useRef(false);
  const game = GAMES[sel];

  // 3D: tilt toward the cursor while it's near, glare follows it
  const reduce = useReducedMotion();
  const tiltX = useSpring(0, { stiffness: 120, damping: 18, mass: 0.6 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 18, mass: 0.6 });
  const glareX = useMotionValue(30);
  const glareY = useMotionValue(20);
  const glare = useMotionTemplate`radial-gradient(60% 55% at ${glareX}% ${glareY}%, rgba(255,255,255,0.16), transparent 70%)`;
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || reduce) return;
    const max = playing ? 0 : 13;
    // at rest it sits at a three-quarter angle, so its depth shows before the cursor arrives
    const restY = playing ? 0 : -12;
    const restX = playing ? 0 : 4;
    const onMove = (e: PointerEvent) => {
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      // full effect over the handheld, fading out across the space around it
      const reach = Math.max(Math.abs(dx), Math.abs(dy));
      const strength = Math.min(1, Math.max(0, 1 - (reach - 1) / 0.9));
      const cx = Math.max(-1.2, Math.min(1.2, dx));
      const cy = Math.max(-1.2, Math.min(1.2, dy));
      tiltY.set(restY * (1 - strength) + cx * max * strength);
      tiltX.set(restX * (1 - strength) - cy * max * 0.8 * strength);
      glareX.set(50 + cx * 40);
      glareY.set(40 + cy * 40);
    };
    const reset = () => {
      tiltX.set(restX);
      tiltY.set(restY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    reset();
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
    };
  }, [reduce, playing, tiltX, tiltY, glareX, glareY]);
  // the pose: the base lies back and the lid leans toward you on its hinge; nearly flat while playing
  const still = !!reduce;
  const baseLean = playing ? 0 : still ? 4 : 16;
  const lidLean = playing ? 0 : still ? -4 : -20;

  const start = useCallback((g: Game) => setPlaying(g), []);
  /** leaving a game while zoomed in zooms back out first (set below, once the camera exists) */
  const leaveZoom = useRef<(() => void) | null>(null);
  const back = useCallback(() => {
    leaveZoom.current?.();
    setPlaying(null);
  }, []);

  // the handheld is "in use" from a press inside it until a press outside it
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      active.current = !!root.current?.contains(e.target as Node);
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, []);

  // while a game runs and the handheld is in use, the arrows and Space play the game instead of
  // scrolling the page; Escape goes back to the library
  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => {
      const inUse = active.current || !!root.current?.contains(document.activeElement);
      if (!inUse) return;
      if (STEER.has(e.key)) e.preventDefault();
      // while zoomed in, Escape only zooms back out (the camera's own handler does that)
      if (e.key === "Escape" && e.type === "keydown" && !fullRef.current) back();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [playing, back]);

  // the library: arrows move between cartridges, Enter plays (only while the handheld has focus)
  const onLibraryKey = (e: React.KeyboardEvent) => {
    if (playing) return;
    const move: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS };
    if (e.key in move) {
      e.preventDefault();
      setSel((i) => Math.min(GAMES.length - 1, Math.max(0, i + move[e.key])));
    } else if (e.key === "Enter" && (e.target as HTMLElement).dataset.cart === undefined) {
      e.preventDefault();
      start(game);
    }
  };

  // the hardware: in the library the D-pad moves and A plays; in a game they press the game's keys
  const dpad = (dir: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight", down: boolean) => {
    if (playing) return press(dir, down);
    if (!down) return;
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[dir];
    setSel((i) => Math.min(GAMES.length - 1, Math.max(0, i + move)));
  };
  const btnA = (down: boolean) => {
    if (playing) return press(" ", down);
    if (down) start(game);
  };
  const btnB = (down: boolean) => {
    if (playing) {
      if (playing.site) {
        if (down) back();
        return;
      }
      return press("b", down);
    }
  };

  // Full screen is a camera move: the whole handheld scales and slides until its top screen fills
  // the window, with the shell still around it and the room dimmed behind; leaving plays it
  // backwards. It runs as one transform animation on the compositor (WAAPI), so it stays smooth while
  // a game keeps the page busy, and nothing is remounted, so the game never restarts. The browser's
  // own full screen isn't used: on a Mac it slides the window sideways into a new space.
  const zoomAnim = useRef<Animation | null>(null);
  /** the camera's resting target while zoomed in, as a transform */
  const zoomTo = useRef("none");
  /** the page's scroll position when zoomed in: held there, since the lid changes shape underneath */
  const pinned = useRef(0);
  const EASE_CAMERA = "cubic-bezier(0.65, 0, 0.35, 1)";
  // the page's <main> stacks below the sticky header, so lift it while zoomed in (and on the way out)
  const lift = (on: boolean) => {
    const main = root.current?.closest("main");
    if (main) main.style.zIndex = on ? "130" : "";
  };
  /** an element's box in the viewport with every transform ignored (layout only) */
  const restBox = (el: HTMLElement) => {
    let x = 0;
    let y = 0;
    for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
      x += n.offsetLeft;
      y += n.offsetTop;
    }
    return { left: x - window.scrollX, top: y - window.scrollY, width: el.offsetWidth, height: el.offsetHeight };
  };
  /** shape the screen for the window and work out where the camera goes */
  const aimCamera = () => {
    const r = root.current;
    const sc = top.current;
    if (!r || !sc) return null;
    if (window.scrollY !== pinned.current) window.scrollTo(0, pinned.current);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // a close-up: the screen takes most of the window, with the top bezel and its label above it
    // (on a tall phone screen, enough room above the shell's label for the Exit button)
    const above = vh > vw ? Math.max(vh * 0.12, 150) : vh * 0.12;
    const below = vh * 0.045;
    const availW = vw - 32;
    const availH = vh - above - below;
    // the lid widens to the window's shape (never taller than 4:3), set once before the move
    const w = sc.offsetWidth;
    const h = Math.round(Math.min(w * 0.75, (w * availH) / availW));
    sc.style.aspectRatio = "auto";
    sc.style.height = `${h}px`;
    // keep the handheld's overall size, so nothing on the page moves (the shell fills the gap below)
    sc.style.marginBottom = `${Math.round(w * 0.75) - h}px`;
    const rr = restBox(r);
    const sr = restBox(sc);
    const ox = sr.left - rr.left + w / 2;
    const oy = sr.top - rr.top + h / 2;
    r.style.transformOrigin = `${ox}px ${oy}px`;
    const k = Math.min(availW / w, availH / h);
    const tx = vw / 2 - (sr.left + w / 2);
    // on a tall phone screen the game sits at the top, leaving the bottom for the on-screen controls
    const centerY = vh > vw ? above + (h * k) / 2 : above + availH / 2;
    const ty = centerY - (sr.top + h / 2);
    return `translate3d(${tx}px, ${ty}px, 0) scale(${k})`;
  };
  const runCamera = (from: string, to: string, ms: number, done?: () => void) => {
    const r = root.current;
    if (!r) return;
    zoomAnim.current?.cancel();
    r.style.willChange = "transform";
    const anim = r.animate([{ transform: from }, { transform: to }], { duration: reduce ? 0 : ms, easing: EASE_CAMERA, fill: "forwards" });
    zoomAnim.current = anim;
    anim.onfinish = () => {
      // hold the end state as a plain style, and drop the layer hint so it re-renders sharp
      r.style.transform = to === "none" ? "" : to;
      anim.cancel();
      r.style.willChange = "";
      done?.();
    };
  };
  const fullScreen = () => {
    pinned.current = window.scrollY;
    // the browser would scroll to keep its place as the lid changes shape; that would move the target
    document.documentElement.style.overflowAnchor = "none";
    lift(true);
    setFull(true);
    const to = aimCamera();
    if (!to) return;
    zoomTo.current = to;
    runCamera("none", to, 650);
  };
  const exitFull = useCallback(() => {
    if (zoomTo.current === "none") return;
    setFull(false);
    runCamera(zoomTo.current, "none", 520, () => {
      const sc = top.current;
      if (sc) {
        sc.style.height = "";
        sc.style.aspectRatio = "";
        sc.style.marginBottom = "";
      }
      if (root.current) root.current.style.transformOrigin = "";
      lift(false);
      document.documentElement.style.overflowAnchor = "";
    });
    zoomTo.current = "none";
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refs only
  }, [reduce]);
  leaveZoom.current = exitFull;
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      exitFull();
    };
    // a resized window re-aims the camera straight away
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = root.current;
        if (!r) return;
        zoomAnim.current?.cancel();
        r.style.transform = "";
        if (top.current) {
          top.current.style.height = "";
          top.current.style.marginBottom = "";
        }
        const to = aimCamera();
        if (!to) return;
        zoomTo.current = to;
        r.style.transform = to;
      });
    };
    // hold the page where it was, whatever tries to scroll it
    const onScroll = () => {
      if (window.scrollY !== pinned.current) window.scrollTo(0, pinned.current);
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      document.body.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- aimCamera reads refs
  }, [full, exitFull]);

  const screen = "relative overflow-hidden rounded-[6px] bg-black shadow-[inset_0_0_0_2px_rgba(0,0,0,0.6)]";

  return (
    <>
    {/* the room dims behind the handheld while it's zoomed in */}
    <AnimatePresence>
      {full && (
        <motion.div key="dim" className="fixed inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,#111_0%,#000_75%)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.6 }} aria-hidden="true" />
      )}
    </AnimatePresence>
    <AnimatePresence>
      {full && (
        <motion.button
          key="exit"
          type="button"
          onClick={exitFull}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.6, duration: 0.25 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          className={`fixed inset-x-0 top-4 z-[3] mx-auto flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-[13px] font-semibold text-white ring-1 ring-white/15 backdrop-blur hover:bg-white/20 ${focusRing}`}
        >
          <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" /> Exit full screen
        </motion.button>
      )}
    </AnimatePresence>
    {/* on a touch screen the handheld's own buttons are off-screen while zoomed in, so the arcade
        games get a translucent D-pad and A/B over the screen instead (the website games are tapped) */}
    <AnimatePresence>
      {full && touch && playing && !playing.site && (
        <motion.div
          key="pad"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[3] flex items-end justify-between p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: reduce ? 0 : 0.5, duration: 0.25 } }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
        >
          <div className="pointer-events-auto relative grid h-[132px] w-[132px] grid-cols-3 grid-rows-3" role="group" aria-label="D-pad">
            {(
              [
                ["ArrowUp", "col-start-2 row-start-1 rounded-t-xl", "Up"],
                ["ArrowLeft", "col-start-1 row-start-2 rounded-l-xl", "Left"],
                ["ArrowRight", "col-start-3 row-start-2 rounded-r-xl", "Right"],
                ["ArrowDown", "col-start-2 row-start-3 rounded-b-xl", "Down"],
              ] as const
            ).map(([k, pos, name]) => (
              <HwButton key={k} label={name} onDown={() => dpad(k, true)} onUp={() => dpad(k, false)} className={`${pos} touch-none bg-white/20 ring-1 ring-white/25 backdrop-blur active:bg-white/40`} />
            ))}
            <span className="col-start-2 row-start-2 bg-white/20 backdrop-blur" aria-hidden="true" />
          </div>
          <div className="pointer-events-auto flex items-end gap-4">
            <HwButton label="B" onDown={() => btnB(true)} onUp={() => btnB(false)} className="mb-1 grid h-16 w-16 touch-none place-items-center rounded-full bg-white/20 text-lg font-bold text-white ring-1 ring-white/25 backdrop-blur active:bg-white/40">
              B
            </HwButton>
            <HwButton label="A" onDown={() => btnA(true)} onUp={() => btnA(false)} className="mb-10 grid h-[72px] w-[72px] touch-none place-items-center rounded-full bg-svc-accent/80 text-xl font-bold text-svc-on-accent ring-1 ring-white/30 backdrop-blur active:bg-svc-accent">
              A
            </HwButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    <motion.div
      ref={root}
      onKeyDown={onLibraryKey}
      className={`relative mx-auto w-full max-w-[460px] select-none [perspective:1600px] ${full ? "z-[2]" : ""}`}
      role="group"
      aria-label="SS Pocket, a handheld with all my games"
    >
      {/* its shadow on the "desk" */}
      <div className="pointer-events-none absolute inset-x-[8%] -bottom-6 h-10 rounded-[50%] bg-black/45 blur-2xl" aria-hidden="true" />
      <motion.div className={`relative ${full ? "" : "[transform-style:preserve-3d]"}`} style={{ rotateX: tiltX, rotateY: tiltY }}>
      <motion.div className={`relative ${full ? "" : "[transform-style:preserve-3d]"}`} animate={{ rotateX: baseLean }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ transformOrigin: "50% 60%" }}>
      {/* the lid: the top screen, leaning on its hinge */}
      <motion.div className={`relative ${full ? "" : "[transform-style:preserve-3d]"}`} animate={{ rotateX: lidLean }} transition={{ type: "spring", stiffness: 90, damping: 16 }} style={{ transformOrigin: "50% 100%" }}>
      {!full && <Depth radius="rounded-t-[30px] rounded-b-[10px]" />}
      <div style={{ transform: "translateZ(1px)" }} className={`relative rounded-t-[30px] rounded-b-[10px] bg-gradient-to-b from-svc-device to-svc-ink p-4 pb-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-svc-border sm:p-5`}>
        <div className="mb-2.5 flex items-center justify-between px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
          <span className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${playing ? "bg-svc-success" : "bg-svc-accent"}`} aria-hidden="true" /> {playing ? "Playing" : "Power"}
          </span>
          <span className="font-unbounded text-[11px] normal-case tracking-[-0.01em] text-white/70">
            SS<span className="text-svc-accent-text">·</span>Pocket
          </span>
        </div>
        <motion.div ref={top} className={`${screen} aspect-[4/3]`}>
          <motion.div className="pointer-events-none absolute inset-0 z-10" style={{ backgroundImage: glare }} aria-hidden="true" />
          {playing ? (
            <Suspense fallback={<div className="grid h-full place-items-center text-[13px] text-white/60">Loading {playing.title}…</div>}>
              {playing.site ? (
                <ScaleFit w={800} h={600}>
                  <iframe src={playing.site} title={playing.title} className="h-full w-full border-0 bg-white" allow="autoplay; fullscreen" />
                </ScaleFit>
              ) : playing.id === "timer" ? (
                <div className="h-full bg-[#04232a] text-white">
                  <ScaleFit w={560}>
                    <div className="p-3">
                      <TimerGame />
                    </div>
                  </ScaleFit>
                </div>
              ) : (
                <div className="h-full bg-black p-1">
                  <Fit>{playing.id === "super" ? <SuperShajith showHelp={false} /> : playing.id === "pong" ? <PongGame showHelp={false} /> : <SnakeGame showHelp={false} />}</Fit>
                </div>
              )}
            </Suspense>
          ) : (
            // the chosen game's banner: its real screen, full bleed, with its name over it
            <div className="absolute inset-0 text-white">
              <img key={game.id} src={game.cover} alt="" className="absolute inset-0 h-full w-full object-cover object-top motion-safe:animate-[block-in_400ms_cubic-bezier(0.23,1,0.32,1)]" />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.55)_38%,transparent_70%)]" aria-hidden="true" />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
                <span className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow" style={{ background: game.art[0] }}>
                  {game.genre}
                </span>
                <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-white/85 backdrop-blur-sm">
                  {String(sel + 1).padStart(2, "0")} / {String(GAMES.length).padStart(2, "0")}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-unbounded text-[1.4rem] font-bold leading-tight tracking-[-0.02em] drop-shadow sm:text-[1.65rem]">{game.title}</p>
                <p className="mt-1 max-w-[38ch] text-[13px] leading-snug text-white/85">{game.blurb}</p>
                <p className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-black">
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-svc-accent text-[9px] text-svc-on-accent">A</span>
                  Press to play
                </p>
              </div>
            </div>
          )}
        </motion.div>
        {/* speaker grilles */}
        <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="h-1 w-1 rounded-full bg-white/15" />
          ))}
        </div>
      </div>

      </motion.div>

      {/* the hinge: a rounded barrel */}
      <div className="relative mx-6 h-3.5 rounded-full bg-gradient-to-b from-black/60 via-svc-device to-black/70 ring-1 ring-svc-border" style={{ transform: "translateZ(-4px)" }} aria-hidden="true" />

      {/* the base: D-pad, bottom screen, buttons (faded out while zoomed in on the top screen) */}
      <div className={`relative transition-opacity duration-300 ${full ? "pointer-events-none opacity-0" : "[transform-style:preserve-3d]"}`}>
      {!full && <Depth radius="rounded-b-[30px] rounded-t-[10px]" />}
      <div style={{ transform: "translateZ(1px)" }} className="relative rounded-b-[30px] rounded-t-[10px] bg-gradient-to-b from-svc-device to-svc-ink p-4 pt-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] ring-1 ring-svc-border sm:p-5">
        <div className="grid grid-cols-2 items-center gap-x-3 gap-y-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-4">
          {/* D-pad */}
          <div className="relative grid h-[84px] w-[84px] grid-cols-3 grid-rows-3 justify-self-start" aria-label="D-pad" role="group">
            <span className="col-start-2 row-start-2 bg-black/70" aria-hidden="true" />
            {(
              [
                ["ArrowUp", "col-start-2 row-start-1 rounded-t-md", "Up"],
                ["ArrowLeft", "col-start-1 row-start-2 rounded-l-md", "Left"],
                ["ArrowRight", "col-start-3 row-start-2 rounded-r-md", "Right"],
                ["ArrowDown", "col-start-2 row-start-3 rounded-b-md", "Down"],
              ] as const
            ).map(([k, pos, name]) => (
              <HwButton key={k} label={name} onDown={() => dpad(k, true)} onUp={() => dpad(k, false)} className={`${pos} bg-black/75 shadow-[0_3px_0_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-white/10 hover:bg-black/85 active:translate-y-[2px] active:shadow-none`} />
            ))}
          </div>

          {/* the bottom screen: the library, or what to press while playing */}
          <div className={`${screen} order-first col-span-2 aspect-[4/3] bg-[#0b0b0f] sm:order-none sm:col-span-1`}>
            <motion.div className="pointer-events-none absolute inset-0 z-10" style={{ backgroundImage: glare }} aria-hidden="true" />
            {playing ? (
              <motion.div
                key="now"
                className="relative flex h-full flex-col p-3 text-white"
                initial={reduce ? false : { opacity: 0, transform: "translateY(6px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              >
                {/* the game's own art, softly behind */}
                <img src={playing.cover} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-md" aria-hidden="true" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/70 to-black/90" aria-hidden="true" />

                <div className="relative flex items-center gap-2.5">
                  <img src={playing.cover} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover object-top ring-1 ring-white/20" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white/55">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-svc-success" aria-hidden="true" /> Now playing
                    </p>
                    <p className="font-unbounded truncate text-[14px] font-bold leading-tight">{playing.title}</p>
                  </div>
                </div>

                {/* how to play, as key chips */}
                <ul className="relative mt-2.5 flex flex-wrap gap-1" aria-label="Controls">
                  {playing.how.split(" · ").map((h) => (
                    <li key={h} className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10.5px] font-medium leading-snug text-white/85 ring-1 ring-white/10">
                      {h}
                    </li>
                  ))}
                </ul>

                <div className={`relative mt-auto grid gap-1.5 ${playing.site ? "grid-cols-3" : "grid-cols-2"}`}>
                  <button type="button" onClick={back} className={`flex flex-col items-center gap-0.5 rounded-lg bg-white/10 py-1.5 text-[11px] font-semibold ring-1 ring-white/10 transition-colors duration-150 hover:bg-white/20 active:scale-[0.97] ${focusRing}`}>
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" /> Games
                  </button>
                  <button type="button" onClick={fullScreen} className={`flex flex-col items-center gap-0.5 rounded-lg bg-white py-1.5 text-[11px] font-semibold text-black transition-colors duration-150 hover:bg-white/85 active:scale-[0.97] ${focusRing}`}>
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" /> Full screen
                  </button>
                  {playing.site && (
                    <a href={playing.site} target="_blank" rel="noopener noreferrer" className={`flex flex-col items-center gap-0.5 rounded-lg bg-white/10 py-1.5 text-[11px] font-semibold ring-1 ring-white/10 transition-colors duration-150 hover:bg-white/20 active:scale-[0.97] ${focusRing}`}>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Open site
                    </a>
                  )}
                </div>
              </motion.div>
            ) : (
              <ul className="grid h-full grid-cols-3 grid-rows-3 gap-[5px] p-[7px]" aria-label="Games">
                {GAMES.map((g, i) => {
                  const on = i === sel;
                  return (
                    <li key={g.id} className="min-h-0">
                      <button
                        type="button"
                        data-cart
                        aria-pressed={on}
                        aria-label={`${g.title}${on ? ", selected. Press again to play" : ""}`}
                        onClick={() => (on ? start(g) : setSel(i))}
                        className={`group/cart relative block h-full w-full overflow-hidden rounded-[6px] text-left text-white transition-[transform,box-shadow] duration-200 ease-out ${focusRing} ${
                          on ? "z-10 scale-[1.06] shadow-[0_0_0_2px_white,0_6px_16px_rgba(0,0,0,0.6)]" : ""
                        }`}
                        style={{ background: g.art[1] }}
                      >
                        <img src={g.cover} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
                        {!on && <span className="absolute inset-0 bg-black/30 transition-opacity duration-150 group-hover/cart:opacity-0" aria-hidden="true" />}
                        {/* the cartridge's label: a colour band and the name */}
                        <span className="absolute inset-x-0 top-0 h-[3px]" style={{ background: g.art[0] }} aria-hidden="true" />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-1.5 pb-1 pt-4">
                          <span className="line-clamp-2 text-[9px] font-bold leading-[1.15] sm:text-[10px]">{g.title}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* A and B */}
          <div className="relative h-[84px] w-[72px] justify-self-end">
            <HwButton label={playing ? "A" : "A, play"} onDown={() => btnA(true)} onUp={() => btnA(false)} className="absolute right-0 top-2 grid h-10 w-10 place-items-center rounded-full bg-svc-accent text-[13px] font-black text-svc-on-accent shadow-[0_4px_0_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] active:translate-y-[3px] active:shadow-none">
              A
            </HwButton>
            <HwButton label={playing?.site ? "B, back to games" : "B"} onDown={() => btnB(true)} onUp={() => btnB(false)} className="absolute bottom-2 left-0 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-[13px] font-black text-white shadow-[0_4px_0_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.15)] active:translate-y-[3px] active:shadow-none">
              B
            </HwButton>
          </div>
        </div>

        {/* start / select row */}
        <div className="mt-4 flex items-center justify-between px-1">
          <button type="button" onClick={() => setSoundOn(!soundOn)} className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/55 hover:text-white ${focusRing}`}>
            {soundOn ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />} Sound
          </button>
          <div className="flex gap-3">
            <button type="button" onClick={() => (playing ? back() : setSel((i) => (i + 1) % GAMES.length))} className={`rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/60 hover:text-white ${focusRing}`}>
              Select
            </button>
            <button type="button" onClick={() => (playing ? back() : start(game))} className={`rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/60 hover:text-white ${focusRing}`}>
              {playing ? "Exit" : "Start"}
            </button>
          </div>
        </div>
      </div>
      </div>
      </motion.div>
      </motion.div>
    </motion.div>
    </>
  );
};

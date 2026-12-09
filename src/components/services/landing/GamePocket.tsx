import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BarChart3, Cherry, Crown, ExternalLink, Gamepad2, Maximize2, Sparkles, Timer, Trophy, Volume2, VolumeX, type LucideIcon } from "lucide-react";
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
  /** a screenshot for the cover */
  cover?: string;
  /** how to play, shown on the bottom screen while it runs */
  how: string;
}

const GAMES: Game[] = [
  { id: "super", title: "Super S", blurb: "A platformer through the grind and the hustle: nine worlds, coins, power-ups, ground pounds.", icon: Crown, art: ["#e8a33a", "#2a1306"], how: "D-pad move · A jump · B run and shoot" },
  { id: "statstack", title: "StatStack", blurb: "NBA Higher or Lower on a six-second shot clock, card packs and leaderboards.", icon: BarChart3, art: ["#2f6fd6", "#06122b"], site: demoLinks["StatStack"], cover: projectPreviews["StatStack"], how: "Tap and click on the screen" },
  { id: "garden", title: "Ma's Garden", blurb: "A fruit-matching game made for Ma: swap fruit, clear weeds and vines, endless gardens.", icon: Cherry, art: ["#ff7aa8", "#3d7a2e"], site: "/ma", how: "Swipe or drag a fruit to swap it" },
  { id: "slots", title: "Raptors Slots", blurb: "A Toronto Raptors slot machine with paylines, bets and a running balance.", icon: Trophy, art: ["#ce1141", "#1a0207"], site: demoLinks["Raptors-Slot-Machine"], cover: projectPreviews["Raptors-Slot-Machine"], how: "Tap and click on the screen" },
  { id: "blackjack", title: "Raptors BlackJack", blurb: "Blackjack at a Raptors table, dealt by Scottie Barnes, with chips and a record.", icon: Trophy, art: ["#a1a1a4", "#1c0b0d"], site: demoLinks["Raptors-BlackJack"], cover: projectPreviews["Raptors-BlackJack"], how: "Tap and click on the screen" },
  { id: "mercatus", title: "Mercatus", blurb: "A strategy game about stocks, crypto and timing the market.", icon: Sparkles, art: ["#e2a33a", "#1d1204"], site: demoLinks["Mercatus"], cover: projectPreviews["Mercatus"], how: "Tap and click on the screen" },
  { id: "timer", title: "Stop the Clock", blurb: "Stop a hidden timer as close to the target as you can. One to six players.", icon: Timer, art: ["#1fb6c9", "#04232a"], how: "A to start and stop" },
  { id: "pong", title: "Pong", blurb: "First to 5 against the CPU.", icon: Gamepad2, art: ["#d4202c", "#2a0507"], how: "D-pad up and down" },
  { id: "snake", title: "Snake", blurb: "Eat the SS logo to grow. Don't bite your tail.", icon: Gamepad2, art: ["#1f9d55", "#03200f"], how: "D-pad to steer" },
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

export const GamePocket = () => {
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState<Game | null>(null);
  const [soundOn, setSoundOn] = useGameSound();
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const game = GAMES[sel];

  const start = useCallback((g: Game) => setPlaying(g), []);
  const back = useCallback(() => setPlaying(null), []);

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
      if (e.key === "Escape" && e.type === "keydown") back();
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

  const fullScreen = () => {
    const el = top.current;
    if (!el) return;
    try {
      void el.requestFullscreen?.();
    } catch {
      // not allowed here
    }
  };

  const screen = "relative overflow-hidden rounded-[6px] bg-black shadow-[inset_0_0_0_2px_rgba(0,0,0,0.6)]";

  return (
    <div ref={root} onKeyDown={onLibraryKey} className="mx-auto w-full max-w-[460px] select-none" role="group" aria-label="SS Pocket, a handheld with all my games">
      {/* the lid: the top screen */}
      <div className="relative rounded-t-[30px] rounded-b-[10px] bg-gradient-to-b from-svc-device to-svc-ink p-4 pb-5 shadow-svc-lift ring-1 ring-svc-border sm:p-5">
        <div className="mb-2.5 flex items-center justify-between px-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">
          <span className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${playing ? "bg-svc-success" : "bg-svc-accent"}`} aria-hidden="true" /> {playing ? "Playing" : "Power"}
          </span>
          <span className="font-unbounded text-[11px] normal-case tracking-[-0.01em] text-white/70">
            SS<span className="text-svc-accent-text">·</span>Pocket
          </span>
        </div>
        <div ref={top} className={`${screen} aspect-[4/3]`}>
          {playing ? (
            <Suspense fallback={<div className="grid h-full place-items-center text-[13px] text-white/60">Loading {playing.title}…</div>}>
              {playing.site ? (
                <iframe src={playing.site} title={playing.title} className="h-full w-full border-0 bg-white" allow="autoplay; fullscreen" />
              ) : playing.id === "timer" ? (
                <div className="h-full overflow-auto bg-[#04232a] p-2 text-white">
                  <TimerGame />
                </div>
              ) : (
                <div className="h-full bg-black p-1">
                  <Fit>{playing.id === "super" ? <SuperShajith showHelp={false} /> : playing.id === "pong" ? <PongGame showHelp={false} /> : <SnakeGame showHelp={false} />}</Fit>
                </div>
              )}
            </Suspense>
          ) : (
            // the chosen game's cover
            <div className="absolute inset-0 flex flex-col justify-end p-4 text-white" style={{ background: `radial-gradient(120% 90% at 80% 10%, ${game.art[0]}55, transparent 60%), linear-gradient(160deg, ${game.art[1]}, #000)` }}>
              {game.cover ? (
                <img src={game.cover} alt="" className="absolute inset-0 h-full w-full object-cover object-top opacity-45" />
              ) : (
                <game.icon className="absolute right-4 top-4 h-16 w-16 opacity-30" style={{ color: game.art[0] }} aria-hidden="true" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" aria-hidden="true" />
              <div className="relative">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">
                  {String(sel + 1).padStart(2, "0")} / {String(GAMES.length).padStart(2, "0")}
                </p>
                <p className="font-unbounded mt-1 text-[1.35rem] font-bold leading-tight tracking-[-0.02em] sm:text-[1.6rem]">{game.title}</p>
                <p className="mt-1 max-w-[34ch] text-[13px] leading-snug text-white/80">{game.blurb}</p>
                <p className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white motion-safe:animate-pulse">Press A to play</p>
              </div>
            </div>
          )}
        </div>
        {/* speaker grilles */}
        <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="h-1 w-1 rounded-full bg-white/15" />
          ))}
        </div>
      </div>

      {/* the hinge */}
      <div className="mx-6 h-3 rounded-sm bg-gradient-to-b from-svc-ink to-svc-device ring-1 ring-svc-border" aria-hidden="true" />

      {/* the base: D-pad, bottom screen, buttons */}
      <div className="rounded-b-[30px] rounded-t-[10px] bg-gradient-to-b from-svc-device to-svc-ink p-4 pt-5 shadow-svc-lift ring-1 ring-svc-border sm:p-5">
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
              <HwButton key={k} label={name} onDown={() => dpad(k, true)} onUp={() => dpad(k, false)} className={`${pos} bg-black/70 ring-1 ring-white/15 hover:bg-black/80`} />
            ))}
          </div>

          {/* the bottom screen: the library, or what to press while playing */}
          <div className={`${screen} order-first col-span-2 aspect-[4/3] bg-[#0b0b0f] sm:order-none sm:col-span-1`}>
            {playing ? (
              <div className="flex h-full flex-col justify-between p-3 text-white">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">Now playing</p>
                  <p className="font-unbounded text-[15px] font-bold leading-tight">{playing.title}</p>
                  <p className="mt-1.5 text-[12px] leading-snug text-white/75">{playing.how}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={back} className={`rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold hover:bg-white/25 ${focusRing}`}>
                    ← Games
                  </button>
                  <button type="button" onClick={fullScreen} className={`inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold hover:bg-white/25 ${focusRing}`}>
                    <Maximize2 className="h-3 w-3" aria-hidden="true" /> Full
                  </button>
                  {playing.site && (
                    <a href={playing.site} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold hover:bg-white/25 ${focusRing}`}>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" /> Open
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <ul className="grid h-full grid-cols-3 grid-rows-3 gap-1.5 p-2" aria-label="Games">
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
                        className={`relative flex h-full w-full flex-col items-center justify-center gap-0.5 overflow-hidden rounded-[5px] px-1 text-center text-white transition-[transform,box-shadow] duration-150 ${focusRing} ${on ? "scale-[1.04] shadow-[0_0_0_2px_white]" : "opacity-80 hover:opacity-100"}`}
                        style={{ background: `linear-gradient(150deg, ${g.art[0]}, ${g.art[1]})` }}
                      >
                        <g.icon className="h-4 w-4 shrink-0 drop-shadow sm:h-5 sm:w-5" aria-hidden="true" />
                        <span className="line-clamp-2 text-[9px] font-bold leading-tight drop-shadow sm:text-[10px]">{g.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* A and B */}
          <div className="relative h-[84px] w-[72px] justify-self-end">
            <HwButton label={playing ? "A" : "A, play"} onDown={() => btnA(true)} onUp={() => btnA(false)} className="absolute right-0 top-2 grid h-10 w-10 place-items-center rounded-full bg-svc-accent text-[13px] font-black text-svc-on-accent shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]">
              A
            </HwButton>
            <HwButton label={playing?.site ? "B, back to games" : "B"} onDown={() => btnB(true)} onUp={() => btnB(false)} className="absolute bottom-2 left-0 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-[13px] font-black text-white shadow-[inset_0_-3px_0_rgba(0,0,0,0.35)]">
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
  );
};

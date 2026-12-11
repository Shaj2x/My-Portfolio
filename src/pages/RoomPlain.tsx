import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "framer-motion";
import { ArrowUpRight, Binoculars, Briefcase, CalendarDays, Camera, Check, Gamepad2, LayoutGrid, Lightbulb, LightbulbOff, ChevronDown, MessageCircle, Radio, ScrollText, SlidersHorizontal, Trophy, Volume2, VolumeX, X } from "lucide-react";
import type { ReactNode } from "react";
import { RADIO_STATION } from "@/components/room/createAudio";
import { playlistEmbed } from "@/components/room/playlist";
import { profile } from "@/data/portfolio";
import { NowPlaying } from "@/components/room/NowPlaying";
import { WhiteboardPad } from "@/components/room/WhiteboardPad";
import { AskMe } from "@/components/AskMe";
import { loadDoodle } from "@/components/room/whiteboardDoodle";
import { joinRoom, type Visitor } from "@/components/room/presence";
import { activityCode, describeActivity } from "@/components/room/activity";
import { RoomConsole } from "@/components/room/console/RoomConsole";
import { PortfolioPage } from "@/components/room/PortfolioPages";
import { FidgetKeyboard } from "@/components/room/FidgetKeyboard";
import { ALL_GAMES, loadTrophies, markGamePlayed, saveTrophies, TIER_COLORS, TROPHIES, type TrophyId } from "@/components/room/trophies";
import { PORTFOLIO_IDS, PORTFOLIO_SPOTS, type PortfolioId } from "@/components/room/portfolioSpots";

// which hidden sections of the portfolio this visitor has found; kept in this browser only
const FOUND_KEY = "portfolio-room-plain:found";
const loadFound = (): PortfolioId[] => {
  try {
    const v = JSON.parse(localStorage.getItem(FOUND_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is PortfolioId => PORTFOLIO_IDS.includes(x)) : [];
  } catch {
    return [];
  }
};

// the desk speaker plays this playlist when one is set in playlist.ts; otherwise the built-in lo-fi radio
const playlist = playlistEmbed();

declare global {
  interface Window {
    /** the loading screen in index.html: move its bar (0–100) and caption, or fade it out */
    __boot?: { set: (progress: number, label?: string) => void; done: () => void };
  }
}

/** the resume opens as the PDF itself, in a new tab; every other section opens in the sheet */
const openResume = () => window.open(profile.resumePdf, "_blank", "noopener");

const SOUND_KEY = "portfolio-room-plain:sound";
const loadSound = (): SoundSettings => {
  try {
    const v = JSON.parse(localStorage.getItem(SOUND_KEY) ?? "null");
    if (v && typeof v === "object") return { ...DEFAULT_SOUND, ...v };
  } catch {
    // fall through
  }
  return DEFAULT_SOUND;
};
import {
  createPlainRoom,
  CEILING_TONES,
  DESK_TONES,
  LAMP_COLORS,
  LAMP_DEFAULT,
  SUNSET_STYLES,
  DEFAULT_SOUND,
  OUTSIDE_SOUNDS,
  SKY_MODES,
  type SkyMode,
  type SoundSettings,
  type LampSettings,
  type MonitorProject,
  type PlainRoomHandle,
  type PlainRoomView,
  type PosterInfo,
} from "@/components/room/createPlainRoom";

const chip =
  "liquid-glass on-glass pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white/90 transition-[color,transform] duration-150 hover:text-white active:scale-[0.96] aria-pressed:text-amber-200";

type RoomView = Exclude<PlainRoomView, "binoculars" | "console">;

// motion: critically damped springs (no overshoot) for UI that appears; it starts from wherever it
// is, so a panel closed mid-opening reverses smoothly instead of jumping
const SPRING: Transition = { type: "spring", bounce: 0, duration: 0.3 };
// strong ease-out (matches --ease-out in index.css): things arriving decelerate hard into place
const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const usePresets = () => {
  const reduce = useReducedMotion() ?? false;
  // pop-ups rise out of the dock: transform and opacity only (full transform strings stay on the GPU)
  const pop = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { opacity: 0, transform: "translateY(12px) scale(0.96)" },
        animate: { opacity: 1, transform: "translateY(0px) scale(1)" },
        exit: { opacity: 0, transform: "translateY(8px) scale(0.97)", transition: { duration: 0.16, ease: EASE_OUT } },
        transition: SPRING,
      };
  // the section sheet comes in from the right and leaves the same way
  const sheet = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { opacity: 0, transform: "translateX(48px)" },
        animate: { opacity: 1, transform: "translateX(0px)" },
        exit: { opacity: 0, transform: "translateX(48px)", transition: { duration: 0.2, ease: EASE_OUT } },
        transition: SPRING,
      };
  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, transform: "translateY(-4px) scale(0.97)" },
        animate: { opacity: 1, transform: "translateY(0px) scale(1)" },
        exit: { opacity: 0, transform: "translateY(0px) scale(0.97)" },
        transition: { duration: 0.2, ease: EASE_OUT },
      };
  return { reduce, pop, sheet, fade };
};

const VIEWS: [RoomView, string][] = [
  ["photo", "Photo view"],
  ["window", "Window"],
  ["desk", "Desk"],
  ["door", "Door & closet"],
  ["dollhouse", "Dollhouse"],
];

// the lamp's settings are remembered in this browser only; storage can be unavailable, so it's optional
const LAMP_KEY = "portfolio-room-plain:lamp";
const loadLamp = (): LampSettings => {
  try {
    return { ...LAMP_DEFAULT, ...JSON.parse(localStorage.getItem(LAMP_KEY) ?? "{}") };
  } catch {
    return LAMP_DEFAULT;
  }
};
const saveLamp = (s: LampSettings) => {
  try {
    localStorage.setItem(LAMP_KEY, JSON.stringify(s));
  } catch {
    // not remembered; fine
  }
};

/** The plain 3D recreation of the real room, before the lighting and life of /room are layered on. */
/** keeps a glass surface's cursor highlight under the pointer */
const trackSpot = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/**
 * A dock button: an icon over a short label, every button the same width so the dock keeps an even
 * rhythm. `open` means its menu or panel is showing: a lens of glass slides to it. `on` means the
 * thing it controls is on: the icon lights amber with a small dot beneath. Hover is a quiet
 * highlight and a 1px rise; presses respond with a quick spring.
 */
const DockButton = ({
  label,
  onClick,
  open = false,
  on = false,
  badge,
  className = "",
  children,
}: {
  label: string;
  onClick: () => void;
  open?: boolean;
  on?: boolean;
  badge?: string;
  className?: string;
  children: ReactNode;
}) => (
  <motion.button
    type="button"
    onClick={onClick}
    aria-pressed={open || on}
    aria-label={badge ? `${label} (${badge})` : undefined}
    whileTap={{ scale: 0.95 }}
    transition={{ type: "spring", bounce: 0.15, duration: 0.25 }}
    className={`${className} group on-glass relative flex w-[62px] shrink-0 flex-col items-center gap-1 rounded-[14px] pb-2 pt-2 text-[10px] font-medium leading-none sm:w-[68px] sm:text-[11px] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-200 ${
      open ? "text-white" : "text-white/85 hover:text-white"
    }`}
  >
    {open && <motion.span layoutId="dock-lens" transition={SPRING} className="liquid-lens absolute inset-0 -z-10 rounded-[14px]" aria-hidden="true" />}
    {!open && <span className="absolute inset-0 -z-10 rounded-[14px] bg-white/0 transition-colors duration-200 group-hover:bg-white/[0.07]" aria-hidden="true" />}
    <span className={`relative grid h-6 w-6 place-items-center transition-[transform,color] duration-200 ease-out motion-safe:group-hover:-translate-y-px ${on ? "text-amber-200" : ""}`}>
      {children}
      {badge && (
        <span aria-hidden="true" className="absolute -right-3 -top-1.5 rounded-full bg-amber-200 px-1 text-[9px] font-semibold leading-[14px] text-[#1a1206] tabular-nums shadow-[0_1px_3px_rgba(0,0,0,0.35)]">{badge}</span>
      )}
    </span>
    <span className="tracking-[0.01em]">{label}</span>
    <span className={`absolute bottom-[3px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-amber-200 shadow-[0_0_6px_rgba(253,230,138,0.9)] transition-opacity duration-200 ${on ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
  </motion.button>
);

/**
 * `hosted` is for the standalone preview, which runs on a host that forbids frames from other
 * sites: hosted games and the playlist link out instead of embedding.
 */
const RoomPlain = ({ hosted = false }: { hosted?: boolean }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<PlainRoomHandle | null>(null);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  // clicking the desk chair sits you down in it, then the services page opens from that seat
  const [sitting, setSitting] = useState(false);
  const [view, setView] = useState<PlainRoomView>("photo");
  const viewRef = useRef<PlainRoomView>("photo");
  const lastRoomView = useRef<RoomView>("photo");
  const [consoleReady, setConsoleReady] = useState(false);
  const [section, setSection] = useState<PortfolioId | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [toast, setToast] = useState<{ id: PortfolioId; n: number; key: number } | null>(null);
  const [intro, setIntro] = useState(true);
  // the opening's clock starts when the room is actually on screen, not when the page loads
  const [roomShown, setRoomShown] = useState(false);
  // one pop-up at a time above the dock
  const [menu, setMenu] = useState<"portfolio" | "views" | null>(null);
  const [hoverView, setHoverView] = useState<RoomView | null>(null);
  const keyboardOpenRef = useRef(false);
  keyboardOpenRef.current = keyboardOpen;
  const sectionRef = useRef<PortfolioId | null>(null);
  sectionRef.current = section;
  const [found, setFound] = useState<PortfolioId[]>(loadFound);
  const [error, setError] = useState(false);
  const [lamp, setLamp] = useState<LampSettings>(loadLamp);
  const [panelOpen, setPanelOpen] = useState(false);
  const [target, setTarget] = useState<{ name: string; detail: string } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [radioOn, setRadioOn] = useState(false);
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem("portfolio-room-plain:muted") === "1";
    } catch {
      return false;
    }
  });
  const mutedRef = useRef(muted);
  const [sound, setSound] = useState<SoundSettings>(loadSound);
  const soundRef = useRef(sound);
  const [soundOpen, setSoundOpen] = useState(false);
  const [skyMode, setSkyMode] = useState<SkyMode>("live");
  // trophies: earned ones are remembered; new ones pop up one at a time, top right, like a PS5
  const [earned, setEarned] = useState<TrophyId[]>(loadTrophies);
  const earnedRef = useRef(earned);
  const [trophyQueue, setTrophyQueue] = useState<TrophyId[]>([]);
  const award = useCallback((id: TrophyId) => {
    if (earnedRef.current.includes(id)) return;
    const next = [...earnedRef.current, id];
    const newOnes: TrophyId[] = [id];
    if (!next.includes("platinum") && TROPHIES.every((t) => t.id === "platinum" || next.includes(t.id))) {
      next.push("platinum");
      newOnes.push("platinum");
    }
    earnedRef.current = next;
    setEarned(next);
    saveTrophies(next);
    setTrophyQueue((q) => [...q, ...newOnes]);
  }, []);
  const awardRef = useRef(award);
  awardRef.current = award;
  const [playerOpen, setPlayerOpen] = useState(false);
  // R.V Bot, from the phone on the desk or the dock
  const [asking, setAsking] = useState(false);
  // on narrow screens the dock scrolls sideways; its right edge fades only while more lies beyond it
  const dockRef = useRef<HTMLElement>(null);
  const [dockMore, setDockMore] = useState(false);
  const measureDock = () => {
    const d = dockRef.current;
    if (d) setDockMore(d.scrollLeft + d.clientWidth < d.scrollWidth - 4);
  };
  useEffect(() => {
    measureDock();
    window.addEventListener("resize", measureDock);
    return () => window.removeEventListener("resize", measureDock);
    // the dock is remounted on the way back from the binoculars or the PlayStation
  }, [view]);
  const askingRef = useRef(false);
  askingRef.current = asking;
  // the whiteboard's drawing pad, open with the plain board to draw over
  const [pad, setPad] = useState<{ url: string; width: number; height: number } | null>(null);
  const padRef = useRef(false);
  padRef.current = !!pad;
  // the poster whose "what am I listening to" card is open
  const [poster, setPoster] = useState<PosterInfo | null>(null);
  // how many people are in the room right now, this visitor included (0 until connected)
  const [people, setPeople] = useState(0);
  // who they are and what each is doing, for the list under the head count
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const presenceRef = useRef<Awaited<ReturnType<typeof joinRoom>>>(null);
  // the game being played on the PS5, if any, and whether this tab is in the background
  const [game, setGame] = useState<string | null>(null);
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);

  // join the other visitors: share where we're standing, and draw them as ghosts
  useEffect(() => {
    let presence: Awaited<ReturnType<typeof joinRoom>> = null;
    let gone = false;
    void joinRoom(({ count, ghosts, visitors }) => {
      setPeople(count);
      setVisitors(visitors);
      roomRef.current?.setGhosts(ghosts);
    })
      .then((p) => {
        if (gone) p?.leave();
        else {
          presence = p;
          presenceRef.current = p;
          p?.setActivity(activityRef.current);
        }
      })
      .catch(() => {});
    const timer = window.setInterval(() => {
      const pose = roomRef.current?.getPose();
      if (pose && !document.hidden) presence?.sendPose(pose);
    }, 250);
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      gone = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      presenceRef.current = null;
      presence?.leave();
    };
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    // the loading screen (in index.html) says what's happening; building the room blocks the page
    // for a moment, so wait two frames for the new label to paint before starting
    window.__boot?.set(72, "Arranging the furniture…");
    let cancelled = false;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        if (!cancelled) build();
      });
    });
    const build = () => {
      try {
        roomRef.current = createPlainRoom(container, {
          initialLamp: loadLamp(),
          onLampChange: (s) => {
            setLamp(s);
            saveLamp(s);
          },
          onCandle: (lit) => {
            if (!lit) awardRef.current("make-a-wish");
          },
          onViewChange: (v) => {
            if (v === "binoculars") awardRef.current("rooftops");
            viewRef.current = v;
            if (v !== "binoculars" && v !== "console") lastRoomView.current = v;
            if (v !== "console") setConsoleReady(false);
            setView(v);
          },
          onScopeTarget: setTarget,
          onConsoleReady: () => setConsoleReady(true),
          onFirstFrame: () => {
            setRoomShown(true);
            window.__boot?.done();
          },
          onKeyboard: () => {
            setSection(null);
            setKeyboardOpen(true);
            awardRef.current("guestbook");
          },
          onPhone: () => {
            setMenu(null);
            setAsking(true);
          },
          onPortfolio: (id) => {
            if (id === "resume" && profile.resumePdf) openResume();
            else if (id === "services") {
              setSection(null);
              setSitting(true);
              roomRef.current?.setView("seat");
              const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.setTimeout(() => navigateRef.current("/services"), still ? 300 : 1700);
            } else setSection(id);
            setFound((f) => {
              if (f.includes(id)) return f;
              const next = [...f, id];
              // a newly found section gets its moment
              setToast({ id, n: next.length, key: Date.now() });
              try {
                localStorage.setItem(FOUND_KEY, JSON.stringify(next));
              } catch {
                // not remembered
              }
              return next;
            });
          },
          onLightSwitch: () => setPanelOpen(true),
          onRadioChange: setRadioOn,
          onSpeaker: playlist ? () => setPlayerOpen((o) => !o) : undefined,
          onHover: setHover,
          onWhiteboard: () => {
            // let the camera step up to the board first
            window.setTimeout(() => {
              const base = roomRef.current?.whiteboard.base();
              if (base?.url) setPad(base);
            }, 700);
          },
          onPoster: (p) => {
            setPlayerOpen(false);
            setPoster(p);
          },
          muted: mutedRef.current,
          sound: soundRef.current,
        });
        window.__boot?.set(92, "Switching on the lamp…");
        // this visitor's doodle, back on the whiteboard
        void loadDoodle().then((img) => img && roomRef.current?.whiteboard.setDoodle(img));
      } catch (e) {
        console.error("Failed to start the room:", e);
        setError(true);
        window.__boot?.done();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      // the console takes the keyboard while it's on screen
      if (viewRef.current === "console" || keyboardOpenRef.current) return;
      if (padRef.current) {
        if (key === "escape") setPad(null);
        return;
      }
      // typing a question isn't a shortcut
      if (askingRef.current) {
        if (key === "escape") setAsking(false);
        return;
      }
      if (sectionRef.current) {
        if (key === "escape") setSection(null);
        return;
      }
      if (key === "l") roomRef.current?.toggleLamp();
      else if (key === "m") setMuted((m) => !m);
      else if (key === "b") roomRef.current?.setView(viewRef.current === "binoculars" ? lastRoomView.current : "binoculars");
      else if (key === "escape") {
        if (viewRef.current === "binoculars") roomRef.current?.setView(lastRoomView.current);
        else {
          setPanelOpen(false);
          setSoundOpen(false);
          setMenu(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelled = true;
      cancelAnimationFrame(raf);
      roomRef.current?.dispose();
      roomRef.current = null;
    };
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
    roomRef.current?.setMuted(muted);
    try {
      localStorage.setItem("portfolio-room-plain:muted", muted ? "1" : "0");
    } catch {
      // not remembered
    }
  }, [muted]);

  useEffect(() => {
    soundRef.current = sound;
    roomRef.current?.setSound(sound);
    try {
      localStorage.setItem(SOUND_KEY, JSON.stringify(sound));
    } catch {
      // not remembered
    }
  }, [sound]);
  // the level each slider had before it was switched off, so switching it back on returns there
  const lastLevel = useRef({ effects: 1, ambience: 1 });
  const changeSound = (patch: Partial<SoundSettings>) => {
    setSound((s) => ({ ...s, ...patch }));
    // touching a sound setting means you want to hear it
    setMuted(false);
  };

  useEffect(() => {
    roomRef.current?.setSpeakerPlaying(playerOpen);
  }, [playerOpen]);

  // Projects turns the camera to the monitor, which shows the project being looked at
  const previewOnMonitor = useCallback((p: MonitorProject | null) => roomRef.current?.showProject(p), []);
  useEffect(() => {
    roomRef.current?.focusMonitor(section === "projects");
  }, [section]);

  const { reduce, pop, sheet, fade } = usePresets();
  const toggleMenu = (m: "portfolio" | "views" | "lights") => {
    if (m === "lights") {
      setMenu(null);
      setPanelOpen((o) => !o);
    } else {
      setPanelOpen(false);
      setMenu((cur) => (cur === m ? null : m));
    }
  };

  useEffect(() => {
    if (found.length >= 1) award("first-find");
    if (found.length === PORTFOLIO_IDS.length) award("all-found");
  }, [found, award]);
  // each trophy pop-up shows for a few seconds, then the next one comes in
  const trophyShown = trophyQueue[0];
  useEffect(() => {
    if (!trophyShown) return;
    roomRef.current?.chime();
    const id = window.setTimeout(() => setTrophyQueue((q) => q.slice(1)), 4200);
    return () => window.clearTimeout(id);
  }, [trophyShown, trophyQueue.length]);

  // the found card stays a few seconds; the opening title until it's read or the room is touched
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), toast.n === PORTFOLIO_IDS.length ? 6500 : 3600);
    return () => window.clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!roomShown) return;
    const done = () => setIntro(false);
    const id = window.setTimeout(done, 4600);
    window.addEventListener("pointerdown", done, { once: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("pointerdown", done);
    };
  }, [roomShown]);

  // the chrome (Home, dock) waits for the title to clear, then arrives: top first, dock a beat later
  const chromeIn = roomShown && !intro;
  const inBinoculars = view === "binoculars";
  const inConsole = view === "console";
  const away = inBinoculars || inConsole;

  // what this visitor is doing, shared with the others in the room (activity.ts)
  const activity = activityCode({
    away: hidden,
    view,
    game: inConsole ? game : null,
    asking,
    guestbook: keyboardOpen,
    drawing: !!pad,
    poster: poster?.album ?? null,
    section,
    music: !!playlist && playerOpen,
  });
  const activityRef = useRef(activity);
  activityRef.current = activity;
  useEffect(() => {
    presenceRef.current?.setActivity(activity);
  }, [activity]);
  // leaving the PS5 ends the game
  useEffect(() => {
    if (!inConsole) setGame(null);
  }, [inConsole]);

  return (
    <main className="fixed inset-0 bg-[#0d0e11] text-white">
      <div ref={containerRef} className="absolute inset-0" />
      {/* sitting down: the view dims as you settle into the chair, and the services page fades up from there */}
      <div
        className={`pointer-events-none absolute inset-0 z-[60] bg-[#0b0c0f] transition-opacity ease-out ${sitting ? "opacity-100 delay-[1100ms] duration-500" : "opacity-0 duration-0"}`}
        aria-hidden="true"
      />
      {error && <p className="absolute inset-0 grid place-items-center text-white/70">This browser can't show the 3D room.</p>}

      <div className="pointer-events-none absolute inset-x-0 top-0 z-[6] flex items-start justify-between gap-4 p-4">
        <motion.div
          className="flex flex-col items-start gap-2"
          initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-10px)" }}
          animate={chromeIn ? { opacity: 1, transform: "translateY(0px)" } : undefined}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          {/* the room is the home page, so the corner carries the name instead of a way back */}
          <p className={`liquid-glass on-glass rounded-full px-4 py-2 text-sm leading-tight ${inBinoculars ? "hidden sm:block" : ""}`}>
            <span className="font-semibold text-white">Shajith Sasikumar</span>
            <span className="ml-2 text-white/55">Electrical Engineering</span>
          </p>
          {/* the whole portfolio on one page, for anyone in a hurry */}
          {!away && (
            <Link to="/quick" className={`${chip} !py-1.5 text-xs`}>
              <ScrollText className="h-3.5 w-3.5 text-amber-200" /> Quick view
            </Link>
          )}
          {!away && found.length === PORTFOLIO_IDS.length && (
            <p className="rounded-full bg-black/40 px-4 py-1.5 text-xs text-amber-100/85 backdrop-blur-md" aria-live="polite">
              You found the whole portfolio
            </p>
          )}
        </motion.div>
        <motion.div
          className="flex flex-col items-end gap-2"
          initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-10px)" }}
          animate={chromeIn ? { opacity: 1, transform: "translateY(0px)" } : undefined}
          transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.05 }}
        >
          {!away && people > 0 && (
            <div className="pointer-events-auto relative flex flex-col items-end">
              <button
                type="button"
                aria-expanded={peopleOpen}
                onClick={() => setPeopleOpen((o) => !o)}
                className="liquid-glass on-glass flex items-center gap-2 rounded-full py-1.5 pl-3 pr-2.5 text-xs text-white/90 transition-colors duration-150 hover:text-white"
              >
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                {/* everyone's colour, overlapping like avatars */}
                {people > 1 && (
                  <span className="flex -space-x-1.5" aria-hidden="true">
                    {visitors.filter((v) => !v.me).slice(0, 4).map((v) => (
                      <span key={v.id} className="h-4 w-4 rounded-full border border-black/40" style={{ background: `hsl(${Math.round(v.hue * 360)}, 85%, 62%)` }} />
                    ))}
                  </span>
                )}
                <span aria-live="polite">{people === 1 ? "Just you here right now" : `${people} people here now`}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-white/60 transition-transform duration-200 ${peopleOpen ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {peopleOpen && (
                  <motion.ul
                    key="people"
                    {...pop}
                    style={{ transformOrigin: "top right" }}
                    className="absolute right-0 top-full z-20 mt-2 w-64 space-y-1 liquid-glass-panel rounded-2xl p-2"
                    aria-label="Who's in the room"
                  >
                    {visitors.map((v) => {
                      const doing = describeActivity(v.activity) ?? describeActivity("look")!;
                      return (
                        <li key={v.id} className="flex items-center gap-2.5 rounded-xl px-2.5 py-2">
                          <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: `hsl(${Math.round(v.hue * 360)}, 85%, 62%)`, boxShadow: `0 0 10px hsl(${Math.round(v.hue * 360)}, 85%, 62%)` }} aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-white">
                              {v.name}
                              {v.me && <span className="font-normal text-white/50"> (you)</span>}
                            </span>
                            <span className="block truncate text-xs text-white/60">
                              <span aria-hidden="true">{doing.icon} </span>
                              {doing.text}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                    {people === 1 && <li className="px-2.5 pb-1.5 pt-0.5 text-xs text-white/45">Share the link and you'll see each other here, live.</li>}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          )}
          <button type="button" className={chip} aria-expanded={soundOpen} aria-label={`Sound settings${muted ? " (muted)" : ""}`} onClick={() => setSoundOpen((o) => !o)}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          {radioOn && !away && (
            <button type="button" className={chip} onClick={() => roomRef.current?.toggleRadio()}>
              <Radio className="h-4 w-4 text-amber-200" />
              <span className="text-left">
                <span className="block text-xs font-medium">{RADIO_STATION.name}</span>
                <span className="block text-[11px] text-white/55">{RADIO_STATION.show}</span>
              </span>
            </button>
          )}
        </motion.div>
        {inBinoculars && (
          <div className="min-w-0 text-right" aria-live="polite">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-200/70">Western University, London ON</p>
            {target && (
              <>
                <p className="text-base font-medium">{target.name}</p>
                <p className="text-sm text-white/60">{target.detail}</p>
              </>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>{pad && !away && (
        <motion.div key="pad" {...fade} className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-black/35 p-3" onPointerDown={(e) => e.target === e.currentTarget && setPad(null)}>
          <WhiteboardPad
            base={pad}
            onClose={() => setPad(null)}
            onSave={(doodle) => {
              roomRef.current?.ui("save");
              roomRef.current?.whiteboard.setDoodle(doodle);
              setPad(null);
            }}
          />
        </motion.div>
      )}</AnimatePresence>
      <AnimatePresence>{asking && !away && (
        <motion.div key="ask" {...fade} className="pointer-events-auto absolute inset-0 z-20 flex items-end justify-center bg-black/35 p-3 sm:items-center" onPointerDown={(e) => e.target === e.currentTarget && setAsking(false)}>
          <AskMe onClose={() => setAsking(false)} pagesInNewTab onSound={(kind) => roomRef.current?.ui(kind)} />
        </motion.div>
      )}</AnimatePresence>
      <AnimatePresence>{poster && !away && (
        <motion.div key={poster.album} {...pop} style={{ transformOrigin: "top left" }} className="pointer-events-auto absolute left-4 top-20 z-10">
          <NowPlaying poster={poster} onClose={() => setPoster(null)} />
        </motion.div>
      )}</AnimatePresence>
      <AnimatePresence>{playlist && playerOpen && (
        // kept mounted while open so the music carries on when the lights panel or binoculars are used
        <motion.div key="player" {...pop} style={{ transformOrigin: "top left" }} className={`pointer-events-auto absolute left-4 top-20 z-10 w-[min(360px,calc(100%-32px))] liquid-glass-panel overflow-hidden rounded-[24px] ${away ? "invisible" : ""}`}>
          <div className="flex items-center justify-between px-4 py-2.5">
            <p className="text-xs uppercase tracking-[0.18em] text-amber-200/70">Desk speaker · {playlist.service}</p>
            <button type="button" aria-label="Close the player" className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white" onClick={() => setPlayerOpen(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          {hosted ? (
            <a href={playlist.open} target="_blank" rel="noopener noreferrer" className="m-4 mt-0 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">
              Open my playlist on {playlist.service}
            </a>
          ) : (
            <iframe title={`My playlist on ${playlist.service}`} src={playlist.embed} className="block h-[152px] w-full border-0 sm:h-[352px]" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
          )}
        </motion.div>
      )}</AnimatePresence>
      {!roomShown && <div className="absolute inset-0 z-30 bg-black" aria-hidden="true" />}
      {/* the opening: the room surfaces from black while the name rises out of a mask, word by word */}
      <AnimatePresence>
        {intro && roomShown && (
          <motion.div
            key="intro"
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center text-center"
            exit={reduce ? { opacity: 0, transition: { duration: 0.3 } } : { opacity: 0, transform: "translateY(-10px)", transition: { duration: 0.6, ease: EASE_OUT } }}
          >
            <motion.div className="absolute inset-0 bg-black" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: reduce ? 0.3 : 1.8, ease: EASE_OUT, delay: reduce ? 0 : 0.15 }} />
            {/* a soft pool of shade keeps the type legible without a heavy text shadow */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_center,rgba(0,0,0,0.6),rgba(0,0,0,0.15)_70%,transparent)]" />
            <motion.p
              className="relative mb-4 text-[11px] font-semibold uppercase tracking-[0.42em] text-amber-100/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] sm:text-xs"
              initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(6px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.25 }}
            >
              Welcome in
            </motion.p>
            <h1 className="relative flex gap-[0.24em] text-5xl font-semibold leading-none tracking-[-0.045em] text-white sm:text-7xl" aria-label="Shajith's room">
              {["Shajith's", "room"].map((word, i) => (
                <span key={word} className="inline-block overflow-hidden pb-[0.14em]" aria-hidden="true">
                  <motion.span
                    className="inline-block"
                    initial={reduce ? { opacity: 0 } : { transform: "translateY(110%)" }}
                    animate={reduce ? { opacity: 1 } : { transform: "translateY(0%)" }}
                    transition={{ duration: reduce ? 0.3 : 1, ease: EASE_OUT, delay: 0.4 + i * 0.09 }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>
            {/* a hairline draws out from the centre */}
            <motion.span
              className="relative mt-4 block h-px w-40 bg-gradient-to-r from-transparent via-amber-100/70 to-transparent sm:w-56"
              initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 50% 0 50%)" }}
              animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0% 0 0%)" }}
              transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.85 }}
              aria-hidden="true"
            />
            <motion.p
              className="relative mt-4 text-sm text-white/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)] sm:text-base"
              initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(6px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 1.05 }}
            >
              Everything here means something. Click around.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* a trophy, PS5-style: slides in at the top right with its tier colour */}
      <div className="pointer-events-none absolute right-4 top-[4.5rem] z-30 flex justify-end">
        <AnimatePresence mode="wait">
          {trophyShown && (() => {
            const t = TROPHIES.find((x) => x.id === trophyShown)!;
            return (
              <motion.div
                key={`${t.id}-${trophyQueue.length}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(24px)" }}
                animate={{ opacity: 1, transform: "translateX(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateX(24px)", transition: { duration: 0.2 } }}
                transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
                className="flex w-[min(320px,calc(100vw-32px))] items-center gap-3 rounded-2xl border border-white/10 bg-[#101218]/90 p-3 pr-4 shadow-[0_18px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl"
                role="status"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: `radial-gradient(circle at 35% 30%, ${TIER_COLORS[t.tier]}, ${TIER_COLORS[t.tier]}55 70%)` }}>
                  <Trophy className="h-5 w-5 text-[#101218]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] text-white/60">You earned a trophy</span>
                  <span className="block truncate font-semibold text-white">{t.title}</span>
                  <span className="block truncate text-xs text-white/55">
                    <span className="capitalize" style={{ color: TIER_COLORS[t.tier] }}>{t.tier}</span> · {t.detail}
                  </span>
                </span>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>

      {/* a section just found: a glass card with a ring filling to the new count */}
      <AnimatePresence>
        {toast && (
          <div className="pointer-events-none absolute left-4 right-4 top-[4.5rem] z-20 flex justify-start">
            <motion.div
              key={toast.key}
              initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-14px) scale(0.95)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(-14px) scale(0.97)", transition: { duration: 0.2, ease: EASE_OUT } }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
              className="liquid-glass on-glass flex items-center gap-3 rounded-full py-2 pl-2 pr-5"
              role="status"
            >
              <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3" />
                <motion.circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#fcd99a"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: (toast.n - 1) / PORTFOLIO_IDS.length }}
                  animate={{ pathLength: toast.n / PORTFOLIO_IDS.length }}
                  transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                />
              </svg>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-amber-200/80">
                  {toast.n === PORTFOLIO_IDS.length ? "The whole portfolio" : `Found ${toast.n} of ${PORTFOLIO_IDS.length}`}
                </p>
                <p className="text-sm font-medium text-white">
                  {toast.n === PORTFOLIO_IDS.length ? "You found everything. Thanks for looking around." : `${PORTFOLIO_SPOTS[toast.id].title}, behind ${PORTFOLIO_SPOTS[toast.id].object.replace(/^The /, "the ")}`}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* finding all eight: a shower of gold confetti */}
      {toast?.n === PORTFOLIO_IDS.length && !reduce && (
        <div key={toast.key} className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 70 }, (_, i) => {
            const x = (i * 37) % 100;
            const hue = ["#fcd99a", "#ffb46e", "#ffffff", "#f7a6c4", "#a47bff"][i % 5];
            return (
              <motion.span
                key={i}
                className="absolute top-0 block h-2.5 w-1.5 rounded-[2px]"
                style={{ left: `${x}%`, background: hue }}
                initial={{ y: -20, rotate: 0, opacity: 1 }}
                animate={{ y: "105vh", rotate: 360 + ((i * 53) % 360), x: ((i * 29) % 80) - 40, opacity: [1, 1, 0] }}
                transition={{ duration: 2.6 + ((i * 7) % 10) / 10, delay: ((i * 13) % 20) / 20, ease: [0.3, 0.6, 0.5, 1] }}
              />
            );
          })}
        </div>
      )}

      <RoomConsole
        open={inConsole && consoleReady}
        onExit={() => roomRef.current?.setView(lastRoomView.current)}
        onPlay={(game) => {
          setGame(game);
          award("player-one");
          if (markGamePlayed(game) >= ALL_GAMES.length) award("game-night");
        }}
        onWin={() => award("to-be-continued")}
        muted={muted}
        volume={sound.effects}
      />
      {keyboardOpen && !away && <FidgetKeyboard muted={muted} volume={sound.effects} onClose={() => setKeyboardOpen(false)} />}
      <AnimatePresence>{section && !away && (
        // a section of the portfolio, found in the room
        <motion.div key="section" {...sheet} className="pointer-events-auto absolute inset-y-0 right-0 z-10 flex w-full max-w-xl flex-col liquid-glass-panel rounded-l-[28px]" role="dialog" aria-label={PORTFOLIO_SPOTS[section].title}>
          <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 pb-4 pt-6">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-200/70">
                {found.includes(section) ? `Found · ${PORTFOLIO_SPOTS[section].object}` : "Portfolio · also hidden somewhere in the room"}
              </p>
              <h2 className="mt-1 text-2xl font-bold">{PORTFOLIO_SPOTS[section].title}</h2>
            </div>
            <button type="button" aria-label="Close (Esc)" className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white" onClick={() => setSection(null)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">
            <div key={section} className="stagger-in">
              <PortfolioPage id={section} onPreview={previewOnMonitor} />
            </div>
          </div>
        </motion.div>
      )}</AnimatePresence>
      <AnimatePresence>{hover && !away && (
        <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-center">
          <motion.p key={hover} {...fade} className="liquid-glass on-glass rounded-full px-4 py-1.5 text-xs text-white/90">
            {hover}
          </motion.p>
        </div>
      )}</AnimatePresence>
      {/* tapping anywhere outside an open menu or panel closes it (there's no Esc key on a phone) */}
      {(menu || panelOpen || soundOpen) && !away && (
        <div
          className="pointer-events-auto absolute inset-0 z-[5]"
          aria-hidden="true"
          onPointerDown={() => {
            setMenu(null);
            setPanelOpen(false);
            setSoundOpen(false);
          }}
        />
      )}
      {/* sound: everything on or off, then effects and ambience on their own, and what's outside */}
      <AnimatePresence>{soundOpen && (
        <motion.div key="sound" {...pop} onPointerMove={trackSpot} style={{ transformOrigin: "top right" }} className="pointer-events-auto absolute right-4 top-[4.25rem] z-20 w-[min(300px,calc(100%-32px))] liquid-glass-panel glass-spot rounded-[24px] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Sound</h2>
            <button type="button" aria-label="Close sound settings" className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white" onClick={() => setSoundOpen(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <label className="mb-4 flex items-center justify-between text-sm text-white/80">
            <span>
              All sound <span className="text-xs text-white/40">(M)</span>
            </span>
            <input type="checkbox" className="h-4 w-4 accent-amber-300" checked={!muted} onChange={(e) => setMuted(!e.target.checked)} />
          </label>
          <div className={`grid gap-4 transition-opacity duration-200 ${muted ? "opacity-45" : ""}`}>
            {(
              [
                ["effects", "Sound effects", "Clicks, squeaks, spritzes and the keyboard"],
                ["ambience", "Ambience", "What you hear outside, and the room's hush"],
              ] as const
            ).map(([key, name, hint]) => (
              <div key={key} className="grid gap-1.5 text-sm text-white/80">
                <span className="flex items-center justify-between gap-3">
                  <label htmlFor={`sound-${key}`}>{name}</label>
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-white/50 tabular-nums">{sound[key] === 0 ? "Off" : `${Math.round(sound[key] * 100)}%`}</span>
                    {/* a plain on/off, so turning it off doesn't mean dragging the slider to zero */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={sound[key] > 0}
                      aria-label={`${name} ${sound[key] > 0 ? "on" : "off"}`}
                      onClick={() => {
                        if (sound[key] > 0) {
                          lastLevel.current[key] = sound[key];
                          changeSound({ [key]: 0 });
                        } else changeSound({ [key]: lastLevel.current[key] || 0.6 });
                      }}
                      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-150 ${sound[key] > 0 ? "bg-amber-300/80" : "bg-white/15"}`}
                    >
                      <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-150 ease-out ${sound[key] > 0 ? "translate-x-4" : ""}`} />
                    </button>
                  </span>
                </span>
                <input id={`sound-${key}`} type="range" min={0} max={100} value={Math.round(sound[key] * 100)} className="accent-amber-300" onChange={(e) => changeSound({ [key]: Number(e.target.value) / 100 })} />
                <span className="text-xs text-white/45">{hint}</span>
              </div>
            ))}
            <div>
              <p className="mb-2 text-sm text-white/80">Outside</p>
              <div className="flex flex-wrap gap-2">
                {OUTSIDE_SOUNDS.map(([id, name]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={sound.outside === id}
                    className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/75 hover:border-white/30 hover:text-white aria-pressed:border-amber-200/60 aria-pressed:text-amber-100"
                    onClick={() => changeSound({ outside: id })}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            {playlist && <p className="text-xs text-white/45">Music plays from the speaker on the desk, with its own volume.</p>}
          </div>
        </motion.div>
      )}</AnimatePresence>

      <AnimatePresence>{panelOpen && !away && (
        <motion.div key="lights" {...pop} onPointerMove={trackSpot} style={{ transformOrigin: "bottom right" }} className="pointer-events-auto absolute bottom-32 right-4 z-10 max-h-[calc(100%-12rem)] w-[min(320px,calc(100%-32px))] overflow-y-auto overscroll-contain liquid-glass-panel glass-spot rounded-[24px] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">Lights</h2>
            <button type="button" aria-label="Close light settings" className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white" onClick={() => setPanelOpen(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-2 text-xs uppercase tracking-[0.18em] text-amber-200/70">Sky</p>
          <div className="mb-5 flex flex-wrap gap-2">
            {SKY_MODES.map(([id, name]) => (
              <button
                key={id}
                type="button"
                aria-pressed={skyMode === id}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/75 hover:border-white/30 hover:text-white aria-pressed:border-amber-200/60 aria-pressed:text-amber-100"
                onClick={() => {
                  setSkyMode(id);
                  roomRef.current?.setSky(id);
                  if (id !== "live") award("change-of-scene");
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <p className="mb-3 text-xs uppercase tracking-[0.18em] text-amber-200/70">Floor lamp</p>
          <label className="mb-4 flex items-center justify-between text-sm text-white/80">
            Switched on
            <input id="lamp-on" type="checkbox" className="h-4 w-4 accent-amber-300" checked={lamp.on} onChange={(e) => roomRef.current?.setLamp({ on: e.target.checked })} />
          </label>
          <label className="mb-4 grid gap-2 text-sm text-white/80" htmlFor="lamp-brightness">
            <span className="flex justify-between">
              Brightness <span className="font-mono text-xs text-white/50 tabular-nums">{Math.round(lamp.brightness * 100)}%</span>
            </span>
            <input
              id="lamp-brightness"
              type="range"
              min={15}
              max={150}
              value={Math.round(lamp.brightness * 100)}
              className="accent-amber-300"
              onChange={(e) => roomRef.current?.setLamp({ brightness: Number(e.target.value) / 100, on: true })}
            />
          </label>
          <p className="mb-2 text-sm text-white/80">Bulb colour</p>
          <div className="flex flex-wrap gap-2">
            {LAMP_COLORS.map(([name, hex]) => (
              <button
                key={hex}
                type="button"
                aria-pressed={lamp.color === hex}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-white/75 hover:border-white/30 hover:text-white aria-pressed:border-amber-200/60 aria-pressed:text-amber-100"
                onClick={() => roomRef.current?.setLamp({ color: hex, on: true })}
              >
                <span className="h-3 w-3 rounded-full" style={{ background: hex }} /> {name}
              </button>
            ))}
          </div>
          <div className="mt-5 grid gap-3 border-t border-white/10 pt-4">
            <p className="text-xs uppercase tracking-[0.18em] text-amber-200/70">Desk lamp</p>
            <label className="flex items-center justify-between text-sm text-white/80">
              Switched on
              <input id="light-desk" type="checkbox" className="h-4 w-4 accent-amber-300" checked={lamp.desk} onChange={() => roomRef.current?.toggleLight("desk")} />
            </label>
            <label className="grid gap-2 text-sm text-white/80" htmlFor="desk-brightness">
              <span className="flex justify-between">
                Brightness <span className="font-mono text-xs text-white/50 tabular-nums">{Math.round(lamp.deskBrightness * 100)}%</span>
              </span>
              <input
                id="desk-brightness"
                type="range"
                min={20}
                max={150}
                value={Math.round(lamp.deskBrightness * 100)}
                className="accent-amber-300"
                onChange={(e) => roomRef.current?.setLamp({ deskBrightness: Number(e.target.value) / 100, desk: true })}
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {DESK_TONES.map(([name, hex]) => (
                <button
                  key={hex}
                  type="button"
                  aria-pressed={lamp.deskTone === hex}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-white/75 hover:border-white/30 hover:text-white aria-pressed:border-amber-200/60 aria-pressed:text-amber-100"
                  onClick={() => roomRef.current?.setLamp({ deskTone: hex, desk: true })}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: hex }} /> {name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 grid gap-3 border-t border-white/10 pt-4">
            <p className="text-xs uppercase tracking-[0.18em] text-amber-200/70">Sunset lamp</p>
            <label className="flex items-center justify-between text-sm text-white/80">
              Switched on
              <input id="light-sunset" type="checkbox" className="h-4 w-4 accent-amber-300" checked={lamp.sunset} onChange={() => roomRef.current?.toggleLight("sunset")} />
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SUNSET_STYLES).map(([name, stops]) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={lamp.sunsetStyle === name}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-white/75 hover:border-white/30 hover:text-white aria-pressed:border-amber-200/60 aria-pressed:text-amber-100"
                  onClick={() => roomRef.current?.setLamp({ sunsetStyle: name, sunset: true })}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: `radial-gradient(circle, ${stops.join(", ")})` }} /> {name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 grid gap-3 border-t border-white/10 pt-4">
            <label className="flex items-center justify-between text-sm text-white/80">
              Ceiling light
              <input id="light-ceiling" type="checkbox" className="h-4 w-4 accent-amber-300" checked={lamp.ceiling} onChange={() => roomRef.current?.toggleLight("ceiling")} />
            </label>
            <div className="flex flex-wrap gap-2">
              {CEILING_TONES.map(([name, hex]) => (
                <button
                  key={hex}
                  type="button"
                  aria-pressed={lamp.ceilingTone === hex}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-white/75 hover:border-white/30 hover:text-white aria-pressed:border-amber-200/60 aria-pressed:text-amber-100"
                  onClick={() => roomRef.current?.setLamp({ ceilingTone: hex, ceiling: true })}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: hex }} /> {name}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}</AnimatePresence>

      {/* the portfolio menu: every section, found or not */}
      <AnimatePresence>{menu === "portfolio" && !away && (
        <motion.div key="portfolio" {...pop} onPointerMove={trackSpot} style={{ transformOrigin: "bottom center" }} className="pointer-events-auto absolute inset-x-4 bottom-32 z-10 mx-auto max-h-[calc(100%-12rem)] max-w-2xl overflow-y-auto overscroll-contain liquid-glass-panel glass-spot rounded-[26px] p-5 sm:p-6" role="dialog" aria-label="My portfolio">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">My portfolio</h2>
              <p className="mt-0.5 text-sm text-white/60">Pick a section, or find each one hidden in the room.</p>
            </div>
            <button type="button" aria-label="Close" className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white" onClick={() => setMenu(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <motion.div className="grid gap-2 sm:grid-cols-2" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.035, delayChildren: 0.05 } } }}>
            {PORTFOLIO_IDS.map((id) => {
              const isFound = found.includes(id);
              return (
                <motion.button
                  key={id}
                  type="button"
                  variants={{ hidden: { opacity: 0, y: reduce ? 0 : 8 }, show: { opacity: 1, y: 0, transition: SPRING } }}
                  whileTap={{ scale: 0.97 }}
                  whileHover={reduce ? undefined : { y: -2, transition: { type: "spring", bounce: 0.35, duration: 0.3 } }}
                  onClick={() => {
                    setMenu(null);
                    if (id === "resume" && profile.resumePdf) openResume();
                    else setSection(id);
                  }}
                  className="sheen group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors hover:border-amber-200/40 hover:bg-white/[0.09]"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-white">{PORTFOLIO_SPOTS[id].title}</span>
                    <span className="block truncate text-xs text-white/50">{isFound ? `Found · ${PORTFOLIO_SPOTS[id].object}` : "Still hidden in the room"}</span>
                  </span>
                  {isFound ? <Check className="h-4 w-4 shrink-0 text-amber-200 transition-transform duration-200 group-hover:scale-125" /> : <ArrowUpRight className="h-4 w-4 shrink-0 text-white/35 transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/80" />}
                </motion.button>
              );
            })}
          </motion.div>
          {/* the trophy shelf: what's been earned so far */}
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-amber-200/70">
              <span>Trophies</span>
              <span className="font-mono normal-case tracking-normal text-white/50">
                {earned.length}/{TROPHIES.length}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {TROPHIES.map((t) => {
                const has = earned.includes(t.id);
                return (
                  <span
                    key={t.id}
                    title={`${t.title}: ${t.detail}`}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${has ? "border-white/15 text-white/85" : "border-white/5 text-white/30"}`}
                  >
                    <Trophy className="h-3.5 w-3.5" style={{ color: has ? TIER_COLORS[t.tier] : undefined }} />
                    {has ? t.title : "???"}
                  </span>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}</AnimatePresence>

      {/* camera views */}
      <AnimatePresence>{menu === "views" && !away && (
        <div className="pointer-events-none absolute inset-x-0 bottom-32 z-10 flex justify-center"><motion.div key="views" {...pop} onPointerLeave={() => setHoverView(null)} style={{ transformOrigin: "bottom center" }} className="pointer-events-auto isolate w-56 overflow-hidden liquid-glass-panel rounded-[22px] py-2 animate-in fade-in slide-in-from-bottom-2 duration-200" role="menu" aria-label="Views">
          {VIEWS.map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="menuitemradio"
              aria-checked={view === v}
              onClick={() => {
                setMenu(null);
                roomRef.current?.setView(v);
              }}
              onPointerEnter={() => setHoverView(v)}
              className="relative flex w-full items-center justify-between px-4 py-2 text-left text-sm text-white/80 transition-colors hover:text-white"
            >
              {hoverView === v && <motion.span layoutId="views-hover" transition={SPRING} className="liquid-lens absolute inset-x-1.5 inset-y-0.5 -z-10 rounded-xl" aria-hidden="true" />}
              {label}
              {view === v && <Check className="h-4 w-4 text-amber-200" />}
            </button>
          ))}
        </motion.div></div>
      )}</AnimatePresence>

      {/* the dock */}
      <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-[6] flex flex-col items-center gap-2 px-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))] ${inConsole ? "hidden" : ""}`}>
        {inBinoculars ? (
          <>
            <button type="button" className={chip} onClick={() => roomRef.current?.setView(lastRoomView.current)}>
              Back to the room<span className="hidden [@media(pointer:fine)]:inline"> (Esc)</span>
            </button>
            <p className="text-xs text-white/50">
              Drag to look around · <span className="[@media(pointer:coarse)]:hidden">scroll</span>
              <span className="hidden [@media(pointer:coarse)]:inline">pinch</span> to zoom
            </p>
          </>
        ) : (
          <>
            <motion.nav
              initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(20px) scale(0.97)" }}
              animate={chromeIn ? { opacity: 1, transform: "translateY(0px) scale(1)" } : undefined}
              transition={{ type: "spring", bounce: 0, duration: 0.6, delay: 0.12 }}
              ref={dockRef}
              onScroll={measureDock}
              onPointerMove={trackSpot}
              className={`liquid-glass glass-spot pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[22px] p-1.5 [scrollbar-width:none] ${dockMore ? "[mask-image:linear-gradient(to_right,black_86%,transparent)]" : ""}`}
              aria-label="Room controls"
            >
              {/* the portfolio itself, then the room's controls: two groups told apart by spacing
                  and a divider rather than by boxes inside the dock */}
              <DockButton label="Portfolio" open={menu === "portfolio"} onClick={() => toggleMenu("portfolio")} badge={`${found.length}/${PORTFOLIO_IDS.length}`}>
                <LayoutGrid className="h-5 w-5" />
              </DockButton>
              {/* what I build is the site's main focus, so it's one tap away (it's also the desk chair) */}
              <DockButton
                label="Services"
                open={section === "services"}
                onClick={() => {
                  setMenu(null);
                  setPanelOpen(false);
                  setSoundOpen(false);
                  setSection("services");
                }}
              >
                <Briefcase className="h-5 w-5" />
              </DockButton>
              {/* getting in touch, one tap away (it's also the calendar on the door) */}
              <DockButton
                label="Contact"
                open={section === "contact"}
                onClick={() => {
                  setMenu(null);
                  setPanelOpen(false);
                  setSoundOpen(false);
                  setSection("contact");
                }}
              >
                <CalendarDays className="h-5 w-5" />
              </DockButton>
              {/* R.V Bot (it's also my phone on the desk) */}
              <DockButton
                label="R.V Bot"
                open={asking}
                onClick={() => {
                  setMenu(null);
                  setPanelOpen(false);
                  setSoundOpen(false);
                  setAsking((a) => !a);
                }}
              >
                <MessageCircle className="h-5 w-5" />
              </DockButton>
              <span className="mx-2 my-2.5 w-px shrink-0 self-stretch bg-white/15" aria-hidden="true" />
              <DockButton label="PlayStation" onClick={() => roomRef.current?.setView("console")}>
                <Gamepad2 className="h-5 w-5" />
              </DockButton>
              <DockButton label="Binoculars" onClick={() => roomRef.current?.setView("binoculars")}>
                <Binoculars className="h-5 w-5" />
              </DockButton>
              <DockButton label="Music" on={playlist ? playerOpen : radioOn} onClick={() => (playlist ? setPlayerOpen((o) => !o) : roomRef.current?.toggleRadio())}>
                <Radio className="h-5 w-5" />
              </DockButton>
              <DockButton label="Lamp" className="hidden sm:flex" on={lamp.on} onClick={() => roomRef.current?.toggleLamp()}>
                {lamp.on ? <Lightbulb className="h-5 w-5" /> : <LightbulbOff className="h-5 w-5" />}
              </DockButton>
              <DockButton label="Lights" open={panelOpen} onClick={() => toggleMenu("lights")}>
                <SlidersHorizontal className="h-5 w-5" />
              </DockButton>
              <DockButton label="Views" open={menu === "views"} onClick={() => toggleMenu("views")}>
                <Camera className="h-5 w-5" />
              </DockButton>
            </motion.nav>
            <motion.p
              className="on-glass hidden text-center text-xs text-white/75 sm:block"
              initial={{ opacity: 0 }}
              animate={chromeIn ? { opacity: 1 } : undefined}
              transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.3 }}
            >
              Drag to look around · click things in the room · L lamp · B binoculars · M mute
            </motion.p>
          </>
        )}
      </div>
    </main>
  );
};

export default RoomPlain;

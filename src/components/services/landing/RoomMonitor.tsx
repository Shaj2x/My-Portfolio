import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Hand, MousePointerClick } from "lucide-react";
import type { PlainRoomHandle } from "@/components/room/createPlainRoom";
import { MonitorBoot } from "./MonitorBoot";

/*
 * A desktop monitor whose screen is the real 3D room, running live. On a computer you drag across
 * the screen to look around the room, and a click (a press that didn't drag) steps you inside. On a
 * touch screen a tap steps inside and a swipe still scrolls the page. A hint bar along the bottom of
 * the screen says so, and the button under the monitor does the same for keyboards. The room stops
 * drawing while the monitor is scrolled out of sight.
 */
/** fired by the hero's "Step into my room" button: zoom into the monitor, then go in */
export const ENTER_ROOM = "svc:enter-room";

export const RoomMonitor = () => {
  const ref = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const entering = useRef(false);
  const navigate = useNavigate();
  const [shown, setShown] = useState(false);
  // the boot screen stays up long enough to build the whole room and light the lamp (about 4.6s),
  // even when the 3D room is ready sooner; the real room fades in once both are done
  const [booted, setBooted] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setBooted(true), reduce ? 0 : 4600);
    return () => window.clearTimeout(t);
  }, []);
  const live = shown && booted;
  // the room couldn't start (no WebGL): the boot screen says so instead of loading forever
  const [failed, setFailed] = useState(false);
  const [dragged, setDragged] = useState(false);
  const down = useRef<{ x: number; y: number } | null>(null);
  const fine = typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    let room: PlainRoomHandle | null = null;
    let cancelled = false;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      room?.setPaused(!visible);
    });
    io.observe(container);
    // build the room once the page has drawn and the browser is idle, not while it's still drawing
    // the page: the boot screen covers it for 4.6s anyway, and on a phone the 3D setup would
    // otherwise hold up everything else on first load
    const idle = new Promise<void>((done) => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          // Safari has no requestIdleCallback: a short wait does the same job there
          if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => done(), { timeout: 1200 });
          else setTimeout(done, 300);
        }),
      );
    });
    idle
      .then(() => import("@/components/room/createPlainRoom"))
      .then(({ createPlainRoom }) => {
        if (cancelled) return;
        try {
          room = createPlainRoom(container, { preview: true, muted: true, onFirstFrame: () => setShown(true) });
          room.setPaused(!visible);
        } catch {
          // no WebGL: the boot screen says so, and a click still goes in
          setFailed(true);
        }
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      io.disconnect();
      room?.dispose();
    };
  }, []);

  /**
   * Step inside: the monitor flies toward you until its screen fills the window (everything else on
   * the page fades away), the picture dips to dark, and the room page takes over. Under reduced motion
   * it goes straight in.
   */
  const enter = () => {
    if (entering.current) return;
    entering.current = true;
    const wrap = root.current;
    const scr = screen.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!wrap || !scr || reduce || typeof wrap.animate !== "function") {
      navigate("/");
      return;
    }
    const w = wrap.getBoundingClientRect();
    const r = scr.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    // cover the whole window with the screen, with a little to spare so no bezel shows at the edges
    const scale = Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.04;
    wrap.style.transformOrigin = `${cx - w.left}px ${cy - w.top}px`;
    document.documentElement.classList.add("svc-entering");
    const zoom = wrap.animate(
      [{ transform: "translate(0px, 0px) scale(1)" }, { transform: `translate(${window.innerWidth / 2 - cx}px, ${window.innerHeight / 2 - cy}px) scale(${scale})` }],
      { duration: 950, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "forwards" },
    );
    // a dip to dark at the end, so the cut to the room page is clean
    const veil = document.createElement("div");
    veil.setAttribute("aria-hidden", "true");
    veil.style.cssText = "position:fixed;inset:0;z-index:100;pointer-events:none;background:rgb(var(--svc-ink));opacity:0";
    document.body.appendChild(veil);
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 780, easing: "ease-in-out", fill: "forwards" });
    zoom.finished
      .catch(() => undefined)
      .then(() => window.setTimeout(() => {
        navigate("/");
        document.documentElement.classList.remove("svc-entering");
        veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: 150, easing: "ease-out", fill: "forwards" }).finished.finally(() => veil.remove());
      }, 90));
  };

  useEffect(() => {
    const go = () => enter();
    window.addEventListener(ENTER_ROOM, go);
    return () => {
      window.removeEventListener(ENTER_ROOM, go);
      document.documentElement.classList.remove("svc-entering");
    };
    // enter only reads refs and navigate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDown = (e: PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) enter();
    else setDragged(true);
  };

  return (
    <div ref={root} className="relative mx-auto w-full max-w-[1040px]">
      <div className="relative rounded-[18px] bg-svc-device p-[10px] shadow-[0_40px_80px_-30px_rgb(var(--svc-device)/0.55)] sm:p-[14px]">
        <div ref={screen} className="group relative aspect-[16/10] overflow-hidden rounded-[8px] bg-svc-tint">
          <div
            ref={ref}
            onPointerDown={onDown}
            onPointerUp={onUp}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${fine ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"} ${live ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
          {/* while the room loads, the screen boots up: the room sketches itself, then fades into the real thing */}
          <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out ${live ? "opacity-0" : "opacity-100"}`}>
            <MonitorBoot failed={failed} />
          </div>
          {/* the hint: always on, so nobody misses that the screen is the way in */}
          <div data-svc-fade className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3 sm:p-5">
            <span className="inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-svc-surface/90 px-4 py-2 text-[12px] font-medium text-svc-text shadow-svc-card backdrop-blur-md sm:text-[14px]">
              {fine && (
                <>
                  <span className={`inline-flex items-center gap-1.5 transition-opacity ${dragged ? "opacity-60" : ""}`}>
                    <Hand className="h-4 w-4 text-svc-accent-text" aria-hidden="true" /> Drag to look around
                  </span>
                  <span className="h-3 w-px bg-svc-border" aria-hidden="true" />
                </>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick className="h-4 w-4 text-svc-accent-text" aria-hidden="true" /> {fine ? "Click to step inside" : "Tap to step inside"}
              </span>
            </span>
          </div>
          {/* a live tag in the corner */}
          <span data-svc-fade className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-svc-surface/90 px-2.5 py-1 text-[12px] font-medium text-svc-text sm:left-5 sm:top-5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-svc-success" /> Live 3D · my actual room
          </span>
        </div>
      </div>
      <div className="mx-auto h-10 w-[13%] bg-gradient-to-b from-svc-device to-svc-device/80 sm:h-14" aria-hidden="true" />
      <div className="mx-auto h-3 w-[30%] rounded-t-[6px] bg-svc-device" aria-hidden="true" />
    </div>
  );
};

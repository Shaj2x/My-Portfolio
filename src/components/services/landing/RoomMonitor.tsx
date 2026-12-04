import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Hand, MousePointerClick } from "lucide-react";
import type { PlainRoomHandle } from "@/components/room/createPlainRoom";

/*
 * A desktop monitor whose screen is the real 3D room, running live. On a computer you drag across
 * the screen to look around the room, and a click (a press that didn't drag) steps you inside. On a
 * touch screen a tap steps inside and a swipe still scrolls the page. A hint bar along the bottom of
 * the screen says so, and the button under the monitor does the same for keyboards. The room stops
 * drawing while the monitor is scrolled out of sight.
 */
export const RoomMonitor = () => {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [shown, setShown] = useState(false);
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
    import("@/components/room/createPlainRoom")
      .then(({ createPlainRoom }) => {
        if (cancelled) return;
        try {
          room = createPlainRoom(container, { preview: true, muted: true, onFirstFrame: () => setShown(true) });
          room.setPaused(!visible);
        } catch {
          // no WebGL: the stand-in stays, and a click still goes in
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      io.disconnect();
      room?.dispose();
    };
  }, []);

  const onDown = (e: PointerEvent) => {
    down.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    const d = down.current;
    down.current = null;
    if (!d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) navigate("/");
    else setDragged(true);
  };

  return (
    <div className="relative mx-auto w-full max-w-[1040px]">
      <div className="relative rounded-[18px] border border-svc-border bg-svc-surface p-[10px] shadow-svc-lift sm:p-[14px]">
        <div className="group relative aspect-[16/10] overflow-hidden rounded-[8px] bg-svc-tint">
          <div
            ref={ref}
            onPointerDown={onDown}
            onPointerUp={onUp}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${fine ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"} ${shown ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
          {/* the hint: always on, so nobody misses that the screen is the way in */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3 sm:p-5">
            <span className="inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-svc-surface/90 px-4 py-2 text-[12px] font-medium text-svc-text shadow-svc-card backdrop-blur-md sm:text-[14px]">
              {fine && (
                <>
                  <span className={`inline-flex items-center gap-1.5 transition-opacity ${dragged ? "opacity-60" : ""}`}>
                    <Hand className="h-4 w-4 text-svc-accent" aria-hidden="true" /> Drag to look around
                  </span>
                  <span className="h-3 w-px bg-svc-border" aria-hidden="true" />
                </>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MousePointerClick className="h-4 w-4 text-svc-accent" aria-hidden="true" /> {fine ? "Click to step inside" : "Tap to step inside"}
              </span>
            </span>
          </div>
          {/* a live tag in the corner */}
          <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-svc-surface/90 px-2.5 py-1 text-[12px] font-medium text-svc-text sm:left-5 sm:top-5" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-svc-success" /> Live 3D · my actual room
          </span>
        </div>
      </div>
      <div className="mx-auto h-10 w-[13%] bg-gradient-to-b from-svc-border to-svc-surface sm:h-14" aria-hidden="true" />
      <div className="mx-auto h-3 w-[30%] rounded-t-[6px] border border-b-0 border-svc-border bg-svc-surface" aria-hidden="true" />
    </div>
  );
};

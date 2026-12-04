import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { PlainRoomHandle } from "@/components/room/createPlainRoom";

/*
 * A desktop monitor whose screen is the real 3D room, running live (muted, the room's own opening
 * camera). The whole screen is one link into the room: hovering it brings up "Step into my room",
 * and a click goes there. The room stops drawing while the monitor is scrolled out of sight. Until
 * WebGL draws, the screen shows the room's dark stand-in.
 */
export const RoomMonitor = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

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
          room = createPlainRoom(container, { muted: true, onFirstFrame: () => setShown(true) });
          room.setPaused(!visible);
        } catch {
          // no WebGL: the stand-in stays
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      io.disconnect();
      room?.dispose();
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[1040px]">
      {/* the monitor: a thin dark bezel around the screen */}
      <div className="relative rounded-[18px] bg-[#161616] p-[10px] shadow-[0_40px_80px_-30px_rgba(60,20,0,0.55)] sm:p-[14px]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[8px] bg-[#0d0e11]">
          <div ref={ref} className={`absolute inset-0 transition-opacity duration-700 ease-out ${shown ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
          <Link
            to="/"
            aria-label="Step into my 3D room"
            className="group absolute inset-0 grid place-items-center focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-[#ff5a1f]"
          >
            <span className="inline-flex translate-y-1 items-center gap-2 rounded-full bg-[#111] px-5 py-3 font-archivo text-[15px] font-medium text-white opacity-0 shadow-lg transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
              Step into my room <ArrowUpRight className="h-4 w-4 text-[#ff5a1f]" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
      {/* the stand */}
      <div className="mx-auto h-10 w-[13%] bg-gradient-to-b from-[#2a2a2a] to-[#1a1a1a] sm:h-16" aria-hidden="true" />
      <div className="mx-auto h-3 w-[30%] rounded-t-[6px] bg-[#1d1d1d]" aria-hidden="true" />
    </div>
  );
};

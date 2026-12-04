import { useEffect, useRef, useState } from "react";
import type { PlainRoomHandle } from "@/components/room/createPlainRoom";

/*
 * The services hero's picture: the desk in the 3D room, seen from the chair, in its own frame
 * beside the headline (nothing is written over it). The monitor shows a recording still of real
 * work. The cursor turns the view a little; the scene stops drawing while it's scrolled out of
 * sight. Until WebGL draws, the frame shows a dark stand-in.
 */
const DeskBackdrop = ({ className = "" }: { className?: string }) => {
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
          room = createPlainRoom(container, { seated: true, muted: true, onFirstFrame: () => setShown(true) });
          room.showProject({ name: "Marq-Living-Platform", title: "Marq Living", image: "/projects/demos/Marq-Living-Platform.jpg", footer: "" });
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
    <div className={`relative overflow-hidden bg-[#141516] ${className}`} aria-hidden="true">
      <div ref={ref} className={`absolute inset-0 transition-opacity duration-700 ease-out ${shown ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
};

export default DeskBackdrop;

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { focusRing } from "./ui";

/*
 * A live preview of another website in a browser window: the real site in an iframe, laid out at a
 * desktop width and scaled down to fit the frame, so it looks the way it does on a laptop. You can
 * scroll and click around in it; the bar above opens it in a new tab. It loads only when it nears
 * the screen.
 */
const DESKTOP = 1280;

export const LiveSite = ({ url, title }: { url: string; title: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / DESKTOP);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const host = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return (
    <div className="overflow-hidden rounded-[20px] border border-svc-border bg-svc-surface shadow-svc-card">
      <div className="flex items-center gap-3 border-b border-svc-border bg-svc-bg px-4 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-svc-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-svc-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-svc-border" />
        </span>
        <span className="flex-1 truncate rounded-md border border-svc-border bg-svc-surface px-3 py-1 text-center text-[13px] text-svc-secondary">{host}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-[13px] font-semibold text-svc-accent-text transition-colors hover:bg-svc-tint ${focusRing}`}
        >
          Open <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
      <div ref={box} className="relative aspect-[16/10] overflow-hidden bg-svc-surface">
        {!loaded && <div className="absolute inset-0 grid place-items-center bg-svc-bg text-[15px] text-svc-muted">Loading {host}…</div>}
        <iframe
          src={url}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{ width: DESKTOP, height: (DESKTOP * 10) / 16, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
};

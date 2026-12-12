import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";
import { HOME_TZ, HOME_ZONE, getZones, type Zone } from "./worldZones";
import { focusRing } from "./ui";

/*
 * A digital world clock: Toronto by default, any country from a searchable list. Every reading
 * comes from Intl with an IANA zone, so daylight saving and half-hour offsets are always right.
 */

/** "now", ticking on the second */
const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let id = 0;
    const tick = () => {
      setNow(new Date());
      id = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    id = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    return () => window.clearTimeout(id);
  }, []);
  return now;
};

/** minutes east of UTC for a zone at an instant */
const offsetMinutes = (tz: string, at: Date) => {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const m = name.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
};

const utcLabel = (mins: number) => {
  const sign = mins < 0 ? "−" : "+";
  const a = Math.abs(mins);
  return `UTC${sign}${Math.floor(a / 60)}${a % 60 ? `:${String(a % 60).padStart(2, "0")}` : ""}`;
};

const hoursText = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [h ? `${h} hour${h === 1 ? "" : "s"}` : "", m ? `${m} min` : ""].filter(Boolean).join(" ");
};

const relativeToHome = (tz: string, at: Date) => {
  const d = offsetMinutes(tz, at) - offsetMinutes(HOME_TZ, at);
  if (d === 0) return "Same time as Toronto";
  return `${hoursText(Math.abs(d))} ${d > 0 ? "ahead of" : "behind"} Toronto`;
};

/** `className` replaces the default inset box, e.g. when the clock is its own card */
export const WorldClock = ({ className }: { className?: string }) => {
  const now = useNow();
  const [zone, setZone] = useState<Zone>(HOME_ZONE);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const parts = useMemo(() => {
    const f = new Intl.DateTimeFormat("en-US", { timeZone: zone.tz, hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).formatToParts(now);
    const get = (t: string) => f.find((p) => p.type === t)?.value ?? "";
    return { hm: `${get("hour")}:${get("minute")}`, s: get("second"), ampm: get("dayPeriod") };
  }, [now, zone.tz]);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: zone.tz, weekday: "long", month: "long", day: "numeric" }).format(now);
  const offset = utcLabel(offsetMinutes(zone.tz, now));

  // the full list is only built once the picker opens (see getZones)
  const matches = useMemo(() => {
    if (!open) return [];
    const all = getZones();
    const s = q.trim().toLowerCase();
    return s ? all.filter((z) => z.label.toLowerCase().includes(s) || z.tz.toLowerCase().replace(/_/g, " ").includes(s)) : all;
  }, [q, open]);

  // close on a click outside
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  // opening focuses the search box, with the current place highlighted
  useEffect(() => {
    if (!open) return;
    setQ("");
    setActive(Math.max(0, getZones().indexOf(zone)));
    input.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on opening
  }, [open]);

  // keep the highlighted row in view
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (z: Zone) => {
    setZone(z);
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(matches.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (matches[active]) choose(matches[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={wrap} className={`relative ${className ?? "mt-6 rounded-[18px] border border-svc-border bg-svc-bg/60 p-4 sm:p-5"}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-svc-muted">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" /> World clock
        </p>
        <p className="text-[12px] font-semibold tabular-nums text-svc-muted">{offset}</p>
      </div>

      {/* the time, read out politely once a minute rather than every second */}
      <p className="mt-3 flex items-baseline gap-1.5 text-svc-text" aria-hidden="true">
        <span className="font-unbounded text-[2.4rem] font-bold leading-none tracking-[-0.04em] tabular-nums sm:text-[2.8rem]">{parts.hm}</span>
        <span className="font-unbounded text-[1.1rem] font-bold leading-none tabular-nums text-svc-accent-text">{parts.s}</span>
        <span className="ml-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-muted">{parts.ampm}</span>
      </p>
      <p className="sr-only" aria-live="polite">
        {`${parts.hm} ${parts.ampm} in ${zone.label}`}
      </p>
      <p className="mt-2 text-[14px] font-medium text-svc-secondary">{date}</p>
      <p className="text-[13px] text-svc-muted">{zone.tz === HOME_TZ ? "Where I am" : relativeToHome(zone.tz, now)}</p>

      {/* the place picker */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`mt-4 flex w-full items-center justify-between gap-2 rounded-xl border border-svc-border bg-svc-surface px-3.5 py-2.5 text-left text-[14px] font-semibold text-svc-text transition-colors duration-150 hover:border-svc-accent ${focusRing}`}
      >
        <span className="truncate">{zone.label}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-svc-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute inset-x-4 bottom-[calc(100%-12px)] z-30 origin-bottom animate-[block-in_160ms_cubic-bezier(0.23,1,0.32,1)] overflow-hidden rounded-2xl border border-svc-border bg-svc-surface shadow-svc-lift sm:inset-x-5">
          <label className="flex items-center gap-2 border-b border-svc-border px-3.5 py-2.5">
            <Search className="h-4 w-4 text-svc-muted" aria-hidden="true" />
            <input
              ref={input}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKey}
              placeholder="Search a country or city"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={matches[active] ? `${listId}-${active}` : undefined}
              aria-label="Search a country or city"
              className="w-full bg-transparent text-[14px] text-svc-text placeholder:text-svc-muted focus:outline-none"
            />
          </label>
          <ul ref={list} id={listId} role="listbox" aria-label="Places" className="max-h-64 overflow-y-auto overscroll-contain py-1">
            {matches.length === 0 && <li className="px-3.5 py-3 text-[14px] text-svc-muted">No match. Try a country or a big city.</li>}
            {matches.map((z, i) => {
              const on = z === zone;
              return (
                <li
                  key={z.label}
                  id={`${listId}-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={on}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(z)}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-[14px] ${i === active ? "bg-svc-tint" : ""}`}
                >
                  <span className="truncate text-svc-text">{z.label}</span>
                  <span className="flex shrink-0 items-center gap-2 text-[12px] tabular-nums text-svc-muted">
                    {new Intl.DateTimeFormat("en-US", { timeZone: z.tz, hour: "numeric", minute: "2-digit" }).format(now)}
                    {on && <Check className="h-3.5 w-3.5 text-svc-accent-text" aria-hidden="true" />}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

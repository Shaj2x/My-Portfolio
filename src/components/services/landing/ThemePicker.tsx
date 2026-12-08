import { useEffect, useRef, useState } from "react";
import { Check, Palette, X } from "lucide-react";
import { THEMES, isDark, type Theme } from "./themes";
import { focusRing } from "./ui";

/*
 * A small "Colours" button in the corner of the services page that opens a list of colour schemes,
 * each shown as its three colours. Picking one recolours the page at once. Escape or a click outside
 * closes it, and focus goes back to the button.
 */
export const ThemePicker = ({ value, onChange }: { value: string; onChange: (id: string) => void }) => {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const current = THEMES.find((t) => t.id === value) ?? THEMES[0];

  return (
    <div ref={box} data-svc-fade className="fixed bottom-4 left-4 z-40 sm:bottom-6 sm:left-6">
      {open && (
        <div
          id="svc-theme-list"
          role="group"
          aria-label="Colour schemes"
          className="absolute bottom-full left-0 mb-3 max-h-[min(70vh,560px)] w-[260px] origin-bottom-left overflow-y-auto rounded-2xl border border-svc-border bg-svc-surface p-2 shadow-svc-lift motion-safe:animate-[bubble-in_180ms_cubic-bezier(0.23,1,0.32,1)]"
        >
          <p className="px-2.5 pt-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-svc-text">Colour scheme</p>
          {[
            ["Light", THEMES.filter((t) => !isDark(t))],
            ["Dark", THEMES.filter(isDark)],
          ].map(([label, list]) => (
            <div key={label as string} role="group" aria-label={`${label} schemes`}>
              <p className="px-2.5 pb-1.5 pt-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-svc-muted">{label as string}</p>
              {(list as Theme[]).map((t) => {
                const on = t.id === value;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onChange(t.id)}
                    className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-2.5 text-left text-[15px] font-medium transition-colors ${focusRing} ${
                      on ? "bg-svc-tint text-svc-text" : "text-svc-secondary hover:bg-svc-bg hover:text-svc-text"
                    }`}
                  >
                    <span className="flex shrink-0 overflow-hidden rounded-full border border-svc-border" aria-hidden="true">
                      {[t.bg, t.accent, t.dark].map((c) => (
                        <span key={c} className="h-5 w-4" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="flex-1">{t.name}</span>
                    {on && <Check className="h-4 w-4 text-svc-accent-text" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="svc-theme-list"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-svc-border bg-svc-surface py-1.5 pl-1.5 pr-4 text-[14px] font-semibold text-svc-text shadow-svc-card transition-[transform,border-color] duration-150 hover:border-svc-accent/50 active:scale-[0.97] ${focusRing}`}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-svc-accent text-svc-on-accent">
          {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Palette className="h-4 w-4" aria-hidden="true" />}
        </span>
        Colours<span className="sr-only">: {current.name}</span>
      </button>
    </div>
  );
};

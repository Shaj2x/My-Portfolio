/*
 * The services page's colour schemes. Each one is three colours (a background, an accent, and a
 * dark colour that's the text and band on light schemes, or the text on dark ones); every other
 * token is worked out from those three, keeping text readable: where an accent is too light to read
 * as text, a deeper shade of it is used for text, and buttons get whichever of black or white
 * reads best on the accent. "Cobalt Ice" is the page's own palette (the values in index.css).
 */

export type Theme = {
  id: string;
  name: string;
  bg: string;
  accent: string;
  dark: string;
  /** exact colours for a hand-built scheme, by token name (e.g. surface: "#141027"); they win over the derived ones */
  set?: Partial<Record<Token, string>>;
};
type Token =
  | "bg"
  | "surface"
  | "border"
  | "text"
  | "text-secondary"
  | "text-muted"
  | "accent"
  | "accent-hover"
  | "accent-text"
  | "on-accent"
  | "accent-tint"
  | "ink"
  | "device"
  | "navy"
  | "band-text"
  | "halo";

export const THEMES: Theme[] = [
  { id: "cobalt-ice", name: "Cobalt Ice", bg: "#EAEFFF", accent: "#2F4BFF", dark: "#0F185C" },
  { id: "electric-peach", name: "Electric Peach", bg: "#FFF1E8", accent: "#E8431F", dark: "#1B1B3A" },
  { id: "matcha-latte", name: "Matcha Latte", bg: "#F1F3E4", accent: "#5E7F22", dark: "#2D2A24" },
  { id: "bubblegum-ink", name: "Bubblegum Ink", bg: "#FFEAF4", accent: "#D1157A", dark: "#1A1033" },
  { id: "arctic-aurora", name: "Arctic Aurora", bg: "#E9FBF6", accent: "#008C78", dark: "#2A1B5C" },
  { id: "butter-cocoa", name: "Butter & Cocoa", bg: "#FFF6D6", accent: "#8B4A2B", dark: "#2B1A12" },
  { id: "cyber-grape", name: "Cyber Grape", bg: "#160B2E", accent: "#00E5FF", dark: "#F3EEFF" },
  { id: "tangerine-teal", name: "Tangerine Teal", bg: "#EEF7F6", accent: "#F26B1D", dark: "#083D44" },
  { id: "desert-rose", name: "Desert Rose", bg: "#F7ECE8", accent: "#B23A48", dark: "#3B2C2A" },
  { id: "royal-gold", name: "Royal Gold", bg: "#0B1340", accent: "#F5C542", dark: "#F5F0E1" },
  { id: "pistachio-plum", name: "Pistachio Plum", bg: "#EEF4E6", accent: "#5B2A86", dark: "#1E2A1A" },
  { id: "oxblood-paper", name: "Oxblood Paper", bg: "#F2EDE4", accent: "#7A1628", dark: "#1C1A17" },
  { id: "neon-mint", name: "Neon Mint", bg: "#0C0F0E", accent: "#3DFFA2", dark: "#E8FFF4" },
  // mid-tone: deeper, more coloured backgrounds than the near-white ones, still with dark text
  { id: "periwinkle", name: "Periwinkle", bg: "#C7D0FF", accent: "#2B2FD9", dark: "#11134D" },
  { id: "sage-clay", name: "Sage & Clay", bg: "#C3CCB4", accent: "#8A3B12", dark: "#1F2619" },
  { id: "dusty-blue", name: "Dusty Blue", bg: "#A9BFD3", accent: "#0B3D91", dark: "#0B1C2E" },
  { id: "apricot-navy", name: "Apricot & Navy", bg: "#F3C6A0", accent: "#1E3A8A", dark: "#2A160C" },
  { id: "lavender-fog", name: "Lavender Fog", bg: "#C9BFE6", accent: "#5B21B6", dark: "#1E1533" },
  { id: "seafoam", name: "Seafoam", bg: "#A8DCCB", accent: "#0F5E4C", dark: "#0B2620" },
  { id: "rosewood", name: "Rosewood", bg: "#E8B4B8", accent: "#7F1D3A", dark: "#2B1218" },
  { id: "mustard-teal", name: "Mustard & Teal", bg: "#E9C46A", accent: "#1F4E5F", dark: "#1D1A0E" },
  { id: "stone-ember", name: "Stone & Ember", bg: "#CCC7BE", accent: "#B3360F", dark: "#1E1B18" },
  { id: "matcha", name: "Matcha", bg: "#B9D08C", accent: "#2F4A12", dark: "#18210B" },
  { id: "sky", name: "Sky", bg: "#9ED2F0", accent: "#0B4F8A", dark: "#08263F" },
  { id: "orchid", name: "Orchid", bg: "#F0B7D8", accent: "#6D1B5E", dark: "#2A0F24" },
  { id: "clay-indigo", name: "Clay & Indigo", bg: "#D6A58A", accent: "#3B2A7A", dark: "#2A1810" },
  // dark backgrounds
  // a hand-built statement scheme: midnight, electric violet and royal blue
  {
    id: "electric-midnight",
    name: "Electric Midnight",
    bg: "#0E0B20",
    accent: "#6252EB",
    dark: "#F5F3FF",
    set: {
      surface: "#141027",
      border: "#2A2350",
      "text-secondary": "#CFCAEE",
      "text-muted": "#A39BD6",
      "accent-hover": "#2D4BFF",
      "accent-text": "#8B7DFF",
      "on-accent": "#FFFFFF",
      "accent-tint": "#241A5C",
      ink: "#08061A",
      device: "#241A5C",
      navy: "#2D4BFF",
      "band-text": "#F5F3FF",
    },
  },
  // a hand-built statement scheme from a five-step red-to-black palette: #7A0404, #600000, #490000,
  // #380000 and black. None of those reads as text on black, so accent words use a brighter red of
  // the same family (#FF7373), and body text is a warm off-white. Cards sit one step lighter than
  // the palette's #380000 (#4E0B0B) so they stand off the black page, with tags lifted to match.
  {
    id: "crimson-noir",
    name: "Crimson Noir",
    bg: "#000000",
    accent: "#7A0404",
    dark: "#F5ECEC",
    set: {
      surface: "#4E0B0B",
      border: "#6E1212",
      "text-secondary": "#E2D2D2",
      "text-muted": "#C4A9A9",
      "accent-hover": "#600000",
      "accent-text": "#FF7373",
      "on-accent": "#FFFFFF",
      "accent-tint": "#620E0E",
      ink: "#000000",
      device: "#490000",
      navy: "#600000",
      "band-text": "#F5ECEC",
    },
  },
  { id: "obsidian-ember", name: "Obsidian Ember", bg: "#121012", accent: "#FF7A45", dark: "#F7EFEA" },
  { id: "deep-ocean", name: "Deep Ocean", bg: "#07182A", accent: "#3FB8FF", dark: "#E6F4FF" },
  { id: "forest-night", name: "Forest Night", bg: "#0E1A14", accent: "#7BE495", dark: "#ECF7EF" },
  { id: "velvet-plum", name: "Velvet Plum", bg: "#1A0F1F", accent: "#E879F9", dark: "#F8EEFB" },
  { id: "espresso-gold", name: "Espresso Gold", bg: "#17110D", accent: "#E8B44A", dark: "#F6EEE3" },
  { id: "graphite-lime", name: "Graphite Lime", bg: "#141414", accent: "#C6F432", dark: "#F2F2F0" },
  { id: "midnight-coral", name: "Midnight Coral", bg: "#0E1020", accent: "#FF6B5B", dark: "#F3F1FF" },
  { id: "crimson-night", name: "Crimson Night", bg: "#160A0D", accent: "#FF4D6D", dark: "#FBEFF1" },
  { id: "slate-sky", name: "Slate Sky", bg: "#111827", accent: "#60A5FA", dark: "#F1F5F9" },
  { id: "aubergine-mint", name: "Aubergine Mint", bg: "#1C1029", accent: "#5EEAD4", dark: "#F2EEFA" },
  { id: "carbon-orange", name: "Carbon Orange", bg: "#0F0F0F", accent: "#FF8A00", dark: "#F5F5F5" },
  { id: "ink-rose", name: "Ink Rose", bg: "#0D1117", accent: "#F9A8D4", dark: "#F0F3F6" },
];

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
const lum = (c: RGB) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: RGB, b: RGB) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [10, 10, 10];
/** move `c` toward `to` until it reads at `min` against every colour in `on` */
const readable = (c: RGB, to: RGB, on: RGB[], min = 4.5): RGB => {
  for (let t = 0; t <= 1; t += 0.04) {
    const m = mix(c, to, t);
    if (on.every((o) => contrast(m, o) >= min)) return m;
  }
  return to;
};
const v = (c: RGB) => c.join(" ");

export const isDark = (t: Theme) => lum(hex(t.bg)) < 0.2;
/** which shelf of the picker a scheme sits on */
export const tone = (t: Theme): "Light" | "Mid-tone" | "Dark" => {
  const l = lum(hex(t.bg));
  return l < 0.2 ? "Dark" : l < 0.72 ? "Mid-tone" : "Light";
};

/** the CSS variables for a theme, as RGB channels; the page's own theme needs none */
export function themeVars(t: Theme): Record<string, string> {
  const own = Object.fromEntries(Object.entries(t.set ?? {}).map(([k, c]) => [`--svc-${k}`, v(hex(c as string))]));
  const all: Record<string, string> = { ...derived(t), ...own };
  // the soft patches behind the hero's words, which hide the rings, must match the silk under them.
  // On light schemes that's the page colour; on dark ones the silk glows in the scheme's tint, so the
  // patch takes the silk's middle tone (the same mix the silk shader uses for its lit and shaded folds)
  if (isDark(t) && !own["--svc-halo"]) {
    const ch = (name: string) => all[name].split(" ").map(Number) as RGB;
    const lit = mix(ch("--svc-accent-tint"), ch("--svc-text"), 0.06);
    const shade = mix(ch("--svc-bg"), [0, 0, 0], 0.4);
    all["--svc-halo"] = v(mix(shade, lit, 0.5));
  }
  return all;
}

function derived(t: Theme): Record<string, string> {
  if (t.id === "cobalt-ice") return {};
  const bg = hex(t.bg);
  const accent = hex(t.accent);
  const dark = hex(t.dark);
  const onAccent = contrast(WHITE, accent) >= contrast(BLACK, accent) ? WHITE : BLACK;
  if (isDark(t)) {
    const text = dark;
    const surface = mix(bg, text, 0.06);
    return {
      "--svc-bg": v(bg),
      "--svc-surface": v(surface),
      "--svc-border": v(mix(bg, text, 0.16)),
      "--svc-text": v(text),
      "--svc-text-secondary": v(readable(mix(text, bg, 0.25), text, [bg, surface])),
      "--svc-text-muted": v(readable(mix(text, bg, 0.42), text, [bg, surface])),
      "--svc-accent": v(accent),
      "--svc-accent-hover": v(mix(accent, WHITE, 0.18)),
      "--svc-accent-text": v(readable(accent, WHITE, [bg, surface])),
      "--svc-on-accent": v(onAccent),
      "--svc-accent-tint": v(mix(bg, accent, 0.16)),
      "--svc-ink": v(mix(bg, [0, 0, 0], 0.55)),
      "--svc-device": v(mix(bg, text, 0.2)),
      // the band runs in the accent, with the page's dark colour as its text
      "--svc-navy": v(accent),
      "--svc-band-text": v(bg),
    };
  }
  const text = mix(dark, [0, 0, 0], 0.2);
  const surface = mix(bg, WHITE, 0.75);
  return {
    "--svc-bg": v(bg),
    "--svc-surface": v(surface),
    "--svc-border": v(mix(bg, dark, 0.12)),
    "--svc-text": v(text),
    "--svc-text-secondary": v(readable(mix(text, bg, 0.3), text, [bg, surface], 6)),
    "--svc-text-muted": v(readable(mix(text, bg, 0.45), text, [bg, surface])),
    "--svc-accent": v(accent),
    "--svc-accent-hover": v(mix(accent, BLACK, 0.15)),
    "--svc-accent-text": v(readable(accent, dark, [bg, surface, mix(bg, accent, 0.14)])),
    "--svc-on-accent": v(onAccent),
    "--svc-accent-tint": v(mix(bg, accent, 0.14)),
    "--svc-ink": v(mix(dark, [0, 0, 0], 0.45)),
    "--svc-device": v(dark),
    "--svc-navy": v(dark),
    "--svc-band-text": v(bg),
    "--svc-halo": v(bg),
  };
}

const KEY = "svc-theme";
export const loadThemeId = () => {
  try {
    return window.localStorage.getItem(KEY) ?? THEMES[0].id;
  } catch {
    return THEMES[0].id;
  }
};
export const saveThemeId = (id: string) => {
  try {
    window.localStorage.setItem(KEY, id);
  } catch {
    // private mode: the choice just isn't remembered
  }
};
/** fired on the page whenever the scheme changes, so the silk can repaint in the new colours */
export const THEME_CHANGE = "svc:theme";

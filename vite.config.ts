import { defineConfig, type Plugin } from "vite";
import type { OutputBundle, OutputChunk } from "rollup";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";
import { homeData, jsonLd, pages, renderPage, sitemap } from "./src/seo/pages";

/** the page component each address loads, so its own HTML can start fetching it straight away */
const pageModule = (pathname: string) =>
  pathname === "/services" ? "src/pages/ServicesPage.tsx"
  : pathname === "/quick" ? "src/pages/QuickView.tsx"
  : pathname === "/ma" ? "src/pages/MasGarden.tsx"
  : pathname.startsWith("/work/") ? "src/pages/CaseStudy.tsx"
  : null;

/**
 * A page's code is loaded lazily, so the browser would only learn about it after the main script
 * has downloaded and run. Listing it (and everything it imports) as modulepreload links in that
 * page's HTML fetches it all in parallel instead.
 */
const preloadsFor = (bundle: OutputBundle | null, root: string, pathname: string) => {
  const mod = pageModule(pathname);
  if (!bundle || !mod) return "";
  const chunks = Object.values(bundle).filter((c): c is OutputChunk => c.type === "chunk");
  const target = chunks.find((c) => c.facadeModuleId === path.resolve(root, mod));
  if (!target) return "";
  const files = new Set<string>();
  const walk = (c: OutputChunk) => {
    if (files.has(c.fileName)) return;
    files.add(c.fileName);
    for (const f of c.imports) {
      const next = bundle[f];
      if (next && next.type === "chunk" && !next.isEntry) walk(next);
    }
  };
  walk(target);
  return [...files].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`).join("\n    ");
};

/** link previews and search: structured data on the home page, and a copy of it per page with that page's own tags */
const linkPreviews = (): Plugin => {
  let outDir = "dist";
  let root = process.cwd();
  let bundle: OutputBundle | null = null;
  return {
    name: "link-previews",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      root = config.root;
    },
    writeBundle(_options, output) {
      bundle = output;
    },
    transformIndexHtml: (html) => html.replace("</head>", `  ${jsonLd(homeData)}\n  </head>`),
    closeBundle() {
      const index = path.join(outDir, "index.html");
      if (!fs.existsSync(index)) return;
      const html = fs.readFileSync(index, "utf8");
      for (const page of pages) {
        const dir = path.join(outDir, page.path);
        fs.mkdirSync(dir, { recursive: true });
        const preloads = preloadsFor(bundle, root, page.path);
        const out = renderPage(html, page);
        fs.writeFileSync(path.join(dir, "index.html"), preloads ? out.replace("</head>", `  ${preloads}\n  </head>`) : out);
      }
      fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemap());
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), linkPreviews(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));

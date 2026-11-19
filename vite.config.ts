import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// robots.txt + sitemap.xml, written at build time from VITE_BUYER_URL so a domain change is one env edit.
// shortcut: only the public listing pages; product pages are found by Google through the shop's links.
// A backend-generated sitemap with every product would index them faster once the catalogue is large.
const PUBLIC_PAGES = ["/", "/digital-products", "/signup", "/login", "/terms", "/privacy"];
const PRIVATE_PATHS = ["/account", "/wallet", "/orders", "/order/", "/payment-history", "/notifications", "/tickets",
  "/ticket", "/chat/", "/conversation/", "/add-funds/", "/create-order", "/user-home", "/success", "/payment-success",
  "/verify-payment", "/error", "/banned", "/forgot-password"];

const seoFiles = (site: string): Plugin => ({
  name: "seo-files",
  apply: "build",
  generateBundle() {
    const today = new Date().toISOString().slice(0, 10);
    const urls = PUBLIC_PAGES.map((p) =>
      `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod><priority>${p === "/" ? "1.0" : p === "/digital-products" ? "0.9" : "0.3"}</priority></url>`);
    this.emitFile({ type: "asset", fileName: "sitemap.xml",
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n` });
    this.emitFile({ type: "asset", fileName: "robots.txt",
      source: `User-agent: *\nAllow: /\n${PRIVATE_PATHS.map((p) => `Disallow: ${p}`).join("\n")}\n\nSitemap: ${site}/sitemap.xml\n` });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const site = String(loadEnv(mode, process.cwd(), "").VITE_BUYER_URL || "").replace(/\/$/, "");
  return {
    server: {
      host: "::",
      port: 8082, // buyer site; other apps and the backend link here
      strictPort: true,
    },
    plugins: [
      react(),
      mode === 'development' &&
      componentTagger(),
      seoFiles(site),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});

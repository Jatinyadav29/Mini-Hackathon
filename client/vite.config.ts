import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Share links (`/s/:id`, `/m/:id`) and their preview images (`/og/...`) are served by the API at
 * its root, but shared on the app's origin. Locally the dev and preview servers forward them;
 * in production a Vercel rewrite will (added with the server deploy). Regex keys, so `/squad/...`
 * isn't caught by `/s`. A relative VITE_API_URL means the local API on :4000.
 */
function shareProxy(apiUrl: string | undefined): Record<string, ProxyOptions> {
  const target = URL.canParse(apiUrl ?? "") ? new URL(apiUrl!).origin : "http://localhost:4000";
  return {
    "^/[sm]/[^/]+$": { target, changeOrigin: true },
    "^/og/": { target, changeOrigin: true },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const proxy = shareProxy(loadEnv(mode, process.cwd(), "VITE_").VITE_API_URL);
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: { proxy },
    preview: { proxy },
  };
});

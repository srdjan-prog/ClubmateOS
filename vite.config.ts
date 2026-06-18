import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Subpath base for the platform's vibe preview reverse proxy. When the
  // sandbox is fronted by the api at /api/vibe/apps/{id}/preview/, the api
  // injects VITE_BASE=/api/vibe/apps/{id}/preview/ at container start so
  // Vite emits asset + HMR ws URLs relative to that prefix. Default "/"
  // preserves the legacy host-port iframe flow when VITE_BASE is unset.
  base: process.env.VITE_BASE || "/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    // The platform reverse-proxies through /api/create/sessions/:id/preview/*
    // Vite needs to accept arbitrary Host headers for that to work.
    allowedHosts: true,
    // HMR client port + protocol:
    //   - Dev (caddy http edge fronts the platform on the page's own port;
    //     iframe loads /api/vibe/apps/{id}/preview/ on the same origin):
    //     leave both env vars empty so Vite picks up window.location.port +
    //     window.location.protocol and the HMR WebSocket rides the same
    //     edge that served the page.
    //   - Prod (HTTPS edge at :443 fronts the sandbox): the api sets
    //     VITE_HMR_CLIENT_PORT=443 + VITE_HMR_CLIENT_PROTOCOL=wss so the
    //     WS goes through the public edge instead of falling back to the
    //     container's :3000.
    hmr:
      process.env.VITE_HMR_CLIENT_PORT || process.env.VITE_HMR_CLIENT_PROTOCOL
        ? {
            ...(process.env.VITE_HMR_CLIENT_PORT
              ? { clientPort: Number(process.env.VITE_HMR_CLIENT_PORT) }
              : {}),
            ...(process.env.VITE_HMR_CLIENT_PROTOCOL
              ? { protocol: process.env.VITE_HMR_CLIENT_PROTOCOL }
              : {}),
          }
        : true,
    // The vibe sandbox writes via tools like apply_patch (atomic
    // rename) on a containerised filesystem where native inotify
    // routinely drops events on macOS Docker Desktop / virtiofs and
    // overlayfs. Polling is the only reliable way to get HMR to fire
    // on every edit — the CPU cost is negligible for the small dev
    // apps this template produces. Override with VITE_USE_POLLING=0
    // if you ever run this template outside the sandbox.
    watch: {
      usePolling: process.env.VITE_USE_POLLING !== "0",
      interval: 300,
      // Never watch the opencode agent's data dir. It holds a churning
      // SQLite WAL + snapshot store; under polling it pins the CPU and
      // triggers endless page reloads. (The server keeps it outside the
      // repo root too, but this is belt-and-suspenders.)
      ignored: ["**/.opencode-data/**"],
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
  },
});

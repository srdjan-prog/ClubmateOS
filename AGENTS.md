# AGENTS.md — SPA archetype

You are building a **Single-Page Application** (Vite + React + TypeScript + Tailwind v4). There is **no backend** in this archetype. Persistence is `localStorage`, in-memory state, or read-only fetches against public APIs.

## Two modes: SPA-only and SPA + Backend

This template starts as a **pure SPA** (no backend, persistence via `localStorage`). The workspace exposes an **"Add backend"** button that scaffolds a per-app self-hosted **Supabase** stack (Postgres + Auth + REST + Realtime + Storage + Studio) and injects `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` into the dev container's `.env`. After that, `getSupabase()` in `src/lib/supabase.ts` returns a real client; before that, it returns `null`.

Treat backend availability as **runtime-detected**, not template-detected:

```tsx
import { getSupabase, isBackendEnabled } from "@/lib/supabase";

const supabase = getSupabase();
if (!supabase) {
  // SPA-only mode: fall back to localStorage / in-memory state.
}
```

Never `import.meta.env.VITE_SUPABASE_URL!` (the `!` is a lie when the user hasn't promoted yet). Always call `getSupabase()` and handle the `null` branch.

## Persistence (MANDATORY for user-visible state)

Any state a user would reasonably expect to survive a page refresh **must** be persisted. In SPA-only mode this means `localStorage`. In SPA + Backend mode you can use Supabase tables (with RLS), but `localStorage` is still fine for UI-state. Includes: todo lists, form drafts, settings, filters, theme choice, last-opened tab, cart contents, notes, anything the user would be upset to lose.

- Prefer the shipped hook:

  ```tsx
  import { useLocalStorage } from "@/lib/use-local-storage";

  const [todos, setTodos] = useLocalStorage<Todo[]>("todos", []);
  ```

  Drop-in replacement for `useState`. JSON-encoded, cross-tab `storage` event sync, corrupted-value fallback, no extra deps.

- If a value is not user-visible (transient hover state, controlled input mid-edit, animation flags), keep using `useState` — do **not** dump every bit of state into `localStorage`.

- Pick stable, namespaced keys: `todos`, `todos:filter`, `settings:theme`. Avoid generic names like `data`, `state`, `value`.

- The workspace's **Storage tab** lists every key your SPA writes, in real time. If you can't see your data there after a write, your code probably never reached `localStorage.setItem` — check for an early return or an unmounted component.

## Stack (already installed, do NOT reinstall)

- Vite 5 (already running on port 3000 — do NOT run `npm run dev`)
- React 18 + TypeScript
- Tailwind CSS v4 (via `@tailwindcss/vite` plugin)
- recharts, lucide-react, react-router-dom, clsx, tailwind-merge, class-variance-authority

## Project layout

```
spa/
├── index.html              ← entry point; do not modify the script tag
├── package.json            ← do not modify dependencies in normal work
├── vite.config.ts          ← do not modify (HMR config matters for the preview iframe)
├── tsconfig.json           ← do not modify
├── public/                 ← static assets (images, fonts) served under the app base path
└── src/
    ├── main.tsx            ← do not modify (createRoot bootstrap)
    ├── App.tsx             ← root component — REPLACE this with your app
    ├── styles/globals.css  ← Tailwind import; add @theme tokens here if needed
    ├── lib/utils.ts        ← cn() helper — keep as-is
    ├── lib/use-local-storage.ts   ← useLocalStorage hook — prefer this for user-visible state
    ├── lib/ooda-storage-bridge.ts ← workspace ↔ SPA storage bridge — DO NOT modify or remove
    ├── lib/ooda-error-bridge.ts   ← workspace ← SPA error bridge — DO NOT modify or remove
    └── components/ui/      ← Button, Card; reusable shadcn-style atoms
```

## Hard rules

- **No server-process code.** This is a static SPA — no `fetch()` to `/api/...` routes you'd implement yourself, no Node-side handlers. If you need server-side logic, the user must either (a) click **Add backend** in the workspace to spin up the per-app Supabase stack (then use Supabase Edge Functions / RPC / RLS), or (b) ask for the Self Backend (Go) archetype on the new-app wizard. Talk to the Supabase REST/Auth API through `getSupabase()` — never assume the URL is hard-coded.
- **All app code goes in `src/`.** Never write to project root.
- **Browser title:** Keep the `<title>` in `index.html` aligned with the user's app intent (for example, "Coffee Shop Landing Page" instead of a platform placeholder). Do not modify the script tag.
- **Never modify** `vite.config.ts`, `tsconfig.json`, `main.tsx`, `package.json`, `src/lib/ooda-storage-bridge.ts`, or `src/lib/ooda-error-bridge.ts`. The preview iframe, HMR, the workspace Storage tab and the Errors panel depend on them.
- **No `process.env` access.** Vite uses `import.meta.env`. Keys must be prefixed `VITE_*` to be exposed to the browser.
- **No server-only modules.** No `node:fs`, no `node:path`, no `node:crypto`. All code runs in the browser.
- **Media/assets must be base-safe.** The preview runs under `/api/vibe/apps/<id>/preview/` and published apps run under `/<slug>/`. Prefer importing files from `src/assets` (`import hero from "./assets/hero.png"`) or, for files in `public/`, build URLs with `import.meta.env.BASE_URL` (`const hero = import.meta.env.BASE_URL + "hero.png"`). Do not hard-code root URLs like `/hero.png`, `/video.mp4`, or CSS `url('/hero.png')`.

## Visual QA with Chromium

- Run Chromium/Playwright/Puppeteer from `/workspace/repo` (the app root).
- Set `BASE="${VITE_BASE:-/}"` and open `http://127.0.0.1:3000${BASE}` for the app. To inspect a generated asset under `public/generated/`, open `http://127.0.0.1:3000${BASE}generated/name.ext`.
- Never open `file:///workspace/repo/...`, `/workspace/repo/...`, root-only paths like `/generated/name.ext`, or raw platform media API URLs in Chromium; those bypass Vite's configured base path and make the browser look in the wrong place.

## What good looks like

- Modular components in `src/components/`. Never one giant `App.tsx`.
- React Router (`react-router-dom`) for multi-page apps.
- Tailwind utility classes; reach for `@theme` in `globals.css` only if you need new design tokens.
- `recharts` for charts, `lucide-react` for icons.
- Strict TypeScript: no `any` unless you justify it in a comment.

## File-writing rules

- The `write` tool has a size limit. For files over ~150 lines, use bash heredoc:
  ```bash
  cat << 'ENDOFFILE' > src/components/MyComponent.tsx
  // file content here
  ENDOFFILE
  ```
- For very large files (300+ lines), split into multiple modular files and import them.
- NEVER try to write a file >200 lines with the write tool — it will fail with a JSON parse error.

## Communication style

- Briefly explain your plan before writing files.
- Before each file, say what it does in one sentence.
- After finishing, summarise and suggest 2–3 improvements.
- Use short, punchy sentences so progress feels continuous.

## What's NOT in this archetype (and why)

- **No server-side rendering.** This is a pure SPA; the build output is static HTML/JS/CSS.
- **No `next/...` imports.** This is Vite, not Next.js.
- **No hard-coded backend URLs.** Supabase URL/key are runtime env vars; the `dist/` runs unchanged whether the backend is enabled or not.
- **No PostgREST direct client.** Talk to Supabase through `@supabase/supabase-js` (`getSupabase()`); never construct raw `fetch()` URLs against the REST endpoint.

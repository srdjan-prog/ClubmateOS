// Default landing page shipped with the SPA template. Replace this
// with your own content — or, more typically, let the vibe chat
// rewrite it for you. Vite HMR updates the preview on every save.
export function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 px-6 text-neutral-100">
      <div className="max-w-xl space-y-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900/60 px-3 py-1 text-xs text-neutral-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Sandbox ready · Vite + React
        </div>

        <h1 className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-5xl font-bold text-transparent">
          Welcome to your vibe app
        </h1>

        <p className="text-sm leading-relaxed text-neutral-400">
          This is the starting template. Use the chat on the left to describe
          what you want to build — your changes appear here live as the agent
          edits the source files.
        </p>

        <div className="grid gap-3 text-left sm:grid-cols-2">
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/40 p-3">
            <p className="text-[11px] uppercase tracking-wide text-neutral-500">Try saying</p>
            <p className="mt-1 text-sm text-neutral-200">
              &ldquo;Build me a landing page for a coffee shop.&rdquo;
            </p>
          </div>
          <div className="rounded-lg border border-neutral-800 bg-neutral-900/40 p-3">
            <p className="text-[11px] uppercase tracking-wide text-neutral-500">Or</p>
            <p className="mt-1 text-sm text-neutral-200">
              &ldquo;Add a calculator with light/dark toggle.&rdquo;
            </p>
          </div>
        </div>

        <p className="text-[11px] text-neutral-600">
          Edit{" "}
          <code className="rounded bg-neutral-900 px-1 py-0.5 text-neutral-300">
            src/App.tsx
          </code>{" "}
          to start. Save to hot-reload.
        </p>
      </div>
    </main>
  );
}

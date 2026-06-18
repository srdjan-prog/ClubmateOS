// Error bridge for the OODA vibecoding workspace.
//
// Captures `window.onerror` + `unhandledrejection` + an opt-in
// `console.error` wrap, batches into small POSTs, and ships them to
// the platform's error-capture endpoint. The workspace's ErrorsPanel
// also receives a `postMessage({kind:"ooda-error:new",...})` for every
// flushed batch so the badge can light up without waiting on a poll.
//
// Two transport modes — same payload + auth, different URLs:
//
//   1. Workspace preview (window.parent !== window):
//      POST /__ooda/vibe/errors (origin-absolute, same origin as the
//      preview iframe)
//
//   2. Published SPA (standalone tab, window.parent === window):
//      POST `${VITE_OODA_API_URL}/__ooda/vibe/errors`
//
// BOTH modes send `Authorization: VibeApp ${VITE_OODA_ERROR_TOKEN}`.
// The ingest endpoint resolves the owning app from that token — there
// is no session-auth path — so the workspace preview MUST send it too
// (the sandbox container gets VITE_OODA_ERROR_TOKEN injected at start).
// The token is public-by-design (same threat model as a Sentry DSN):
// it can ONLY post errors for the one app it belongs to, and the api
// rate-limits to 60 req/min/app.
//
// No-op when running in node / jsdom without globalThis.window. Safe
// to import unconditionally from main.tsx.

const KIND_PREFIX = "ooda-error:";
const BATCH_FLUSH_MS = 200;
const BATCH_MAX_EVENTS = 10;
// Hard cap so a runaway loop can't keep us busy forever. Resets on
// the first successful flush. 50 covers the worst-case React render
// error storm without flooding the api.
const QUEUE_MAX = 50;

type Severity = "error" | "warn" | "fatal";

interface OodaErrorEvent {
  source: "runtime";
  severity: Severity;
  message: string;
  stack?: string;
  file_path?: string;
  line?: number;
  column?: number;
  framework_hint?: string;
  url?: string;
  user_agent?: string;
  context?: Record<string, unknown>;
}

interface BridgeConfig {
  token: string;
  appID: string;
  apiURL: string;
  frameworkHint: string;
  inWorkspace: boolean;
  captureConsole: boolean;
}

function readEnv(name: string): string {
  // import.meta.env keys are inlined at build time by Vite. Wrap the
  // read in a try so test environments without import.meta still load
  // the module without throwing. The inline cast keeps the module
  // compilable in TS programs without vite/client types (the platform
  // frontend type-checks this file through its contract test) while
  // keeping the property access a LITERAL `import.meta.env` token after
  // type-stripping — Vite's dev lexer and build-time define are purely
  // syntactic, so aliasing import.meta to a variable first would
  // silently disable env config in both dev and build.
  try {
    const v = (import.meta as unknown as { env?: Record<string, unknown> }).env?.[name];
    return typeof v === "string" ? v : "";
  } catch {
    return "";
  }
}

function loadConfig(): BridgeConfig {
  if (typeof window === "undefined") {
    return {
      token: "",
      appID: "",
      apiURL: "",
      frameworkHint: "react",
      inWorkspace: false,
      captureConsole: false,
    };
  }
  const inWorkspace = window.parent !== window;
  return {
    token: readEnv("VITE_OODA_ERROR_TOKEN"),
    appID: readEnv("VITE_OODA_APP_ID"),
    apiURL: readEnv("VITE_OODA_API_URL"),
    frameworkHint: readEnv("VITE_OODA_FRAMEWORK_HINT") || "react",
    inWorkspace,
    captureConsole: readEnv("VITE_OODA_CAPTURE_CONSOLE") === "true",
  };
}

const config = loadConfig();
const queue: OodaErrorEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function buildEvent(
  message: string,
  stack: string | undefined,
  filePath: string | undefined,
  line: number | undefined,
  column: number | undefined,
): OodaErrorEvent {
  let url = "";
  let ua = "";
  if (typeof window !== "undefined") {
    try {
      url = window.location.href;
    } catch {
      /* sandboxed window may throw */
    }
  }
  if (typeof navigator !== "undefined") {
    ua = navigator.userAgent;
  }
  return {
    source: "runtime",
    severity: "error",
    message: String(message).slice(0, 4000),
    stack: stack ? String(stack).slice(0, 32_000) : undefined,
    file_path: filePath,
    line,
    column,
    framework_hint: config.frameworkHint,
    url,
    user_agent: ua,
  };
}

function endpoint(): string | null {
  if (config.inWorkspace) {
    return "/__ooda/vibe/errors";
  }
  if (!config.token || !config.appID) return null;
  const base = (config.apiURL || "").replace(/\/$/, "");
  return base + "/__ooda/vibe/errors";
}

function flush(): void {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (queue.length === 0) return;
  const events = queue.splice(0, queue.length);
  const url = endpoint();
  if (!url) return;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  // Always send the per-app token when we have one. The ingest endpoint
  // identifies the app SOLELY from this token (no session-auth path), so
  // both workspace preview and published SPA must send it.
  if (config.token) {
    headers["Authorization"] = `VibeApp ${config.token}`;
  }
  void fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({ events }),
    // Don't block page unload on this — keepalive lets the POST
    // complete in the background up to ~64 KiB total.
    keepalive: true,
    credentials: config.inWorkspace ? "include" : "omit",
  }).catch(() => {
    // Drop on transport failure; the dev-server tailer + server-side
    // backstop reaper cover us for genuinely persistent issues.
  });
  if (typeof window !== "undefined" && window.parent !== window) {
    try {
      window.parent.postMessage(
        { kind: `${KIND_PREFIX}new`, count: events.length },
        "*",
      );
    } catch {
      /* parent gone away */
    }
  }
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(flush, BATCH_FLUSH_MS);
}

function enqueue(ev: OodaErrorEvent): void {
  if (queue.length >= QUEUE_MAX) return;
  queue.push(ev);
  if (queue.length >= BATCH_MAX_EVENTS) {
    flush();
    return;
  }
  scheduleFlush();
}

function install(): void {
  if (typeof window === "undefined") return;
  // window.onerror — synchronous JS errors + uncaught throw.
  window.addEventListener("error", (e: ErrorEvent) => {
    const msg = e.message || (e.error && e.error.message) || "Unknown error";
    const stack = e.error && e.error.stack ? String(e.error.stack) : undefined;
    enqueue(buildEvent(msg, stack, e.filename, e.lineno, e.colno));
  });
  // Promise rejections.
  window.addEventListener("unhandledrejection", (e: PromiseRejectionEvent) => {
    let msg = "Unhandled rejection";
    let stack: string | undefined;
    const reason = e.reason as unknown;
    if (reason instanceof Error) {
      msg = reason.message || msg;
      stack = reason.stack;
    } else if (typeof reason === "string") {
      msg = reason;
    } else if (reason && typeof reason === "object") {
      try {
        msg = JSON.stringify(reason).slice(0, 4000);
      } catch {
        /* circular */
      }
    }
    enqueue(buildEvent(msg, stack, undefined, undefined, undefined));
  });
  // Opt-in console.error wrap.
  if (config.captureConsole && typeof console !== "undefined") {
    const original = console.error.bind(console);
    console.error = (...args: unknown[]): void => {
      original(...args);
      try {
        const parts = args.map((a) => {
          if (a instanceof Error) return a.stack || a.message;
          if (typeof a === "string") return a;
          try {
            return JSON.stringify(a);
          } catch {
            return String(a);
          }
        });
        enqueue(buildEvent(parts.join(" "), undefined, undefined, undefined, undefined));
      } catch {
        /* never let logging break logging */
      }
    };
  }
  // Flush on page hide so we don't lose the last batch on tab close.
  window.addEventListener("pagehide", flush);
  window.addEventListener("beforeunload", flush);
}

install();

export {};

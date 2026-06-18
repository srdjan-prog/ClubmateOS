// Storage bridge for the OODA vibecoding workspace.
//
// When this script loads inside the vibe-sandbox preview iframe, it
// streams `localStorage` / `sessionStorage` snapshots to the parent
// workspace so the "Storage" tab can show — and mutate — the keys the
// SPA writes. It is intentionally a one-shot module side-effect: import
// it once from `src/main.tsx` and forget about it.
//
// Protocol (all messages share `{ kind, scope?, key?, value?, local?,
// session? }`):
//
//   parent → child  ooda-storage:read                                   request a fresh snapshot
//   parent → child  ooda-storage:set    { key, value, scope }           write a key
//   parent → child  ooda-storage:delete { key, scope }                  remove a key
//   parent → child  ooda-storage:clear  { scope }                       clear every key in scope
//   child  → parent ooda-storage:hello                                  emit on script load
//   child  → parent ooda-storage:snapshot { local, session }            emit on load + after every mutation
//
// All messages are namespaced under the `kind` prefix `ooda-storage:`
// so unrelated postMessage traffic (Vite HMR, React DevTools, etc.) is
// ignored. `targetOrigin` is `"*"` for dev-time simplicity — the
// workspace pins the source origin via the URL the iframe loads from,
// which is the security boundary that actually matters.
//
// The bridge is a no-op when the SPA runs standalone (window.parent ===
// window), so opening the preview in a new tab keeps working exactly
// the same way it always has.

type Scope = "local" | "session";
type Snapshot = Record<string, string>;

const KIND_PREFIX = "ooda-storage:";

function snap(storage: Storage): Snapshot {
  const out: Snapshot = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key == null) continue;
    try {
      out[key] = storage.getItem(key) ?? "";
    } catch {
      // A single bad key (quota / corrupted entry) shouldn't poison
      // the whole snapshot; skip it and keep going.
    }
  }
  return out;
}

function snapshot(): { local: Snapshot; session: Snapshot } {
  return {
    local: snap(window.localStorage),
    session: snap(window.sessionStorage),
  };
}

function post(target: Window, kind: string, extra: Record<string, unknown> = {}): void {
  try {
    target.postMessage({ kind: KIND_PREFIX + kind, ...extra }, "*");
  } catch {
    // Detached frame / cross-origin throws — drop silently. The parent
    // will retry on the next hello when the iframe reloads.
  }
}

function broadcast(kind: string, extra: Record<string, unknown> = {}): void {
  if (window.parent === window) return;
  post(window.parent, kind, extra);
}

function broadcastSnapshot(): void {
  broadcast("snapshot", snapshot());
}

function storageFor(scope: Scope | undefined): Storage {
  return scope === "session" ? window.sessionStorage : window.localStorage;
}

// Patch `setItem` / `removeItem` / `clear` on the Storage prototype so
// the parent panel sees writes from the SPA in real time without the
// app having to opt in. Reads are not instrumented — they'd just spam
// the parent with no new information.
function patchStorage(storage: Storage): void {
  const proto = Object.getPrototypeOf(storage) as Storage;
  const origSet = proto.setItem;
  const origRemove = proto.removeItem;
  const origClear = proto.clear;
  proto.setItem = function patchedSetItem(this: Storage, key: string, value: string) {
    const ret = origSet.call(this, key, value);
    broadcastSnapshot();
    return ret;
  };
  proto.removeItem = function patchedRemoveItem(this: Storage, key: string) {
    const ret = origRemove.call(this, key);
    broadcastSnapshot();
    return ret;
  };
  proto.clear = function patchedClear(this: Storage) {
    const ret = origClear.call(this);
    broadcastSnapshot();
    return ret;
  };
}

// localStorage and sessionStorage usually share the same Storage
// prototype, but defensively patch both — Firefox shipped distinct
// internal slots in older versions and the cost of a redundant patch
// is zero.
patchStorage(window.localStorage);
if (Object.getPrototypeOf(window.sessionStorage) !== Object.getPrototypeOf(window.localStorage)) {
  patchStorage(window.sessionStorage);
}

window.addEventListener("message", (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== "object") return;
  const kind = (msg as { kind?: unknown }).kind;
  if (typeof kind !== "string" || !kind.startsWith(KIND_PREFIX)) return;
  const op = kind.slice(KIND_PREFIX.length);
  const scope = ((msg as { scope?: unknown }).scope as Scope | undefined) ?? "local";
  const target = (event.source as Window | null) ?? (window.parent === window ? null : window.parent);
  if (!target) return;
  switch (op) {
    case "read":
      post(target, "snapshot", snapshot());
      return;
    case "set": {
      const key = String((msg as { key?: unknown }).key ?? "");
      const value = String((msg as { value?: unknown }).value ?? "");
      if (!key) return;
      storageFor(scope).setItem(key, value);
      return;
    }
    case "delete": {
      const key = String((msg as { key?: unknown }).key ?? "");
      if (!key) return;
      storageFor(scope).removeItem(key);
      return;
    }
    case "clear":
      storageFor(scope).clear();
      return;
    default:
      return;
  }
});

if (window.parent !== window) {
  broadcast("hello");
  broadcastSnapshot();
}

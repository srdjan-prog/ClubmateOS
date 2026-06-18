import { useSyncExternalStore } from "react";
import type { AmpelStatus } from "@/components/medical/AnatomyBody";
export type { AmpelStatus };

// Shared store for per-player medical session state.
// - entries: per-player, per-day ampel grid (Medical Board) — persisted forever.
// - latest: most recent ampel per player — remains until the next session
//   overwrites it (no automatic expiry / no rolling window).
// - sessions: per-player decision + note from the last daily roundtable —
//   remains until the next session overwrites it.
// Alles wird in localStorage gespeichert und tab-übergreifend synchronisiert.

const STORAGE_KEY = "medical:dayEntries:v1";
const LATEST_KEY = "medical:latestByPlayer:v1";
const SESSIONS_KEY = "medical:sessionDecisions:v1";

type Entries = Record<string, AmpelStatus>; // key = `${playerId}|YYYY-MM-DD`
type LatestEntry = { status: AmpelStatus; setAt: number };
type Latest = Record<string, LatestEntry>;

export type SessionDecision = "train" | "modified" | "rest";
export type SessionEntry = { decision: SessionDecision | null; note: string; updatedAt: number };
type Sessions = Record<string, SessionEntry>;

function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

let entries: Entries = loadJSON<Entries>(STORAGE_KEY, {});
let latest: Latest = loadJSON<Latest>(LATEST_KEY, {});
let sessions: Sessions = loadJSON<Sessions>(SESSIONS_KEY, {});
const listeners = new Set<() => void>();

function emit() {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch { /* ignore */ }
    try { window.localStorage.setItem(LATEST_KEY, JSON.stringify(latest)); } catch { /* ignore */ }
    try { window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions)); } catch { /* ignore */ }
  }
  listeners.forEach(l => l());
}

// Cross-tab sync: refresh in-memory caches when another tab writes the keys.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) entries = loadJSON<Entries>(STORAGE_KEY, {});
    else if (e.key === LATEST_KEY) latest = loadJSON<Latest>(LATEST_KEY, {});
    else if (e.key === SESSIONS_KEY) sessions = loadJSON<Sessions>(SESSIONS_KEY, {});
    else return;
    listeners.forEach(l => l());
  });
}

export const dayKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
export const cellKey = (playerId: string, d: Date) => `${playerId}|${dayKey(d)}`;

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function setDayStatus(playerId: string, d: Date, status: AmpelStatus | null) {
  const key = cellKey(playerId, d);
  const nextEntries = { ...entries };
  if (status === null) delete nextEntries[key];
  else nextEntries[key] = status;
  entries = nextEntries;

  // Only updates today's status feed when the day being edited is actually today.
  if (isSameDay(d, new Date())) {
    const nextLatest = { ...latest };
    if (status === null) delete nextLatest[playerId];
    else nextLatest[playerId] = { status, setAt: Date.now() };
    latest = nextLatest;
  }

  emit();
}

export function setTodayStatus(playerId: string, status: AmpelStatus) {
  setDayStatus(playerId, new Date(), status);
}

// Daily roundtable: decision + note per player. Bleibt erhalten, bis die
// nächste Sitzung den Eintrag überschreibt (kein Auto-Reset über Nacht).
export function setSessionDecision(playerId: string, patch: Partial<Pick<SessionEntry, "decision" | "note">>) {
  const prev: SessionEntry = sessions[playerId] ?? { decision: null, note: "", updatedAt: 0 };
  sessions = { ...sessions, [playerId]: { ...prev, ...patch, updatedAt: Date.now() } };
  emit();
}

export function clearSessionDecision(playerId: string) {
  if (!(playerId in sessions)) return;
  const next = { ...sessions };
  delete next[playerId];
  sessions = next;
  emit();
}

export function useSessionDecisions(): Sessions {
  return useSyncExternalStore(
    cb => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => sessions,
    () => sessions,
  );
}

export function useMedicalEntries(): Entries {
  return useSyncExternalStore(
    cb => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => entries,
    () => entries,
  );
}

function useLatest(): Latest {
  return useSyncExternalStore(
    cb => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => latest,
    () => latest,
  );
}

// Shows the most recent rating per player and keeps it until the physios
// set a new one — no automatic expiry.
export function useAmpelByPlayer(): Record<string, AmpelStatus> {
  const all = useLatest();
  const out: Record<string, AmpelStatus> = {};
  for (const [pid, v] of Object.entries(all)) {
    out[pid] = v.status;
  }
  return out;
}

// Per-player availability stats for the current calendar year, derived from
// the persisted day grid entries.
// - trainingPct: share of recorded days where the player was available for
//   training (green or yellow).
// - matchPct: share of recorded days where the player was fully fit (green)
//   — proxy for being in the matchday squad.
export type AvailabilityStats = { trainingPct: number | null; matchPct: number | null; sample: number };

export function computeAvailability(playerId: string, all: Entries, year = new Date().getFullYear()): AvailabilityStats {
  const prefix = `${playerId}|${year}-`;
  let total = 0, train = 0, match = 0;
  for (const [k, v] of Object.entries(all)) {
    if (!k.startsWith(prefix)) continue;
    total++;
    if (v === "green" || v === "yellow") train++;
    // Kader-Verfügbarkeit = nicht krankgeschrieben (alles außer rot zählt als gesund).
    if (v !== "red") match++;
  }
  if (total === 0) return { trainingPct: null, matchPct: null, sample: 0 };
  return {
    trainingPct: Math.round((train / total) * 100),
    matchPct: Math.round((match / total) * 100),
    sample: total,
  };
}

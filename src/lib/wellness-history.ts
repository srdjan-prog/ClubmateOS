import { useSyncExternalStore } from "react";

// Per-player, per-day wellness self-assessment (1-10 scale).
// Persisted to localStorage for long-term tracking across weeks/months.

export type WellnessDay = {
  feeling: number;   // Wohlbefinden  (higher = better)
  soreness: number;  // Muskelkater / Schmerz (higher = worse)
  sleep: number;     // Schlafqualität (higher = better)
};

const STORAGE_KEY = "medical:wellnessHistory:v1";

type Store = Record<string, WellnessDay>; // key = `${playerId}|YYYY-MM-DD`

function load(): Store {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

let store: Store = load();
const listeners = new Set<() => void>();

function emit() {
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch { /* ignore */ }
  }
  listeners.forEach(l => l());
}

export const wellnessDayKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const k = (playerId: string, d: Date) => `${playerId}|${wellnessDayKey(d)}`;

export function setWellness(playerId: string, d: Date, patch: Partial<WellnessDay>) {
  const key = k(playerId, d);
  const prev = store[key] ?? { feeling: 7, soreness: 3, sleep: 7 };
  store = { ...store, [key]: { ...prev, ...patch } };
  emit();
}

export function getWellness(playerId: string, d: Date): WellnessDay | undefined {
  return store[k(playerId, d)];
}

export function useWellnessStore(): Store {
  return useSyncExternalStore(
    cb => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => store,
    () => store,
  );
}

export function usePlayerWellnessRange(
  playerId: string,
  start: Date,
  days: number,
): Array<{ date: string; label: string; feeling: number | null; soreness: number | null; sleep: number | null }> {
  const all = useWellnessStore();
  const out: Array<{ date: string; label: string; feeling: number | null; soreness: number | null; sleep: number | null }> = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const entry = all[`${playerId}|${wellnessDayKey(d)}`];
    out.push({
      date: wellnessDayKey(d),
      label: d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }),
      feeling: entry?.feeling ?? null,
      soreness: entry?.soreness ?? null,
      sleep: entry?.sleep ?? null,
    });
  }
  return out;
}

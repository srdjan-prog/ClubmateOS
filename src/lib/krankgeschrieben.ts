import { useEffect, useState } from "react";

export const KRANK_STORAGE_KEY = "krankgeschrieben-v1";

export interface KrankState {
  sick: boolean;
  since: string | null;
}

export function readKrankState(): KrankState {
  if (typeof window === "undefined") return { sick: false, since: null };
  try {
    const raw = localStorage.getItem(KRANK_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { sick: false, since: null };
}

export function consecutiveSickDays(state: KrankState): number {
  if (!state.sick || !state.since) return 0;
  return Math.max(1, Math.floor((Date.now() - new Date(state.since).getTime()) / 86400000) + 1);
}

export function useKrankgeschrieben() {
  const [state, setState] = useState<KrankState>(() => readKrankState());

  useEffect(() => {
    const refresh = () => setState(readKrankState());
    const onStorage = (e: StorageEvent) => { if (e.key === KRANK_STORAGE_KEY) refresh(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 60_000);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
      window.clearInterval(interval);
    };
  }, []);

  return { state, days: consecutiveSickDays(state) };
}

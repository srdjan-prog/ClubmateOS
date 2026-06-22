import { useCallback, useEffect, useMemo, useState } from "react";
import { seedSampleContractDetails } from "./sample-contract-details";
import { fetchTable } from "@/lib/db";


export type ContractType = "Profivertrag" | "Leihe";

export interface ChampionsLeagueBonus {
  achtelfinale: number;
  viertelfinale: number;
  halbfinale: number;
  finale: number;
  sieg: number;
}

export interface TitelPraemie {
  championsLeague: number;
  meisterschaft: number;
  pokal: number;
  deutscherSupercup: number;
  worldCup: number;
  europaLeague: number;
  uefaSuperCup: number;
}

export interface ExtraFee {
  id: string;
  label: string;
  amount: number;
}

export type LoanDirection = "out" | "in"; // out = we lend our player to another club; in = we borrow a player from another club
export interface LoanPeriod {
  id: string;
  direction: LoanDirection;
  club: string;
  startDate: string;
  endDate: string;
  fee: number; // direction="in": cost to borrow. direction="out": legacy total income (kept for back-compat).
  // Direction "out" only — split of player's salary+JLP during the loan period (percentages 0-100).
  // Other bonuses (Champions League, Titelprämie, performance, signing/agent, extras) do not apply during the loan.
  salaryCoveredByOther?: number; // % of (salary + JLP) the borrowing club takes over
  salaryPaidByUs?: number;       // % of (salary + JLP) we still pay during the loan
  lendingIncome?: number;        // fee the other club pays us for the loan (€)
}

export interface ContractDetails {
  contractType: ContractType;
  startDate: string;
  endDate: string;
  yearlySalary: number;
  monthlySalary: number;
  jlp: number;
  jlpTierGames: number[];

  // Appearance tracking (sub appearance = 0.5 game). Kept for back-compat — represent the CURRENT season.
  starts: number;
  subAppearances: number;
  // Derived total kept for back-compat: starts + 0.5 * subAppearances
  gamesPlayed: number;
  // Per-season appearance history. Season key format: "YYYY-YY" (e.g. "2026-27" = 1 Jul 2026 → 30 Jun 2027).
  appearancesBySeason?: Record<string, { starts: number; subAppearances: number }>;
  // Per-season goal & assist tallies (auto-sourced from web when available).
  goalsBySeason?: Record<string, number>;
  assistsBySeason?: Record<string, number>;
  championsLeagueBonus: ChampionsLeagueBonus;
  championsLeagueAchieved: Record<keyof ChampionsLeagueBonus, boolean>;
  titelPraemie: TitelPraemie;
  titelPraemieAchieved: Record<keyof TitelPraemie, boolean>;
  goalBonus: number;
  assistBonus: number;
  signingFee: number;
  signingFeePayoffYears?: number;
  agentSigningFee: number;
  agentSigningFeePayoffYears?: number;
  agentFee: number; // yearly recurring agent fee
  extraFees: ExtraFee[];
  loans?: LoanPeriod[];
  ausstiegsklausel: string;
  ausstiegsklauselStart?: string;
  ausstiegsklauselEnd?: string;
  injuryPaymentDays: number;
  payoffYears?: number;
  totalPlayerCost?: number;
  fieldLocks?: Record<string, boolean>;
}

export const JLP_TIERS = 5;
export const JLP_TIER_PERCENT = 100 / JLP_TIERS; // 20
export const JLP_DEFAULT_TIER_GAMES: number[] = [7, 14, 21, 28, 35];

export function jlpTiersUnlocked(gamesPlayed: number, tierGames: number[]): number {
  let unlocked = 0;
  for (let i = 0; i < JLP_TIERS; i++) {
    const threshold = tierGames[i] || 0;
    if (threshold > 0 && gamesPlayed >= threshold) unlocked = i + 1;
  }
  return unlocked;
}

export function jlpPayout(totalJlp: number, gamesPlayed: number, tierGames: number[]): number {
  return (totalJlp || 0) * (jlpTiersUnlocked(gamesPlayed, tierGames) / JLP_TIERS);
}


export const emptyContractDetails = (): ContractDetails => ({
  contractType: "Profivertrag",
  startDate: "",
  endDate: "",
  yearlySalary: 0,
  monthlySalary: 0,
  jlp: 0,
  jlpTierGames: [...JLP_DEFAULT_TIER_GAMES],
  starts: 0,
  subAppearances: 0,
  gamesPlayed: 0,
  appearancesBySeason: {},
  goalsBySeason: {},
  assistsBySeason: {},
  championsLeagueBonus: { achtelfinale: 0, viertelfinale: 0, halbfinale: 0, finale: 0, sieg: 0 },
  championsLeagueAchieved: { achtelfinale: false, viertelfinale: false, halbfinale: false, finale: false, sieg: false },
  titelPraemie: {
    championsLeague: 0, meisterschaft: 0, pokal: 0, deutscherSupercup: 0,
    worldCup: 0, europaLeague: 0, uefaSuperCup: 0,
  },
  titelPraemieAchieved: {
    championsLeague: false, meisterschaft: false, pokal: false, deutscherSupercup: false,
    worldCup: false, europaLeague: false, uefaSuperCup: false,
  },
  goalBonus: 0,
  assistBonus: 0,
  signingFee: 0,
  signingFeePayoffYears: 0,
  agentSigningFee: 0,
  agentSigningFeePayoffYears: 0,
  agentFee: 0,
  extraFees: [],
  loans: [],
  ausstiegsklausel: "",
  ausstiegsklauselStart: "",
  ausstiegsklauselEnd: "",
  injuryPaymentDays: 0,
  payoffYears: 0,
  totalPlayerCost: 0,
  fieldLocks: {},
});


const KEY = "contract-details-v1";
const HISTORY_KEY = "contract-history-v1";

export interface ContractHistoryEntry {
  id: string;
  savedAt: string; // ISO timestamp
  details: ContractDetails;
}

interface ContractStore {
  entries: ContractHistoryEntry[];
  activeId: string | null;
}

function readAll(): Record<string, ContractDetails> {
  if (typeof window === "undefined") return {};
  seedSampleContractDetails();
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}

function readHistory(): Record<string, ContractStore> {
  if (typeof window === "undefined") return {};
  seedSampleContractDetails();
  let store: Record<string, ContractStore> = {};
  try { store = JSON.parse(localStorage.getItem(HISTORY_KEY) || "{}"); } catch { store = {}; }

  // One-time migration: move any legacy v1 entry into history as a past contract (no active id).
  const legacy = readAll();
  let migrated = false;
  for (const [cid, det] of Object.entries(legacy)) {
    if (!store[cid]) {
      store[cid] = {
        entries: [{ id: `hist-${cid}-seed`, savedAt: new Date(0).toISOString(), details: det }],
        activeId: null,
      };
      migrated = true;
    }
  }
  if (migrated && typeof window !== "undefined") {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(store));
  }
  return store;
}

function writeHistory(store: Record<string, ContractStore>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(store));
  window.dispatchEvent(new StorageEvent("storage", { key: HISTORY_KEY }));
}

function readAllMerged(): Record<string, ContractDetails> {
  const out: Record<string, ContractDetails> = { ...readAll() };
  const hist = readHistory();
  for (const [cid, store] of Object.entries(hist)) {
    if (!store.entries.length) continue;
    const active = store.entries.find(e => e.id === store.activeId);
    // Prefer active entry; otherwise the most recently saved entry.
    const latest = active ?? [...store.entries].sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0];
    if (latest) out[cid] = { ...emptyContractDetails(), ...latest.details };
  }
  return out;
}

export function useAllContractDetails(): Record<string, ContractDetails> {
  const [all, setAll] = useState<Record<string, ContractDetails>>(() => readAllMerged());
  useEffect(() => {
    let alive = true;
    // Base = Supabase contract_details table; local edits/history override.
    const refresh = async () => {
      const local = readAllMerged();
      const rows = await fetchTable<{ contractId: string; details: ContractDetails }>("contract_details");
      const dbMap: Record<string, ContractDetails> = {};
      for (const r of rows) dbMap[r.contractId] = { ...emptyContractDetails(), ...r.details };
      if (alive) setAll({ ...dbMap, ...local });
    };
    void refresh();
    const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === HISTORY_KEY) void refresh(); };
    const onFocus = () => void refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    return () => {
      alive = false;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
    };
  }, []);
  return all;
}

function readAllSavedAt(): Record<string, string> {
  const out: Record<string, string> = {};
  const hist = readHistory();
  for (const [cid, store] of Object.entries(hist)) {
    if (!store.entries.length) continue;
    const active = store.entries.find(e => e.id === store.activeId);
    const latest = active ?? [...store.entries].sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0];
    if (latest && latest.savedAt && latest.savedAt !== new Date(0).toISOString()) {
      out[cid] = latest.savedAt;
    }
  }
  return out;
}

export function useAllContractSavedAt(): Record<string, string> {
  const [all, setAll] = useState<Record<string, string>>(() => readAllSavedAt());
  useEffect(() => {
    setAll(readAllSavedAt());
    const onStorage = (e: StorageEvent) => { if (e.key === HISTORY_KEY) setAll(readAllSavedAt()); };
    const onFocus = () => setAll(readAllSavedAt());
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
    };
  }, []);
  return all;
}

export function useContractDetails(contractId: string) {
  const readStore = (): ContractStore => readHistory()[contractId] ?? { entries: [], activeId: null };

  const [store, setStore] = useState<ContractStore>(readStore);

  useEffect(() => {
    setStore(readStore());
    const onStorage = (e: StorageEvent) => { if (e.key === HISTORY_KEY) setStore(readStore()); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractId]);

  const details: ContractDetails = useMemo(() => {
    const entry = store.entries.find(e => e.id === store.activeId);
    return entry ? { ...emptyContractDetails(), ...entry.details } : emptyContractDetails();
  }, [store]);

  const entries = useMemo(
    () => [...store.entries].sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
    [store],
  );

  const persist = useCallback((next: ContractStore) => {
    const all = readHistory();
    all[contractId] = next;
    writeHistory(all);
    setStore(next);
  }, [contractId]);

  // Save current draft: update active entry, or create a new one.
  const save = useCallback((next: ContractDetails) => {
    setStore(cur => {
      const id = cur.activeId ?? `hist-${Date.now()}`;
      const entry: ContractHistoryEntry = { id, savedAt: new Date().toISOString(), details: next };
      const updatedEntries = cur.entries.some(e => e.id === id)
        ? cur.entries.map(e => e.id === id ? entry : e)
        : [...cur.entries, entry];
      const nextStore = { entries: updatedEntries, activeId: id };
      const all = readHistory();
      all[contractId] = nextStore;
      writeHistory(all);
      return nextStore;
    });
  }, [contractId]);

  const startNew = useCallback(() => {
    setStore(cur => {
      const nextStore = { ...cur, activeId: null };
      const all = readHistory();
      all[contractId] = nextStore;
      writeHistory(all);
      return nextStore;
    });
  }, [contractId]);

  const selectEntry = useCallback((entryId: string) => {
    setStore(cur => {
      const nextStore = { ...cur, activeId: entryId };
      const all = readHistory();
      all[contractId] = nextStore;
      writeHistory(all);
      return nextStore;
    });
  }, [contractId]);

  const deleteEntry = useCallback((entryId: string) => {
    setStore(cur => {
      const updatedEntries = cur.entries.filter(e => e.id !== entryId);
      const nextStore = {
        entries: updatedEntries,
        activeId: cur.activeId === entryId ? null : cur.activeId,
      };
      const all = readHistory();
      all[contractId] = nextStore;
      writeHistory(all);
      return nextStore;
    });
  }, [contractId]);

  return {
    details,
    save,
    startNew,
    selectEntry,
    deleteEntry,
    activeId: store.activeId,
    entries,
  };
}




// Months between two ISO dates (YYYY-MM-DD), end inclusive.
// e.g. 2026-07-01 → 2027-06-30 = 12 months (full year), 2026-07-15 → 2027-01-14 = 6 months.
export function contractMonths(start: string, end: string): number {
  if (!start || !end) return 0;
  const s = new Date(start), e = new Date(end);
  if (isNaN(+s) || isNaN(+e) || e < s) return 0;
  // Treat end as exclusive (next day) so "last day of month" counts as full month.
  const eExcl = new Date(e.getFullYear(), e.getMonth(), e.getDate() + 1);
  let months = (eExcl.getFullYear() - s.getFullYear()) * 12 + (eExcl.getMonth() - s.getMonth());
  if (eExcl.getDate() < s.getDate()) months -= 1;
  return Math.max(0, months);
}

export function contractYearsFractional(start: string, end: string): number {
  return contractMonths(start, end) / 12;
}

export function contractLengthLabel(start: string, end: string): string {
  const months = contractMonths(start, end);
  if (!months) return "—";
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (years && rem) return `${years}y ${rem}m`;
  if (years) return `${years}y`;
  return `${months}m`;
}

// --- Season helpers (Bundesliga: 1 Jul → 30 Jun) ---
export function seasonKeyForDate(d: Date): string {
  // If month >= July (6 = July, 0-indexed), season starts this year, else previous.
  const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1;
  const next = (y + 1) % 100;
  return `${y}-${String(next).padStart(2, "0")}`;
}

export function currentSeasonKey(): string {
  return seasonKeyForDate(new Date());
}

export function seasonRange(key: string): { start: Date; end: Date } {
  const y = parseInt(key.slice(0, 4), 10);
  return { start: new Date(y, 6, 1), end: new Date(y + 1, 5, 30) };
}

export function seasonsBetween(startDate: string, endDate: string): string[] {
  if (!startDate) return [currentSeasonKey()];
  const s = new Date(startDate);
  const e = endDate ? new Date(endDate) : new Date();
  if (isNaN(+s)) return [currentSeasonKey()];
  const out: string[] = [];
  let cur = seasonKeyForDate(s);
  const endKey = seasonKeyForDate(isNaN(+e) ? new Date() : e);
  for (let i = 0; i < 50; i++) {
    out.push(cur);
    if (cur === endKey) break;
    const y = parseInt(cur.slice(0, 4), 10) + 1;
    cur = `${y}-${String((y + 1) % 100).padStart(2, "0")}`;
  }
  return out;
}

export function getSeasonAppearances(d: ContractDetails, key: string): { starts: number; subAppearances: number } {
  const m = d.appearancesBySeason || {};
  if (m[key]) return m[key];
  // Back-compat: legacy starts/subs map onto the current season.
  if (key === currentSeasonKey()) return { starts: d.starts || 0, subAppearances: d.subAppearances || 0 };
  return { starts: 0, subAppearances: 0 };
}

export function getSeasonGoals(d: ContractDetails, key: string): number {
  return (d.goalsBySeason || {})[key] || 0;
}

export function getSeasonAssists(d: ContractDetails, key: string): number {
  return (d.assistsBySeason || {})[key] || 0;
}



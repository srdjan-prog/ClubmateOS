import { supabase } from "@/integrations/supabase/client";

export type MatchResult = {
  id: string;
  match_date: string;
  competition: string;
  opponent: string;
  home_away: "home" | "away";
  goals_for: number;
  goals_against: number;
  points: number;
  xg_for: number | null;
  xg_against: number | null;
  possession_pct: number | null;
  ppda: number | null;
  shots: number | null;
  shots_on_target: number | null;
  source: string | null;
  notes: string | null;
};

export type MatchNews = {
  id: string;
  source: string;
  title: string;
  url: string;
  published_at: string | null;
  keyword: string | null;
  fetched_at: string;
};

export type SportingKpis = {
  matches_total: number | null;
  matches_last10: number | null;
  form_last5_points: number | null;
  points_per_game_l10: number | null;
  xg_for_avg_l10: number | null;
  xg_against_avg_l10: number | null;
  xg_diff_per_90_l10: number | null;
  possession_pct_l10: number | null;
  ppda_l10: number | null;
  shot_conversion_pct_l10: number | null;
  goals_for_l10: number | null;
  goals_against_l10: number | null;
};

export type SportingSyncLog = {
  id: string;
  source: string;
  status: string;
  items_found: number | null;
  items_new: number | null;
  error: string | null;
  ran_at: string;
};

export async function listMatches(limit = 30) {
  const { data, error } = await supabase
    .from("match_results")
    .select("*")
    .order("match_date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as MatchResult[];
}

export async function addMatch(input: {
  match_date: string;
  competition: string;
  opponent: string;
  home_away: "home" | "away";
  goals_for: number;
  goals_against: number;
  xg_for?: number | null;
  xg_against?: number | null;
  possession_pct?: number | null;
  ppda?: number | null;
  shots?: number | null;
  shots_on_target?: number | null;
  source?: string;
  notes?: string;
}) {
  const points = input.goals_for > input.goals_against ? 3 : input.goals_for === input.goals_against ? 1 : 0;
  const { data, error } = await supabase
    .from("match_results")
    .upsert({ ...input, points }, { onConflict: "match_date,opponent,competition" })
    .select()
    .single();
  if (error) throw error;
  return data as MatchResult;
}

export async function getSportingKpis(): Promise<SportingKpis | null> {
  const { data, error } = await supabase.from("v_sporting_kpis").select("*").maybeSingle();
  if (error) throw error;
  return data as SportingKpis | null;
}

export async function listMatchNews(limit = 20) {
  const { data, error } = await supabase
    .from("match_news")
    .select("*")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as MatchNews[];
}

export async function lastSportingSync() {
  const { data, error } = await supabase
    .from("match_sync_log")
    .select("*")
    .order("ran_at", { ascending: false })
    .limit(2);
  if (error) throw error;
  return (data ?? []) as SportingSyncLog[];
}

export async function triggerSportingNewsSync() {
  const r = await fetch("/api/public/hooks/sync-match-news", { method: "POST" });
  return (await r.json()) as { ok: boolean; found?: number; inserted?: number; error?: string };
}

export async function triggerBundesligaResultsSync() {
  const r = await fetch("/api/public/hooks/sync-bundesliga-results", { method: "POST" });
  return (await r.json()) as { ok: boolean; found?: number; inserted?: number; error?: string };
}

export async function triggerApisportsSync() {
  const r = await fetch("/api/public/hooks/sync-apisports", { method: "POST" });
  return (await r.json()) as {
    ok: boolean;
    skipped?: boolean;
    reason?: string;
    found?: number;
    inserted?: number;
    enriched?: number;
    error?: string;
  };
}

/** Seed realistic last-10 match demo data (idempotent via upsert). */
export async function seedSportingDemo() {
  const opponents = [
    { o: "RB Leipzig", c: "Bundesliga", h: "home" as const, gf: 2, ga: 1, xgf: 2.4, xga: 1.1 },
    { o: "Borussia Dortmund", c: "Bundesliga", h: "away" as const, gf: 1, ga: 1, xgf: 1.6, xga: 1.4 },
    { o: "Bayer Leverkusen", c: "Bundesliga", h: "home" as const, gf: 3, ga: 0, xgf: 2.8, xga: 0.6 },
    { o: "Real Madrid", c: "Champions League", h: "away" as const, gf: 2, ga: 2, xgf: 1.9, xga: 1.7 },
    { o: "Eintracht Frankfurt", c: "Bundesliga", h: "home" as const, gf: 4, ga: 0, xgf: 3.1, xga: 0.4 },
    { o: "VfB Stuttgart", c: "Bundesliga", h: "away" as const, gf: 2, ga: 3, xgf: 1.5, xga: 2.2 },
    { o: "Arsenal FC", c: "Champions League", h: "home" as const, gf: 1, ga: 0, xgf: 1.4, xga: 1.0 },
    { o: "1. FC Union Berlin", c: "Bundesliga", h: "home" as const, gf: 3, ga: 1, xgf: 2.6, xga: 0.9 },
    { o: "SC Freiburg", c: "Bundesliga", h: "away" as const, gf: 2, ga: 0, xgf: 1.8, xga: 0.7 },
    { o: "1. FSV Mainz 05", c: "Bundesliga", h: "home" as const, gf: 5, ga: 0, xgf: 3.4, xga: 0.5 },
  ];
  const today = new Date();
  const rows = opponents.map((m, idx) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - (idx + 1) * 4);
    const points = m.gf > m.ga ? 3 : m.gf === m.ga ? 1 : 0;
    return {
      match_date: d.toISOString().slice(0, 10),
      competition: m.c,
      opponent: m.o,
      home_away: m.h,
      goals_for: m.gf,
      goals_against: m.ga,
      points,
      xg_for: m.xgf,
      xg_against: m.xga,
      possession_pct: 58 + Math.round(Math.random() * 12),
      ppda: Number((7.5 + Math.random() * 2.5).toFixed(2)),
      shots: 14 + Math.round(Math.random() * 8),
      shots_on_target: 5 + Math.round(Math.random() * 5),
      source: "demo-seed",
    };
  });
  const { error } = await supabase
    .from("match_results")
    .upsert(rows, { onConflict: "match_date,opponent,competition" });
  if (error) throw error;
  return rows.length;
}

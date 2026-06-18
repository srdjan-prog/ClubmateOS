import { supabase } from "@/integrations/supabase/client";

export type AcademyPlayer = {
  id: string;
  full_name: string;
  birth_date: string | null;
  position: string | null;
  current_team: string | null;
  status: string;
  tm_id: string | null;
  sell_on_pct: number | null;
  total_training_cost_eur: number | null;
  joined_date: string | null;
  notes: string | null;
};

export type AcademyCareerEvent = {
  id: string;
  player_id: string;
  event_type: string;
  event_date: string;
  evaluation_score: number | null;
  recorded_by: string | null;
  note: string | null;
  created_at: string;
};

export type AcademyNews = {
  id: string;
  source: string;
  title: string;
  url: string;
  published_at: string | null;
  keyword: string | null;
  fetched_at: string;
};

export type SyncLog = {
  id: string;
  source: string;
  status: string;
  items_found: number | null;
  items_new: number | null;
  error: string | null;
  ran_at: string;
};

export async function listAcademyPlayers() {
  const { data, error } = await supabase
    .from("academy_players")
    .select("*")
    .order("current_team", { ascending: true })
    .order("full_name", { ascending: true });
  if (error) throw error;
  return data as AcademyPlayer[];
}

export async function createAcademyPlayer(input: Partial<AcademyPlayer> & { full_name: string }) {
  const { data, error } = await supabase.from("academy_players").insert(input).select().single();
  if (error) throw error;
  return data as AcademyPlayer;
}

export async function listCareerEvents(playerId?: string) {
  let q = supabase.from("academy_career_events").select("*").order("event_date", { ascending: false }).limit(100);
  if (playerId) q = q.eq("player_id", playerId);
  const { data, error } = await q;
  if (error) throw error;
  return data as AcademyCareerEvent[];
}

export async function addCareerEvent(input: Partial<AcademyCareerEvent> & { player_id: string; event_type: string }) {
  const { data, error } = await supabase.from("academy_career_events").insert(input).select().single();
  if (error) throw error;
  return data as AcademyCareerEvent;
}

export async function listAcademyNews(limit = 25) {
  const { data, error } = await supabase
    .from("academy_news")
    .select("*")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return data as AcademyNews[];
}

export async function lastSync() {
  const { data, error } = await supabase
    .from("academy_sync_log")
    .select("*")
    .order("ran_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  return (data?.[0] ?? null) as SyncLog | null;
}

export async function newsCount() {
  const { count } = await supabase.from("academy_news").select("*", { count: "exact", head: true });
  return count ?? 0;
}

export async function triggerSync() {
  const res = await fetch("/api/public/hooks/sync-academy-news", { method: "POST" });
  return (await res.json()) as { ok: boolean; found?: number; inserted?: number; error?: string };
}

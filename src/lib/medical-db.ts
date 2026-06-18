import { supabase } from "@/integrations/supabase/client";

export type Injury = {
  id: string;
  player_name: string;
  body_part: string | null;
  severity: string;
  injury_type: string;
  start_date: string;
  return_date: string | null;
  days_out: number;
  is_recurrence: boolean;
  status: string;
  notes: string | null;
};

export type Availability = {
  id: string;
  on_date: string;
  player_name: string;
  is_core_player: boolean;
  status: string;
  note: string | null;
};

export type TrainingLoad = {
  id: string;
  session_date: string;
  player_name: string;
  player_load: number | null;
  distance_m: number | null;
  hsr_m: number | null;
  sprints: number | null;
  hrv_morning: number | null;
  acwr: number | null;
  source: string | null;
};

export type MedicalNews = {
  id: string;
  source: string;
  title: string;
  url: string;
  published_at: string | null;
  keyword: string | null;
  fetched_at: string;
};

export type MedicalKpis = {
  squad_days_lost: number;
  reinjury_rate_pct: number;
  core_availability_pct: number;
  severe_injuries: number;
  training_vs_match_ratio_pct: number;
  acwr_compliance_pct: number;
  avg_player_load: number;
  avg_hrv_morning: number;
  total_injuries: number;
  training_inj: number;
  match_inj: number;
};

export type SyncLog = {
  id: string; source: string; status: string;
  items_found: number | null; items_new: number | null; error: string | null; ran_at: string;
};

export async function listInjuries(limit = 50) {
  const { data, error } = await supabase.from("medical_injuries")
    .select("*").order("start_date", { ascending: false }).limit(limit);
  if (error) throw error;
  return data as Injury[];
}

export async function addInjury(input: Partial<Injury> & { player_name: string }) {
  const { data, error } = await supabase.from("medical_injuries").insert(input).select().single();
  if (error) throw error;
  return data as Injury;
}

export async function listAvailability(onDate?: string) {
  let q = supabase.from("player_availability").select("*").order("player_name");
  if (onDate) q = q.eq("on_date", onDate);
  const { data, error } = await q;
  if (error) throw error;
  return data as Availability[];
}

export async function upsertAvailability(rows: (Partial<Availability> & { player_name: string; on_date: string })[]) {
  const { error } = await supabase.from("player_availability")
    .upsert(rows, { onConflict: "on_date,player_name" });
  if (error) throw error;
}

export async function listLoads(days = 30) {
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const { data, error } = await supabase.from("training_loads")
    .select("*").gte("session_date", since).order("session_date", { ascending: true });
  if (error) throw error;
  return data as TrainingLoad[];
}

export async function addLoad(input: Partial<TrainingLoad> & { player_name: string }) {
  const { data, error } = await supabase.from("training_loads").insert(input).select().single();
  if (error) throw error;
  return data as TrainingLoad;
}


export async function getMedicalKpis(): Promise<MedicalKpis | null> {
  const { data, error } = await supabase.from("v_medical_kpis").select("*").maybeSingle();
  if (error) throw error;
  return data as MedicalKpis | null;
}

export async function listMedicalNews(limit = 20) {
  const { data, error } = await supabase.from("medical_news")
    .select("*").order("published_at", { ascending: false, nullsFirst: false }).limit(limit);
  if (error) throw error;
  return data as MedicalNews[];
}

export async function lastMedicalSync() {
  const { data, error } = await supabase.from("medical_sync_log")
    .select("*").order("ran_at", { ascending: false }).limit(1);
  if (error) throw error;
  return (data?.[0] ?? null) as SyncLog | null;
}

export async function triggerMedicalNewsSync() {
  const r = await fetch("/api/public/hooks/sync-medical-news", { method: "POST" });
  return (await r.json()) as { ok: boolean; found?: number; inserted?: number; error?: string };
}

/** Seed realistic demo: 8 injuries, 18 availability rows, 60 days × 4 players GPS+HRV. Idempotent-ish. */
export async function seedMedicalDemo() {
  const today = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const daysAgo = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };

  // Wipe & reseed for clean demo (only own demo rows)
  await supabase.from("training_loads").delete().eq("source", "demo-seed");
  await supabase.from("player_availability").delete().gte("on_date", daysAgo(1));
  await supabase.from("medical_injuries").delete().eq("notes", "demo-seed");

  const injuries = [
    { player_name: "M. Spieler 7",  body_part: "Oberschenkel", severity: "moderate", injury_type: "training", start_date: daysAgo(82), return_date: daysAgo(60), days_out: 22, is_recurrence: false, status: "returned", notes: "demo-seed" },
    { player_name: "J. Spieler 9",  body_part: "Knie",         severity: "severe",   injury_type: "match",    start_date: daysAgo(120),return_date: daysAgo(35), days_out: 85, is_recurrence: false, status: "returned", notes: "demo-seed" },
    { player_name: "L. Spieler 3",  body_part: "Wade",         severity: "minor",    injury_type: "training", start_date: daysAgo(40), return_date: daysAgo(35), days_out: 5,  is_recurrence: true,  status: "returned", notes: "demo-seed" },
    { player_name: "K. Spieler 11", body_part: "Knöchel",      severity: "moderate", injury_type: "match",    start_date: daysAgo(28), return_date: daysAgo(10), days_out: 18, is_recurrence: false, status: "returned", notes: "demo-seed" },
    { player_name: "T. Spieler 5",  body_part: "Adduktoren",   severity: "minor",    injury_type: "training", start_date: daysAgo(14), return_date: null,         days_out: 14, is_recurrence: false, status: "open",     notes: "demo-seed" },
    { player_name: "F. Spieler 4",  body_part: "Schulter",     severity: "moderate", injury_type: "match",    start_date: daysAgo(60), return_date: daysAgo(35), days_out: 25, is_recurrence: false, status: "returned", notes: "demo-seed" },
    { player_name: "R. Spieler 18", body_part: "Sprunggelenk", severity: "severe",   injury_type: "match",    start_date: daysAgo(7),  return_date: null,         days_out: 7,  is_recurrence: true,  status: "open",     notes: "demo-seed" },
    { player_name: "B. Spieler 22", body_part: "Rücken",       severity: "minor",    injury_type: "training", start_date: daysAgo(4),  return_date: daysAgo(1),   days_out: 3,  is_recurrence: false, status: "returned", notes: "demo-seed" },
  ];
  await supabase.from("medical_injuries").insert(injuries);

  // Top-11 + Bank — heutige Verfügbarkeit
  const core = ["M. Spieler 1","M. Spieler 7","J. Spieler 9","L. Spieler 3","K. Spieler 11","T. Spieler 5","F. Spieler 4","R. Spieler 18","B. Spieler 22","S. Spieler 14","N. Spieler 2"];
  const bench = ["E. Spieler 21","O. Spieler 19","P. Spieler 27","D. Spieler 23"];
  const avail = [
    ...core.map((p) => ({
      on_date: iso(today), player_name: p, is_core_player: true,
      status: ["T. Spieler 5","R. Spieler 18"].includes(p) ? "out" : "fit",
    })),
    ...bench.map((p) => ({ on_date: iso(today), player_name: p, is_core_player: false, status: "fit" })),
  ];
  await supabase.from("player_availability")
    .upsert(avail, { onConflict: "on_date,player_name" });

  // GPS + HRV 60 Tage × 4 Spieler
  const players = ["M. Spieler 1","S. Spieler 14","N. Spieler 2","K. Spieler 11"];
  const loads: (Partial<TrainingLoad> & { player_name: string; session_date: string })[] = [];
  for (let i = 59; i >= 0; i--) {
    const day = daysAgo(i);
    for (const p of players) {
      const isMatch = i % 7 === 3;
      const base = isMatch ? 620 : 460;
      const noise = (Math.random() - 0.5) * 80;
      const load = Math.max(120, Math.round(base + noise));
      const distance = isMatch ? 10500 + Math.round(noise * 5) : 6800 + Math.round(noise * 6);
      const hsr = isMatch ? 850 + Math.round(noise * 2) : 320 + Math.round(noise);
      const sprints = isMatch ? 22 + Math.round(noise / 10) : 8 + Math.round(noise / 20);
      const hrv = 70 + Math.round((Math.random() - 0.5) * 10);
      const acwr = +(1.0 + (Math.random() - 0.5) * 0.6).toFixed(2);
      loads.push({
        session_date: day, player_name: p, player_load: load, distance_m: distance,
        hsr_m: hsr, sprints, hrv_morning: hrv, acwr, source: "demo-seed",
      });
    }
  }
  await supabase.from("training_loads").insert(loads);
  return { injuries: injuries.length, availability: avail.length, loads: loads.length };
}


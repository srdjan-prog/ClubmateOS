import { supabase } from "@/integrations/supabase/client";

export type FinanceMonthly = {
  id: string;
  month: string;
  revenue_eur: number;
  wages_eur: number;
  opex_eur: number;
  ebitda_eur: number;
  cash_eur: number;
  debt_eur: number;
  transfer_net_eur: number;
  monthly_burn_eur: number | null;
  source: string | null;
  notes: string | null;
};

export type FfpSnapshot = {
  id: string;
  snapshot_date: string;
  squad_cost_ratio_pct: number;
  status: string;
  note: string | null;
  created_at: string;
};

export type FinanceNews = {
  id: string;
  source: string;
  title: string;
  url: string;
  published_at: string | null;
  keyword: string | null;
  fetched_at: string;
};

export type FinanceKpis = {
  revenue_ltm: number | null;
  wages_ltm: number | null;
  ebitda_ltm: number | null;
  transfer_net_ltm: number | null;
  wage_ratio_pct: number | null;
  ebitda_margin_pct: number | null;
  cash_eur: number | null;
  debt_eur: number | null;
  runway_months: number | null;
  net_debt_to_ebitda: number | null;
};

export type SyncLog = {
  id: string; source: string; status: string;
  items_found: number | null; items_new: number | null; error: string | null; ran_at: string;
};

export async function listFinanceMonths(limit = 24) {
  const { data, error } = await supabase
    .from("finance_monthly").select("*").order("month", { ascending: true }).limit(limit);
  if (error) throw error;
  return data as FinanceMonthly[];
}

export async function addFinanceMonth(input: Omit<FinanceMonthly, "id" | "monthly_burn_eur" | "source" | "notes"> & { source?: string; notes?: string; monthly_burn_eur?: number | null }) {
  const { data, error } = await supabase
    .from("finance_monthly")
    .upsert(input, { onConflict: "month" })
    .select().single();
  if (error) throw error;
  return data as FinanceMonthly;
}

export async function getKpis(): Promise<FinanceKpis | null> {
  const { data, error } = await supabase.from("v_finance_kpis").select("*").maybeSingle();
  if (error) throw error;
  return data as FinanceKpis | null;
}

export async function listFfpSnapshots(limit = 12) {
  const { data, error } = await supabase
    .from("ffp_snapshots").select("*").order("snapshot_date", { ascending: false }).limit(limit);
  if (error) throw error;
  return data as FfpSnapshot[];
}

export async function addFfpSnapshot(input: { squad_cost_ratio_pct: number; status: string; note?: string; snapshot_date?: string }) {
  const { data, error } = await supabase.from("ffp_snapshots").insert(input).select().single();
  if (error) throw error;
  return data as FfpSnapshot;
}

export async function listFinanceNews(limit = 20) {
  const { data, error } = await supabase
    .from("finance_news").select("*").order("published_at", { ascending: false, nullsFirst: false }).limit(limit);
  if (error) throw error;
  return data as FinanceNews[];
}

export async function lastFinanceSync() {
  const { data, error } = await supabase.from("finance_sync_log").select("*").order("ran_at", { ascending: false }).limit(1);
  if (error) throw error;
  return (data?.[0] ?? null) as SyncLog | null;
}

export async function triggerFinanceNewsSync() {
  const r = await fetch("/api/public/hooks/sync-finance-news", { method: "POST" });
  return (await r.json()) as { ok: boolean; found?: number; inserted?: number; error?: string };
}

/** Seed 12 months of realistic demo data (idempotent via upsert on month). */
export async function seedFinanceDemo() {
  const months: Array<Omit<FinanceMonthly, "id" | "monthly_burn_eur" | "source" | "notes"> & { source: string; monthly_burn_eur: number }> = [];
  const now = new Date();
  // Annual revenue ~854M → monthly avg ~71M. Wages ~56% → 40M/m. Some seasonality.
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const monthStr = d.toISOString().slice(0, 10);
    const season = 1 + Math.sin((d.getUTCMonth() / 12) * Math.PI * 2) * 0.15;
    const revenue = Math.round(71_000_000 * season);
    const wages = Math.round(40_000_000 * (0.97 + ((11 - i) % 3) * 0.01));
    const opex = Math.round(18_000_000);
    const ebitda = revenue - wages - opex;
    const transfer_net = i === 6 ? -45_000_000 : i === 1 ? 22_000_000 : 0;
    const cash = Math.round(180_000_000 + (11 - i) * 1_500_000 + transfer_net * 0.5);
    const debt = Math.round(95_000_000 - (11 - i) * 800_000);
    months.push({
      month: monthStr,
      revenue_eur: revenue,
      wages_eur: wages,
      opex_eur: opex,
      ebitda_eur: ebitda,
      cash_eur: cash,
      debt_eur: debt,
      transfer_net_eur: transfer_net,
      monthly_burn_eur: Math.max(1_000_000, Math.round((wages + opex - revenue) > 0 ? (wages + opex - revenue) : 12_000_000)),
      source: "demo-seed",
    });
  }
  const { error } = await supabase.from("finance_monthly").upsert(months, { onConflict: "month" });
  if (error) throw error;

  // FFP snapshot
  await supabase.from("ffp_snapshots").insert({
    snapshot_date: new Date().toISOString().slice(0, 10),
    squad_cost_ratio_pct: 56,
    status: "compliant",
    note: "Demo-Snapshot — Squad-Cost-Ratio unter UEFA-70%-Schwelle.",
  });

  return months.length;
}

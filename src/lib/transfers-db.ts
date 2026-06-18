import { supabase } from "@/integrations/supabase/client";

export type DealType = "incoming" | "outgoing" | "loan_in" | "loan_out" | "renewal" | "free_agent";
export type DealStatus = "idea" | "shortlisted" | "contact_made" | "negotiation" | "medical" | "documents_pending" | "agreed" | "completed" | "collapsed" | "archived";
export type LoanStatus = "active" | "returned" | "option_exercised" | "recalled";
export type OptionType = "optional" | "obligatory";

export interface TransferRow {
  id: string;
  player_name: string;
  player_tm_id: string | null;
  deal_type: DealType;
  status: DealStatus;
  selling_club: string | null;
  buying_club: string | null;
  fixed_fee_eur: number;
  add_ons_eur: number;
  sell_on_pct: number | null;
  agent: string | null;
  owner_name: string | null;
  season: string | null;
  deadline: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoanRow {
  id: string;
  transfer_id: string;
  loan_start: string;
  loan_end: string;
  loan_fee_eur: number;
  salary_contribution_pct: number;
  has_purchase_option: boolean;
  option_type: OptionType | null;
  option_price_eur: number | null;
  option_deadline: string | null;
  recall_clause: string | null;
  min_appearances: number | null;
  appearances_count: number;
  loan_status: LoanStatus;
}

export interface AlertRow {
  id: string;
  transfer_id: string | null;
  alert_type: string;
  severity: "info" | "warning" | "critical";
  message: string;
  due_date: string | null;
  acknowledged: boolean;
  created_at: string;
}

export async function listTransfers(): Promise<TransferRow[]> {
  const { data, error } = await supabase.from("transfers").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as TransferRow[];
}

export async function createTransfer(input: Omit<TransferRow, "id" | "created_at" | "updated_at">): Promise<TransferRow> {
  const { data, error } = await supabase.from("transfers").insert(input).select().single();
  if (error) throw error;
  return data as TransferRow;
}

export async function updateTransfer(id: string, patch: Partial<TransferRow>): Promise<void> {
  const { error } = await supabase.from("transfers").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteTransfer(id: string): Promise<void> {
  const { error } = await supabase.from("transfers").delete().eq("id", id);
  if (error) throw error;
}

export async function listLoans(): Promise<LoanRow[]> {
  const { data, error } = await supabase.from("loan_details").select("*");
  if (error) throw error;
  return (data ?? []) as LoanRow[];
}

export async function upsertLoan(loan: Omit<LoanRow, "id">): Promise<void> {
  const { error } = await supabase.from("loan_details").upsert(loan, { onConflict: "transfer_id" });
  if (error) throw error;
}

export async function listAlerts(onlyOpen = true): Promise<AlertRow[]> {
  let q = supabase.from("transfer_alerts").select("*").order("due_date", { ascending: true });
  if (onlyOpen) q = q.eq("acknowledged", false);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as AlertRow[];
}

export async function acknowledgeAlert(id: string): Promise<void> {
  const { error } = await supabase.from("transfer_alerts").update({ acknowledged: true, acknowledged_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

/** Manually trigger the alert computation (also runs daily via cron). */
export async function runAlertJob(): Promise<number> {
  const { data, error } = await supabase.rpc("compute_transfer_alerts");
  if (error) throw error;
  return (data as number) ?? 0;
}

// ============== Live KPIs ==============
export interface TransferKpis {
  totalDeals: number;
  netSpendEur: number;
  activeLoans: number;
  loansExpiring30: number;
  obligationRiskEur: number;
  openAlerts: number;
}

export async function computeTransferKpis(): Promise<TransferKpis> {
  const [transfers, loans, alerts] = await Promise.all([listTransfers(), listLoans(), listAlerts(true)]);
  const completed = transfers.filter(t => t.status === "completed");
  const spend = completed.filter(t => t.deal_type === "incoming").reduce((s, t) => s + t.fixed_fee_eur + t.add_ons_eur, 0);
  const income = completed.filter(t => t.deal_type === "outgoing").reduce((s, t) => s + t.fixed_fee_eur + t.add_ons_eur, 0);
  const active = loans.filter(l => l.loan_status === "active");
  const today = new Date();
  const in30 = active.filter(l => {
    const days = (new Date(l.loan_end).getTime() - today.getTime()) / 864e5;
    return days >= 0 && days <= 30;
  }).length;
  const obligRisk = active
    .filter(l => l.option_type === "obligatory" && l.option_price_eur)
    .reduce((s, l) => s + (l.option_price_eur ?? 0), 0);

  return {
    totalDeals: transfers.length,
    netSpendEur: spend - income,
    activeLoans: active.length,
    loansExpiring30: in30,
    obligationRiskEur: obligRisk,
    openAlerts: alerts.length,
  };
}

// ============== Deal Economics (manual sportdirektor entry) ==============
export interface DealEconomicsRow {
  id: string;
  transfer_id: string;
  contract_years: number;
  base_salary_eur: number;
  signing_fee_eur: number;
  agent_fee_eur: number;
  annual_performance_bonus_eur: number;
  appearance_bonus_eur: number;
  goal_bonus_eur: number;
  image_rights_eur: number;
  sell_on_cap_eur: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export async function listDealEconomics(): Promise<DealEconomicsRow[]> {
  const { data, error } = await supabase.from("deal_economics").select("*").order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as DealEconomicsRow[];
}

export async function upsertDealEconomics(input: Omit<DealEconomicsRow, "id" | "created_at" | "updated_at">): Promise<void> {
  const { error } = await supabase.from("deal_economics").upsert(input, { onConflict: "transfer_id" });
  if (error) throw error;
}

// ============== Transfer News (Google News RSS) ==============
export interface TransferNewsRow {
  id: string;
  title: string;
  url: string;
  source: string;
  keyword: string | null;
  published_at: string | null;
  fetched_at: string;
}

export async function listTransferNews(limit = 25): Promise<TransferNewsRow[]> {
  const { data, error } = await supabase
    .from("transfer_news").select("*")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as TransferNewsRow[];
}

export async function triggerTransferNewsSync() {
  const r = await fetch("/api/public/hooks/sync-transfer-news", { method: "POST" });
  return r.json() as Promise<{ ok: boolean; found?: number; inserted?: number; error?: string }>;
}

// ============== Seed demo deal ==============
export async function seedTransferDemo(): Promise<number> {
  const demos: Array<Omit<TransferRow, "id" | "created_at" | "updated_at">> = [
    { player_name: "M. Reyes", player_tm_id: null, deal_type: "incoming", status: "completed",
      selling_club: "Real Sociedad", buying_club: "FC Bayern", fixed_fee_eur: 28_000_000, add_ons_eur: 4_000_000,
      sell_on_pct: 10, agent: "Stellar Group", owner_name: "Sportdirektor", season: "2025/26", deadline: null, notes: "Demo" },
    { player_name: "L. Berger", player_tm_id: null, deal_type: "outgoing", status: "completed",
      selling_club: "FC Bayern", buying_club: "AS Roma", fixed_fee_eur: 18_000_000, add_ons_eur: 2_500_000,
      sell_on_pct: 15, agent: "ROOF", owner_name: "Sportdirektor", season: "2025/26", deadline: null, notes: "Demo" },
    { player_name: "K. Okafor", player_tm_id: null, deal_type: "loan_in", status: "negotiation",
      selling_club: "OGC Nice", buying_club: "FC Bayern", fixed_fee_eur: 0, add_ons_eur: 0,
      sell_on_pct: null, agent: "Wasserman", owner_name: "Sportdirektor", season: "2025/26", deadline: null, notes: "Demo" },
  ];
  let n = 0;
  for (const d of demos) {
    const { error } = await supabase.from("transfers").insert(d);
    if (!error) n++;
  }
  return n;
}


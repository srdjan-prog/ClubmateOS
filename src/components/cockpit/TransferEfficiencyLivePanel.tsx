import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/shared/Primitives";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { RefreshCw, ExternalLink, Plus, Sparkles, FileSignature } from "lucide-react";
import {
  listTransfers, computeTransferKpis, listTransferNews, triggerTransferNewsSync,
  listDealEconomics, upsertDealEconomics, createTransfer, seedTransferDemo,
  type TransferRow, type TransferKpis, type TransferNewsRow, type DealEconomicsRow, type DealType, type DealStatus,
} from "@/lib/transfers-db";

function fmtEUR(n: number | null | undefined, unit: "m" | "k" | "" = "m") {
  if (n == null) return "—";
  if (unit === "m") return (n / 1_000_000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " M€";
  if (unit === "k") return (n / 1_000).toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " k€";
  return n.toLocaleString("de-DE");
}

export function TransferEfficiencyLivePanel() {
  const [transfers, setTransfers] = useState<TransferRow[]>([]);
  const [kpis, setKpis] = useState<TransferKpis | null>(null);
  const [news, setNews] = useState<TransferNewsRow[]>([]);
  const [economics, setEconomics] = useState<DealEconomicsRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [dealOpen, setDealOpen] = useState(false);

  async function refresh() {
    const [t, k, n, e] = await Promise.all([
      listTransfers(), computeTransferKpis(), listTransferNews(20), listDealEconomics(),
    ]);
    setTransfers(t); setKpis(k); setNews(n); setEconomics(e);
  }
  useEffect(() => { void refresh(); }, []);

  const econByTransfer = useMemo(() => {
    const m = new Map<string, DealEconomicsRow>();
    economics.forEach((e) => m.set(e.transfer_id, e));
    return m;
  }, [economics]);

  async function onSync() {
    setBusy(true);
    try {
      const r = await triggerTransferNewsSync();
      if (!r.ok) throw new Error(r.error ?? "Sync fehlgeschlagen");
      toast.success(`News-Sync OK — ${r.inserted ?? 0} neue Items (gefunden: ${r.found ?? 0})`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  async function onSeed() {
    setBusy(true);
    try {
      const n = await seedTransferDemo();
      toast.success(`Demo geladen — ${n} Deals angelegt`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  return (
    <SectionCard
      title="Live-Pipeline — Transferbilanz & Effizienz"
      actions={
        <div className="flex items-center gap-2">
          <DealEntryDialog open={dealOpen} onOpenChange={setDealOpen} onSaved={refresh} transfers={transfers} />
          <Button size="sm" variant="outline" onClick={onSync} disabled={busy}>
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${busy ? "animate-spin" : ""}`} />News-Sync
          </Button>
          <Button size="sm" onClick={onSeed} disabled={busy}>
            <Sparkles className="h-3.5 w-3.5 mr-1" />Demo laden
          </Button>
        </div>
      }
    >
      {/* KPI tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2 mb-3">
        <Tile label="Deals gesamt" value={kpis?.totalDeals?.toString() ?? "—"} />
        <Tile label="Net Spend" value={fmtEUR(kpis?.netSpendEur)} hint="Zugänge − Abgänge (completed)" />
        <Tile label="Aktive Leihen" value={kpis?.activeLoans?.toString() ?? "—"} />
        <Tile label="Auslaufend ≤30T" value={kpis?.loansExpiring30?.toString() ?? "—"}
          tone={kpis && kpis.loansExpiring30 > 0 ? "bad" : undefined} />
        <Tile label="Obligo-Risiko" value={fmtEUR(kpis?.obligationRiskEur)} hint="Pflichtkauf-Volumen" />
        <Tile label="Offene Alerts" value={kpis?.openAlerts?.toString() ?? "—"}
          tone={kpis && kpis.openAlerts > 0 ? "bad" : "good"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Deal-Liste mit Economics-Status */}
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
            Aktuelle Deals — Manual Entry Status
          </div>
          <div className="space-y-1.5 max-h-96 overflow-auto pr-1">
            {transfers.length === 0 && (
              <div className="text-xs text-muted-foreground">
                Noch keine Deals. „+ Deal" klicken oder „Demo laden".
              </div>
            )}
            {transfers.slice(0, 20).map((t) => {
              const e = econByTransfer.get(t.id);
              const totalYear = e ? e.base_salary_eur + e.annual_performance_bonus_eur : 0;
              return (
                <div key={t.id} className="rounded-md border border-border bg-card p-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-medium text-sm">{t.player_name}</div>
                      <div className="text-muted-foreground">
                        {t.deal_type} · {t.status} · Ablöse {fmtEUR(t.fixed_fee_eur + t.add_ons_eur)}
                      </div>
                    </div>
                    {e ? (
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px]">
                        Economics ✓ · {fmtEUR(totalYear)}/J
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-[10px]">
                        Economics fehlt
                      </span>
                    )}
                  </div>
                  {e && (
                    <div className="mt-1 grid grid-cols-2 md:grid-cols-4 gap-1 text-[10px] text-muted-foreground">
                      <span>Grundgehalt: {fmtEUR(e.base_salary_eur)}</span>
                      <span>Signing: {fmtEUR(e.signing_fee_eur)}</span>
                      <span>Jahres-Bonus: {fmtEUR(e.annual_performance_bonus_eur)}</span>
                      <span>Laufzeit: {e.contract_years} J</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* News + Quellen */}
        <div className="space-y-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
              Transfer-News (Google News RSS, kostenlos)
            </div>
            <div className="space-y-1.5 max-h-60 overflow-auto pr-1">
              {news.length === 0 && <div className="text-xs text-muted-foreground">Noch keine News. „News-Sync" klicken.</div>}
              {news.map((n) => (
                <a key={n.id} href={n.url} target="_blank" rel="noopener noreferrer"
                  className="block rounded-md border border-border bg-card hover:bg-accent/50 p-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm leading-snug">{n.title}</div>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5 flex gap-2 flex-wrap">
                    <span>{n.source}</span>
                    {n.keyword && <span>· #{n.keyword}</span>}
                    {n.published_at && <span>· {new Date(n.published_at).toLocaleDateString("de-DE")}</span>}
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-[11px]">
            <SourceCard name="Google News RSS" status="aktiv (kostenlos)"
              desc="Transfer, Wechsel, Leihe, Vertrag, Ablöse, Gerücht — täglich via /api/public/hooks/sync-transfer-news." />
            <SourceCard name="Manual Entry (Sportdirektor)" status="aktiv"
              desc={'Grundgehalt, Signing Fee, Jahres-Performance-Bonus, Auftritt-/Tor-Boni, Agentenhonorar, Image-Rights — über „+ Deal"-Maske.'} />
            <SourceCard name="Transfermarkt API" status="geplant (~2.4k €/J)"
              desc="Marktwerte + Transfer-Historie wöchentlich in player_market_values — für Option-Attraktivität (market_value > option_price)." />
            <SourceCard name="DFL Datafeed" status="geplant (Liga-Mitgliedschaft)"
              desc="Einsatzminuten gegen min_appearances zur automatischen Obligo-Trigger-Erkennung." />
            <SourceCard name="Capology" status="geplant (~1.8k €/J)"
              desc="Gehaltsdaten zur Validierung der manuell gepflegten Economics." />
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

function Tile({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "good" | "bad" }) {
  const t = tone === "good" ? "border-emerald-500/30" : tone === "bad" ? "border-rose-500/30" : "border-border";
  return (
    <div className={`rounded-md border bg-card px-3 py-2 ${t}`}>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="text-base font-semibold tabular-nums">{value}</div>
      {hint && <div className="text-[10px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function SourceCard({ name, status, desc }: { name: string; status: string; desc: string }) {
  const live = status.startsWith("aktiv");
  return (
    <div className={`rounded-md border p-2 ${live ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/30 bg-amber-500/5"}`}>
      <div className="text-sm font-medium">{name}</div>
      <div className={`text-[10px] uppercase tracking-wide ${live ? "text-emerald-600" : "text-amber-600"}`}>{status}</div>
      <div className="text-[11px] text-muted-foreground mt-1">{desc}</div>
    </div>
  );
}

const DEAL_TYPES: DealType[] = ["incoming", "outgoing", "loan_in", "loan_out", "renewal", "free_agent"];
const DEAL_STATUS: DealStatus[] = ["idea", "shortlisted", "contact_made", "negotiation", "medical", "documents_pending", "agreed", "completed", "collapsed", "archived"];

function DealEntryDialog({
  open, onOpenChange, onSaved, transfers,
}: { open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void; transfers: TransferRow[] }) {
  const [form, setForm] = useState({
    // base deal
    player_name: "",
    deal_type: "incoming" as DealType,
    status: "negotiation" as DealStatus,
    selling_club: "",
    buying_club: "FC Bayern",
    fixed_fee_eur: 0,
    add_ons_eur: 0,
    sell_on_pct: 0,
    agent: "",
    season: "2025/26",
    // economics
    contract_years: 4,
    base_salary_eur: 0,
    signing_fee_eur: 0,
    agent_fee_eur: 0,
    annual_performance_bonus_eur: 0,
    appearance_bonus_eur: 0,
    goal_bonus_eur: 0,
    image_rights_eur: 0,
    notes: "",
  });

  async function save() {
    if (!form.player_name.trim()) { toast.error("Spielername fehlt"); return; }
    try {
      const transfer = await createTransfer({
        player_name: form.player_name.trim(),
        player_tm_id: null,
        deal_type: form.deal_type,
        status: form.status,
        selling_club: form.selling_club || null,
        buying_club: form.buying_club || null,
        fixed_fee_eur: Number(form.fixed_fee_eur) || 0,
        add_ons_eur: Number(form.add_ons_eur) || 0,
        sell_on_pct: Number(form.sell_on_pct) || 0,
        agent: form.agent || null,
        owner_name: "Sportdirektor",
        season: form.season || null,
        deadline: null,
        notes: form.notes || null,
      });
      await upsertDealEconomics({
        transfer_id: transfer.id,
        contract_years: Number(form.contract_years) || 0,
        base_salary_eur: Number(form.base_salary_eur) || 0,
        signing_fee_eur: Number(form.signing_fee_eur) || 0,
        agent_fee_eur: Number(form.agent_fee_eur) || 0,
        annual_performance_bonus_eur: Number(form.annual_performance_bonus_eur) || 0,
        appearance_bonus_eur: Number(form.appearance_bonus_eur) || 0,
        goal_bonus_eur: Number(form.goal_bonus_eur) || 0,
        image_rights_eur: Number(form.image_rights_eur) || 0,
        sell_on_cap_eur: null,
        notes: form.notes || null,
      });
      toast.success(`Deal „${form.player_name}" inkl. Economics gespeichert`);
      onOpenChange(false);
      onSaved();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
  }

  const totalGuarantee = (Number(form.base_salary_eur) || 0) * (Number(form.contract_years) || 0)
    + (Number(form.signing_fee_eur) || 0) + (Number(form.agent_fee_eur) || 0);
  const totalUpside = ((Number(form.annual_performance_bonus_eur) || 0)
    + (Number(form.appearance_bonus_eur) || 0) + (Number(form.goal_bonus_eur) || 0)
    + (Number(form.image_rights_eur) || 0)) * (Number(form.contract_years) || 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <FileSignature className="h-3.5 w-3.5 mr-1" />+ Deal (Manual Entry)
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Neuer Deal — Sportdirektor Manual Entry</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          {/* Grunddaten */}
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Grunddaten</div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <Label>Spielername *</Label>
                <Input value={form.player_name} maxLength={120}
                  onChange={(e) => setForm({ ...form, player_name: e.target.value })} />
              </div>
              <div>
                <Label>Saison</Label>
                <Input value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} />
              </div>
              <div>
                <Label>Deal-Typ</Label>
                <Select value={form.deal_type} onValueChange={(v) => setForm({ ...form, deal_type: v as DealType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{DEAL_TYPES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as DealStatus })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{DEAL_STATUS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Agent</Label>
                <Input value={form.agent} onChange={(e) => setForm({ ...form, agent: e.target.value })} />
              </div>
              <div>
                <Label>Abgebender Club</Label>
                <Input value={form.selling_club} onChange={(e) => setForm({ ...form, selling_club: e.target.value })} />
              </div>
              <div>
                <Label>Aufnehmender Club</Label>
                <Input value={form.buying_club} onChange={(e) => setForm({ ...form, buying_club: e.target.value })} />
              </div>
            </div>
          </div>

          {/* Ablöse */}
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Ablöse</div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>Fixe Ablöse (€)</Label>
                <Input type="number" value={form.fixed_fee_eur}
                  onChange={(e) => setForm({ ...form, fixed_fee_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Add-Ons (€)</Label>
                <Input type="number" value={form.add_ons_eur}
                  onChange={(e) => setForm({ ...form, add_ons_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Sell-On (%)</Label>
                <Input type="number" step={0.1} value={form.sell_on_pct}
                  onChange={(e) => setForm({ ...form, sell_on_pct: Number(e.target.value) })} />
              </div>
            </div>
          </div>

          {/* Economics */}
          <div className="rounded-md border border-primary/20 bg-primary/5 p-3">
            <div className="text-xs uppercase tracking-wide text-primary mb-2 font-medium">
              Vertrags-Economics (alle Werte in €)
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <Label>Laufzeit (Jahre)</Label>
                <Input type="number" step={0.5} value={form.contract_years}
                  onChange={(e) => setForm({ ...form, contract_years: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Grundgehalt p.a.</Label>
                <Input type="number" value={form.base_salary_eur}
                  onChange={(e) => setForm({ ...form, base_salary_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Signing Fee (einmalig)</Label>
                <Input type="number" value={form.signing_fee_eur}
                  onChange={(e) => setForm({ ...form, signing_fee_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Jahres-Leistungsprämie</Label>
                <Input type="number" value={form.annual_performance_bonus_eur}
                  onChange={(e) => setForm({ ...form, annual_performance_bonus_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Einsatz-Bonus p.a.</Label>
                <Input type="number" value={form.appearance_bonus_eur}
                  onChange={(e) => setForm({ ...form, appearance_bonus_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Tor-Bonus p.a.</Label>
                <Input type="number" value={form.goal_bonus_eur}
                  onChange={(e) => setForm({ ...form, goal_bonus_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Agentenhonorar (einmalig)</Label>
                <Input type="number" value={form.agent_fee_eur}
                  onChange={(e) => setForm({ ...form, agent_fee_eur: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Image-Rights p.a.</Label>
                <Input type="number" value={form.image_rights_eur}
                  onChange={(e) => setForm({ ...form, image_rights_eur: Number(e.target.value) })} />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded bg-card border border-border px-2 py-1.5">
                <div className="text-muted-foreground">Garantiert (Laufzeit)</div>
                <div className="font-semibold tabular-nums">{fmtEUR(totalGuarantee)}</div>
              </div>
              <div className="rounded bg-card border border-border px-2 py-1.5">
                <div className="text-muted-foreground">Bonus-Upside (Laufzeit)</div>
                <div className="font-semibold tabular-nums">{fmtEUR(totalUpside)}</div>
              </div>
            </div>
          </div>

          <div>
            <Label>Notizen</Label>
            <Textarea value={form.notes} maxLength={1000}
              onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Abbrechen</Button>
          <Button onClick={save}><Plus className="h-3.5 w-3.5 mr-1" />Deal anlegen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

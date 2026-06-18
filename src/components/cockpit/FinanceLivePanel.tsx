import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionCard } from "@/components/shared/Primitives";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { RefreshCw, ExternalLink, Plus, Sparkles } from "lucide-react";
import {
  ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import {
  listFinanceMonths, getKpis, listFfpSnapshots, addFfpSnapshot,
  listFinanceNews, lastFinanceSync, triggerFinanceNewsSync, addFinanceMonth, seedFinanceDemo,
  type FinanceMonthly, type FfpSnapshot, type FinanceNews, type FinanceKpis, type SyncLog,
} from "@/lib/finance-db";

function fmtEUR(n: number | null | undefined, unit: "m" | "k" | "" = "m") {
  if (n == null) return "—";
  if (unit === "m") return (n / 1_000_000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " M€";
  if (unit === "k") return (n / 1_000).toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " k€";
  return n.toLocaleString("de-DE");
}

export function FinanceLivePanel() {
  const [months, setMonths] = useState<FinanceMonthly[]>([]);
  const [kpis, setKpis] = useState<FinanceKpis | null>(null);
  const [ffp, setFfp] = useState<FfpSnapshot[]>([]);
  const [news, setNews] = useState<FinanceNews[]>([]);
  const [sync, setSync] = useState<SyncLog | null>(null);
  const [busy, setBusy] = useState(false);
  const [monthOpen, setMonthOpen] = useState(false);
  const [ffpOpen, setFfpOpen] = useState(false);

  async function refresh() {
    const [m, k, f, n, s] = await Promise.all([
      listFinanceMonths(24), getKpis(), listFfpSnapshots(8), listFinanceNews(20), lastFinanceSync(),
    ]);
    setMonths(m); setKpis(k); setFfp(f); setNews(n); setSync(s);
  }
  useEffect(() => { void refresh(); }, []);

  async function onSync() {
    setBusy(true);
    try {
      const r = await triggerFinanceNewsSync();
      if (!r.ok) throw new Error(r.error ?? "Sync fehlgeschlagen");
      toast.success(`News-Sync OK — ${r.inserted ?? 0} neue Items (gefunden: ${r.found ?? 0})`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  async function onSeed() {
    setBusy(true);
    try {
      const n = await seedFinanceDemo();
      toast.success(`Demo geladen — ${n} Monate Finanzdaten + FFP-Snapshot`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  const chartData = months.map((m) => ({
    month: m.month.slice(0, 7),
    Umsatz: Math.round(m.revenue_eur / 1_000_000),
    Personal: Math.round(m.wages_eur / 1_000_000),
    EBITDA: Math.round(m.ebitda_eur / 1_000_000),
    Cash: Math.round(m.cash_eur / 1_000_000),
  }));

  const ffpLatest = ffp[0];
  const ffpTone =
    ffpLatest?.status === "compliant" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
      : ffpLatest?.status === "warning" ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
        : ffpLatest ? "bg-rose-500/10 text-rose-600 border-rose-500/20"
          : "bg-muted text-muted-foreground border-border";

  return (
    <SectionCard
      title="Live-Pipeline — Finanzielle Gesundheit"
      actions={
        <div className="flex items-center gap-2">
          <NewMonthDialog open={monthOpen} onOpenChange={setMonthOpen} onSaved={refresh} />
          <NewFfpDialog open={ffpOpen} onOpenChange={setFfpOpen} onSaved={refresh} />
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        <Tile label="Umsatz (LTM)" value={fmtEUR(kpis?.revenue_ltm)} />
        <Tile label="EBITDA-Marge" value={kpis?.ebitda_margin_pct != null ? `${kpis.ebitda_margin_pct}%` : "—"} hint={`EBITDA ${fmtEUR(kpis?.ebitda_ltm)}`} />
        <Tile label="Personalkostenquote" value={kpis?.wage_ratio_pct != null ? `${kpis.wage_ratio_pct}%` : "—"} hint="UEFA-Ziel < 70%"
          tone={kpis?.wage_ratio_pct != null ? (kpis.wage_ratio_pct < 70 ? "good" : "bad") : undefined} />
        <Tile label="Liquiditäts-Runway" value={kpis?.runway_months != null ? `${kpis.runway_months} M` : "—"} hint={`Cash ${fmtEUR(kpis?.cash_eur)}`} />
        <Tile label="Net Debt / EBITDA" value={kpis?.net_debt_to_ebitda != null ? `${kpis.net_debt_to_ebitda}x` : "—"} hint={`Schulden ${fmtEUR(kpis?.debt_eur)}`} />
        <Tile label="Transfer-Saldo (LTM)" value={fmtEUR(kpis?.transfer_net_ltm)} />
        <div className={`rounded-md border px-3 py-2 ${ffpTone}`}>
          <div className="text-[11px] uppercase tracking-wide opacity-80">UEFA FFP-Status</div>
          <div className="text-base font-semibold">{ffpLatest?.status ?? "noch kein Snapshot"}</div>
          <div className="text-[10px] opacity-80">{ffpLatest ? `Squad-Cost ${ffpLatest.squad_cost_ratio_pct}% · ${ffpLatest.snapshot_date}` : "—"}</div>
        </div>
        <Tile label="Letzter News-Sync"
          value={sync ? new Date(sync.ran_at).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) : "—"}
          hint={sync ? `${sync.status} · +${sync.items_new ?? 0}` : "noch nie"} />
      </div>

      {/* Chart */}
      <div className="rounded-md border border-border bg-card p-3 mb-3">
        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Monatsverlauf (in M€)</div>
        <div className="h-64 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Noch keine Monatsdaten. „Demo laden" klicken oder „+ Monat" befüllen.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ left: 0, right: 10, top: 5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Umsatz" fill="hsl(var(--primary))" />
                <Bar dataKey="Personal" fill="hsl(var(--muted-foreground))" />
                <Line type="monotone" dataKey="EBITDA" stroke="hsl(142 70% 40%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Cash" stroke="hsl(45 90% 50%)" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* News */}
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Finanz-News (Google News RSS, kostenlos)</div>
          <div className="space-y-1.5 max-h-80 overflow-auto pr-1">
            {news.length === 0 && <div className="text-xs text-muted-foreground">Noch keine News. „News-Sync" klicken.</div>}
            {news.map((n) => (
              <a key={n.id} href={n.url} target="_blank" rel="noopener noreferrer"
                className="block rounded-md border border-border bg-card hover:bg-accent/50 p-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-sm leading-snug">{n.title}</div>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5 flex gap-2">
                  <span>{n.source}</span>
                  {n.keyword && <span>· #{n.keyword}</span>}
                  {n.published_at && <span>· {new Date(n.published_at).toLocaleDateString("de-DE")}</span>}
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* FFP history + sources */}
        <div className="space-y-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">UEFA FFP — Snapshot-Historie</div>
            <div className="space-y-1.5 max-h-44 overflow-auto pr-1">
              {ffp.length === 0 && <div className="text-xs text-muted-foreground">Noch keine Snapshots.</div>}
              {ffp.map((s) => (
                <div key={s.id} className="rounded-md border border-border bg-card p-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{s.snapshot_date}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      s.status === "compliant" ? "bg-emerald-500/10 text-emerald-600"
                      : s.status === "warning" ? "bg-amber-500/10 text-amber-600"
                      : "bg-rose-500/10 text-rose-600"
                    }`}>{s.status}</span>
                  </div>
                  <div className="text-muted-foreground">Squad-Cost-Ratio: {s.squad_cost_ratio_pct}%{s.note ? ` · ${s.note}` : ""}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-[11px]">
            <SourceCard name="Google News RSS" status="aktiv (kostenlos)" desc="Schlagzeilen zu Bilanz, Umsatz, Sponsoring, FFP, Geschäftsbericht — täglich 07:15 UTC." />
            <SourceCard name="Manuelle P&amp;L-Pflege" status="aktiv" desc='Monatswerte via „+ Monat"-Formular oder per CSV-Import (Phase 2). Aggregiert sich in v_finance_kpis.' />
            <SourceCard name="DATEV / SAP-Export" status="geplant" desc="Direkter Buchhaltungs-Pipe — sobald API-Zugang freigeschaltet ist, fließt finance_monthly automatisch." />
            <SourceCard name="UEFA Lizenzierung (FFP)" status="geplant (Pflichtmeldung)" desc="Squad-Cost-Ratio wird gespiegelt + bei >70% automatisch Warnung." />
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

function NewMonthDialog({ open, onOpenChange, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void }) {
  const today = new Date();
  const [form, setForm] = useState({
    month: new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10),
    revenue_eur: 0, wages_eur: 0, opex_eur: 0, cash_eur: 0, debt_eur: 0, transfer_net_eur: 0,
  });
  async function save() {
    try {
      const ebitda = form.revenue_eur - form.wages_eur - form.opex_eur;
      await addFinanceMonth({
        month: form.month,
        revenue_eur: Number(form.revenue_eur) || 0,
        wages_eur: Number(form.wages_eur) || 0,
        opex_eur: Number(form.opex_eur) || 0,
        ebitda_eur: ebitda,
        cash_eur: Number(form.cash_eur) || 0,
        debt_eur: Number(form.debt_eur) || 0,
        transfer_net_eur: Number(form.transfer_net_eur) || 0,
        monthly_burn_eur: Math.max(0, form.wages_eur + form.opex_eur - form.revenue_eur),
        source: "manual",
      });
      toast.success(`Monat ${form.month.slice(0,7)} gespeichert`);
      onOpenChange(false); onSaved();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild><Button size="sm" variant="outline"><Plus className="h-3.5 w-3.5 mr-1" />Monat</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Monatswerte eintragen (in €)</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="col-span-2"><Label>Monat</Label><Input type="date" value={form.month} onChange={(e)=>setForm({...form,month:e.target.value})} /></div>
          <div><Label>Umsatz</Label><Input type="number" value={form.revenue_eur} onChange={(e)=>setForm({...form,revenue_eur:Number(e.target.value)})} /></div>
          <div><Label>Personalkosten</Label><Input type="number" value={form.wages_eur} onChange={(e)=>setForm({...form,wages_eur:Number(e.target.value)})} /></div>
          <div><Label>Sonstige OpEx</Label><Input type="number" value={form.opex_eur} onChange={(e)=>setForm({...form,opex_eur:Number(e.target.value)})} /></div>
          <div><Label>Cash-Bestand</Label><Input type="number" value={form.cash_eur} onChange={(e)=>setForm({...form,cash_eur:Number(e.target.value)})} /></div>
          <div><Label>Finanzschulden</Label><Input type="number" value={form.debt_eur} onChange={(e)=>setForm({...form,debt_eur:Number(e.target.value)})} /></div>
          <div><Label>Transfer-Netto</Label><Input type="number" value={form.transfer_net_eur} onChange={(e)=>setForm({...form,transfer_net_eur:Number(e.target.value)})} /></div>
        </div>
        <DialogFooter><Button onClick={save}>Speichern</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewFfpDialog({ open, onOpenChange, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void }) {
  const [form, setForm] = useState({ squad_cost_ratio_pct: 65, status: "compliant", note: "" });
  async function save() {
    try {
      await addFfpSnapshot({
        squad_cost_ratio_pct: Number(form.squad_cost_ratio_pct),
        status: form.status,
        note: form.note || undefined,
      });
      toast.success("FFP-Snapshot gespeichert");
      onOpenChange(false); onSaved();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild><Button size="sm" variant="outline"><Plus className="h-3.5 w-3.5 mr-1" />FFP</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>UEFA FFP-Snapshot</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><Label>Squad-Cost-Ratio %</Label><Input type="number" step={0.1} value={form.squad_cost_ratio_pct} onChange={(e)=>setForm({...form,squad_cost_ratio_pct:Number(e.target.value)})} /></div>
          <div><Label>Status</Label>
            <Select value={form.status} onValueChange={(v)=>setForm({...form,status:v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["compliant","warning","breach"].map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="col-span-2"><Label>Notiz</Label><Input value={form.note} onChange={(e)=>setForm({...form,note:e.target.value})} /></div>
        </div>
        <DialogFooter><Button onClick={save}>Speichern</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

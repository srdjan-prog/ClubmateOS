import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionCard } from "@/components/shared/Primitives";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { RefreshCw, ExternalLink, Plus, Sparkles, ShieldAlert } from "lucide-react";
import {
  ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceArea,
} from "recharts";
import {
  listInjuries, listAvailability, listLoads, getMedicalKpis, listMedicalNews, lastMedicalSync,
  triggerMedicalNewsSync, addInjury, seedMedicalDemo,
  type Injury, type Availability, type TrainingLoad, type MedicalKpis, type MedicalNews, type SyncLog,
} from "@/lib/medical-db";

export function MedicalLivePanel() {
  const [kpis, setKpis] = useState<MedicalKpis | null>(null);
  const [inj, setInj] = useState<Injury[]>([]);
  const [avail, setAvail] = useState<Availability[]>([]);
  const [loads, setLoads] = useState<TrainingLoad[]>([]);
  const [news, setNews] = useState<MedicalNews[]>([]);
  const [sync, setSync] = useState<SyncLog | null>(null);
  const [busy, setBusy] = useState(false);
  const [injOpen, setInjOpen] = useState(false);

  async function refresh() {
    const today = new Date().toISOString().slice(0, 10);
    const [k, i, a, l, n, s] = await Promise.all([
      getMedicalKpis(), listInjuries(40), listAvailability(today), listLoads(30),
      listMedicalNews(20), lastMedicalSync(),
    ]);
    setKpis(k); setInj(i); setAvail(a); setLoads(l); setNews(n); setSync(s);
  }
  useEffect(() => { void refresh(); }, []);

  async function onSync() {
    setBusy(true);
    try {
      const r = await triggerMedicalNewsSync();
      if (!r.ok) throw new Error(r.error ?? "Sync fehlgeschlagen");
      toast.success(`News-Sync OK — ${r.inserted ?? 0} neue Items (gefunden: ${r.found ?? 0})`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  async function onSeed() {
    setBusy(true);
    try {
      const r = await seedMedicalDemo();
      toast.success(`Demo geladen — ${r.injuries} Verletzungen, ${r.availability} Tagesstatus, ${r.loads} GPS-Sessions`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  // Chart: Ø Player Load + Ø HRV pro Tag (alle Spieler aggregiert)
  const byDay = new Map<string, { load: number[]; hrv: number[]; acwr: number[] }>();
  for (const l of loads) {
    const k = l.session_date;
    if (!byDay.has(k)) byDay.set(k, { load: [], hrv: [], acwr: [] });
    const e = byDay.get(k)!;
    if (l.player_load != null) e.load.push(Number(l.player_load));
    if (l.hrv_morning != null) e.hrv.push(l.hrv_morning);
    if (l.acwr != null) e.acwr.push(Number(l.acwr));
  }
  const chartData = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, v]) => ({
    day: day.slice(5),
    Load: v.load.length ? Math.round(v.load.reduce((a, b) => a + b, 0) / v.load.length) : 0,
    HRV:  v.hrv.length  ? Math.round(v.hrv.reduce((a, b) => a + b, 0) / v.hrv.length)   : 0,
    ACWR: v.acwr.length ? +(v.acwr.reduce((a, b) => a + b, 0) / v.acwr.length).toFixed(2) : 0,
  }));

  const coreOut = avail.filter((a) => a.is_core_player && a.status !== "fit");
  const openInjuries = inj.filter((x) => x.status === "open");

  // ACWR-Risiko: jüngster ACWR-Wert pro Spieler > 1.5 → Sport-Science-Standard
  // für signifikant erhöhtes Verletzungsrisiko (Gabbett 2016).
  const latestByPlayer = new Map<string, { acwr: number; date: string }>();
  for (const l of loads) {
    if (l.acwr == null) continue;
    const prev = latestByPlayer.get(l.player_name);
    if (!prev || l.session_date > prev.date) {
      latestByPlayer.set(l.player_name, { acwr: Number(l.acwr), date: l.session_date });
    }
  }
  const acwrRisks = [...latestByPlayer.entries()]
    .filter(([, v]) => v.acwr > 1.5)
    .map(([player, v]) => ({ player, acwr: v.acwr, date: v.date }))
    .sort((a, b) => b.acwr - a.acwr)
    .slice(0, 5);

  return (
    <SectionCard
      title="Live-Pipeline — Medical & Performance Science"
      actions={
        <div className="flex items-center gap-2">
          <NewInjuryDialog open={injOpen} onOpenChange={setInjOpen} onSaved={refresh} />
          <Button size="sm" variant="outline" onClick={onSync} disabled={busy}>
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${busy ? "animate-spin" : ""}`} />News-Sync
          </Button>
          <Button size="sm" onClick={onSeed} disabled={busy}>
            <Sparkles className="h-3.5 w-3.5 mr-1" />Demo laden
          </Button>
        </div>
      }
    >
      {/* C-Level KPI tiles aus v_medical_kpis (KEINE Einzeldiagnosen) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        <Tile label="Squad-Days lost (Saison)" value={kpis?.squad_days_lost?.toString() ?? "—"} hint="UEFA Elite Audit Ø 340" />
        <Tile label="Wiederverletzungs-Rate" value={kpis ? `${kpis.reinjury_rate_pct}%` : "—"} hint="Top-Europa ≤ 8%"
          tone={kpis && kpis.reinjury_rate_pct > 12 ? "bad" : kpis ? "good" : undefined} />
        <Tile label="Top-11-Verfügbarkeit (heute)" value={kpis ? `${kpis.core_availability_pct}%` : "—"} hint="Echtzeit-Status"
          tone={kpis ? (kpis.core_availability_pct >= 80 ? "good" : "bad") : undefined} />
        <Tile label="Schwere Verletzungen >28d" value={kpis?.severe_injuries?.toString() ?? "—"} hint="laufende Saison" />
        <Tile label="ACWR im Zielband 0.8–1.3" value={kpis ? `${kpis.acwr_compliance_pct}%` : "—"} hint="letzte 90 Tage" />
        <Tile label="Trainings- vs. Match-Verletzungen" value={kpis ? `${kpis.training_vs_match_ratio_pct}%` : "—"} hint=">50% = Load-Mgmt-Risiko" />
        <Tile label="Ø Player Load" value={kpis ? `${Math.round(kpis.avg_player_load)} AU` : "—"} hint="Catapult, 90d" />
        <Tile label="Ø HRV morgens" value={kpis ? `${Math.round(kpis.avg_hrv_morning)} ms` : "—"} hint="Erholungs-Indikator" />
      </div>

      {/* Alert-Leiste */}
      {(coreOut.length > 0 || openInjuries.length > 0 || acwrRisks.length > 0) && (
        <div className="mb-3 rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <div>
              <span className="font-medium">Operative Alerts (Head of Performance):</span>{" "}
              {coreOut.length > 0 && <>{coreOut.length} Kernspieler heute nicht verfügbar ({coreOut.map((c) => c.player_name).join(", ")}). </>}
              {openInjuries.length > 0 && <>{openInjuries.length} offene Verletzungs-Fälle.</>}
            </div>
            {acwrRisks.length > 0 && (
              <div className="text-rose-600">
                <span className="font-medium">⚠ ACWR-Risiko (&gt; 1.5):</span>{" "}
                {acwrRisks.map((r) => `${r.player} (${r.acwr.toFixed(2)})`).join(", ")}
                {" — erhöhtes Verletzungsrisiko, Load reduzieren."}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chart: Load + ACWR Band */}
      <div className="rounded-md border border-border bg-card p-3 mb-3">
        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
          Player Load &amp; ACWR (Ø Kader, 30 Tage)
        </div>
        <div className="h-64 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Noch keine GPS-Sessions. „Demo laden" klicken oder Catapult-/STATSports-Daten via ETL importieren.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ left: 0, right: 10, top: 5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="L" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="R" orientation="right" domain={[0, 2]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <ReferenceArea yAxisId="R" y1={0.8} y2={1.3} fill="hsl(142 70% 40%)" fillOpacity={0.08} />
                <Bar yAxisId="L" dataKey="Load" fill="hsl(var(--primary))" />
                <Line yAxisId="L" type="monotone" dataKey="HRV"  stroke="hsl(45 90% 50%)"  strokeWidth={2} dot={false} />
                <Line yAxisId="R" type="monotone" dataKey="ACWR" stroke="hsl(0 84% 60%)"  strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Verletzungen */}
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Verletzungs-Register (intern, DSGVO Art. 9)</div>
          <div className="space-y-1.5 max-h-80 overflow-auto pr-1">
            {inj.length === 0 && <div className="text-xs text-muted-foreground">Noch keine Einträge. „+ Verletzung" oder „Demo laden".</div>}
            {inj.map((i) => (
              <div key={i.id} className="rounded-md border border-border bg-card p-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{i.player_name} · {i.body_part ?? "—"}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    i.status === "open" ? "bg-rose-500/10 text-rose-600" : "bg-emerald-500/10 text-emerald-600"
                  }`}>{i.status}</span>
                </div>
                <div className="text-muted-foreground">
                  {i.severity} · {i.injury_type === "training" ? "Training" : "Match"} · {i.days_out}d Ausfall
                  {i.is_recurrence && " · Wiederverletzung"}
                  {" · seit "}{new Date(i.start_date).toLocaleDateString("de-DE")}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* News + Quellen */}
        <div className="space-y-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Medical-News (Google News RSS, kostenlos)</div>
            <div className="space-y-1.5 max-h-44 overflow-auto pr-1">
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
            <div className="text-[10px] text-muted-foreground mt-1">
              Letzter Sync: {sync ? `${new Date(sync.ran_at).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })} · +${sync.items_new ?? 0}` : "noch nie"}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-[11px]">
            <SourceCard name="Google News RSS" status="aktiv (kostenlos)"
              desc="Schlagzeilen zu Verletzung, Reha, OP, Muskel- &amp; Kreuzbandverletzungen. Täglich 06:30 UTC." />
            <SourceCard name="UEFA Elite Club Injury Study + PL Injury Audit" status="aktiv (kostenlos, Benchmark)"
              desc="Öffentliche PDF-Reports liefern Top-Europa-Vergleichswerte für squad_days_lost &amp; reinjury_rate." />
            <SourceCard name="Manuelle Pflege (Teamarzt)" status="aktiv"
              desc="Verletzungen, Verfügbarkeit, HRV via Formular oder CSV-Import. Bleibt 100 % im Club." />
            <SourceCard name="Catapult Sports / STATSports / Kinexon" status="geplant (kostenpflichtig 15–25 k €/J)"
              desc="GPS-Westen-API: Distanz, HSR, Sprints, Player Load. Datenfluss direkt in unsere DB, nicht in deren Cloud (Datenhoheit)." />
            <SourceCard name="Smartabase / Athletic Intelligence" status="geplant (kostenpflichtig 5–15 k €/J)"
              desc="Medical-Management-System: strukturierte Diagnose-Eingabe, Reha-Pläne, Verfügbarkeits-Workflow." />
            <SourceCard name="Polar / Whoop / Oura HRV API" status="geplant (kostenpflichtig pro Lizenz)"
              desc="Automatisierte HRV-Morgenwerte aus Wearables — ersetzt manuelle Messung am Trainingsmorgen." />
          </div>

          <div className="rounded-md border border-border bg-muted/30 p-2 text-[11px]">
            <div className="font-medium">Empfohlene Supabase-View: <code>v_medical_kpis</code></div>
            <div className="text-muted-foreground mt-1">
              Aggregiert <code>medical_injuries</code> + <code>player_availability</code> + <code>training_loads</code> →
              Squad-Days lost, Wiederverletzungs-Rate, Top-11-Verfügbarkeit, ACWR-Compliance, Ø Player Load, Ø HRV.
              C-Level sieht ausschließlich diese aggregierten Werte — kein Zugriff auf Einzeldiagnosen (DSGVO Art. 9).
            </div>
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
      <div className="text-[11px] text-muted-foreground mt-1" dangerouslySetInnerHTML={{ __html: desc }} />
    </div>
  );
}

function NewInjuryDialog({ open, onOpenChange, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    player_name: "", body_part: "Oberschenkel", severity: "minor", injury_type: "training",
    start_date: new Date().toISOString().slice(0, 10), days_out: 7, is_recurrence: false,
  });
  async function save() {
    if (!form.player_name.trim()) { toast.error("Spielername fehlt"); return; }
    try {
      await addInjury({
        player_name: form.player_name.trim(),
        body_part: form.body_part,
        severity: form.severity,
        injury_type: form.injury_type,
        start_date: form.start_date,
        days_out: Number(form.days_out) || 0,
        is_recurrence: !!form.is_recurrence,
        status: "open",
      });
      toast.success("Verletzung gespeichert");
      onOpenChange(false); onSaved();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild><Button size="sm" variant="outline"><Plus className="h-3.5 w-3.5 mr-1" />Verletzung</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Verletzung erfassen (intern)</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="col-span-2"><Label>Spieler</Label><Input value={form.player_name} onChange={(e) => setForm({ ...form, player_name: e.target.value })} placeholder="z. B. M. Müller" /></div>
          <div><Label>Körperteil</Label><Input value={form.body_part} onChange={(e) => setForm({ ...form, body_part: e.target.value })} /></div>
          <div><Label>Schwere</Label>
            <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["minor", "moderate", "severe"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Typ</Label>
            <Select value={form.injury_type} onValueChange={(v) => setForm({ ...form, injury_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["training", "match"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Start-Datum</Label><Input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} /></div>
          <div><Label>Voraussichtl. Ausfall (Tage)</Label><Input type="number" value={form.days_out} onChange={(e) => setForm({ ...form, days_out: Number(e.target.value) })} /></div>
          <div className="col-span-2 flex items-center gap-2 text-xs">
            <input id="rec" type="checkbox" checked={form.is_recurrence} onChange={(e) => setForm({ ...form, is_recurrence: e.target.checked })} />
            <Label htmlFor="rec" className="cursor-pointer">Wiederverletzung (zählt in reinjury_rate_pct)</Label>
          </div>
        </div>
        <DialogFooter><Button onClick={save}>Speichern</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

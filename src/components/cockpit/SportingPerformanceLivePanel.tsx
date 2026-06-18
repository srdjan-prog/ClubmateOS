import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionCard } from "@/components/shared/Primitives";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { RefreshCw, ExternalLink, Plus, Sparkles, Download } from "lucide-react";
import {
  ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import {
  listMatches, getSportingKpis, listMatchNews, lastSportingSync,
  triggerSportingNewsSync, triggerBundesligaResultsSync, triggerApisportsSync,
  addMatch, seedSportingDemo,
  type MatchResult, type MatchNews, type SportingKpis, type SportingSyncLog,
} from "@/lib/sporting-db";

export function SportingPerformanceLivePanel() {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [kpis, setKpis] = useState<SportingKpis | null>(null);
  const [news, setNews] = useState<MatchNews[]>([]);
  const [sync, setSync] = useState<SportingSyncLog[]>([]);
  const [busy, setBusy] = useState(false);
  const [matchOpen, setMatchOpen] = useState(false);

  async function refresh() {
    const [m, k, n, s] = await Promise.all([
      listMatches(20), getSportingKpis(), listMatchNews(20), lastSportingSync(),
    ]);
    setMatches(m); setKpis(k); setNews(n); setSync(s);
  }
  useEffect(() => { void refresh(); }, []);

  async function onNewsSync() {
    setBusy(true);
    try {
      const r = await triggerSportingNewsSync();
      if (!r.ok) throw new Error(r.error ?? "Sync fehlgeschlagen");
      toast.success(`News-Sync OK — ${r.inserted ?? 0} neue Items (gefunden: ${r.found ?? 0})`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  async function onResultsSync() {
    setBusy(true);
    try {
      const r = await triggerBundesligaResultsSync();
      if (!r.ok) throw new Error(r.error ?? "Sync fehlgeschlagen");
      toast.success(`Bundesliga-Ergebnisse OK — ${r.inserted ?? 0} neue (gefunden: ${r.found ?? 0})`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  async function onApisportsSync() {
    setBusy(true);
    try {
      const r = await triggerApisportsSync();
      if (!r.ok) throw new Error(r.error ?? "Sync fehlgeschlagen");
      if (r.skipped) {
        toast.info(r.reason ?? "API-Sports Key fehlt — bitte Secret APISPORTS_KEY setzen");
      } else {
        toast.success(`API-Sports OK — ${r.inserted ?? 0} Spiele, ${r.enriched ?? 0} mit Advanced Stats`);
      }
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  async function onSeed() {
    setBusy(true);
    try {
      const n = await seedSportingDemo();
      toast.success(`Demo geladen — ${n} Spiele mit xG/PPDA`);
      await refresh();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
    finally { setBusy(false); }
  }

  const chartData = [...matches].slice(0, 10).reverse().map((m) => ({
    match: `${m.match_date.slice(5)} ${m.opponent.slice(0, 8)}`,
    xG: m.xg_for ?? 0,
    "xG geg.": m.xg_against ?? 0,
    Tore: m.goals_for,
    Punkte: m.points,
  }));

  const newsSync = sync.find((s) => s.source === "google-news-rss");
  const resultsSync = sync.find((s) => s.source === "openligadb");

  return (
    <SectionCard
      title="Live-Pipeline — Sportliche Performance"
      actions={
        <div className="flex items-center gap-2 flex-wrap">
          <NewMatchDialog open={matchOpen} onOpenChange={setMatchOpen} onSaved={refresh} />
          <Button size="sm" variant="outline" onClick={onResultsSync} disabled={busy}>
            <Download className={`h-3.5 w-3.5 mr-1 ${busy ? "animate-pulse" : ""}`} />OpenLigaDB
          </Button>
          <Button size="sm" variant="outline" onClick={onApisportsSync} disabled={busy}>
            <Download className={`h-3.5 w-3.5 mr-1 ${busy ? "animate-pulse" : ""}`} />API-Sports
          </Button>
          <Button size="sm" variant="outline" onClick={onNewsSync} disabled={busy}>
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
        <Tile label="Form (Punkte letzte 5)" value={kpis?.form_last5_points != null ? `${kpis.form_last5_points}` : "—"} hint="Max 15" tone={kpis?.form_last5_points != null ? (kpis.form_last5_points >= 11 ? "good" : kpis.form_last5_points >= 7 ? "ok" : "bad") : undefined} />
        <Tile label="Punkte / Spiel (L10)" value={kpis?.points_per_game_l10 != null ? `${kpis.points_per_game_l10}` : "—"} hint="Top-EU 2,0" />
        <Tile label="xG-Differenz / 90" value={kpis?.xg_diff_per_90_l10 != null ? `${kpis.xg_diff_per_90_l10}` : "—"} hint={`xG ${kpis?.xg_for_avg_l10 ?? "—"} vs ${kpis?.xg_against_avg_l10 ?? "—"}`} tone={kpis?.xg_diff_per_90_l10 != null ? (kpis.xg_diff_per_90_l10 >= 0.9 ? "good" : kpis.xg_diff_per_90_l10 >= 0.3 ? "ok" : "bad") : undefined} />
        <Tile label="PPDA (Pressing)" value={kpis?.ppda_l10 != null ? `${kpis.ppda_l10}` : "—"} hint="< 10 = aggressiv" tone={kpis?.ppda_l10 != null ? (kpis.ppda_l10 < 10 ? "good" : kpis.ppda_l10 < 13 ? "ok" : "bad") : undefined} />
        <Tile label="Ballbesitz Ø" value={kpis?.possession_pct_l10 != null ? `${kpis.possession_pct_l10}%` : "—"} />
        <Tile label="Torquote" value={kpis?.shot_conversion_pct_l10 != null ? `${kpis.shot_conversion_pct_l10}%` : "—"} hint={`Tore ${kpis?.goals_for_l10 ?? "—"} / kassiert ${kpis?.goals_against_l10 ?? "—"}`} />
        <Tile label="Spiele in DB" value={kpis?.matches_total != null ? `${kpis.matches_total}` : "—"} hint={`L10 ausgewertet: ${kpis?.matches_last10 ?? 0}`} />
        <Tile
          label="Letzter Sync"
          value={
            newsSync || resultsSync
              ? new Date((newsSync ?? resultsSync!).ran_at).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })
              : "—"
          }
          hint={`News ${newsSync?.status ?? "—"} · OLDB ${resultsSync?.status ?? "—"}`}
        />
      </div>

      {/* Chart */}
      <div className="rounded-md border border-border bg-card p-3 mb-3">
        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Letzte 10 Spiele — xG vs Tore</div>
        <div className="h-64 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
              Noch keine Spiele. „OpenLigaDB"-Sync (Bundesliga) oder „Demo laden" klicken.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ left: 0, right: 10, top: 5, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="match" tick={{ fontSize: 10 }} interval={0} angle={-25} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="xG" fill="hsl(var(--primary))" />
                <Bar dataKey="xG geg." fill="hsl(var(--muted-foreground))" />
                <Line type="monotone" dataKey="Tore" stroke="hsl(142 70% 40%)" strokeWidth={2} dot />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Match list */}
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Letzte Spiele</div>
          <div className="space-y-1.5 max-h-80 overflow-auto pr-1">
            {matches.length === 0 && <div className="text-xs text-muted-foreground">Noch keine Spiele in der DB.</div>}
            {matches.map((m) => {
              const win = m.points === 3;
              const draw = m.points === 1;
              return (
                <div key={m.id} className="rounded-md border border-border bg-card p-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium">
                      {m.home_away === "home" ? "vs" : "@"} {m.opponent}
                    </div>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                      win ? "bg-emerald-500/10 text-emerald-600"
                      : draw ? "bg-amber-500/10 text-amber-600"
                      : "bg-rose-500/10 text-rose-600"
                    }`}>
                      {m.goals_for}:{m.goals_against}
                    </span>
                  </div>
                  <div className="text-muted-foreground flex gap-2 flex-wrap mt-0.5">
                    <span>{m.match_date}</span>
                    <span>· {m.competition}</span>
                    {m.xg_for != null && <span>· xG {m.xg_for}–{m.xg_against}</span>}
                    {m.ppda != null && <span>· PPDA {m.ppda}</span>}
                    {m.possession_pct != null && <span>· Bes. {m.possession_pct}%</span>}
                    {m.source && <span>· {m.source}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* News + sources */}
        <div className="space-y-3">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Performance-News</div>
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
          </div>

          <div className="grid grid-cols-1 gap-2 text-[11px]">
            <SourceCard name="OpenLigaDB" status="aktiv (kostenlos, kein Key)" desc="Bundesliga-Ergebnisse (Datum, Gegner, Tore) — automatischer Pull per Klick. Liefert keine xG/PPDA." />
            <SourceCard name="Google News RSS" status="aktiv (kostenlos)" desc="Spielberichte, Taktik, CL-Schlagzeilen — täglich synct." />
            <SourceCard name="Manuelle xG/PPDA-Pflege" status="aktiv" desc='Erweiterte Match-Stats über „+ Spiel"-Maske (xG für/gegen, Ballbesitz, PPDA, Schüsse). Aggregiert sich in v_sporting_kpis.' />
            <SourceCard name="API-Sports" status="aktiv (Adapter live)" desc='Fixtures + Stats (Possession, Shots, optional xG im Pro-Tier) für Bundesliga + CL. Aktiv, sobald APISPORTS_KEY als Cloud-Secret gesetzt ist (~50 €/Mo). Button „API-Sports" oben triggert den Sync.' />
            <SourceCard name="Opta / StatsBomb" status="geplant (5-stellig/J)" desc="Event-Level x/y für eigene PPDA-Berechnung & Pressing-Heatmaps — erst bei produktivem ROI." />
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

function Tile({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "good" | "ok" | "bad" }) {
  const t = tone === "good" ? "border-emerald-500/30" : tone === "bad" ? "border-rose-500/30" : tone === "ok" ? "border-amber-500/30" : "border-border";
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

function NewMatchDialog({ open, onOpenChange, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    match_date: new Date().toISOString().slice(0, 10),
    competition: "Bundesliga",
    opponent: "",
    home_away: "home" as "home" | "away",
    goals_for: 0,
    goals_against: 0,
    xg_for: 0,
    xg_against: 0,
    possession_pct: 60,
    ppda: 9,
    shots: 0,
    shots_on_target: 0,
    notes: "",
  });
  async function save() {
    if (!form.opponent.trim()) { toast.error("Gegner ist Pflichtfeld"); return; }
    try {
      await addMatch({
        match_date: form.match_date,
        competition: form.competition,
        opponent: form.opponent.trim(),
        home_away: form.home_away,
        goals_for: Number(form.goals_for) || 0,
        goals_against: Number(form.goals_against) || 0,
        xg_for: Number(form.xg_for) || null,
        xg_against: Number(form.xg_against) || null,
        possession_pct: Number(form.possession_pct) || null,
        ppda: Number(form.ppda) || null,
        shots: Number(form.shots) || null,
        shots_on_target: Number(form.shots_on_target) || null,
        source: "manual",
        notes: form.notes || undefined,
      });
      toast.success(`Spiel ${form.match_date} vs ${form.opponent} gespeichert`);
      onOpenChange(false); onSaved();
    } catch (err) { toast.error(err instanceof Error ? err.message : String(err)); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild><Button size="sm" variant="outline"><Plus className="h-3.5 w-3.5 mr-1" />Spiel</Button></DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>Spiel-Stats eintragen</DialogTitle></DialogHeader>
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div><Label>Datum</Label><Input type="date" value={form.match_date} onChange={(e)=>setForm({...form,match_date:e.target.value})} /></div>
          <div>
            <Label>Wettbewerb</Label>
            <Select value={form.competition} onValueChange={(v)=>setForm({...form,competition:v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["Bundesliga","Champions League","DFB-Pokal","Supercup","Freundschaftsspiel"].map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Heim/Auswärts</Label>
            <Select value={form.home_away} onValueChange={(v)=>setForm({...form,home_away:v as "home"|"away"})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="home">Heim</SelectItem><SelectItem value="away">Auswärts</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="col-span-3"><Label>Gegner</Label><Input value={form.opponent} onChange={(e)=>setForm({...form,opponent:e.target.value})} placeholder="z. B. RB Leipzig" /></div>
          <div><Label>Tore (für)</Label><Input type="number" min={0} value={form.goals_for} onChange={(e)=>setForm({...form,goals_for:Number(e.target.value)})} /></div>
          <div><Label>Tore (gegen)</Label><Input type="number" min={0} value={form.goals_against} onChange={(e)=>setForm({...form,goals_against:Number(e.target.value)})} /></div>
          <div><Label>Ballbesitz %</Label><Input type="number" step={0.1} value={form.possession_pct} onChange={(e)=>setForm({...form,possession_pct:Number(e.target.value)})} /></div>
          <div><Label>xG (für)</Label><Input type="number" step={0.01} value={form.xg_for} onChange={(e)=>setForm({...form,xg_for:Number(e.target.value)})} /></div>
          <div><Label>xG (gegen)</Label><Input type="number" step={0.01} value={form.xg_against} onChange={(e)=>setForm({...form,xg_against:Number(e.target.value)})} /></div>
          <div><Label>PPDA</Label><Input type="number" step={0.1} value={form.ppda} onChange={(e)=>setForm({...form,ppda:Number(e.target.value)})} /></div>
          <div><Label>Schüsse</Label><Input type="number" value={form.shots} onChange={(e)=>setForm({...form,shots:Number(e.target.value)})} /></div>
          <div><Label>auf Tor</Label><Input type="number" value={form.shots_on_target} onChange={(e)=>setForm({...form,shots_on_target:Number(e.target.value)})} /></div>
          <div className="col-span-3"><Label>Notiz</Label><Input value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})} placeholder="Aufstellung, Verletzungen, taktische Beobachtungen…" /></div>
        </div>
        <DialogFooter><Button onClick={save}>Speichern</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

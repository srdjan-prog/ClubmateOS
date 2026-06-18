import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionCard } from "@/components/shared/Primitives";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { RefreshCw, ExternalLink, Plus, Database, Newspaper } from "lucide-react";
import {
  listAcademyNews, listAcademyPlayers, listCareerEvents,
  createAcademyPlayer, addCareerEvent, lastSync, newsCount, triggerSync,
  type AcademyNews, type AcademyPlayer, type AcademyCareerEvent, type SyncLog,
} from "@/lib/academy-db";

const EVENT_TYPES = ["joined", "team_change", "evaluation", "contract", "promoted", "sold", "released", "loan"];

export function AcademyLivePanel() {
  const [news, setNews] = useState<AcademyNews[]>([]);
  const [players, setPlayers] = useState<AcademyPlayer[]>([]);
  const [events, setEvents] = useState<AcademyCareerEvent[]>([]);
  const [sync, setSync] = useState<SyncLog | null>(null);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);

  async function refresh() {
    const [n, p, e, s, c] = await Promise.all([
      listAcademyNews(20), listAcademyPlayers(), listCareerEvents(), lastSync(), newsCount(),
    ]);
    setNews(n); setPlayers(p); setEvents(e); setSync(s); setCount(c);
  }
  useEffect(() => { void refresh(); }, []);

  async function onSync() {
    setBusy(true);
    try {
      const r = await triggerSync();
      if (!r.ok) throw new Error(r.error ?? "Sync fehlgeschlagen");
      toast.success(`Sync OK — ${r.inserted ?? 0} neue Items (gesamt gefunden: ${r.found ?? 0})`);
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SectionCard
        title="Live-Pipeline — Akademie"
        actions={
          <div className="flex items-center gap-2">
            <NewPlayerDialog open={playerOpen} onOpenChange={setPlayerOpen} onCreated={refresh} />
            <NewEventDialog open={eventOpen} onOpenChange={setEventOpen} players={players} onCreated={refresh} />
            <Button size="sm" variant="outline" onClick={onSync} disabled={busy}>
              <RefreshCw className={`h-3.5 w-3.5 mr-1 ${busy ? "animate-spin" : ""}`} />
              News-Sync jetzt
            </Button>
          </div>
        }
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
          <Stat icon={<Newspaper className="h-3.5 w-3.5" />} label="News (gesamt)" value={String(count)} />
          <Stat icon={<Database className="h-3.5 w-3.5" />} label="Spieler im Pool" value={String(players.length)} />
          <Stat label="Karriere-Events" value={String(events.length)} />
          <Stat
            label="Letzter Sync"
            value={sync ? new Date(sync.ran_at).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) : "—"}
            hint={sync ? `${sync.status} · +${sync.items_new ?? 0}` : "noch nie"}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Aktuelle Akademie-News (Google News RSS, kostenlos)</div>
            <div className="space-y-1.5 max-h-80 overflow-auto pr-1">
              {news.length === 0 && <div className="text-xs text-muted-foreground">Noch keine News. „News-Sync jetzt“ klicken.</div>}
              {news.map((n) => (
                <a key={n.id} href={n.url} target="_blank" rel="noopener noreferrer"
                   className="block rounded-md border border-border bg-card hover:bg-accent/50 p-2 transition-colors">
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

          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Spieler-Pool & letzte Karriere-Events</div>
            <div className="space-y-1.5 max-h-80 overflow-auto pr-1">
              {players.length === 0 && <div className="text-xs text-muted-foreground">Noch keine Spieler. „+ Spieler“ anlegen.</div>}
              {players.map((p) => {
                const last = events.find((e) => e.player_id === p.id);
                return (
                  <div key={p.id} className="rounded-md border border-border bg-card p-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium">{p.full_name}</div>
                      <div className="text-[11px] text-muted-foreground">{p.current_team ?? "—"} · {p.position ?? "—"}</div>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Status: {p.status} · Sell-on: {p.sell_on_pct ?? 0}% · Kosten: {(p.total_training_cost_eur ?? 0).toLocaleString("de-DE")} €
                    </div>
                    {last && (
                      <div className="text-[11px] text-muted-foreground mt-1">
                        Letztes Event: <b>{last.event_type}</b> ({last.event_date}){last.evaluation_score ? ` · Bewertung ${last.evaluation_score}/10` : ""}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
          <SourceCard name="Google News RSS" status="aktiv (kostenlos)" desc="FCB Campus · Nachwuchs · U19 · U17 · Akademie. Täglich 07:00 UTC via pg_cron + manuell auslösbar." />
          <SourceCard name="DFL-Datendienst" status="geplant (Bundesliga-Lizenz)" desc="Spielminuten + is_homegrown-Flag — wird in player_match_stats geschrieben sobald Lizenz-Endpoint angebunden ist." />
          <SourceCard name="UEFA Lizenzierung" status="geplant (Pflichtmeldung)" desc="Homegrown 8/25-Check mit 90-Tage-Frühwarnung — kostenlos, sobald Account verknüpft ist." />
        </div>
      </SectionCard>
    </>
  );
}

function Stat({ icon, label, value, hint }: { icon?: React.ReactNode; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-md border border-border bg-card px-3 py-2">
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">{icon}{label}</div>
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

function NewPlayerDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (v: boolean) => void; onCreated: () => void }) {
  const [form, setForm] = useState({ full_name: "", current_team: "U19", position: "", birth_date: "", tm_id: "", sell_on_pct: 0, total_training_cost_eur: 0 });
  async function save() {
    try {
      await createAcademyPlayer({
        full_name: form.full_name,
        current_team: form.current_team || null,
        position: form.position || null,
        birth_date: form.birth_date || null,
        tm_id: form.tm_id || null,
        sell_on_pct: Number(form.sell_on_pct) || 0,
        total_training_cost_eur: Number(form.total_training_cost_eur) || 0,
      });
      toast.success("Spieler angelegt");
      onOpenChange(false);
      onCreated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err));
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline"><Plus className="h-3.5 w-3.5 mr-1" />Spieler</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Neuer Akademie-Spieler</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="col-span-2"><Label>Name</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
          <div><Label>Team</Label>
            <Select value={form.current_team} onValueChange={(v) => setForm({ ...form, current_team: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["U15","U16","U17","U19","U23","Profis"].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Position</Label><Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="ZM, ST, IV …" /></div>
          <div><Label>Geburtsdatum</Label><Input type="date" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} /></div>
          <div><Label>Transfermarkt-ID</Label><Input value={form.tm_id} onChange={(e) => setForm({ ...form, tm_id: e.target.value })} /></div>
          <div><Label>Sell-on %</Label><Input type="number" value={form.sell_on_pct} onChange={(e) => setForm({ ...form, sell_on_pct: Number(e.target.value) })} /></div>
          <div><Label>Ausbildungskosten €</Label><Input type="number" value={form.total_training_cost_eur} onChange={(e) => setForm({ ...form, total_training_cost_eur: Number(e.target.value) })} /></div>
        </div>
        <DialogFooter><Button onClick={save} disabled={!form.full_name}>Speichern</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewEventDialog({ open, onOpenChange, players, onCreated }: { open: boolean; onOpenChange: (v: boolean) => void; players: AcademyPlayer[]; onCreated: () => void }) {
  const [form, setForm] = useState({ player_id: "", event_type: "evaluation", event_date: new Date().toISOString().slice(0,10), evaluation_score: 7, recorded_by: "", note: "" });
  async function save() {
    try {
      await addCareerEvent({
        player_id: form.player_id,
        event_type: form.event_type,
        event_date: form.event_date,
        evaluation_score: form.event_type === "evaluation" ? Number(form.evaluation_score) : null,
        recorded_by: form.recorded_by || null,
        note: form.note || null,
      });
      toast.success("Event protokolliert");
      onOpenChange(false);
      onCreated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : String(err));
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" disabled={players.length === 0}><Plus className="h-3.5 w-3.5 mr-1" />Event</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Karriere-Event protokollieren</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="col-span-2"><Label>Spieler</Label>
            <Select value={form.player_id} onValueChange={(v) => setForm({ ...form, player_id: v })}>
              <SelectTrigger><SelectValue placeholder="Spieler wählen" /></SelectTrigger>
              <SelectContent>{players.map(p => <SelectItem key={p.id} value={p.id}>{p.full_name} ({p.current_team})</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Event-Typ</Label>
            <Select value={form.event_type} onValueChange={(v) => setForm({ ...form, event_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{EVENT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Datum</Label><Input type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></div>
          {form.event_type === "evaluation" && (
            <div><Label>Bewertung (1–10)</Label><Input type="number" min={1} max={10} step={0.1} value={form.evaluation_score} onChange={(e) => setForm({ ...form, evaluation_score: Number(e.target.value) })} /></div>
          )}
          <div><Label>Erfasst von</Label><Input value={form.recorded_by} onChange={(e) => setForm({ ...form, recorded_by: e.target.value })} /></div>
          <div className="col-span-2"><Label>Notiz</Label><Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
        </div>
        <DialogFooter><Button onClick={save} disabled={!form.player_id}>Speichern</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

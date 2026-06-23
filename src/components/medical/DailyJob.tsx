import { useEffect, useMemo, useRef, useState } from "react";
import { SectionCard, Avatar } from "@/components/shared/Primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useStore } from "@/lib/store";
import type { Player } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Mic, MicOff, Send, Filter, Calendar as CalendarIcon, Pencil, Check, X } from "lucide-react";

type Role =
  | "Physiotherapeut"
  | "Reha-Therapeut"
  | "Reha-Trainer"
  | "Leiter Athletik"
  | "Arzt";

type StaffMember = { id: string; name: string; role: Role };

const STAFF: StaffMember[] = [
  { id: "phy-1", name: "Dr. M. Weber", role: "Physiotherapeut" },
  { id: "phy-2", name: "L. Schneider", role: "Physiotherapeut" },
  { id: "phy-3", name: "A. Hoffmann", role: "Physiotherapeut" },
  { id: "phy-4", name: "S. Becker", role: "Physiotherapeut" },
  { id: "phy-5", name: "T. Krüger", role: "Physiotherapeut" },
  { id: "phy-6", name: "J. Wagner", role: "Physiotherapeut" },
  { id: "rth-1", name: "P. Neumann", role: "Reha-Therapeut" },
  { id: "rth-2", name: "K. Lehmann", role: "Reha-Therapeut" },
  { id: "rth-3", name: "F. Vogel", role: "Reha-Therapeut" },
  { id: "rth-4", name: "M. Köhler", role: "Reha-Therapeut" },
  { id: "rtr-1", name: "B. Hartmann", role: "Reha-Trainer" },
  { id: "rtr-2", name: "C. Schäfer", role: "Reha-Trainer" },
  { id: "rtr-3", name: "D. Walter", role: "Reha-Trainer" },
  { id: "rtr-4", name: "R. Zimmer", role: "Reha-Trainer" },
  { id: "ath-1", name: "Dr. H. Brandt", role: "Leiter Athletik" },
  { id: "doc-1", name: "Dr. R. Müller", role: "Arzt" },
  { id: "doc-2", name: "Dr. S. Klein", role: "Arzt" },
];

const LOAD_TAGS = [
  { key: "full", label: "Volltraining", tone: "emerald" },
  { key: "partial", label: "Teiltraining", tone: "amber" },
  { key: "individual", label: "Individuell", tone: "sky" },
  { key: "rest", label: "Pause", tone: "rose" },
  { key: "monitor", label: "Beobachten", tone: "violet" },
] as const;
type LoadKey = (typeof LOAD_TAGS)[number]["key"];

type Entry = {
  id: string;
  authorId: string;
  playerId?: string;
  bodyArea?: string;
  load?: LoadKey;
  note: string;
  createdAt: string;
  readBy: string[];
};

const STORAGE_KEY = "fcb-medical-daily-job";

function loadEntries(players: Player[]): Entry[] {
  if (typeof window === "undefined") return seedEntries(players);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedEntries(players);
    return JSON.parse(raw) as Entry[];
  } catch {
    return seedEntries(players);
  }
}

function seedEntries(players: Player[]): Entry[] {
  const today = new Date();
  const earlier = new Date(today.getTime() - 1000 * 60 * 60 * 3).toISOString();
  const yesterday = new Date(today.getTime() - 1000 * 60 * 60 * 20).toISOString();
  const kane = players.find(p => p.lastName.toLowerCase().includes("kane")) ?? players[0];
  const second = players[1] ?? players[0];
  return [
    {
      id: "e-seed-1",
      authorId: "phy-1",
      playerId: kane?.id,
      bodyArea: "Hamstring rechts",
      load: "partial",
      note: "Behandlung am rechten Hamstring – Verhärtung tastbar, leichte Schmerzangabe bei exzentrischer Belastung. Manuelle Therapie + Faszientechnik 25 min. Empfehlung: morgen nur Teiltraining, kein Sprint > 80%.",
      createdAt: earlier,
      readBy: ["phy-1"],
    },
    {
      id: "e-seed-2",
      authorId: "rtr-1",
      playerId: second?.id,
      bodyArea: "Knie links",
      load: "individual",
      note: "Reha-Session 45 min: einbeinige Stabilität, Sprungkraft progressiv. Sehr gute Belastungstoleranz. Übergang zur Mannschaft nächste Woche prüfen.",
      createdAt: yesterday,
      readBy: ["rtr-1", "ath-1"],
    },
  ];
}

function saveEntries(entries: Entry[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

const CURRENT_USER_KEY = "fcb-medical-daily-job-user";

export function DailyJob() {
  const { players } = useStore();
  const [entries, setEntries] = useState<Entry[]>(() => loadEntries(players));
  const [authorId, setAuthorId] = useState<string>(() => {
    if (typeof window === "undefined") return STAFF[0].id;
    return window.localStorage.getItem(CURRENT_USER_KEY) ?? STAFF[0].id;
  });
  const [playerId, setPlayerId] = useState<string>("");
  const [bodyArea, setBodyArea] = useState("");
  const [load, setLoad] = useState<LoadKey | "">("");
  const [note, setNote] = useState("");
  const [filterRole, setFilterRole] = useState<Role | "all">("all");
  const [filterDate, setFilterDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<unknown>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{ playerId: string; bodyArea: string; load: LoadKey | ""; note: string }>({ playerId: "", bodyArea: "", load: "", note: "" });

  function startEdit(e: Entry) {
    setEditingId(e.id);
    setEditDraft({
      playerId: e.playerId ?? "",
      bodyArea: e.bodyArea ?? "",
      load: (e.load ?? "") as LoadKey | "",
      note: e.note,
    });
  }
  function cancelEdit() { setEditingId(null); }
  function saveEdit() {
    if (!editingId) return;
    setEntries(prev => prev.map(en => en.id !== editingId ? en : {
      ...en,
      playerId: editDraft.playerId || undefined,
      bodyArea: editDraft.bodyArea.trim() || undefined,
      load: (editDraft.load || undefined) as LoadKey | undefined,
      note: editDraft.note.trim() || en.note,
    }));
    setEditingId(null);
  }

  useEffect(() => { saveEntries(entries); }, [entries]);
  useEffect(() => {
    if (typeof window !== "undefined") window.localStorage.setItem(CURRENT_USER_KEY, authorId);
  }, [authorId]);

  const me = STAFF.find(s => s.id === authorId) ?? STAFF[0];

  const filtered = useMemo(() => {
    return entries
      .filter(e => {
        if (filterRole !== "all") {
          const a = STAFF.find(s => s.id === e.authorId);
          if (a?.role !== filterRole) return false;
        }
        if (filterDate) {
          if (e.createdAt.slice(0, 10) !== filterDate) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [entries, filterRole, filterDate]);

  const unreadByMe = entries.filter(e => !e.readBy.includes(authorId)).length;

  function submit() {
    if (!note.trim()) return;
    const entry: Entry = {
      id: `e-${Date.now()}`,
      authorId,
      playerId: playerId || undefined,
      bodyArea: bodyArea.trim() || undefined,
      load: (load || undefined) as LoadKey | undefined,
      note: note.trim(),
      createdAt: new Date().toISOString(),
      readBy: [authorId],
    };
    setEntries(prev => [entry, ...prev]);
    setNote(""); setBodyArea(""); setLoad(""); setPlayerId("");
  }

  function markRead(id: string) {
    setEntries(prev => prev.map(e => e.readBy.includes(authorId) || e.id !== id ? e : { ...e, readBy: [...e.readBy, authorId] }));
  }

  function toggleDictation() {
    if (typeof window === "undefined") return;
    const w = window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) { alert("Spracheingabe wird in diesem Browser nicht unterstützt."); return; }
    if (listening) {
      const r = recognitionRef.current as { stop?: () => void } | null;
      r?.stop?.(); setListening(false); return;
    }
    const rec = new Ctor() as {
      lang: string; interimResults: boolean; continuous: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onend: () => void; start: () => void; stop: () => void;
    };
    rec.lang = "de-DE"; rec.interimResults = true; rec.continuous = true;
    rec.onresult = (ev) => {
      let txt = "";
      for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
      setNote(txt);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec; rec.start(); setListening(true);
  }

  return (
    <div className="space-y-4">
      <SectionCard
        title="Daily Job — Medical & Athletics"
        description="Schneller Tagesbericht. Jeder aus Medical und Athletik trägt nach der Arbeit ein, was am Tag mit einem Spieler gemacht wurde. Wird abends/morgens von allen gelesen."
        actions={
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Eingeloggt als</span>
            <select
              value={authorId}
              onChange={e => setAuthorId(e.target.value)}
              className="bg-surface border border-border rounded-md h-8 px-2 text-foreground"
            >
              {STAFF.map(s => (
                <option key={s.id} value={s.id}>{s.name} — {s.role}</option>
              ))}
            </select>
            {unreadByMe > 0 && <Badge variant="secondary">{unreadByMe} ungelesen</Badge>}
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-3">
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Eintrag — was hast du heute gemacht?</Label>
            <Textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder='z.B. "Kane am rechten Hamstring behandelt – Verhärtung, morgen nur Teiltraining empfohlen."'
              className="min-h-[110px]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={playerId}
                onChange={e => setPlayerId(e.target.value)}
                className="bg-surface border border-border rounded-md h-9 px-2 text-sm"
              >
                <option value="">Spieler wählen…</option>
                {players.map(p => (
                  <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                ))}
              </select>
              <Input
                value={bodyArea}
                onChange={e => setBodyArea(e.target.value)}
                placeholder="Körperregion (z.B. Hamstring R)"
              />
              <select
                value={load}
                onChange={e => setLoad(e.target.value as LoadKey | "")}
                className="bg-surface border border-border rounded-md h-9 px-2 text-sm"
              >
                <option value="">Empfehlung morgen…</option>
                {LOAD_TAGS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button onClick={submit} disabled={!note.trim()} className="gap-1.5"><Send className="h-4 w-4" /> Speichern</Button>
              <Button variant="outline" onClick={toggleDictation} className="gap-1.5">
                {listening ? <><MicOff className="h-4 w-4" /> Stop</> : <><Mic className="h-4 w-4" /> Diktieren</>}
              </Button>
              <span className="text-xs text-muted-foreground ml-auto">Sichtbar für alle Medical &amp; Athletik</span>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-surface p-3 space-y-2 text-xs">
            <div className="font-medium text-foreground flex items-center gap-2"><Avatar name={me.name} size={22} />{me.name}</div>
            <div className="text-muted-foreground">{me.role}</div>
            <div className="border-t border-border pt-2 space-y-1">
              <div className="text-muted-foreground uppercase tracking-wider text-[10px]">Team heute</div>
              <div>{STAFF.filter(s => s.role === "Physiotherapeut").length} Physios · {STAFF.filter(s => s.role === "Reha-Therapeut").length} Reha-Therapeuten</div>
              <div>{STAFF.filter(s => s.role === "Reha-Trainer").length} Reha-Trainer · {STAFF.filter(s => s.role === "Leiter Athletik").length} Leiter Athletik</div>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Tagesberichte"
        description="Chronologisch — neueste zuerst. Klick auf „Gelesen“, damit andere sehen, wer informiert ist."
        actions={
          <div className="flex items-center gap-2 text-xs">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={filterRole}
              onChange={e => setFilterRole(e.target.value as Role | "all")}
              className="bg-surface border border-border rounded-md h-8 px-2"
            >
              <option value="all">Alle Rollen</option>
              {["Physiotherapeut","Reha-Therapeut","Reha-Trainer","Leiter Athletik","Arzt"].map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground ml-1" />
            <input
              type="date"
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
              className="bg-surface border border-border rounded-md h-8 px-2"
            />
            <Button variant="ghost" size="sm" onClick={() => setFilterDate("")}>Alle Tage</Button>
          </div>
        }
      >
        {filtered.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">Keine Einträge für diesen Filter.</div>
        ) : (
          <ul className="-mx-5 divide-y divide-border">
            {filtered.map(e => {
              const author = STAFF.find(s => s.id === e.authorId);
              const player = players.find(p => p.id === e.playerId);
              const tag = LOAD_TAGS.find(t => t.key === e.load);
              const isRead = e.readBy.includes(authorId);
              return (
                <li key={e.id} className={cn("px-5 py-3 flex gap-3", !isRead && "bg-accent/30")}>
                  <Avatar name={author?.name ?? "?"} size={32} />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">{author?.name}</span>
                      <Badge variant="outline" className="text-[10px]">{author?.role}</Badge>
                      <span>·</span>
                      <span>{new Date(e.createdAt).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}</span>
                      {editingId !== e.id && player && <><span>·</span><span className="text-foreground">{player.firstName} {player.lastName}</span></>}
                      {editingId !== e.id && e.bodyArea && <><span>·</span><span>{e.bodyArea}</span></>}
                      {editingId !== e.id && tag && (
                        <span className={cn(
                          "px-1.5 py-0.5 rounded text-[10px] font-medium",
                          tag.tone === "emerald" && "bg-emerald-500/15 text-emerald-400",
                          tag.tone === "amber" && "bg-amber-500/15 text-amber-400",
                          tag.tone === "sky" && "bg-sky-500/15 text-sky-400",
                          tag.tone === "rose" && "bg-rose-500/15 text-rose-400",
                          tag.tone === "violet" && "bg-violet-500/15 text-violet-400",
                        )}>{tag.label}</span>
                      )}
                    </div>
                    {editingId === e.id ? (
                      <div className="mt-2 space-y-2">
                        <Textarea
                          value={editDraft.note}
                          onChange={ev => setEditDraft(d => ({ ...d, note: ev.target.value }))}
                          className="min-h-[90px]"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={editDraft.playerId}
                            onChange={ev => setEditDraft(d => ({ ...d, playerId: ev.target.value }))}
                            className="bg-surface border border-border rounded-md h-9 px-2 text-sm"
                          >
                            <option value="">Spieler wählen…</option>
                            {players.map(p => (
                              <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                            ))}
                          </select>
                          <Input
                            value={editDraft.bodyArea}
                            onChange={ev => setEditDraft(d => ({ ...d, bodyArea: ev.target.value }))}
                            placeholder="Körperregion"
                          />
                          <select
                            value={editDraft.load}
                            onChange={ev => setEditDraft(d => ({ ...d, load: ev.target.value as LoadKey | "" }))}
                            className="bg-surface border border-border rounded-md h-9 px-2 text-sm"
                          >
                            <option value="">Empfehlung morgen…</option>
                            {LOAD_TAGS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                          </select>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" onClick={saveEdit} className="gap-1.5"><Check className="h-3.5 w-3.5" /> Speichern</Button>
                          <Button size="sm" variant="ghost" onClick={cancelEdit} className="gap-1.5"><X className="h-3.5 w-3.5" /> Abbrechen</Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-foreground/90 mt-1 whitespace-pre-wrap">{e.note}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                      <span>Gelesen von {e.readBy.length}/{STAFF.length}</span>
                      {!isRead && (
                        <button onClick={() => markRead(e.id)} className="text-primary hover:underline">Als gelesen markieren</button>
                      )}
                      {editingId !== e.id && (
                        <button onClick={() => startEdit(e)} className="text-primary hover:underline inline-flex items-center gap-1"><Pencil className="h-3 w-3" /> Bearbeiten</button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <DayProjection entries={entries} dayOffset={0} />
      <DayProjection entries={entries} dayOffset={1} />
    </div>
  );
}

type Bucket = "red" | "orange" | "yellow" | "green" | "untreated";
const LOAD_TO_BUCKET: Record<LoadKey, Exclude<Bucket, "untreated">> = {
  rest: "red",
  individual: "orange",
  partial: "yellow",
  monitor: "yellow",
  full: "green",
};
const BUCKET_META: Record<Bucket, { label: string; dot: string; text: string; glow: string }> = {
  red:    { label: "Out / Pause",      dot: "bg-rose-500",    text: "text-rose-400",    glow: "0 0 12px rgba(244,63,94,0.55)" },
  orange: { label: "Individuell / Rehab", dot: "bg-orange-500", text: "text-orange-400", glow: "0 0 12px rgba(249,115,22,0.55)" },
  yellow: { label: "Teil-Training",    dot: "bg-amber-400",   text: "text-amber-400",   glow: "0 0 12px rgba(251,191,36,0.55)" },
  green:  { label: "Voll-Training",    dot: "bg-emerald-500", text: "text-emerald-400", glow: "0 0 12px rgba(16,185,129,0.55)" },
  untreated: { label: "Nicht behandelt — aktiv", dot: "bg-purple-500", text: "text-purple-400", glow: "0 0 12px rgba(168,85,247,0.55)" },
};

function DayProjection({ entries, dayOffset }: { entries: Entry[]; dayOffset: number }) {
  const { players } = useStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const [showDetails, setShowDetails] = useState(false);

  // Source = entries from the day BEFORE the target day (their "Empfehlung morgen" applies to target).
  const sourceDate = new Date();
  sourceDate.setDate(sourceDate.getDate() + dayOffset - 1);
  const sourceKey = sourceDate.toISOString().slice(0, 10);

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + dayOffset);
  const targetLabel = targetDate.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit" });

  const sourceEntries = entries.filter(e => e.createdAt.slice(0, 10) === sourceKey && e.playerId && e.load);
  const latestByPlayer = new Map<string, Entry>();
  for (const e of sourceEntries.sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    latestByPlayer.set(e.playerId!, e);
  }
  const buckets: Record<Bucket, string[]> = { red: [], orange: [], yellow: [], green: [], untreated: [] };
  if (mounted) {
    for (const e of latestByPlayer.values()) {
      const b = LOAD_TO_BUCKET[e.load as LoadKey];
      const p = players.find(p => p.id === e.playerId);
      if (p) buckets[b].push(`${p.firstName} ${p.lastName}`);
    }
    for (const p of players) {
      if (!latestByPlayer.has(p.id)) buckets.untreated.push(`${p.firstName} ${p.lastName}`);
    }
  }
  const totalCovered = mounted ? latestByPlayer.size : 0;

  return (
    <SectionCard
      title={`Prognose Training — ${targetLabel}`}
      description={`Abgeleitet aus den Tagesberichten vom ${sourceDate.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit" })} (Empfehlung „morgen"). ${totalCovered} Spieler mit Empfehlung erfasst.`}
    >
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {(Object.keys(BUCKET_META) as Bucket[]).map(k => {
          const meta = BUCKET_META[k];
          const names = buckets[k];
          return (
            <div key={k} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between mb-1">
                <div className="text-xs text-muted-foreground uppercase tracking-wide">{meta.label}</div>
                <span className={cn("h-2.5 w-2.5 rounded-full", meta.dot)} style={{ boxShadow: meta.glow }} />
              </div>
              <div className={cn("text-2xl font-semibold tabular-nums", meta.text)} style={names.length > 0 ? { textShadow: meta.glow } : undefined}>{names.length}</div>
              {showDetails && names.length > 0 && (
                <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground max-h-64 overflow-auto">
                  {names.map(n => <li key={n} className="truncate">{n}</li>)}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowDetails(o => !o)}
          className="text-xs text-primary hover:underline"
        >
          {showDetails ? "Details ausblenden" : "Details einblenden"}
        </button>
        {totalCovered === 0 && (
          <div className="text-xs text-muted-foreground">Noch keine Empfehlungen eingetragen.</div>
        )}
      </div>
    </SectionCard>
  );
}

import { useState, useMemo } from "react";
import { SectionCard, Avatar } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { AnatomyBody, AMPEL_META, type AmpelStatus } from "@/components/medical/AnatomyBody";
import { WellnessChart } from "@/components/medical/WellnessChart";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Clock, Search, ChevronRight, Activity, ThumbsUp, ThumbsDown } from "lucide-react";
import { setWellness, getWellness } from "@/lib/wellness-history";
import { useSessionDecisions, setSessionDecision, type SessionDecision } from "@/lib/medical-status";

type LocalForm = {
  feeling: number;
  soreness: number;
  sleep: number;
};

export type AmpelMap = Record<string, AmpelStatus>;


const markerMap: Record<string, { x: number; y: number; severity: "low" | "medium" | "high" | "critical" }> = {
  knee: { x: 0.40, y: 0.68, severity: "critical" },
  ankle: { x: 0.42, y: 0.93, severity: "medium" },
  hamstring: { x: 1.42, y: 0.66, severity: "high" },
  calf: { x: 1.40, y: 0.85, severity: "medium" },
  shoulder: { x: 0.28, y: 0.22, severity: "low" },
  groin: { x: 0.46, y: 0.55, severity: "high" },
  head: { x: 0.50, y: 0.08, severity: "critical" },
  back: { x: 1.50, y: 0.40, severity: "medium" },
  thigh: { x: 0.40, y: 0.60, severity: "high" },
  foot: { x: 0.42, y: 0.97, severity: "low" },
};

export function DailyRoundtable({ ampelByPlayer, onAmpelChange }: { ampelByPlayer: AmpelMap; onAmpelChange: (playerId: string, s: AmpelStatus) => void }) {
  const { players, medical } = useStore();
  const markersFor = (playerId: string) =>
    medical
      .filter(m => m.playerId === playerId)
      .map(m => {
        const key = Object.keys(markerMap).find(k => m.bodyArea.toLowerCase().includes(k));
        return key ? { ...markerMap[key], label: m.condition } : null;
      })
      .filter(Boolean) as Array<{ x: number; y: number; severity: "low" | "medium" | "high" | "critical"; label?: string }>;
  const squad = useMemo(() => players.filter(p => p.teamId === "t-1"), [players]);
  const [selectedId, setSelectedId] = useState<string>(squad[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const sessionsByPlayer = useSessionDecisions();
  const [localForms, setLocalForms] = useState<Record<string, LocalForm>>({});

  const filtered = squad.filter(p =>
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(query.toLowerCase()),
  );
  const selected = squad.find(p => p.id === selectedId);
  const today = useMemo(() => new Date(), []);
  const storedToday = getWellness(selectedId, today);
  const sessionEntry = sessionsByPlayer[selectedId];
  const current = {
    feeling: localForms[selectedId]?.feeling ?? storedToday?.feeling ?? 7,
    soreness: localForms[selectedId]?.soreness ?? storedToday?.soreness ?? 3,
    sleep: localForms[selectedId]?.sleep ?? storedToday?.sleep ?? 7,
    decision: (sessionEntry?.decision ?? null) as SessionDecision | null,
    note: sessionEntry?.note ?? "",
  };
  const currentAmpel: AmpelStatus | null = ampelByPlayer[selectedId] ?? null;

  const patch = (p: Partial<LocalForm & { decision: SessionDecision | null; note: string }>) => {
    const formDelta: Partial<LocalForm> = {};
    if (p.feeling !== undefined) formDelta.feeling = p.feeling;
    if (p.soreness !== undefined) formDelta.soreness = p.soreness;
    if (p.sleep !== undefined) formDelta.sleep = p.sleep;
    if (Object.keys(formDelta).length) {
      setLocalForms(s => ({ ...s, [selectedId]: { feeling: current.feeling, soreness: current.soreness, sleep: current.sleep, ...formDelta } }));
      setWellness(selectedId, today, formDelta);
    }
    if (p.decision !== undefined || p.note !== undefined) {
      const sessionPatch: Partial<{ decision: SessionDecision | null; note: string }> = {};
      if (p.decision !== undefined) sessionPatch.decision = p.decision;
      if (p.note !== undefined) sessionPatch.note = p.note;
      setSessionDecision(selectedId, sessionPatch);
    }
  };

  const reviewedCount = Object.values(sessionsByPlayer).filter(s => s.decision).length;

  return (
    <SectionCard
      title="Tägliche medizinische Sitzung"
      description="2 Stunden vor dem Training · jeden Spieler einzeln durchgehen, Tagesform einschätzen, Trainingsfreigabe setzen."
      actions={
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> 08:00 · vor Training 10:00</span>
          <span className="tabular-nums">{reviewedCount} / {squad.length} besprochen</span>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-5 -mt-1">
        {/* Player list */}
        <div className="border border-border rounded-lg bg-surface overflow-hidden self-start">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Spieler suchen…"
                className="w-full bg-surface-muted/60 rounded-md pl-7 pr-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          <ul className="max-h-[560px] overflow-y-auto divide-y divide-border">
            {filtered.map(p => {
              const cases = medical.filter(m => m.playerId === p.id && m.status !== "closed" && m.status !== "cleared");
              const reviewed = sessionsByPlayer[p.id]?.decision ?? null;
              const a = ampelByPlayer[p.id] ?? null;
              const meta = a ? AMPEL_META[a] : null;
              const isSel = p.id === selectedId;
              return (
                <li key={p.id}>
                  <button
                    onClick={() => setSelectedId(p.id)}
                    className={cn(
                      "w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-accent transition",
                      isSel && "bg-accent",
                    )}
                  >
                    <span
                      className={cn("rounded-full", meta && `ring-2 ${meta.ring}`)}
                      style={meta ? { boxShadow: meta.glow } : undefined}
                    >
                      <Avatar name={`${p.firstName} ${p.lastName}`} size={28} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className={cn("text-sm font-medium truncate", meta && meta.text)}>{p.firstName[0]}. {p.lastName}</div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {p.position} · #{p.squadNumber}
                      </div>
                    </div>
                    {reviewed && (
                      <span className={cn(
                        "text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded",
                        reviewed === "train" && "bg-emerald-500/15 text-emerald-400",
                        reviewed === "modified" && "bg-amber-500/15 text-amber-400",
                        reviewed === "rest" && "bg-rose-500/15 text-rose-400",
                      )}>{reviewed === "train" ? "OK" : reviewed === "modified" ? "MOD" : "OUT"}</span>
                    )}
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>


        {/* Detail */}
        {selected && (() => {
          const meta = currentAmpel ? AMPEL_META[currentAmpel] : null;
          return (
          <div className="space-y-4">
            <div
              className={cn("flex items-center gap-4 rounded-lg border bg-surface-muted/40 p-3 transition", meta ? meta.ring.replace("ring-", "border-") : "border-border")}
              style={meta ? { boxShadow: meta.glow } : undefined}
            >
              <span
                className={cn("rounded-full", meta && `ring-2 ${meta.ring}`)}
                style={meta ? { boxShadow: meta.glow } : undefined}
              >
                <Avatar name={`${selected.firstName} ${selected.lastName}`} size={56} />
              </span>
              <div className="flex-1 min-w-0">
                <div className={cn("text-lg font-semibold truncate transition", meta ? meta.text : "text-foreground")} style={meta ? { textShadow: meta.glow } : undefined}>
                  {selected.firstName} {selected.lastName}
                </div>
                <div className="text-sm text-muted-foreground truncate">{selected.position} · #{selected.squadNumber} · {selected.nationality}</div>
              </div>
              <StatusPill value={selected.availability} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-lg border border-border bg-surface p-3">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Medical-Akte · Lokalisation</div>
                <AnatomyBody markers={markersFor(selected.id)} ampel={currentAmpel} onAmpelChange={(s) => onAmpelChange(selectedId, s)} />
              </div>


              <div className="space-y-3">
                <div className="rounded-lg border border-border bg-surface p-3 space-y-3">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Tagesform — Selbsteinschätzung</div>
                  <Slider label="Wohlbefinden" value={current.feeling} onChange={v => patch({ feeling: v })} />
                  <Slider label="Muskelkater / Schmerz" value={current.soreness} onChange={v => patch({ soreness: v })} invert />
                  <Slider label="Schlafqualität" value={current.sleep} onChange={v => patch({ sleep: v })} />
                </div>

                <WellnessChart playerId={selected.id} playerName={`${selected.firstName} ${selected.lastName}`} />

                <div className="rounded-lg border border-border bg-surface p-3">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Trainingsfreigabe heute</div>
                  <div className="grid grid-cols-3 gap-2">
                    <DecisionButton active={current.decision === "train"} tone="emerald" icon={<ThumbsUp className="h-3.5 w-3.5" />} label="Voll trainieren" onClick={() => patch({ decision: "train" })} />
                    <DecisionButton active={current.decision === "modified"} tone="amber" icon={<Activity className="h-3.5 w-3.5" />} label="Angepasst" onClick={() => patch({ decision: "modified" })} />
                    <DecisionButton active={current.decision === "rest"} tone="rose" icon={<ThumbsDown className="h-3.5 w-3.5" />} label="Pause" onClick={() => patch({ decision: "rest" })} />
                  </div>
                  <textarea
                    value={current.note}
                    onChange={e => patch({ note: e.target.value })}
                    placeholder="Notiz für Physio / Trainerstab…"
                    className="mt-2 w-full bg-surface-muted/60 rounded-md px-2 py-1.5 text-sm outline-none focus:ring-1 focus:ring-primary min-h-[60px]"
                  />
                </div>
              </div>
            </div>

          </div>
          );
        })()}

      </div>
    </SectionCard>
  );
}

function Slider({ label, value, onChange, invert }: { label: string; value: number; onChange: (v: number) => void; invert?: boolean }) {
  const good = invert ? value <= 3 : value >= 7;
  const bad = invert ? value >= 7 : value <= 3;
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className={cn("tabular-nums font-medium", good && "text-emerald-400", bad && "text-rose-400")}>{value}/10</span>
      </div>
      <input
        type="range" min={1} max={10} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-primary"
      />
    </div>
  );
}

function DecisionButton({ active, tone, icon, label, onClick }: { active: boolean; tone: "emerald" | "amber" | "rose"; icon: React.ReactNode; label: string; onClick: () => void }) {
  const toneCls = {
    emerald: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    amber: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    rose: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  }[tone];
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-1.5 text-xs font-medium px-2 py-2 rounded-md border transition",
        active ? toneCls : "border-border bg-surface-muted/40 text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}{label}
    </button>
  );
}

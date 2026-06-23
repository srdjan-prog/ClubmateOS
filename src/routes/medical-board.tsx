import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, MetricCard, AlertBanner } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { AMPEL_META, type AmpelStatus } from "@/components/medical/AnatomyBody";
import { useMedicalEntries, setDayStatus, dayKey, cellKey, computeAvailability } from "@/lib/medical-status";

export const Route = createFileRoute("/medical-board")({
  head: () => ({ meta: [
    { title: "Medical Board — FC Bayern OS" },
    { name: "description", content: "Squad-wide medical day grid with per-player ampel status." },
  ]}),
  component: MedicalBoardPage,
});

const STATUS_ORDER: AmpelStatus[] = ["green", "yellow", "orange", "red"];
const STATUS_LABELS: Record<AmpelStatus, string> = {
  green: "Voll-Training",
  yellow: "Teil-Training",
  orange: "Kraft / Rehab",
  red: "Out / Verletzt",
};

function MedicalBoardPage() {
  const { players, medical } = useStore();
  const [weekOffset, setWeekOffset] = useState(0);
  const [teamFilter, setTeamFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<AmpelStatus | "all">("all");
  const entries = useMedicalEntries();

  const days = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - start.getDay() + 1 + weekOffset * 7); // Monday
    return Array.from({ length: 14 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [weekOffset]);

  const teams = useMemo(() => Array.from(new Set(players.map(p => p.teamId))), [players]);
  const visiblePlayers = useMemo(() => {
    let list = players;
    if (teamFilter !== "all") list = list.filter(p => p.teamId === teamFilter);
    return list.slice(0, 28);
  }, [players, teamFilter]);

  const todayIso = dayKey(new Date());
  const todayKpi = useMemo(() => {
    const counts: Record<AmpelStatus, number> = { green: 0, yellow: 0, orange: 0, red: 0 };
    visiblePlayers.forEach(p => {
      const s = entries[`${p.id}|${todayIso}`];
      if (s) counts[s]++;
    });
    return counts;
  }, [visiblePlayers, entries, todayIso]);

  return (
    <>
      <PageHeader title="Medical board" description="Two-week grid. Übernimmt automatisch die Ampel-Farben aus der täglichen Sitzung und speichert sie pro Spieler und Tag." />
      <AlertBanner tone="info">Klick auf ein Feld setzt den Ampel-Status für diesen Spieler an dem Tag — dauerhaft gespeichert. In jedem Feld stehen zwei Jahres-Werte: <b>Training %</b> / <b>Kader %</b> (Anteil grün+gelb bzw. nur grün im laufenden Jahr).</AlertBanner>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Voll-Training" value={todayKpi.green} hint="Heute" />
        <MetricCard label="Teil-Training" value={todayKpi.yellow} hint="Heute" />
        <MetricCard label="Kraft / Rehab" value={todayKpi.orange} hint="Heute" />
        <MetricCard label="Out / Verletzt" value={todayKpi.red} hint="Heute" />
      </div>

      <SectionCard
        title="Day grid"
        description="Zwei-Wochen-Fenster. Klick auf ein Feld setzt den Ampel-Status."
        actions={
          <div className="flex items-center gap-2">
            <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)} className="text-xs rounded-md border border-border bg-background px-2 py-1">
              <option value="all">All teams</option>
              {teams.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as AmpelStatus | "all")} className="text-xs rounded-md border border-border bg-background px-2 py-1">
              <option value="all">All statuses</option>
              {STATUS_ORDER.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
            <div className="flex items-center gap-1">
              <button onClick={() => setWeekOffset(w => w - 1)} className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border hover:bg-accent"><ChevronLeft className="h-3.5 w-3.5" /></button>
              <button onClick={() => setWeekOffset(0)} className="text-xs px-2 h-7 rounded-md border border-border hover:bg-accent">Today</button>
              <button onClick={() => setWeekOffset(w => w + 1)} className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-border hover:bg-accent"><ChevronRight className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-separate border-spacing-0">
            <thead>
              <tr className="text-muted-foreground">
                <th className="text-left font-medium px-2 py-1 sticky left-0 bg-surface z-10 min-w-[160px]">Player</th>
                {days.map((d, i) => {
                  const isToday = dayKey(d) === todayIso;
                  const weekend = d.getDay() === 0 || d.getDay() === 6;
                  return (
                    <th key={i} className={cn("font-medium px-1 py-1 text-center min-w-[48px]", weekend && "text-muted-foreground/60", isToday && "text-primary")}>
                      <div className="text-[10px] uppercase">{d.toLocaleDateString(undefined, { weekday: "short" }).slice(0,2)}</div>
                      <div className="text-[11px]">{d.getDate()}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visiblePlayers.map(p => {
                const med = medical.find(m => m.playerId === p.id);
                const stats = computeAvailability(p.id, entries);
                return (
                  <tr key={p.id} className="hover:bg-accent/30">
                    <td className="px-2 py-1 sticky left-0 bg-surface z-10 border-r border-border">
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-5 rounded bg-primary/10 text-primary text-[10px] font-medium flex items-center justify-center">{p.squadNumber}</div>
                        <div className="leading-tight">
                          <div className="font-medium text-foreground text-[12px] truncate max-w-[120px]">{p.lastName}</div>
                          <div className="text-[10px] text-muted-foreground">{p.position}{med ? ` · ${med.condition}` : ""}</div>
                        </div>
                      </div>
                    </td>
                    {days.map((d, i) => {
                      const key = cellKey(p.id, d);
                      const status = entries[key] as AmpelStatus | undefined;
                      const meta = status ? AMPEL_META[status] : null;
                      const dim = statusFilter !== "all" && status !== statusFilter;
                      const tr = stats.trainingPct;
                      const mt = stats.matchPct;
                      const pctLabel = tr === null ? "–/–" : `${tr}/${mt}`;
                      return (
                        <td key={i} className="px-0.5 py-0.5 text-center">
                          <Popover>
                            <PopoverTrigger asChild>
                              <button
                                title={`${p.lastName} · ${d.toLocaleDateString()}${meta ? ` · ${STATUS_LABELS[status!]}` : " · (empty)"} · Training ${tr ?? "–"}% / Kader ${mt ?? "–"}%`}
                                className={cn(
                                  "h-7 w-full rounded flex items-center justify-center transition-opacity border px-0.5",
                                  meta ? `${meta.bg} border-transparent` : "bg-transparent border-border/60 hover:bg-accent/40",
                                  dim && "opacity-20",
                                )}
                              >
                                {meta && (
                                  <span className="text-[9px] font-semibold text-white/95 leading-none tabular-nums tracking-tight">
                                    {pctLabel}
                                  </span>
                                )}
                              </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-56 p-2" align="center">
                              <div className="text-[11px] font-medium text-muted-foreground px-1 pb-1.5 border-b border-border mb-1.5">
                                {p.lastName} · {d.toLocaleDateString(undefined, { weekday: "short", day: "2-digit", month: "short" })}
                              </div>
                              <div className="grid gap-0.5">
                                {STATUS_ORDER.map(s => {
                                  const m = AMPEL_META[s];
                                  const active = status === s;
                                  return (
                                    <button
                                      key={s}
                                      onClick={() => setDayStatus(p.id, d, s)}
                                      className={cn(
                                        "flex items-center gap-2 px-2 py-1.5 rounded text-xs text-left hover:bg-accent",
                                        active && "bg-accent ring-1 ring-border",
                                      )}
                                    >
                                      <span className={cn("h-2.5 w-2.5 rounded-full", m.bg)} />
                                      <span className="flex-1">{STATUS_LABELS[s]}</span>
                                      {active && <span className="text-[10px] text-muted-foreground">selected</span>}
                                    </button>
                                  );
                                })}
                                {status && (
                                  <button
                                    onClick={() => setDayStatus(p.id, d, null)}
                                    className="mt-1 flex items-center gap-2 px-2 py-1.5 rounded text-xs text-left text-muted-foreground hover:bg-accent border-t border-border"
                                  >
                                    <X className="h-3 w-3" />
                                    <span>Clear</span>
                                  </button>
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-[11px]">
          {STATUS_ORDER.map(s => (
            <div key={s} className="inline-flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full", AMPEL_META[s].bg)} />
              <span className="text-muted-foreground">{STATUS_LABELS[s]}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

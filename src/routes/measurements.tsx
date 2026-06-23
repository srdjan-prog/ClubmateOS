import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, MetricCard, AlertBanner } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Download, ChevronDown } from "lucide-react";

export const Route = createFileRoute("/measurements")({
  head: () => ({ meta: [
    { title: "Measurements — FC Bayern OS" },
    { name: "description", content: "Squad-wide testing battery overview with per-player results and longitudinal comparison." },
  ]}),
  component: MeasurementsPage,
});

function h(s: string) { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = (n * 16777619) >>> 0; } return n; }
function rand(seed: string) { return (h(seed) % 1000) / 1000; }

type Metric = { key: string; label: string; unit: string; min: number; max: number; goodHigh: boolean };
const METRICS: Metric[] = [
  { key: "cmj",     label: "CMJ height",        unit: "cm",   min: 30, max: 55, goodHigh: true  },
  { key: "sprint10",label: "10 m sprint",       unit: "s",    min: 1.55, max: 1.95, goodHigh: false },
  { key: "sprint30",label: "30 m sprint",       unit: "s",    min: 3.95, max: 4.55, goodHigh: false },
  { key: "yoyo",    label: "Yo-Yo IR1",         unit: "m",    min: 1400, max: 2800, goodHigh: true },
  { key: "iso_h",   label: "Iso hamstring",     unit: "Nm",   min: 180, max: 320, goodHigh: true },
  { key: "iso_q",   label: "Iso quadriceps",    unit: "Nm",   min: 220, max: 360, goodHigh: true },
  { key: "adductor",label: "Adductor squeeze",  unit: "kg",   min: 30,  max: 55,  goodHigh: true },
  { key: "fms",     label: "FMS total",         unit: "/21",  min: 12,  max: 20,  goodHigh: true },
];

const SESSIONS = ["Pre-season", "Mid-season", "Last week"];

function valueFor(playerId: string, sessionIdx: number, metric: Metric): number {
  const r = rand(`${playerId}-${sessionIdx}-${metric.key}`);
  // small upward trend on goodHigh metrics from session 0 to 2
  const trend = (sessionIdx / 2) * 0.1 * (metric.goodHigh ? 1 : -1);
  const v = metric.min + (metric.max - metric.min) * Math.min(0.95, Math.max(0.05, r + trend));
  return v;
}

function MeasurementsPage() {
  const { players } = useStore();
  const [team, setTeam] = useState("all");
  const [session, setSession] = useState<number>(2);
  const [compare, setCompare] = useState<number>(0);
  const [sortKey, setSortKey] = useState<string>("lastName");
  const teams = useMemo(() => Array.from(new Set(players.map(p => p.teamId))), [players]);
  const visible = useMemo(() => {
    const list = (team === "all" ? players : players.filter(p => p.teamId === team)).slice(0, 26);
    if (sortKey === "lastName") return [...list].sort((a, b) => a.lastName.localeCompare(b.lastName));
    return [...list].sort((a, b) => valueFor(b.id, session, METRICS.find(m => m.key === sortKey)!) - valueFor(a.id, session, METRICS.find(m => m.key === sortKey)!));
  }, [players, team, session, sortKey]);

  const squadAvg = (m: Metric) =>
    visible.reduce((s, p) => s + valueFor(p.id, session, m), 0) / Math.max(visible.length, 1);

  return (
    <>
      <PageHeader
        title="Measurements"
        description="Testing battery overview. Bars are scaled per metric vs squad min/max with a marker for the comparison session."
        actions={
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm border border-border hover:bg-accent">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        }
      />
      <AlertBanner tone="info">Data shown is the team-wide testing battery. Drill into a player for full history.</AlertBanner>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Avg CMJ"      value={`${squadAvg(METRICS[0]).toFixed(1)} cm`} hint={SESSIONS[session]} />
        <MetricCard label="Avg 30 m"     value={`${squadAvg(METRICS[2]).toFixed(2)} s`} hint={SESSIONS[session]} />
        <MetricCard label="Avg Yo-Yo"    value={`${Math.round(squadAvg(METRICS[3]))} m`} hint={SESSIONS[session]} />
        <MetricCard label="Avg adductor" value={`${squadAvg(METRICS[6]).toFixed(1)} kg`} hint={SESSIONS[session]} />
      </div>

      <SectionCard
        title="Per-player results"
        actions={
          <div className="flex items-center gap-2">
            <select value={team} onChange={e => setTeam(e.target.value)} className="text-xs rounded-md border border-border bg-background px-2 py-1">
              <option value="all">All teams</option>
              {teams.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
            </select>
            <select value={session} onChange={e => setSession(Number(e.target.value))} className="text-xs rounded-md border border-border bg-background px-2 py-1">
              {SESSIONS.map((s, i) => <option key={s} value={i}>Session: {s}</option>)}
            </select>
            <select value={compare} onChange={e => setCompare(Number(e.target.value))} className="text-xs rounded-md border border-border bg-background px-2 py-1">
              {SESSIONS.map((s, i) => <option key={s} value={i}>Compare: {s}</option>)}
            </select>
            <select value={sortKey} onChange={e => setSortKey(e.target.value)} className="text-xs rounded-md border border-border bg-background px-2 py-1">
              <option value="lastName">Sort: Name</option>
              {METRICS.map(m => <option key={m.key} value={m.key}>Sort: {m.label}</option>)}
            </select>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-separate border-spacing-0">
            <thead>
              <tr className="text-muted-foreground">
                <th className="sticky left-0 bg-surface z-10 text-left font-medium px-2 py-2 min-w-[180px] border-b border-border">Player</th>
                {METRICS.map(m => (
                  <th key={m.key} className="text-left font-medium px-2 py-2 min-w-[150px] border-b border-border">
                    <button onClick={() => setSortKey(m.key)} className="inline-flex items-center gap-1 hover:text-foreground">
                      {m.label}
                      <span className="text-[10px] text-muted-foreground/70">({m.unit})</span>
                      {sortKey === m.key && <ChevronDown className="h-3 w-3" />}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map(p => (
                <tr key={p.id} className="hover:bg-accent/30">
                  <td className="sticky left-0 bg-surface z-10 px-2 py-1.5 border-b border-border">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 rounded bg-primary/10 text-primary text-[10px] font-medium flex items-center justify-center">{p.squadNumber}</div>
                      <div className="leading-tight">
                        <div className="font-medium text-foreground text-[12px]">{p.lastName}</div>
                        <div className="text-[10px] text-muted-foreground">{p.position}</div>
                      </div>
                    </div>
                  </td>
                  {METRICS.map(m => {
                    const v = valueFor(p.id, session, m);
                    const cmp = valueFor(p.id, compare, m);
                    const pct = ((v - m.min) / (m.max - m.min)) * 100;
                    const cmpPct = ((cmp - m.min) / (m.max - m.min)) * 100;
                    const top = m.goodHigh ? pct > 66 : pct < 33;
                    const bot = m.goodHigh ? pct < 33 : pct > 66;
                    const color = top ? "bg-emerald-500/80" : bot ? "bg-rose-500/80" : "bg-amber-500/80";
                    return (
                      <td key={m.key} className="px-2 py-1.5 border-b border-border">
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1 h-2 rounded-full bg-muted/40 overflow-visible">
                            <div className={cn("absolute inset-y-0 left-0 rounded-full", color)} style={{ width: `${Math.max(2, Math.min(100, pct))}%` }} />
                            <div
                              className="absolute top-1/2 -translate-y-1/2 h-3 w-0.5 bg-foreground/70"
                              style={{ left: `${Math.max(0, Math.min(100, cmpPct))}%` }}
                              title={`${SESSIONS[compare]}: ${cmp.toFixed(2)}`}
                            />
                          </div>
                          <div className="tabular-nums text-[11px] w-12 text-right">
                            {m.unit === "s" ? v.toFixed(2) : v.toFixed(m.max > 100 ? 0 : 1)}
                          </div>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-emerald-500/80" /> Top tertile</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-amber-500/80" /> Mid</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-rose-500/80" /> Bottom tertile</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-0.5 bg-foreground/70" /> {SESSIONS[compare]} marker</span>
        </div>
      </SectionCard>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip,
} from "recharts";
import {
  Wallet, ArrowLeftRight, Trophy, Users, GraduationCap, TrendingUp,
  Heart, HeartPulse, Building2, Workflow, ChevronRight,
  Wrench, Globe, Scale, Tv, UsersRound, Leaf, Smile, ShieldAlert, Sparkles,
  AlertTriangle, Flame, Activity, Droplet, Megaphone,
} from "lucide-react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import {
  benchmarkColors, clubScoreColor,
  weightedOverallScore, scoreTone,
  kpiVerdict, dimensionRiskCount, totalRiskCount, rankedRiskKpis,
} from "@/lib/cockpit-data";
import { useDimensions } from "@/lib/cockpit-data-db";
import { getAllClubScores, computedOverallScore } from "@/lib/club-score";
import { MondayBriefingBar } from "@/components/cockpit/MondayBriefing";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Wallet, ArrowLeftRight, Trophy, Users, GraduationCap, TrendingUp,
  Heart, HeartPulse, Building2, Workflow,
  Wrench, Globe, Scale, Tv, UsersRound, Leaf, Smile, ShieldAlert, Sparkles,
};

export const Route = createFileRoute("/cockpit/")({
  head: () => ({
    meta: [
      { title: "Cockpit — FC Bayern OS" },
      { name: "description", content: "C-Level Cockpit: 20 Dimensionen, Vergleich gegen Top-Europa, Liga-Mittel und Liga-Schwach." },
    ],
  }),
  component: CockpitOverview,
});

function CockpitOverview() {
  const dimensions = useDimensions();
  const [riskOnly, setRiskOnly] = useState(false);

  // Live aggregator: Score pro Dimension aus der KPI-Engine (statt statischem clubScore).
  const liveScores = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of getAllClubScores(dimensions)) map.set(s.id, s.score);
    return map;
  }, [dimensions]);
  const scoreOf = (id: string, fallback: number) => liveScores.get(id) ?? fallback;

  const radarData = dimensions.map(d => ({
    dimension: d.shortTitle,
    Club: scoreOf(d.id, d.clubScore),
    "Top Europa": d.benchmarks.topEurope,
    "Liga-Mittel": d.benchmarks.leagueMid,
    "Liga-Schwach": d.benchmarks.leagueWeak,
  }));

  const clubOverall = computedOverallScore(dimensions);
  const topOverall = weightedOverallScore("topEurope");
  const midOverall = weightedOverallScore("leagueMid");
  const risks = totalRiskCount();
  const topRisks = useMemo(() => rankedRiskKpis(5), []);

  const filteredDimensions = useMemo(
    () => riskOnly ? dimensions.filter(d => dimensionRiskCount(d) > 0) : dimensions,
    [riskOnly, dimensions],
  );

  return (
    <>
      <PageHeader
        title="Cockpit"
        description="C-Level Performance-Cockpit: 20 strategische Dimensionen, gewichtet aggregiert, im Vergleich mit Top-5-Europa-Ligen."
      />

      <MondayBriefingBar />


      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Club Overall Score" value={`${clubOverall} / 100`} hint={clubOverall >= topOverall ? "Über Top-Europa" : "Unter Top-Europa"} />
        <MetricCard label="Top Europa Benchmark" value={`${topOverall} / 100`} />
        <MetricCard label="Liga-Mittel Benchmark" value={`${midOverall} / 100`} />
        <MetricCard label="Risiko-KPIs" value={`${risks}`} hint={`über ${dimensions.length} Dimensionen`} />
      </div>

      {/* Daily C-Level Briefing — max 5 Kennzahlen */}
      <SectionCard title="Daily C-Level Briefing">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <BriefingTile icon={HeartPulse} label="Verletzungsstatus" value="3 out / 2 doubt" tone="warn" hint="Upamecano fraglich" />
          <BriefingTile icon={Trophy} label="Letztes Spiel" value="2:1 vs RBL" tone="good" hint="xG 2.4 — verdient" />
          <BriefingTile icon={Droplet} label="Liquidität (Runway)" value="8.4 Mo" tone="good" hint="UEFA-Ziel erreicht" />
          <BriefingTile icon={Megaphone} label="Social Alerts" value="2 Spikes" tone="ok" hint="+18% Engagement" />
          <KpiOfTheDay />
        </div>
      </SectionCard>

      {topRisks.length > 0 && (
        <SectionCard title={`Top-Risiko-KPIs (${topRisks.length})`}>
          <div className="divide-y divide-border">
            {topRisks.map(r => (
              <Link
                key={`${r.dimension.id}-${r.kpi.key}`}
                to="/cockpit/$dimensionId"
                params={{ dimensionId: r.dimension.id }}
                className="flex items-center gap-3 py-2.5 hover:bg-surface-muted/50 -mx-2 px-2 rounded transition"
              >
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{r.kpi.label}</div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {r.dimension.title} · Club {r.kpi.clubValue}{r.kpi.unit ?? ""} vs Top-EU {r.kpi.benchmarks.topEurope}{r.kpi.unit ?? ""}
                  </div>
                </div>
                <div className="text-xs font-semibold text-rose-600 tabular-nums">−{Math.abs(r.deviation)}%</div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </SectionCard>
      )}

      <SectionCard title="Benchmark-Radar (0–100 pro Dimension)">
        <div className="h-[480px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} outerRadius="78%">
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis dataKey="dimension" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
              <Radar name="Liga-Schwach" dataKey="Liga-Schwach" stroke={benchmarkColors.leagueWeak} fill={benchmarkColors.leagueWeak} fillOpacity={0.08} />
              <Radar name="Liga-Mittel" dataKey="Liga-Mittel" stroke={benchmarkColors.leagueMid} fill={benchmarkColors.leagueMid} fillOpacity={0.12} />
              <Radar name="Top Europa" dataKey="Top Europa" stroke={benchmarkColors.topEurope} fill={benchmarkColors.topEurope} fillOpacity={0.15} />
              <Radar name="Club" dataKey="Club" stroke={clubScoreColor} fill={clubScoreColor} fillOpacity={0.35} strokeWidth={2} />
              <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">Dimensionen ({filteredDimensions.length} / {dimensions.length})</div>
        <button
          onClick={() => setRiskOnly(v => !v)}
          className={`text-xs px-3 py-1.5 rounded-full border transition flex items-center gap-1.5 ${
            riskOnly
              ? "border-rose-500/40 bg-rose-500/10 text-rose-600"
              : "border-border bg-surface hover:border-primary/40"
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          {riskOnly ? "Filter aktiv: Nur Risiko" : "Nur Risiko anzeigen"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDimensions.map(d => {
          const Icon = iconMap[d.iconKey] ?? Trophy;
          const liveScore = scoreOf(d.id, d.clubScore);
          const tone = scoreTone(liveScore, d.benchmarks.topEurope);
          const toneClass =
            tone === "good" ? "text-emerald-600 bg-emerald-500/10 border-emerald-500/20"
            : tone === "ok" ? "text-amber-600 bg-amber-500/10 border-amber-500/20"
            : "text-rose-600 bg-rose-500/10 border-rose-500/20";
          const delta = liveScore - d.benchmarks.topEurope;
          const risk = dimensionRiskCount(d);

          return (
            <Link
              key={d.id}
              to="/cockpit/$dimensionId"
              params={{ dimensionId: d.id }}
              className="group rounded-lg border border-border bg-surface hover:border-primary/40 hover:shadow-elevated transition p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-md bg-surface-muted flex items-center justify-center">
                    <Icon className="h-4.5 w-4.5 text-foreground/80" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold leading-tight">{d.title}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Gewicht {Math.round(d.weight * 100)}% · {d.kpis.length} KPIs
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition" />
              </div>

              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-semibold tabular-nums">{liveScore}</div>
                <div className="text-xs text-muted-foreground">/ 100</div>
                <div className={`ml-auto text-[11px] px-2 py-0.5 rounded-full border ${toneClass}`}>
                  {delta >= 0 ? `+${delta}` : delta} vs. Top-EU
                </div>
              </div>

              <div className="space-y-1">
                <BenchBar label="Club" value={liveScore} color={clubScoreColor} bold />
                <BenchBar label="Top Europa" value={d.benchmarks.topEurope} color={benchmarkColors.topEurope} />
                <BenchBar label="Liga-Mittel" value={d.benchmarks.leagueMid} color={benchmarkColors.leagueMid} />
                <BenchBar label="Liga-Schwach" value={d.benchmarks.leagueWeak} color={benchmarkColors.leagueWeak} />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-muted-foreground line-clamp-2 flex-1">{d.summary}</div>
                {risk > 0 && (
                  <div className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-600 border border-rose-500/20 shrink-0">
                    {risk} Risiko
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      <SectionCard title="Architektur-Hinweis">
        <div className="text-sm text-muted-foreground space-y-2 leading-relaxed">
          <p>
            Cockpit rendert gegen lokale Demo-Daten. Datenmodell ist kompatibel zur Supabase-View-Konvention (
            <code className="text-foreground">v_finance_kpis</code>, <code className="text-foreground">v_transfer_roi</code>, …).
            Score-Engine, Risiko-Filter und Daily-Briefing arbeiten direkt auf <code className="text-foreground">cockpit-data.ts</code> —
            bei Anbindung an Lovable Cloud wird lediglich die Datenquelle pro Dimension getauscht, die UI bleibt unverändert.
          </p>
        </div>
      </SectionCard>
    </>
  );
}

function BenchBar({ label, value, color, bold }: { label: string; value: number; color: string; bold?: boolean }) {
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <div className={`w-20 ${bold ? "font-medium text-foreground" : "text-muted-foreground"}`}>{label}</div>
      <div className="flex-1 h-1.5 rounded-full bg-surface-muted overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <div className="w-8 text-right tabular-nums text-muted-foreground">{value}</div>
    </div>
  );
}

function BriefingTile({
  icon: Icon, label, value, tone, hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string; value: string; tone: "good" | "ok" | "warn"; hint?: string;
}) {
  const toneClass =
    tone === "good" ? "border-emerald-500/30 bg-emerald-500/5"
    : tone === "ok" ? "border-amber-500/30 bg-amber-500/5"
    : "border-rose-500/30 bg-rose-500/5";
  const iconClass =
    tone === "good" ? "text-emerald-600"
    : tone === "ok" ? "text-amber-600"
    : "text-rose-600";
  return (
    <div className={`rounded-lg border p-3 ${toneClass}`}>
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
        <Icon className={`h-3.5 w-3.5 ${iconClass}`} />
        {label}
      </div>
      <div className="text-base font-semibold mt-1 tabular-nums">{value}</div>
      {hint && <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>}
    </div>
  );
}

function KpiOfTheDay() {
  const top = rankedRiskKpis(1)[0];
  if (!top) {
    return <BriefingTile icon={Activity} label="KPI des Tages" value="alle stark" tone="good" hint="Keine Risiko-KPIs" />;
  }
  return (
    <Link
      to="/cockpit/$dimensionId"
      params={{ dimensionId: top.dimension.id }}
      className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 hover:shadow-elevated transition block"
    >
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
        <Flame className="h-3.5 w-3.5 text-rose-600" />
        KPI des Tages
      </div>
      <div className="text-base font-semibold mt-1 tabular-nums truncate">{top.kpi.label}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5 truncate">
        {top.dimension.shortTitle} · −{Math.abs(top.deviation)}% vs Top-EU
      </div>
    </Link>
  );
}

// silence unused warning for kpiVerdict (used transitively via helpers)
void kpiVerdict;

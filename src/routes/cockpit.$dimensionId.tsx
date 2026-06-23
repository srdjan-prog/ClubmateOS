import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Legend, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell,
} from "recharts";
import { ArrowLeft } from "lucide-react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { AcademyLivePanel } from "@/components/cockpit/AcademyLivePanel";
import { FinanceLivePanel } from "@/components/cockpit/FinanceLivePanel";
import { MedicalLivePanel } from "@/components/cockpit/MedicalLivePanel";
import { TransferEfficiencyLivePanel } from "@/components/cockpit/TransferEfficiencyLivePanel";
import { SportingPerformanceLivePanel } from "@/components/cockpit/SportingPerformanceLivePanel";
import { FinancePitchDemo } from "@/components/cockpit/FinancePitchDemo";
import { ClubScoreBreakdown } from "@/components/cockpit/ClubScoreBreakdown";

import {
  dimensions, benchmarkColors, clubScoreColor, scoreTone,
  type KpiRow, type BenchmarkProfile,
} from "@/lib/cockpit-data";
import { useDimensions } from "@/lib/cockpit-data-db";

export const Route = createFileRoute("/cockpit/$dimensionId")({
  head: ({ params }) => {
    const d = dimensions.find(x => x.id === params.dimensionId);
    return {
      meta: [
        { title: d ? `${d.title} — Cockpit` : "Cockpit" },
        { name: "description", content: d?.summary ?? "Cockpit-Dimension" },
      ],
    };
  },
  loader: ({ params }) => {
    const d = dimensions.find(x => x.id === params.dimensionId);
    if (!d) throw notFound();
    return { dimension: d };
  },
  notFoundComponent: () => (
    <div className="p-8">
      <h2 className="text-lg font-semibold mb-2">Dimension nicht gefunden</h2>
      <Link to="/cockpit" className="text-primary text-sm hover:underline">← Zurück zum Cockpit</Link>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="p-8 text-sm text-rose-600">Fehler: {error.message}</div>
  ),
  component: DimensionPage,
});

function DimensionPage() {
  const { dimension } = Route.useLoaderData() as { dimension: import("@/lib/cockpit-data").CockpitDimension };
  const loaderDimension = dimension;
  const dbDimensions = useDimensions();
  const d = dbDimensions.find(x => x.id === loaderDimension.id) ?? loaderDimension;

  const tone = scoreTone(d.clubScore, d.benchmarks.topEurope);
  const toneText =
    tone === "good" ? "Über Top-Europa-Niveau"
    : tone === "ok" ? "Knapp unter Top-Europa"
    : "Deutlich unter Top-Europa";

  const scoreBarData = [
    { name: "Liga-Schwach", value: d.benchmarks.leagueWeak, color: benchmarkColors.leagueWeak },
    { name: "Liga-Mittel", value: d.benchmarks.leagueMid, color: benchmarkColors.leagueMid },
    { name: "Top Europa", value: d.benchmarks.topEurope, color: benchmarkColors.topEurope },
    { name: "Club", value: d.clubScore, color: clubScoreColor },
  ];

  return (
    <>
      <Link to="/cockpit" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground -mb-2">
        <ArrowLeft className="h-3.5 w-3.5" /> Cockpit-Übersicht
      </Link>

      <PageHeader title={d.title} description={d.summary} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Club Score" value={`${d.clubScore} / 100`} hint={toneText} />
        <MetricCard label="Top Europa" value={d.benchmarks.topEurope} />
        <MetricCard label="Liga-Mittel" value={d.benchmarks.leagueMid} />
        <MetricCard label="Gewicht im Gesamt-Score" value={`${Math.round(d.weight * 100)}%`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Score-Vergleich">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBarData} layout="vertical" margin={{ left: 30, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} width={90} />
                <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {scoreBarData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="KPI-Radar">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={d.kpis.filter((k: KpiRow) => typeof k.clubValue === "number").map((k: KpiRow) => {
                const max = Math.max(
                  Number(k.clubValue),
                  ...(["topEurope", "leagueMid", "leagueWeak"] as const).map((b: BenchmarkProfile) => Number(k.benchmarks[b]) || 0),
                ) || 1;
                const norm = (v: number) => Math.max(0, Math.min(100, (v / max) * 100));
                return {
                  kpi: k.label,
                  Club: norm(Number(k.clubValue)),
                  "Top Europa": norm(Number(k.benchmarks.topEurope)),
                };
              })}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="kpi" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Top Europa" dataKey="Top Europa" stroke={benchmarkColors.topEurope} fill={benchmarkColors.topEurope} fillOpacity={0.2} />
                <Radar name="Club" dataKey="Club" stroke={clubScoreColor} fill={clubScoreColor} fillOpacity={0.35} strokeWidth={2} />
                <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="KPI-Details">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">KPI</th>
                <th className="text-right px-2 py-2 font-medium">Club</th>
                <th className="text-right px-2 py-2 font-medium">Top Europa</th>
                <th className="text-right px-2 py-2 font-medium">Liga-Mittel</th>
                <th className="text-right px-2 py-2 font-medium">Liga-Schwach</th>
                <th className="text-left px-5 py-2 font-medium">Bewertung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {d.kpis.map((k: KpiRow) => {
                const isNum = typeof k.clubValue === "number";
                const better = k.higherIsBetter !== false;
                let verdict: "good" | "ok" | "warn" = "ok";
                if (isNum) {
                  const club = Number(k.clubValue);
                  const top = Number(k.benchmarks.topEurope);
                  if (better) verdict = club >= top ? "good" : club >= top * 0.8 ? "ok" : "warn";
                  else verdict = club <= top ? "good" : club <= top * 1.2 ? "ok" : "warn";
                } else {
                  verdict = String(k.clubValue) === String(k.benchmarks.topEurope) ? "good" : "warn";
                }
                const cls =
                  verdict === "good" ? "text-emerald-600"
                  : verdict === "ok" ? "text-amber-600"
                  : "text-rose-600";
                const fmt = (v: number | string) => {
                  if (typeof v === "string") return v;
                  if (Math.abs(v) >= 10000) return v.toLocaleString();
                  return v.toString();
                };
                return (
                  <tr key={k.key} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-2">
                      <div className="font-medium">{k.label}{k.unit ? <span className="text-muted-foreground font-normal"> ({k.unit})</span> : null}</div>
                      {k.description && <div className="text-[11px] text-muted-foreground">{k.description}</div>}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums font-medium">{fmt(k.clubValue)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{fmt(k.benchmarks.topEurope)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{fmt(k.benchmarks.leagueMid)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{fmt(k.benchmarks.leagueWeak)}</td>
                    <td className={`px-5 py-2 text-xs font-medium ${cls}`}>
                      {verdict === "good" ? "Stark" : verdict === "ok" ? "Solide" : "Risiko"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <ClubScoreBreakdown dimension={d} />

      {d.dataPipeline && (
        <SectionCard title="Data Pipeline & Freshness">
          <div className="text-sm space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">Freshness</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                {d.dataPipeline.freshness}
              </span>
            </div>

            {d.dataPipeline.providers && (
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1.5">Provider-Strategie</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {d.dataPipeline.providers.map((p) => {
                    const tone =
                      p.tier === "primary" ? "border-emerald-500/30 bg-emerald-500/5"
                      : p.tier === "secondary" ? "border-amber-500/30 bg-amber-500/5"
                      : "border-border bg-surface-muted";
                    const tierLabel =
                      p.tier === "primary" ? "Primär"
                      : p.tier === "secondary" ? "Sekundär" : "Fallback / Upgrade";
                    return (
                      <div key={p.name} className={`rounded-md border p-2.5 ${tone}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-sm font-medium">{p.name}</div>
                          {p.cost && <div className="text-[11px] tabular-nums text-muted-foreground">{p.cost}</div>}
                        </div>
                        <div className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">{tierLabel}</div>
                        {p.note && <div className="text-[11px] text-muted-foreground mt-1">{p.note}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {d.dataPipeline.tables && (
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Tabellen</div>
                  <div className="flex flex-wrap gap-1">
                    {d.dataPipeline.tables.map(t => (
                      <code key={t} className="text-[11px] bg-surface-muted px-1.5 py-0.5 rounded">{t}</code>
                    ))}
                  </div>
                </div>
              )}
              {d.dataPipeline.views && (
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Aggregat-Views</div>
                  <div className="flex flex-wrap gap-1">
                    {d.dataPipeline.views.map(v => (
                      <code key={v} className="text-[11px] bg-surface-muted px-1.5 py-0.5 rounded">{v}</code>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {d.dataPipeline.notes && (
              <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
                {d.dataPipeline.notes.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            )}
          </div>
        </SectionCard>
      )}

      {d.id === "talent-development" && <AcademyLivePanel />}
      {d.id === "financial-health" && <FinanceLivePanel />}
      {d.id === "medical-performance" && <MedicalLivePanel />}
      {d.id === "transfer-efficiency" && <TransferEfficiencyLivePanel />}
      {d.id === "sporting-performance" && <SportingPerformanceLivePanel />}


      <SectionCard title="Datenquellen & Architektur">
        <div className="text-sm space-y-2">
          <div>
            <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Geplante Quellen</div>
            <ul className="list-disc pl-5 space-y-0.5">
              {d.dataSources.map((s: string) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          {d.suggestedView && (
            <div className="pt-2">
              <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Supabase-View (Empfehlung)</div>
              <code className="text-xs bg-surface-muted px-2 py-1 rounded">supabase.from('{d.suggestedView}').select('*').eq('club_id', clubId)</code>
            </div>
          )}
        </div>
      </SectionCard>

      {d.id === "financial-health" && <FinancePitchDemo />}


    </>
  );
}

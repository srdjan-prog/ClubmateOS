import { useMemo } from "react";
import { SectionCard } from "@/components/shared/Primitives";
import { computeDimensionScore, KPI_WEIGHTS, DIMENSION_WEIGHT_RATIONALE } from "@/lib/club-score";
import type { CockpitDimension } from "@/lib/cockpit-data";

interface Props {
  dimension: CockpitDimension;
}

/**
 * Transparente Aufschlüsselung des Club Scores für eine Dimension.
 * Zeigt: Methodik, KPI-Score (0–100), Gewicht, Beitrag, plus Begründung.
 */
export function ClubScoreBreakdown({ dimension }: Props) {
  const result = useMemo(() => computeDimensionScore(dimension), [dimension]);
  const hasExplicitWeights = Boolean(KPI_WEIGHTS[dimension.id]);

  return (
    <SectionCard title="Club Score — Berechnung & Aufschlüsselung">
      <div className="space-y-4 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-md border border-border bg-surface-muted p-3">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Berechneter Score</div>
            <div className="text-2xl font-semibold tabular-nums">{result.total.toFixed(1)}<span className="text-sm text-muted-foreground"> / 100</span></div>
            <div className="text-[11px] text-muted-foreground mt-1">gewichteter Mittelwert über {result.breakdown.length} KPIs</div>
          </div>
          <div className="rounded-md border border-border p-3">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Hinterlegter Anzeige-Score</div>
            <div className="text-2xl font-semibold tabular-nums">{dimension.clubScore}<span className="text-sm text-muted-foreground"> / 100</span></div>
            <div className="text-[11px] text-muted-foreground mt-1">Demo-Vorgabe (vor Engine-Wiring)</div>
          </div>
          <div className="rounded-md border border-border p-3">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground">Gewichtungs-Modus</div>
            <div className="text-sm font-medium mt-1">{hasExplicitWeights ? "Explizit pro KPI" : "Gleichgewichtet (1/n)"}</div>
            <div className="text-[11px] text-muted-foreground mt-1">Summe Gewichte: {result.weightSum.toFixed(2)}</div>
          </div>
        </div>

        {hasExplicitWeights && DIMENSION_WEIGHT_RATIONALE[dimension.id] && (
          <div className="rounded-md border border-primary/20 bg-primary/5 p-3 text-xs">
            <div className="text-[10px] uppercase tracking-wide text-primary/80 mb-1">Gewichtungs-Logik dieser Dimension</div>
            <p className="text-foreground/90 leading-relaxed">{DIMENSION_WEIGHT_RATIONALE[dimension.id]}</p>
          </div>
        )}

        <details className="rounded-md border border-border bg-surface-muted/40 p-3 text-xs">
          <summary className="cursor-pointer font-medium text-foreground">Methodik (stückweise lineare Normalisierung)</summary>
          <div className="mt-2 space-y-1 text-muted-foreground leading-relaxed">
            <p>Jeder numerische KPI wird gegen drei Anker normalisiert:</p>
            <ul className="list-disc pl-5">
              <li><b>Liga-Schwach → 20</b> (unteres Tabellendrittel)</li>
              <li><b>Liga-Mittel → 55</b> (gesicherter Mittelfeld-Bundesligist)</li>
              <li><b>Top Europa → 85</b> (Top-10–20 EU, regelmäßig CL-Achtelfinale)</li>
            </ul>
            <p>Werte oberhalb Top-Europa werden mit der Steigung des oberen Segments extrapoliert und bei 100 gekappt. <code>higherIsBetter=false</code> spiegelt die Skala. Kategoriale KPIs mappen direkt auf 85/55/20. Der Dimensions-Score ist der gewichtete Mittelwert aller KPI-Scores.</p>
            <p>Ziel der Skala: <b>85 = Top-Europa-Niveau / CL-Achtelfinale</b>. Ein Score &gt; 90 bedeutet, dass der Club die wichtigsten Top-Europa-Schwellen deutlich übertrifft.</p>
          </div>
        </details>

        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-xs">
            <thead className="text-[10px] uppercase tracking-wide text-muted-foreground bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">KPI</th>
                <th className="text-right px-2 py-2 font-medium">Score</th>
                <th className="text-right px-2 py-2 font-medium">Gewicht</th>
                <th className="text-right px-2 py-2 font-medium">Beitrag</th>
                <th className="text-left px-5 py-2 font-medium">Begründung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.breakdown.map((b) => {
                const tone =
                  b.score >= 85 ? "text-emerald-600"
                  : b.score >= 55 ? "text-amber-600"
                  : "text-rose-600";
                return (
                  <tr key={b.key} className="hover:bg-surface-muted/40">
                    <td className="px-5 py-2 font-medium">{b.label}</td>
                    <td className={`px-2 py-2 text-right tabular-nums font-semibold ${tone}`}>{b.score.toFixed(1)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{(b.weight * 100).toFixed(0)}%</td>
                    <td className="px-2 py-2 text-right tabular-nums">{b.contribution.toFixed(2)}</td>
                    <td className="px-5 py-2 text-[11px] text-muted-foreground">{b.rationale}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border bg-surface-muted/60">
                <td className="px-5 py-2 font-medium">Gewichteter Gesamtscore</td>
                <td className="px-2 py-2 text-right tabular-nums font-semibold">{result.total.toFixed(1)}</td>
                <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{(result.weightSum * 100).toFixed(0)}%</td>
                <td className="px-2 py-2 text-right tabular-nums font-semibold">{result.total.toFixed(2)}</td>
                <td className="px-5 py-2 text-[11px] text-muted-foreground">Σ(Score · Gewicht) / Σ(Gewichte)</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </SectionCard>
  );
}

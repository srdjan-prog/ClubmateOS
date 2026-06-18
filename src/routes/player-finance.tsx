import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, MetricCard, PermissionWarning } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";
import { generatePlayerFinance, calculatePlayerPnL, formatEUR } from "@/lib/player-finance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/player-finance")({
  head: () => ({ meta: [
    { title: "Player P&L — FC Bayern OS" },
    { name: "description", content: "Per-player economics: transfer cost amortization, salary, performance bonuses earned, book value, and season ROI." },
  ]}),
  component: PlayerFinancePage,
});

type SortKey = "cost" | "value" | "uplift" | "bonuses" | "salary" | "cpa" | "cpga";

function PlayerFinancePage() {
  const { players, teams, matches } = useStore();
  const [team, setTeam] = useState("all");
  const [sort, setSort] = useState<SortKey>("cost");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    return players
      .filter(p => team === "all" || p.teamId === team)
      .filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(query.toLowerCase()))
      .map(p => {
        const fin = generatePlayerFinance(p);
        const pnl = calculatePlayerPnL(p, fin, matches, teams);
        return { p, fin, pnl };
      });
  }, [players, teams, matches, team, query]);

  const sorted = useMemo(() => {
    const k: Record<SortKey, (r: typeof rows[number]) => number> = {
      cost: r => r.pnl.totalCostSeason,
      value: r => r.pnl.marketValue,
      uplift: r => r.pnl.valueUplift,
      bonuses: r => r.pnl.bonusesEarnedYTD,
      salary: r => r.fin.grossAnnualSalary,
      cpa: r => r.pnl.costPerAppearance,
      cpga: r => r.pnl.costPerGoalContribution,
    };
    return [...rows].sort((a, b) => k[sort](b) - k[sort](a));
  }, [rows, sort]);

  const totals = useMemo(() => rows.reduce(
    (s, r) => ({
      cost: s.cost + r.pnl.totalCostSeason,
      ytd: s.ytd + r.pnl.totalCostYTD,
      salary: s.salary + r.fin.grossAnnualSalary + r.fin.imageRightsAnnual,
      amort: s.amort + r.pnl.amortizationSeason,
      bonuses: s.bonuses + r.pnl.bonusesProjectedSeason,
      bonusesYTD: s.bonusesYTD + r.pnl.bonusesEarnedYTD,
      mv: s.mv + r.pnl.marketValue,
      book: s.book + r.pnl.bookValue,
      uplift: s.uplift + r.pnl.valueUplift,
    }),
    { cost: 0, ytd: 0, salary: 0, amort: 0, bonuses: 0, bonusesYTD: 0, mv: 0, book: 0, uplift: 0 },
  ), [rows]);

  return (
    <>
      <PageHeader
        title="Player P&L"
        description="Per-player economics — transfer cost amortization, salary, performance-linked bonuses, book value, and value uplift driven by sporting outcomes."
      />
      <PermissionWarning message="Player compensation, transfer cost, and P&L figures are restricted to Finance, GM, Sporting Director, and Board roles." />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Total cost (season)" value={formatEUR(totals.cost)} hint={`STD: ${formatEUR(totals.ytd)}`} />
        <MetricCard label="Salary mass" value={formatEUR(totals.salary)} hint={`Amortization ${formatEUR(totals.amort)}`} />
        <MetricCard label="Bonuses earned STD" value={formatEUR(totals.bonusesYTD)} hint={`Projected ${formatEUR(totals.bonuses)}`} />
        <MetricCard label="Squad value uplift" value={formatEUR(totals.uplift)} hint={`MV ${formatEUR(totals.mv)} vs book ${formatEUR(totals.book)}`} />
      </div>

      <SectionCard title="Per-player P&L">
        <div className="flex flex-wrap gap-2 mb-3">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search…" className="flex-1 min-w-[180px] px-3 py-1.5 text-sm rounded-md border border-border bg-surface-muted/40" />
          <select value={team} onChange={e => setTeam(e.target.value)} className="px-2 py-1.5 text-sm rounded-md border border-border bg-surface">
            <option value="all">All teams</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select value={sort} onChange={e => setSort(e.target.value as SortKey)} className="px-2 py-1.5 text-sm rounded-md border border-border bg-surface">
            <option value="cost">Sort: total cost</option>
            <option value="salary">Sort: salary</option>
            <option value="bonuses">Sort: bonuses earned</option>
            <option value="value">Sort: market value</option>
            <option value="uplift">Sort: value uplift</option>
            <option value="cpa">Sort: cost / appearance</option>
            <option value="cpga">Sort: cost / G+A</option>
          </select>
        </div>

        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Player</th>
                <th className="text-left px-2 py-2 font-medium">Team</th>
                <th className="text-left px-2 py-2 font-medium">Acq.</th>
                <th className="text-right px-2 py-2 font-medium">Fee</th>
                <th className="text-right px-2 py-2 font-medium">Salary/yr</th>
                <th className="text-right px-2 py-2 font-medium">Amort STD</th>
                <th className="text-right px-2 py-2 font-medium">Bonus STD</th>
                <th className="text-right px-2 py-2 font-medium">Cost STD</th>
                <th className="text-right px-2 py-2 font-medium">MV</th>
                <th className="text-right px-2 py-2 font-medium">Uplift</th>
                <th className="text-right px-5 py-2 font-medium">€/G+A</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map(({ p, fin, pnl }) => {
                const t = teams.find(x => x.id === p.teamId);
                return (
                  <tr key={p.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-2">
                      <div className="font-medium">{p.firstName} {p.lastName}</div>
                      <div className="text-xs text-muted-foreground">#{p.squadNumber} · {p.position}</div>
                    </td>
                    <td className="px-2 py-2 text-muted-foreground">{t?.name}</td>
                    <td className="px-2 py-2"><StatusPill value={fin.acquisitionType} /></td>
                    <td className="px-2 py-2 text-right tabular-nums">{fin.transferFee ? formatEUR(fin.transferFee) : "—"}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatEUR(fin.grossAnnualSalary)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{formatEUR(pnl.amortizationYTD)}</td>
                    <td className="px-2 py-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400">{formatEUR(pnl.bonusesEarnedYTD)}</td>
                    <td className="px-2 py-2 text-right tabular-nums font-semibold">{formatEUR(pnl.totalCostYTD)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{formatEUR(pnl.marketValue)}</td>
                    <td className={cn("px-2 py-2 text-right tabular-nums font-medium", pnl.valueUplift >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>{formatEUR(pnl.valueUplift)}</td>
                    <td className="px-5 py-2 text-right tabular-nums text-muted-foreground">{formatEUR(pnl.costPerGoalContribution)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

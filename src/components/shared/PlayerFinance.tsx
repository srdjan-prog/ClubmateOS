import { useMemo } from "react";
import type { Player } from "@/lib/types";
import { useStore } from "@/lib/store";
import {
  generatePlayerFinance, calculatePlayerPnL, formatEUR,
} from "@/lib/player-finance";
import { SectionCard, MetricCard, PermissionWarning } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { TrendingUp, TrendingDown, Wallet, Coins, Receipt } from "lucide-react";
import { cn } from "@/lib/utils";

export function PlayerFinanceSection({ player }: { player: Player }) {
  const { matches, teams } = useStore();
  const fin = useMemo(() => generatePlayerFinance(player), [player]);
  const pnl = useMemo(() => calculatePlayerPnL(player, fin, matches, teams), [player, fin, matches, teams]);

  const roiPositive = pnl.valueUplift >= 0;

  return (
    <div className="space-y-4">
      <PermissionWarning message="Compensation, transfer cost, and P&L are restricted to Finance, GM, Sporting Director, and Board." />

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          label="Acquisition"
          value={fin.acquisitionType === "transfer" ? formatEUR(fin.transferFee) : fin.acquisitionType === "free" ? "Free" : fin.acquisitionType === "academy" ? "Academy" : "Loan"}
          hint={`${fin.acquisitionType === "transfer" ? "Transfer fee" : "No fee"} · ${new Date(fin.acquiredOn).getFullYear()}`}
          icon={<Receipt className="h-4 w-4" />}
        />
        <MetricCard
          label="Gross salary / yr"
          value={formatEUR(fin.grossAnnualSalary)}
          hint={fin.imageRightsAnnual > 0 ? `+ ${formatEUR(fin.imageRightsAnnual)} image rights` : "No image rights"}
          icon={<Wallet className="h-4 w-4" />}
        />
        <MetricCard
          label="Cost STD"
          value={formatEUR(pnl.totalCostYTD)}
          hint={`Projected season: ${formatEUR(pnl.totalCostSeason)}`}
          icon={<Coins className="h-4 w-4" />}
        />
        <MetricCard
          label="Value uplift"
          value={formatEUR(pnl.valueUplift)}
          trend={{ value: roiPositive ? "+ ROI" : "− ROI", positive: roiPositive }}
          hint={`MV ${formatEUR(pnl.marketValue)} · Book ${formatEUR(pnl.bookValue)}`}
          icon={roiPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
        />
      </div>

      <SectionCard title="Contract economics">
        <dl className="grid grid-cols-2 md:grid-cols-3 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Acquired</dt><dd className="md:col-span-2">{new Date(fin.acquiredOn).toLocaleDateString()} · {fin.acquisitionType}</dd>
          <dt className="text-muted-foreground">Contract</dt><dd className="md:col-span-2">{fin.contractStart} → {fin.contractEnd}</dd>
          <dt className="text-muted-foreground">Transfer fee</dt><dd className="md:col-span-2 tabular-nums">{formatEUR(fin.transferFee)}</dd>
          <dt className="text-muted-foreground">Sign-on bonus</dt><dd className="md:col-span-2 tabular-nums">{formatEUR(fin.signOnBonus)}</dd>
          <dt className="text-muted-foreground">Agent fee</dt><dd className="md:col-span-2 tabular-nums">{formatEUR(fin.agentFeeOnSigning)}</dd>
          <dt className="text-muted-foreground">Loyalty / yr</dt><dd className="md:col-span-2 tabular-nums">{formatEUR(fin.loyaltyBonusAnnual)}</dd>
          <dt className="text-muted-foreground">Sell-on owed</dt><dd className="md:col-span-2">{fin.sellOnPct ? `${fin.sellOnPct}% to selling club` : "—"}</dd>
          <dt className="text-muted-foreground">Release clause</dt><dd className="md:col-span-2 tabular-nums">{fin.releaseClause ? formatEUR(fin.releaseClause) : "—"}</dd>
        </dl>
      </SectionCard>

      <SectionCard title="Season P&L (cost composition)">
        <CostBar
          rows={[
            { label: "Amortization", amount: pnl.amortizationYTD, color: "bg-indigo-500" },
            { label: "Salary + image rights", amount: pnl.salaryYTD, color: "bg-sky-500" },
            { label: "Bonuses earned", amount: pnl.bonusesEarnedYTD, color: "bg-emerald-500" },
          ]}
        />
        <div className="grid grid-cols-3 gap-3 text-sm mt-4">
          <div>
            <div className="text-muted-foreground text-xs">Cost / appearance</div>
            <div className="font-semibold tabular-nums">{formatEUR(pnl.costPerAppearance)}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-xs">Cost / G+A</div>
            <div className="font-semibold tabular-nums">{formatEUR(pnl.costPerGoalContribution)}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-xs">Bonus projection</div>
            <div className="font-semibold tabular-nums">{formatEUR(pnl.bonusesProjectedSeason)}</div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Bonus schedule — performance triggers">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Trigger</th>
                <th className="text-right px-2 py-2 font-medium">Unit €</th>
                <th className="text-right px-2 py-2 font-medium">Units YTD</th>
                <th className="text-right px-2 py-2 font-medium">Earned YTD</th>
                <th className="text-left px-5 py-2 font-medium">Cap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pnl.earned.map(b => {
                const rule = fin.bonusRules.find(r => r.id === b.ruleId);
                return (
                  <tr key={b.ruleId}>
                    <td className="px-5 py-2">
                      <div className="font-medium">{b.label}</div>
                      <div className="text-xs text-muted-foreground">{b.trigger.replace(/_/g, " ")}</div>
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{formatEUR(rule?.unitAmount ?? 0)}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{b.units}</td>
                    <td className={cn("px-2 py-2 text-right tabular-nums font-medium", b.earned > 0 && "text-emerald-600 dark:text-emerald-400")}>{formatEUR(b.earned)}</td>
                    <td className="px-5 py-2">{rule?.cap ? <StatusPill value={b.capped ? "capped" : "ok"} /> : <span className="text-xs text-muted-foreground">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

function CostBar({ rows }: { rows: { label: string; amount: number; color: string }[] }) {
  const total = Math.max(1, rows.reduce((s, r) => s + r.amount, 0));
  return (
    <div className="space-y-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-muted">
        {rows.map(r => (
          <div key={r.label} className={cn(r.color)} style={{ width: `${(r.amount / total) * 100}%` }} title={`${r.label}: ${formatEUR(r.amount)}`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3 text-xs">
        {rows.map(r => (
          <div key={r.label} className="flex items-center gap-2">
            <span className={cn("h-2 w-2 rounded-full", r.color)} />
            <span className="text-muted-foreground">{r.label}</span>
            <span className="ml-auto tabular-nums font-medium">{formatEUR(r.amount)}</span>
          </div>
        ))}
      </div>
      <div className="text-xs text-muted-foreground pt-1 border-t border-border">Total season-to-date: <span className="font-semibold text-foreground">{formatEUR(total)}</span></div>
    </div>
  );
}

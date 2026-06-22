import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import {
  useAllContractDetails,
  emptyContractDetails,
  jlpTiersUnlocked,
  jlpPayout,
  JLP_TIERS,
} from "@/lib/contract-details";
import { TrendingUp, PiggyBank, Sparkles, RotateCcw, Wallet, Check } from "lucide-react";

type Plan = Record<string, { addStarts: number; addSubs: number }>;
const PLAN_KEY = "jlp-planner-v1";

const fmt = (n: number) => `€ ${Math.round(n).toLocaleString("de-DE")}`;

function readPlan(): Plan {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(PLAN_KEY) || "{}"); } catch { return {}; }
}

function writePlan(p: Plan) {
  localStorage.setItem(PLAN_KEY, JSON.stringify(p));
}

function clonePlan(p: Plan): Plan {
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v }]));
}

export function JlpPlannerPage() {
  const { contracts } = useStore();
  const all = useAllContractDetails();
  const playerContracts = useMemo(() => contracts.filter(c => c.personType === "player"), [contracts]);

  const [plan, setPlan] = useState<Plan>(() => readPlan());
  const [draft, setDraft] = useState<Plan>(() => clonePlan(readPlan()));

  useEffect(() => { writePlan(plan); }, [plan]);

  const rows = useMemo(() => {
    return playerContracts.map(c => {
      const d = { ...emptyContractDetails(), ...(all[c.id] ?? {}) };
      const currentGames = (d.starts || 0) + 0.5 * (d.subAppearances || 0);
      const p = plan[c.id] ?? { addStarts: 0, addSubs: 0 };
      const plannedGames = currentGames + (p.addStarts || 0) + 0.5 * (p.addSubs || 0);
      const tiers = jlpTiersUnlocked(plannedGames, d.jlpTierGames);
      const payout = jlpPayout(d.jlp, plannedGames, d.jlpTierGames);
      const maxPayout = d.jlp || 0;
      const nextThresholdIdx = tiers < JLP_TIERS ? tiers : -1;
      const nextThreshold = nextThresholdIdx >= 0 ? d.jlpTierGames[nextThresholdIdx] : null;
      const gamesToNext = nextThreshold != null ? Math.max(0, nextThreshold - plannedGames) : 0;
      return {
        id: c.id, name: c.personName,
        jlpMax: maxPayout,
        currentGames,
        addStarts: p.addStarts,
        addSubs: p.addSubs,
        plannedGames,
        tierGames: d.jlpTierGames,
        tiers,
        payout,
        savings: maxPayout - payout,
        nextThreshold,
        gamesToNext,
      };
    });
  }, [all, playerContracts, plan]);

  const totals = useMemo(() => {
    return rows.reduce((acc, r) => {
      acc.maxJlp += r.jlpMax;
      acc.projected += r.payout;
      acc.savings += r.savings;
      return acc;
    }, { maxJlp: 0, projected: 0, savings: 0 });
  }, [rows]);

  const setDraftRow = (id: string, patch: Partial<{ addStarts: number; addSubs: number }>) => {
    setDraft(prev => ({
      ...prev,
      [id]: { ...(prev[id] || { addStarts: 0, addSubs: 0 }), ...patch },
    }));
  };

  const applyRow = (id: string) => {
    const rowDraft = draft[id] ?? { addStarts: 0, addSubs: 0 };
    setPlan(prev => ({
      ...prev,
      [id]: { addStarts: rowDraft.addStarts || 0, addSubs: rowDraft.addSubs || 0 },
    }));
  };

  const resetAll = () => {
    setPlan({});
    setDraft({});
  };

  const playMax = () => {
    const next: Plan = {};
    rows.forEach(r => {
      const max5 = r.tierGames[JLP_TIERS - 1] || 0;
      const needed = Math.max(0, max5 - r.currentGames);
      next[r.id] = { addStarts: Math.ceil(needed), addSubs: 0 };
    });
    setPlan(next);
    setDraft(clonePlan(next));
  };

  return (
    <>
      <PageHeader
        title="JLP Planner"
        description="Plan remaining player appearances and see in real time how JLP payouts change. Adjust extra starts and sub appearances per player, then press Update to forecast tier unlocks and savings for the rest of the season."
        actions={
          <div className="flex items-center gap-2">
            <button onClick={resetAll} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground hover:bg-surface-muted">
              <RotateCcw className="h-3.5 w-3.5" /> Reset plan
            </button>
            <button onClick={playMax} className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-3 py-1.5 text-xs hover:opacity-90">
              <Sparkles className="h-3.5 w-3.5" /> Plan max tier for all
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="col-span-2 rounded-2xl border border-border bg-gradient-to-br from-primary/5 to-surface p-6 flex flex-col justify-between shadow-card">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Wallet className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Projected JLP payout</span>
          </div>
          <div className="text-3xl font-bold text-foreground tabular-nums mt-3">{fmt(totals.projected)}</div>
          <div className="mt-2 text-xs text-muted-foreground">Sum across all players based on the current plan</div>
        </div>
        <MetricCard label="Max JLP (all players)" value={fmt(totals.maxJlp)} icon={<TrendingUp className="h-4 w-4" />} hint="If every player hits tier 5" />
        <MetricCard label="Savings vs. max" value={fmt(totals.savings)} icon={<PiggyBank className="h-4 w-4" />} hint="Amount saved by not maxing every tier" />
      </div>

      <SectionCard
        title="Per-player JLP plan"
        description={`JLP unlocks in 5 equal tiers (${100 / JLP_TIERS}% each). Type the additional starts / sub appearances you plan to give each player, then press Update to see the forecast.`}
      >
        <div className="overflow-x-auto -mx-5 mt-4">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Player</th>
                <th className="text-right px-2 py-2 font-medium">Max JLP</th>
                <th className="text-right px-2 py-2 font-medium">Games so far</th>
                <th className="text-center px-2 py-2 font-medium">+ Starts</th>
                <th className="text-center px-2 py-2 font-medium">+ Subs</th>
                <th className="text-center px-2 py-2 font-medium"></th>
                <th className="text-right px-2 py-2 font-medium">Planned total</th>
                <th className="text-center px-2 py-2 font-medium">Tiers</th>
                <th className="text-right px-2 py-2 font-medium">Projected payout</th>
                <th className="text-right px-5 py-2 font-medium">Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(r => {
                const d = draft[r.id] ?? { addStarts: 0, addSubs: 0 };
                const changed = d.addStarts !== (r.addStarts || 0) || d.addSubs !== (r.addSubs || 0);
                return (
                  <tr key={r.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-2 font-medium">
                      <Link to="/contracts/$contractId" params={{ contractId: r.id }} className="text-primary hover:underline">
                        {r.name}
                      </Link>
                      {r.nextThreshold != null && r.gamesToNext > 0 && (
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {r.gamesToNext.toFixed(1)} games to tier {r.tiers + 1} ({r.nextThreshold})
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2 tabular-nums text-right text-muted-foreground">{fmt(r.jlpMax)}</td>
                    <td className="px-2 py-2 tabular-nums text-right">{r.currentGames.toFixed(1)}</td>
                    <td className="px-2 py-2 text-center">
                      <input
                        type="number" min={0} value={d.addStarts}
                        onChange={e => setDraftRow(r.id, { addStarts: Math.max(0, parseInt(e.target.value) || 0) })}
                        className="w-16 rounded-md border border-border bg-surface px-2 py-1 text-center text-sm tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <input
                        type="number" min={0} value={d.addSubs}
                        onChange={e => setDraftRow(r.id, { addSubs: Math.max(0, parseInt(e.target.value) || 0) })}
                        className="w-16 rounded-md border border-border bg-surface px-2 py-1 text-center text-sm tabular-nums focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <button
                        onClick={() => applyRow(r.id)}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          changed
                            ? "bg-primary text-primary-foreground hover:opacity-90"
                            : "bg-surface-muted text-muted-foreground cursor-default"
                        }`}
                        disabled={!changed}
                      >
                        <Check className="h-3 w-3" /> Update
                      </button>
                    </td>
                    <td className="px-2 py-2 tabular-nums text-right font-medium">{r.plannedGames.toFixed(1)}</td>
                    <td className="px-2 py-2">
                      <div className="flex items-center justify-center gap-1">
                        {Array.from({ length: JLP_TIERS }).map((_, i) => (
                          <span key={i} className={`h-2 w-4 rounded-sm ${i < r.tiers ? "bg-primary" : "bg-surface-muted border border-border"}`} title={`Tier ${i + 1}: ${r.tierGames[i]} games`} />
                        ))}
                        <span className="ml-1 text-xs text-muted-foreground tabular-nums">{r.tiers}/{JLP_TIERS}</span>
                      </div>
                    </td>
                    <td className="px-2 py-2 tabular-nums text-right font-medium">{fmt(r.payout)}</td>
                    <td className="px-5 py-2 tabular-nums text-right text-emerald-600">{r.savings > 0 ? fmt(r.savings) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border bg-surface-muted/40 font-medium">
                <td className="px-5 py-2">Total</td>
                <td className="px-2 py-2 tabular-nums text-right">{fmt(totals.maxJlp)}</td>
                <td colSpan={6}></td>
                <td className="px-2 py-2 tabular-nums text-right">{fmt(totals.projected)}</td>
                <td className="px-5 py-2 tabular-nums text-right text-emerald-600">{fmt(totals.savings)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

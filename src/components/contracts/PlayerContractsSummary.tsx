import { MetricCard } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { useAllContractDetails, emptyContractDetails, type ContractDetails, type TitelPraemie } from "@/lib/contract-details";
import { Wallet, TrendingUp, Trophy, CalendarDays, PiggyBank, BarChart3, Target, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const CL_ORDER = ["achtelfinale", "viertelfinale", "halbfinale", "finale", "sieg"] as const;
const OTHER_TITLE_KEYS: (keyof TitelPraemie)[] = ["meisterschaft", "pokal", "deutscherSupercup", "worldCup", "europaLeague", "uefaSuperCup"];
const BUDGET_KEY = "player-contracts-max-budget-v1";



function computePlayerTotals(d: ContractDetails) {
  const clb = d.championsLeagueBonus;
  const cla = d.championsLeagueAchieved;
  const tp = d.titelPraemie;
  const tpa = d.titelPraemieAchieved;
  const pick = (amt: number, ok: boolean) => (ok ? amt || 0 : 0);

  const clStagesMax = (clb.achtelfinale || 0) + (clb.viertelfinale || 0) + (clb.halbfinale || 0) + (clb.finale || 0);
  const clWinMax = Math.max(clb.sieg || 0, tp.championsLeague || 0);
  const otherTitlesMax = (tp.meisterschaft || 0) + (tp.pokal || 0) + (tp.deutscherSupercup || 0) + (tp.worldCup || 0) + (tp.europaLeague || 0) + (tp.uefaSuperCup || 0);
  const bonusesMax = clStagesMax + clWinMax + otherTitlesMax;

  const clStagesSTD = pick(clb.achtelfinale, cla.achtelfinale) + pick(clb.viertelfinale, cla.viertelfinale) + pick(clb.halbfinale, cla.halbfinale) + pick(clb.finale, cla.finale);
  const clWinSTD = Math.max(pick(clb.sieg, cla.sieg), pick(tp.championsLeague, tpa.championsLeague));
  const otherTitlesSTD = pick(tp.meisterschaft, tpa.meisterschaft) + pick(tp.pokal, tpa.pokal) + pick(tp.deutscherSupercup, tpa.deutscherSupercup) + pick(tp.worldCup, tpa.worldCup) + pick(tp.europaLeague, tpa.europaLeague) + pick(tp.uefaSuperCup, tpa.uefaSuperCup);
  const bonusesToDate = clStagesSTD + clWinSTD + otherTitlesSTD;

  let eliminated = false;
  let clProjected = 0;
  for (let i = 0; i < CL_ORDER.length; i++) {
    const k = CL_ORDER[i];
    const amt = k === "sieg" ? Math.max(clb.sieg || 0, tp.championsLeague || 0) : (clb[k] || 0);
    const achieved = k === "sieg" ? (cla.sieg || tpa.championsLeague) : cla[k];
    if (achieved) {
      clProjected += amt;
    } else if (!eliminated) {
      const priorAchieved = CL_ORDER.slice(0, i).some(p => cla[p]);
      if (priorAchieved) eliminated = true;
      else clProjected += amt;
    }
  }
  const bonusesProjected = clProjected + otherTitlesMax;

  // Bonuses saved: trophy bonuses that are off the table (toggled no / eliminated).
  let clSaved = 0;
  let elim = false;
  for (let i = 0; i < CL_ORDER.length; i++) {
    const k = CL_ORDER[i];
    const amt = k === "sieg" ? Math.max(clb.sieg || 0, tp.championsLeague || 0) : (clb[k] || 0);
    const achieved = k === "sieg" ? (cla.sieg || tpa.championsLeague) : cla[k];
    if (!achieved) {
      const priorAchieved = CL_ORDER.slice(0, i).some(p => cla[p]);
      if (priorAchieved) elim = true;
      if (elim) clSaved += amt;
    }
  }
  const otherTitlesSaved = OTHER_TITLE_KEYS.reduce((s, k) => s + (!tpa[k] ? (tp[k] || 0) : 0), 0);
  const bonusesSaved = clSaved + otherTitlesSaved;

  const extraFeesTotal = d.extraFees.reduce((s, f) => s + (f.amount || 0), 0);
  const maxTotal = (d.yearlySalary || 0) + (d.jlp || 0) + bonusesMax + (d.signingFee || 0) + (d.agentSigningFee || 0) + (d.agentFee || 0) + extraFeesTotal;

  return {
    grundgehalt: d.yearlySalary || 0,
    jlpMax: d.jlp || 0,
    agentFee: d.agentFee || 0,
    bonusesMax, bonusesToDate, bonusesProjected, bonusesSaved, maxTotal,
  };
}


const fmt = (n: number) => `€ ${Math.round(n).toLocaleString("de-DE")}`;


export function PlayerContractsSummary() {
  const { contracts } = useStore();
  const all = useAllContractDetails();
  const playerContracts = useMemo(() => contracts.filter(c => c.personType === "player"), [contracts]);

  const [budgetStr, setBudgetStr] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(BUDGET_KEY) || "";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(BUDGET_KEY, budgetStr);
    }
  }, [budgetStr]);

  const budget = parseFloat(budgetStr) || 0;

  const { totals } = useMemo(() => {
    const init = {
      grundgehalt: 0, jlpMax: 0, agentFees: 0, bonusesMax: 0, bonusesToDate: 0, bonusesProjected: 0, bonusesSaved: 0,
      maxTotal: 0,
    };
    const rows = playerContracts.map(c => {
      const d = { ...emptyContractDetails(), ...(all[c.id] ?? {}) };
      const t = computePlayerTotals(d);
      return {
        id: c.id,
        name: c.personName,
        end: d.endDate || c.end,
        ...t,
      };
    });
    const totals = rows.reduce((acc, r) => {
      acc.grundgehalt += r.grundgehalt;
      acc.jlpMax += r.jlpMax;
      acc.agentFees += r.agentFee;
      acc.bonusesMax += r.bonusesMax;
      acc.bonusesToDate += r.bonusesToDate;
      acc.bonusesProjected += r.bonusesProjected;
      acc.bonusesSaved += r.bonusesSaved;
      acc.maxTotal += r.maxTotal;
      return acc;
    }, init);
    return { totals, rows };
  }, [all, playerContracts]);


  // Total yearly cost = salaries + JLP + agent fees (fixed recurring costs)
  const totalYearlyCost = totals.grundgehalt + totals.jlpMax + totals.agentFees;
  const remaining = budget - totalYearlyCost;
  const overBudget = budget > 0 && remaining < 0;
  const pct = budget > 0 ? Math.min(100, (totalYearlyCost / budget) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <div className="col-span-2 md:col-span-2 lg:col-span-2 rounded-2xl border border-border bg-gradient-to-br from-primary/5 to-surface p-6 flex flex-col justify-between shadow-card">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Wallet className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Max salary</span>
          </div>
          <div className="text-3xl font-bold text-foreground tabular-nums mt-3">{fmt(totals.maxTotal)}</div>
          <div className="mt-2 text-xs text-muted-foreground">All-in maximum if every bonus and win is reached</div>
        </div>
        <MetricCard label="Grundgehälter" value={fmt(totals.grundgehalt)} icon={<PiggyBank className="h-4 w-4" />} hint="Base salaries only, no bonuses" />
        <MetricCard label="JLPs (max)" value={fmt(totals.jlpMax)} icon={<TrendingUp className="h-4 w-4" />} hint="Max achievable JLP per player" />
        <MetricCard label="All bonuses (max)" value={fmt(totals.bonusesMax)} icon={<Trophy className="h-4 w-4" />} hint="Maximum possible bonuses" />
        <MetricCard label="Bonuses to date" value={fmt(totals.bonusesToDate)} icon={<CalendarDays className="h-4 w-4" />} hint="Already achieved and paid" />
        <MetricCard label="Projected bonuses" value={fmt(totals.bonusesProjected)} icon={<BarChart3 className="h-4 w-4" />} hint="Season projection based on current progress" />
        <MetricCard label="Bonuses saved" value={fmt(totals.bonusesSaved)} icon={<ShieldCheck className="h-4 w-4" />} hint="Trophy bonuses no longer payable (toggled no / eliminated)" />
      </div>


      {/* Budget overview */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Target className="h-4 w-4" />
              <span className="text-xs font-medium uppercase tracking-wider">Budget overview</span>
            </div>
            <div className="mt-2 text-sm text-muted-foreground">
              Total fixed yearly costs = base salaries + JLPs + agent fees across all players.
            </div>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Max yearly budget (€)</span>
            <input
              type="number"
              value={budgetStr}
              onChange={(e) => setBudgetStr(e.target.value)}
              placeholder="e.g. 300000000"
              className="w-56 px-3 py-1.5 text-sm rounded-md border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary/30 tabular-nums"
            />
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Total yearly cost</div>
            <div className="text-2xl font-semibold tabular-nums mt-1">{fmt(totalYearlyCost)}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Max budget</div>
            <div className="text-2xl font-semibold tabular-nums mt-1">{budget > 0 ? fmt(budget) : "—"}</div>
          </div>
          <div className="rounded-xl border border-border bg-surface-muted/40 p-4">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">{overBudget ? "Over budget" : "Headroom"}</div>
            <div className={`text-2xl font-semibold tabular-nums mt-1 ${overBudget ? "text-rose-600" : "text-emerald-600"}`}>
              {budget > 0 ? `${overBudget ? "" : "+"}${fmt(remaining)}` : "—"}
            </div>
          </div>
        </div>

        {budget > 0 && (
          <div className="mt-4">
            <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
              <div
                className={`h-full transition-all ${overBudget ? "bg-rose-500" : pct > 85 ? "bg-amber-500" : "bg-emerald-500"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground tabular-nums">
              {pct.toFixed(1)}% of budget used
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

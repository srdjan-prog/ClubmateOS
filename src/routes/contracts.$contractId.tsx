import { cn } from "@/lib/utils";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, useEffect, createContext, useContext } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { ArrowLeft, Plus, Trash2, Save, Lock, LockOpen, RefreshCw } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useStore } from "@/lib/store";
import {
  useContractDetails, contractLengthLabel, contractMonths,
  JLP_TIERS, JLP_TIER_PERCENT, jlpPayout, jlpTiersUnlocked,
  currentSeasonKey, seasonRange, seasonsBetween, getSeasonAppearances, getSeasonGoals, getSeasonAssists,
  type ContractDetails, type ContractType,
} from "@/lib/contract-details";
import { useKrankgeschrieben } from "@/lib/krankgeschrieben";
import { useServerFn } from "@tanstack/react-start";
import { fetchPlayerAppearances } from "@/lib/player-appearances.functions";
import { toast } from "@/components/shared/Dialog";



export const Route = createFileRoute("/contracts/$contractId")({
  head: () => ({ meta: [{ title: "Contract details — FC Bayern OS" }] }),
  component: ContractDetailPage,
});

function ContractDetailPage() {
  const { contractId } = Route.useParams();
  const { contracts } = useStore();
  const contract = contracts.find(c => c.id === contractId);
  const { details, save, startNew, selectEntry, deleteEntry, activeId, entries } = useContractDetails(contractId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [draft, setDraft] = useState<ContractDetails>(details);
  const [dirty, setDirty] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [unsavedOpen, setUnsavedOpen] = useState(false);
  const [showHighlights, setShowHighlights] = useState(false);
  // Snapshot of the draft at the moment the user clicked "Show me changes".
  // Highlights are computed against this frozen snapshot so subsequent typing
  // does NOT add or remove highlights.
  const [frozenDraft, setFrozenDraft] = useState<ContractDetails | null>(null);
  const navigate = useNavigate();
  const syncAppearances = useServerFn(fetchPlayerAppearances);

  useEffect(() => { setDraft(details); setDirty(false); setShowHighlights(false); setFrozenDraft(null); }, [details]);

  // Source of truth for highlight comparisons: frozen snapshot if active, else current draft.
  const snap = (showHighlights && frozenDraft) ? frozenDraft : draft;

  // Per-field change detection: only highlights when the user explicitly opts in
  // via the "Show me changes" button. Compared against the frozen snapshot.
  const chg = (a: unknown, b: unknown): boolean => {
    if (!showHighlights) return false;
    try { return JSON.stringify(a) !== JSON.stringify(b); } catch { return a !== b; }
  };
  const yellowBorder = "border-yellow-400 ring-1 ring-yellow-400 focus-visible:ring-yellow-400";

  useEffect(() => {
    Object.entries(details.fieldLocks || {}).forEach(([lockKey, locked]) => {
      if (locked) writeLock(lockKey, true);
    });
  }, [details.fieldLocks]);

  const length = useMemo(() => contractLengthLabel(draft.startDate, draft.endDate), [draft.startDate, draft.endDate]);

  // --- Season-aware appearance tracking ---
  const curSeason = currentSeasonKey();
  const [viewSeason, setViewSeason] = useState<string>(curSeason);
  const seasonList = useMemo(() => {
    const fromContract = seasonsBetween(draft.startDate, draft.endDate || "");
    const fromMap = Object.keys(draft.appearancesBySeason || {});
    const merged = Array.from(new Set([curSeason, ...fromContract, ...fromMap]));
    return merged.sort().reverse();
  }, [draft.startDate, draft.endDate, draft.appearancesBySeason, curSeason]);

  // Ensure viewSeason exists in the dropdown options.
  useEffect(() => {
    if (!seasonList.includes(viewSeason)) setViewSeason(curSeason);
  }, [seasonList, viewSeason, curSeason]);

  const viewAppearances = getSeasonAppearances(draft, viewSeason);
  const viewGoals = getSeasonGoals(draft, viewSeason);
  const viewAssists = getSeasonAssists(draft, viewSeason);
  // Snapshot equivalents (frozen at "Show me changes" click time) used only for highlight comparison.
  const snapAppearances = getSeasonAppearances(snap, viewSeason);
  const snapGoals = getSeasonGoals(snap, viewSeason);
  const snapAssists = getSeasonAssists(snap, viewSeason);

  const setSeasonAppearances = (key: string, starts: number, subs: number) => {
    setDraft((d) => {
      const map = { ...(d.appearancesBySeason || {}) };
      map[key] = { starts, subAppearances: subs };
      const isCurrent = key === curSeason;
      return {
        ...d,
        appearancesBySeason: map,
        // Keep top-level fields mirroring the CURRENT season (used by season-to-date calc).
        starts: isCurrent ? starts : (d.starts || 0),
        subAppearances: isCurrent ? subs : (d.subAppearances || 0),
        gamesPlayed: isCurrent ? starts + subs * 0.5 : (d.gamesPlayed || 0),
      };
    });
    setDirty(true);
  };

  const setSeasonGoals = (key: string, n: number) => {
    setDraft((d) => ({ ...d, goalsBySeason: { ...(d.goalsBySeason || {}), [key]: Math.max(0, n) } }));
    setDirty(true);
  };
  const setSeasonAssists = (key: string, n: number) => {
    setDraft((d) => ({ ...d, assistsBySeason: { ...(d.assistsBySeason || {}), [key]: Math.max(0, n) } }));
    setDirty(true);
  };

  const update = <K extends keyof ContractDetails>(k: K, v: ContractDetails[K]) => {
    setDraft(d => ({ ...d, [k]: v })); setDirty(true);
  };

  const setFieldLock = (lockKey: string, locked: boolean) => {
    setDraft((d) => ({
      ...d,
      fieldLocks: locked
        ? { ...(d.fieldLocks || {}), [lockKey]: true }
        : Object.fromEntries(Object.entries(d.fieldLocks || {}).filter(([key]) => key !== lockKey)),
    }));
    setDirty(true);
  };

  const saveDraft = () => {
    const persistedLocks = Object.fromEntries(
      Object.entries(readLocks()).filter(([key, locked]) => locked && key.includes(`:${contractId}`)),
    );
    setDraft(d => {
      const next = { ...d, fieldLocks: persistedLocks };
      save(next);
      return next;
    });
    setDirty(false);
    setShowHighlights(false);
    setFrozenDraft(null);
  };

  // Auto-save whenever a lock toggles, so user changes can't be lost on a crash/close.
  const autoSaveOnLockToggle = () => { saveDraft(); };

  const handleBack = () => {
    if (dirty) setUnsavedOpen(true);
    else navigate({ to: "/contracts" });
  };

  const handleAutoSync = async () => {
    if (!contract?.personName) return;
    setSyncing(true);
    try {
      const r = await syncAppearances({ data: { playerName: contract.personName } });
      const starts = r.starts || 0;
      const subs = r.subs || 0;
      const goals = r.goals || 0;
      const assists = r.assists || 0;
      // Sync writes to the currently-viewed season (typically the current season).
      setSeasonAppearances(viewSeason, starts, subs);
      setSeasonGoals(viewSeason, goals);
      setSeasonAssists(viewSeason, assists);
      if (r.error) toast(`Synced (${r.matchesChecked} matches) — ${r.error}`, "danger");
      else if (starts + subs === 0) toast(`No appearances found for ${contract.personName} in ${r.matchesChecked} matches (${r.source}). Edit manually.`, "warning");
      else toast(`Synced ${viewSeason} from ${r.source}: ${starts} starts · ${subs} subs · ${goals} G · ${assists} A`, "success");
    } catch (e) {
      toast(`Sync failed: ${e instanceof Error ? e.message : "unknown error"}`, "danger");
    } finally {
      setSyncing(false);
    }
  };

  if (!contract) {
    return (
      <>
        <PageHeader title="Contract not found" />
        <Link to="/contracts" className="text-sm text-primary underline">Back to contracts</Link>
      </>
    );
  }

  const dropdownValue = activeId ?? "__new__";
  const formatEntryLabel = (e: typeof entries[number]) => {
    const d = e.details;
    const range = d.startDate && d.endDate
      ? `${d.startDate} → ${d.endDate}`
      : new Date(e.savedAt).toLocaleDateString();
    return `${range}${d.contractType ? ` · ${d.contractType}` : ""}`;
  };

  return (
    <ContractIdContext.Provider value={contractId}>
      <ContractLockContext.Provider value={{ locks: draft.fieldLocks || {}, setLock: setFieldLock, onLockToggle: autoSaveOnLockToggle }}>
        <>
        <PageHeader
        title={contract.personName}
        eyebrow="Contract details"
        description={`${contract.personType} · ${draft.contractType || contract.type}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={dropdownValue}
              onValueChange={(v) => { if (v === "__new__") startNew(); else selectEntry(v); }}
            >
              <SelectTrigger className="h-9 w-[260px] text-sm">
                <SelectValue placeholder="New contract" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__new__">+ New contract</SelectItem>
                {entries.map(e => (
                  <SelectItem key={e.id} value={e.id}>{formatEntryLabel(e)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-1" />Back
            </Button>
            <Button size="sm" onClick={saveDraft} disabled={!dirty}>
              <Save className="h-4 w-4 mr-1" />Save
            </Button>
          </div>
        }
      />





      <LockableSectionCard title="Contract" sectionKey="contract" contractId={contractId}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-1">
          <Field label="Type">
            <Select value={draft.contractType} onValueChange={(v) => update("contractType", v as ContractType)}>
              <SelectTrigger className={cn(chg(snap.contractType, details.contractType) && yellowBorder)}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Profivertrag">Profivertrag</SelectItem>
                <SelectItem value="Leihe">Leihe (lent player)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Start date">
            <Input type="date" value={draft.startDate} onChange={(e) => update("startDate", e.target.value)} className={cn(chg(snap.startDate, details.startDate) && yellowBorder)} />
          </Field>
          <Field label="End date">
            <Input type="date" value={draft.endDate} onChange={(e) => update("endDate", e.target.value)} className={cn(chg(snap.endDate, details.endDate) && yellowBorder)} />
          </Field>
          <Field label="Length">
            <div className="h-9 flex items-center px-3 rounded-md border border-input bg-surface-muted text-sm tabular-nums">{length}</div>
          </Field>
        </div>

        {/* Loans — lend our player out, or borrow a player from another club */}
        <div className="mt-6 pt-5 border-t border-border space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-medium text-foreground">Loans</h4>
              <p className="text-xs text-muted-foreground">Add a loan period if the player is lent to another club, or borrowed from another club. Fees are income (lent out) or cost (borrowed in).</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => {
              const next = [...(draft.loans || []), { id: crypto.randomUUID(), direction: "out" as const, club: "", startDate: "", endDate: "", fee: 0 }];
              update("loans", next);
            }}><Plus className="h-4 w-4 mr-1" />Add loan</Button>
          </div>

          {(!draft.loans || draft.loans.length === 0) && (
            <div className="text-sm text-muted-foreground">No loan periods yet.</div>
          )}

          {(draft.loans || []).map((l, i) => {
            const updateLoan = (patch: Partial<typeof l>) => {
              const next = [...(draft.loans || [])];
              next[i] = { ...l, ...patch };
              update("loans", next);
            };
            return (
            
              <div key={l.id} className="rounded-md border border-input bg-surface-muted/40 p-3 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-[180px_1fr_160px_160px_auto] gap-2 items-end">
                  <Field label={i === 0 ? "Direction" : undefined}>
                    <Select value={l.direction} onValueChange={(v) => updateLoan({ direction: v as "out" | "in" })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="out">Lent to another club</SelectItem>
                        <SelectItem value="in">Borrowed from another club</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label={i === 0 ? (l.direction === "out" ? "To club" : "From club") : undefined}>
                    <Input value={l.club} placeholder="e.g. FC Augsburg" onChange={(e) => updateLoan({ club: e.target.value })} />
                  </Field>
                  <Field label={i === 0 ? "Start" : undefined}>
                    <Input type="date" value={l.startDate} onChange={(e) => updateLoan({ startDate: e.target.value })} />
                  </Field>
                  <Field label={i === 0 ? "End" : undefined}>
                    <Input type="date" value={l.endDate} onChange={(e) => updateLoan({ endDate: e.target.value })} />
                  </Field>
                  <Button size="icon" variant="ghost" onClick={() => {
                    update("loans", (draft.loans || []).filter(x => x.id !== l.id));
                  }}><Trash2 className="h-4 w-4" /></Button>
                </div>

                {l.direction === "out" ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <Field label="Salary + JLP covered by other club (%)">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        value={l.salaryCoveredByOther ?? ""}
                        onChange={(e) => updateLoan({ salaryCoveredByOther: e.target.value === "" ? undefined : Number(e.target.value) })}
                      />
                    </Field>
                    <Field label="Salary + JLP we still pay (%)">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        value={l.salaryPaidByUs ?? ""}
                        onChange={(e) => updateLoan({ salaryPaidByUs: e.target.value === "" ? undefined : Number(e.target.value) })}
                      />
                    </Field>
                    <MoneyField
                      label="Income from lending (€)"
                      value={l.lendingIncome ?? l.fee ?? 0}
                      onChange={(v) => updateLoan({ lendingIncome: v, fee: v })}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <MoneyField
                      label="Cost to borrow (€)"
                      value={l.fee || 0}
                      onChange={(v) => updateLoan({ fee: v })}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </LockableSectionCard>

      {(() => {
        // Contract length using inclusive month math (e.g. 1 Jul → 30 Jun = 12 months)
        const months = contractMonths(draft.startDate, draft.endDate);
        const contractYears = months / 12;

        const totalCost = draft.totalPlayerCost || 0;
        const payoff = Math.max(1, draft.payoffYears || Math.max(1, Math.round(contractYears)) || 1);
        const yearlyPayoff = totalCost / payoff;

        const fmt = (n: number) => `€ ${n.toLocaleString("de-DE", { maximumFractionDigits: 0 })}`;
        const lengthLabel = months
          ? months % 12 === 0
            ? `${months / 12} year${months === 12 ? "" : "s"}`
            : `${Math.floor(months / 12)}y ${months % 12}m`
          : "—";

        return (
          <LockableSectionCard
            title="Cost amortization"
            description="Enter the total player cost, choose how many years to amortize it over, and see the yearly payoff."
            sectionKey="cost"
            contractId={contractId}
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Field label="Contract length">
                <div className="h-9 flex items-center px-3 rounded-md border border-input bg-surface-muted text-sm tabular-nums">
                  {months ? `${lengthLabel} · ${months} mo` : "—"}
                </div>
              </Field>
              <MoneyField
                label="Transfer fee (€)"
                value={draft.totalPlayerCost || 0}
                onChange={(v) => update("totalPlayerCost", v)}
                changed={chg(snap.totalPlayerCost, details.totalPlayerCost)}
              />
              <Field label="Pay off over (years)">
                <LockableNumberInput
                  decimals={0}
                  value={draft.payoffYears || 0}
                  placeholder={contractYears ? String(Math.max(1, Math.round(contractYears))) : "1"}
                  onValueChange={(v) => update("payoffYears", Math.max(0, v))}
                  lockKey={`payoffYears:${contractId}`}
                  changed={chg(snap.payoffYears, details.payoffYears)}
                />
              </Field>
              <Field label="Yearly amortization (€)">
                <div className="h-9 flex items-center px-3 rounded-md border border-input bg-background text-sm tabular-nums font-semibold text-primary">
                  {fmt(yearlyPayoff)}
                </div>
              </Field>
            </div>
          </LockableSectionCard>
        );
      })()}

      <LockableSectionCard title="Salary" sectionKey="salary" contractId={contractId}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MoneyField
            label="Yearly salary (€)"
            value={draft.yearlySalary}
            onChange={(v) => update("yearlySalary", v)}
            changed={chg(snap.yearlySalary, details.yearlySalary)}
          />
          <Field label="Monthly salary (€) — auto">
            <div className="h-9 flex items-center px-3 rounded-md border border-input bg-surface-muted text-sm tabular-nums">
              {`€ ${((draft.yearlySalary || 0) / 12).toLocaleString("de-DE", { maximumFractionDigits: 0 })}`}
            </div>
          </Field>
        </div>
      </LockableSectionCard>


      <LockableSectionCard
        title="JLP — Jahresleistungsprämie"
        description={`Paid in ${JLP_TIERS} tiers of ${JLP_TIER_PERCENT}% each. Set the games threshold for each tier.`}
        sectionKey="jlp"
        contractId={contractId}
      >
        <div className="space-y-4">
          <MoneyField label="Total JLP (€)" value={draft.jlp} onChange={(v) => update("jlp", v)} changed={chg(snap.jlp, details.jlp)} />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            {Array.from({ length: JLP_TIERS }, (_, i) => {
              const tierIdx = i + 1;
              const pct = tierIdx * JLP_TIER_PERCENT;
              const tierAmount = (draft.jlp || 0) * (JLP_TIER_PERCENT / 100);
              const games = draft.jlpTierGames[i] ?? 0;
              return (
                <div
                  key={tierIdx}
                  className="rounded-md border border-input bg-surface-muted p-3 text-sm space-y-2"
                >
                  <div className="font-medium">Tier {tierIdx} · {pct}%</div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">=</span>
                    <LockableNumberInput
                      decimals={1}
                      className="h-8"
                      value={games || 0}
                      onValueChange={(v) => {
                        const next = [...draft.jlpTierGames];
                        while (next.length < JLP_TIERS) next.push(0);
                        next[i] = v;
                        update("jlpTierGames", next);
                      }}
                      lockKey={`jlpTier:${contractId}:${i}`}
                      changed={chg(snap.jlpTierGames?.[i], details.jlpTierGames?.[i])}
                    />
                    <span className="text-xs text-muted-foreground">games</span>
                  </div>
                  <div className="tabular-nums">€ {tierAmount.toLocaleString("de-DE", { maximumFractionDigits: 0 })}</div>
                </div>
              );
            })}
          </div>

          {/* Appearance tracking & projected JLP */}
          <div className="rounded-md border border-input bg-surface-muted p-4 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="text-sm font-medium">Appearance tracking</h4>
                <div className="text-xs text-muted-foreground">
                  Full start = 1 game · Sub on = 0.5 game · Resets every season (1 Jul → 30 Jun)
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select value={viewSeason} onValueChange={setViewSeason}>
                  <SelectTrigger className="h-9 w-[160px] text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {seasonList.map(s => (
                      <SelectItem key={s} value={s}>
                        Season {s}{s === curSeason ? " (current)" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="button" size="sm" variant="outline" onClick={handleAutoSync} disabled={syncing}>
                  <RefreshCw className={cn("h-4 w-4 mr-1", syncing && "animate-spin")} />
                  {syncing ? "Syncing…" : "Sync from web"}
                </Button>
              </div>
            </div>

            {viewSeason !== curSeason && (
              <div className="text-xs text-muted-foreground italic">
                Viewing past season {viewSeason}. Edits update only this season's record.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Starts (full 90 min+)">
                <LockableNumberInput
                  noLock
                  decimals={0}
                  value={viewAppearances.starts || 0}
                  onValueChange={(v) => setSeasonAppearances(viewSeason, Math.max(0, v), viewAppearances.subAppearances)}
                  changed={chg(snapAppearances.starts, getSeasonAppearances(details, viewSeason).starts)}
                />
              </Field>
              <Field label="Sub appearances">
                <LockableNumberInput
                  noLock
                  decimals={0}
                  value={viewAppearances.subAppearances || 0}
                  onValueChange={(v) => setSeasonAppearances(viewSeason, viewAppearances.starts, Math.max(0, v))}
                  changed={chg(snapAppearances.subAppearances, getSeasonAppearances(details, viewSeason).subAppearances)}
                />
              </Field>
              <Field label="Total games played">
                <div className="h-9 flex items-center px-3 rounded-md border border-input bg-background text-sm tabular-nums font-medium">
                  {viewAppearances.starts + viewAppearances.subAppearances * 0.5}
                </div>
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Goals (auto-sourced)">
                <LockableNumberInput
                  noLock
                  decimals={0}
                  value={viewGoals}
                  onValueChange={(v) => setSeasonGoals(viewSeason, v)}
                  changed={chg(snapGoals, getSeasonGoals(details, viewSeason))}
                />
              </Field>
              <Field label="Assists (auto-sourced)">
                <LockableNumberInput
                  noLock
                  decimals={0}
                  value={viewAssists}
                  onValueChange={(v) => setSeasonAssists(viewSeason, v)}
                  changed={chg(snapAssists, getSeasonAssists(details, viewSeason))}
                />
              </Field>
              <Field label="Performance bonus earned">
                <div className="h-9 flex items-center px-3 rounded-md border border-input bg-background text-sm tabular-nums font-medium text-primary">
                  € {(viewGoals * (draft.goalBonus || 0) + viewAssists * (draft.assistBonus || 0)).toLocaleString("de-DE", { maximumFractionDigits: 0 })}
                </div>
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/50">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Tiers unlocked</div>
                <div className="text-lg font-semibold tabular-nums">
                  {jlpTiersUnlocked(draft.gamesPlayed, draft.jlpTierGames)} / {JLP_TIERS}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Projected JLP earnings</div>
                <div className="text-lg font-semibold tabular-nums text-primary">
                  € {jlpPayout(draft.jlp, draft.gamesPlayed, draft.jlpTierGames).toLocaleString("de-DE", { maximumFractionDigits: 0 })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </LockableSectionCard>



      <LockableSectionCard
        title="Champions League bonus"
        description="Bonus per stage reached. Toggle Yes/No to mark whether the stage was actually achieved. Note: ‘Sieg’ overlaps with Titelprämie → Champions League and is only counted once in totals."
        sectionKey="cl"
        contractId={contractId}
      >
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {([
            ["achtelfinale", "Achtelfinale"],
            ["viertelfinale", "Viertelfinale"],
            ["halbfinale", "Halbfinale"],
            ["finale", "Finale"],
            ["sieg", "Sieg (same as Titelprämie CL)"],
          ] as const).map(([k, label], idx) => {
            const order = ["achtelfinale", "viertelfinale", "halbfinale", "finale", "sieg"] as const;
            const ach = draft.championsLeagueAchieved;
            const disabled = idx > 0 && order.slice(0, idx).some((p) => !ach[p]);
            return (
              <div key={k} className="space-y-2">
                <MoneyField
                  label={`${label} (€)`}
                  value={draft.championsLeagueBonus[k]}
                  changed={chg(snap.championsLeagueBonus[k], details.championsLeagueBonus[k])}
                  onChange={(v) => {
                    update("championsLeagueBonus", { ...draft.championsLeagueBonus, [k]: v });
                    // Keep Titelprämie → Champions League auto-synced from CL Sieg.
                    if (k === "sieg") {
                      update("titelPraemie", { ...draft.titelPraemie, championsLeague: v });
                    }
                  }}
                />
                <div className={cn(disabled && "opacity-50 pointer-events-none")}>
                  <YesNoToggle
                    value={draft.championsLeagueAchieved[k]}
                    onChange={(v) => {
                      const next = { ...draft.championsLeagueAchieved, [k]: v };
                      if (!v) {
                        const i = order.indexOf(k);
                        for (let j = i + 1; j < order.length; j++) {
                          next[order[j]] = false;
                        }
                      }
                      update("championsLeagueAchieved", next);
                      if (!next.sieg) {
                        update("titelPraemieAchieved", { ...draft.titelPraemieAchieved, championsLeague: false });
                      }
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </LockableSectionCard>

      <LockableSectionCard
        title="Titelprämie"
        description="Bonus per title won. Toggle Yes/No per title. Champions League amount is auto-synced from CL Sieg above — edit it there."
        sectionKey="titel"
        contractId={contractId}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {([
            ["championsLeague", "Champions League (same as CL Sieg)"],
            ["meisterschaft", "Meisterschaft"],
            ["pokal", "Pokal"],
            ["deutscherSupercup", "Deutscher Supercup"],
            ["worldCup", "World Cup"],
            ["europaLeague", "Europa League"],
            ["uefaSuperCup", "UEFA Super Cup"],
          ] as const).map(([k, label]) => {
            const clSiegNo = !draft.championsLeagueAchieved.sieg;
            const isCL = k === "championsLeague";
            const disabled = isCL && clSiegNo;
            return (
              <div key={k} className="space-y-2">
                {isCL ? (
                  <Field label={`${label} (€) — synced from CL Sieg`}>
                    <div className="h-9 flex items-center px-3 rounded-md border border-input bg-muted/40 text-sm tabular-nums">
                      € {(draft.championsLeagueBonus.sieg || 0).toLocaleString("de-DE", { maximumFractionDigits: 0 })}
                    </div>
                  </Field>
                ) : (
                  <MoneyField
                    label={`${label} (€)`}
                    value={draft.titelPraemie[k]}
                    onChange={(v) => update("titelPraemie", { ...draft.titelPraemie, [k]: v })}
                    changed={chg(snap.titelPraemie[k], details.titelPraemie[k])}
                  />
                )}
                <div className={cn(disabled && "opacity-50 pointer-events-none")}>
                  <YesNoToggle
                    value={isCL && clSiegNo ? false : draft.titelPraemieAchieved[k]}
                    onChange={(v) => update("titelPraemieAchieved", { ...draft.titelPraemieAchieved, [k]: v })}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </LockableSectionCard>

      {(() => {
        const clb = draft.championsLeagueBonus;
        const cla = draft.championsLeagueAchieved;
        const tp = draft.titelPraemie;
        const tpa = draft.titelPraemieAchieved;
        const pick = (amt: number, ok: boolean) => (ok ? amt || 0 : 0);
        // Dedupe CL win bonus: max of the two overlapping (achieved) values
        const clWinDeduped = Math.max(pick(clb.sieg, cla.sieg), pick(tp.championsLeague, tpa.championsLeague));
        const clStages = pick(clb.achtelfinale, cla.achtelfinale) + pick(clb.viertelfinale, cla.viertelfinale) + pick(clb.halbfinale, cla.halbfinale) + pick(clb.finale, cla.finale);
        const otherTitles = pick(tp.meisterschaft, tpa.meisterschaft) + pick(tp.pokal, tpa.pokal) + pick(tp.deutscherSupercup, tpa.deutscherSupercup) + pick(tp.worldCup, tpa.worldCup) + pick(tp.europaLeague, tpa.europaLeague) + pick(tp.uefaSuperCup, tpa.uefaSuperCup);
        const jlpProjected = jlpPayout(draft.jlp, draft.gamesPlayed, draft.jlpTierGames);
        const baseSalaryJlp = (draft.yearlySalary || 0) + jlpProjected;
        const baseBonuses = clStages + clWinDeduped + otherTitles;

        // Adjust for lent-out loans: during the loan we only pay a % of (salary+JLP) and skip bonuses.
        let salarySaved = 0;
        let bonusesSaved = 0;
        let lendingIncomeTotal = 0;
        // Current Bundesliga season: 1 Jul → 30 Jun. Loan adjustment is based on overlap with this season.
        const season = seasonRange(currentSeasonKey());
        const seasonStartMs = season.start.getTime();
        // Treat season end as exclusive next day so 30 Jun counts fully.
        const seasonEndMs = new Date(season.end.getFullYear(), season.end.getMonth(), season.end.getDate() + 1).getTime();
        const seasonSpanMs = seasonEndMs - seasonStartMs;
        for (const loan of draft.loans || []) {
          if (loan.direction !== "out") continue;
          // If no dates, assume loan covers the entire current season.
          let overlapMs: number;
          if (!loan.startDate && !loan.endDate) {
            overlapMs = seasonSpanMs;
          } else {
            const ls = loan.startDate ? new Date(loan.startDate).getTime() : seasonStartMs;
            const leDate = loan.endDate ? new Date(loan.endDate) : new Date(seasonEndMs - 1);
            const leExcl = new Date(leDate.getFullYear(), leDate.getMonth(), leDate.getDate() + 1).getTime();
            overlapMs = Math.max(0, Math.min(seasonEndMs, leExcl) - Math.max(seasonStartMs, ls));
          }
          if (overlapMs <= 0) continue;
          const frac = Math.min(1, overlapMs / seasonSpanMs);
          const paidByUs = Math.max(0, Math.min(100, loan.salaryPaidByUs ?? 0)) / 100;
          salarySaved += baseSalaryJlp * frac * (1 - paidByUs);
          bonusesSaved += baseBonuses * frac;
          lendingIncomeTotal += loan.lendingIncome ?? loan.fee ?? 0;
        }
        salarySaved = Math.min(salarySaved, baseSalaryJlp);
        bonusesSaved = Math.min(bonusesSaved, baseBonuses);
        const loanAdjustment = salarySaved + bonusesSaved + lendingIncomeTotal;
        const total = baseSalaryJlp + baseBonuses - loanAdjustment;
        const fmt = (n: number) => `€ ${n.toLocaleString("de-DE", { maximumFractionDigits: 0 })}`;
        return (
          <SectionCard
            title="Projected total earnings"
            description="Yearly salary + projected JLP + achieved CL stages + achieved titles. During lent-out loans, bonuses are not paid and only the configured % of salary+JLP is paid by us; lending income is subtracted."
          >
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
              <Stat label="Yearly salary" value={fmt(draft.yearlySalary || 0)} />
              <Stat label="Projected JLP" value={fmt(jlpProjected)} />
              <Stat label="CL stages (achieved)" value={fmt(clStages)} />
              <Stat label="CL win (deduped)" value={fmt(clWinDeduped)} />
              <Stat label="Other titles (achieved)" value={fmt(otherTitles)} />
            </div>
            {loanAdjustment > 0 && (
              <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                <Stat label="− Salary+JLP saved (loan)" value={fmt(-salarySaved)} />
                <Stat label="− Bonuses skipped (loan)" value={fmt(-bonusesSaved)} />
                <Stat label="− Lending income" value={fmt(-lendingIncomeTotal)} />
              </div>
            )}
            <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">Total (loan-adjusted, no double counting)</div>
              <div className="text-xl font-semibold tabular-nums text-primary">{fmt(total)}</div>
            </div>
          </SectionCard>
        );
      })()}

      <LockableSectionCard title="Performance bonuses" sectionKey="perf" contractId={contractId}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MoneyField label="Per goal (€)" value={draft.goalBonus} onChange={(v) => update("goalBonus", v)} changed={chg(snap.goalBonus, details.goalBonus)} />
          <MoneyField label="Per assist (€)" value={draft.assistBonus} onChange={(v) => update("assistBonus", v)} changed={chg(snap.assistBonus, details.assistBonus)} />
        </div>
      </LockableSectionCard>

      {(() => {
        const months = contractMonths(draft.startDate, draft.endDate);
        const contractYears = months / 12;
        const lengthLabel = months
          ? months % 12 === 0
            ? `${months / 12} year${months === 12 ? "" : "s"}`
            : `${Math.floor(months / 12)}y ${months % 12}m`
          : "—";
        const fmtEUR = (n: number) => `€ ${Math.round(n).toLocaleString("de-DE")}`;
        const signingPayoff = Math.max(1, draft.signingFeePayoffYears || Math.max(1, Math.round(contractYears)) || 1);
        const signingYearly = (draft.signingFee || 0) / signingPayoff;
        const agentPayoff = Math.max(1, draft.agentSigningFeePayoffYears || Math.max(1, Math.round(contractYears)) || 1);
        const agentYearly = (draft.agentSigningFee || 0) / agentPayoff;

        return (
          <LockableSectionCard
            title="Signing and agent fees"
            description="Amortize the signing fee and agent signing fee over a number of years. Yearly payments are applied per year to the projected total. The agent yearly fee is applied every year."
            sectionKey="signing"
            contractId={contractId}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MoneyField label="Signing fee (€)" value={draft.signingFee} onChange={(v) => update("signingFee", v)} changed={chg(snap.signingFee, details.signingFee)} />
                <Field label="Contract length">
                  <div className="h-9 flex items-center px-3 rounded-md border border-input bg-surface-muted text-sm tabular-nums">
                    {months ? `${lengthLabel} · ${months} mo` : "—"}
                  </div>
                </Field>
                <Field label="Pay off over (years)">
                  <LockableNumberInput
                    decimals={0}
                    value={draft.signingFeePayoffYears || 0}
                    placeholder={contractYears ? String(Math.max(1, Math.round(contractYears))) : "1"}
                    onValueChange={(v) => update("signingFeePayoffYears", Math.max(0, v))}
                    lockKey={`signingPayoff:${contractId}`}
                    changed={chg(snap.signingFeePayoffYears, details.signingFeePayoffYears)}
                  />
                </Field>
                <Field label="Yearly payment (€)">
                  <div className="h-9 flex items-center px-3 rounded-md border border-input bg-background text-sm tabular-nums font-semibold text-primary">
                    {fmtEUR(signingYearly)}
                  </div>
                </Field>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MoneyField label="Agent signing fee (€)" value={draft.agentSigningFee} onChange={(v) => update("agentSigningFee", v)} changed={chg(snap.agentSigningFee, details.agentSigningFee)} />
                <Field label="Contract length">
                  <div className="h-9 flex items-center px-3 rounded-md border border-input bg-surface-muted text-sm tabular-nums">
                    {months ? `${lengthLabel} · ${months} mo` : "—"}
                  </div>
                </Field>
                <Field label="Pay off over (years)">
                  <LockableNumberInput
                    decimals={0}
                    value={draft.agentSigningFeePayoffYears || 0}
                    placeholder={contractYears ? String(Math.max(1, Math.round(contractYears))) : "1"}
                    onValueChange={(v) => update("agentSigningFeePayoffYears", Math.max(0, v))}
                    lockKey={`agentSigningPayoff:${contractId}`}
                    changed={chg(snap.agentSigningFeePayoffYears, details.agentSigningFeePayoffYears)}
                  />
                </Field>
                <Field label="Yearly payment (€)">
                  <div className="h-9 flex items-center px-3 rounded-md border border-input bg-background text-sm tabular-nums font-semibold text-primary">
                    {fmtEUR(agentYearly)}
                  </div>
                </Field>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MoneyField label="Agent yearly fee (€) — applied every year" value={draft.agentFee} onChange={(v) => update("agentFee", v)} changed={chg(snap.agentFee, details.agentFee)} />
              </div>
            </div>
          </LockableSectionCard>
        );
      })()}

      <LockableSectionCard title="Lohnvorzahlung - Zahlung bei Verletzung" sectionKey="injury" contractId={contractId}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Number of days paid if injured">
                <LockableNumberInput
              decimals={0}
              value={draft.injuryPaymentDays || 0}
              onValueChange={(v) => update("injuryPaymentDays", Math.max(0, v))}
              lockKey={`injuryDays:${contractId}`}
              changed={chg(snap.injuryPaymentDays, details.injuryPaymentDays)}
            />
          </Field>
        </div>
        <KrankgeschriebenStatus maxDays={draft.injuryPaymentDays} />
      </LockableSectionCard>

      <LockableSectionCard
        title="Extra fees"
        description="Housing stipend, relocation fee, etc."
        sectionKey="extraFees"
        contractId={contractId}
        actions={
          <Button size="sm" variant="outline" onClick={() => {
            update("extraFees", [...draft.extraFees, { id: crypto.randomUUID(), label: "", amount: 0 }]);
          }}><Plus className="h-4 w-4 mr-1" />Add</Button>
        }
      >
        <div className="space-y-2">
          {draft.extraFees.length === 0 && <div className="text-sm text-muted-foreground">No extra fees yet.</div>}
          {draft.extraFees.map((f, i) => {
            const savedFee = (details.extraFees || []).find(x => x.id === f.id);
            const snapFee = (snap.extraFees || []).find(x => x.id === f.id);
            const labelChanged = chg(snapFee?.label ?? "", savedFee?.label ?? "");
            const amountChanged = chg(snapFee?.amount ?? 0, savedFee?.amount ?? 0);
            return (
            <div key={f.id} className="grid grid-cols-[1fr_220px_auto] gap-2 items-end">
              <Field label={i === 0 ? "Description" : undefined}>
                <Input
                  placeholder="e.g. Housing stipend"
                  value={f.label}
                  onChange={(e) => {
                    const next = [...draft.extraFees]; next[i] = { ...f, label: e.target.value };
                    update("extraFees", next);
                  }}
                  className={cn(labelChanged && yellowBorder)}
                />
              </Field>
              <Field label={i === 0 ? "Amount (€)" : undefined}>
                <LockableNumberInput
                  value={f.amount || 0}
                  onValueChange={(v) => {
                    const next = [...draft.extraFees]; next[i] = { ...f, amount: v };
                    update("extraFees", next);
                  }}
                  lockKey={`extraFee:${contractId}:${f.id}`}
                  changed={amountChanged}
                />
              </Field>
              <Button size="icon" variant="ghost" onClick={() => {
                update("extraFees", draft.extraFees.filter(x => x.id !== f.id));
              }}><Trash2 className="h-4 w-4" /></Button>
            </div>
            );
          })}
        </div>
      </LockableSectionCard>

      <LockableSectionCard title="Clause — Ausstiegsklausel" sectionKey="clause" contractId={contractId}>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3 items-end">
          <Field label="Clause">
            <LockableTextInput
              value={draft.ausstiegsklausel}
              placeholder="e.g. €100.000.000 release clause valid until 15 July each year"
              onValueChange={(v) => update("ausstiegsklausel", v)}
              formatNumbers
              lockKey={`clause:${contractId}`}
              changed={chg(snap.ausstiegsklausel, details.ausstiegsklausel)}
            />
          </Field>
          <Field label="Valid from">
            <Input
              type="date"
              value={draft.ausstiegsklauselStart || ""}
              onChange={(e) => update("ausstiegsklauselStart", e.target.value)}
              className={cn(chg(snap.ausstiegsklauselStart, details.ausstiegsklauselStart) && yellowBorder)}
            />
          </Field>
          <Field label="Valid until">
            <Input
              type="date"
              value={draft.ausstiegsklauselEnd || ""}
              onChange={(e) => update("ausstiegsklauselEnd", e.target.value)}
              className={cn(chg(snap.ausstiegsklauselEnd, details.ausstiegsklauselEnd) && yellowBorder)}
            />
          </Field>
        </div>
      </LockableSectionCard>


      <EarningsSummary draft={draft} />

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
        {activeId ? (
          <Button variant="destructive" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-4 w-4 mr-1" />Delete this contract
          </Button>
        ) : <span />}
        <Button
          size="sm"
          onClick={saveDraft}
          disabled={!dirty}
          className="bg-yellow-400 text-black hover:bg-yellow-300"
        >
          <Save className="h-4 w-4 mr-1" />Save Changes
        </Button>
      </div>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this contract?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the selected contract for {contract.personName} from the
              dropdown of past contracts. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { if (activeId) deleteEntry(activeId); setConfirmDelete(false); }}
            >
              Delete contract
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={unsavedOpen} onOpenChange={setUnsavedOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              Click "Show me changes" to highlight the fields you modified, then review and save them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="outline"
              onClick={() => { setFrozenDraft(draft); setShowHighlights(true); setUnsavedOpen(false); }}
            >
              Show unsaved changes
            </Button>
            <AlertDialogAction
              className="bg-yellow-400 text-black hover:bg-yellow-300"
              onClick={() => { saveDraft(); setUnsavedOpen(false); navigate({ to: "/contracts" }); }}
            >
              Save changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
        </>
      </ContractLockContext.Provider>
    </ContractIdContext.Provider>
  );
}

function EarningsSummary({ draft }: { draft: ContractDetails }) {
  const { days: sickDays } = useKrankgeschrieben();

  const fmt = (n: number) => `€ ${Math.round(n).toLocaleString("de-DE")}`;

  // Season window: starts on the contract start date, ends on the contract end date
  // (or one year after start if no end date is set). If the contract hasn't begun, nothing is earned yet.
  const now = new Date();
  const msDay = 86400000;
  const contractStart = draft.startDate ? new Date(draft.startDate) : null;
  const contractEnd = draft.endDate ? new Date(draft.endDate) : null;
  const seasonStart = contractStart ?? now;
  const seasonEnd = contractEnd ?? (contractStart ? new Date(contractStart.getFullYear() + 1, contractStart.getMonth(), contractStart.getDate() - 1) : now);
  const daysInSeason = Math.max(1, Math.round((seasonEnd.getTime() - seasonStart.getTime()) / msDay) + 1);
  const contractStarted = !!contractStart && now >= contractStart;
  const elapsedDays = contractStarted
    ? Math.max(0, Math.min(daysInSeason, Math.floor((now.getTime() - seasonStart.getTime()) / msDay) + 1))
    : 0;

  // --- Projected (everything paid out, all titles won) ---
  const clb = draft.championsLeagueBonus;
  const tp = draft.titelPraemie;
  const clStagesMax = (clb.achtelfinale || 0) + (clb.viertelfinale || 0) + (clb.halbfinale || 0) + (clb.finale || 0);
  const clWinMax = Math.max(clb.sieg || 0, tp.championsLeague || 0);
  const otherTitlesMax = (tp.meisterschaft || 0) + (tp.pokal || 0) + (tp.deutscherSupercup || 0) + (tp.worldCup || 0) + (tp.europaLeague || 0) + (tp.uefaSuperCup || 0);
  const extraFeesTotal = draft.extraFees.reduce((s, f) => s + (f.amount || 0), 0);

  // Yearly amortized signing/agent fees (per-year), plus recurring agent yearly fee
  const contractYearsForPayoff = Math.max(1, Math.round((draft.endDate && draft.startDate ? (new Date(draft.endDate).getTime() - new Date(draft.startDate).getTime()) / (msDay * 365.25) : 1)));
  const signingPayoffYears = Math.max(1, draft.signingFeePayoffYears || contractYearsForPayoff || 1);
  const signingYearly = (draft.signingFee || 0) / signingPayoffYears;
  const agentSigningPayoffYears = Math.max(1, draft.agentSigningFeePayoffYears || contractYearsForPayoff || 1);
  const agentSigningYearly = (draft.agentSigningFee || 0) / agentSigningPayoffYears;
  const feesYearly = signingYearly + agentSigningYearly + (draft.agentFee || 0);

  const projected =
    (draft.yearlySalary || 0) +
    (draft.jlp || 0) +
    clStagesMax + clWinMax + otherTitlesMax +
    feesYearly + extraFeesTotal;

  // --- Season-to-date (only what's actually achieved up to now). Zero before contract begins. ---
  const cla = draft.championsLeagueAchieved;
  const tpa = draft.titelPraemieAchieved;
  const pick = (amt: number, ok: boolean) => (ok ? amt || 0 : 0);
  const clStagesSTD = contractStarted ? pick(clb.achtelfinale, cla.achtelfinale) + pick(clb.viertelfinale, cla.viertelfinale) + pick(clb.halbfinale, cla.halbfinale) + pick(clb.finale, cla.finale) : 0;
  const clWinSTD = contractStarted ? Math.max(pick(clb.sieg, cla.sieg), pick(tp.championsLeague, tpa.championsLeague)) : 0;
  const otherTitlesSTD = contractStarted ? pick(tp.meisterschaft, tpa.meisterschaft) + pick(tp.pokal, tpa.pokal) + pick(tp.deutscherSupercup, tpa.deutscherSupercup) + pick(tp.worldCup, tpa.worldCup) + pick(tp.europaLeague, tpa.europaLeague) + pick(tp.uefaSuperCup, tpa.uefaSuperCup) : 0;
  const jlpSTD = contractStarted ? jlpPayout(draft.jlp, draft.gamesPlayed, draft.jlpTierGames) : 0;

  // Salary accrued over season so far, minus unpaid sick days beyond Lohnvorzahlung limit
  const dailySalary = (draft.yearlySalary || 0) / daysInSeason;
  const salaryAccrued = contractStarted ? dailySalary * elapsedDays : 0;
  const limit = Math.max(0, draft.injuryPaymentDays || 0);
  const unpaidSickDays = limit > 0 ? Math.max(0, sickDays - limit) : 0;
  const sickDeduction = contractStarted ? dailySalary * unpaidSickDays : 0;

  // Yearly fees accrue pro-rata over the season; extras are paid once at start.
  const feesAccrued = contractStarted ? feesYearly * (elapsedDays / daysInSeason) : 0;
  const extrasOneTime = contractStarted ? extraFeesTotal : 0;

  const seasonToDate = contractStarted
    ? Math.max(0, salaryAccrued - sickDeduction) + jlpSTD + clStagesSTD + clWinSTD + otherTitlesSTD + feesAccrued + extrasOneTime
    : 0;

  return (
    <SectionCard
      title="Earnings summary"
      description="Full-season projection vs. season-to-date based on all conditions above."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-border bg-surface-muted p-5">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Projected total (full season)</div>
          <div className="text-3xl font-semibold tabular-nums text-primary mt-1">{fmt(projected)}</div>
          <div className="text-xs text-muted-foreground mt-2">Assumes every bonus is paid out and every title is won. CL Sieg & Titelprämie CL deduplicated. Signing/agent signing fees amortized yearly.</div>
          <div className="mt-3 space-y-1 text-xs text-muted-foreground tabular-nums">
            <div className="flex justify-between"><span>Yearly salary</span><span>{fmt(draft.yearlySalary || 0)}</span></div>
            <div className="flex justify-between"><span>Full JLP</span><span>{fmt(draft.jlp || 0)}</span></div>
            <div className="flex justify-between"><span>CL stages + win</span><span>{fmt(clStagesMax + clWinMax)}</span></div>
            <div className="flex justify-between"><span>Other titles</span><span>{fmt(otherTitlesMax)}</span></div>
            <div className="flex justify-between"><span>Signing yearly</span><span>{fmt(signingYearly)}</span></div>
            <div className="flex justify-between"><span>Agent signing yearly</span><span>{fmt(agentSigningYearly)}</span></div>
            <div className="flex justify-between"><span>Agent yearly fee</span><span>{fmt(draft.agentFee || 0)}</span></div>
            <div className="flex justify-between"><span>Extras</span><span>{fmt(extraFeesTotal)}</span></div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface-muted p-5">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Season-to-date earnings</div>
          <div className="text-3xl font-semibold tabular-nums text-emerald-400 mt-1">{fmt(seasonToDate)}</div>
          <div className="text-xs text-muted-foreground mt-2">
            Season {seasonStart.toISOString().slice(0, 10)} → {seasonEnd.toISOString().slice(0, 10)} · day {elapsedDays} of {daysInSeason}
          </div>
          <div className="mt-3 space-y-1 text-xs text-muted-foreground tabular-nums">
            <div className="flex justify-between"><span>Salary accrued</span><span>{fmt(salaryAccrued)}</span></div>
            {sickDeduction > 0 && (
              <div className="flex justify-between text-rose-400"><span>− Unpaid sick days ({unpaidSickDays})</span><span>−{fmt(sickDeduction)}</span></div>
            )}
            <div className="flex justify-between"><span>JLP earned ({draft.gamesPlayed || 0} games)</span><span>{fmt(jlpSTD)}</span></div>
            <div className="flex justify-between"><span>CL stages + win achieved</span><span>{fmt(clStagesSTD + clWinSTD)}</span></div>
            <div className="flex justify-between"><span>Titles achieved</span><span>{fmt(otherTitlesSTD)}</span></div>
            <div className="flex justify-between"><span>Fees accrued (yearly, pro-rata)</span><span>{fmt(feesAccrued)}</span></div>
            <div className="flex justify-between"><span>Extras (if in season)</span><span>{fmt(extrasOneTime)}</span></div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

function Field({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      {label && <Label className="text-xs text-muted-foreground">{label}</Label>}
      {children}
    </div>
  );
}

// Format a number with German conventions: "." thousands, "," decimal.
function formatDE(n: number, maxFractionDigits = 2): string {
  if (!isFinite(n)) return "";
  return n.toLocaleString("de-DE", { maximumFractionDigits: maxFractionDigits, minimumFractionDigits: 0 });
}

// Normalise a raw user-typed string to a "german formatted" version while preserving caret-friendly partials.
function sanitizeDEInput(raw: string, maxFractionDigits = 2): { display: string; value: number } {
  // Keep only digits, "." and ",". Treat "." as thousand separator (strip), "," as decimal.
  let s = raw.replace(/[^\d.,]/g, "");
  // Convert all "." to "" (thousand separators are reformatted), keep only first ","
  const firstComma = s.indexOf(",");
  let intPart = "";
  let decPart = "";
  if (firstComma === -1) {
    intPart = s.replace(/\./g, "");
  } else {
    intPart = s.slice(0, firstComma).replace(/\./g, "");
    decPart = s.slice(firstComma + 1).replace(/[.,]/g, "").slice(0, maxFractionDigits);
  }
  // Trim leading zeros (but keep a single "0")
  intPart = intPart.replace(/^0+(?=\d)/, "");
  const intNum = intPart === "" ? 0 : Number(intPart);
  const intFormatted = intPart === "" ? "" : intNum.toLocaleString("de-DE", { maximumFractionDigits: 0 });
  const display = firstComma === -1 ? intFormatted : `${intFormatted || "0"},${decPart}`;
  const value = Number(`${intPart || "0"}${decPart ? "." + decPart : ""}`);
  return { display, value: isFinite(value) ? value : 0 };
}

// --- Persistent per-field lock state ---
const LOCKS_KEY = "contract-field-locks-v1";
function readLocks(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(LOCKS_KEY) || "{}"); } catch { return {}; }
}
function writeLock(k: string, v: boolean) {
  if (typeof window === "undefined") return;
  const all = readLocks();
  if (v) all[k] = true; else delete all[k];
  localStorage.setItem(LOCKS_KEY, JSON.stringify(all));
}
function usePersistentLock(lockKey?: string): [boolean, () => void] {
  const lockContext = useContext(ContractLockContext);
  const [localLocked, setLocalLocked] = useState<boolean>(() => (lockKey ? !!readLocks()[lockKey] : false));
  const locked = lockKey
    ? lockContext
      ? lockKey in lockContext.locks ? !!lockContext.locks[lockKey] : !!readLocks()[lockKey]
      : localLocked
    : false;

  useEffect(() => {
    if (!lockContext) setLocalLocked(lockKey ? !!readLocks()[lockKey] : false);
  }, [lockKey, lockContext]);

  const toggle = () => {
    const next = !locked;
    if (lockKey) {
      writeLock(lockKey, next);
      lockContext?.setLock(lockKey, next);
    }
    if (!lockContext) setLocalLocked(next);
    lockContext?.onLockToggle?.();
  };
  return [locked, toggle];
}

// SectionCard wrapper that adds a "Lock all fields in this section" button.
// When locked, the wrapped fieldset disables every form control inside.
function LockableSectionCard({
  title,
  description,
  actions,
  sectionKey,
  contractId,
  children,
}: {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  sectionKey: string;
  contractId: string;
  children: React.ReactNode;
}) {
  const [locked, toggleLock] = usePersistentLock(`section:${contractId}:${sectionKey}`);
  return (
    <SectionCard title={title} description={description} actions={actions}>
      <fieldset disabled={locked} className="min-w-0 border-0 p-0 m-0 disabled:opacity-100">
        {children}
      </fieldset>
      <div className="mt-4 pt-3 border-t border-border flex justify-end">
        <button
          type="button"
          onClick={toggleLock}
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-medium rounded-md border px-2.5 h-8 transition-colors cursor-pointer",
            locked
              ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
              : "border-input bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          )}
          title={locked ? "Unlock all fields in this section" : "Lock all fields in this section"}
        >
          {locked ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
          {locked ? "Unlock all fields in this section" : "Lock all fields in this section"}
        </button>
      </div>
    </SectionCard>
  );
}

// Format any run of digits inside a free-text string with German thousand dots,
// while keeping "," as decimal separator within a number.
function formatDENumbersInText(raw: string): string {
  // Match number tokens: digits, optional comma+digits, allow embedded dots (which we'll strip)
  return raw.replace(/\d[\d.]*(?:,\d*)?/g, (token) => {
    const commaIdx = token.indexOf(",");
    const intPart = (commaIdx === -1 ? token : token.slice(0, commaIdx)).replace(/\./g, "");
    const decPart = commaIdx === -1 ? "" : token.slice(commaIdx + 1).replace(/\./g, "");
    if (!intPart) return token;
    const intNum = Number(intPart);
    if (!isFinite(intNum)) return token;
    const intFmt = intNum.toLocaleString("de-DE", { maximumFractionDigits: 0 });
    return commaIdx === -1 ? intFmt : `${intFmt},${decPart}`;
  });
}

interface LockableNumberInputProps {
  value: number;
  onValueChange: (n: number) => void;
  className?: string;
  placeholder?: string;
  decimals?: number;
  disabled?: boolean;
  allowEmpty?: boolean;
  lockKey?: string;
  noLock?: boolean;
}

function LockableNumberInput({
  value,
  onValueChange,
  className,
  placeholder,
  decimals = 2,
  disabled,
  allowEmpty = true,
  lockKey,
  noLock,
  changed,
}: LockableNumberInputProps & { changed?: boolean }) {
  const [locked, toggleLock] = usePersistentLock(noLock ? undefined : lockKey);
  const effectiveLocked = !noLock && locked;
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>(() => (value || !allowEmpty ? formatDE(value || 0, decimals) : ""));

  useEffect(() => {
    if (focused) return;
    const parsed = sanitizeDEInput(draft, decimals).value;
    if (value !== parsed) {
      setDraft(value || !allowEmpty ? formatDE(value, decimals) : "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, focused]);

  return (
    <div className="flex items-center gap-1">
      <Input
        type="text"
        inputMode="decimal"
        value={draft}
        placeholder={placeholder}
        readOnly={effectiveLocked}
        disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          if (draft === "") { onValueChange(0); return; }
          const { value: v } = sanitizeDEInput(draft, decimals);
          setDraft(formatDE(v, decimals));
          onValueChange(v);
        }}
        onChange={(e) => {
          const { display, value: v } = sanitizeDEInput(e.target.value, decimals);
          setDraft(display);
          onValueChange(v);
        }}
        className={cn(className, "tabular-nums", effectiveLocked && "bg-surface-muted cursor-not-allowed text-muted-foreground", changed && "border-yellow-400 ring-1 ring-yellow-400 focus-visible:ring-yellow-400")}
      />
      {!noLock && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          onClick={toggleLock}
          aria-label={effectiveLocked ? "Unlock field" : "Lock field"}
          title={effectiveLocked ? "Unlock to edit" : "Lock to prevent edits"}
        >
          {effectiveLocked ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4 text-muted-foreground" />}
        </Button>
      )}
    </div>
  );
}

function LockableTextInput({
  value,
  onValueChange,
  placeholder,
  className,
  lockKey,
  formatNumbers,
  changed,
}: {
  value: string;
  onValueChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  lockKey?: string;
  formatNumbers?: boolean;
  changed?: boolean;
}) {
  const [locked, toggleLock] = usePersistentLock(lockKey);
  return (
    <div className="flex items-center gap-1">
      <Input
        type="text"
        value={value}
        placeholder={placeholder}
        readOnly={locked}
        onChange={(e) => {
          const raw = e.target.value;
          onValueChange(formatNumbers ? formatDENumbersInText(raw) : raw);
        }}
        className={cn(className, locked && "bg-surface-muted cursor-not-allowed text-muted-foreground", changed && "border-yellow-400 ring-1 ring-yellow-400 focus-visible:ring-yellow-400")}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0"
        onClick={toggleLock}
        aria-label={locked ? "Unlock field" : "Lock field"}
        title={locked ? "Unlock to edit" : "Lock to prevent edits"}
      >
        {locked ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4 text-muted-foreground" />}
      </Button>
    </div>
  );
}

const ContractIdContext = createContext<string>("");
const ContractLockContext = createContext<{
  locks: Record<string, boolean>;
  setLock: (lockKey: string, locked: boolean) => void;
  onLockToggle?: () => void;
} | null>(null);

function MoneyField({ label, value, onChange, lockKey, changed }: { label: string; value: number; onChange: (v: number) => void; lockKey?: string; changed?: boolean }) {
  const cid = useContext(ContractIdContext);
  return (
    <Field label={label}>
      <LockableNumberInput value={value || 0} onValueChange={onChange} lockKey={lockKey ?? `money:${cid}:${label}`} changed={changed} />
    </Field>
  );
}

function YesNoToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        size="sm"
        variant={value ? "default" : "outline"}
        className="flex-1 h-8"
        onClick={() => onChange(true)}
      >
        Yes
      </Button>
      <Button
        type="button"
        size="sm"
        variant={!value ? "default" : "outline"}
        className="flex-1 h-8"
        onClick={() => onChange(false)}
      >
        No
      </Button>
    </div>
  );
}


function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-input bg-surface-muted p-3 space-y-1">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function KrankgeschriebenStatus({ maxDays }: { maxDays: number }) {
  const { state, days } = useKrankgeschrieben();
  const limit = Math.max(0, maxDays || 0);
  // Cycle: pays for `limit` days, then stops until streak resets to 0.
  const inCycle = limit > 0 ? Math.min(days, limit) : 0;
  const paidDays = limit > 0 ? inCycle : 0;
  const unpaidDays = limit > 0 ? Math.max(0, days - limit) : 0;
  const exhausted = limit > 0 && days >= limit;
  const status = !state.sick
    ? { tone: "muted", label: "Spieler nicht krankgeschrieben — voll bezahlt" }
    : exhausted
      ? { tone: "danger", label: "Lohnfortzahlung ausgeschöpft — keine Zahlung" }
      : { tone: "ok", label: `Wird bezahlt (${paidDays}/${limit || "—"} Tage)` };

  return (
    <div className="mt-4 rounded-lg border border-border bg-surface-muted p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Krankgeschrieben (aus Medical Center)</div>
          <div className="text-sm font-medium">{state.sick ? "Ja" : "Nein"}{state.since ? ` · seit ${new Date(state.since).toLocaleDateString()}` : ""}</div>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Aufeinanderfolgende Tage</div>
          <div className="text-2xl font-semibold tabular-nums">{days}</div>
        </div>
      </div>

      {limit > 0 && (
        <div className="space-y-1">
          <div className="h-2 rounded-full bg-border overflow-hidden">
            <div
              className={exhausted ? "h-full bg-rose-500" : "h-full bg-primary"}
              style={{ width: `${Math.min(100, (Math.min(days, limit) / limit) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>0</span>
            <span>{limit} Tage Limit</span>
          </div>
        </div>
      )}

      <div
        className={
          "text-sm font-medium " +
          (status.tone === "danger"
            ? "text-rose-400"
            : status.tone === "ok"
              ? "text-emerald-400"
              : "text-muted-foreground")
        }
      >
        {status.label}
      </div>

      {exhausted && (
        <div className="text-xs text-muted-foreground">
          Zahlung pausiert. Sobald der Spieler nicht mehr krankgeschrieben ist und die Zählung auf 0 zurückgesetzt wird, beginnt der Zyklus von vorn und der Spieler wird wieder voll bezahlt — bis die {limit} Tage erneut erreicht sind.
        </div>
      )}

      {!exhausted && state.sick && limit > 0 && (
        <div className="text-xs text-muted-foreground">
          Noch {limit - days} Tag{limit - days === 1 ? "" : "e"} Lohnfortzahlung verbleibend, bevor die Zahlung pausiert.
        </div>
      )}

      {unpaidDays > 0 && (
        <div className="text-xs text-muted-foreground">Nicht bezahlte Tage in diesem Zyklus: <span className="tabular-nums font-medium">{unpaidDays}</span></div>
      )}
    </div>
  );
}

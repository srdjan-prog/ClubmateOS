import { useMemo, useState, useEffect } from "react";
import { useStore } from "@/lib/store";
import {
  useAllContractDetails,
  emptyContractDetails,
  type ContractDetails,
} from "@/lib/contract-details";
import { PageHeader, MetricCard, SectionCard, EmptyState } from "@/components/shared/Primitives";
import { PrimaryButton, GhostButton, Field, TextInput, Dialog, toast } from "@/components/shared/Dialog";
import {
  ArrowLeftRight, UserMinus, UserPlus, Wallet, TrendingDown, TrendingUp,
  RotateCcw, Trash2, Plus, Shield, Hand, Swords, Sparkles, Coins, GripVertical, X,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Default positions (FWD removed; users can add their own)
type PositionDef = { key: string; label: string; icon: typeof Shield };

const DEFAULT_POSITIONS: PositionDef[] = [
  { key: "GK", label: "Goalkeepers", icon: Hand },
  { key: "DEF", label: "Defenders", icon: Shield },
  { key: "MID", label: "Midfielders", icon: ArrowLeftRight },
];

function classifyPosition(pos?: string): string {
  if (!pos) return "MID";
  const p = pos.toUpperCase();
  if (p === "GK") return "GK";
  if (["RB", "LB", "CB", "RWB", "LWB", "DEF"].includes(p)) return "DEF";
  if (["RW", "LW", "ST", "CF", "FW", "FWD"].includes(p)) return "FWD";
  return "MID";
}

type IncomingPlayer = {
  id: string;
  name: string;
  position?: string;
  yearlySalary: number;
  jlp: number;
  signingFee: number;
  agentFee: number;
  transferFee: number;
  contractYears: number;
};

type PromotedPlayer = IncomingPlayer & { positionKey: string };

type CustomPosition = { id: string; label: string };

type SimState = {
  outgoingIds: string[];
  outgoingFees: Record<string, number>;
  incoming: IncomingPlayer[];
  promoted: PromotedPlayer[];
  positionOverrides: Record<string, string>;
  customPositions: CustomPosition[];
};

const KEY = "transfer-sim-v3";

function loadState(): SimState {
  const empty: SimState = {
    outgoingIds: [], outgoingFees: {}, incoming: [], promoted: [], positionOverrides: {}, customPositions: [],
  };
  if (typeof window === "undefined") return empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      outgoingIds: parsed.outgoingIds ?? [],
      outgoingFees: parsed.outgoingFees ?? {},
      incoming: parsed.incoming ?? [],
      promoted: parsed.promoted ?? [],
      positionOverrides: parsed.positionOverrides ?? {},
      customPositions: parsed.customPositions ?? [],
    };
  } catch {
    return empty;
  }
}

const fmt = (n: number) => `€ ${Math.round(n).toLocaleString("de-DE")}`;

function playerYearlyCost(d: ContractDetails): number {
  return (d.yearlySalary || 0) + (d.jlp || 0) + (d.agentFee || 0);
}

function acquisitionCost(d: ContractDetails): number {
  const extras = (d.extraFees || []).reduce((s, f: any) => s + (f.amount || 0), 0);
  return (d.signingFee || 0) + extras;
}

function yearsBetween(a: string, b: string): number {
  if (!a || !b) return 0;
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return ms / (365.25 * 864e5);
}

function computeRestwert(d: ContractDetails, contractEnd: string): number {
  const total = acquisitionCost(d);
  if (total <= 0) return 0;
  const totalYears = Math.max(1, yearsBetween(d.startDate, d.endDate || contractEnd));
  const remaining = Math.max(0, yearsBetween(new Date().toISOString(), d.endDate || contractEnd));
  const ratio = Math.min(1, remaining / totalYears);
  return total * ratio;
}

function computeAmortization(d: ContractDetails, contractEnd: string): number {
  const total = acquisitionCost(d);
  if (total <= 0) return 0;
  const payoff = d.payoffYears && d.payoffYears > 0
    ? d.payoffYears
    : Math.max(1, yearsBetween(d.startDate, d.endDate || contractEnd));
  return total / payoff;
}

function allPositionDefs(state: SimState): PositionDef[] {
  const custom: PositionDef[] = state.customPositions.map((cp) => ({
    key: cp.id,
    label: cp.label,
    icon: Swords,
  }));
  return [...DEFAULT_POSITIONS, ...custom];
}

export function TransferSimulator() {
  const { contracts, players } = useStore();
  const all = useAllContractDetails();
  const playerContracts = useMemo(
    () => contracts.filter((c) => c.personType === "player"),
    [contracts],
  );
  const positionByPersonId = useMemo(() => {
    const m: Record<string, string> = {};
    for (const p of players) m[p.id] = p.position;
    return m;
  }, [players]);

  const [state, setState] = useState<SimState>(() => loadState());
  const [dragOverZone, setDragOverZone] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addPosOpen, setAddPosOpen] = useState(false);
  const [newPosLabel, setNewPosLabel] = useState("");
  const [totalBudget, setTotalBudget] = useState<number>(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(KEY, JSON.stringify(state));
    }
  }, [state]);

  const detailsFor = (id: string): ContractDetails => ({
    ...emptyContractDetails(),
    ...(all[id] ?? {}),
  });

  const squadContracts = playerContracts.filter((c) => !state.outgoingIds.includes(c.id));
  const outgoingContracts = playerContracts.filter((c) => state.outgoingIds.includes(c.id));

  function bucketOf(contractId: string, personId: string): string {
    return (
      state.positionOverrides[contractId] ??
      classifyPosition(positionByPersonId[personId])
    );
  }

  const POSITIONS = allPositionDefs(state);
  const knownKeys = new Set(POSITIONS.map((p) => p.key));

  // Build squad buckets dynamically
  const squadByBucket: Record<string, typeof squadContracts> = {};
  for (const p of POSITIONS) squadByBucket[p.key] = [];
  // Also add any positions referenced by overrides that may no longer exist
  for (const c of squadContracts) {
    const bk = bucketOf(c.id, c.personId);
    if (!squadByBucket[bk]) squadByBucket[bk] = [];
    squadByBucket[bk].push(c);
  }
  const promotedByBucket: Record<string, PromotedPlayer[]> = {};
  for (const p of POSITIONS) promotedByBucket[p.key] = [];
  for (const p of state.promoted) {
    if (!promotedByBucket[p.positionKey]) promotedByBucket[p.positionKey] = [];
    promotedByBucket[p.positionKey].push(p);
  }

  const totals = useMemo(() => {
    const baselineYearly = playerContracts.reduce((s, c) => {
      const d = detailsFor(c.id);
      return s + playerYearlyCost(d) + computeAmortization(d, c.end);
    }, 0);
    const baselineSalaryBonuses = playerContracts.reduce(
      (s, c) => s + playerYearlyCost(detailsFor(c.id)), 0);

    const squadRecurring = squadContracts.reduce((s, c) => s + playerYearlyCost(detailsFor(c.id)), 0);
    const squadAmortization = squadContracts.reduce((s, c) => s + computeAmortization(detailsFor(c.id), c.end), 0);
    const squadRestwert = squadContracts.reduce((s, c) => s + computeRestwert(detailsFor(c.id), c.end), 0);

    const promotedRecurring = state.promoted.reduce(
      (s, p) => s + (p.yearlySalary || 0) + (p.jlp || 0) + (p.agentFee || 0), 0);
    const promotedAmortization = state.promoted.reduce((s, p) => {
      const total = (p.transferFee || 0) + (p.signingFee || 0);
      return s + (p.contractYears > 0 ? total / p.contractYears : total);
    }, 0);

    const incomingRecurring = state.incoming.reduce(
      (s, p) => s + (p.yearlySalary || 0) + (p.jlp || 0) + (p.agentFee || 0), 0);
    const incomingAmortization = state.incoming.reduce((s, p) => {
      const total = (p.transferFee || 0) + (p.signingFee || 0);
      return s + (p.contractYears > 0 ? total / p.contractYears : total);
    }, 0);

    const incomingOneTime = [...state.incoming, ...state.promoted].reduce(
      (s, p) => s + (p.signingFee || 0) + (p.transferFee || 0), 0);

    const salesIncome = outgoingContracts.reduce(
      (s, c) => s + (state.outgoingFees[c.id] || 0), 0);

    const restwertSaved = outgoingContracts.reduce(
      (s, c) => s + computeRestwert(detailsFor(c.id), c.end), 0);

    const simulatedYearly =
      squadRecurring + squadAmortization +
      promotedRecurring + promotedAmortization +
      incomingRecurring + incomingAmortization;

    const yearlyDelta = simulatedYearly - baselineYearly;
    const netOneTime = incomingOneTime - salesIncome - restwertSaved;

    const newSalaryBonuses = promotedRecurring + incomingRecurring;
    const newPlayersSpend = incomingOneTime;

    return {
      baselineYearly, baselineSalaryBonuses, simulatedYearly, yearlyDelta,
      squadRestwert, restwertSaved, salesIncome, incomingOneTime, netOneTime,
      newSalaryBonuses, newPlayersSpend,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, state, playerContracts]);


  function handleDrop(zone: string, e: React.DragEvent) {
    e.preventDefault();
    setDragOverZone(null);
    const data = e.dataTransfer.getData("application/json");
    if (!data) return;
    let payload: { kind: "squad" | "promoted" | "incoming" | "outgoing"; id: string };
    try { payload = JSON.parse(data); } catch { return; }

    setState((prev) => {
      const next: SimState = {
        outgoingIds: [...prev.outgoingIds],
        outgoingFees: { ...prev.outgoingFees },
        incoming: [...prev.incoming],
        promoted: [...prev.promoted],
        positionOverrides: { ...prev.positionOverrides },
        customPositions: [...prev.customPositions],
      };

      if (zone.startsWith("pos:")) {
        const pos = zone.slice(4);
        if (payload.kind === "squad") {
          next.positionOverrides[payload.id] = pos;
          next.outgoingIds = next.outgoingIds.filter((id) => id !== payload.id);
        } else if (payload.kind === "outgoing") {
          next.outgoingIds = next.outgoingIds.filter((id) => id !== payload.id);
          delete next.outgoingFees[payload.id];
          next.positionOverrides[payload.id] = pos;
        } else if (payload.kind === "promoted") {
          next.promoted = next.promoted.map((p) =>
            p.id === payload.id ? { ...p, positionKey: pos } : p);
        } else if (payload.kind === "incoming") {
          const found = next.incoming.find((p) => p.id === payload.id);
          if (found) {
            next.incoming = next.incoming.filter((p) => p.id !== payload.id);
            next.promoted.push({ ...found, positionKey: pos });
            toast(`Promoted ${found.name} to squad`, "success");
          }
        }
        return next;
      }

      if (zone === "out") {
        if (payload.kind === "squad") {
          if (!next.outgoingIds.includes(payload.id)) next.outgoingIds.push(payload.id);
        } else if (payload.kind === "promoted") {
          next.promoted = next.promoted.filter((p) => p.id !== payload.id);
          toast("Removed promoted player", "success");
        } else if (payload.kind === "incoming") {
          next.incoming = next.incoming.filter((p) => p.id !== payload.id);
          toast("Removed proposed signing", "success");
        }
        return next;
      }

      if (zone === "in") {
        if (payload.kind === "outgoing") {
          next.outgoingIds = next.outgoingIds.filter((id) => id !== payload.id);
          delete next.outgoingFees[payload.id];
        } else if (payload.kind === "promoted") {
          const found = next.promoted.find((p) => p.id === payload.id);
          if (found) {
            next.promoted = next.promoted.filter((p) => p.id !== payload.id);
            const { positionKey, ...rest } = found;
            next.incoming.push(rest);
          }
        }
        return next;
      }

      return next;
    });
  }

  function resetAll() {
    setState({ outgoingIds: [], outgoingFees: {}, incoming: [], promoted: [], positionOverrides: {}, customPositions: [] });
    toast("Simulation reset", "success");
  }

  function updateOutgoingFee(id: string, fee: number) {
    setState((prev) => ({ ...prev, outgoingFees: { ...prev.outgoingFees, [id]: fee } }));
  }

  function updateIncoming(id: string, patch: Partial<IncomingPlayer>) {
    setState((prev) => ({
      ...prev,
      incoming: prev.incoming.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      promoted: prev.promoted.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }

  function removeIncoming(id: string) {
    setState((prev) => ({
      ...prev,
      incoming: prev.incoming.filter((p) => p.id !== id),
      promoted: prev.promoted.filter((p) => p.id !== id),
    }));
  }

  function addIncoming(p: IncomingPlayer) {
    setState((prev) => ({ ...prev, incoming: [...prev.incoming, p] }));
  }

  function addPosition() {
    const label = newPosLabel.trim();
    if (!label) {
      toast("Position name required", "danger");
      return;
    }
    const id = `pos-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      customPositions: [...prev.customPositions, { id, label }],
    }));
    setNewPosLabel("");
    setAddPosOpen(false);
    toast(`Added position "${label}"`, "success");
  }

  function removePosition(id: string) {
    setState((prev) => {
      const next: SimState = {
        ...prev,
        customPositions: prev.customPositions.filter((p) => p.id !== id),
        positionOverrides: { ...prev.positionOverrides },
        promoted: [...prev.promoted],
      };
      // Demote any promoted players in this position back to incoming
      const toDemote = next.promoted.filter((p) => p.positionKey === id);
      for (const p of toDemote) {
        const { positionKey, ...rest } = p;
        next.incoming.push(rest);
      }
      next.promoted = next.promoted.filter((p) => p.positionKey !== id);
      // Clear overrides pointing to this position
      for (const contractId of Object.keys(next.positionOverrides)) {
        if (next.positionOverrides[contractId] === id) {
          delete next.positionOverrides[contractId];
        }
      }
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sporting"
        title="Transfer Simulator"
        description="Drag squad players between positions, send them to outgoing to simulate sales, or promote hypothetical signings into the squad to see the financial impact — including the Restwert (remaining acquisition cost) still owed on each player."
        actions={
          <>
            <GhostButton onClick={resetAll}>
              <RotateCcw className="h-3.5 w-3.5 mr-1.5 inline" /> Reset
            </GhostButton>
            <PrimaryButton onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5 mr-1.5 inline" /> Add signing
            </PrimaryButton>
          </>
        }
      />

      {/* Financial summary — row 1: current & simulated */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Current spend"
          value={fmt(totals.baselineYearly)}
          icon={<Wallet className="h-4 w-4" />}
          hint="Salaries + JLP + agent + amortization"
        />
        <MetricCard
          label="Current salary & bonuses"
          value={fmt(totals.baselineSalaryBonuses)}
          icon={<Coins className="h-4 w-4" />}
          hint="Salaries + JLP + agent (no amortization)"
        />
        <MetricCard
          label="Simulated annual"
          value={fmt(totals.simulatedYearly)}
          icon={<ArrowLeftRight className="h-4 w-4" />}
          hint="After outgoing, promoted & incoming"
        />
        <MetricCard
          label="Annual change"
          value={
            <span className={cn(totals.yearlyDelta > 0 ? "text-rose-600" : "text-emerald-600")}>
              {totals.yearlyDelta > 0 ? "+" : ""}{fmt(totals.yearlyDelta)}
            </span>
          }
          icon={totals.yearlyDelta > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          hint="Change in recurring + amortization"
        />
      </div>

      {/* Financial summary — row 2: budget & one-time */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border rounded-xl p-4 flex flex-col gap-1">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Wallet className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Total budget</span>
          </div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-lg font-bold tabular-nums text-muted-foreground">€</span>
            <input
              type="number"
              value={totalBudget || ""}
              onChange={(e) => setTotalBudget(Math.max(0, Number(e.target.value)))}
              className="w-full text-lg font-bold tabular-nums bg-transparent border-b-2 border-dashed border-muted-foreground/30 focus:border-primary outline-none transition-colors"
              placeholder="Enter budget..."
            />
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Headroom: <span className={cn(totalBudget - totals.simulatedYearly >= 0 ? "text-emerald-600" : "text-rose-600", "font-semibold")}>{fmt(totalBudget - totals.simulatedYearly)}</span>
          </div>
        </div>
        <MetricCard
          label="Squad Restwert"
          value={fmt(totals.squadRestwert)}
          icon={<Coins className="h-4 w-4" />}
          hint="Remaining acquisition cost on squad"
        />
        <MetricCard
          label="Restwert freed"
          value={<span className="text-emerald-600">{fmt(totals.restwertSaved)}</span>}
          icon={<Sparkles className="h-4 w-4" />}
          hint="Saved by selling outgoing players"
        />
        <MetricCard
          label="Net one-time"
          value={
            <span className={cn(totals.netOneTime > 0 ? "text-rose-600" : "text-emerald-600")}>
              {totals.netOneTime > 0 ? "+" : ""}{fmt(totals.netOneTime)}
            </span>
          }
          icon={<UserPlus className="h-4 w-4" />}
          hint="Transfer & signing − sales − Restwert freed"
        />
      </div>

      {/* Financial summary — row 3: new players only */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard
          label="New salary & bonuses spend"
          value={fmt(totals.newSalaryBonuses)}
          icon={<Coins className="h-4 w-4" />}
          hint="Salaries + JLP + agent for incoming & promoted"
        />
        <MetricCard
          label="New players money spent"
          value={fmt(totals.newPlayersSpend)}
          icon={<UserPlus className="h-4 w-4" />}
          hint="Transfer + signing fees for incoming & promoted"
        />
      </div>



      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Current squad — divided by position */}
        <div className="lg:col-span-2 space-y-3">
          {POSITIONS.map(({ key, label, icon: Icon }) => {
            const squadList = squadByBucket[key] ?? [];
            const promList = promotedByBucket[key] ?? [];
            const count = squadList.length + promList.length;
            const isOver = dragOverZone === `pos:${key}`;
            const isCustom = !DEFAULT_POSITIONS.find((d) => d.key === key);
            return (
              <div
                key={key}
                onDragOver={(e) => { e.preventDefault(); setDragOverZone(`pos:${key}`); }}
                onDragLeave={() => setDragOverZone(null)}
                onDrop={(e) => handleDrop(`pos:${key}`, e)}
                className={cn(
                  "rounded-xl border bg-surface shadow-card transition-colors",
                  isOver ? "border-primary bg-primary/5" : "border-border",
                )}
              >
                <div className="px-4 py-2.5 border-b border-border flex items-center gap-2">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <div className="text-sm font-medium">{label}</div>
                  <span className="text-[11px] text-muted-foreground">({count})</span>
                  {isCustom && (
                    <button
                      onClick={() => removePosition(key)}
                      className="ml-auto text-muted-foreground hover:text-rose-600"
                      title="Remove position"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-border">
                  {squadList.map((c) => {
                    const d = detailsFor(c.id);
                    const yr = playerYearlyCost(d);
                    const amort = computeAmortization(d, c.end);
                    const rest = computeRestwert(d, c.end);
                    return (
                      <li
                        key={c.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData("application/json",
                            JSON.stringify({ kind: "squad", id: c.id }));
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        className="flex items-center justify-between gap-3 py-2 px-3 hover:bg-accent/30 cursor-grab active:cursor-grabbing"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{c.personName}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {positionByPersonId[c.personId] || "—"} · Until {c.end.slice(0, 7)}
                          </div>
                          <div className="text-[11px] text-amber-700 dark:text-amber-500">
                            Restwert {fmt(rest)}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-medium tabular-nums">{fmt(yr + amort)}/yr</div>
                          <div className="text-[10px] text-muted-foreground tabular-nums">
                            Wages {fmt(yr)} · Amort {fmt(amort)}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                  {promList.map((p) => {
                    const amort = p.contractYears > 0
                      ? ((p.transferFee || 0) + (p.signingFee || 0)) / p.contractYears
                      : 0;
                    const yr = (p.yearlySalary || 0) + (p.jlp || 0) + (p.agentFee || 0);
                    return (
                      <li
                        key={p.id}
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData("application/json",
                            JSON.stringify({ kind: "promoted", id: p.id }))
                        }
                        className="flex items-center justify-between gap-3 py-2 px-3 bg-emerald-500/5 hover:bg-emerald-500/10 cursor-grab active:cursor-grabbing"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">
                            {p.name}
                            <span className="ml-1.5 text-[9px] uppercase tracking-wide text-emerald-700 dark:text-emerald-400">Promoted</span>
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {p.position || "—"} · {p.contractYears}y
                          </div>
                          <div className="text-[11px] text-amber-700 dark:text-amber-500">
                            Restwert {fmt((p.transferFee || 0) + (p.signingFee || 0))}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-medium tabular-nums">{fmt(yr + amort)}/yr</div>
                          <div className="text-[10px] text-muted-foreground tabular-nums">
                            Wages {fmt(yr)} · Amort {fmt(amort)}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                  {count === 0 && (
                    <li className="text-[11px] text-muted-foreground text-center py-4 italic">
                      Drop players here
                    </li>
                  )}
                </ul>
              </div>
            );
          })}

          {/* Add position button */}
          <button
            onClick={() => setAddPosOpen(true)}
            className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-surface-muted/30 hover:bg-surface-muted/60 py-3 text-sm text-muted-foreground transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add position
          </button>
        </div>

        {/* Right column: outgoing + incoming */}
        <div className="space-y-4">
          {/* Outgoing zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOverZone("out"); }}
            onDragLeave={() => setDragOverZone(null)}
            onDrop={(e) => handleDrop("out", e)}
            className={cn(
              "rounded-xl border-2 border-dashed bg-surface shadow-card transition-colors",
              dragOverZone === "out" ? "border-rose-500 bg-rose-500/5" : "border-border",
            )}
          >
            <div className="px-4 py-3 border-b border-border flex items-center gap-2">
              <UserMinus className="h-4 w-4 text-rose-600" />
              <div>
                <div className="text-sm font-medium">Outgoing ({outgoingContracts.length})</div>
                <div className="text-[11px] text-muted-foreground">Drag here to sell or release</div>
              </div>
            </div>
            <ul className="p-3 space-y-2 max-h-[320px] overflow-y-auto">
              {outgoingContracts.map((c) => {
                const d = detailsFor(c.id);
                const yr = playerYearlyCost(d);
                const amort = computeAmortization(d, c.end);
                const rest = computeRestwert(d, c.end);
                const saleFee = state.outgoingFees[c.id] ?? 0;
                const totalSaved = yr + amort + rest;
                const totalImpact = totalSaved + saleFee;
                return (
                  <li
                    key={c.id}
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData("application/json",
                        JSON.stringify({ kind: "outgoing", id: c.id }))
                    }
                    className="rounded-md border border-border bg-surface-muted/40 p-2.5 cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{c.personName}</div>
                        <div className="text-[10px] text-muted-foreground">
                          {positionByPersonId[c.personId] || "—"} · Until {c.end.slice(0, 7)}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setState((prev) => {
                            const next = { ...prev, outgoingFees: { ...prev.outgoingFees } };
                            next.outgoingIds = prev.outgoingIds.filter((id) => id !== c.id);
                            delete next.outgoingFees[c.id];
                            return next;
                          });
                        }}
                        className="text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        Return
                      </button>
                    </div>

                    {/* Money saved breakdown */}
                    <div className="mt-2 rounded border border-emerald-500/20 bg-emerald-500/5 p-2 space-y-1">
                      <div className="text-[10px] uppercase tracking-wide font-medium text-emerald-700 dark:text-emerald-400">
                        Money saved
                      </div>
                      <Row label="Salary + bonuses (per year)" value={fmt(yr)} />
                      <Row label="Amortization (per year)" value={fmt(amort)} />
                      <Row label="Restwert — remaining buy-off" value={fmt(rest)} />
                      <div className="border-t border-emerald-500/20 pt-1 mt-1 flex justify-between text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        <span>Total saved</span>
                        <span className="tabular-nums">{fmt(totalSaved)}</span>
                      </div>
                    </div>

                    {/* Money earned */}
                    <div className="mt-2 rounded border border-sky-500/20 bg-sky-500/5 p-2 space-y-1">
                      <label className="text-[10px] uppercase tracking-wide font-medium text-sky-700 dark:text-sky-400 block">
                        Money earned (sale fee €)
                      </label>
                      <input
                        type="number"
                        value={state.outgoingFees[c.id] ?? ""}
                        onChange={(e) => updateOutgoingFee(c.id, parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        className="w-full text-xs px-2 py-1 rounded border border-border bg-surface tabular-nums"
                      />
                    </div>

                    {/* Total impact */}
                    <div className="mt-2 flex justify-between items-center px-2 py-1.5 rounded bg-primary/10 border border-primary/20">
                      <span className="text-[11px] font-semibold">Total gain from selling</span>
                      <span className="text-sm font-bold tabular-nums text-primary">{fmt(totalImpact)}</span>
                    </div>
                  </li>
                );
              })}
              {outgoingContracts.length === 0 && (
                <li className="text-xs text-muted-foreground text-center py-6">
                  Drop a player here to simulate selling
                </li>
              )}
            </ul>
          </div>

          {/* Incoming zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOverZone("in"); }}
            onDragLeave={() => setDragOverZone(null)}
            onDrop={(e) => handleDrop("in", e)}
            className={cn(
              "rounded-xl border-2 border-dashed bg-surface shadow-card transition-colors",
              dragOverZone === "in" ? "border-emerald-500 bg-emerald-500/5" : "border-border",
            )}
          >
            <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-emerald-600" />
                <div>
                  <div className="text-sm font-medium">Incoming ({state.incoming.length})</div>
                  <div className="text-[11px] text-muted-foreground">Drag onto a position to promote</div>
                </div>
              </div>
              <button
                onClick={() => setAddOpen(true)}
                className="text-[11px] inline-flex items-center gap-1 px-2 py-1 rounded border border-border hover:bg-accent"
              >
                <Plus className="h-3 w-3" /> New
              </button>
            </div>
            <ul className="p-3 space-y-2 max-h-[360px] overflow-y-auto">
              {state.incoming.map((p) => (
                <li
                  key={p.id}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("application/json",
                      JSON.stringify({ kind: "incoming", id: p.id }))
                  }
                  className="rounded-md border border-border bg-surface-muted/40 p-2.5 cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{p.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {p.position || "Player"} · {p.contractYears}y
                      </div>
                    </div>
                    <button
                      onClick={() => removeIncoming(p.id)}
                      className="text-muted-foreground hover:text-rose-600"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
                    <NumberInput label="Salary/yr" value={p.yearlySalary} onChange={(v) => updateIncoming(p.id, { yearlySalary: v })} />
                    <NumberInput label="JLP max" value={p.jlp} onChange={(v) => updateIncoming(p.id, { jlp: v })} />
                    <NumberInput label="Transfer fee" value={p.transferFee} onChange={(v) => updateIncoming(p.id, { transferFee: v })} />
                    <NumberInput label="Signing fee" value={p.signingFee} onChange={(v) => updateIncoming(p.id, { signingFee: v })} />
                    <NumberInput label="Agent fee" value={p.agentFee} onChange={(v) => updateIncoming(p.id, { agentFee: v })} />
                    <NumberInput label="Years" value={p.contractYears} onChange={(v) => updateIncoming(p.id, { contractYears: v })} />
                  </div>
                  <div className="mt-2 text-[11px] text-rose-600">
                    Adds {fmt((p.yearlySalary || 0) + (p.jlp || 0) + (p.agentFee || 0) + (p.contractYears > 0 ? ((p.transferFee || 0) + (p.signingFee || 0)) / p.contractYears : 0))}/yr
                  </div>
                </li>
              ))}
              {state.incoming.length === 0 && (
                <li className="text-xs text-muted-foreground text-center py-6">
                  No hypothetical signings yet
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {squadContracts.length === 0 && (
        <SectionCard title="Squad is empty">
          <div className="p-4">
            <EmptyState title="All players moved out" description="Return players from the outgoing zone to repopulate the squad." />
          </div>
        </SectionCard>
      )}

      <AddSigningDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(p) => {
          addIncoming(p);
          setAddOpen(false);
          toast(`Added ${p.name}`, "success");
        }}
      />

      {/* Add Position Dialog */}
      <Dialog
        open={addPosOpen}
        onClose={() => { setAddPosOpen(false); setNewPosLabel(""); }}
        title="Add position"
        description="Create a new position bucket to organize your squad."
        size="sm"
        footer={
          <>
            <GhostButton onClick={() => { setAddPosOpen(false); setNewPosLabel(""); }}>Cancel</GhostButton>
            <PrimaryButton onClick={addPosition}>Add position</PrimaryButton>
          </>
        }
      >
        <Field label="Position name" required>
          <TextInput
            value={newPosLabel}
            onChange={(e) => setNewPosLabel(e.target.value)}
            placeholder="e.g. Forwards, Wingers, Strikers"
            autoFocus
          />
        </Field>
      </Dialog>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center gap-2 text-[11px]">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums font-medium">{value}</span>
    </div>
  );
}

function NumberInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</span>
      <input
        type="number"
        value={value || ""}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        placeholder="0"
        className="w-full px-1.5 py-0.5 rounded border border-border bg-surface tabular-nums text-[11px]"
      />
    </label>
  );
}

function AddSigningDialog({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (p: IncomingPlayer) => void;
}) {
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [yearlySalary, setYearlySalary] = useState("5000000");
  const [jlp, setJlp] = useState("500000");
  const [transferFee, setTransferFee] = useState("25000000");
  const [signingFee, setSigningFee] = useState("1000000");
  const [agentFee, setAgentFee] = useState("400000");
  const [contractYears, setContractYears] = useState("4");

  function submit() {
    if (!name.trim()) {
      toast("Name required", "danger");
      return;
    }
    onAdd({
      id: `inc-${Date.now()}`,
      name: name.trim(),
      position: position.trim(),
      yearlySalary: parseFloat(yearlySalary) || 0,
      jlp: parseFloat(jlp) || 0,
      transferFee: parseFloat(transferFee) || 0,
      signingFee: parseFloat(signingFee) || 0,
      agentFee: parseFloat(agentFee) || 0,
      contractYears: parseFloat(contractYears) || 1,
    });
    setName("");
    setPosition("");
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add hypothetical signing"
      description="Create a player with sample contract numbers to simulate."
      size="md"
      footer={
        <>
          <GhostButton onClick={onClose}>Cancel</GhostButton>
          <PrimaryButton onClick={submit}>Add to incoming</PrimaryButton>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name" required>
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Florian Wirtz" autoFocus />
        </Field>
        <Field label="Position">
          <TextInput value={position} onChange={(e) => setPosition(e.target.value)} placeholder="AM / RW / CB / GK" />
        </Field>
        <Field label="Yearly salary (€)">
          <TextInput type="number" value={yearlySalary} onChange={(e) => setYearlySalary(e.target.value)} />
        </Field>
        <Field label="JLP max (€)">
          <TextInput type="number" value={jlp} onChange={(e) => setJlp(e.target.value)} />
        </Field>
        <Field label="Transfer fee (€)">
          <TextInput type="number" value={transferFee} onChange={(e) => setTransferFee(e.target.value)} />
        </Field>
        <Field label="Signing fee (€)">
          <TextInput type="number" value={signingFee} onChange={(e) => setSigningFee(e.target.value)} />
        </Field>
        <Field label="Agent fee (€)">
          <TextInput type="number" value={agentFee} onChange={(e) => setAgentFee(e.target.value)} />
        </Field>
        <Field label="Contract length (years)">
          <TextInput type="number" value={contractYears} onChange={(e) => setContractYears(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  );
}

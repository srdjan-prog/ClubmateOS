import { Link } from "@tanstack/react-router";
import { PageHeader, SectionCard, PermissionWarning } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";
import { useAllContractDetails, useAllContractSavedAt } from "@/lib/contract-details";
import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { PlayerContractsSummary } from "./PlayerContractsSummary";

export function ContractsListPage({ personType, title }: { personType: "player" | "staff"; title: string }) {
  const { contracts } = useStore();
  const all = useAllContractDetails();
  const savedAtMap = useAllContractSavedAt();
  const isPlayers = personType === "player";

  const playerContracts = useMemo(() => contracts.filter(c => c.personType === personType), [contracts, personType]);

  const rows = useMemo(() => playerContracts.map(c => {
    const d = all[c.id];
    return {
      ...c,
      type: d?.contractType || c.type,
      start: d?.startDate || c.start,
      end: d?.endDate || c.end,
    };
  }), [all, playerContracts]);

  const isExpiring = (end: string | undefined) => {
    if (!end) return false;
    const d = (new Date(end).getTime() - Date.now()) / 864e5;
    return d > 0 && d <= 180;
  };

  return (
    <>
      <PageHeader title={title} description="Click any row to open and edit full contract details. Values update from each contract's Details page." />

      {isPlayers && <PlayerContractsSummary />}




      <SectionCard title={title}>
        <PermissionWarning message="Compensation amounts are restricted. Authorized roles see full financial fields." />
        <div className="overflow-x-auto -mx-5 mt-4">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">{isPlayers ? "Player" : "Person"}</th>
                <th className="text-left px-2 py-2 font-medium">Type</th>
                <th className="text-left px-2 py-2 font-medium">Start</th>
                <th className="text-left px-2 py-2 font-medium">End</th>
                <th className="text-left px-2 py-2 font-medium">Status</th>
                <th className="px-5 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(c => (
                <tr key={c.id} className="hover:bg-surface-muted/50 group">
                  <td className="px-5 py-2 font-medium">
                    <Link to="/contracts/$contractId" params={{ contractId: c.id }} className="text-primary hover:underline">
                      {c.personName}
                    </Link>
                    <div className="text-[11px] font-normal text-muted-foreground">
                      {savedAtMap[c.id]
                        ? `Last updated ${new Date(savedAtMap[c.id]).toLocaleDateString()}`
                        : "Not yet updated"}
                    </div>
                  </td>
                  <td className="px-2 py-2">{c.type}</td>
                  <td className="px-2 py-2 tabular-nums text-muted-foreground">{c.start || "—"}</td>
                  <td className="px-2 py-2 tabular-nums">{c.end || "—"}</td>
                  <td className="px-2 py-2">
                    <div className="flex items-center gap-1.5">
                      <StatusPill value="active" />
                      {isExpiring(c.end) && <StatusPill value="expiring" />}
                    </div>
                  </td>
                  <td className="px-5 py-2 text-right">
                    <Link to="/contracts/$contractId" params={{ contractId: c.id }} className="inline-flex items-center text-xs text-muted-foreground group-hover:text-foreground">
                      Details <ChevronRight className="h-3 w-3 ml-0.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

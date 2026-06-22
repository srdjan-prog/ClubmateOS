import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, PermissionWarning } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";
import {
  FinancialHealthBoard, CashRunwayHero, SalaryMassBreakdown, RevenueStreams, AcademyPipeline,
} from "@/components/dashboard/ClubOSWidgets";

export const Route = createFileRoute("/finance")({
  head: () => ({ meta: [{ title: "Finance — FC Bayern OS" }, { name: "description", content: "Financial health dashboard, cash runway, salary mass, revenue streams, and academy monetisation." }] }),
  component: FinancePage,
});

function FinancePage() {
  const { finance } = useStore();
  const fmt = (n: number) => `€${(n / 1e6).toFixed(2)}m`;
  void fmt;

  return (
    <>
      <PageHeader title="Finance" description="Financial health, cash runway, salary mass and revenue. Sensitive figures restricted to authorized roles." />
      <PermissionWarning message="Detailed financial breakdowns are restricted to Finance, GM, Sporting Director, and Board roles." />

      <FinancialHealthBoard />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <CashRunwayHero />
          <SalaryMassBreakdown />
        </div>
        <div className="space-y-4">
          <AcademyPipeline />
        </div>
      </div>

      <RevenueStreams />


      <SectionCard title="Records">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Category</th>
                <th className="text-left px-2 py-2 font-medium">Department</th>
                <th className="text-left px-2 py-2 font-medium">Type</th>
                <th className="text-right px-2 py-2 font-medium">Amount</th>
                <th className="text-left px-2 py-2 font-medium">Due</th>
                <th className="text-left px-5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {finance.map(f => (
                <tr key={f.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-2 font-medium">{f.category}</td>
                  <td className="px-2 py-2 text-muted-foreground">{f.dept}</td>
                  <td className="px-2 py-2 capitalize">{f.type}</td>
                  <td className="px-2 py-2 text-right tabular-nums">€{f.amount.toLocaleString()}</td>
                  <td className="px-2 py-2 text-muted-foreground tabular-nums">{new Date(f.dueDate).toLocaleDateString()}</td>
                  <td className="px-5 py-2"><StatusPill value={f.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

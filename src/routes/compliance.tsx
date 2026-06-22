import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard, AlertBanner } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/compliance")({
  head: () => ({ meta: [{ title: "Compliance — FC Bayern OS" }, { name: "description", content: "Compliance items, evidence, owners, due dates, and readiness reports." }] }),
  component: CompliancePage,
});

function CompliancePage() {
  const { compliance } = useStore();
  const overdue = compliance.filter(c => new Date(c.dueDate) < new Date() && c.status !== "approved").length;
  const byStatus = (s: string) => compliance.filter(c => c.status === s).length;

  return (
    <>
      <PageHeader title="Compliance" description="Track licensing readiness across categories. FC Bayern OS organizes evidence and workflows — it does not guarantee compliance outcomes." actions={<button className="px-3 py-1.5 text-xs rounded-md border border-border hover:bg-accent">Export readiness report (placeholder)</button>} />
      {overdue > 0 && <AlertBanner tone="danger">{overdue} compliance item(s) past due.</AlertBanner>}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <MetricCard label="Total" value={compliance.length} />
        <MetricCard label="In progress" value={byStatus("in_progress")} />
        <MetricCard label="Evidence needed" value={byStatus("evidence_needed")} />
        <MetricCard label="Submitted" value={byStatus("submitted")} />
        <MetricCard label="Approved" value={byStatus("approved")} />
      </div>

      <SectionCard title="Compliance items">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Requirement</th>
                <th className="text-left px-2 py-2 font-medium">Category</th>
                <th className="text-left px-2 py-2 font-medium">Owner</th>
                <th className="text-left px-2 py-2 font-medium">Due</th>
                <th className="text-left px-2 py-2 font-medium">Risk</th>
                <th className="text-left px-5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {compliance.map(c => (
                <tr key={c.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-2 font-medium">{c.requirement}</td>
                  <td className="px-2 py-2 text-muted-foreground">{c.category}</td>
                  <td className="px-2 py-2">{c.owner}</td>
                  <td className="px-2 py-2 tabular-nums text-muted-foreground">{new Date(c.dueDate).toLocaleDateString()}</td>
                  <td className="px-2 py-2"><StatusPill value={c.risk} /></td>
                  <td className="px-5 py-2"><StatusPill value={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

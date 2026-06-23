import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import {
  DataHealthScore, RiskMatrix, KpiTile,
} from "@/components/shared/Governance";
import { dataHealthScore } from "@/lib/club-data";
import {
  useRisks, useSnapshots, useDecisions, useActionItems,
} from "@/lib/club-data-db";
import { cn } from "@/lib/utils";
import { Archive, ShieldAlert, TrendingUp, Camera } from "lucide-react";

export const Route = createFileRoute("/executive")({
  head: () => ({ meta: [
    { title: "Executive Cockpit — FC Bayern OS" },
    { name: "description", content: "Leadership view: risks, decisions, data health, snapshots, and the institutional state of the club." },
  ]}),
  component: ExecutivePage,
});

const riskStatusTone: Record<string, string> = {
  open: "bg-rose-100 text-rose-700 ring-rose-200",
  monitoring: "bg-amber-100 text-amber-700 ring-amber-200",
  mitigated: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  accepted: "bg-sky-100 text-sky-700 ring-sky-200",
  closed: "bg-slate-100 text-slate-500 ring-slate-200",
};

function ExecutivePage() {
  const risks = useRisks();
  const snapshots = useSnapshots();
  const decisions = useDecisions();
  const actionItems = useActionItems();
  const health = dataHealthScore();
  const openRisks = risks.filter(r => r.status === "open" || r.status === "monitoring");
  const highRisks = openRisks.filter(r => r.likelihood * r.impact >= 12).length;
  const decisionsApproved = decisions.filter(d => d.status === "approved").length;
  const openActions = actionItems.filter(a => a.status !== "done" && a.status !== "cancelled").length;

  return (
    <>
      <PageHeader
        eyebrow="Club Data Core"
        title="Executive Cockpit"
        description="The leadership single source of truth: risk posture, decisions on record, data quality, and season snapshots."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Open risks" value={openRisks.length} hint={`${highRisks} high severity`} icon={<ShieldAlert className="h-4 w-4" />} />
        <MetricCard label="Decisions on record" value={decisions.length} hint={`${decisionsApproved} approved`} />
        <MetricCard label="Open action items" value={openActions} hint="Across all departments" />
        <MetricCard label="Snapshots captured" value={snapshots.length} hint="Point-in-time archives" icon={<Camera className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Data health" description="Aggregate quality across critical entities.">
          <div className="flex items-center gap-6">
            <DataHealthScore score={health} size="lg" />
            <div className="space-y-2 text-sm flex-1">
              <KpiTile label="Critical issues" value={1} accent="rose" hint="Safeguarding consent" />
              <KpiTile label="High issues" value={5} accent="amber" hint="Across players, contracts, compliance" />
              <KpiTile label="Medium issues" value={3} accent="sky" hint="Documents nearing expiry" />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Risk matrix" description="Likelihood × impact, all categories." className="lg:col-span-2">
          <RiskMatrix items={openRisks.map(r => ({ id: r.id, title: r.title, likelihood: r.likelihood, impact: r.impact, category: r.category }))} />
        </SectionCard>
      </div>

      <SectionCard title="Risk register">
        <div className="overflow-x-auto -mx-5">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="text-left font-medium px-5 py-2">Risk</th>
                <th className="text-left font-medium px-3 py-2">Category</th>
                <th className="text-left font-medium px-3 py-2">Owner</th>
                <th className="text-center font-medium px-3 py-2">L</th>
                <th className="text-center font-medium px-3 py-2">I</th>
                <th className="text-left font-medium px-3 py-2">Mitigation</th>
                <th className="text-left font-medium px-3 py-2">Status</th>
                <th className="text-left font-medium px-3 py-2">Review</th>
              </tr>
            </thead>
            <tbody>
              {risks.map(r => (
                <tr key={r.id} className="border-b border-border last:border-b-0 align-top">
                  <td className="px-5 py-3">
                    <div className="font-medium">{r.title}</div>
                    <div className="text-xs text-muted-foreground max-w-sm">{r.description}</div>
                  </td>
                  <td className="px-3 py-3 capitalize">{r.category.replace(/_/g, " ")}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{r.owner}</td>
                  <td className="px-3 py-3 text-center tabular-nums">{r.likelihood}</td>
                  <td className="px-3 py-3 text-center tabular-nums">{r.impact}</td>
                  <td className="px-3 py-3 text-xs max-w-xs">{r.mitigation}</td>
                  <td className="px-3 py-3">
                    <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset capitalize", riskStatusTone[r.status])}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-xs">{new Date(r.reviewDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Snapshots & archives" description="Point-in-time captures — squads, windows, contracts, board packs.">
        <ul className="-mx-5 divide-y divide-border">
          {snapshots.map(s => (
            <li key={s.id} className="px-5 py-3 flex items-start gap-3">
              <div className="h-9 w-9 rounded-md bg-surface-muted flex items-center justify-center shrink-0">
                <Archive className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">{s.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.summary}</div>
                <div className="text-[11px] text-muted-foreground mt-1">
                  {s.scope} · {s.season} · captured {new Date(s.capturedAt).toLocaleDateString()} by {s.capturedBy} · {s.recordCount} records
                </div>
              </div>
              <button className="text-xs px-2.5 py-1 rounded-md ring-1 ring-inset ring-border bg-surface hover:bg-accent text-muted-foreground hover:text-foreground transition">
                View snapshot
              </button>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Recent strategic decisions" description="High-impact decisions on the institutional record.">
        <ul className="-mx-5 divide-y divide-border">
          {decisions.filter(d => d.decisionType === "strategic" || d.decisionType === "financial").map(d => (
            <li key={d.id} className="px-5 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="text-sm font-medium">{d.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{d.rationale}</div>
                  <div className="text-[11px] text-muted-foreground mt-1">
                    Owner: {d.owner} · Approvers: {d.approvers.join(", ")} · Effective {new Date(d.effectiveDate).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-emerald-600 text-xs">
                  <TrendingUp className="h-3.5 w-3.5" /> {d.status}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </>
  );
}

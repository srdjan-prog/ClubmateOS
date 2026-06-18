import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { FileBarChart, Download } from "lucide-react";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — FC Bayern OS" }, { name: "description", content: "Report center: board summary, squad, medical availability, transfer, contract, compliance, and season review." }] }),
  component: ReportsPage,
});

const REPORTS = [
  { title: "Board summary", desc: "Top-line operational, sporting, and compliance snapshot." },
  { title: "Squad report", desc: "Roster, age profile, contracts, availability." },
  { title: "Player report", desc: "Individual profile with sporting, contract, and availability." },
  { title: "Medical availability", desc: "Safe availability summary (no clinical detail)." },
  { title: "Injury report (restricted)", desc: "Clinical injury detail for authorized roles." },
  { title: "Transfer report", desc: "Pipeline, commitments, deadlines, approvals." },
  { title: "Scouting report", desc: "Targets, reports, ratings, watchlists." },
  { title: "Finance report", desc: "Budget vs actual, commitments, payables, receivables." },
  { title: "Contract expiry", desc: "30/60/90/180 day windows with renewal status." },
  { title: "Compliance readiness", desc: "Status across all compliance categories." },
  { title: "Training attendance", desc: "Per-player and per-team attendance trends." },
  { title: "Match report", desc: "Per-match summary, events, minutes." },
  { title: "Season review", desc: "Full season operational and sporting review." },
];

function ReportsPage() {
  return (
    <>
      <PageHeader title="Reports" description="Report previews with filters. Exports are placeholders for now and can be wired up to PDF/CSV." />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {REPORTS.map(r => (
          <SectionCard key={r.title}>
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-md bg-accent text-accent-foreground inline-flex items-center justify-center"><FileBarChart className="h-4 w-4"/></div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{r.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{r.desc}</div>
                <div className="mt-3 flex gap-2">
                  <button className="px-2.5 py-1 text-xs rounded-md border border-border hover:bg-accent">Preview</button>
                  <button className="px-2.5 py-1 text-xs rounded-md border border-border hover:bg-accent inline-flex items-center gap-1"><Download className="h-3 w-3"/>Export (placeholder)</button>
                </div>
              </div>
            </div>
          </SectionCard>
        ))}
      </div>
    </>
  );
}

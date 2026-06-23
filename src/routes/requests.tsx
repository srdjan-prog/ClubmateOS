import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { useInternalRequests } from "@/lib/club-data-db";
import { cn } from "@/lib/utils";
import { Inbox, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/requests")({
  head: () => ({ meta: [
    { title: "Internal Requests — FC Bayern OS" },
    { name: "description", content: "Forms-based internal requests: bookings, travel, medical, expenses, compliance evidence, data corrections." },
  ]}),
  component: RequestsPage,
});

const statusOrder = ["submitted", "triaged", "in_progress", "waiting", "approved", "rejected", "completed", "cancelled"] as const;
const statusTone: Record<string, string> = {
  submitted: "bg-slate-100 text-slate-700 ring-slate-200",
  triaged: "bg-sky-100 text-sky-700 ring-sky-200",
  in_progress: "bg-sky-100 text-sky-700 ring-sky-200",
  waiting: "bg-amber-100 text-amber-700 ring-amber-200",
  approved: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-100 text-rose-700 ring-rose-200",
  completed: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-500 ring-slate-200",
};
const priorityTone: Record<string, string> = {
  urgent: "bg-rose-100 text-rose-700 ring-rose-200",
  high: "bg-amber-100 text-amber-700 ring-amber-200",
  medium: "bg-sky-100 text-sky-700 ring-sky-200",
  low: "bg-slate-100 text-slate-700 ring-slate-200",
};

function RequestsPage() {
  const internalRequests = useInternalRequests();
  const [view, setView] = useState<"kanban" | "list">("kanban");

  const open = internalRequests.filter(r => !["completed", "rejected", "cancelled"].includes(r.status)).length;
  const urgent = internalRequests.filter(r => r.priority === "urgent").length;

  return (
    <>
      <PageHeader
        eyebrow="Club Data Core"
        title="Internal Requests"
        description="One inbox for every internal request — typed, routed, owned, tracked, and linked to the right record."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Total requests" value={internalRequests.length} />
        <MetricCard label="Open" value={open} />
        <MetricCard label="Urgent" value={urgent} hint={urgent ? "Needs attention" : "—"} />
        <MetricCard label="Avg cycle time" value="2.4d" hint="Submission to closure" />
      </div>

      <div className="flex items-center gap-2">
        {(["kanban", "list"] as const).map(v => (
          <button key={v} onClick={() => setView(v)}
            className={cn("text-xs px-2.5 py-1 rounded-md ring-1 ring-inset capitalize",
              view === v ? "bg-primary text-primary-foreground ring-primary" : "bg-surface text-muted-foreground ring-border")}>
            {v}
          </button>
        ))}
      </div>

      {view === "kanban" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(["submitted", "in_progress", "waiting", "completed"] as const).map(col => {
            const items = internalRequests.filter(r => r.status === col || (col === "submitted" && r.status === "triaged") || (col === "completed" && r.status === "approved"));
            return (
              <div key={col} className="rounded-xl border border-border bg-surface-muted/50 p-2 min-h-[300px]">
                <div className="flex items-center justify-between px-2 py-1.5">
                  <div className="text-xs font-medium capitalize">{col.replace(/_/g, " ")}</div>
                  <div className="text-[10px] text-muted-foreground tabular-nums">{items.length}</div>
                </div>
                <div className="space-y-2">
                  {items.map(r => (
                    <div key={r.id} className="rounded-lg bg-surface border border-border p-2.5 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{r.formType}</div>
                        <span className={cn("text-[9px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset", priorityTone[r.priority])}>{r.priority}</span>
                      </div>
                      <div className="text-sm font-medium mt-1">{r.title}</div>
                      <div className="text-[11px] text-muted-foreground mt-1">
                        {r.submittedBy} · {r.department}
                      </div>
                      {r.assignedOwner && (
                        <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                          <ArrowRight className="h-3 w-3" /> {r.assignedOwner}
                        </div>
                      )}
                    </div>
                  ))}
                  {items.length === 0 && (
                    <div className="text-[11px] text-muted-foreground text-center py-6">No items.</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === "list" && (
        <SectionCard title="All requests">
          <div className="overflow-x-auto -mx-5">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                  <th className="text-left font-medium px-5 py-2">Request</th>
                  <th className="text-left font-medium px-3 py-2">Type</th>
                  <th className="text-left font-medium px-3 py-2">Submitted by</th>
                  <th className="text-left font-medium px-3 py-2">Owner</th>
                  <th className="text-left font-medium px-3 py-2">Priority</th>
                  <th className="text-left font-medium px-3 py-2">Status</th>
                  <th className="text-left font-medium px-3 py-2">Due</th>
                </tr>
              </thead>
              <tbody>
                {internalRequests.map(r => (
                  <tr key={r.id} className="border-b border-border last:border-b-0">
                    <td className="px-5 py-3">
                      <div className="font-medium">{r.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.fields.slice(0, 2).map(f => `${f.label}: ${f.value}`).join(" · ")}
                      </div>
                    </td>
                    <td className="px-3 py-3">{r.formType}</td>
                    <td className="px-3 py-3">{r.submittedBy}</td>
                    <td className="px-3 py-3">{r.assignedOwner ?? "—"}</td>
                    <td className="px-3 py-3"><span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset", priorityTone[r.priority])}>{r.priority}</span></td>
                    <td className="px-3 py-3"><span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset capitalize", statusTone[r.status])}>{r.status.replace(/_/g, " ")}</span></td>
                    <td className="px-3 py-3 whitespace-nowrap text-xs">{r.dueDate ? new Date(r.dueDate).toLocaleDateString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      <SectionCard title="Available request forms" description="Configurable form templates — extend with custom fields and approvers per workflow.">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {[
            "Player onboarding", "Transfer target proposal", "Scouting assignment",
            "Contract review", "Medical appointment", "Facility booking",
            "Equipment request", "Travel request", "Expense / payment",
            "Compliance evidence", "Document upload", "Sponsor activation",
            "IT / access", "Data correction",
          ].map(t => (
            <div key={t} className="rounded-md border border-border bg-surface px-3 py-2 text-sm flex items-center gap-2">
              <Inbox className="h-3.5 w-3.5 text-muted-foreground" />
              {t}
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

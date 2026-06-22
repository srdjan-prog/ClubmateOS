import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { WorkflowStepper, LinkedRecords, KpiTile } from "@/components/shared/Governance";
import { useWorkflowTemplates, useWorkflowInstances } from "@/lib/club-data-db";
import { cn } from "@/lib/utils";
import { Workflow, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/processes")({
  head: () => ({ meta: [
    { title: "Processes & Workflows — FC Bayern OS" },
    { name: "description", content: "Repeatable workflows — onboarding, transfers, RTP, renewals, compliance — tracked from start to closure." },
  ]}),
  component: ProcessesPage,
});

const statusTone: Record<string, string> = {
  active: "bg-sky-100 text-sky-700 ring-sky-200",
  blocked: "bg-rose-100 text-rose-700 ring-rose-200",
  completed: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-500 ring-slate-200",
};

function ProcessesPage() {
  const workflowTemplates = useWorkflowTemplates();
  const workflowInstances = useWorkflowInstances();
  const [selectedId, setSelectedId] = useState(workflowInstances[0]?.id);
  const [tab, setTab] = useState<"running" | "library">("running");
  const inst = workflowInstances.find(w => w.id === selectedId);
  const tpl = workflowTemplates.find(t => t.id === inst?.templateId);

  const blocked = workflowInstances.filter(w => w.status === "blocked").length;
  const active = workflowInstances.filter(w => w.status === "active").length;

  return (
    <>
      <PageHeader
        eyebrow="Club Data Core"
        title="Processes & Workflows"
        description="Standardized, traceable workflows — every key process from player onboarding to compliance submission runs on the same rails."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Workflow templates" value={workflowTemplates.length} hint="Across 12 categories" />
        <MetricCard label="Active workflows" value={active} />
        <MetricCard label="Blocked" value={blocked} hint={blocked ? "Needs intervention" : "All clear"} />
        <MetricCard label="Completed (90d)" value={workflowInstances.filter(w => w.status === "completed").length + 8} />
      </div>

      <div className="flex items-center gap-1 border-b border-border">
        {([
          ["running", "Running workflows"],
          ["library", "Template library"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              tab === key ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >{label}</button>
        ))}
      </div>

      {tab === "running" && (
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
          <SectionCard title="Running" className="self-start">
            <ul className="-mx-5 divide-y divide-border">
              {workflowInstances.map(w => (
                <li key={w.id}>
                  <button
                    onClick={() => setSelectedId(w.id)}
                    className={cn("w-full text-left px-5 py-3 hover:bg-accent transition", selectedId === w.id && "bg-accent")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-medium leading-tight">{w.title}</div>
                      <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset shrink-0", statusTone[w.status])}>
                        {w.status}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {w.templateName} · {w.category} · Owner: {w.owner}
                    </div>
                    {w.dueDate && (
                      <div className="text-[11px] text-muted-foreground mt-0.5">Due {new Date(w.dueDate).toLocaleDateString()}</div>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </SectionCard>

          {inst && tpl && (
            <div className="space-y-4">
              <SectionCard
                title={inst.title}
                description={`${tpl.name} · Owner: ${inst.owner} · Started ${new Date(inst.startedAt).toLocaleDateString()}`}
                actions={
                  <span className={cn("text-[11px] uppercase rounded-full px-2 py-0.5 ring-1 ring-inset", statusTone[inst.status])}>
                    {inst.status}
                  </span>
                }
              >
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <KpiTile label="Step" value={`${inst.currentStepIndex + 1}/${tpl.steps.length}`} accent="primary" />
                  <KpiTile
                    label="Progress"
                    value={`${Math.round((inst.stepStates.filter(s => s.status === "done" || s.status === "approved").length / tpl.steps.length) * 100)}%`}
                    accent="emerald"
                  />
                  <KpiTile label="Department" value={tpl.department} accent="sky" />
                </div>
                {inst.status === "blocked" && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-sm px-3 py-2 mb-4 flex gap-2 items-start">
                    <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-medium">Blocked</div>
                      <div className="text-xs">{inst.stepStates.find(s => s.note)?.note ?? "Awaiting input from owner."}</div>
                    </div>
                  </div>
                )}
                <WorkflowStepper
                  steps={tpl.steps.map(s => ({ id: s.id, label: s.label, owner: s.owner }))}
                  currentIndex={inst.currentStepIndex}
                  states={Object.fromEntries(inst.stepStates.map(s => [s.stepId, s.status]))}
                />
              </SectionCard>

              {inst.linkedRecord && (
                <SectionCard title="Linked record">
                  <LinkedRecords title="" refs={[inst.linkedRecord]} />
                </SectionCard>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "library" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {workflowTemplates.map(t => (
            <div key={t.id} className="rounded-xl border border-border bg-surface p-4 shadow-card">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Workflow className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-sm leading-tight">{t.name}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{t.category} · {t.department}</div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">{t.description}</p>
              <div className="mt-3 text-[10px] uppercase tracking-wider text-muted-foreground">Trigger</div>
              <div className="text-xs">{t.trigger}</div>
              <div className="mt-3 text-[10px] uppercase tracking-wider text-muted-foreground">Steps ({t.steps.length})</div>
              <ol className="mt-1 text-xs space-y-0.5">
                {t.steps.map((s, i) => (
                  <li key={s.id} className="flex gap-2">
                    <span className="text-muted-foreground tabular-nums">{i + 1}.</span>
                    <span className="flex-1">{s.label}</span>
                    {s.requiresApproval && <span className="text-[10px] text-amber-700 bg-amber-50 ring-1 ring-inset ring-amber-200 rounded px-1">approval</span>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

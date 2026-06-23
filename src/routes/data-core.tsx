import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import {
  DataHealthScore, ImportStepper, KpiTile,
} from "@/components/shared/Governance";
import {
  onboardingChecklist, savedSearches, dataHealthScore,
} from "@/lib/club-data";
import {
  useEntityCatalog, useQualityRules, useQualityIssues, useCustomFields,
} from "@/lib/club-data-db";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, Database, Sparkles, Search, FileWarning } from "lucide-react";

export const Route = createFileRoute("/data-core")({
  head: () => ({ meta: [
    { title: "Data Core — FC Bayern OS" },
    { name: "description", content: "Entities, data quality, custom fields, imports, and the single source of truth across the club." },
  ]}),
  component: DataCorePage,
});

const sevTone: Record<string, string> = {
  critical: "bg-rose-100 text-rose-700 ring-rose-200",
  high: "bg-amber-100 text-amber-700 ring-amber-200",
  medium: "bg-sky-100 text-sky-700 ring-sky-200",
  low: "bg-slate-100 text-slate-700 ring-slate-200",
};
const issueStatusTone: Record<string, string> = {
  open: "bg-rose-50 text-rose-700 ring-rose-200",
  reviewed: "bg-sky-50 text-sky-700 ring-sky-200",
  waived: "bg-amber-50 text-amber-700 ring-amber-200",
  fixed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

function DataCorePage() {
  const entityCatalog = useEntityCatalog();
  const qualityRules = useQualityRules();
  const qualityIssues = useQualityIssues();
  const customFields = useCustomFields();
  const [tab, setTab] = useState<"overview" | "entities" | "quality" | "fields" | "import" | "search">("overview");
  const health = dataHealthScore();
  const openIssues = qualityIssues.filter(i => i.status === "open");

  return (
    <>
      <PageHeader
        eyebrow="Club Data Core"
        title="Data Core"
        description="The brain and memory of FC Bayern OS — entities, custom fields, data quality, imports, and the saved questions leadership relies on."
      />

      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {([
          ["overview", "Overview"],
          ["entities", "Entity catalog"],
          ["quality", "Data quality"],
          ["fields", "Custom fields"],
          ["import", "Import & migration"],
          ["search", "Ask FC Bayern OS"],
        ] as const).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={cn("px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap",
              tab === key ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricCard label="Entity types" value={entityCatalog.reduce((a, g) => a + g.entities.length, 0)} hint={`${entityCatalog.length} domains`} />
            <MetricCard label="Quality rules" value={qualityRules.length} hint={`${openIssues.length} open issues`} />
            <MetricCard label="Custom fields" value={customFields.length} hint="Across 7 entities" />
            <MetricCard label="Data health" value={`${health}%`} hint="Aggregate score" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <SectionCard title="Health score" className="flex items-center justify-center">
              <DataHealthScore score={health} size="lg" caption="Updated continuously from quality rules" />
            </SectionCard>
            <SectionCard title="Onboarding & migration" className="lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5">
                {onboardingChecklist.map((step, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    {step.done
                      ? <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      : <Circle className="h-4 w-4 text-muted-foreground shrink-0" />}
                    <span className={cn(step.done ? "text-foreground" : "text-muted-foreground")}>{step.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <KpiTile label="Completed" value={onboardingChecklist.filter(s => s.done).length} accent="emerald" />
                <KpiTile label="Remaining" value={onboardingChecklist.filter(s => !s.done).length} accent="amber" />
                <KpiTile label="Progress" value={`${Math.round(onboardingChecklist.filter(s => s.done).length / onboardingChecklist.length * 100)}%`} accent="primary" />
              </div>
            </SectionCard>
          </div>
        </>
      )}

      {tab === "entities" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {entityCatalog.map(group => (
            <div key={group.id} className="rounded-xl border border-border bg-surface p-4 shadow-card">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Database className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="font-medium text-sm">{group.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{group.description}</div>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-sm">
                {group.entities.map(e => (
                  <li key={e.key} className="flex items-center justify-between border-t border-border first:border-t-0 py-1.5">
                    <span>{e.name}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{e.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {tab === "quality" && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SectionCard title="Quality rules" description="Standards that every record must meet.">
              <ul className="-mx-5 divide-y divide-border">
                {qualityRules.map(r => (
                  <li key={r.id} className="px-5 py-2.5 flex items-start gap-3">
                    <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset shrink-0", sevTone[r.severity])}>{r.severity}</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{r.entity}</div>
                      <div className="text-xs">{r.rule}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">{r.description}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard title="Open issues" description="Detected violations requiring action.">
              <ul className="-mx-5 divide-y divide-border">
                {qualityIssues.map(i => (
                  <li key={i.id} className="px-5 py-2.5 flex items-start gap-3">
                    <FileWarning className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm">{i.recordLabel}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        {i.entity} · Owner: {i.owner} · Detected {new Date(i.detectedAt).toLocaleDateString()}
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">Fix: {i.suggestedFix}</div>
                    </div>
                    <div className="flex flex-col gap-1 items-end shrink-0">
                      <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset", sevTone[i.severity])}>{i.severity}</span>
                      <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset capitalize", issueStatusTone[i.status])}>{i.status}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        </>
      )}

      {tab === "fields" && (
        <SectionCard title="Custom fields" description="Extend any entity with role-scoped fields — without code.">
          <div className="overflow-x-auto -mx-5">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                  <th className="text-left font-medium px-5 py-2">Entity</th>
                  <th className="text-left font-medium px-3 py-2">Field</th>
                  <th className="text-left font-medium px-3 py-2">Type</th>
                  <th className="text-left font-medium px-3 py-2">Required</th>
                  <th className="text-left font-medium px-3 py-2">Visible to</th>
                  <th className="text-left font-medium px-3 py-2">Example</th>
                </tr>
              </thead>
              <tbody>
                {customFields.map(f => (
                  <tr key={f.id} className="border-b border-border last:border-b-0">
                    <td className="px-5 py-2.5">{f.entity}</td>
                    <td className="px-3 py-2.5 font-medium">{f.name}</td>
                    <td className="px-3 py-2.5 text-xs"><span className="px-1.5 py-0.5 rounded bg-surface-muted ring-1 ring-inset ring-border">{f.type.replace(/_/g, " ")}</span></td>
                    <td className="px-3 py-2.5 text-xs">{f.required ? <span className="text-rose-700">Yes</span> : "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">{f.visibleToRoles.join(", ")}</td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">{f.example ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === "import" && (
        <>
          <SectionCard title="Import & migration" description="Standardized 8-step import for every entity, with validation, dedupe, and an audit trail.">
            <ImportStepper active={3} />
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <KpiTile label="Rows in file" value="1,248" accent="sky" />
              <KpiTile label="Validation pass" value="1,193" accent="emerald" hint="55 rows flagged" />
              <KpiTile label="Duplicates detected" value="12" accent="amber" hint="Pending resolution" />
            </div>
            <div className="mt-4 text-xs text-muted-foreground">
              Supported sources: CSV, Excel, federation exports (FPF, LFP), legacy ERP exports, accounting exports. Every import generates a snapshot and an audit entry.
            </div>
          </SectionCard>
        </>
      )}

      {tab === "search" && (
        <SectionCard title="Ask FC Bayern OS" description="Saved natural-language searches across the connected dataset.">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input placeholder="Ask: contracts expiring in 90 days; players without emergency contacts…"
                className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-ring/40" />
            </div>
            <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-primary text-primary-foreground">
              <Sparkles className="h-3.5 w-3.5" /> Run
            </button>
          </div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">Saved searches</div>
          <div className="flex flex-wrap gap-2">
            {savedSearches.map(q => (
              <button key={q} className="text-xs px-2.5 py-1.5 rounded-full bg-surface ring-1 ring-inset ring-border hover:bg-accent transition">
                {q}
              </button>
            ))}
          </div>
        </SectionCard>
      )}
    </>
  );
}

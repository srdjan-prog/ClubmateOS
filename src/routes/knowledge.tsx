import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import {
  ConfidentialityBadge, LinkedRecords, KpiTile,
} from "@/components/shared/Governance";
import { cn } from "@/lib/utils";
import {
  useMeetings, useDecisions, useActionItems, useCommunicationLogs,
} from "@/lib/club-data-db";
import {
  CheckCircle2, Clock, AlertCircle, FileText, Users, Phone, Mail, Video, Building2,
} from "lucide-react";

export const Route = createFileRoute("/knowledge")({
  head: () => ({ meta: [
    { title: "Knowledge & Decisions — FC Bayern OS" },
    { name: "description", content: "Meetings, decisions, action items, and the institutional memory of the club." },
  ]}),
  component: KnowledgePage,
});

const priorityTone: Record<string, string> = {
  urgent: "bg-rose-100 text-rose-700 ring-rose-200",
  high: "bg-amber-100 text-amber-700 ring-amber-200",
  medium: "bg-sky-100 text-sky-700 ring-sky-200",
  low: "bg-slate-100 text-slate-700 ring-slate-200",
};
const statusTone: Record<string, string> = {
  done: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  in_progress: "bg-sky-100 text-sky-700 ring-sky-200",
  open: "bg-slate-100 text-slate-700 ring-slate-200",
  blocked: "bg-rose-100 text-rose-700 ring-rose-200",
  cancelled: "bg-slate-100 text-slate-500 ring-slate-200",
  approved: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  proposed: "bg-amber-100 text-amber-700 ring-amber-200",
  rejected: "bg-rose-100 text-rose-700 ring-rose-200",
  superseded: "bg-slate-100 text-slate-700 ring-slate-200",
  archived: "bg-slate-100 text-slate-500 ring-slate-200",
};

function Chip({ value }: { value: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset capitalize",
      statusTone[value] ?? "bg-slate-100 text-slate-700 ring-slate-200")}>
      {value.replace(/_/g, " ")}
    </span>
  );
}

function KnowledgePage() {
  const meetings = useMeetings();
  const decisions = useDecisions();
  const actionItems = useActionItems();
  const communicationLogs = useCommunicationLogs();
  const [tab, setTab] = useState<"meetings" | "decisions" | "actions" | "comms">("meetings");
  const [selectedMeeting, setSelectedMeeting] = useState(meetings[0]?.id);
  const openActions = actionItems.filter(a => a.status !== "done" && a.status !== "cancelled");
  const overdue = openActions.filter(a => new Date(a.dueDate) < new Date()).length;

  return (
    <>
      <PageHeader
        eyebrow="Club Data Core"
        title="Knowledge & Decisions"
        description="The institutional memory of the club: every meeting captured, every decision recorded with rationale, every action tracked to closure."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Meetings logged" value={meetings.length} hint="Last 30 days" />
        <MetricCard label="Decisions on record" value={decisions.length} hint={`${decisions.filter(d=>d.status==="approved").length} approved`} />
        <MetricCard label="Open action items" value={openActions.length} hint={`${overdue} overdue`} trend={overdue ? { value: `${overdue} late`, positive: false } : undefined} />
        <MetricCard label="Communications logged" value={communicationLogs.length} hint="Cross-stakeholder" />
      </div>

      <div className="flex items-center gap-1 border-b border-border">
        {([
          ["meetings", "Meetings"],
          ["decisions", "Decisions"],
          ["actions", "Action items"],
          ["comms", "Communication log"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              tab === key ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "meetings" && (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
          <SectionCard title="Recent meetings" className="self-start">
            <ul className="-mx-5 divide-y divide-border">
              {meetings.map(m => (
                <li key={m.id}>
                  <button
                    onClick={() => setSelectedMeeting(m.id)}
                    className={cn("w-full text-left px-5 py-3 hover:bg-accent transition", selectedMeeting === m.id && "bg-accent")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-medium leading-tight">{m.title}</div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{new Date(m.date).toLocaleDateString()}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] text-muted-foreground">{m.type} · {m.department}</span>
                      <ConfidentialityBadge value={m.confidentiality} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </SectionCard>

          {(() => {
            const m = meetings.find(x => x.id === selectedMeeting) ?? meetings[0];
            if (!m) return null;
            const ds = decisions.filter(d => d.meetingId === m.id);
            const ai = actionItems.filter(a => a.meetingId === m.id);
            return (
              <div className="space-y-4">
                <SectionCard
                  title={m.title}
                  description={`${m.type} · ${new Date(m.date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} · Organizer: ${m.organizer}`}
                  actions={<><ConfidentialityBadge value={m.confidentiality} /><Chip value={m.status} /></>}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                    <KpiTile label="Participants" value={m.participants.length} accent="sky" />
                    <KpiTile label="Decisions" value={ds.length} accent="primary" />
                    <KpiTile label="Action items" value={ai.length} accent="amber" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Agenda</div>
                      <ul className="text-sm space-y-1 list-disc list-inside text-foreground">
                        {m.agenda.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Participants</div>
                      <div className="flex flex-wrap gap-1.5">
                        {m.participants.map(p => (
                          <span key={p} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] bg-surface-muted ring-1 ring-inset ring-border">
                            <Users className="h-3 w-3 text-muted-foreground" /> {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-5">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Summary</div>
                    <p className="text-sm">{m.summary}</p>
                  </div>
                  <details className="mt-4 group">
                    <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">Full transcript</summary>
                    <p className="mt-2 text-sm whitespace-pre-line text-muted-foreground">{m.transcript}</p>
                  </details>
                </SectionCard>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SectionCard title="Decisions from this meeting">
                    {ds.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No decisions recorded.</div>
                    ) : (
                      <ul className="space-y-3">
                        {ds.map(d => (
                          <li key={d.id} className="rounded-lg border border-border p-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-sm font-medium">{d.title}</div>
                              <Chip value={d.status} />
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">Owner: {d.owner} · {new Date(d.decisionDate).toLocaleDateString()}</div>
                            <p className="text-xs mt-2">{d.rationale}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </SectionCard>
                  <SectionCard title="Action items from this meeting">
                    {ai.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No action items.</div>
                    ) : (
                      <ul className="space-y-2">
                        {ai.map(a => (
                          <li key={a.id} className="flex items-start gap-2 text-sm">
                            {a.status === "done"
                              ? <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                              : new Date(a.dueDate) < new Date()
                                ? <AlertCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
                                : <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />}
                            <div className="flex-1">
                              <div>{a.title}</div>
                              <div className="text-xs text-muted-foreground">
                                {a.assignee} · due {new Date(a.dueDate).toLocaleDateString()}
                              </div>
                            </div>
                            <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset", priorityTone[a.priority])}>
                              {a.priority}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </SectionCard>
                </div>

                <SectionCard title="Linked records">
                  <LinkedRecords title="" refs={m.linkedRecords} />
                </SectionCard>
              </div>
            );
          })()}
        </div>
      )}

      {tab === "decisions" && (
        <SectionCard title="Decision register" description="Every decision with rationale, approvers, financial and legal impact.">
          <div className="overflow-x-auto -mx-5">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                  <th className="text-left font-medium px-5 py-2">Decision</th>
                  <th className="text-left font-medium px-3 py-2">Type</th>
                  <th className="text-left font-medium px-3 py-2">Owner</th>
                  <th className="text-left font-medium px-3 py-2">Date</th>
                  <th className="text-left font-medium px-3 py-2">Status</th>
                  <th className="text-left font-medium px-3 py-2">Sensitivity</th>
                </tr>
              </thead>
              <tbody>
                {decisions.map(d => (
                  <tr key={d.id} className="border-b border-border last:border-b-0 align-top">
                    <td className="px-5 py-3">
                      <div className="font-medium">{d.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 max-w-md">{d.rationale}</div>
                    </td>
                    <td className="px-3 py-3 capitalize">{d.decisionType}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{d.owner}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{new Date(d.decisionDate).toLocaleDateString()}</td>
                    <td className="px-3 py-3"><Chip value={d.status} /></td>
                    <td className="px-3 py-3"><ConfidentialityBadge value={d.confidentiality} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === "actions" && (
        <SectionCard title="Action items" description="Owner, due date, priority, status — closed-loop accountability for every meeting.">
          <ul className="-mx-5 divide-y divide-border">
            {actionItems.map(a => (
              <li key={a.id} className="px-5 py-3 flex items-center gap-3">
                {a.status === "done"
                  ? <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  : new Date(a.dueDate) < new Date()
                    ? <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                    : <Clock className="h-4 w-4 text-muted-foreground shrink-0" />}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {a.assignee} · due {new Date(a.dueDate).toLocaleDateString()}
                    {a.linkedRecord && <> · linked to {a.linkedRecord.label}</>}
                  </div>
                </div>
                <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset", priorityTone[a.priority])}>
                  {a.priority}
                </span>
                <Chip value={a.status} />
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {tab === "comms" && (
        <SectionCard title="Communication log" description="Cross-stakeholder communications captured against the right record.">
          <ul className="-mx-5 divide-y divide-border">
            {communicationLogs.map(c => {
              const Icon = c.channel === "phone" ? Phone : c.channel === "email" ? Mail : c.channel === "video" ? Video : c.channel === "in_person" ? Building2 : FileText;
              return (
                <li key={c.id} className="px-5 py-3 flex items-start gap-3">
                  <div className="h-8 w-8 rounded-md bg-surface-muted flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-sm font-medium">{c.subject}</div>
                      <ConfidentialityBadge value={c.confidentiality} />
                      <span className="text-[10px] uppercase text-muted-foreground">{c.channel.replace(/_/g, " ")}</span>
                    </div>
                    <div className="text-sm text-muted-foreground mt-0.5">{c.summary}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {new Date(c.date).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} · {c.participants.join(", ")} · Owner: {c.owner}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      )}
    </>
  );
}

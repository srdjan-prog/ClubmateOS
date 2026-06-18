import { cn } from "@/lib/utils";

export const STATUS_STYLES: Record<string, string> = {
  // generic
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  inactive: "bg-slate-100 text-slate-700 ring-slate-200",
  archived: "bg-slate-100 text-slate-600 ring-slate-200",
  draft: "bg-slate-100 text-slate-700 ring-slate-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  expired: "bg-rose-50 text-rose-700 ring-rose-200",
  expiring: "bg-amber-50 text-amber-700 ring-amber-200",
  renewed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  terminated: "bg-rose-50 text-rose-700 ring-rose-200",
  // player
  injured: "bg-rose-50 text-rose-700 ring-rose-200",
  suspended: "bg-amber-50 text-amber-700 ring-amber-200",
  loaned_out: "bg-violet-50 text-violet-700 ring-violet-200",
  trialist: "bg-sky-50 text-sky-700 ring-sky-200",
  academy: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  departed: "bg-slate-100 text-slate-600 ring-slate-200",
  retired: "bg-slate-100 text-slate-600 ring-slate-200",
  // availability
  available: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  limited: "bg-amber-50 text-amber-700 ring-amber-200",
  doubtful: "bg-amber-50 text-amber-700 ring-amber-200",
  unavailable: "bg-rose-50 text-rose-700 ring-rose-200",
  return_to_play: "bg-sky-50 text-sky-700 ring-sky-200",
  personal_leave: "bg-slate-100 text-slate-700 ring-slate-200",
  // match
  scheduled: "bg-sky-50 text-sky-700 ring-sky-200",
  live: "bg-rose-50 text-rose-700 ring-rose-200",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-slate-100 text-slate-700 ring-slate-200",
  postponed: "bg-amber-50 text-amber-700 ring-amber-200",
  // deal
  idea: "bg-slate-100 text-slate-700 ring-slate-200",
  scouted: "bg-slate-100 text-slate-700 ring-slate-200",
  shortlisted: "bg-sky-50 text-sky-700 ring-sky-200",
  shortlist: "bg-sky-50 text-sky-700 ring-sky-200",
  approved_target: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  contact_made: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  contacted: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  negotiation: "bg-violet-50 text-violet-700 ring-violet-200",
  negotiating: "bg-violet-50 text-violet-700 ring-violet-200",
  medical: "bg-amber-50 text-amber-700 ring-amber-200",
  documents_pending: "bg-amber-50 text-amber-700 ring-amber-200",
  submitted: "bg-sky-50 text-sky-700 ring-sky-200",
  agreed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  collapsed: "bg-rose-50 text-rose-700 ring-rose-200",
  converted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  monitor: "bg-slate-100 text-slate-700 ring-slate-200",
  monitoring: "bg-slate-100 text-slate-700 ring-slate-200",
  longlist: "bg-slate-100 text-slate-700 ring-slate-200",
  // task
  todo: "bg-slate-100 text-slate-700 ring-slate-200",
  in_progress: "bg-sky-50 text-sky-700 ring-sky-200",
  blocked: "bg-rose-50 text-rose-700 ring-rose-200",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  // compliance
  not_started: "bg-slate-100 text-slate-700 ring-slate-200",
  evidence_needed: "bg-amber-50 text-amber-700 ring-amber-200",
  // priority
  low: "bg-slate-100 text-slate-700 ring-slate-200",
  medium: "bg-sky-50 text-sky-700 ring-sky-200",
  high: "bg-amber-50 text-amber-700 ring-amber-200",
  urgent: "bg-rose-50 text-rose-700 ring-rose-200",
  // confidentiality
  public: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  internal: "bg-sky-50 text-sky-700 ring-sky-200",
  restricted: "bg-amber-50 text-amber-700 ring-amber-200",
  confidential: "bg-rose-50 text-rose-700 ring-rose-200",
  // facility
  operational: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  maintenance: "bg-amber-50 text-amber-700 ring-amber-200",
  closed: "bg-rose-50 text-rose-700 ring-rose-200",
  conflict: "bg-rose-50 text-rose-700 ring-rose-200",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  // generic registration
  registered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  ineligible: "bg-rose-50 text-rose-700 ring-rose-200",
  not_required: "bg-slate-100 text-slate-700 ring-slate-200",
  unknown: "bg-slate-100 text-slate-700 ring-slate-200",
  // finance
  due: "bg-amber-50 text-amber-700 ring-amber-200",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  overdue: "bg-rose-50 text-rose-700 ring-rose-200",
  planned: "bg-slate-100 text-slate-700 ring-slate-200",
  // medical states
  rehab: "bg-violet-50 text-violet-700 ring-violet-200",
  cleared: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export function StatusPill({ value, className }: { value: string; className?: string }) {
  const key = (value ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  const style = STATUS_STYLES[key] ?? "bg-slate-100 text-slate-700 ring-slate-200";
  const label = (value ?? "").replace(/_/g, " ");
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset capitalize", style, className)}>
      {label}
    </span>
  );
}

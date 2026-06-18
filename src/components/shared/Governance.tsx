import { cn } from "@/lib/utils";
import { ShieldCheck, ShieldAlert, Lock, Eye, Link2, ChevronRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { LinkedRef, Confidentiality, Verification } from "@/lib/club-data";

// ---------- Confidentiality badge ----------
const CONF_LABEL: Record<Confidentiality, string> = {
  public: "Public", internal: "Internal", confidential: "Confidential",
  highly_confidential: "Highly confidential", medical_restricted: "Medical restricted",
  minor_restricted: "Safeguarding restricted", financial_restricted: "Financial restricted",
  legal_restricted: "Legal restricted", board_restricted: "Board restricted",
};
const CONF_STYLE: Record<Confidentiality, string> = {
  public: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  internal: "bg-sky-50 text-sky-700 ring-sky-200",
  confidential: "bg-amber-50 text-amber-700 ring-amber-200",
  highly_confidential: "bg-rose-50 text-rose-700 ring-rose-200",
  medical_restricted: "bg-violet-50 text-violet-700 ring-violet-200",
  minor_restricted: "bg-rose-50 text-rose-700 ring-rose-200",
  financial_restricted: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  legal_restricted: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  board_restricted: "bg-slate-900 text-slate-50 ring-slate-700",
};

export function ConfidentialityBadge({ value, className }: { value: Confidentiality; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset", CONF_STYLE[value], className)}>
      <Lock className="h-3 w-3" /> {CONF_LABEL[value]}
    </span>
  );
}

// ---------- Verification badge ----------
const VERIFY_STYLE: Record<Verification, string> = {
  verified: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  unverified: "bg-slate-100 text-slate-700 ring-slate-200",
  needs_review: "bg-amber-50 text-amber-700 ring-amber-200",
  disputed: "bg-rose-50 text-rose-700 ring-rose-200",
  archived: "bg-slate-100 text-slate-600 ring-slate-200",
};
export function VerificationBadge({ value }: { value: Verification }) {
  const Icon = value === "verified" ? ShieldCheck : ShieldAlert;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset capitalize", VERIFY_STYLE[value])}>
      <Icon className="h-3 w-3" /> {value.replace(/_/g, " ")}
    </span>
  );
}

// ---------- Data owner badge ----------
export function DataOwnerBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset bg-slate-100 text-slate-700 ring-slate-200">
      <Eye className="h-3 w-3" /> Data owner: <span className="font-semibold">{name}</span>
    </span>
  );
}

// ---------- Permission-denied placeholder ----------
export function RestrictedNotice({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 flex gap-2 items-start">
      <Lock className="h-4 w-4 mt-0.5 shrink-0" />
      <div>
        <div className="font-medium">Restricted content</div>
        <div className="text-xs">{message}</div>
      </div>
    </div>
  );
}

// ---------- Linked records component ----------
const LINK_ROUTE: Partial<Record<LinkedRef["type"], string>> = {
  player: "/players", staff: "/staff", team: "/teams", match: "/matches",
  training: "/training", medical: "/medical", scouting: "/scouting", deal: "/transfers",
  contract: "/contracts", document: "/documents", compliance: "/compliance",
  facility: "/operations", booking: "/operations", finance: "/finance",
  stakeholder: "/stakeholders", agent: "/stakeholders", sponsor: "/stakeholders",
  vendor: "/stakeholders", meeting: "/knowledge", decision: "/knowledge",
  task: "/calendar", workflow: "/processes", request: "/requests",
  risk: "/executive", partner_club: "/stakeholders",
};

export function LinkedRecords({
  title = "Linked records", refs,
}: { title?: string; refs: LinkedRef[] }) {
  if (!refs.length) {
    return (
      <div className="rounded-lg border border-dashed border-border p-4 text-xs text-muted-foreground flex items-center gap-2">
        <Link2 className="h-3.5 w-3.5" /> No linked records yet.
      </div>
    );
  }
  // group by type
  const byType = refs.reduce<Record<string, LinkedRef[]>>((acc, r) => {
    (acc[r.type] ??= []).push(r); return acc;
  }, {});
  return (
    <div className="space-y-3">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</div>
      {Object.entries(byType).map(([type, items]) => (
        <div key={type}>
          <div className="text-[11px] uppercase text-muted-foreground mb-1.5">{type.replace(/_/g, " ")}</div>
          <ul className="space-y-1">
            {items.map(item => {
              const href = LINK_ROUTE[item.type];
              const content = (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border border-border bg-surface text-sm hover:bg-accent transition">
                  <div className="flex items-center gap-2 min-w-0">
                    <Link2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{item.label}</span>
                    {item.relationship && (
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                        · {item.relationship.replace(/_/g, " ")}
                      </span>
                    )}
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              );
              return (
                <li key={`${item.type}-${item.id}`}>
                  {href ? <Link to={href}>{content}</Link> : content}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

// ---------- Data health score gauge ----------
export function DataHealthScore({ score, size = "md", caption }: { score: number; size?: "sm" | "md" | "lg"; caption?: string }) {
  const tone = score >= 85 ? "emerald" : score >= 70 ? "amber" : "rose";
  const ring = ({ emerald: "stroke-emerald-500", amber: "stroke-amber-500", rose: "stroke-rose-500" } as const)[tone];
  const text = ({ emerald: "text-emerald-700", amber: "text-amber-700", rose: "text-rose-700" } as const)[tone];
  const px = size === "sm" ? 64 : size === "lg" ? 140 : 96;
  const stroke = size === "sm" ? 6 : size === "lg" ? 10 : 8;
  const r = (px - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (score / 100) * c;
  return (
    <div className="inline-flex flex-col items-center">
      <svg width={px} height={px} className="-rotate-90">
        <circle cx={px / 2} cy={px / 2} r={r} className="stroke-border" strokeWidth={stroke} fill="none" />
        <circle cx={px / 2} cy={px / 2} r={r} className={cn(ring, "transition-all")} strokeWidth={stroke} strokeLinecap="round" fill="none" strokeDasharray={`${dash} ${c}`} />
      </svg>
      <div className={cn("-mt-[calc(50%+10px)] mb-[calc(50%-22px)] text-center", size === "sm" && "-mt-[calc(50%+8px)] mb-[calc(50%-18px)]")}>
        <div className={cn("font-semibold tabular-nums", size === "lg" ? "text-3xl" : size === "sm" ? "text-base" : "text-xl", text)}>{score}</div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">score</div>
      </div>
      {caption && <div className="text-xs text-muted-foreground mt-1">{caption}</div>}
    </div>
  );
}

// ---------- Risk matrix (5x5) ----------
export function RiskMatrix({ items }: { items: { id: string; title: string; likelihood: number; impact: number; category: string }[] }) {
  const cells: typeof items[] = Array.from({ length: 25 }, () => []);
  items.forEach(r => {
    const idx = (5 - r.impact) * 5 + (r.likelihood - 1);
    cells[idx].push(r);
  });
  function cellTone(li: number, im: number) {
    const score = li * im;
    if (score >= 16) return "bg-rose-100 ring-rose-200";
    if (score >= 9) return "bg-amber-100 ring-amber-200";
    if (score >= 4) return "bg-sky-100 ring-sky-200";
    return "bg-emerald-50 ring-emerald-200";
  }
  return (
    <div className="grid grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-1.5 text-[10px]">
      <div />
      {[1, 2, 3, 4, 5].map(li => <div key={li} className="text-center text-muted-foreground">L{li}</div>)}
      {[5, 4, 3, 2, 1].map(im => (
        <div key={im} className="contents">
          <div className="text-right text-muted-foreground pr-1 self-center">I{im}</div>
          {[1, 2, 3, 4, 5].map(li => {
            const idx = (5 - im) * 5 + (li - 1);
            const here = cells[idx];
            return (
              <div key={`${li}-${im}`} className={cn("h-16 rounded-md ring-1 ring-inset p-1 overflow-hidden", cellTone(li, im))}>
                <div className="text-[10px] font-medium tabular-nums">{here.length || ""}</div>
                <div className="text-[9px] leading-tight space-y-0.5">
                  {here.slice(0, 2).map(r => <div key={r.id} className="truncate">{r.title}</div>)}
                  {here.length > 2 && <div className="text-muted-foreground">+{here.length - 2} more</div>}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ---------- Workflow stepper ----------
export function WorkflowStepper({
  steps, currentIndex, states,
}: {
  steps: { id: string; label: string; owner?: string }[];
  currentIndex: number;
  states?: Record<string, "pending" | "in_progress" | "approved" | "blocked" | "done">;
}) {
  return (
    <ol className="flex flex-col gap-0">
      {steps.map((s, i) => {
        const st = states?.[s.id] ?? (i < currentIndex ? "done" : i === currentIndex ? "in_progress" : "pending");
        const tone =
          st === "done" || st === "approved" ? "bg-emerald-500 text-white" :
          st === "in_progress" ? "bg-sky-500 text-white" :
          st === "blocked" ? "bg-rose-500 text-white" : "bg-border text-muted-foreground";
        return (
          <li key={s.id} className="flex items-start gap-3 pb-3 last:pb-0 relative">
            <div className="flex flex-col items-center">
              <div className={cn("h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0", tone)}>{i + 1}</div>
              {i < steps.length - 1 && <div className="flex-1 w-px bg-border min-h-[1rem] mt-1" />}
            </div>
            <div className="pb-2">
              <div className="text-sm font-medium">{s.label}</div>
              <div className="text-xs text-muted-foreground">
                {s.owner && <>Owner: {s.owner} · </>}
                <span className="capitalize">{st.replace(/_/g, " ")}</span>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// ---------- Import stepper ----------
export function ImportStepper({ active }: { active: number }) {
  const steps = ["Upload", "Choose entity", "Map columns", "Validate", "Preview", "Resolve duplicates", "Import", "Report"];
  return (
    <ol className="flex items-center gap-1 overflow-x-auto pb-2">
      {steps.map((s, i) => {
        const done = i < active, current = i === active;
        return (
          <li key={s} className={cn("px-3 py-1.5 rounded-md text-xs whitespace-nowrap ring-1 ring-inset",
            done ? "bg-emerald-50 text-emerald-700 ring-emerald-200" :
            current ? "bg-primary text-primary-foreground ring-primary" :
            "bg-surface text-muted-foreground ring-border"
          )}>
            <span className="tabular-nums">{i + 1}.</span> {s}
          </li>
        );
      })}
    </ol>
  );
}

// ---------- KPI card (metric tile) ----------
export function KpiTile({ label, value, unit, hint, accent }: { label: string; value: string | number; unit?: string; hint?: string; accent?: "primary" | "emerald" | "amber" | "rose" | "sky" }) {
  const ring = {
    primary: "ring-primary/30 bg-primary/5",
    emerald: "ring-emerald-200 bg-emerald-50",
    amber: "ring-amber-200 bg-amber-50",
    rose: "ring-rose-200 bg-rose-50",
    sky: "ring-sky-200 bg-sky-50",
  }[accent ?? "primary"];
  return (
    <div className={cn("rounded-xl ring-1 ring-inset p-4", ring)}>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{label}</div>
      <div className="mt-1 flex items-baseline gap-1">
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
        {unit && <div className="text-xs text-muted-foreground">{unit}</div>}
      </div>
      {hint && <div className="text-[11px] text-muted-foreground mt-1">{hint}</div>}
    </div>
  );
}

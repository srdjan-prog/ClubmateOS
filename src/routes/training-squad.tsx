import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, AlertBanner } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import type { Player, MedicalRecord } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/training-squad")({
  head: () => ({ meta: [
    { title: "Training squad — FC Bayern OS" },
    { name: "description", content: "Daily training squad board: jersey-number lineup with availability chips and side panels for individual work, rehab, treatment and absences." },
  ]}),
  component: TrainingSquadPage,
});

function h(s: string) { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = (n * 16777619) >>> 0; } return n; }
function rand(seed: string) { return (h(seed) % 1000) / 1000; }

type Bucket = "full" | "partial" | "individual" | "rehab" | "treatment" | "absent";

function bucketFor(playerId: string, date: string, medical: MedicalRecord[]): Bucket {
  const med = medical.find(m => m.playerId === playerId);
  const r = rand(`${playerId}-${date}`);
  if (med?.status === "rehab") return "rehab";
  if (med?.status === "monitoring") return r < 0.5 ? "partial" : "individual";
  if (med?.status === "return_to_play") return r < 0.5 ? "individual" : "partial";
  if (r < 0.05) return "absent";
  if (r < 0.10) return "treatment";
  if (r < 0.18) return "individual";
  if (r < 0.28) return "partial";
  return "full";
}

const meta: Record<Bucket, { label: string; ring: string; chip: string; dot: string }> = {
  full:       { label: "Full training",        ring: "ring-emerald-500/60", chip: "bg-emerald-500 text-white", dot: "bg-emerald-500" },
  partial:    { label: "Partial training",     ring: "ring-amber-500/60",   chip: "bg-amber-500 text-white",   dot: "bg-amber-500" },
  individual: { label: "Individual",           ring: "ring-sky-500/60",     chip: "bg-sky-500 text-white",     dot: "bg-sky-500" },
  rehab:      { label: "Rehab",                ring: "ring-orange-500/60",  chip: "bg-orange-500 text-white",  dot: "bg-orange-500" },
  treatment:  { label: "Treatment",            ring: "ring-violet-500/60",  chip: "bg-violet-500 text-white",  dot: "bg-violet-500" },
  absent:     { label: "Absent",               ring: "ring-rose-500/60",    chip: "bg-rose-500 text-white",    dot: "bg-rose-500" },
};

const ROW_COUNT = 9;

function PlayerCard({ p, b }: { p: Player; b: Bucket }) {
  const m = meta[b];
  return (
    <div className={cn("flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-surface-muted/60 border border-border ring-1", m.ring)}>
      <div className="h-7 w-7 rounded-full bg-primary/15 text-primary text-[11px] font-semibold flex items-center justify-center">
        {p.firstName[0]}{p.lastName[0]}
      </div>
      <div className="leading-tight">
        <div className="text-[11px] font-medium truncate max-w-[100px]">{p.firstName} {p.lastName.split(" ")[0]}</div>
        <div className="text-[9px] text-muted-foreground">{p.position} · #{p.squadNumber}</div>
      </div>
      <span className={cn("ml-1 inline-flex items-center text-[9px] font-medium px-1.5 py-0.5 rounded-full", m.chip)}>
        {b === "full" ? "Full" : b === "partial" ? "Part" : b === "individual" ? "Ind" : b === "rehab" ? "Reha" : b === "treatment" ? "Treat" : "Abs"}
      </span>
    </div>
  );
}

function TrainingSquadPage() {
  const { players, medical } = useStore();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [team, setTeam] = useState("all");
  const teams = useMemo(() => Array.from(new Set(players.map(p => p.teamId))), [players]);

  const visible = useMemo(() => team === "all" ? players : players.filter(p => p.teamId === team), [team, players]);

  const annotated = useMemo(() => visible.map(p => ({ p, b: bucketFor(p.id, date, medical) })), [visible, date, medical]);

  // Group field-eligible (full / partial) by jersey rows 1..ROW_COUNT
  const field = annotated.filter(x => x.b === "full" || x.b === "partial");
  const rows = Array.from({ length: ROW_COUNT }).map((_, i) => i + 1);
  const fieldByRow = (i: number) => field.filter(x => ((x.p.squadNumber - 1) % ROW_COUNT) + 1 === i);

  const counts = annotated.reduce<Record<Bucket, number>>((acc, x) => { acc[x.b] = (acc[x.b] ?? 0) + 1; return acc; }, { full: 0, partial: 0, individual: 0, rehab: 0, treatment: 0, absent: 0 });
  const individuals = annotated.filter(x => x.b === "individual");
  const rehabs = annotated.filter(x => x.b === "rehab" || x.b === "treatment");
  const absents = annotated.filter(x => x.b === "absent");

  return (
    <>
      <PageHeader
        title="Team training squad"
        description="Daily squad availability board. Field rows are jersey-number lanes; side panels list partial pathways."
        actions={
          <div className="flex items-center gap-2">
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="text-sm rounded-md border border-border bg-background px-2 py-1.5" />
            <select value={team} onChange={e => setTeam(e.target.value)} className="text-sm rounded-md border border-border bg-background px-2 py-1.5">
              <option value="all">All teams</option>
              {teams.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
            </select>
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-3.5 w-3.5" /> New session
            </button>
          </div>
        }
      />
      <AlertBanner tone="info">Counts: <b>{counts.full}</b> full · <b>{counts.partial}</b> partial · <b>{counts.individual}</b> individual · <b>{counts.rehab}</b> rehab · <b>{counts.treatment}</b> treatment · <b>{counts.absent}</b> absent</AlertBanner>

      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        <SectionCard title="Training pitch" description="Players grouped by jersey row. Drag-style chips show today's training mode.">
          <div className="rounded-lg border border-border bg-gradient-to-b from-emerald-900/20 via-emerald-800/10 to-emerald-900/20 p-4 relative overflow-hidden">
            {/* faint pitch lines */}
            <div className="absolute inset-0 pointer-events-none opacity-25">
              <div className="absolute inset-x-4 top-1/2 h-px bg-foreground" />
              <div className="absolute left-1/2 top-4 bottom-4 w-px bg-foreground" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-24 w-24 rounded-full border border-foreground/40" />
            </div>
            <div className="relative space-y-2">
              {rows.map(i => {
                const list = fieldByRow(i);
                if (list.length === 0) return null;
                return (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-surface/70 border border-border text-[11px] font-medium flex items-center justify-center">{i}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {list.map(({ p, b }) => <PlayerCard key={p.id} p={p} b={b} />)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-[11px]">
            {(Object.keys(meta) as Bucket[]).map(k => (
              <div key={k} className="inline-flex items-center gap-1.5">
                <span className={cn("h-2 w-2 rounded-full", meta[k].dot)} />
                <span className="text-muted-foreground">{meta[k].label}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="space-y-4">
          <SidePanel title={`Individual (${individuals.length})`} list={individuals} />
          <SidePanel title={`Rehab / Treatment (${rehabs.length})`} list={rehabs} />
          <SidePanel title={`Absent (${absents.length})`} list={absents} />
        </div>
      </div>
    </>
  );
}

function SidePanel({ title, list }: { title: string; list: { p: Player; b: Bucket }[] }) {
  const { medical } = useStore();
  return (
    <SectionCard title={title}>
      {list.length === 0 ? (
        <div className="text-xs text-muted-foreground">None.</div>
      ) : (
        <ul className="space-y-2">
          {list.map(({ p, b }) => {
            const med = medical.find(m => m.playerId === p.id);
            return (
              <li key={p.id} className="flex items-center gap-2">
                <div className={cn("h-2 w-2 rounded-full", meta[b].dot)} />
                <div className="h-7 w-7 rounded-full bg-primary/15 text-primary text-[11px] font-semibold flex items-center justify-center">{p.firstName[0]}{p.lastName[0]}</div>
                <div className="leading-tight flex-1 min-w-0">
                  <div className="text-[12px] font-medium truncate">{p.firstName} {p.lastName}</div>
                  <div className="text-[10px] text-muted-foreground truncate">{med?.condition ?? meta[b].label}</div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

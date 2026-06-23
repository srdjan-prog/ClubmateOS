import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { Play, BookOpen, Clock, CheckCircle2 } from "lucide-react";
import { useTableRaw } from "@/lib/db";

export const Route = createFileRoute("/learning")({
  head: () => ({ meta: [{ title: "Learning platform — FC Bayern OS" }, { name: "description", content: "Player and staff learning modules: communication, mental performance, nutrition and more." }] }),
  component: LearningPage,
});

type Module = { id: string; track: string; title: string; speaker: string; duration: string; progress: number; thumb: string };

const tracks = ["Alle", "Kommunikation", "Mentaltraining", "Ernährung", "Taktik", "Regeneration", "Karriere"] as const;

function LearningPage() {
  const modules = useTableRaw<Module>("learning_modules");
  const [t, setT] = useState<typeof tracks[number]>("Alle");
  const list = modules.filter(m => t === "Alle" || m.track === t);
  return (
    <>
      <PageHeader title="Lernplattform" description="Learning modules for players and staff." />

      <SectionCard
        title="Module"
        actions={
          <div className="flex flex-wrap gap-1">
            {tracks.map(tr => (
              <button key={tr} onClick={() => setT(tr)} className={`text-xs px-2 py-1 rounded-md border ${t === tr ? "bg-primary/15 text-primary border-primary/40" : "border-border text-muted-foreground hover:bg-surface-muted/50"}`}>{tr}</button>
            ))}
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {list.map(m => (
            <div key={m.id} className="rounded-lg border border-border overflow-hidden bg-card hover:bg-surface-muted/40 transition">
              <div className={`relative h-28 bg-gradient-to-br ${m.thumb} flex items-center justify-center`}>
                <button className="h-10 w-10 rounded-full bg-background/80 backdrop-blur flex items-center justify-center"><Play className="h-4 w-4" /></button>
                <span className="absolute top-2 left-2 text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-background/60 backdrop-blur">{m.track}</span>
                <span className="absolute bottom-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-background/60 backdrop-blur flex items-center gap-1"><Clock className="h-3 w-3" />{m.duration}</span>
              </div>
              <div className="p-3 space-y-2">
                <div className="text-sm font-medium leading-snug line-clamp-2">{m.title}</div>
                <div className="text-xs text-muted-foreground">{m.speaker}</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded bg-surface-muted overflow-hidden">
                    <div className="h-full bg-[color:var(--neon-green)]" style={{ width: `${m.progress}%` }} />
                  </div>
                  {m.progress === 100 ? <CheckCircle2 className="h-3.5 w-3.5 text-[color:var(--neon-green)]" /> : <span className="text-[10px] tabular-nums text-muted-foreground w-8 text-right">{m.progress}%</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Reading list" actions={<BookOpen className="h-3.5 w-3.5 text-muted-foreground" />}>
        <ul className="text-sm divide-y divide-border">
          {[
            { t: "The Inner Game of Tennis", a: "W. Timothy Gallwey", tag: "Mindset" },
            { t: "Peak: Secrets from the New Science of Expertise", a: "A. Ericsson", tag: "Skill acquisition" },
            { t: "Endure", a: "Alex Hutchinson", tag: "Physiology" },
          ].map((b, i) => (
            <li key={i} className="py-2 flex items-center justify-between">
              <div>
                <div>{b.t}</div>
                <div className="text-xs text-muted-foreground">{b.a}</div>
              </div>
              <span className="text-[10px] uppercase tracking-wide text-primary">{b.tag}</span>
            </li>
          ))}
        </ul>
      </SectionCard>
    </>
  );
}

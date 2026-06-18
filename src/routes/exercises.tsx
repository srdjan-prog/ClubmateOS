import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { Plus, Search, Clock, Users, Target, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/exercises")({
  head: () => ({ meta: [
    { title: "Exercise library — FC Bayern OS" },
    { name: "description", content: "Drill and exercise library categorized by training focus." },
  ]}),
  component: ExercisesPage,
});

type Category = "Warm-up" | "Conditioning" | "Small-sided" | "Technique" | "Positional" | "Game forms" | "Attacking patterns" | "Tactics" | "Other";

interface Exercise {
  id: string;
  name: string;
  category: Category;
  duration: number; // minutes
  players: string;
  intensity: 1 | 2 | 3 | 4 | 5;
  owner: string;
  description: string;
  tags: string[];
}

const categories: Category[] = ["Warm-up", "Conditioning", "Small-sided", "Technique", "Positional", "Game forms", "Attacking patterns", "Tactics", "Other"];

const seed: Exercise[] = [
  { id: "ex-1", name: "Activation circuit", category: "Warm-up", duration: 12, players: "Full squad", intensity: 2, owner: "Rui Carvalho", description: "Mobility, dynamic stretching, neuro-activation. Sequenced as 6 stations × 90 s.", tags: ["mobility", "neuro"] },
  { id: "ex-2", name: "Rondo 4v2", category: "Small-sided", duration: 15, players: "6", intensity: 3, owner: "Rui Carvalho", description: "Two-touch maximum, second touch must be forward. Defenders rotate after 2 turnovers.", tags: ["possession", "first-touch"] },
  { id: "ex-3", name: "Interval shuttle 30/30", category: "Conditioning", duration: 20, players: "Position groups", intensity: 5, owner: "Joana Costa", description: "30 s @ 95% HRmax / 30 s recovery × 12. GPS load target: 1.6 m/s² avg accel.", tags: ["aerobic", "gps-target"] },
  { id: "ex-4", name: "Finishing combinations — channel runs", category: "Attacking patterns", duration: 25, players: "Forwards + wingers", intensity: 4, owner: "Rui Carvalho", description: "Wide overload → diagonal cutback → far-post arrival. 3 variations on cue.", tags: ["finishing", "cutback"] },
  { id: "ex-5", name: "8v8 +2 jokers — directional", category: "Game forms", duration: 30, players: "18", intensity: 4, owner: "Tiago Lopes", description: "Half-pitch directional with jokers in possession. Goals counted only on third-line entry.", tags: ["build-up", "transition"] },
  { id: "ex-6", name: "GK distribution under pressure", category: "Technique", duration: 18, players: "GKs + 4 outfield", intensity: 3, owner: "Pedro Almeida", description: "Trigger from coach call. Three distribution profiles: short, channel, switch.", tags: ["gk", "build-up"] },
  { id: "ex-7", name: "Back-line shape vs. 3-2 build", category: "Tactics", duration: 22, players: "Defenders + mids", intensity: 3, owner: "Rui Carvalho", description: "Walk-through then live. Cover-shadow on near-side CB, half-turn to switch.", tags: ["pressing", "shape"] },
  { id: "ex-8", name: "Positional rondo — third-man", category: "Positional", duration: 20, players: "10", intensity: 3, owner: "Tiago Lopes", description: "Third-man runs only score. Defenders rotate, attackers rotate by line.", tags: ["positional", "third-man"] },
  { id: "ex-9", name: "Cool-down + recovery flow", category: "Other", duration: 10, players: "Full squad", intensity: 1, owner: "Pedro Almeida", description: "Static stretching, breath-work, foam roll. Closes every session.", tags: ["recovery"] },
];

const catTone: Record<Category, string> = {
  "Warm-up": "bg-sky-500/10 text-sky-300 ring-sky-500/20",
  "Conditioning": "bg-rose-500/10 text-rose-300 ring-rose-500/20",
  "Small-sided": "bg-violet-500/10 text-violet-300 ring-violet-500/20",
  "Technique": "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20",
  "Positional": "bg-amber-500/10 text-amber-300 ring-amber-500/20",
  "Game forms": "bg-fuchsia-500/10 text-fuchsia-300 ring-fuchsia-500/20",
  "Attacking patterns": "bg-orange-500/10 text-orange-300 ring-orange-500/20",
  "Tactics": "bg-indigo-500/10 text-indigo-300 ring-indigo-500/20",
  "Other": "bg-muted text-muted-foreground ring-border",
};

function ExercisesPage() {
  const [cat, setCat] = useState<Category | "All">("All");
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => seed.filter(e =>
    (cat === "All" || e.category === cat) &&
    (scope === "all" || e.owner === "Rui Carvalho") &&
    (q === "" || e.name.toLowerCase().includes(q.toLowerCase()) || e.tags.some(t => t.includes(q.toLowerCase())))
  ), [cat, scope, q]);

  const counts = useMemo(() => {
    const m: Record<string, number> = { All: seed.length };
    categories.forEach(c => { m[c] = seed.filter(e => e.category === c).length; });
    return m;
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Training"
        title="Exercise library"
        description="Drill and exercise database. Build sessions by pulling exercises from your own library or the club catalogue."
        actions={
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-3.5 w-3.5" /> New exercise
          </button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Exercises" value={seed.length} hint="Club catalogue" />
        <MetricCard label="Categories" value={categories.length} />
        <MetricCard label="Avg. duration" value={`${Math.round(seed.reduce((a, e) => a + e.duration, 0) / seed.length)} min`} />
        <MetricCard label="My exercises" value={seed.filter(e => e.owner === "Rui Carvalho").length} hint="Authored by you" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        <SectionCard title="Filters" className="self-start">
          <div className="space-y-4">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Scope</div>
              <div className="flex gap-1">
                <button onClick={() => setScope("all")} className={cn("flex-1 px-2 py-1.5 text-xs rounded-md border", scope === "all" ? "border-primary bg-accent" : "border-border text-muted-foreground")}>All</button>
                <button onClick={() => setScope("mine")} className={cn("flex-1 px-2 py-1.5 text-xs rounded-md border", scope === "mine" ? "border-primary bg-accent" : "border-border text-muted-foreground")}>Mine</button>
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Category</div>
              <ul className="space-y-0.5">
                {(["All", ...categories] as const).map(c => (
                  <li key={c}>
                    <button
                      onClick={() => setCat(c as Category | "All")}
                      className={cn("w-full flex items-center justify-between px-2 py-1.5 rounded-md text-sm transition-colors",
                        cat === c ? "bg-accent text-foreground font-medium" : "text-muted-foreground hover:bg-accent/50")}
                    >
                      <span>{c}</span>
                      <span className="text-[11px] tabular-nums opacity-70">{counts[c] ?? 0}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SectionCard>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search exercises, tags…"
              className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-surface-muted/40 focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filtered.map(e => (
              <div key={e.id} className="rounded-xl border border-border bg-surface p-4 shadow-card hover:border-primary/40 transition-colors flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset", catTone[e.category])}>
                    {e.category}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Flame key={i} className={cn("h-3 w-3", i < e.intensity ? "text-rose-400 fill-rose-400/60" : "text-muted/40")} />
                    ))}
                  </div>
                </div>
                <div className="font-medium text-sm leading-snug mb-1">{e.name}</div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{e.description}</p>
                <div className="mt-auto grid grid-cols-3 gap-2 text-[11px] text-muted-foreground border-t border-border pt-2">
                  <div className="flex items-center gap-1"><Clock className="h-3 w-3" />{e.duration}m</div>
                  <div className="flex items-center gap-1"><Users className="h-3 w-3" />{e.players}</div>
                  <div className="flex items-center gap-1"><Target className="h-3 w-3" />{e.tags[0]}</div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="md:col-span-2 xl:col-span-3 text-center text-sm text-muted-foreground py-10 border border-dashed border-border rounded-xl">
                No exercises match your filters.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

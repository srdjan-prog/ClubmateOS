import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { cn } from "@/lib/utils";
import { FileText, Mic, Video, GraduationCap, BookOpen, Lightbulb, MessageSquare, Newspaper, Presentation, FlaskConical, Search } from "lucide-react";

export const Route = createFileRoute("/library")({
  head: () => ({ meta: [
    { title: "Knowledge library — FC Bayern OS" },
    { name: "description", content: "Club-wide knowledge transfer: articles, podcasts, videos, lectures and scientific studies." },
  ]}),
  component: LibraryPage,
});

const disciplines = [
  "Coaching & Talent Development",
  "Dual Career, Pedagogy & Social",
  "Fitness & Sport Science",
  "Medicine & Health",
  "Psychology & Human Performance",
  "Game Analysis & Innovation",
  "Talent Identification & Evaluation",
] as const;

const contentTypes = [
  { key: "Article", icon: FileText },
  { key: "Benchmarking", icon: Newspaper },
  { key: "Campus", icon: GraduationCap },
  { key: "Continuing Education", icon: BookOpen },
  { key: "Impulse", icon: Lightbulb },
  { key: "Interview", icon: MessageSquare },
  { key: "Podcast", icon: Mic },
  { key: "Video", icon: Video },
  { key: "Lecture", icon: Presentation },
  { key: "Scientific Study", icon: FlaskConical },
] as const;

type Discipline = typeof disciplines[number];
type ContentType = typeof contentTypes[number]["key"];

interface Resource {
  id: string;
  title: string;
  type: ContentType;
  discipline: Discipline;
  author: string;
  duration?: string;
  date: string;
  summary: string;
  tags: string[];
}

const resources: Resource[] = [
  { id: "r-1", title: "Periodization for tournament football", type: "Article", discipline: "Fitness & Sport Science", author: "Dr. M. Weber", date: "2026-03-12", summary: "Weekly micro-cycle architecture for clubs with European and domestic load.", tags: ["periodization", "load"] },
  { id: "r-2", title: "Talent ID frameworks in U13–U15", type: "Scientific Study", discipline: "Talent Identification & Evaluation", author: "ASPIRE Academy", date: "2026-02-04", summary: "Longitudinal RAE study across 4 federations, key predictors and biases.", tags: ["talent", "RAE"] },
  { id: "r-3", title: "Sleep, jet lag and away matches", type: "Podcast", discipline: "Medicine & Health", author: "FC Bayern OS Performance Pod", duration: "42 min", date: "2026-03-01", summary: "Conversation with chronobiology lead on travel routines for back-to-back fixtures.", tags: ["sleep", "travel"] },
  { id: "r-4", title: "Pressing triggers from a 4-3-3 mid-block", type: "Video", discipline: "Game Analysis & Innovation", author: "Analytics dept.", duration: "8 min", date: "2026-02-22", summary: "Annotated clip reel with 6 trigger types and team responses.", tags: ["press", "tactics"] },
  { id: "r-5", title: "Dealing with deselection conversations", type: "Lecture", discipline: "Psychology & Human Performance", author: "Dr. L. Costa", duration: "55 min", date: "2026-01-18", summary: "Frameworks, scripts, and follow-up cadence for academy staff.", tags: ["psychology", "academy"] },
  { id: "r-6", title: "School-elite coordination playbook", type: "Article", discipline: "Dual Career, Pedagogy & Social", author: "Dual-career lead", date: "2025-11-30", summary: "Term-by-term coordination with partner schools, including exam windows.", tags: ["dual-career"] },
  { id: "r-7", title: "RTP criteria — ACL", type: "Continuing Education", discipline: "Medicine & Health", author: "Dr. A. Silva", date: "2026-02-10", summary: "Decision matrix and benchmark battery for ACL return to play.", tags: ["RTP", "ACL"] },
  { id: "r-8", title: "How peer clubs run their data warehouse", type: "Benchmarking", discipline: "Game Analysis & Innovation", author: "Insights team", date: "2026-03-19", summary: "Reference architectures from 6 European clubs, with cost ranges.", tags: ["data", "benchmark"] },
  { id: "r-9", title: "Daily impulse: 3 cues for press triggers", type: "Impulse", discipline: "Coaching & Talent Development", author: "Head of Methodology", date: "2026-03-25", summary: "One-page coach cue card for the upcoming micro-cycle.", tags: ["impulse"] },
  { id: "r-10", title: "Interview: integrating biomechanics into rehab", type: "Interview", discipline: "Medicine & Health", author: "FC Bayern OS Mag", duration: "12 min", date: "2026-03-08", summary: "Conversation with the new biomechanics lead about lab-to-pitch flow.", tags: ["biomech", "rehab"] },
  { id: "r-11", title: "Campus session: GPS metrics 101", type: "Campus", discipline: "Fitness & Sport Science", author: "FC Bayern OS Campus", duration: "1h 20", date: "2026-02-14", summary: "On-boarding for coaches and analysts. Includes worksheets.", tags: ["gps", "onboarding"] },
];

function LibraryPage() {
  const [discipline, setDiscipline] = useState<Discipline | "All">("All");
  const [type, setType] = useState<ContentType | "All">("All");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => resources.filter(r =>
    (discipline === "All" || r.discipline === discipline) &&
    (type === "All" || r.type === type) &&
    (q === "" || r.title.toLowerCase().includes(q.toLowerCase()) || r.tags.some(t => t.includes(q.toLowerCase())))
  ), [discipline, type, q]);

  const typeIcon = (t: ContentType) => contentTypes.find(c => c.key === t)?.icon ?? FileText;

  return (
    <>
      <PageHeader
        eyebrow="Knowledge transfer"
        title="Knowledge library"
        description="Articles, podcasts, videos, lectures and studies organised by discipline. The institutional knowledge of the club."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Resources" value={resources.length} />
        <MetricCard label="Disciplines" value={disciplines.length} />
        <MetricCard label="Content types" value={contentTypes.length} />
        <MetricCard label="New this month" value={resources.filter(r => r.date >= "2026-03-01").length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        <SectionCard title="Browse" className="self-start">
          <div className="space-y-4">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Discipline</div>
              <ul className="space-y-0.5">
                {(["All", ...disciplines] as const).map(d => (
                  <li key={d}>
                    <button
                      onClick={() => setDiscipline(d as Discipline | "All")}
                      className={cn("w-full text-left px-2 py-1.5 rounded-md text-sm transition-colors",
                        discipline === d ? "bg-accent text-foreground font-medium" : "text-muted-foreground hover:bg-accent/50")}
                    >
                      {d}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">Content type</div>
              <ul className="space-y-0.5">
                {(["All", ...contentTypes.map(c => c.key)] as const).map(t => {
                  const Icon = t === "All" ? FileText : typeIcon(t as ContentType);
                  return (
                    <li key={t}>
                      <button
                        onClick={() => setType(t as ContentType | "All")}
                        className={cn("w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                          type === t ? "bg-accent text-foreground font-medium" : "text-muted-foreground hover:bg-accent/50")}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {t}
                      </button>
                    </li>
                  );
                })}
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
              placeholder="Search the knowledge library…"
              className="w-full pl-8 pr-3 py-2 text-sm rounded-md border border-border bg-surface-muted/40 focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map(r => {
              const Icon = typeIcon(r.type);
              return (
                <li key={r.id} className="rounded-xl border border-border bg-surface p-4 shadow-card hover:border-primary/40 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{r.type}</span>
                        {r.duration && <span className="text-[10px] text-muted-foreground">· {r.duration}</span>}
                      </div>
                      <div className="font-medium text-sm leading-snug">{r.title}</div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{r.summary}</p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{r.author}</span>
                        <span>{new Date(r.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="md:col-span-2 text-center text-sm text-muted-foreground py-10 border border-dashed border-border rounded-xl">
                Nothing in the library matches those filters.
              </li>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}

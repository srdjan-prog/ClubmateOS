import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { Newspaper, Search } from "lucide-react";

export const Route = createFileRoute("/news")({
  head: () => ({ meta: [{ title: "News — FC Bayern OS" }, { name: "description", content: "Club news feed: general, fitness, team council and impressions." }] }),
  component: NewsPage,
});

type News = { id: string; cat: "Allgemein" | "Fitness" | "Mannschaftsrat" | "Eindrücke und Inputs"; title: string; body: string; date: string; author: string };

const items: News[] = [
  { id: "n1", cat: "Allgemein", title: "Stadium renovation kicks off Phase 2", body: "The east-stand seating upgrade starts next week. Access via gate B until completion.", date: "2026-05-26", author: "Sofia Rocha" },
  { id: "n2", cat: "Fitness", title: "New isokinetic protocol rolled out", body: "Quadriceps/hamstring symmetry tested every 6 weeks starting June.", date: "2026-05-25", author: "Pedro Almeida" },
  { id: "n3", cat: "Mannschaftsrat", title: "Captain rotation for European nights", body: "Vice-captains agreed: rotation defined per competition phase.", date: "2026-05-24", author: "Rui Carvalho" },
  { id: "n4", cat: "Eindrücke und Inputs", title: "Open training day — photo recap", body: "1,800 fans attended. Player meet-and-greet ran 45 minutes over schedule.", date: "2026-05-23", author: "Comms team" },
  { id: "n5", cat: "Allgemein", title: "New travel partner confirmed", body: "Charter agreement signed for 2026/27 European fixtures.", date: "2026-05-22", author: "Carlos Mendes" },
  { id: "n6", cat: "Fitness", title: "Recovery suite extended hours", body: "Cryo & contrast pools open until 22:00 on match-day +1.", date: "2026-05-21", author: "Ana Silva" },
  { id: "n7", cat: "Mannschaftsrat", title: "Bonus pool distribution agreed", body: "Cup win bonus split confirmed: 65% squad / 25% staff / 10% academy.", date: "2026-05-20", author: "Inês Ribeiro" },
  { id: "n8", cat: "Eindrücke und Inputs", title: "Player feedback — pre-season camp", body: "High marks on facility and nutrition. Wifi and travel comfort flagged.", date: "2026-05-19", author: "Players' rep" },
];

const cats = ["Alle", "Allgemein", "Fitness", "Mannschaftsrat", "Eindrücke und Inputs"] as const;

function NewsPage() {
  const [cat, setCat] = useState<typeof cats[number]>("Alle");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => items.filter(i => (cat === "Alle" || i.cat === cat) && (q === "" || (i.title + i.body).toLowerCase().includes(q.toLowerCase()))), [cat, q]);
  return (
    <>
      <PageHeader title="Neuigkeiten" description="Club-wide announcements organised by channel." />
      <SectionCard
        title="Feed"
        actions={
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search…" className="pl-7 pr-2 py-1 rounded border border-border bg-transparent text-xs w-44" />
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap gap-1 pb-3">
          {cats.map(c => (
            <button key={c} onClick={() => setCat(c)} className={`text-xs px-2 py-1 rounded-md border ${cat === c ? "bg-primary/15 text-primary border-primary/40" : "border-border text-muted-foreground hover:bg-surface-muted/50"}`}>{c}</button>
          ))}
        </div>
        <ul className="divide-y divide-border">
          {filtered.map(n => (
            <li key={n.id} className="py-3 flex gap-3">
              <div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0"><Newspaper className="h-4 w-4" /></div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wide text-primary">{n.cat}</span>
                  <span className="text-[10px] text-muted-foreground">{new Date(n.date).toLocaleDateString()}</span>
                  <span className="text-[10px] text-muted-foreground">· {n.author}</span>
                </div>
                <div className="text-sm font-medium mt-0.5">{n.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{n.body}</div>
              </div>
            </li>
          ))}
          {filtered.length === 0 && <li className="py-6 text-center text-xs text-muted-foreground">No results.</li>}
        </ul>
      </SectionCard>
    </>
  );
}

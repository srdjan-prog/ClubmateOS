import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { Newspaper, Search } from "lucide-react";
import { useTableRaw } from "@/lib/db";

export const Route = createFileRoute("/news")({
  head: () => ({ meta: [{ title: "News — FC Bayern OS" }, { name: "description", content: "Club news feed: general, fitness, team council and impressions." }] }),
  component: NewsPage,
});

type News = { id: string; cat: "Allgemein" | "Fitness" | "Mannschaftsrat" | "Eindrücke und Inputs"; title: string; body: string; date: string; author: string };

const cats = ["Alle", "Allgemein", "Fitness", "Mannschaftsrat", "Eindrücke und Inputs"] as const;

function NewsPage() {
  const items = useTableRaw<News>("news_items");
  const [cat, setCat] = useState<typeof cats[number]>("Alle");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => items.filter(i => (cat === "Alle" || i.cat === cat) && (q === "" || (i.title + i.body).toLowerCase().includes(q.toLowerCase()))), [items, cat, q]);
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

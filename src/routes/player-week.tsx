import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, AlertBanner } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Plus, Dumbbell, HeartPulse, Activity, Stethoscope } from "lucide-react";

export const Route = createFileRoute("/player-week")({
  head: () => ({ meta: [
    { title: "Player week — FC Bayern OS" },
    { name: "description", content: "Per-player weekly plan: training, athletics, physio and recovery sessions in a day-by-day timeline." },
  ]}),
  component: PlayerWeekPage,
});

function h(s: string) { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = (n * 16777619) >>> 0; } return n; }
function rand(seed: string) { return (h(seed) % 1000) / 1000; }

type BlockType = "training" | "athletics" | "physio" | "recovery" | "match";
const blockMeta: Record<BlockType, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  training:  { label: "Training",  color: "bg-emerald-500/80 text-white border-emerald-500", icon: Activity },
  athletics: { label: "Athletics", color: "bg-amber-500/80 text-white border-amber-500",     icon: Dumbbell },
  physio:    { label: "Physio",    color: "bg-violet-500/80 text-white border-violet-500",   icon: Stethoscope },
  recovery:  { label: "Recovery",  color: "bg-sky-500/80 text-white border-sky-500",         icon: HeartPulse },
  match:     { label: "Match",     color: "bg-rose-500/80 text-white border-rose-500",       icon: Activity },
};

type Block = { day: number; start: number; end: number; type: BlockType; title: string; location?: string };

function planFor(playerId: string, weekOffset: number): Block[] {
  const blocks: Block[] = [];
  const wk = weekOffset;
  const types: BlockType[] = ["training", "athletics", "physio", "recovery"];
  for (let d = 0; d < 7; d++) {
    if (d === 5) {
      blocks.push({ day: d, start: 18, end: 20, type: "match", title: "Matchday", location: "Allianz Arena" });
      continue;
    }
    if (d === 6) {
      blocks.push({ day: d, start: 10, end: 11, type: "recovery", title: "Pool & mobility", location: "Recovery centre" });
      continue;
    }
    const morningType = types[(h(`${playerId}-${wk}-${d}`) % 3)] as BlockType;
    blocks.push({ day: d, start: 10, end: 12, type: morningType, title: morningType === "physio" ? "Physio session" : morningType === "athletics" ? "Athletics block" : "Team training", location: morningType === "physio" ? "Treatment room" : "Training ground 1" });
    if (rand(`${playerId}-${wk}-${d}-pm`) > 0.4) {
      blocks.push({ day: d, start: 14, end: 15, type: "physio", title: "Physio follow-up", location: "Treatment room" });
    }
    if (d === 3 && rand(`${playerId}-${wk}-pl`) > 0.5) {
      blocks.push({ day: d, start: 16, end: 17, type: "athletics", title: "Strength supplementary", location: "Gym" });
    }
  }
  return blocks;
}

const HOURS_START = 8;
const HOURS_END = 21; // exclusive end label
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function PlayerWeekPage() {
  const { players } = useStore();
  const [playerId, setPlayerId] = useState(players[0]?.id);
  const [weekOffset, setWeekOffset] = useState(0);

  const player = useMemo(() => players.find(p => p.id === playerId)!, [playerId, players]);
  const blocks = useMemo(() => planFor(playerId, weekOffset), [playerId, weekOffset]);

  const weekStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const counts = blocks.reduce<Record<BlockType, number>>((acc, b) => { acc[b.type] = (acc[b.type] ?? 0) + 1; return acc; }, { training: 0, athletics: 0, physio: 0, recovery: 0, match: 0 });

  return (
    <>
      <PageHeader
        title="Player week"
        description="Per-player weekly plan combining training, athletics, physio and recovery."
        actions={
          <div className="flex items-center gap-2">
            <select value={playerId} onChange={e => setPlayerId(e.target.value)} className="text-sm rounded-md border border-border bg-background px-2 py-1.5">
              {players.slice(0, 30).map(p => <option key={p.id} value={p.id}>#{p.squadNumber} {p.firstName} {p.lastName}</option>)}
            </select>
            <div className="flex items-center gap-1">
              <button onClick={() => setWeekOffset(w => w - 1)} className="h-8 w-8 rounded-md border border-border hover:bg-accent inline-flex items-center justify-center"><ChevronLeft className="h-3.5 w-3.5" /></button>
              <button onClick={() => setWeekOffset(0)} className="text-xs px-2 h-8 rounded-md border border-border hover:bg-accent">This week</button>
              <button onClick={() => setWeekOffset(w => w + 1)} className="h-8 w-8 rounded-md border border-border hover:bg-accent inline-flex items-center justify-center"><ChevronRight className="h-3.5 w-3.5" /></button>
            </div>
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-3.5 w-3.5" /> Add block
            </button>
          </div>
        }
      />
      <AlertBanner tone="info">
        {player.firstName} {player.lastName} · {player.position} · Week of {weekStart.toLocaleDateString()} —
        <b className="ml-2">{counts.training}</b> training, <b className="ml-1">{counts.athletics}</b> athletics, <b className="ml-1">{counts.physio}</b> physio, <b className="ml-1">{counts.recovery}</b> recovery{counts.match ? <>, <b>{counts.match}</b> match</> : null}.
      </AlertBanner>

      <SectionCard title="Weekly timeline">
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            {/* Hour header */}
            <div className="grid" style={{ gridTemplateColumns: `64px repeat(${HOURS_END - HOURS_START}, minmax(40px, 1fr))` }}>
              <div />
              {Array.from({ length: HOURS_END - HOURS_START }).map((_, i) => (
                <div key={i} className="text-[10px] text-muted-foreground text-center border-l border-border py-1">
                  {String(HOURS_START + i).padStart(2, "0")}
                </div>
              ))}
            </div>
            {/* Day rows */}
            {DAYS.map((day, di) => {
              const date = new Date(weekStart);
              date.setDate(weekStart.getDate() + di);
              const dayBlocks = blocks.filter(b => b.day === di);
              return (
                <div key={day} className="grid border-t border-border" style={{ gridTemplateColumns: `64px repeat(${HOURS_END - HOURS_START}, minmax(40px, 1fr))` }}>
                  <div className="py-3 pr-2 text-right">
                    <div className="text-xs font-medium">{day}</div>
                    <div className="text-[10px] text-muted-foreground">{date.getDate()}</div>
                  </div>
                  <div className="relative col-span-full" style={{ gridColumn: `2 / span ${HOURS_END - HOURS_START}` }}>
                    <div className="h-16 relative">
                      {Array.from({ length: HOURS_END - HOURS_START }).map((_, i) => (
                        <div key={i} className="absolute top-0 bottom-0 border-l border-border/60" style={{ left: `${(i / (HOURS_END - HOURS_START)) * 100}%` }} />
                      ))}
                      {dayBlocks.map((b, i) => {
                        const left = ((b.start - HOURS_START) / (HOURS_END - HOURS_START)) * 100;
                        const width = ((b.end - b.start) / (HOURS_END - HOURS_START)) * 100;
                        const Icon = blockMeta[b.type].icon;
                        return (
                          <div
                            key={i}
                            className={cn("absolute top-2 bottom-2 rounded-md border px-2 py-1 text-[11px] leading-tight shadow-sm flex items-center gap-1.5 overflow-hidden", blockMeta[b.type].color)}
                            style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }}
                            title={`${b.title} · ${b.start}:00–${b.end}:00${b.location ? ` · ${b.location}` : ""}`}
                          >
                            <Icon className="h-3 w-3 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-medium truncate">{b.title}</div>
                              <div className="opacity-90 truncate">{b.start}:00–{b.end}:00{b.location ? ` · ${b.location}` : ""}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-3 text-[11px]">
          {(Object.keys(blockMeta) as BlockType[]).map(k => (
            <div key={k} className="inline-flex items-center gap-1.5">
              <span className={cn("h-2 w-3 rounded-sm", blockMeta[k].color.split(" ")[0])} />
              <span className="text-muted-foreground">{blockMeta[k].label}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

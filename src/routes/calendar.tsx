import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { useTableRaw } from "@/lib/db";

export const Route = createFileRoute("/calendar")({
  head: () => ({ meta: [{ title: "Calendar — Sporting Director" }, { name: "description", content: "Personal weekly calendar for the Sporting Director with all club events colour-coded by type." }] }),
  component: CalendarPage,
});

type EventType = "personal" | "medical" | "scouting" | "advisor" | "match" | "training" | "meeting" | "media" | "meal" | "board";

type Evt = {
  id: string;
  day: number; // 0 = Mon
  start: string; // "HH:MM"
  end: string;
  title: string;
  location?: string;
  type: EventType;
};

const TYPES: Record<EventType, { label: string; bg: string; border: string; text: string; dot: string }> = {
  personal:  { label: "Personal",        bg: "bg-red-500/15",     border: "border-l-red-500",     text: "text-red-200",     dot: "bg-red-500" },
  medical:   { label: "Medical / Physio", bg: "bg-yellow-500/15",  border: "border-l-yellow-400",  text: "text-yellow-100",  dot: "bg-yellow-400" },
  scouting:  { label: "Scouting",        bg: "bg-blue-500/15",    border: "border-l-blue-500",    text: "text-blue-100",    dot: "bg-blue-500" },
  advisor:   { label: "Agent / Advisor", bg: "bg-pink-500/15",    border: "border-l-pink-400",    text: "text-pink-100",    dot: "bg-pink-400" },
  match:     { label: "Match",           bg: "bg-emerald-500/15", border: "border-l-emerald-500", text: "text-emerald-100", dot: "bg-emerald-500" },
  training:  { label: "Training",        bg: "bg-orange-500/15",  border: "border-l-orange-500",  text: "text-orange-100",  dot: "bg-orange-500" },
  meeting:   { label: "Internal meeting", bg: "bg-violet-500/15", border: "border-l-violet-500",  text: "text-violet-100",  dot: "bg-violet-500" },
  media:     { label: "Media / PR",      bg: "bg-cyan-500/15",    border: "border-l-cyan-400",    text: "text-cyan-100",    dot: "bg-cyan-400" },
  meal:      { label: "Lunch / Dinner",  bg: "bg-amber-600/15",   border: "border-l-amber-600",   text: "text-amber-100",   dot: "bg-amber-500" },
  board:     { label: "Board / Exec",    bg: "bg-fuchsia-500/15", border: "border-l-fuchsia-500", text: "text-fuchsia-100", dot: "bg-fuchsia-500" },
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DAY_START = 7; // 07:00
const DAY_END = 23;  // 23:00
const HOUR_PX = 56;

function toMin(t: string) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }

function CalendarPage() {
  const EVENTS = useTableRaw<Evt>("calendar_events");
  const [weekOffset, setWeekOffset] = useState(0);

  const weekDates = useMemo(() => {
    const now = new Date();
    const day = (now.getDay() + 6) % 7; // 0 = Mon
    const monday = new Date(now);
    monday.setDate(now.getDate() - day + weekOffset * 7);
    monday.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, [weekOffset]);

  const hours = useMemo(() => Array.from({ length: DAY_END - DAY_START + 1 }, (_, i) => DAY_START + i), []);
  const totalMinutes = (DAY_END - DAY_START + 1) * 60;
  const gridHeight = (DAY_END - DAY_START + 1) * HOUR_PX;

  return (
    <>
      <PageHeader
        title="Calendar"
        description="Personal weekly schedule for Christoph Freund — combining private appointments and every relevant club event."
      />

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => setWeekOffset(w => w - 1)} className="px-2 py-1 text-xs rounded border border-border hover:bg-surface">‹ Prev</button>
          <button onClick={() => setWeekOffset(0)} className="px-2 py-1 text-xs rounded border border-border hover:bg-surface">Today</button>
          <button onClick={() => setWeekOffset(w => w + 1)} className="px-2 py-1 text-xs rounded border border-border hover:bg-surface">Next ›</button>
          <span className="text-sm text-muted-foreground ml-2">
            Week of {weekDates[0].toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} – {weekDates[6].toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-6 rounded-full bg-primary/20 grid place-items-center text-[10px] font-semibold text-primary">CF</span>
          Christoph Freund · Sporting Director
        </div>
      </div>

      <SectionCard title="Weekly schedule">
        <div className="overflow-x-auto -mx-5 px-5">
          <div className="min-w-[960px]">
            {/* header row */}
            <div className="grid" style={{ gridTemplateColumns: "60px repeat(7, 1fr)" }}>
              <div />
              {weekDates.map((d, i) => {
                const isToday = d.toDateString() === new Date().toDateString();
                return (
                  <div key={i} className={`px-2 py-2 text-center border-b border-border ${isToday ? "text-primary" : "text-foreground"}`}>
                    <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{DAYS[i]}</div>
                    <div className={`text-sm font-semibold ${isToday ? "text-primary" : ""}`}>{d.getDate()}</div>
                  </div>
                );
              })}
            </div>

            {/* grid */}
            <div className="grid relative" style={{ gridTemplateColumns: "60px repeat(7, 1fr)", height: gridHeight }}>
              {/* hours column */}
              <div className="relative">
                {hours.map(h => (
                  <div key={h} style={{ height: HOUR_PX }} className="text-[10px] text-muted-foreground -translate-y-1.5 pr-1 text-right tabular-nums">
                    {String(h).padStart(2, "0")}:00
                  </div>
                ))}
              </div>

              {/* day columns */}
              {Array.from({ length: 7 }).map((_, dayIdx) => {
                const dayEvents = EVENTS.filter(e => e.day === dayIdx);
                return (
                  <div key={dayIdx} className="relative border-l border-border/60">
                    {/* hour lines */}
                    {hours.map(h => (
                      <div key={h} style={{ height: HOUR_PX }} className="border-b border-border/30" />
                    ))}
                    {/* events */}
                    {dayEvents.map(e => {
                      const startMin = toMin(e.start) - DAY_START * 60;
                      const endMin = toMin(e.end) - DAY_START * 60;
                      const top = (startMin / totalMinutes) * gridHeight;
                      const height = Math.max(22, ((endMin - startMin) / totalMinutes) * gridHeight - 2);
                      const t = TYPES[e.type];
                      return (
                        <div
                          key={e.id}
                          className={`absolute left-1 right-1 rounded-md border-l-4 px-1.5 py-1 overflow-hidden ${t.bg} ${t.border} ${t.text}`}
                          style={{ top, height }}
                          title={`${e.title}${e.location ? " · " + e.location : ""}`}
                        >
                          <div className="text-[10px] opacity-80 tabular-nums">{e.start}–{e.end}</div>
                          <div className="text-[11px] font-medium leading-tight truncate">{e.title}</div>
                          {e.location && height > 50 && (
                            <div className="text-[10px] opacity-70 truncate">{e.location}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Legend">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {(Object.keys(TYPES) as EventType[]).map(k => (
            <div key={k} className="flex items-center gap-2 text-xs">
              <span className={`size-3 rounded-full ${TYPES[k].dot}`} />
              <span className="text-foreground">{TYPES[k].label}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </>
  );
}

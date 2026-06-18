import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";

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

// Christoph Freund — simulated working week
const EVENTS: Evt[] = [
  // Monday
  { id: "m1", day: 0, start: "07:30", end: "08:00", title: "Morning espresso & news brief", location: "Säbener Str. office", type: "personal" },
  { id: "m2", day: 0, start: "08:00", end: "09:00", title: "1:1 Max Eberl (Board sync)", location: "Executive floor", type: "board" },
  { id: "m3", day: 0, start: "09:30", end: "10:30", title: "Medical meeting — squad availability", location: "Medical center", type: "medical" },
  { id: "m4", day: 0, start: "11:00", end: "12:30", title: "Training session observation", location: "Pitch 1", type: "training" },
  { id: "m5", day: 0, start: "13:00", end: "14:00", title: "Lunch with Vincent Kompany", location: "Players' restaurant", type: "meal" },
  { id: "m6", day: 0, start: "15:00", end: "16:30", title: "Scouting review — Bundesliga MD shortlist", location: "Scouting room", type: "scouting" },
  { id: "m7", day: 0, start: "17:00", end: "18:00", title: "Call: Pini Zahavi (agent)", type: "advisor" },

  // Tuesday
  { id: "t1", day: 1, start: "08:00", end: "08:30", title: "Inbox & day planning", type: "personal" },
  { id: "t2", day: 1, start: "09:00", end: "10:00", title: "Physio briefing — return-to-play", location: "Medical center", type: "medical" },
  { id: "t3", day: 1, start: "10:30", end: "12:00", title: "Training session", location: "Pitch 1", type: "training" },
  { id: "t4", day: 1, start: "12:30", end: "13:30", title: "Lunch — Academy director", location: "Campus", type: "meal" },
  { id: "t5", day: 1, start: "14:00", end: "15:30", title: "Scouting — Brazilian U20 longlist", location: "Scouting room", type: "scouting" },
  { id: "t6", day: 1, start: "16:00", end: "17:00", title: "Media briefing prep", location: "PR office", type: "media" },
  { id: "t7", day: 1, start: "17:30", end: "18:30", title: "Agent meeting — Sturm (Roca)", location: "Office", type: "advisor" },

  // Wednesday — Matchday
  { id: "w1", day: 2, start: "08:30", end: "09:30", title: "Pre-match medical update", location: "Medical center", type: "medical" },
  { id: "w2", day: 2, start: "10:00", end: "11:00", title: "Tactical briefing with coaches", location: "Coaches room", type: "meeting" },
  { id: "w3", day: 2, start: "12:00", end: "13:00", title: "Lunch", location: "Allianz Arena", type: "meal" },
  { id: "w4", day: 2, start: "14:00", end: "15:30", title: "Board pre-match hospitality", location: "Allianz Arena", type: "board" },
  { id: "w5", day: 2, start: "18:45", end: "21:00", title: "FC Bayern vs Bayer Leverkusen", location: "Allianz Arena", type: "match" },
  { id: "w6", day: 2, start: "21:15", end: "22:00", title: "Post-match media round", location: "Mixed zone", type: "media" },

  // Thursday
  { id: "th1", day: 3, start: "08:00", end: "09:00", title: "Family breakfast", type: "personal" },
  { id: "th2", day: 3, start: "09:30", end: "10:30", title: "Match debrief with coaching staff", location: "Coaches room", type: "meeting" },
  { id: "th3", day: 3, start: "11:00", end: "12:00", title: "Medical — post-match assessments", location: "Medical center", type: "medical" },
  { id: "th4", day: 3, start: "12:30", end: "14:00", title: "Lunch — Jorge Mendes", location: "Käfer Schänke", type: "advisor" },
  { id: "th5", day: 3, start: "14:30", end: "16:00", title: "Scouting — winter window targets", location: "Scouting room", type: "scouting" },
  { id: "th6", day: 3, start: "16:30", end: "17:30", title: "Contract review — extensions", location: "Office", type: "meeting" },

  // Friday
  { id: "f1", day: 4, start: "08:00", end: "08:30", title: "Run along Isar", type: "personal" },
  { id: "f2", day: 4, start: "09:00", end: "10:00", title: "Medical meeting (pre-MD-1)", location: "Medical center", type: "medical" },
  { id: "f3", day: 4, start: "10:30", end: "12:00", title: "MD-1 training", location: "Pitch 1", type: "training" },
  { id: "f4", day: 4, start: "12:30", end: "13:30", title: "Lunch with Uli Hoeneß", location: "Boardroom", type: "board" },
  { id: "f5", day: 4, start: "14:00", end: "15:00", title: "Press conference attendance", location: "Media center", type: "media" },
  { id: "f6", day: 4, start: "15:30", end: "17:00", title: "Scouting global call (LATAM)", location: "Video room", type: "scouting" },
  { id: "f7", day: 4, start: "18:00", end: "19:30", title: "Dinner — Klaus Allofs (advisor)", location: "Restaurant Tantris", type: "advisor" },

  // Saturday — Away match
  { id: "s1", day: 5, start: "10:00", end: "11:00", title: "Travel to Dortmund", type: "personal" },
  { id: "s2", day: 5, start: "13:00", end: "14:00", title: "Team lunch", location: "Team hotel", type: "meal" },
  { id: "s3", day: 5, start: "15:30", end: "17:30", title: "Borussia Dortmund vs FC Bayern", location: "Signal Iduna Park", type: "match" },
  { id: "s4", day: 5, start: "17:45", end: "18:30", title: "Post-match media", location: "Stadium", type: "media" },

  // Sunday
  { id: "su1", day: 6, start: "10:00", end: "11:00", title: "Family time", type: "personal" },
  { id: "su2", day: 6, start: "12:00", end: "13:30", title: "Sunday lunch — family", type: "meal" },
  { id: "su3", day: 6, start: "16:00", end: "17:00", title: "Weekly planning & notes", location: "Home office", type: "personal" },
];

const DAY_START = 7; // 07:00
const DAY_END = 23;  // 23:00
const HOUR_PX = 56;

function toMin(t: string) { const [h, m] = t.split(":").map(Number); return h * 60 + m; }

function CalendarPage() {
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

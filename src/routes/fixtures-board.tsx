import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { Trophy, Calendar, Cake, Bell, Newspaper, GraduationCap, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/fixtures-board")({
  head: () => ({ meta: [{ title: "Fixtures board — FC Bayern OS" }, { name: "description", content: "Results, upcoming matches, club events, birthdays and the learning platform on one board." }] }),
  component: FixturesBoardPage,
});

const TEAM_TABS: { id: string; label: string }[] = [
  { id: "t-1", label: "FC Bayern Profis" },
  { id: "t-3", label: "FC Bayern II" },
  { id: "t-4", label: "FC Bayern U19" },
  { id: "t-5", label: "FC Bayern U17" },
  { id: "t-6", label: "FC Bayern U16" },
  { id: "t-7", label: "FC Bayern U15" },
  { id: "t-8", label: "FC Bayern U14" },
  { id: "t-9", label: "FC Bayern U13" },
  { id: "t-10", label: "FC Bayern U12" },
];

type WeekEvent = { time: Date; label: string; kind: "training" | "meeting" | "travel" | "match" | "recovery" | "meal" };

function buildWeekEvents(teamId: string, teamLabel: string, matches: ReturnType<typeof useStore>["matches"]): WeekEvent[] {
  const now = new Date();
  // Monday of current week
  const monday = new Date(now);
  const dow = (monday.getDay() + 6) % 7; // 0 = Mon
  monday.setDate(monday.getDate() - dow);
  monday.setHours(0, 0, 0, 0);

  const at = (dayOffset: number, h: number, m = 0) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(h, m, 0, 0);
    return d;
  };

  // Find upcoming match in this/next 10 days for travel context
  const upcoming = matches
    .filter(m => m.teamId === teamId && m.status === "scheduled")
    .map(m => ({ ...m, when: new Date(m.kickoff) }))
    .filter(m => m.when.getTime() >= monday.getTime() && m.when.getTime() < monday.getTime() + 10 * 864e5)
    .sort((a, b) => +a.when - +b.when)[0];

  const ev: WeekEvent[] = [
    // Sunday previous (recovery after weekend match)
    { time: at(-1, 10, 0), label: "Recovery Training (Pool & Mobility)", kind: "recovery" },
    // Monday
    { time: at(0, 8, 30), label: `Medical Meeting — ${teamLabel}`, kind: "meeting" },
    { time: at(0, 10, 0), label: "Training (Aktivierung & Taktik)", kind: "training" },
    { time: at(0, 13, 0), label: "Squad Meeting", kind: "meeting" },
    // Tuesday
    { time: at(1, 9, 30), label: "Athletik & Kraft", kind: "training" },
    { time: at(1, 16, 0), label: "Video-Analyse Gegner", kind: "meeting" },
    // Wednesday
    { time: at(2, 10, 30), label: "Training (Standards & Pressing)", kind: "training" },
    // Thursday
    { time: at(3, 10, 0), label: "Training (Spielform)", kind: "training" },
    { time: at(3, 14, 0), label: "Trainerstab Meeting", kind: "meeting" },
    // Friday
    { time: at(4, 11, 0), label: "Abschlusstraining", kind: "training" },
    { time: at(4, 12, 30), label: "Pressekonferenz", kind: "meeting" },
  ];

  if (upcoming) {
    const md = new Date(upcoming.when);
    const away = upcoming.venue === "away";
    const mdLabel = `${teamLabel} vs ${upcoming.opponent} · ${upcoming.competition}`;
    if (away) {
      const travel = new Date(md); travel.setDate(travel.getDate() - 1); travel.setHours(9, 0, 0, 0);
      const lunch = new Date(md); lunch.setDate(lunch.getDate() - 1); lunch.setHours(13, 0, 0, 0);
      const train = new Date(md); train.setDate(train.getDate() - 1); train.setHours(19, 0, 0, 0);
      ev.push(
        { time: travel, label: `Abflug nach ${upcoming.location}`, kind: "travel" },
        { time: lunch, label: `Mittagessen Teamhotel`, kind: "meal" },
        { time: train, label: `Training im ${upcoming.location}`, kind: "training" },
      );
    }
    const mealPre = new Date(md); mealPre.setHours(md.getHours() - 3, 30, 0, 0);
    ev.push(
      { time: mealPre, label: "Pre-Match Meal & Meeting", kind: "meeting" },
      { time: md, label: `Anstoß: ${mdLabel}`, kind: "match" },
    );
  }

  return ev.sort((a, b) => +a.time - +b.time);
}

function FixturesBoardPage() {
  const { matches, teams, players } = useStore();
  const [tab, setTab] = useState<"last" | "next">("last");
  const [activeTeam, setActiveTeam] = useState<string>("t-1");
  const activeLabel = TEAM_TABS.find(t => t.id === activeTeam)?.label ?? "";

  const teamMatches = useMemo(() => matches.filter(m => m.teamId === activeTeam), [matches, activeTeam]);
  const sorted = useMemo(() => [...teamMatches].sort((a, b) => +new Date(a.kickoff) - +new Date(b.kickoff)), [teamMatches]);
  const last = sorted.filter(m => m.status === "completed").slice(-10).reverse();
  const next = sorted.filter(m => m.status === "scheduled").slice(0, 10);
  const list = tab === "last" ? last : next;

  const events = useMemo(() => buildWeekEvents(activeTeam, activeLabel, matches), [activeTeam, activeLabel, matches]);

  const birthdays = useMemo(() => {
    const today = new Date();
    return players
      .map(p => {
        const d = new Date(p.dob);
        const next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
        if (next < today) next.setFullYear(today.getFullYear() + 1);
        return { p, days: Math.floor((+next - +today) / 864e5), date: next };
      })
      .sort((a, b) => a.days - b.days)
      .slice(0, 6);
  }, [players]);

  const news = [
    { cat: "Allgemein", title: "Stadium renovation kicks off Phase 2", time: "2h ago" },
    { cat: "Fitness", title: "New isokinetic protocol rolled out for squad", time: "Yesterday" },
    { cat: "Mannschaftsrat", title: "Captain rotation agreed for European nights", time: "2d ago" },
    { cat: "Eindrücke", title: "Photo recap — open training day", time: "3d ago" },
  ];

  const fmtDate = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
  const fmtDay = (d: Date) => d.toLocaleString("en-GB", { weekday: "short", day: "2-digit", month: "2-digit" });

  const kindColor: Record<WeekEvent["kind"], string> = {
    training: "bg-[color:var(--neon-green)]",
    meeting: "bg-sky-400",
    travel: "bg-amber-400",
    match: "bg-rose-500",
    recovery: "bg-violet-400",
    meal: "bg-orange-300",
  };


  return (
    <>
      <PageHeader title="Spiele · Fixtures board" description="Results, upcoming fixtures, events, birthdays, news and learning — one board." />

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
        {TEAM_TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTeam(t.id)}
            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
              activeTeam === t.id
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <SectionCard
          className="lg:col-span-2"
          title="Spiele"
          actions={
            <div className="inline-flex rounded-md border border-border p-0.5 text-xs">
              <button onClick={() => setTab("last")} className={`px-2 py-1 rounded ${tab === "last" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>Letzte Spiele</button>
              <button onClick={() => setTab("next")} className={`px-2 py-1 rounded ${tab === "next" ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}>Kommende Spiele</button>
            </div>
          }
        >
          <div className="grid grid-cols-12 text-[10px] uppercase tracking-wide text-muted-foreground px-1 pb-1">
            <div className="col-span-3">Anstoß</div>
            <div className="col-span-4">Ergebnis</div>
            <div className="col-span-3">Wettbewerb</div>
            <div className="col-span-2 text-right">Anhänge</div>
          </div>
          <ul className="divide-y divide-border">
            {list.map(m => {
              const home = m.venue === "home";
              const teamName = teams.find(t => t.id === m.teamId)?.name ?? "—";
              const win = m.status === "completed" && (home ? (m.scoreHome ?? 0) > (m.scoreAway ?? 0) : (m.scoreAway ?? 0) > (m.scoreHome ?? 0));
              const draw = m.status === "completed" && m.scoreHome === m.scoreAway;
              return (
                <li key={m.id} className="grid grid-cols-12 items-center py-2 text-sm">
                  <div className="col-span-3 text-xs text-muted-foreground tabular-nums">{fmtDate(m.kickoff)}</div>
                  <div className="col-span-4 flex items-center gap-2">
                    <span className="truncate">{home ? teamName : m.opponent}</span>
                    {m.status === "completed" ? (
                      <span className={`px-1.5 py-0.5 rounded text-[11px] font-medium tabular-nums ${win ? "bg-[color:var(--neon-green)]/20 text-[color:var(--neon-green)]" : draw ? "bg-amber-500/20 text-amber-400" : "bg-rose-500/20 text-rose-400"}`}>
                        {m.scoreHome}:{m.scoreAway}
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded text-[11px] text-muted-foreground border border-border">vs</span>
                    )}
                    <span className="truncate text-muted-foreground">{home ? m.opponent : teamName}</span>
                  </div>
                  <div className="col-span-3 text-xs text-muted-foreground truncate">{m.competition}</div>
                  <div className="col-span-2 text-right text-xs text-muted-foreground">{m.report ? "Matchreport" : "—"}</div>
                </li>
              );
            })}
          </ul>
          <div className="pt-2 text-center">
            <Link to="/matches" className="text-xs text-primary hover:underline inline-flex items-center gap-1">mehr anzeigen <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </SectionCard>

        <SectionCard title={`Ereignisse — ${activeLabel}`} actions={<Bell className="h-3.5 w-3.5 text-muted-foreground" />}>
          <ul className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {events.map((e, i) => (
              <li key={i} className="flex items-center gap-3 text-xs">
                <div className="w-20 text-muted-foreground tabular-nums shrink-0">{fmtDay(e.time)}</div>
                <div className="w-10 text-muted-foreground tabular-nums shrink-0">{e.time.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div>
                <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${kindColor[e.kind]}`} />
                <span className="flex-1 truncate">{e.label}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <SectionCard title="Geburtstage" actions={<Cake className="h-3.5 w-3.5 text-muted-foreground" />}>
          <ul className="space-y-1.5 text-sm">
            {birthdays.map(({ p, days, date }) => (
              <li key={p.id} className="flex items-center justify-between">
                <span className="truncate">{p.firstName} {p.lastName}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })} · {days === 0 ? "today" : `${days}d`}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Neuigkeiten" actions={<Newspaper className="h-3.5 w-3.5 text-muted-foreground" />}>
          <ul className="space-y-2 text-xs">
            {news.map((n, i) => (
              <li key={i}>
                <div className="text-[10px] uppercase tracking-wide text-primary">{n.cat}</div>
                <div className="text-sm leading-snug">{n.title}</div>
                <div className="text-[10px] text-muted-foreground">{n.time}</div>
              </li>
            ))}
          </ul>
          <Link to="/news" className="text-xs text-primary hover:underline mt-2 inline-flex items-center gap-1">Alle Nachrichten <ArrowRight className="h-3 w-3" /></Link>
        </SectionCard>

        <SectionCard title="Lernplattform" actions={<GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />}>
          <ul className="space-y-2 text-sm">
            <li className="rounded-md border border-border p-2">
              <div className="text-xs text-primary">Kommunikation</div>
              <div>Die Bedeutung von Kommunikation im Teamsport</div>
            </li>
            <li className="rounded-md border border-border p-2">
              <div className="text-xs text-primary">Mentaltraining</div>
              <div>Matthew Walker: Schlaf ist Ihre Superkraft</div>
            </li>
          </ul>
          <Link to="/learning" className="text-xs text-primary hover:underline mt-2 inline-flex items-center gap-1">Lernplattform öffnen <ArrowRight className="h-3 w-3" /></Link>
        </SectionCard>

        <SectionCard title="Navigation" actions={<Calendar className="h-3.5 w-3.5 text-muted-foreground" />}>
          <div className="grid grid-cols-2 gap-2">
            {[
              { to: "/training", label: "Training", icon: Trophy },
              { to: "/fitness", label: "Fitness", icon: Trophy },
              { to: "/matches", label: "Spiele", icon: Trophy },
              { to: "/medical", label: "Medizin", icon: Trophy },
            ].map(t => (
              <Link key={t.to} to={t.to} className="rounded-md border border-border p-2 text-xs text-center hover:bg-surface-muted/50">
                {t.label}
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  );
}

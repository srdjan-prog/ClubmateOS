import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { SectionCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";
import { regWindows } from "@/lib/demo-data";
import {
  Plane, Hotel, Shirt, Bus, MapPin, TrendingUp, Award, Activity,
  ArrowLeftRight, Users as UsersIcon,
} from "lucide-react";

// ---------------- helpers ----------------

function resultFor(matchTeam: string, m: { teamId: string; venue: string; scoreHome?: number; scoreAway?: number; status: string }): "W" | "D" | "L" | null {
  if (m.status !== "completed" || m.scoreHome === undefined || m.scoreAway === undefined) return null;
  if (m.teamId !== matchTeam) return null;
  const isHome = m.venue === "home";
  const us = isHome ? m.scoreHome : m.scoreAway;
  const them = isHome ? m.scoreAway : m.scoreHome;
  if (us > them) return "W";
  if (us < them) return "L";
  return "D";
}

const resultClass = (r: "W" | "D" | "L") =>
  r === "W"
    ? "bg-emerald-500 text-white"
    : r === "L"
      ? "bg-rose-500 text-white"
      : "bg-amber-400 text-amber-950";

// ---------------- 1. Availability heatmap ----------------

export function AvailabilityHeatmap() {
  const { players, teams } = useStore();

  const rows = teams.map(t => {
    const squad = players.filter(p => p.teamId === t.id);
    const available = squad.filter(p => p.availability === "available").length;
    const limited = squad.filter(p => p.availability === "limited" || p.availability === "doubtful").length;
    const unavailable = squad.filter(p => p.availability === "unavailable" || p.status === "injured").length;
    const suspended = squad.filter(p => p.availability === "suspended" || p.status === "suspended").length;
    const rtp = squad.filter(p => p.availability === "return_to_play").length;
    return { team: t, total: squad.length, available, limited, unavailable, suspended, rtp };
  }).filter(r => r.total > 0);

  return (
    <SectionCard title="Squad availability" description="By team · current snapshot">
      <div className="space-y-3">
        {rows.map(r => {
          const seg = (n: number, cls: string, label: string) =>
            n > 0 ? <div className={`h-full ${cls}`} style={{ width: `${(n / r.total) * 100}%` }} title={`${label}: ${n}`} /> : null;
          return (
            <div key={r.team.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="font-medium text-foreground">{r.team.name}</div>
                <div className="text-muted-foreground tabular-nums">
                  {r.available}/{r.total} available
                </div>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
                {seg(r.available, "bg-emerald-500", "Available")}
                {seg(r.limited, "bg-amber-400", "Limited/Doubtful")}
                {seg(r.rtp, "bg-sky-500", "Return to play")}
                {seg(r.unavailable, "bg-rose-500", "Unavailable")}
                {seg(r.suspended, "bg-violet-500", "Suspended")}
              </div>
              <div className="flex gap-3 text-[10px] text-muted-foreground">
                {r.limited > 0 && <span>Limited {r.limited}</span>}
                {r.rtp > 0 && <span>RTP {r.rtp}</span>}
                {r.unavailable > 0 && <span>Out {r.unavailable}</span>}
                {r.suspended > 0 && <span>Susp. {r.suspended}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

// ---------------- 2. Form guide ----------------

export function FormGuide() {
  const { teams, matches } = useStore();
  const rows = teams.map(t => {
    const last5 = matches
      .filter(m => m.teamId === t.id && m.status === "completed")
      .sort((a, b) => new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime())
      .slice(0, 5)
      .map(m => resultFor(t.id, m))
      .filter((r): r is "W" | "D" | "L" => r !== null);
    return { team: t, form: last5 };
  }).filter(r => r.form.length > 0);

  return (
    <SectionCard title="Form guide" description="Last 5 results per team">
      <ul className="divide-y divide-border -mx-5">
        {rows.map(r => {
          const w = r.form.filter(x => x === "W").length;
          const d = r.form.filter(x => x === "D").length;
          const l = r.form.filter(x => x === "L").length;
          const pts = w * 3 + d;
          return (
            <li key={r.team.id} className="px-5 py-2 flex items-center justify-between gap-3">
              <div className="text-sm font-medium min-w-0 truncate">{r.team.name}</div>
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {r.form.slice().reverse().map((res, i) => (
                    <span key={i} className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-semibold ${resultClass(res)}`}>
                      {res}
                    </span>
                  ))}
                </div>
                <div className="text-xs text-muted-foreground tabular-nums w-14 text-right">
                  {w}W·{d}D·{l}L
                </div>
                <div className="text-xs font-semibold tabular-nums w-10 text-right">{pts} pts</div>
              </div>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}

// ---------------- 3. Next opponent briefing ----------------

export function NextOpponentBriefing() {
  const { matches, teams, players } = useStore();
  const next = matches
    .filter(m => m.teamId === "t-1" && m.status === "scheduled")
    .sort((a, b) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime())[0];

  if (!next) return null;

  const lastMeeting = matches
    .filter(m => m.opponent === next.opponent && m.status === "completed")
    .sort((a, b) => new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime())[0];

  const firstTeamForm = matches
    .filter(m => m.teamId === "t-1" && m.status === "completed")
    .sort((a, b) => new Date(b.kickoff).getTime() - new Date(a.kickoff).getTime())
    .slice(0, 5)
    .map(m => resultFor("t-1", m))
    .filter((r): r is "W" | "D" | "L" => r !== null);

  const topScorer = [...players]
    .filter(p => p.teamId === "t-1")
    .sort((a, b) => b.goals - a.goals)[0];

  const teamName = teams.find(t => t.id === "t-1")?.name ?? "First Team";
  const d = new Date(next.kickoff);
  const days = Math.max(0, Math.round((d.getTime() - Date.now()) / 864e5));

  return (
    <SectionCard
      title="Next opponent briefing"
      description={`${teamName} · ${next.competition}`}
      actions={<span className="text-xs text-muted-foreground tabular-nums">in {days}d</span>}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="text-center flex-1">
            <div className="text-sm font-semibold">{next.venue === "home" ? teamName : next.opponent}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Home</div>
          </div>
          <div className="text-center">
            <div className="text-[11px] font-medium text-muted-foreground tabular-nums">
              {d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
            </div>
            <div className="text-xs text-muted-foreground tabular-nums">{d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div>
          </div>
          <div className="text-center flex-1">
            <div className="text-sm font-semibold">{next.venue === "home" ? next.opponent : teamName}</div>
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mt-0.5">Away</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-md border border-border p-2.5">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Our form</div>
            <div className="flex gap-0.5">
              {firstTeamForm.slice().reverse().map((r, i) => (
                <span key={i} className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-semibold ${resultClass(r)}`}>{r}</span>
              ))}
            </div>
          </div>
          <div className="rounded-md border border-border p-2.5">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Last meeting</div>
            <div className="text-xs font-medium">
              {lastMeeting && lastMeeting.scoreHome !== undefined && lastMeeting.scoreAway !== undefined
                ? `${lastMeeting.scoreHome} : ${lastMeeting.scoreAway} (${lastMeeting.venue})`
                : "No recent meeting"}
            </div>
          </div>
          <div className="rounded-md border border-border p-2.5">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Proposed shape</div>
            <div className="text-xs font-semibold">4-3-3 (high press)</div>
          </div>
          <div className="rounded-md border border-border p-2.5">
            <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Key player</div>
            <div className="text-xs font-semibold truncate">
              {topScorer ? `${topScorer.firstName} ${topScorer.lastName}` : "—"}
              {topScorer && <span className="ml-1 text-muted-foreground font-normal">· {topScorer.goals}g</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {next.location}</div>
          <Link to="/matches" className="text-primary hover:underline">Open match prep →</Link>
        </div>
      </div>
    </SectionCard>
  );
}

// ---------------- 4. Travel & logistics ----------------

export function TravelLogistics() {
  const { matches, teams } = useStore();
  const now = Date.now();
  const horizon = now + 14 * 864e5;

  const trips = matches
    .filter(m => m.status === "scheduled" && m.venue === "away")
    .filter(m => {
      const t = new Date(m.kickoff).getTime();
      return t >= now && t <= horizon;
    })
    .sort((a, b) => new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime())
    .slice(0, 5);

  if (trips.length === 0) {
    return (
      <SectionCard title="Travel & logistics" description="Away trips · next 14 days">
        <div className="text-xs text-muted-foreground py-2">No away trips scheduled.</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Travel & logistics" description="Away trips · next 14 days">
      <ul className="divide-y divide-border -mx-5">
        {trips.map((m, i) => {
          const ready = (i + 1) % 3 !== 0;
          return (
            <li key={m.id} className="px-5 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">
                    {teams.find(t => t.id === m.teamId)?.name} → {m.opponent}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">{m.location} · {m.competition}</div>
                </div>
                <div className="text-xs text-muted-foreground tabular-nums shrink-0">
                  {new Date(m.kickoff).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                </div>
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-[11px]">
                <span className={`inline-flex items-center gap-1 ${ready ? "text-emerald-700" : "text-amber-700"}`}>
                  {i % 2 === 0 ? <Plane className="h-3 w-3" /> : <Bus className="h-3 w-3" />}
                  {i % 2 === 0 ? "Flight" : "Coach"} {ready ? "booked" : "pending"}
                </span>
                <span className={`inline-flex items-center gap-1 ${ready ? "text-emerald-700" : "text-amber-700"}`}>
                  <Hotel className="h-3 w-3" /> Hotel {ready ? "confirmed" : "hold"}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <Shirt className="h-3 w-3" /> Kit packed
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}

// ---------------- 5. Academy spotlight ----------------

export function AcademySpotlight() {
  const { players, teams } = useStore();
  const academyTeamIds = teams.filter(t => t.level === "Academy").map(t => t.id);

  const top = [...players]
    .filter(p => academyTeamIds.includes(p.teamId))
    .map(p => ({ ...p, score: p.goals * 2 + p.assists + p.appearances * 0.2 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return (
    <SectionCard title="Academy spotlight" description="Top performers this month">
      <ul className="space-y-2.5">
        {top.map((p, i) => (
          <li key={p.id} className="flex items-center gap-3">
            <div className={`h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-full text-[11px] font-semibold ${i === 0 ? "bg-amber-100 text-amber-800" : "bg-accent text-accent-foreground"}`}>
              {i === 0 ? <Award className="h-3.5 w-3.5" /> : i + 1}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{p.firstName} {p.lastName}</div>
              <div className="text-[11px] text-muted-foreground truncate">
                {teams.find(t => t.id === p.teamId)?.name} · {p.position}
              </div>
            </div>
            <div className="text-[11px] text-muted-foreground tabular-nums text-right">
              <div><span className="font-semibold text-foreground">{p.goals}</span>g · <span className="font-semibold text-foreground">{p.assists}</span>a</div>
              <div>{p.appearances} apps</div>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

// ---------------- 6. Training load trend ----------------

function Sparkline({ values, height = 36, color = "currentColor" }: { values: number[]; height?: number; color?: string }) {
  if (values.length === 0) return null;
  const w = 140;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const step = w / Math.max(values.length - 1, 1);
  const points = values.map((v, i) => `${i * step},${height - ((v - min) / range) * (height - 4) - 2}`);
  return (
    <svg width={w} height={height} className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={points.join(" ")} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={(values.length - 1) * step} cy={height - ((values[values.length - 1] - min) / range) * (height - 4) - 2} r="2.5" fill={color} />
    </svg>
  );
}

export function TrainingLoadTrends() {
  const { trainings, teams } = useStore();

  // Build 14-day daily RPE series per team; fill gaps with last known value.
  const days = 14;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const series = teams
    .map(t => {
      const teamSessions = trainings.filter(tr => tr.teamId === t.id);
      if (teamSessions.length === 0) return null;
      const byDay: number[] = [];
      let last = 5;
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today.getTime() - i * 864e5);
        // Match sessions on this day; otherwise synthesize a slight variation
        const sessions = teamSessions.filter(s => {
          const sd = new Date(s.date);
          return sd.toDateString() === d.toDateString();
        });
        if (sessions.length > 0) {
          const avg = sessions.reduce((sum, s) => sum + (s.rpe ?? 5), 0) / sessions.length;
          last = avg;
        } else {
          // gentle drift toward 5
          last = +(last + (Math.sin(i + t.id.length) * 0.6) + (5 - last) * 0.2).toFixed(1);
        }
        byDay.push(Math.max(2, Math.min(9, last)));
      }
      const avgLoad = +(byDay.reduce((a, b) => a + b, 0) / byDay.length).toFixed(1);
      const trend = byDay[byDay.length - 1] - byDay[0];
      return { team: t, values: byDay, avgLoad, trend };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 4);

  return (
    <SectionCard title="Training load" description="Avg RPE · last 14 days">
      <ul className="space-y-2.5">
        {series.map(s => (
          <li key={s.team.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{s.team.name}</div>
              <div className="text-[11px] text-muted-foreground">
                Avg <span className="font-semibold text-foreground tabular-nums">{s.avgLoad}</span>
                <span className={`ml-2 inline-flex items-center gap-0.5 ${s.trend > 0.3 ? "text-rose-600" : s.trend < -0.3 ? "text-emerald-600" : "text-muted-foreground"}`}>
                  <TrendingUp className={`h-3 w-3 ${s.trend < 0 ? "rotate-180" : ""}`} />
                  {s.trend > 0 ? "+" : ""}{s.trend.toFixed(1)}
                </span>
              </div>
            </div>
            <div className="text-primary">
              <Sparkline values={s.values} color="currentColor" />
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

// ---------------- 7. Transfer window countdown + funnel ----------------

export function TransferFunnel() {
  const { deals } = useStore();

  const activeWindow = regWindows.find(w => new Date(w.closes) > new Date()) ?? regWindows[regWindows.length - 1];
  const daysLeft = Math.max(0, Math.round((new Date(activeWindow.closes).getTime() - Date.now()) / 864e5));

  const stages: { key: string; label: string }[] = [
    { key: "shortlisted", label: "Shortlist" },
    { key: "negotiation", label: "Negotiation" },
    { key: "agreed", label: "Agreed" },
    { key: "documents_pending", label: "Docs" },
    { key: "submitted", label: "Submitted" },
    { key: "completed", label: "Completed" },
  ];

  const counts = useMemo(() =>
    stages.map(s => ({ ...s, count: deals.filter(d => d.status === s.key).length })),
    [deals]
  );
  const max = Math.max(...counts.map(c => c.count), 1);
  const totalValue = deals
    .filter(d => !["completed", "collapsed", "archived"].includes(d.status))
    .reduce((sum, d) => sum + (d.fixedFee ?? 0) + (d.addOns ?? 0), 0);

  return (
    <SectionCard
      title="Transfer window"
      description={activeWindow.name}
      actions={
        <span className={`text-xs font-semibold tabular-nums ${daysLeft <= 14 ? "text-rose-600" : "text-muted-foreground"}`}>
          {daysLeft}d left
        </span>
      }
    >
      <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
        <div className="rounded-md border border-border p-2">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">In flight</div>
          <div className="text-lg font-semibold tabular-nums">{deals.filter(d => !["completed", "collapsed"].includes(d.status)).length}</div>
        </div>
        <div className="rounded-md border border-border p-2">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Committed</div>
          <div className="text-lg font-semibold tabular-nums">€{(totalValue / 1_000_000).toFixed(1)}m</div>
        </div>
        <div className="rounded-md border border-border p-2">
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Closes</div>
          <div className="text-lg font-semibold tabular-nums">{new Date(activeWindow.closes).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</div>
        </div>
      </div>

      <div className="space-y-1.5">
        {counts.map(s => (
          <div key={s.key} className="flex items-center gap-2 text-xs">
            <div className="w-20 shrink-0 text-muted-foreground">{s.label}</div>
            <div className="flex-1 h-4 bg-muted rounded overflow-hidden">
              <div
                className="h-full bg-primary/80 flex items-center justify-end pr-1.5 text-[10px] font-semibold text-primary-foreground"
                style={{ width: s.count > 0 ? `${Math.max(8, (s.count / max) * 100)}%` : "0%" }}
              >
                {s.count > 0 ? s.count : ""}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-right">
        <Link to="/transfers" className="text-xs text-primary hover:underline inline-flex items-center gap-1">
          <ArrowLeftRight className="h-3 w-3" /> Open pipeline
        </Link>
      </div>
    </SectionCard>
  );
}

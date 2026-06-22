import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, Avatar } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import type { Player } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/performance")({
  head: () => ({ meta: [{ title: "Performance — FC Bayern OS" }, { name: "description", content: "Team and player performance dashboards, readiness testing, endurance testing, leaderboards and trends." }] }),
  component: PerformancePage,
});

function PerformancePage() {
  const { players, teams } = useStore();
  const [team, setTeam] = useState("t-1");
  const roster = players.filter(p => p.teamId === team);
  const topGoals = [...roster].sort((a, b) => b.goals - a.goals).slice(0, 6);
  const topMins = [...roster].sort((a, b) => b.minutes - a.minutes).slice(0, 6);
  const topAssists = [...roster].sort((a, b) => b.assists - a.assists).slice(0, 6);


  return (
    <>
      <PageHeader title="Performance" description="Team and player performance — readiness, endurance, match outputs and trends." />
      <div className="flex gap-2 flex-wrap">
        {teams.map(t => (
          <button key={t.id} onClick={() => setTeam(t.id)} className={`px-3 py-1.5 text-xs rounded-md border ${team === t.id ? "border-primary bg-accent" : "border-border text-muted-foreground"}`}>{t.name}</button>
        ))}
      </div>

      <SectionCard title="Player stats">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Player</th>
                <th className="text-left px-2 py-2 font-medium">Pos</th>
                <th className="text-right px-2 py-2 font-medium">Apps</th>
                <th className="text-right px-2 py-2 font-medium">Mins</th>
                <th className="text-right px-2 py-2 font-medium">Goals</th>
                <th className="text-right px-2 py-2 font-medium">Assists</th>
                <th className="text-right px-5 py-2 font-medium">Availability %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {roster.map(p => (
                <tr key={p.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-2"><div className="flex items-center gap-2"><Avatar name={`${p.firstName} ${p.lastName}`} size={22}/><span>{p.firstName} {p.lastName}</span></div></td>
                  <td className="px-2 py-2">{p.position}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{p.appearances}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{p.minutes}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{p.goals}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{p.assists}</td>
                  <td className="px-5 py-2 text-right tabular-nums">{p.availability === "available" ? 95 : p.availability === "limited" ? 70 : p.availability === "unavailable" ? 30 : 80}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ReadinessCard roster={roster} />
        <EnduranceTestCard />
        <SprintProfileCard />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Leaderboard title="Top scorers" rows={topGoals.map(p => ({ id: p.id, name: `${p.firstName} ${p.lastName}`, value: p.goals }))} />
        <Leaderboard title="Most minutes" rows={topMins.map(p => ({ id: p.id, name: `${p.firstName} ${p.lastName}`, value: p.minutes }))} />
        <Leaderboard title="Top assists" rows={topAssists.map(p => ({ id: p.id, name: `${p.firstName} ${p.lastName}`, value: p.assists }))} />
      </div>

    </>
  );
}

function ReadinessCard({ roster }: { roster: Player[] }) {
  const today = roster.slice(0, 8).map((p, i) => {
    const wellness = 4 + ((i * 3) % 5) / 4; // 4.0–5.0
    const sleep = 6 + ((i * 7) % 9) / 4;
    const soreness = 1 + ((i * 5) % 5) / 2;
    const score = Math.round((wellness * 18 + sleep * 7 + (5 - soreness) * 10));
    return { p, wellness, sleep, soreness, score };
  });
  return (
    <SectionCard title="Readiness testing" description="Daily wellness, sleep, soreness — composite readiness score.">
      <ul className="space-y-2">
        {today.map(r => (
          <li key={r.p.id} className="text-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="flex items-center gap-2"><Avatar name={`${r.p.firstName} ${r.p.lastName}`} size={20} />{r.p.firstName[0]}. {r.p.lastName}</span>
              <span className={cn("font-medium tabular-nums", r.score >= 80 ? "text-emerald-400" : r.score >= 65 ? "text-amber-400" : "text-rose-400")}>{r.score}</span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
              <div className={cn("h-full", r.score >= 80 ? "bg-emerald-400" : r.score >= 65 ? "bg-amber-400" : "bg-rose-400")} style={{ width: `${r.score}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="text-[11px] text-muted-foreground mt-3 flex gap-3">
        <span><span className="inline-block h-2 w-2 rounded-full bg-emerald-400 mr-1" />Ready</span>
        <span><span className="inline-block h-2 w-2 rounded-full bg-amber-400 mr-1" />Caution</span>
        <span><span className="inline-block h-2 w-2 rounded-full bg-rose-400 mr-1" />Manage</span>
      </div>
    </SectionCard>
  );
}

function EnduranceTestCard() {
  // YoYo IR1 results — pre-season vs. mid-season
  const players = ["A. Costa","R. Silva","M. Ferreira","T. Lopes","B. Almeida","H. Pinto"];
  const pre = [1840, 2120, 1680, 1960, 1520, 2080];
  const mid = [2040, 2280, 1880, 2160, 1720, 2240];
  const max = Math.max(...pre, ...mid);
  return (
    <SectionCard title="Endurance test — YoYo IR1" description="Pre-season vs. mid-season distance covered (m).">
      <ul className="space-y-2.5">
        {players.map((n, i) => (
          <li key={n} className="text-xs">
            <div className="flex items-center justify-between mb-1"><span>{n}</span><span className="tabular-nums text-muted-foreground">{pre[i]} → <span className="text-foreground font-medium">{mid[i]}</span> m</span></div>
            <div className="relative h-3 rounded bg-surface-muted overflow-hidden">
              <div className="absolute inset-y-0 left-0 bg-muted-foreground/40" style={{ width: `${(pre[i] / max) * 100}%` }} />
              <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${(mid[i] / max) * 100}%`, mixBlendMode: "lighten", opacity: 0.85 }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="text-[11px] text-muted-foreground mt-3 flex gap-3">
        <span><span className="inline-block h-2 w-2 rounded bg-muted-foreground/40 mr-1" />Pre-season</span>
        <span><span className="inline-block h-2 w-2 rounded bg-primary mr-1" />Mid-season</span>
      </div>
    </SectionCard>
  );
}

function SprintProfileCard() {
  // Maximum velocity (km/h) and acceleration peaks
  const players = ["A. Costa","R. Silva","M. Ferreira","T. Lopes","B. Almeida","H. Pinto"];
  const max = [33.4, 32.1, 34.8, 31.2, 32.9, 33.0];
  return (
    <SectionCard title="Speed profile" description="Season peak velocity (km/h) per player.">
      <ul className="space-y-2">
        {players.map((n, i) => (
          <li key={n} className="text-sm">
            <div className="flex items-center justify-between mb-0.5"><span>{n}</span><span className="tabular-nums font-medium">{max[i]} km/h</span></div>
            <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
              <div className="h-full bg-gradient-to-r from-info to-primary" style={{ width: `${(max[i] / 36) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <div className="text-[11px] text-muted-foreground mt-3">Position benchmark 33+ km/h for wide players</div>
    </SectionCard>
  );
}

function Leaderboard({ title, rows }: { title: string; rows: { id: string; name: string; value: number }[] }) {
  const max = Math.max(...rows.map(r => r.value), 1);
  return (
    <SectionCard title={title}>
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={r.id} className="text-sm">
            <div className="flex items-center justify-between mb-0.5">
              <span className="flex items-center gap-2"><span className="text-muted-foreground tabular-nums w-4">{i + 1}</span>{r.name}</span>
              <span className="font-medium tabular-nums">{r.value}</span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden"><div className="h-full bg-primary/70" style={{ width: `${(r.value / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

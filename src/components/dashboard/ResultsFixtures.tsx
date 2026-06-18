import { useMemo, useState } from "react";
import { SectionCard } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";

type Mode = "results" | "upcoming";

function scoreColor(home: number, away: number, isHome: boolean) {
  const us = isHome ? home : away;
  const them = isHome ? away : home;
  if (us > them) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (us < them) return "bg-rose-100 text-rose-800 border-rose-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
}

export function ResultsFixtures() {
  const { matches, teams } = useStore();
  const [mode, setMode] = useState<Mode>("results");
  const [teamId, setTeamId] = useState<string>("all");
  const [competition, setCompetition] = useState<string>("all");

  const competitions = useMemo(
    () => Array.from(new Set(matches.map(m => m.competition))).sort(),
    [matches]
  );

  const filtered = useMemo(() => {
    const now = Date.now();
    return matches
      .filter(m => (mode === "results" ? m.status === "completed" : m.status === "scheduled"))
      .filter(m => (teamId === "all" ? true : m.teamId === teamId))
      .filter(m => (competition === "all" ? true : m.competition === competition))
      .sort((a, b) => {
        const da = new Date(a.kickoff).getTime();
        const db = new Date(b.kickoff).getTime();
        return mode === "results" ? db - da : da - db;
      })
      .slice(0, 12)
      .map(m => ({ ...m, _delta: new Date(m.kickoff).getTime() - now }));
  }, [matches, mode, teamId, competition]);

  const teamName = (id: string) => teams.find(t => t.id === id)?.name ?? id;

  return (
    <SectionCard
      title="Results & fixtures"
      description="Across all squads and competitions"
      actions={
        <div className="inline-flex rounded-md border border-border p-0.5 text-xs">
          {(["results", "upcoming"] as Mode[]).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 rounded ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {m === "results" ? "Last results" : "Upcoming"}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap gap-2 mb-3">
        <select
          value={teamId}
          onChange={e => setTeamId(e.target.value)}
          className="text-xs rounded-md border border-border bg-background px-2 py-1"
        >
          <option value="all">All teams</option>
          {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select
          value={competition}
          onChange={e => setCompetition(e.target.value)}
          className="text-xs rounded-md border border-border bg-background px-2 py-1"
        >
          <option value="all">All competitions</option>
          {competitions.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="ml-auto text-xs text-muted-foreground self-center">{filtered.length} match{filtered.length === 1 ? "" : "es"}</div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-xs text-muted-foreground py-6 text-center">No matches match the current filters.</div>
      ) : (
        <ul className="divide-y divide-border -mx-5">
          {filtered.map(m => {
            const isHome = m.venue === "home";
            const us = teamName(m.teamId);
            const home = isHome ? us : m.opponent;
            const away = isHome ? m.opponent : us;
            const d = new Date(m.kickoff);
            return (
              <li key={m.id} className="px-5 py-2.5 flex items-center gap-3">
                <div className="w-20 shrink-0 text-xs text-muted-foreground tabular-nums">
                  <div>{d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" })}</div>
                  <div>{d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</div>
                </div>
                <div className="min-w-0 flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <div className={`text-sm truncate text-right ${home === us ? "font-semibold" : ""}`}>{home}</div>
                  {mode === "results" && m.scoreHome !== undefined && m.scoreAway !== undefined ? (
                    <span className={`tabular-nums text-xs font-semibold px-2 py-0.5 rounded border ${scoreColor(m.scoreHome, m.scoreAway, isHome)}`}>
                      {m.scoreHome} : {m.scoreAway}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground px-2">vs</span>
                  )}
                  <div className={`text-sm truncate ${away === us ? "font-semibold" : ""}`}>{away}</div>
                </div>
                <div className="hidden md:block w-40 shrink-0 text-xs text-muted-foreground truncate">{m.competition}</div>
                <div className="hidden lg:block w-16 shrink-0 text-[10px] uppercase tracking-wide text-muted-foreground">
                  {m.venue}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

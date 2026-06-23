import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";
import { ShadowTeams } from "@/components/scouting/ShadowTeams";

export const Route = createFileRoute("/scouting")({
  head: () => ({ meta: [{ title: "Scouting — FC Bayern OS" }, { name: "description", content: "Watchlists, targets, scouting reports, recruitment board, and conversion to transfer deal." }] }),
  component: ScoutingPage,
});

function ScoutingPage() {
  const { targets, scoutingReports } = useStore();
  return (
    <>
      <PageHeader
        eyebrow="Sporting"
        title="Scouting"
        description="Schattenteams, prioritäre Positionen, Reports nach Position und Bankprofile Nr. 12–16."
        actions={<button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90">+ Neuer Report</button>}
      />

      <section id="scouting-shadow-teams" aria-label="Scouting Schattenteams und Positionsplanung">
        <ShadowTeams />
      </section>


      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Active targets" value={targets.length} />
        <MetricCard label="Shortlist" value={targets.filter(t => t.status === "shortlist").length} />
        <MetricCard label="Reports this month" value={scoutingReports.length} />
        <MetricCard label="Avg. rating" value={(scoutingReports.reduce((a, r) => a + r.rating, 0) / scoutingReports.length).toFixed(1)} />
      </div>

      <SectionCard title="Target database">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Player</th>
                <th className="text-left px-2 py-2 font-medium">Club</th>
                <th className="text-left px-2 py-2 font-medium">Pos</th>
                <th className="text-left px-2 py-2 font-medium">Age</th>
                <th className="text-left px-2 py-2 font-medium">Nationality</th>
                <th className="text-left px-2 py-2 font-medium">Contract</th>
                <th className="text-right px-2 py-2 font-medium">Rating</th>
                <th className="text-right px-2 py-2 font-medium">Est. cost</th>
                <th className="text-left px-2 py-2 font-medium">Priority</th>
                <th className="text-left px-5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {targets.map(t => (
                <tr key={t.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-2 font-medium">{t.name}</td>
                  <td className="px-2 py-2 text-muted-foreground">{t.currentClub}</td>
                  <td className="px-2 py-2">{t.position}</td>
                  <td className="px-2 py-2 tabular-nums">{t.age}</td>
                  <td className="px-2 py-2">{t.nationality}</td>
                  <td className="px-2 py-2 tabular-nums text-muted-foreground">{t.contractEnd}</td>
                  <td className="px-2 py-2 text-right tabular-nums font-medium">{t.rating}</td>
                  <td className="px-2 py-2 text-right tabular-nums">€{(t.estimatedCost / 1e6).toFixed(1)}m</td>
                  <td className="px-2 py-2"><StatusPill value={t.priority} /></td>
                  <td className="px-5 py-2"><StatusPill value={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Recent scouting reports">
        <ul className="divide-y divide-border -mx-5">
          {scoutingReports.map(r => {
            const t = targets.find(x => x.id === r.targetId);
            return (
              <li key={r.id} className="px-5 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{t?.name} <span className="text-muted-foreground font-normal">· {r.position}</span></div>
                    <div className="text-xs text-muted-foreground">{r.scout} · {r.context} · {new Date(r.date).toLocaleDateString()}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium tabular-nums">{r.rating}</span>
                    <StatusPill value={r.recommendation} />
                    <StatusPill value={r.confidence} />
                  </div>
                </div>
                <div className="mt-2 text-xs grid grid-cols-2 gap-3 text-muted-foreground">
                  <div><strong className="text-foreground">Strengths.</strong> {r.strengths}</div>
                  <div><strong className="text-foreground">Weaknesses.</strong> {r.weaknesses}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </SectionCard>
    </>
  );
}

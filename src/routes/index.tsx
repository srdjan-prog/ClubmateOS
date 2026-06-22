import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, MetricCard, SectionCard, Timeline, AlertBanner } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { ResultsFixtures } from "@/components/dashboard/ResultsFixtures";
import {
  AvailabilityHeatmap, FormGuide, NextOpponentBriefing, TravelLogistics,
  AcademySpotlight, TrainingLoadTrends, TransferFunnel,
} from "@/components/dashboard/Widgets";
import { SquadStatusBoard, FinancialHealthBoard } from "@/components/dashboard/ClubOSWidgets";
import { OverviewTopRow } from "@/components/dashboard/OverviewTop";
import { SportsDirectorTasks } from "@/components/dashboard/SportsDirectorTasks";
import { MediaHeadlines } from "@/components/dashboard/MediaHeadlines";
import { BundesligaLiveResults } from "@/components/dashboard/BundesligaLiveResults";
import { useStore } from "@/lib/store";
import { useRole, ROLE_WIDGETS } from "@/lib/role-context";
import { Plus, Cake } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — FC Bayern OS" }, { name: "description", content: "Today at the club: matches, training, alerts, transfers, contracts, and tasks." }] }),
  component: Dashboard,
});

function Dashboard() {
  const { players, trainings, deals, activity, compliance, medical, teams } = useStore();
  const { role } = useRole();
  const visible = new Set(ROLE_WIDGETS[role]);
  const show = (k: string) => visible.has(k);

  const activeDeals = deals.filter(d => !["completed", "collapsed", "archived"].includes(d.status)).length;
  const upcomingTraining = trainings.filter(t => new Date(t.date) >= new Date()).slice(0, 4);

  return (
    <>
      <PageHeader
        eyebrow={role === "All" ? "Today" : `${role} · Today`}
        title="Good morning. Here's what needs attention."
        description="FC Bayern OS helps organize records and workflows. It does not provide legal, medical, financial, or regulatory advice."
        actions={
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-3.5 w-3.5" /> Quick action
          </button>
        }
      />

      <OverviewTopRow />

      <MediaHeadlines />





      <SportsDirectorTasks />

      <SquadStatusBoard />

      <FinancialHealthBoard />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2 space-y-6">
          {show("alerts") && (
            <SectionCard title="Alerts" description="Items needing attention today">
              <div className="space-y-2">
                <AlertBanner tone="warning">Winter 2026 transfer window closes in 14 days. {activeDeals} deals in flight.</AlertBanner>
                <AlertBanner tone="danger">Facility conflict: Training Ground 1 double-booked tomorrow.</AlertBanner>
                <AlertBanner tone="info">Federation license documentation due in 15 days. Owner: Sofia Rocha.</AlertBanner>
                <AlertBanner tone="warning">{medical.filter(m => m.status === "return_to_play").length} player(s) in return-to-play protocol.</AlertBanner>
              </div>
            </SectionCard>
          )}

          {show("nextOpponent") && <NextOpponentBriefing />}
          {show("results") && <ResultsFixtures />}
          <BundesligaLiveResults />
          {show("form") && <FormGuide />}
          {show("availability") && <AvailabilityHeatmap />}

          {show("training") && (
            <SectionCard title="Upcoming training">
              <ul className="divide-y divide-border -mx-5">
                {upcomingTraining.map(t => (
                  <li key={t.id} className="px-5 py-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{teams.find(team => team.id === t.teamId)?.name} · {t.type}</div>
                      <div className="text-xs text-muted-foreground">{t.objective} · {t.location}</div>
                    </div>
                    <div className="text-xs text-muted-foreground tabular-nums">{new Date(t.date).toLocaleDateString()}</div>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>

        <div className="space-y-6">
          {show("transfers") && <TransferFunnel />}
          {show("travel") && <TravelLogistics />}
          {show("load") && <TrainingLoadTrends />}
          {show("academy") && <AcademySpotlight />}

          {show("birthdays") && (
            <SectionCard title="Birthdays" description="Next 30 days">
              {(() => {
                const now = new Date();
                const upcoming = players
                  .map(p => {
                    const dob = new Date(p.dob);
                    const next = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
                    if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) next.setFullYear(now.getFullYear() + 1);
                    const days = Math.round((next.getTime() - now.getTime()) / 864e5);
                    const age = next.getFullYear() - dob.getFullYear();
                    return { p, next, days, age };
                  })
                  .filter(x => x.days <= 30)
                  .sort((a, b) => a.days - b.days)
                  .slice(0, 5);
                if (upcoming.length === 0) return <div className="text-xs text-muted-foreground py-2">No birthdays in the next 30 days.</div>;
                return (
                  <ul className="space-y-2.5">
                    {upcoming.map(({ p, next, days, age }) => (
                      <li key={p.id} className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                          <Cake className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium truncate">{p.firstName} {p.lastName}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {teams.find(t => t.id === p.teamId)?.name} · turns {age}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground tabular-nums text-right">
                          <div>{next.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</div>
                          <div className="text-[10px]">{days === 0 ? "today" : `in ${days}d`}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                );
              })()}
            </SectionCard>
          )}


          {show("activity") && (
            <SectionCard title="Activity">
              <Timeline items={activity.map(a => ({ id: a.id, timestamp: a.timestamp, title: a.summary, actor: a.actor }))} />
            </SectionCard>
          )}

          {show("quick") && (
            <SectionCard title="Quick actions">
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[
                  { to: "/players", label: "Add player" },
                  { to: "/training", label: "New training" },
                  { to: "/scouting", label: "New scouting report" },
                  { to: "/transfers", label: "New transfer deal" },
                  { to: "/documents", label: "Upload document" },
                  { to: "/matches", label: "Create fixture" },
                ].map(a => (
                  <Link key={a.to} to={a.to} className="border border-border rounded-md px-3 py-2 hover:bg-accent transition">
                    {a.label}
                  </Link>
                ))}
              </div>
            </SectionCard>
          )}
        </div>
      </div>

      {show("compliance") && (
        <SectionCard title="Compliance snapshot">
          <ul className="divide-y divide-border -mx-5">
            {compliance.slice(0, 5).map(c => (
              <li key={c.id} className="px-5 py-2.5 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium">{c.requirement}</div>
                  <div className="text-xs text-muted-foreground">{c.category} · {c.owner} · due {new Date(c.dueDate).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill value={c.risk} />
                  <StatusPill value={c.status} />
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </>
  );
}

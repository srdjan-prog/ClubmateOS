import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard, Avatar, PermissionWarning } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";
import { GraduationCap, Users, Baby, ShieldCheck, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/academy")({
  head: () => ({ meta: [{ title: "Academy — FC Bayern OS" }, { name: "description", content: "Academy teams, youth players, guardians, consent, development plans, and safeguarding." }] }),
  component: AcademyPage,
});

function AcademyPage() {
  const { players, teams, guardians, developmentPlans, matches } = useStore();
  const academyTeams = teams.filter(t => t.level === "Academy" || ["U23","U19","U17","U16","U15","U14","U13","U12"].some(ag => t.ageGroup === ag));
  const academyPlayers = players.filter(p => academyTeams.some(t => t.id === p.teamId));
  const minors = academyPlayers.filter(p => p.isMinor);
  const guardianCount = guardians.length;
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  return (
    <>
      <PageHeader
        title="Akademie"
        description="Alle Academy-Teams, Jugendspieler, Sorgeberechtigte (Guardians), Entwicklungspläne und Safeguarding-Übersicht."
      />
      <PermissionWarning message="Minderjährigen- und Guardian-Informationen sind eingeschränkt zugänglich. Safeguarding-sensitive Notizen sind nur für den Akademie-Direktor und autorisiertes Personal sichtbar." />

      {/* Übersichts-Metriken */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Akademie-Teams"
          value={academyTeams.length}
          icon={<GraduationCap className="h-4 w-4" />}
          hint="FC Bayern II bis U12"
        />
        <MetricCard
          label="Junge Spieler"
          value={academyPlayers.length}
          icon={<Users className="h-4 w-4" />}
          hint="Alle Academy-Kader"
        />
        <MetricCard
          label="Minors (U18)"
          value={minors.length}
          icon={<Baby className="h-4 w-4" />}
          hint="Sorgeberechtigte erforderlich"
        />
        <MetricCard
          label="Registered Guardians"
          value={guardianCount}
          icon={<ShieldCheck className="h-4 w-4" />}
          hint="Einverständniserklärungen"
        />
      </div>

      {/* Teams Übersicht */}
      <SectionCard title="Alle Akademie-Teams" description={`${academyTeams.length} Teams mit ${academyPlayers.length} Spielern insgesamt`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {academyTeams.map(t => {
            const teamPlayers = players.filter(p => p.teamId === t.id);
            const teamMinors = teamPlayers.filter(p => p.isMinor);
            const teamMatches = matches.filter(m => m.teamId === t.id);
            const isSelected = selectedTeam === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTeam(isSelected ? null : t.id)}
                className={`text-left rounded-xl border p-4 transition-all ${
                  isSelected
                    ? "border-primary bg-accent ring-1 ring-primary/30"
                    : "border-border bg-surface hover:border-primary/40 hover:shadow-card"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-foreground">{t.name}</div>
                  <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${isSelected ? "rotate-90" : ""}`} />
                </div>
                <div className="text-xs text-muted-foreground mt-1">{t.level}</div>
                <div className="mt-3 flex items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3 text-muted-foreground" />
                    {teamPlayers.length} Spieler
                  </span>
                  {teamMinors.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <Baby className="h-3 w-3" />
                      {teamMinors.length} Minors
                    </span>
                  )}
                </div>
                {isSelected && (
                  <div className="mt-3 pt-3 border-t border-border space-y-2">
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Spiele:</span> {teamMatches.length} ({teamMatches.filter(m => m.status === "completed").length} beendet)
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Verfügbar:</span> {teamPlayers.filter(p => p.availability === "available").length} / {teamPlayers.length}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Verletzt:</span> {teamPlayers.filter(p => p.status === "injured").length}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Guardians & Sorgeberechtigte">
          <ul className="divide-y divide-border -mx-5">
            {guardians.map(g => {
              const p = players.find(x => x.id === g.playerId);
              return (
                <li key={g.id} className="px-5 py-2.5 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Avatar name={`${g.firstName} ${g.lastName}`} size={24} />
                    <div>
                      <div className="font-medium">{g.firstName} {g.lastName}</div>
                      <div className="text-xs text-muted-foreground">{g.relationship} von {p?.firstName} {p?.lastName} · {p?.teamId ? teams.find(t => t.id === p.teamId)?.name : ""}</div>
                    </div>
                  </div>
                  <StatusPill value={g.consentSigned ? "active" : "pending"} />
                </li>
              );
            })}
          </ul>
        </SectionCard>

        <SectionCard title="Entwicklungspläne">
          <ul className="divide-y divide-border -mx-5">
            {developmentPlans.map(d => {
              const p = players.find(x => x.id === d.playerId);
              const team = p?.teamId ? teams.find(t => t.id === p.teamId) : null;
              return (
                <li key={d.id} className="px-5 py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium">{p?.firstName} {p?.lastName} <span className="text-muted-foreground text-xs">· {team?.name}</span></div>
                    <div className="text-xs text-muted-foreground">Ziel: {d.goal} · Review: {new Date(d.reviewDate).toLocaleDateString()}</div>
                  </div>
                  <StatusPill value={d.status === "On track" ? "active" : "pending"} />
                </li>
              );
            })}
          </ul>
        </SectionCard>

        <SectionCard title="Promotion Pathway">
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-muted">
              <div>
                <div className="font-medium">U19 → FC Bayern II (U23)</div>
                <div className="text-xs text-muted-foreground">3 Spieler für Review markiert</div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-muted">
              <div>
                <div className="font-medium">FC Bayern II → Profis</div>
                <div className="text-xs text-muted-foreground">2 Spieler im Training-up Programm</div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-muted">
              <div>
                <div className="font-medium">Trialisten in der Akademie</div>
                <div className="text-xs text-muted-foreground">{academyPlayers.filter(p => p.status === "trialist").length} Spieler auf Probe</div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Akademie-Schnellstatistiken">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-surface-muted text-center">
              <div className="text-2xl font-semibold text-foreground">{academyPlayers.filter(p => p.nationality === "Germany").length}</div>
              <div className="text-xs text-muted-foreground mt-1">Deutsche Spieler</div>
            </div>
            <div className="p-3 rounded-lg bg-surface-muted text-center">
              <div className="text-2xl font-semibold text-foreground">{academyPlayers.filter(p => p.nationality !== "Germany").length}</div>
              <div className="text-xs text-muted-foreground mt-1">Internationale Spieler</div>
            </div>
            <div className="p-3 rounded-lg bg-surface-muted text-center">
              <div className="text-2xl font-semibold text-foreground">{academyPlayers.filter(p => p.tags?.includes("homegrown")).length}</div>
              <div className="text-xs text-muted-foreground mt-1">Eigengewächse</div>
            </div>
            <div className="p-3 rounded-lg bg-surface-muted text-center">
              <div className="text-2xl font-semibold text-foreground">{Math.round(academyPlayers.reduce((a, p) => a + (2026 - new Date(p.dob).getFullYear()), 0) / Math.max(1, academyPlayers.length))}</div>
              <div className="text-xs text-muted-foreground mt-1">Durchschnittsalter</div>
            </div>
          </div>
        </SectionCard>
      </div>
    </>
  );
}

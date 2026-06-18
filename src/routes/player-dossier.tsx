import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, PermissionWarning } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import {
  DossierHeader, TestsCompleted, ReadinessTestingPanel, IsokineticPanel,
  GPSCatapultPanel, InjuryRecord, BodyHeatmap,
} from "@/components/dashboard/PlayerDossier";
import { CKBiomarkerChart } from "@/components/dashboard/ClubOSWidgets";
import { InjuryBodyMap } from "@/components/medical/InjuryBodyMap";

export const Route = createFileRoute("/player-dossier")({
  head: () => ({ meta: [
    { title: "Player dossier — FC Bayern OS" },
    { name: "description", content: "Closing-conversation report: readiness, isokinetic, CK, GPS, injury record, and anatomical load map for a single player." },
  ]}),
  component: PlayerDossierPage,
});

function PlayerDossierPage() {
  const { players, teams } = useStore();
  const firstTeam = players.filter(p => p.teamId === "t-1");
  const [pid, setPid] = useState<string>(firstTeam[0]?.id ?? players[0]?.id ?? "");
  const player = useMemo(() => players.find(p => p.id === pid), [players, pid]);
  const teamName = useMemo(() => teams.find(t => t.id === player?.teamId)?.name, [teams, player]);

  if (!player) return null;

  return (
    <>
      <PageHeader
        title="Player dossier"
        description="Single-player closing report — readiness, isokinetic strength, CK biomarker, GPS load, injury history, and anatomical load map. Inspired by end-of-block medical reviews."
        actions={
          <select value={pid} onChange={e => setPid(e.target.value)} className="px-3 py-1.5 text-sm rounded-md border border-border bg-surface">
            {players.map(p => <option key={p.id} value={p.id}>#{p.squadNumber} {p.firstName} {p.lastName}</option>)}
          </select>
        }
      />

      <DossierHeader player={player} teamName={teamName} />
      <InjuryBodyMap player={player} />
      <PermissionWarning message="Clinical and biomarker data are restricted to Medical, Performance, and authorized Sporting roles." />


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <ReadinessTestingPanel player={player} />
          <IsokineticPanel player={player} />
          <SectionCard title="3. CK biomarker — muscle stress">
            <CKBiomarkerChart />
          </SectionCard>
          <GPSCatapultPanel player={player} />
          <InjuryRecord player={player} />
        </div>
        <div className="space-y-4">
          <TestsCompleted player={player} />
          <BodyHeatmap player={player} />
        </div>
      </div>
    </>
  );
}

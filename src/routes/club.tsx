import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { ClubStructureSection } from "@/components/shared/ClubStructure";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/club")({
  head: () => ({ meta: [{ title: "Club — FC Bayern OS" }, { name: "description", content: "Club profile, departments, teams, facilities, staff directory, and compliance overview." }] }),
  component: ClubPage,
});

function ClubPage() {
  const { club, teams, staff, seasons, facilities, compliance, documents, activity } = useStore();
  const activeSeason = seasons.find(s => s.status === "active");
  const depts = Array.from(new Set(staff.map(s => s.department)));
  return (
    <>
      <PageHeader eyebrow="Club" title={club.name} description={`${club.legalName} · Founded ${club.founded} · ${club.city}, ${club.country}`} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Teams" value={teams.length} />
        <MetricCard label="Staff" value={staff.length} />
        <MetricCard label="Facilities" value={facilities.length} />
        <MetricCard label="Active season" value={activeSeason?.name ?? "—"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Profile">
          <dl className="text-sm grid grid-cols-3 gap-y-2">
            <dt className="text-muted-foreground">Sport</dt><dd className="col-span-2">{club.sport}</dd>
            <dt className="text-muted-foreground">Address</dt><dd className="col-span-2">{club.address}</dd>
            <dt className="text-muted-foreground">Founded</dt><dd className="col-span-2">{club.founded}</dd>
            <dt className="text-muted-foreground">Country</dt><dd className="col-span-2">{club.country}</dd>
          </dl>
        </SectionCard>

        <SectionCard title="Departments">
          <ul className="space-y-2 text-sm">
            {depts.map(d => (
              <li key={d} className="flex items-center justify-between">
                <span>{d}</span>
                <span className="text-xs text-muted-foreground">{staff.filter(s => s.department === d).length} members</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Teams">
          <ul className="divide-y divide-border -mx-5">
            {teams.map(t => (
              <li key={t.id} className="px-5 py-2 flex items-center justify-between text-sm">
                <span>{t.name}</span>
                <span className="text-xs text-muted-foreground">{t.category} · {t.ageGroup} · {t.level}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Facilities">
          <ul className="divide-y divide-border -mx-5">
            {facilities.slice(0, 6).map(f => (
              <li key={f.id} className="px-5 py-2 flex items-center justify-between text-sm">
                <span>{f.name} <span className="text-muted-foreground">· {f.type}</span></span>
                <StatusPill value={f.status} />
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Compliance summary">
          <ul className="divide-y divide-border -mx-5">
            {compliance.slice(0, 5).map(c => (
              <li key={c.id} className="px-5 py-2 flex items-center justify-between text-sm">
                <span>{c.requirement} <span className="text-muted-foreground">· {c.category}</span></span>
                <StatusPill value={c.status} />
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Recent club documents">
          <ul className="divide-y divide-border -mx-5">
            {documents.filter(d => d.ownerType === "club").slice(0, 6).map(d => (
              <li key={d.id} className="px-5 py-2 flex items-center justify-between text-sm">
                <span>{d.title}</span>
                <StatusPill value={d.confidentiality} />
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Recent activity">
        <ul className="text-sm space-y-1.5">
          {activity.slice(0, 5).map(a => (
            <li key={a.id} className="flex items-center justify-between">
              <span><span className="text-muted-foreground">{a.actor}</span> — {a.summary}</span>
              <span className="text-xs text-muted-foreground">{new Date(a.timestamp).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <ClubStructureSection />
    </>
  );
}

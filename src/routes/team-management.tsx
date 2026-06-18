import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";

export const Route = createFileRoute("/team-management")({
  head: () => ({ meta: [{ title: "Team Management — FC Bayern OS" }, { name: "description", content: "Team Management" }] }),
  component: TeamManagementPage,
});

function TeamManagementPage() {
  return (
    <>
      <PageHeader title="Team Management" description="Manage team operations, travel, logistics and coordination." />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Staff" value={0} />
        <MetricCard label="Trips" value={0} />
        <MetricCard label="Tasks" value={0} />
        <MetricCard label="Alerts" value={0} />
      </div>
      <SectionCard title="Overview">
        <p className="text-sm text-muted-foreground">Team Management dashboard — content coming soon.</p>
      </SectionCard>
    </>
  );
}

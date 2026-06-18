import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";

export const Route = createFileRoute("/kit-manager")({
  head: () => ({ meta: [{ title: "Kit Manager — FC Bayern OS" }, { name: "description", content: "Kit Manager" }] }),
  component: KitManagerPage,
});

function KitManagerPage() {
  return (
    <>
      <PageHeader title="Kit Manager" description="Manage kit inventory, distribution, orders and equipment." />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Items" value={0} />
        <MetricCard label="Orders" value={0} />
        <MetricCard label="Players issued" value={0} />
        <MetricCard label="Low stock" value={0} />
      </div>
      <SectionCard title="Overview">
        <p className="text-sm text-muted-foreground">Kit Manager dashboard — content coming soon.</p>
      </SectionCard>
    </>
  );
}

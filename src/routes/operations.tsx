import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard, AlertBanner } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/operations")({
  head: () => ({ meta: [{ title: "Operations — FC Bayern OS" }, { name: "description", content: "Facilities, bookings, travel, kit & equipment inventory, vehicles, and matchday operations." }] }),
  component: OperationsPage,
});

function OperationsPage() {
  const { facilities, bookings, inventory } = useStore();
  const conflicts = bookings.filter(b => b.status === "conflict");
  return (
    <>
      <PageHeader title="Operations" description="Facilities, bookings, matchday operations, travel, accommodation, kit & equipment." />
      {conflicts.length > 0 && <AlertBanner tone="danger">{conflicts.length} facility booking conflict(s) need resolution.</AlertBanner>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Facilities" value={facilities.length} />
        <MetricCard label="Bookings" value={bookings.length} />
        <MetricCard label="Conflicts" value={conflicts.length} />
        <MetricCard label="Inventory items" value={inventory.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Facilities">
          <ul className="divide-y divide-border -mx-5">
            {facilities.map(f => (
              <li key={f.id} className="px-5 py-2 flex items-center justify-between text-sm">
                <div>
                  <div>{f.name}</div>
                  <div className="text-xs text-muted-foreground">{f.type}{f.capacity ? ` · cap. ${f.capacity}` : ""}</div>
                </div>
                <StatusPill value={f.status} />
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Bookings">
          <ul className="divide-y divide-border -mx-5">
            {bookings.map(b => (
              <li key={b.id} className="px-5 py-2 flex items-center justify-between text-sm">
                <div>
                  <div>{facilities.find(f => f.id === b.facilityId)?.name} · {b.purpose}</div>
                  <div className="text-xs text-muted-foreground">{b.teamOrDept} · {new Date(b.start).toLocaleDateString()}</div>
                </div>
                <StatusPill value={b.status} />
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="Kit & equipment inventory">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Item</th>
                <th className="text-left px-2 py-2 font-medium">Category</th>
                <th className="text-left px-2 py-2 font-medium">Location</th>
                <th className="text-right px-2 py-2 font-medium">Qty</th>
                <th className="text-right px-2 py-2 font-medium">Reorder at</th>
                <th className="text-left px-5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {inventory.map(i => (
                <tr key={i.id}>
                  <td className="px-5 py-2 font-medium">{i.name}</td>
                  <td className="px-2 py-2">{i.category}</td>
                  <td className="px-2 py-2 text-muted-foreground">{i.location}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{i.quantity}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{i.reorderAt}</td>
                  <td className="px-5 py-2"><StatusPill value={i.quantity <= i.reorderAt ? "pending" : "active"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

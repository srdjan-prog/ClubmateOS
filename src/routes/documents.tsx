import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/documents")({
  head: () => ({ meta: [{ title: "Documents — FC Bayern OS" }, { name: "description", content: "Document vault with confidentiality levels, expiry alerts, versions, and linked records." }] }),
  component: DocumentsPage,
});

function DocumentsPage() {
  const { documents } = useStore();
  const [conf, setConf] = useState("all");
  const filtered = documents.filter(d => conf === "all" || d.confidentiality === conf);
  const expiringSoon = documents.filter(d => d.expiry && (new Date(d.expiry).getTime() - Date.now()) / 864e5 < 60).length;

  return (
    <>
      <PageHeader title="Documents" description="Vault for contracts, registration, compliance evidence, consent, and policies." actions={<button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90">+ Upload document</button>} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Total" value={documents.length} />
        <MetricCard label="Active" value={documents.filter(d => d.status === "active").length} />
        <MetricCard label="Expiring ≤ 60 days" value={expiringSoon} />
        <MetricCard label="Confidential" value={documents.filter(d => d.confidentiality === "confidential").length} />
      </div>

      <SectionCard>
        <div className="flex gap-2 mb-4">
          {["all","public","internal","restricted","confidential"].map(c => (
            <button key={c} onClick={() => setConf(c)} className={`px-3 py-1.5 text-xs rounded-md border capitalize ${conf === c ? "border-primary bg-accent" : "border-border text-muted-foreground"}`}>{c}</button>
          ))}
        </div>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Title</th>
                <th className="text-left px-2 py-2 font-medium">Type</th>
                <th className="text-left px-2 py-2 font-medium">Owner</th>
                <th className="text-left px-2 py-2 font-medium">Version</th>
                <th className="text-left px-2 py-2 font-medium">Expiry</th>
                <th className="text-left px-2 py-2 font-medium">Confidentiality</th>
                <th className="text-left px-5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(d => (
                <tr key={d.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-2 font-medium">{d.title}</td>
                  <td className="px-2 py-2">{d.type}</td>
                  <td className="px-2 py-2 text-muted-foreground capitalize">{d.ownerType}</td>
                  <td className="px-2 py-2 tabular-nums">v{d.version}</td>
                  <td className="px-2 py-2 text-muted-foreground tabular-nums">{d.expiry ? new Date(d.expiry).toLocaleDateString() : "—"}</td>
                  <td className="px-2 py-2"><StatusPill value={d.confidentiality} /></td>
                  <td className="px-5 py-2"><StatusPill value={d.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </>
  );
}

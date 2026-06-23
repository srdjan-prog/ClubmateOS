import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard, Avatar } from "@/components/shared/Primitives";
import { ClubNetwork } from "@/components/shared/ClubNetwork";
import {
  useStakeholderOrganizations, useStakeholderContacts, usePartnerClubs,
} from "@/lib/club-data-db";
import { cn } from "@/lib/utils";
import { Building2, Globe, Mail, Phone, Users } from "lucide-react";

export const Route = createFileRoute("/stakeholders")({
  head: () => ({ meta: [
    { title: "Stakeholders & CRM — FC Bayern OS" },
    { name: "description", content: "Sponsors, commercial partners, agents, federations, vendors, and partner clubs — one relationship hub." },
  ]}),
  component: StakeholdersPage,
});

const statusTone: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700 ring-emerald-200",
  renewing: "bg-sky-100 text-sky-700 ring-sky-200",
  at_risk: "bg-amber-100 text-amber-700 ring-amber-200",
  prospect: "bg-slate-100 text-slate-700 ring-slate-200",
  dormant: "bg-slate-100 text-slate-500 ring-slate-200",
  ended: "bg-rose-100 text-rose-700 ring-rose-200",
};

function StakeholdersPage() {
  const stakeholderOrganizations = useStakeholderOrganizations();
  const stakeholderContacts = useStakeholderContacts();
  const partnerClubs = usePartnerClubs();
  const [filterType, setFilterType] = useState<string>("All");
  const types = ["All", ...Array.from(new Set(stakeholderOrganizations.map(o => o.type)))];
  const orgs = stakeholderOrganizations.filter(o => filterType === "All" || o.type === filterType);

  const sponsors = stakeholderOrganizations.filter(o => o.type === "Sponsor");
  const renewing = sponsors.filter(s => s.relationshipStatus === "renewing").length;
  const sponsorValue = sponsors.reduce((a, s) => a + (s.annualValue ?? 0), 0);

  return (
    <>
      <PageHeader
        eyebrow="Club Data Core"
        title="Stakeholders"
        description="Organizations, contacts, and partner clubs — the relationship layer that sits behind every deal, sponsorship, and operational dependency."
      />

      <ClubNetwork />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Organizations" value={stakeholderOrganizations.length} />
        <MetricCard label="Sponsors" value={sponsors.length} hint={`${renewing} in renewal`} />
        <MetricCard label="Annual sponsor value" value={`€${(sponsorValue/1_000_000).toFixed(1)}m`} hint="Aggregate, current contracts" />
        <MetricCard label="Partner clubs" value={partnerClubs.length} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {types.map(t => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={cn("text-xs px-2.5 py-1 rounded-full ring-1 ring-inset transition",
              filterType === t ? "bg-primary text-primary-foreground ring-primary" : "bg-surface text-muted-foreground ring-border hover:text-foreground")}
          >{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {orgs.map(o => {
          const contacts = stakeholderContacts.filter(c => c.organizationId === o.id);
          return (
            <div key={o.id} className="rounded-xl border border-border bg-surface p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-md bg-surface-muted flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-medium leading-tight">{o.name}</div>
                    <div className="text-xs text-muted-foreground">{o.type}{o.industry ? ` · ${o.industry}` : ""}</div>
                  </div>
                </div>
                <span className={cn("text-[10px] uppercase rounded-full px-1.5 py-0.5 ring-1 ring-inset capitalize", statusTone[o.relationshipStatus])}>
                  {o.relationshipStatus.replace(/_/g, " ")}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <div className="text-muted-foreground">Country</div><div>{o.country}</div>
                <div className="text-muted-foreground">Owner</div><div>{o.relationshipOwner}</div>
                {o.tier && (<><div className="text-muted-foreground">Tier</div><div>{o.tier}</div></>)}
                {o.annualValue && (<><div className="text-muted-foreground">Annual value</div><div>€{(o.annualValue/1_000_000).toFixed(2)}m</div></>)}
                {o.renewalProbability !== undefined && (<><div className="text-muted-foreground">Renewal</div><div>{o.renewalProbability}%</div></>)}
                {o.contractEnd && (<><div className="text-muted-foreground">Ends</div><div>{new Date(o.contractEnd).toLocaleDateString()}</div></>)}
              </div>
              {o.obligations && (
                <div className="mt-3">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Obligations</div>
                  <div className="flex flex-wrap gap-1">
                    {o.obligations.map((ob, i) => (
                      <span key={i} className="text-[11px] px-1.5 py-0.5 rounded bg-surface-muted ring-1 ring-inset ring-border">{ob}</span>
                    ))}
                  </div>
                </div>
              )}
              {contacts.length > 0 && (
                <div className="mt-3 border-t border-border pt-3 space-y-1.5">
                  {contacts.map(c => (
                    <div key={c.id} className="flex items-center gap-2 text-xs">
                      <Avatar name={`${c.firstName} ${c.lastName}`} size={22} />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{c.firstName} {c.lastName}</div>
                        <div className="text-muted-foreground truncate">{c.role}</div>
                      </div>
                      {c.email && <Mail className="h-3.5 w-3.5 text-muted-foreground" />}
                      {c.phone && <Phone className="h-3.5 w-3.5 text-muted-foreground" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SectionCard title="Partner clubs" description="Affiliates, loan partners, feeders, scouting partners.">
        <ul className="-mx-5 divide-y divide-border">
          {partnerClubs.map(p => (
            <li key={p.id} className="px-5 py-3 flex items-center gap-3 text-sm">
              <div className="h-8 w-8 rounded-md bg-surface-muted flex items-center justify-center">
                <Globe className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.country} · {p.level} · {p.relationshipType.replace(/_/g, " ")}</div>
              </div>
              <div className="text-xs text-muted-foreground hidden md:flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {p.primaryContact}
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </>
  );
}

import { useMemo, useState } from "react";
import { Building2, Phone, Mail, Globe, Handshake, Briefcase, Shield, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionCard } from "@/components/shared/Primitives";
import {
  type NetworkOrg, type NetworkContact,
} from "@/lib/bayern-network";
import { useNetwork } from "@/lib/bayern-network-db";

const fmtEUR = (v?: number) =>
  v === undefined ? "—" :
  v >= 1_000_000 ? `€${(v / 1_000_000).toFixed(1)}m` :
  `€${(v / 1_000).toFixed(0)}k`;

function ContactRow({ c }: { c: NetworkContact }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs py-1.5 border-t border-border/60 first:border-t-0">
      <div className="min-w-0">
        <div className="font-medium truncate">{c.name}</div>
        <div className="text-muted-foreground truncate">{c.role}</div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <a href={`tel:${c.phone.replace(/\s+/g, "")}`} className={cn(
          "flex items-center gap-1 tabular-nums",
          c.preferred === "phone" ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
        )}>
          <Phone className="h-3 w-3" /> {c.phone}
        </a>
        {c.email && (
          <a href={`mailto:${c.email}`} className={cn(
            "flex items-center gap-1",
            c.preferred === "email" ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
          )}>
            <Mail className="h-3 w-3" /> <span className="hidden lg:inline truncate max-w-[160px]">{c.email}</span>
          </a>
        )}
      </div>
    </div>
  );
}

function OrgCard({ o }: { o: NetworkOrg }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-10 w-10 rounded-md bg-surface-muted flex items-center justify-center shrink-0">
            <Building2 className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <div className="font-medium leading-tight truncate">{o.name}</div>
            <div className="text-xs text-muted-foreground truncate">
              {o.category}{o.industry ? ` · ${o.industry}` : ""} · {o.city ?? o.country}
            </div>
          </div>
        </div>
        {o.tier && (
          <span className="text-[10px] uppercase tracking-wider rounded-full px-1.5 py-0.5 ring-1 ring-inset ring-amber-300 bg-amber-50 text-amber-700">
            {o.tier}
          </span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        {o.annualValueEUR !== undefined && (<><div className="text-muted-foreground">Jahreswert</div><div className="tabular-nums">{fmtEUR(o.annualValueEUR)}</div></>)}
        {o.contractEnd && (<><div className="text-muted-foreground">Vertrag bis</div><div>{new Date(o.contractEnd).toLocaleDateString("de-DE")}</div></>)}
        {o.transfersWithClub !== undefined && (<><div className="text-muted-foreground">Transfers m. FCB</div><div className="tabular-nums">{o.transfersWithClub}</div></>)}
        {o.totalVolumeEUR !== undefined && (<><div className="text-muted-foreground">Deal-Volumen</div><div className="tabular-nums">{fmtEUR(o.totalVolumeEUR)}</div></>)}
        <div className="text-muted-foreground">Klub-Owner</div>
        <div className="font-medium">{o.clubOwner}</div>
        {o.backupOwner && (<><div className="text-muted-foreground">Backup</div><div>{o.backupOwner}</div></>)}
      </div>

      {o.notableDeals && o.notableDeals.length > 0 && (
        <div className="mt-3">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Wichtige Deals</div>
          <div className="flex flex-wrap gap-1">
            {o.notableDeals.map((d, i) => (
              <span key={i} className="text-[11px] px-1.5 py-0.5 rounded bg-surface-muted ring-1 ring-inset ring-border">{d}</span>
            ))}
          </div>
        </div>
      )}

      {o.representsPlayers && o.representsPlayers.length > 0 && (
        <div className="mt-2">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Vertretene Spieler</div>
          <div className="text-xs text-foreground/80">{o.representsPlayers.join(" · ")}</div>
        </div>
      )}

      {o.obligations && o.obligations.length > 0 && (
        <div className="mt-2">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Leistungen</div>
          <div className="flex flex-wrap gap-1">
            {o.obligations.map((ob, i) => (
              <span key={i} className="text-[11px] px-1.5 py-0.5 rounded bg-surface-muted ring-1 ring-inset ring-border">{ob}</span>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen(v => !v)}
        className="mt-3 w-full flex items-center justify-between text-xs px-2 py-1.5 rounded-md bg-surface-muted hover:bg-surface-muted/70 transition"
      >
        <span className="font-medium">Kontakte ({o.contacts.length})</span>
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
      {open && (
        <div className="mt-2 px-2">
          {o.contacts.map((c, i) => <ContactRow key={i} c={c} />)}
        </div>
      )}
    </div>
  );
}

export function ClubNetwork() {
  const bayernNetwork = useNetwork();
  const [tab, setTab] = useState<"sponsors" | "agencies" | "advisors">("sponsors");
  const [q, setQ] = useState("");

  const groups: Array<{ key: "sponsors" | "agencies" | "advisors"; label: string; icon: React.ElementType; data: NetworkOrg[]; description: string }> = [
    { key: "sponsors", label: "Sponsoren & Ausrüster", icon: Handshake, data: bayernNetwork.sponsors, description: "Kommerzielle Partner inkl. Hauptsponsoren – mit Vertragslaufzeit, Jahreswert und Schlüsselkontakten." },
    { key: "agencies", label: "Transfer-Agenturen", icon: Briefcase, data: bayernNetwork.agencies, description: "Agenturen mit den meisten abgeschlossenen Transfers mit dem Klub – sortiert nach Volumen." },
    { key: "advisors", label: "Berater & Intermediäre", icon: Shield, data: bayernNetwork.advisors, description: "Persönliche Spielerberater & Intermediäre, die regelmäßig mit dem Klub verhandeln." },
  ];

  const active = useMemo(() => {
    const g = groups.find(g => g.key === tab)!;
    const list = q.trim()
      ? g.data.filter(o =>
          (o.name + " " + (o.industry ?? "") + " " + (o.representsPlayers ?? []).join(" ") + " " + o.contacts.map(c => c.name).join(" "))
            .toLowerCase().includes(q.toLowerCase())
        )
      : g.data;
    const sorted = [...list].sort((a, b) =>
      tab === "sponsors" ? (b.annualValueEUR ?? 0) - (a.annualValueEUR ?? 0)
      : (b.transfersWithClub ?? 0) - (a.transfersWithClub ?? 0)
    );
    return { g, list: sorted };
  }, [tab, q, groups]);

  const totalSponsorValue = bayernNetwork.sponsors.reduce((a, s) => a + (s.annualValueEUR ?? 0), 0);
  const totalTransferVolume = bayernNetwork.agencies.reduce((a, s) => a + (s.totalVolumeEUR ?? 0), 0);
  const totalDeals = bayernNetwork.agencies.reduce((a, s) => a + (s.transfersWithClub ?? 0), 0);
  const totalContacts = [...bayernNetwork.sponsors, ...bayernNetwork.agencies, ...bayernNetwork.advisors].reduce((a, o) => a + o.contacts.length, 0);

  return (
    <SectionCard
      title="Klub-Netzwerk (Bayern-Realität)"
      description="Sponsoren, Agenturen und Berater werden dauerhaft beim Klub geführt – unabhängig vom jeweils handelnden Sportdirektor, Vorstand oder Mitarbeiter. Jede Beziehung hat einen Klub-Owner (Funktion), nicht eine Privatperson."
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <KPI label="Sponsoring-Wert / Jahr" value={fmtEUR(totalSponsorValue)} />
        <KPI label="Transfers mit Klub" value={String(totalDeals)} hint="Top-Agenturen kumuliert" />
        <KPI label="Transfer-Volumen" value={fmtEUR(totalTransferVolume)} />
        <KPI label="Hinterlegte Kontakte" value={String(totalContacts)} hint="Mit Telefon & E-Mail" />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        {groups.map(g => (
          <button
            key={g.key}
            onClick={() => setTab(g.key)}
            className={cn(
              "text-xs px-2.5 py-1 rounded-full ring-1 ring-inset transition flex items-center gap-1.5",
              tab === g.key ? "bg-primary text-primary-foreground ring-primary" : "bg-surface text-muted-foreground ring-border hover:text-foreground"
            )}
          >
            <g.icon className="h-3.5 w-3.5" /> {g.label}
            <span className="text-[10px] opacity-70">({g.data.length})</span>
          </button>
        ))}
        <div className="ml-auto">
          <input
            value={q}
            onChange={e => setQ(e.target.value.slice(0, 80))}
            placeholder="Suchen: Name, Spieler, Kontakt…"
            className="text-xs px-2.5 py-1.5 rounded-md ring-1 ring-inset ring-border bg-surface focus:outline-none focus:ring-primary w-56"
          />
        </div>
      </div>

      <p className="text-xs text-muted-foreground mb-3">{active.g.description}</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
        {active.list.map(o => <OrgCard key={o.id} o={o} />)}
      </div>

      <div className="mt-4 text-[11px] text-muted-foreground flex items-center gap-2">
        <Globe className="h-3 w-3" />
        Pflichteintrag: Jede neue Beziehung wird hier mit Telefonnummer, E-Mail und Klub-Owner-Funktion hinterlegt, bevor Verhandlungen freigegeben werden.
      </div>
    </SectionCard>
  );
}

function KPI({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold tabular-nums mt-0.5">{value}</div>
      {hint && <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>}
    </div>
  );
}

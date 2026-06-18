import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard, PermissionWarning, AlertBanner, Avatar } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { medical, players } from "@/lib/demo-data";
import { CKBiomarkerChart } from "@/components/dashboard/ClubOSWidgets";
import { BodyDiagram } from "@/components/medical/BodyDiagram";
import { AnatomyBody } from "@/components/medical/AnatomyBody";
import { RehabPhases } from "@/components/medical/RehabPhases";
import { DailyJob } from "@/components/medical/DailyJob";
import { DailyRoundtable } from "@/components/medical/DailyRoundtable";
import { AMPEL_META, type AmpelStatus } from "@/components/medical/AnatomyBody";
import { useAmpelByPlayer, setTodayStatus } from "@/lib/medical-status";
import { cn } from "@/lib/utils";
import { Activity, Calendar, ChevronRight, FileText, Folder } from "lucide-react";

export const Route = createFileRoute("/medical")({
  head: () => ({ meta: [{ title: "Medical — FC Bayern OS" }, { name: "description", content: "Restricted medical module: injuries, availability board, anthropometry, biomarkers, screenings and return-to-play tracking." }] }),
  component: MedicalPage,
});

const tabs = [
  { key: "overview", label: "Overview" },
  { key: "daily", label: "Daily Job" },
  { key: "injuries", label: "Injuries" },
  { key: "anthropometry", label: "Anthropometry" },
  { key: "biomarkers", label: "Biomarkers" },
  { key: "screenings", label: "Screenings" },
  { key: "documents", label: "Documents" },
  { key: "materials", label: "Materials" },
] as const;
type Tab = typeof tabs[number]["key"];

function MedicalPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [openInjury, setOpenInjury] = useState<string | null>(null);
  const ampelByPlayer = useAmpelByPlayer();
  const setAmpel = (playerId: string, s: AmpelStatus) => setTodayStatus(playerId, s);

  const ampelCount = (k: AmpelStatus) => Object.values(ampelByPlayer).filter(v => v === k).length;
  const kpis: Array<{ key: AmpelStatus; label: string }> = [
    { key: "red", label: "Out / Verletzt" },
    { key: "orange", label: "Kraft / Rehab" },
    { key: "yellow", label: "Teil-Training" },
    { key: "green", label: "Voll-Training" },
  ];

  return (
    <>
      <PageHeader title="Medical center" description="Permission-restricted module. Medical data is restricted to authorised users." />
      <AlertBanner tone="info">Viewing as authorised medical role. Coaches and non-medical roles see only the availability label.</AlertBanner>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {kpis.map(k => {
          const meta = AMPEL_META[k.key];
          const n = ampelCount(k.key);
          return (
            <div key={k.key} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between mb-1">
                <div className="text-xs text-muted-foreground uppercase tracking-wide">{k.label}</div>
                <span className={cn("h-2.5 w-2.5 rounded-full", meta.bg)} style={{ boxShadow: meta.glow }} />
              </div>
              <div className={cn("text-2xl font-semibold tabular-nums", meta.text)} style={n > 0 ? { textShadow: meta.glow } : undefined}>{n}</div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-1 border-b border-border overflow-x-auto">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn("px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap",
              tab === t.key ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && <DailyRoundtable ampelByPlayer={ampelByPlayer} onAmpelChange={setAmpel} />}

      {tab === "daily" && <DailyJob />}

      {tab === "injuries" && (
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6">
          <SectionCard title="Injury list" className="self-start">
            <ul className="-mx-5 divide-y divide-border">
              {medical.map(m => {
                const p = players.find(x => x.id === m.playerId);
                const isOpen = openInjury === m.id || (!openInjury && m === medical[0]);
                return (
                  <li key={m.id}>
                    <button
                      onClick={() => setOpenInjury(m.id)}
                      className={cn("w-full text-left px-5 py-3 hover:bg-accent transition flex items-center gap-3", isOpen && "bg-accent")}
                    >
                      <Avatar name={`${p?.firstName} ${p?.lastName}`} size={28} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{p?.firstName} {p?.lastName}</div>
                        <div className="text-xs text-muted-foreground truncate">{m.condition} · {m.bodyArea}</div>
                      </div>
                      <StatusPill value={m.status} />
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </SectionCard>
          <InjuryDetail id={openInjury ?? medical[0]?.id} />
        </div>
      )}

      {tab === "anthropometry" && <AnthropometryPanel />}

      {tab === "biomarkers" && (
        <>
          <CKBiomarkerChart />
          <SectionCard title="Biomarker registry" description="CK, cortisol, vitamin D and iron panels. Trends with seasonal benchmark bands.">
            <div className="overflow-x-auto -mx-5">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
                  <tr>
                    <th className="text-left px-5 py-2 font-medium">Player</th>
                    <th className="text-right px-2 py-2 font-medium">CK (U/L)</th>
                    <th className="text-right px-2 py-2 font-medium">Cortisol</th>
                    <th className="text-right px-2 py-2 font-medium">Vit D</th>
                    <th className="text-right px-5 py-2 font-medium">Ferritin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {players.slice(0, 8).map((p, i) => (
                    <tr key={p.id}>
                      <td className="px-5 py-2"><div className="flex items-center gap-2"><Avatar name={`${p.firstName} ${p.lastName}`} size={22}/>{p.firstName} {p.lastName}</div></td>
                      <td className="px-2 py-2 text-right tabular-nums">{200 + (i * 47) % 400}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{12 + (i * 3) % 9}</td>
                      <td className="px-2 py-2 text-right tabular-nums">{28 + (i * 5) % 30}</td>
                      <td className="px-5 py-2 text-right tabular-nums">{60 + (i * 11) % 80}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}

      {tab === "anthropometry" && null}

      {tab === "screenings" && <ScreeningsPanel />}

      {tab === "documents" && (
        <SectionCard title="Medical documents" description="Imaging, lab reports, specialist notes. Confidentiality enforced per record.">
          <ul className="-mx-5 divide-y divide-border">
            {[
              ["MRI right knee — post-op", "Dr. A. Silva", "2026-03-12", "imaging"],
              ["Blood panel — squad-wide", "Lab Helix", "2026-03-08", "lab"],
              ["Cardiac screening — U19 cohort", "Cardio Center", "2026-02-22", "screening"],
              ["Concussion baseline — 28 players", "Dr. P. Almeida", "2026-01-30", "baseline"],
            ].map(([title, src, date, kind]) => (
              <li key={title} className="px-5 py-3 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-accent flex items-center justify-center"><FileText className="h-4 w-4 text-primary" /></div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{title}</div>
                  <div className="text-xs text-muted-foreground">{src} · {date} · {kind}</div>
                </div>
                <PermissionWarning message="Medical only" />
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {tab === "materials" && (
        <SectionCard title="Medical materials" description="Inventory of supplies, devices and pharmacy items.">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { name: "Strapping & taping", stock: "12 kits", status: "healthy" },
              { name: "Ice packs", stock: "48 units", status: "healthy" },
              { name: "Recovery boots", stock: "4 / 6 working", status: "watch" },
              { name: "Defibrillators", stock: "3 / 3 checked", status: "healthy" },
              { name: "Pharmacy — analgesics", stock: "Restock in 2 wks", status: "watch" },
              { name: "Massage tables", stock: "6 / 6", status: "healthy" },
            ].map(it => (
              <div key={it.name} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-medium">{it.name}</div>
                  <span className={cn("h-2 w-2 rounded-full", it.status === "healthy" ? "bg-emerald-400" : "bg-amber-400")} />
                </div>
                <div className="text-xs text-muted-foreground">{it.stock}</div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === "overview" && <KrankgeschriebenSection />}
    </>
  );
}

function KrankgeschriebenSection() {
  const [state, setState] = useState<{ sick: boolean; since: string | null }>(() => {
    if (typeof window === "undefined") return { sick: false, since: null };
    try {
      const raw = localStorage.getItem("krankgeschrieben-v1");
      if (raw) return JSON.parse(raw);
    } catch {}
    return { sick: false, since: null };
  });

  const persist = (next: { sick: boolean; since: string | null }) => {
    setState(next);
    try {
      localStorage.setItem("krankgeschrieben-v1", JSON.stringify(next));
      window.dispatchEvent(new StorageEvent("storage", { key: "krankgeschrieben-v1" }));
    } catch {}
  };

  const toggle = (sick: boolean) => {
    if (sick === state.sick) return;
    if (sick) {
      persist({ sick: true, since: state.since ?? new Date().toISOString() });
    } else {
      persist({ sick: false, since: null });
    }
  };


  const days = state.sick && state.since
    ? Math.max(1, Math.floor((Date.now() - new Date(state.since).getTime()) / 86400000) + 1)
    : 0;

  return (
    <SectionCard
      title="Krankgeschrieben"
      description="Informiert die Lohnfortzahlung im Vertrag."
    >
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Krankgeschrieben heute</div>
          <div className="inline-flex rounded-lg border border-border overflow-hidden">
            <button
              onClick={() => toggle(true)}
              className={cn("px-4 py-2 text-sm font-medium transition", state.sick ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-accent")}
            >
              Ja
            </button>
            <button
              onClick={() => toggle(false)}
              className={cn("px-4 py-2 text-sm font-medium transition border-l border-border", !state.sick ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-accent")}
            >
              Nein
            </button>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Aufeinanderfolgende Tage</div>
          <div className="text-3xl font-semibold tabular-nums">{days}<span className="text-sm text-muted-foreground font-normal ml-2">Tag{days === 1 ? "" : "e"}</span></div>
          {state.since && (
            <div className="text-xs text-muted-foreground mt-1">seit {new Date(state.since).toLocaleDateString()}</div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}

function InjuryDetail({ id }: { id?: string }) {
  if (!id) return <SectionCard title="No selection"><div className="text-sm text-muted-foreground">Pick an injury on the left to see the full case.</div></SectionCard>;
  const m = medical.find(x => x.id === id);
  if (!m) return null;
  const p = players.find(x => x.id === m.playerId);

  // Map injury body area to anatomical marker (front view x<1, back view x>=1)
  const markerMap: Record<string, { x: number; y: number; severity: "low" | "medium" | "high" }> = {
    "knee": { x: 0.40, y: 0.68, severity: "high" },
    "ankle": { x: 0.42, y: 0.93, severity: "medium" },
    "hamstring": { x: 1.42, y: 0.66, severity: "high" },
    "calf": { x: 1.40, y: 0.85, severity: "medium" },
    "shoulder": { x: 0.28, y: 0.22, severity: "low" },
    "groin": { x: 0.46, y: 0.55, severity: "medium" },
    "head": { x: 0.50, y: 0.08, severity: "high" },
  };
  const key = Object.keys(markerMap).find(k => m.bodyArea.toLowerCase().includes(k));
  const marker = key ? [markerMap[key]] : [];

  return (
    <div className="space-y-4">
      <SectionCard
        title={`${p?.firstName} ${p?.lastName} — ${m.condition}`}
        description={`${m.bodyArea} · Clinician ${m.clinician}`}
        actions={<StatusPill value={m.status} />}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6">
          <dl className="text-sm space-y-1.5">
            <Row label="Category" value="Trauma" />
            <Row label="Diagnoses" value="Complete ACL rupture, partial meniscal tear" />
            <Row label="Localisation" value={`${m.bodyArea} (right)`} />
            <Row label="Mechanism" value="Non-contact pivot, deceleration phase" />
            <Row label="Onset" value="2026-02-24" />
            <Row label="Expected return" value={m.expectedReturn ? new Date(m.expectedReturn).toLocaleDateString() : "—"} />
            <Row label="Days out" value="269 (projected)" />
            <Row label="Physio sessions" value="18 of ~110" />
          </dl>
          <AnatomyBody markers={marker.map(mk => ({ ...mk, label: m.condition }))} />
        </div>

        <RehabPhases caseId={m.id} />

        <MedicalStatusTimeline />
      </SectionCard>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-1 border-b border-border/50 last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="col-span-2">{value}</dd>
    </div>
  );
}

function MedicalStatusTimeline() {
  const phases = [
    { name: "Acute", weeks: 2, color: "bg-rose-500" },
    { name: "Sub-acute", weeks: 4, color: "bg-orange-400" },
    { name: "Rehab strength", weeks: 8, color: "bg-amber-400" },
    { name: "Running", weeks: 10, color: "bg-yellow-400" },
    { name: "Sport-specific", weeks: 8, color: "bg-lime-400" },
    { name: "RTP", weeks: 6, color: "bg-emerald-400" },
  ];
  const total = phases.reduce((a, p) => a + p.weeks, 0);
  return (
    <div className="mt-6">
      <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-2">Medical status timeline</div>
      <div className="flex h-3 rounded-full overflow-hidden ring-1 ring-border">
        {phases.map(p => (
          <div key={p.name} className={cn(p.color)} style={{ width: `${(p.weeks / total) * 100}%` }} title={`${p.name} · ${p.weeks} wks`} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        {phases.map(p => (
          <div key={p.name} className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", p.color)} />{p.name} · {p.weeks}w
          </div>
        ))}
      </div>
    </div>
  );
}

function AnthropometryPanel() {
  return (
    <div className="space-y-4">
      <SectionCard title="Anthropometry — development" description="Height, weight, body composition tracked over time per player.">
        <DevelopmentChart />
      </SectionCard>
      <SectionCard title="Latest measurements">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Player</th>
                <th className="text-right px-2 py-2 font-medium">Height (cm)</th>
                <th className="text-right px-2 py-2 font-medium">Weight (kg)</th>
                <th className="text-right px-2 py-2 font-medium">Body fat %</th>
                <th className="text-right px-2 py-2 font-medium">Lean mass (kg)</th>
                <th className="text-right px-5 py-2 font-medium">Δ vs. last</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {players.slice(0, 10).map((p, i) => {
                const fat = (8 + (i * 1.3) % 6).toFixed(1);
                const delta = (-1 + (i % 3)).toFixed(1);
                return (
                  <tr key={p.id}>
                    <td className="px-5 py-2"><div className="flex items-center gap-2"><Avatar name={`${p.firstName} ${p.lastName}`} size={22} />{p.firstName} {p.lastName}</div></td>
                    <td className="px-2 py-2 text-right tabular-nums">{p.height}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{p.weight}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{fat}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{(p.weight * (1 - parseFloat(fat) / 100)).toFixed(1)}</td>
                    <td className={cn("px-5 py-2 text-right tabular-nums", parseFloat(delta) < 0 ? "text-emerald-400" : parseFloat(delta) > 0 ? "text-amber-400" : "text-muted-foreground")}>{delta} kg</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}

function DevelopmentChart() {
  // Tiny SVG sparkline grid of three series (height, weight, body fat) over 12 months
  const months = ["J","A","S","O","N","D","J","F","M","A","M","J"];
  const series = [
    { label: "Weight (kg)", color: "var(--neon-yellow)", values: [78,78.5,79,79.2,79.5,79.8,80,80.3,80.1,80,79.8,79.5] },
    { label: "Lean mass (kg)", color: "var(--neon-green)", values: [69,69.3,69.7,70.2,70.5,70.6,70.8,71,71.2,71.4,71.6,71.8] },
    { label: "Body fat (%)", color: "var(--neon-coral)", values: [11.5,11.4,11.2,11,10.8,10.6,10.5,10.4,10.4,10.3,10.2,10] },
  ];
  const w = 720, h = 220, pad = 28;
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56">
        {/* grid */}
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={i} x1={pad} x2={w - pad} y1={pad + (i * (h - pad * 2)) / 4} y2={pad + (i * (h - pad * 2)) / 4} stroke="currentColor" strokeOpacity="0.08" />
        ))}
        {series.map(s => {
          const min = Math.min(...s.values), max = Math.max(...s.values), range = max - min || 1;
          const pts = s.values.map((v, i) => {
            const x = pad + (i * (w - pad * 2)) / (s.values.length - 1);
            const y = pad + (1 - (v - min) / range) * (h - pad * 2);
            return `${x},${y}`;
          }).join(" ");
          return <polyline key={s.label} points={pts} fill="none" stroke={s.color} strokeWidth="2" />;
        })}
        {months.map((m, i) => (
          <text key={i} x={pad + (i * (w - pad * 2)) / (months.length - 1)} y={h - 6} textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.5">{m}</text>
        ))}
      </svg>
      <div className="flex gap-4 text-[11px] text-muted-foreground mt-1 px-1">
        {series.map(s => (
          <div key={s.label} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</div>
        ))}
      </div>
    </div>
  );
}

function ScreeningsPanel() {
  const screenings = [
    { name: "Readiness — daily wellness", cadence: "Daily", compliance: 96, alerts: 2 },
    { name: "Functional Movement Screen", cadence: "Quarterly", compliance: 92, alerts: 1 },
    { name: "Cardiac screening", cadence: "Annual", compliance: 100, alerts: 0 },
    { name: "Concussion baseline (ImPACT)", cadence: "Annual", compliance: 88, alerts: 0 },
    { name: "Isokinetic strength (Biodex)", cadence: "Quarterly", compliance: 78, alerts: 3 },
    { name: "Endurance (YoYo IR1)", cadence: "Pre-season + mid", compliance: 100, alerts: 0 },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {screenings.map(s => (
          <div key={s.name} className="rounded-xl border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium text-sm">{s.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5"><Calendar className="h-3 w-3" />{s.cadence}</div>
              </div>
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                <span>Compliance</span><span className="tabular-nums">{s.compliance}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${s.compliance}%` }} />
              </div>
            </div>
            <div className="mt-3 text-xs">
              {s.alerts > 0 ? <span className="text-amber-400">{s.alerts} flag{s.alerts > 1 ? "s" : ""}</span> : <span className="text-muted-foreground">No flags</span>}
            </div>
          </div>
        ))}
      </div>
      <SectionCard title="Recent screening sessions">
        <ul className="-mx-5 divide-y divide-border">
          {[
            ["FMS — U19 cohort", "2026-03-22", "16 of 18 cleared"],
            ["YoYo IR1 — First team", "2026-03-18", "Avg 1840 m, +6% vs. pre-season"],
            ["Isokinetic — returning RTP players", "2026-03-14", "2 players below 90% LSI"],
            ["Daily wellness — squad", "Today", "96% submitted"],
          ].map(([t, d, n]) => (
            <li key={t} className="px-5 py-3 flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-accent flex items-center justify-center"><Folder className="h-4 w-4 text-primary" /></div>
              <div className="flex-1">
                <div className="text-sm font-medium">{t}</div>
                <div className="text-xs text-muted-foreground">{d} · {n}</div>
              </div>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}

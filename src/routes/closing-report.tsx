import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, AlertBanner, Avatar } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Printer, FileText } from "lucide-react";

export const Route = createFileRoute("/closing-report")({
  head: () => ({ meta: [
    { title: "Closing meeting report — FC Bayern OS" },
    { name: "description", content: "Post-injury closing meeting report (Abschlussgespräch): diagnosis, timeline, GPS data, tests and summary." },
  ]}),
  component: ClosingReportPage,
});

function h(s: string) { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = (n * 16777619) >>> 0; } return n; }
function rand(seed: string) { return (h(seed) % 1000) / 1000; }

function ClosingReportPage() {
  const { players, medical } = useStore();
  const injuredFirst = useMemo(() => {
    const ids = new Set(medical.map(m => m.playerId));
    return [...players.filter(p => ids.has(p.id)), ...players.filter(p => !ids.has(p.id))];
  }, [players, medical]);
  const [playerId, setPlayerId] = useState(injuredFirst[0]?.id);

  return (
    <>
      <PageHeader
        title="Closing meeting report"
        description="Printable post-injury debrief compiled from medical, performance and GPS data."
        actions={
          <div className="flex items-center gap-2">
            <select value={playerId} onChange={e => setPlayerId(e.target.value)} className="text-sm rounded-md border border-border bg-background px-2 py-1.5">
              {injuredFirst.map(p => <option key={p.id} value={p.id}>#{p.squadNumber} {p.firstName} {p.lastName}</option>)}
            </select>
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium border border-border hover:bg-accent">
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
          </div>
        }
      />
      <AlertBanner tone="info">Restricted document. Generated for the closing meeting with the player, staff and head coach.</AlertBanner>

      <Report playerId={playerId} />
    </>
  );
}

function Report({ playerId }: { playerId: string }) {
  const { players, medical } = useStore();
  const player = players.find(p => p.id === playerId)!;
  const med = medical.find(m => m.playerId === playerId);

  // Cover slide
  return (
    <div className="space-y-4 print:space-y-0">
      {/* Cover */}
      <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary to-primary/60 text-primary-foreground p-8 print:rounded-none">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0,0 L150,0 L120,200 L0,200 Z" fill="#fff" />
            <path d="M250,0 L400,0 L400,200 L220,200 Z" fill="#fff" />
          </svg>
        </div>
        <div className="relative">
          <div className="text-xs uppercase tracking-[0.2em] opacity-80">Closing meeting · Season 2025/26</div>
          <h1 className="text-4xl font-semibold mt-2">{player.lastName}, {player.firstName}</h1>
          <div className="mt-1 text-sm opacity-90">#{player.squadNumber} · {player.position} · {player.nationality}</div>
          {med ? (
            <div className="mt-6 max-w-xl text-sm opacity-95">
              <div className="font-medium">Dr. DIAGNOSIS</div>
              <div className="mt-1">{med.condition} — {med.bodyArea}. {med.notes}</div>
              <div className="mt-3 text-xs">Date: {med.startDate} · {med.expectedReturn ? `Expected return: ${med.expectedReturn}` : "Return confirmed"}</div>
            </div>
          ) : (
            <div className="mt-6 text-sm opacity-90">Season review — no active medical case on file.</div>
          )}
        </div>
      </div>

      {/* Agenda */}
      <SectionCard title="Agenda">
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
          {[
            "01  Injury file",
            "02  Timeline",
            "03  GPS data (Catapult)",
            "04  Performed tests",
            "05  Body diagnosis",
            "06  Summary & next steps",
          ].map(a => <div key={a} className="border-l-2 border-primary pl-2">{a}</div>)}
        </div>
      </SectionCard>

      {/* Injury file + biomarker bars */}
      <SectionCard title="Injury file" description="Medical status history per month">
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6">
          <div className="space-y-2 text-sm">
            <Row k="Category" v={med?.condition.includes("strain") ? "Injury" : (med ? "Injury" : "Wellness")} />
            <Row k="Type" v={med?.condition ?? "—"} />
            <Row k="Body region" v={med?.bodyArea ?? "—"} />
            <Row k="Side" v={med?.bodyArea.toLowerCase().includes("left") ? "Left" : med?.bodyArea.toLowerCase().includes("right") ? "Right" : "—"} />
            <Row k="Onset" v={med?.startDate ?? "—"} />
            <Row k="Context" v="Match — international duty" />
            <Row k="Mechanism" v="Non-contact" />
            <Row k="Prognosis" v={med?.expectedReturn ? "8–9 weeks" : "—"} />
          </div>
          <MonthlyStatusChart seed={playerId} />
        </div>
      </SectionCard>

      {/* Timeline */}
      <SectionCard title="Timeline" description="Phased recovery and key milestones">
        <RecoveryTimeline seed={playerId} hasInjury={!!med} />
      </SectionCard>

      {/* GPS */}
      <SectionCard title="GPS data — Catapult" description="Daily load through the recovery and reintegration block">
        <GPSGrid seed={playerId} />
      </SectionCard>

      {/* Tests */}
      <SectionCard title="Performed tests" description="Strength, isokinetic, jump and conditioning">
        <TestsGrid seed={playerId} />
      </SectionCard>

      {/* Body diagnosis */}
      <SectionCard title="Body diagnosis" description="Anatomical region focus and surrounding chain">
        <div className="grid sm:grid-cols-[1fr_1.4fr] gap-6">
          <KneeDiagram />
          <div className="text-sm space-y-2 leading-relaxed">
            <p>Primary focus: {med?.bodyArea ?? "general conditioning"}. Surrounding chain (hip, ankle, contralateral side) screened weekly.</p>
            <p className="text-muted-foreground">Imaging follow-up at week 4 confirmed structural healing. Functional progression met all return-to-play criteria before reintegration.</p>
            <ul className="list-disc list-inside text-muted-foreground">
              <li>Isokinetic asymmetry &lt; 10% at 60°/s</li>
              <li>Hop test symmetry &gt; 95%</li>
              <li>Sport-specific reintegration completed without setback</li>
            </ul>
          </div>
        </div>
      </SectionCard>

      {/* Summary */}
      <SectionCard title="Summary & next steps">
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">What worked</div>
            <ul className="list-disc list-inside space-y-1">
              <li>Early load management and individualised conditioning</li>
              <li>Cross-departmental communication with the coaching staff</li>
              <li>Player adherence to the rehab plan</li>
            </ul>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Next steps</div>
            <ul className="list-disc list-inside space-y-1">
              <li>Maintain weekly monitoring screen for 6 weeks</li>
              <li>Eccentric hamstring block twice per week</li>
              <li>Re-assessment before next international window</li>
            </ul>
          </div>
        </div>
        <div className="mt-4 text-[11px] text-muted-foreground flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" /> Document signed by the medical lead and the player before distribution.
        </div>
      </SectionCard>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-2">
      <div className="text-muted-foreground text-xs uppercase tracking-wider">{k}</div>
      <div className="text-foreground">{v}</div>
    </div>
  );
}

function MonthlyStatusChart({ seed }: { seed: string }) {
  const months = ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"];
  const data = months.map((m, i) => {
    const out = Math.round(rand(`${seed}-out-${i}`) * 20);
    const limited = Math.round(rand(`${seed}-lim-${i}`) * 10);
    const fit = 30 - out - limited;
    return { m, out, limited, fit };
  });
  const max = 30;
  return (
    <div>
      <div className="flex items-end gap-2 h-44">
        {data.map(d => (
          <div key={d.m} className="flex-1 flex flex-col items-center gap-1">
            <div className="w-full flex flex-col-reverse h-40 rounded overflow-hidden bg-muted/30">
              <div style={{ height: `${(d.fit / max) * 100}%` }} className="bg-emerald-500/70" title={`Fit ${d.fit}`} />
              <div style={{ height: `${(d.limited / max) * 100}%` }} className="bg-amber-500/80" title={`Limited ${d.limited}`} />
              <div style={{ height: `${(d.out / max) * 100}%` }} className="bg-rose-500/80" title={`Out ${d.out}`} />
            </div>
            <div className="text-[10px] text-muted-foreground">{d.m}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 text-[11px]">
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-emerald-500/70" /> Fit</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-amber-500/80" /> Limited</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-rose-500/80" /> Out</span>
      </div>
    </div>
  );
}

function RecoveryTimeline({ seed, hasInjury }: { seed: string; hasInjury: boolean }) {
  const phases = hasInjury
    ? [
        { w: "W0–1", label: "Acute", color: "bg-rose-500" },
        { w: "W2–3", label: "Subacute", color: "bg-orange-500" },
        { w: "W4–5", label: "Strength & control", color: "bg-amber-500" },
        { w: "W6", label: "On-field reintegration", color: "bg-sky-500" },
        { w: "W7", label: "Team training", color: "bg-emerald-500" },
        { w: "W8", label: "Cleared", color: "bg-emerald-600" },
      ]
    : [
        { w: "Pre", label: "Pre-season screening", color: "bg-sky-500" },
        { w: "Q1",  label: "Block 1 monitoring", color: "bg-emerald-500" },
        { w: "Q2",  label: "Block 2 monitoring", color: "bg-emerald-500" },
        { w: "Now", label: "Currently available", color: "bg-emerald-600" },
      ];
  void seed;
  return (
    <div className="relative pl-2">
      <div className="absolute left-3 top-2 bottom-2 w-px bg-border" />
      <ol className="space-y-3">
        {phases.map((p, i) => (
          <li key={i} className="relative pl-6">
            <span className={cn("absolute left-1.5 top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-surface", p.color)} />
            <div className="flex items-baseline gap-2">
              <div className="text-xs text-muted-foreground w-12">{p.w}</div>
              <div className="text-sm font-medium">{p.label}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function GPSGrid({ seed }: { seed: string }) {
  const metrics = [
    { k: "Distance",       unit: "km",  max: 12 },
    { k: "HSR (>19.8)",    unit: "m",   max: 800 },
    { k: "Sprint dist.",   unit: "m",   max: 350 },
    { k: "Accels >3 m/s²", unit: "n",   max: 50 },
    { k: "Decels >3 m/s²", unit: "n",   max: 45 },
    { k: "Peak speed",     unit: "km/h",max: 34 },
  ];
  const days = ["MD-7","MD-6","MD-5","MD-4","MD-3","MD-2","MD-1","MD"];
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {metrics.map(m => (
        <div key={m.k} className="rounded-lg border border-border p-3 bg-surface-muted/30">
          <div className="flex items-baseline justify-between mb-2">
            <div className="text-sm font-medium">{m.k}</div>
            <div className="text-[11px] text-muted-foreground">{m.unit}</div>
          </div>
          <div className="flex items-end gap-1 h-20">
            {days.map((d, i) => {
              const v = rand(`${seed}-${m.k}-${i}`) * m.max;
              return (
                <div key={d} className="flex-1 flex flex-col items-center gap-1">
                  <div style={{ height: `${(v / m.max) * 100}%` }} className="w-full bg-primary/70 rounded-sm" title={`${d}: ${v.toFixed(0)} ${m.unit}`} />
                  <div className="text-[9px] text-muted-foreground">{d}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function TestsGrid({ seed }: { seed: string }) {
  const tests = [
    { k: "Iso hamstring conc. 60°/s", left: rand(`${seed}-h1L`), right: rand(`${seed}-h1R`) },
    { k: "Iso quad conc. 60°/s",      left: rand(`${seed}-q1L`), right: rand(`${seed}-q1R`) },
    { k: "Iso hamstring ecc. 30°/s",  left: rand(`${seed}-h2L`), right: rand(`${seed}-h2R`) },
    { k: "Adductor squeeze 60°",      left: rand(`${seed}-aL`),  right: rand(`${seed}-aR`)  },
    { k: "CMJ jump height",           left: rand(`${seed}-cmjL`),right: rand(`${seed}-cmjR`)},
    { k: "Single-leg hop",            left: rand(`${seed}-hopL`),right: rand(`${seed}-hopR`)},
  ];
  return (
    <table className="w-full text-sm">
      <thead className="text-muted-foreground text-xs uppercase">
        <tr><th className="text-left font-medium py-1">Test</th><th className="text-right font-medium">Left</th><th className="text-right font-medium">Right</th><th className="text-right font-medium">Δ %</th><th className="text-right font-medium">Status</th></tr>
      </thead>
      <tbody className="divide-y divide-border">
        {tests.map(t => {
          const l = 80 + t.left * 30;
          const r = 80 + t.right * 30;
          const delta = ((Math.abs(l - r) / Math.max(l, r)) * 100);
          const ok = delta < 10;
          return (
            <tr key={t.k}>
              <td className="py-1.5">{t.k}</td>
              <td className="text-right tabular-nums">{l.toFixed(0)}</td>
              <td className="text-right tabular-nums">{r.toFixed(0)}</td>
              <td className="text-right tabular-nums">{delta.toFixed(1)}%</td>
              <td className="text-right">
                <span className={cn("inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded",
                  ok ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600")}>
                  {ok ? "Within range" : "Monitor"}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function KneeDiagram() {
  return (
    <div className="rounded-lg border border-border p-3 bg-surface-muted/30 flex items-center justify-center">
      <svg viewBox="0 0 200 200" className="w-full max-w-[260px] h-auto">
        {/* simplified knee */}
        <g fill="none" stroke="hsl(var(--foreground) / 0.7)" strokeWidth={1.2}>
          <path d="M70 20 Q90 60 80 90 Q70 120 80 180" />
          <path d="M130 20 Q110 60 120 90 Q130 120 120 180" />
          <ellipse cx="100" cy="100" rx="34" ry="22" fill="hsl(140 50% 60% / 0.35)" />
          <ellipse cx="100" cy="100" rx="20" ry="11" fill="hsl(140 60% 50% / 0.55)" />
          <line x1="60" y1="100" x2="40" y2="100" />
          <line x1="140" y1="100" x2="160" y2="100" />
        </g>
        <g fontSize="9" fill="hsl(var(--muted-foreground))">
          <text x="6" y="103">Medial</text>
          <text x="162" y="103">Lateral</text>
          <text x="80" y="20">Quadriceps</text>
          <text x="80" y="195">Tibia</text>
        </g>
      </svg>
    </div>
  );
}

void Avatar;

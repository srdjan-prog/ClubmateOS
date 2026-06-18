// Player dossier widgets — single-player medical & performance report,
// inspired by the closing-conversation / Abschlussgespräch deck.
//
// All charts are inline SVG so no extra chart lib is needed. Values are
// deterministic per player id so the demo stays stable.

import { useMemo } from "react";
import type { Player } from "@/lib/types";
import { cn } from "@/lib/utils";

// ---------- deterministic noise helpers ----------
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
function rng(seed: number) {
  let x = seed || 1;
  return () => {
    x = (x * 1664525 + 1013904223) | 0;
    return ((x >>> 0) % 10000) / 10000;
  };
}

// ============================================================================
//  1. Tests completed (Durchgeführte Tests)
// ============================================================================
const TESTS = [
  { id: "readiness", label: "Readiness testing", sub: "Hamstrings + Adductors strength index" },
  { id: "iso", label: "Isokinetic + circumference", sub: "Bilateral strength symmetry + thigh/calf size" },
  { id: "endurance", label: "Endurance test", sub: "YoYo Intermittent Recovery L1" },
  { id: "sprint", label: "1080 Sprint test", sub: "F-v profile, peak power, RFD" },
  { id: "rta", label: "RTA in-season testing", sub: "Return-to-activity load progression" },
  { id: "closing", label: "Closing test — pitch", sub: "Functional benchmark on grass" },
];

export function TestsCompleted({ player }: { player: Player }) {
  const seed = hash(player.id);
  const r = rng(seed);
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="text-base font-semibold tracking-tight">Tests completed</h3>
        <span className="text-xs text-muted-foreground">Block: pre-season → mid-season</span>
      </div>
      <ol className="space-y-2">
        {TESTS.map((t, i) => {
          const done = r() > 0.15;
          return (
            <li key={t.id} className="flex items-start gap-3 text-sm">
              <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--neon-coral)]/15 text-[var(--neon-coral)] text-xs font-semibold tabular-nums">{i + 1}</span>
              <div className="flex-1 flex items-baseline justify-between gap-3">
                <div>
                  <div className="font-medium">{t.label}</div>
                  <div className="text-xs text-muted-foreground">{t.sub}</div>
                </div>
                <span className={cn("text-[10px] uppercase tracking-wider font-medium px-2 py-0.5 rounded ring-1",
                  done ? "text-emerald-500 ring-emerald-500/40 bg-emerald-500/10" : "text-amber-500 ring-amber-500/40 bg-amber-500/10")}>{done ? "Completed" : "Scheduled"}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// ============================================================================
//  2. Readiness testing (hamstrings + adductors)
// ============================================================================
function ReadinessChart({ title, seed, color }: { title: string; seed: number; color: string }) {
  const r = rng(seed);
  const labels = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const left = labels.map(() => 60 + r() * 40);
  const right = labels.map((_, i) => left[i] * (0.85 + r() * 0.25));
  const ratio = labels.map((_, i) => Math.min(left[i], right[i]) / Math.max(left[i], right[i]));

  const W = 560, H = 180, P = 28;
  const maxY = 120;
  const x = (i: number) => P + (i * (W - P * 2)) / (labels.length - 1);
  const y = (v: number) => H - P - (v / maxY) * (H - P * 2);
  const barW = ((W - P * 2) / labels.length) * 0.35;

  const linePath = ratio
    .map((v, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${H - P - v * (H - P * 2)}`)
    .join(" ");

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-baseline justify-between mb-2">
        <h4 className="text-sm font-semibold">{title}</h4>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: color }} />Left</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-foreground/30" />Right</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-[var(--neon-coral)]" />Symmetry</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44">
        {[0.25, 0.5, 0.75, 1].map(t => (
          <line key={t} x1={P} x2={W - P} y1={H - P - t * (H - P * 2)} y2={H - P - t * (H - P * 2)} stroke="currentColor" strokeOpacity={0.08} />
        ))}
        {left.map((v, i) => (
          <g key={i}>
            <rect x={x(i) - barW - 1} y={y(v)} width={barW} height={H - P - y(v)} fill={color} rx={1.5} />
            <rect x={x(i) + 1} y={y(right[i])} width={barW} height={H - P - y(right[i])} fill="currentColor" fillOpacity={0.35} rx={1.5} />
          </g>
        ))}
        <path d={linePath} fill="none" stroke="var(--neon-coral)" strokeWidth={2} />
        {ratio.map((v, i) => (
          <circle key={i} cx={x(i)} cy={H - P - v * (H - P * 2)} r={2.5} fill="var(--neon-coral)" />
        ))}
        {labels.map((l, i) => (
          <text key={l} x={x(i)} y={H - 8} textAnchor="middle" fontSize="9" fill="currentColor" fillOpacity={0.6}>{l}</text>
        ))}
      </svg>
    </div>
  );
}

export function ReadinessTestingPanel({ player }: { player: Player }) {
  const seed = hash(player.id);
  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--neon-coral)]">1.</span>
        <h3 className="text-base font-semibold tracking-tight">Readiness testing</h3>
      </div>
      <ReadinessChart title="Hamstrings — eccentric strength (N)" seed={seed} color="hsl(220 70% 55%)" />
      <ReadinessChart title="Adductors — squeeze test (N)" seed={seed + 7} color="hsl(220 70% 55%)" />
    </div>
  );
}

// ============================================================================
//  3. Isokinetic + circumference measurement
// ============================================================================
function ForceCurve({ peak, label, color }: { peak: number; label: string; color: string }) {
  const W = 220, H = 130, P = 22;
  // Asymmetric bell-ish curve
  const pts: [number, number][] = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const v = Math.sin(Math.PI * t) * Math.exp(-Math.pow(t - 0.45, 2) * 4) * peak;
    pts.push([P + t * (W - P * 2), H - P - (v / 250) * (H - P * 2)]);
  }
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const fillD = `${d} L ${W - P} ${H - P} L ${P} ${H - P} Z`;
  return (
    <div className="rounded-lg border border-border bg-surface-muted/40 p-3">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-xs font-medium">{label}</span>
        <span className="text-[10px] text-muted-foreground tabular-nums">Peak {Math.round(peak)} Nm</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <path d={fillD} fill={color} fillOpacity={0.18} />
        <path d={d} fill="none" stroke={color} strokeWidth={1.8} />
        <line x1={P} x2={W - P} y1={H - P} y2={H - P} stroke="currentColor" strokeOpacity={0.2} />
        <line x1={P} x2={P} y1={P} y2={H - P} stroke="currentColor" strokeOpacity={0.2} />
      </svg>
    </div>
  );
}

export function IsokineticPanel({ player }: { player: Player }) {
  const seed = hash(player.id);
  const r = rng(seed);
  const leftPeak = 180 + r() * 50;
  const rightPeak = leftPeak * (0.9 + r() * 0.2);
  const symmetry = Math.min(leftPeak, rightPeak) / Math.max(leftPeak, rightPeak);

  const rows = [
    ["Quadriceps 60°/s", Math.round(leftPeak), Math.round(rightPeak), `${(symmetry * 100).toFixed(1)}%`],
    ["Quadriceps 180°/s", Math.round(leftPeak * 0.65), Math.round(rightPeak * 0.7), `${(symmetry * 100 + 1.2).toFixed(1)}%`],
    ["Hamstrings 60°/s", Math.round(leftPeak * 0.6), Math.round(rightPeak * 0.62), `${(symmetry * 100 - 0.8).toFixed(1)}%`],
    ["Hamstrings 180°/s", Math.round(leftPeak * 0.45), Math.round(rightPeak * 0.48), `${(symmetry * 100 + 2.4).toFixed(1)}%`],
    ["H/Q ratio", "62%", "65%", "0.95"],
  ];

  const circ = [
    ["Thigh 20 cm", `${(56 + r() * 3).toFixed(1)} cm`, `${(55.8 + r() * 3).toFixed(1)} cm`, "Δ 0.4 cm"],
    ["Thigh 10 cm", `${(50 + r() * 2).toFixed(1)} cm`, `${(50.1 + r() * 2).toFixed(1)} cm`, "Δ 0.2 cm"],
    ["Calf max", `${(38 + r() * 2).toFixed(1)} cm`, `${(38.2 + r() * 2).toFixed(1)} cm`, "Δ 0.3 cm"],
    ["Knee joint line", `${(36 + r() * 1).toFixed(1)} cm`, `${(36 + r() * 1).toFixed(1)} cm`, "—"],
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--neon-coral)]">2.</span>
        <h3 className="text-base font-semibold tracking-tight">Isokinetic + circumference measurement</h3>
      </div>
      <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <ForceCurve peak={leftPeak} label="Left knee — torque/angle" color="hsl(220 70% 55%)" />
          <ForceCurve peak={rightPeak} label="Right knee — torque/angle" color="hsl(0 75% 60%)" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Isokinetic strength</div>
            <table className="w-full text-xs">
              <thead className="text-[10px] text-muted-foreground uppercase">
                <tr><th className="text-left py-1">Test</th><th className="text-right py-1">L (Nm)</th><th className="text-right py-1">R (Nm)</th><th className="text-right py-1">Symmetry</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map(([a, b, c, d]) => (
                  <tr key={a as string}><td className="py-1.5 font-medium">{a}</td><td className="text-right tabular-nums">{b}</td><td className="text-right tabular-nums">{c}</td><td className="text-right tabular-nums text-muted-foreground">{d}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Circumference</div>
            <table className="w-full text-xs">
              <thead className="text-[10px] text-muted-foreground uppercase">
                <tr><th className="text-left py-1">Site</th><th className="text-right py-1">Left</th><th className="text-right py-1">Right</th><th className="text-right py-1">Δ</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {circ.map(([a, b, c, d]) => (
                  <tr key={a as string}><td className="py-1.5 font-medium">{a}</td><td className="text-right tabular-nums">{b}</td><td className="text-right tabular-nums">{c}</td><td className="text-right tabular-nums text-muted-foreground">{d}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
//  4. GPS / Catapult — training load
// ============================================================================
function GPSBarRow({ title, seed, color, unit }: { title: string; seed: number; color: string; unit: string }) {
  const r = rng(seed);
  const days = 30;
  const data = Array.from({ length: days }).map(() => 0.3 + r() * 0.9);
  const max = Math.max(...data);
  const W = 420, H = 90, P = 18;
  const barW = (W - P * 2) / days * 0.7;
  const avg = data.reduce((a, b) => a + b, 0) / data.length;
  return (
    <div className="rounded-lg border border-border bg-surface-muted/30 p-3">
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-xs font-medium">{title}</span>
        <span className="text-[10px] text-muted-foreground tabular-nums">avg {(avg * 100).toFixed(0)}{unit}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <line x1={P} x2={W - P} y1={H - P - (avg / max) * (H - P * 2)} y2={H - P - (avg / max) * (H - P * 2)} stroke="var(--neon-coral)" strokeOpacity={0.5} strokeDasharray="2 3" />
        {data.map((v, i) => {
          const h = (v / max) * (H - P * 2);
          const x = P + (i * (W - P * 2)) / days;
          return <rect key={i} x={x} y={H - P - h} width={barW} height={h} fill={color} rx={1} />;
        })}
      </svg>
    </div>
  );
}

export function GPSCatapultPanel({ player }: { player: Player }) {
  const seed = hash(player.id);
  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--neon-coral)]">5.</span>
        <h3 className="text-base font-semibold tracking-tight">GPS data <span className="text-muted-foreground italic font-normal">(Catapult)</span></h3>
      </div>
      <div className="rounded-xl border border-border bg-surface p-5 grid grid-cols-1 md:grid-cols-2 gap-3">
        <GPSBarRow title="Total distance (km)" seed={seed} color="hsl(220 70% 55%)" unit="" />
        <GPSBarRow title="High-speed running > 19.8 km/h" seed={seed + 1} color="hsl(220 70% 55%)" unit="" />
        <GPSBarRow title="Sprints > 25.2 km/h" seed={seed + 2} color="hsl(0 75% 60%)" unit="" />
        <GPSBarRow title="Accelerations > 3 m/s²" seed={seed + 3} color="hsl(220 70% 55%)" unit="" />
        <GPSBarRow title="Player load (a.u.)" seed={seed + 4} color="hsl(220 70% 55%)" unit="" />
        <GPSBarRow title="Max velocity (km/h)" seed={seed + 5} color="hsl(0 75% 60%)" unit="" />
      </div>
    </div>
  );
}

// ============================================================================
//  5. Injury record (Verletzungsakte)
// ============================================================================
type Injury = { start: number; end: number; severity: 1 | 2 | 3; label: string; days: number };

export function InjuryRecord({ player }: { player: Player }) {
  const seed = hash(player.id);
  const r = rng(seed);
  const months = ["Jul 24","Sep","Nov","Jan 25","Mar","May","Jul","Sep","Nov","Jan 26","Mar"];
  const baseInjuries: { offset: number; days: number; severity: 1 | 2 | 3; label: string }[] = [
    { offset: 1, days: 14, severity: 2, label: "Hamstring strain — left" },
    { offset: 5, days: 28, severity: 3, label: "Ankle sprain grade II — right" },
    { offset: 9, days: 6, severity: 1, label: "Adductor overload" },
    { offset: 12, days: 9, severity: 1, label: "Knee contusion" },
  ];
  const injuries: Injury[] = baseInjuries
    .filter(() => r() > 0.2)
    .map(i => ({ start: i.offset, end: i.offset + i.days / 30, severity: i.severity, label: i.label, days: i.days }));

  const W = 600, H = 200, P = 30;
  const span = months.length;
  const x = (m: number) => P + (m * (W - P * 2)) / span;

  // Build stacked horizontal bands to show "medical status" tiers
  const tiers = [
    { y: 0.15, color: "hsl(15 75% 60% / 0.35)", label: "Out" },
    { y: 0.4, color: "hsl(40 85% 60% / 0.35)", label: "Limited" },
    { y: 0.65, color: "hsl(160 60% 50% / 0.35)", label: "Fit" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-baseline gap-3">
        <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--neon-coral)]">6.</span>
        <h3 className="text-base font-semibold tracking-tight">Injury record <span className="text-muted-foreground italic font-normal">(Verletzungsakte)</span></h3>
      </div>
      <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Medical status timeline</span>
          <div className="flex gap-3">
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm" style={{ background: "hsl(15 75% 60%)" }} />Out</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm" style={{ background: "hsl(40 85% 60%)" }} />Limited</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm" style={{ background: "hsl(160 60% 50%)" }} />Fit</span>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
          {tiers.map(t => (
            <rect key={t.label} x={P} y={H * t.y} width={W - P * 2} height={H * 0.18} fill={t.color} />
          ))}
          {injuries.map((inj, i) => {
            const tierY = inj.severity === 3 ? 0.15 : inj.severity === 2 ? 0.4 : 0.65;
            return (
              <rect key={i} x={x(inj.start)} y={H * tierY} width={Math.max(6, x(inj.end) - x(inj.start))} height={H * 0.18}
                fill={inj.severity === 3 ? "hsl(15 75% 50%)" : inj.severity === 2 ? "hsl(35 85% 55%)" : "hsl(50 85% 60%)"}
                rx={2} />
            );
          })}
          {months.map((m, i) => (
            <g key={m}>
              <line x1={x(i)} x2={x(i)} y1={H * 0.1} y2={H - 20} stroke="currentColor" strokeOpacity={0.06} />
              <text x={x(i)} y={H - 6} fontSize="9" textAnchor="middle" fill="currentColor" fillOpacity={0.6}>{m}</text>
            </g>
          ))}
        </svg>

        <table className="w-full text-xs">
          <thead className="text-[10px] uppercase text-muted-foreground">
            <tr><th className="text-left py-1">Period</th><th className="text-left py-1">Injury</th><th className="text-right py-1">Days out</th><th className="text-right py-1">Severity</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {injuries.map((inj, i) => (
              <tr key={i}>
                <td className="py-1.5 text-muted-foreground tabular-nums">{months[Math.min(months.length - 1, Math.floor(inj.start))]} → +{inj.days}d</td>
                <td className="py-1.5 font-medium">{inj.label}</td>
                <td className="py-1.5 text-right tabular-nums">{inj.days}</td>
                <td className="py-1.5 text-right">
                  <span className={cn("text-[10px] uppercase px-1.5 py-0.5 rounded ring-1",
                    inj.severity === 3 ? "text-rose-500 ring-rose-500/40 bg-rose-500/10" :
                    inj.severity === 2 ? "text-amber-500 ring-amber-500/40 bg-amber-500/10" :
                    "text-yellow-500 ring-yellow-500/40 bg-yellow-500/10")}>
                    {inj.severity === 3 ? "Severe" : inj.severity === 2 ? "Moderate" : "Mild"}
                  </span>
                </td>
              </tr>
            ))}
            {injuries.length === 0 && <tr><td colSpan={4} className="py-3 text-center text-muted-foreground">No recorded injuries.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
//  6. Body heatmap (knee/leg diagram with severity zones)
// ============================================================================
export function BodyHeatmap({ player }: { player: Player }) {
  const seed = hash(player.id);
  const r = rng(seed);
  // Severity per region 0..1
  const regions = {
    quad: r(), hamstring: r(), knee: r() * 0.7 + 0.2, calf: r(), ankle: r(), groin: r() * 0.5,
  };
  const color = (v: number) =>
    v > 0.66 ? "hsl(15 80% 55%)" : v > 0.33 ? "hsl(40 85% 60%)" : "hsl(160 55% 50%)";
  const opacity = (v: number) => 0.35 + v * 0.45;

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-baseline justify-between mb-3">
        <h4 className="text-sm font-semibold">Anatomical load map</h4>
        <span className="text-[11px] text-muted-foreground">Composite stress index</span>
      </div>
      <div className="flex items-start gap-4">
        <svg viewBox="0 0 140 260" className="h-56 w-auto">
          {/* simplified leg outline */}
          <path d="M55 10 q15 -5 30 0 v40 q-2 25 -8 60 l-2 50 q-1 30 -4 60 q-2 25 -6 30 h-20 q-4 -5 -6 -30 q-3 -30 -4 -60 l-2 -50 q-6 -35 -8 -60 z"
            fill="hsl(0 0% 95% / 0.5)" stroke="currentColor" strokeOpacity={0.25} />
          {/* groin */}
          <ellipse cx="70" cy="55" rx="20" ry="6" fill={color(regions.groin)} opacity={opacity(regions.groin)} />
          {/* quad */}
          <rect x="40" y="65" width="60" height="50" rx="22" fill={color(regions.quad)} opacity={opacity(regions.quad)} />
          {/* hamstring (back, shown as right band) */}
          <rect x="42" y="75" width="14" height="44" rx="6" fill={color(regions.hamstring)} opacity={opacity(regions.hamstring)} />
          {/* knee */}
          <circle cx="70" cy="135" r="14" fill={color(regions.knee)} opacity={opacity(regions.knee)} stroke="hsl(15 80% 55%)" strokeOpacity={0.5} />
          {/* calf */}
          <rect x="44" y="155" width="52" height="55" rx="20" fill={color(regions.calf)} opacity={opacity(regions.calf)} />
          {/* ankle */}
          <ellipse cx="70" cy="220" rx="22" ry="8" fill={color(regions.ankle)} opacity={opacity(regions.ankle)} />
          {/* labels */}
          <line x1="100" y1="55" x2="115" y2="55" stroke="currentColor" strokeOpacity={0.4} />
          <text x="117" y="58" fontSize="8" fill="currentColor" fillOpacity={0.7}>Groin</text>
          <line x1="100" y1="90" x2="115" y2="90" stroke="currentColor" strokeOpacity={0.4} />
          <text x="117" y="93" fontSize="8" fill="currentColor" fillOpacity={0.7}>Quad</text>
          <line x1="100" y1="135" x2="115" y2="135" stroke="currentColor" strokeOpacity={0.4} />
          <text x="117" y="138" fontSize="8" fill="currentColor" fillOpacity={0.7}>Knee</text>
          <line x1="100" y1="180" x2="115" y2="180" stroke="currentColor" strokeOpacity={0.4} />
          <text x="117" y="183" fontSize="8" fill="currentColor" fillOpacity={0.7}>Calf</text>
          <line x1="100" y1="220" x2="115" y2="220" stroke="currentColor" strokeOpacity={0.4} />
          <text x="117" y="223" fontSize="8" fill="currentColor" fillOpacity={0.7}>Ankle</text>
        </svg>

        <div className="flex-1 space-y-1.5 text-xs">
          {Object.entries(regions).map(([k, v]) => (
            <div key={k}>
              <div className="flex justify-between mb-0.5">
                <span className="capitalize">{k}</span>
                <span className="tabular-nums text-muted-foreground">{Math.round(v * 100)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-muted overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${v * 100}%`, background: color(v) }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
//  7. Header — player identity card matching deck style
// ============================================================================
export function DossierHeader({ player, teamName }: { player: Player; teamName?: string }) {
  return (
    <div className="rounded-xl border border-border bg-gradient-to-r from-[var(--neon-coral)]/15 via-surface to-surface p-6 flex items-center gap-5">
      <div className="h-20 w-20 rounded-xl bg-surface-muted flex items-center justify-center text-2xl font-semibold text-[var(--neon-coral)] ring-1 ring-[var(--neon-coral)]/30">
        {player.firstName[0]}{player.lastName[0]}
      </div>
      <div className="flex-1">
        <div className="text-[11px] uppercase tracking-widest text-[var(--neon-coral)] font-semibold">Closing conversation</div>
        <div className="text-2xl font-semibold tracking-tight">{player.firstName} {player.lastName}</div>
        <div className="text-sm text-muted-foreground">#{player.squadNumber} · {player.position} · {teamName ?? "—"} · {2026 - new Date(player.dob).getFullYear()} yrs</div>
      </div>
      <div className="text-right text-xs text-muted-foreground">
        <div>Season 2025/26</div>
        <div className="tabular-nums">{player.appearances} apps · {player.goals}G · {player.assists}A · {player.minutes}'</div>
      </div>
    </div>
  );
}

import { players, contracts } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { useEffect, useState, type ReactNode } from "react";
import { Scale, HeartPulse, Dumbbell, TrendingUp, TrendingDown, Activity, Zap, Radio } from "lucide-react";
import { useAmpelByPlayer, type AmpelStatus } from "@/lib/medical-status";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PlayerContractsSummary } from "@/components/contracts/PlayerContractsSummary";

/* -------------------------------------------------------------------------- */
/*  Primitives — matching the Midnight Pitch design language                  */
/* -------------------------------------------------------------------------- */

type Tone = "gold" | "green" | "coral" | "blue" | "neutral" | "orange";

const toneBorder: Record<Tone, string> = {
  gold: "before:bg-[var(--neon-yellow)] before:shadow-[0_0_18px_var(--neon-yellow)]",
  green: "before:bg-[var(--neon-green)] before:shadow-[0_0_18px_var(--neon-green)]",
  coral: "before:bg-[var(--neon-coral)] before:shadow-[0_0_18px_var(--neon-coral)]",
  blue: "before:bg-[var(--neon-blue)]",
  neutral: "before:bg-border",
  orange: "before:bg-orange-500 before:shadow-[0_0_18px_theme(colors.orange.500)]",
};

const toneText: Record<Tone, string> = {
  gold: "text-glow-gold",
  green: "text-glow-green",
  coral: "text-glow-coral",
  blue: "text-[var(--neon-blue)]",
  neutral: "text-foreground",
  orange: "text-orange-400 [text-shadow:0_0_14px_theme(colors.orange.500)]",
};

const toneDot: Record<Tone, string> = {
  gold: "bg-[var(--neon-yellow)]",
  green: "bg-[var(--neon-green)]",
  coral: "bg-[var(--neon-coral)]",
  blue: "bg-[var(--neon-blue)]",
  neutral: "bg-muted-foreground",
  orange: "bg-orange-500",
};

/** Card with left-side neon accent border + glowing big value. */
export function GlowKpi({
  label, value, sub, tone = "gold", icon, footer,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: Tone;
  icon?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative rounded-xl border border-border bg-surface/70 p-5 shadow-card overflow-hidden",
        "before:absolute before:left-0 before:top-3 before:bottom-3 before:w-[3px] before:rounded-full before:content-['']",
        toneBorder[tone],
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-medium text-muted-foreground">{label}</div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </div>
      <div className={cn("mt-2 text-[2.5rem] leading-none font-semibold tabular-nums", toneText[tone])}>
        {value}
      </div>
      {sub && (
        <div className="mt-2 inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md bg-surface-muted text-muted-foreground">
          {sub}
        </div>
      )}
      {footer && (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span className={cn("h-2 w-2 rounded-full", toneDot[tone])} />
          {footer}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Squad Status — fit / caution / injured / absent                           */
/* -------------------------------------------------------------------------- */

export function SquadStatusBoard() {
  const firstTeam = players.filter(p => p.teamId === "t-1");
  const ampelByPlayer = useAmpelByPlayer();
  // Mirror Medical Meeting ampel: green=Voll, yellow=Teil, orange=Kraft/Rehab, red=Out.
  // Players without an ampel entry today default to green (Voll-Training).
  const counts = { green: 0, yellow: 0, orange: 0, red: 0 } as Record<"green"|"yellow"|"orange"|"red", number>;
  for (const p of firstTeam) {
    const s = ampelByPlayer[p.id] ?? "green";
    counts[s] += 1;
  }
  const avgWeight = (firstTeam.reduce((a, p) => a + p.weight, 0) / Math.max(firstTeam.length, 1)).toFixed(1);
  const stamina = 82;
  const fitnessKpi = Math.round((counts.green / Math.max(firstTeam.length, 1)) * 100);

  const playersByStatus: Record<"green"|"yellow"|"orange"|"red", typeof firstTeam> = {
    green: [], yellow: [], orange: [], red: [],
  };
  for (const p of firstTeam) {
    const s = (ampelByPlayer[p.id] ?? "green") as "green"|"yellow"|"orange"|"red";
    playersByStatus[s].push(p);
  }

  const Stat = ({ value, label, tone, list }: { value: number; label: string; tone: Tone; list: typeof firstTeam }) => {
    const content = (
      <div className="w-60">
        <div className={cn("flex items-center gap-2 text-sm font-semibold mb-2", toneText[tone])}>
          <span className={cn("h-2 w-2 rounded-full", toneDot[tone])} />
          {label} <span className="ml-auto tabular-nums">{value}</span>
        </div>
        {list.length === 0 ? (
          <div className="text-xs text-muted-foreground py-1">Keine Spieler</div>
        ) : (
          <ul className="space-y-1 max-h-72 overflow-y-auto">
            {list.map(p => (
              <li key={p.id} className="flex items-center gap-2 text-sm">
                <span className={cn("h-1.5 w-1.5 rounded-full", toneDot[tone])} />
                <span className="truncate">{p.firstName} {p.lastName}</span>
                <span className="ml-auto text-xs text-muted-foreground">{p.position}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
    return (
      <HoverCard openDelay={80} closeDelay={120}>
        <Popover>
          <HoverCardTrigger asChild>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="flex flex-col items-center justify-center px-4 py-1 rounded-md hover:bg-surface-muted/60 focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
              >
                <div className={cn("text-5xl font-semibold tabular-nums", toneText[tone])}>{value}</div>
                <div className={cn("mt-1 text-sm font-medium text-center", toneText[tone])}>{label}</div>
              </button>
            </PopoverTrigger>
          </HoverCardTrigger>
          <HoverCardContent className="p-3" align="center">{content}</HoverCardContent>
          <PopoverContent className="p-3 w-auto" align="center">{content}</PopoverContent>
        </Popover>
      </HoverCard>
    );
  };

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "relative rounded-xl border border-border bg-surface/70 p-5 shadow-card overflow-hidden",
          "before:absolute before:left-0 before:top-4 before:bottom-4 before:w-[3px] before:rounded-full before:content-[''] before:bg-[var(--neon-yellow)] before:shadow-[0_0_18px_var(--neon-yellow)]",
        )}
      >
        <div className="text-base font-semibold mb-3">Squad Status</div>
        <div className="grid grid-cols-4 divide-x divide-border/60">
          <Stat value={counts.green} label="Voll-Training" tone="green" list={playersByStatus.green} />
          <Stat value={counts.yellow} label="Teil-Training" tone="gold" list={playersByStatus.yellow} />
          <Stat value={counts.orange} label="Kraft / Rehab" tone="orange" list={playersByStatus.orange} />
          <Stat value={counts.red} label="Out / Injured" tone="coral" list={playersByStatus.red} />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <LiveVestBoard
          metric="distance"
          players={[...firstTeam, ...players.filter(p => p.teamId !== "t-1")].filter(p => (ampelByPlayer[p.id] ?? "green") !== "red").slice(0, 19)}
        />
        <LiveVestBoard
          metric="speed"
          players={[...firstTeam, ...players.filter(p => p.teamId !== "t-1")].filter(p => (ampelByPlayer[p.id] ?? "green") !== "red").slice(0, 19)}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Live GPS vest data — Ausdauer (Distanz) & Schnelligkeit (Top-Speed)       */
/* -------------------------------------------------------------------------- */

type VestPlayer = { id: string; firstName: string; lastName: string; position: string; squadNumber: number };

function hashStr(s: string) { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = (n * 16777619) >>> 0; } return n; }

function LiveVestBoard({ metric, players: list }: { metric: "distance" | "speed"; players: VestPlayer[] }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 2000);
    return () => clearInterval(id);
  }, []);

  const isDistance = metric === "distance";
  const title = isDistance ? "Live Ausdauer · GPS-Westen" : "Live Schnelligkeit · GPS-Westen";
  const Icon = isDistance ? Activity : Zap;
  const unit = isDistance ? "km" : "km/h";

  const now = Date.now();
  const elapsedMin = ((now / 60000) % 90); // simulated minute within session

  const rows = list.map(p => {
    const seed = hashStr(p.id);
    const noise = Math.sin((now / 4000) + (seed % 100)) * 0.5 + 0.5; // 0..1, drifts every few seconds
    if (isDistance) {
      // base pace 0.10–0.18 km/min → cumulative over elapsedMin
      const pace = 0.10 + ((seed % 80) / 1000); // per-player baseline
      const value = +(pace * elapsedMin + noise * 0.4).toFixed(2);
      const live = +(pace * 60 + noise * 1.5).toFixed(1); // km/h current avg
      return { p, value, live };
    } else {
      // top speed 24–34 km/h, fluctuates with sprints
      const base = 26 + ((seed % 70) / 10);
      const value = +(base + noise * 4).toFixed(1);
      const live = +(base * 0.6 + noise * 6).toFixed(1); // current km/h
      return { p, value, live };
    }
  }).sort((a, b) => b.value - a.value);

  const max = Math.max(...rows.map(r => r.value), 1);

  return (
    <div
      className={cn(
        "relative rounded-xl border border-border bg-surface/70 p-4 shadow-card overflow-hidden",
        "before:absolute before:left-0 before:top-3 before:bottom-3 before:w-[3px] before:rounded-full before:content-['']",
        isDistance ? "before:bg-[var(--neon-green)] before:shadow-[0_0_18px_var(--neon-green)]" : "before:bg-[var(--neon-yellow)] before:shadow-[0_0_18px_var(--neon-yellow)]",
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className={cn("h-4 w-4", isDistance ? "text-[var(--neon-green)]" : "text-[var(--neon-yellow)]")} />
          <div className="text-sm font-semibold">{title}</div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75 animate-ping" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" />
          </span>
          LIVE · {list.length} Spieler · {Math.floor(elapsedMin)}'
        </div>
      </div>
      <ul className="space-y-1 max-h-[420px] overflow-y-auto pr-1">
        {rows.map((r, i) => (
          <li key={r.p.id} className="flex items-center gap-2 text-xs">
            <span className={cn("w-4 text-right tabular-nums", i === 0 ? "text-glow-gold font-semibold" : "text-muted-foreground")}>{i + 1}</span>
            <span className="h-5 w-5 shrink-0 rounded bg-primary/10 text-primary text-[10px] font-medium flex items-center justify-center tabular-nums">{r.p.squadNumber}</span>
            <span className="truncate min-w-0 flex-1">{r.p.firstName.charAt(0)}. {r.p.lastName}</span>
            <div className="relative h-1.5 w-20 rounded-full bg-muted/40 overflow-hidden">
              <div
                className={cn("absolute inset-y-0 left-0 rounded-full transition-all", isDistance ? "bg-[var(--neon-green)]" : "bg-[var(--neon-yellow)]")}
                style={{ width: `${(r.value / max) * 100}%` }}
              />
            </div>
            <span className={cn("tabular-nums w-14 text-right font-semibold", i === 0 && "text-glow-gold")}>
              {r.value.toFixed(isDistance ? 2 : 1)} <span className="text-[10px] text-muted-foreground">{unit}</span>
            </span>
            <span className="tabular-nums w-16 text-right text-[10px] text-muted-foreground">
              akt. {r.live.toFixed(1)} {isDistance ? "km/h" : "km/h"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function _unusedKpiStub() {
  return (
    <div className="hidden">
      <Scale /><HeartPulse /><Dumbbell /><Radio />
      <GlowKpi label="" value="" />
      <span>{TrendingUp.name}{TrendingDown.name}</span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Financial Health Dashboard                                                */
/* -------------------------------------------------------------------------- */

export function FinancialHealthBoard() {
  return <PlayerContractsSummary />;
}


function EnterpriseValueChart() {
  const points = [12, 14, 18, 20, 21, 25, 26, 32, 34];
  const w = 360, h = 120, pad = 6;
  const max = Math.max(...points) * 1.1;
  const stepX = (w - pad * 2) / (points.length - 1);
  const path = points.map((v, i) => `${i === 0 ? "M" : "L"} ${pad + i * stepX} ${h - pad - (v / max) * (h - pad * 2)}`).join(" ");
  const bandTop = points.map((_, i) => `${i === 0 ? "M" : "L"} ${pad + i * stepX} ${h - pad - ((max * 0.75) / max) * (h - pad * 2)}`).join(" ");
  const bandBot = points.map((_, i) => `L ${pad + (points.length - 1 - i) * stepX} ${h - pad - ((max * 0.3) / max) * (h - pad * 2)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-32">
      <path d={`${bandTop} ${bandBot} Z`} fill="oklch(0.55 0.10 235 / 0.18)" />
      <path d={path} fill="none" stroke="var(--neon-yellow)" strokeWidth="2" />
      {points.map((v, i) => (
        <circle key={i} cx={pad + i * stepX} cy={h - pad - (v / max) * (h - pad * 2)} r="2.5" fill="var(--neon-yellow)" />
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cash Runway hero                                                          */
/* -------------------------------------------------------------------------- */

export function CashRunwayHero() {
  return (
    <div className="rounded-xl border border-border bg-surface/70 p-6 shadow-card">
      <div className="flex items-center justify-between gap-6 flex-wrap">
        <div>
          <div className="text-sm text-muted-foreground">Cash Runway</div>
          <div className="text-glow-gold text-6xl font-semibold leading-none mt-1">
            28<span className="text-3xl ml-2 text-muted-foreground">months</span>
          </div>
        </div>
        <div className="flex-1 min-w-[240px] space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Status</span><span>100%</span>
          </div>
          <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
            <div className="h-full bg-[var(--neon-green)] shadow-[0_0_10px_var(--neon-green)]" style={{ width: "92%" }} />
          </div>
          <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
            <div className="h-full bg-[var(--neon-yellow)] shadow-[0_0_10px_var(--neon-yellow)]" style={{ width: "78%" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Salary mass breakdown bar                                                 */
/* -------------------------------------------------------------------------- */

export function SalaryMassBreakdown() {
  const u = 38, o = 30, x = 22; // under / on / over (%)
  const top = contracts
    .filter(c => c.baseCompensation)
    .sort((a, b) => (b.baseCompensation ?? 0) - (a.baseCompensation ?? 0))
    .slice(0, 6);

  return (
    <div className="rounded-xl border border-border bg-surface/70 p-5">
      <div className="text-base font-semibold">Salary Mass Breakdown</div>
      <div className="mt-4 flex items-center gap-4 text-xs">
        <span className="text-muted-foreground">Budget Status</span>
      </div>
      <div className="mt-2 h-4 w-full flex rounded-md overflow-hidden ring-1 ring-border">
        <div className="bg-[var(--neon-green)]" style={{ width: `${u}%` }} />
        <div className="bg-[var(--neon-yellow)]" style={{ width: `${o}%` }} />
        <div className="bg-[var(--neon-coral)]" style={{ width: `${x}%` }} />
        <div className="bg-surface-muted" style={{ width: `${100 - u - o - x}%` }} />
      </div>
      <div className="mt-2 flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[var(--neon-green)]" /> Under Budget</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[var(--neon-yellow)]" /> On Budget</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[var(--neon-coral)]" /> Over Budget</span>
      </div>

      <div className="mt-5 overflow-x-auto -mx-5">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
              <th className="text-left font-medium px-5 py-2">Name</th>
              <th className="text-left font-medium px-3 py-2">Annual wage</th>
              <th className="text-left font-medium px-3 py-2">Contract end</th>
              <th className="text-left font-medium px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {top.map((c, i) => {
              const status = i % 3 === 0 ? "Under budget" : i % 3 === 1 ? "On budget" : "Over budget";
              const tone: Tone = i % 3 === 0 ? "green" : i % 3 === 1 ? "gold" : "coral";
              return (
                <tr key={c.id} className={cn("border-b border-border last:border-b-0 relative")}>
                  <td className="px-5 py-3">
                    <div className={cn("absolute left-0 top-2 bottom-2 w-[3px] rounded-full", toneDot[tone])} />
                    <span className="font-medium">{c.personName}</span>
                  </td>
                  <td className="px-3 py-3 tabular-nums">€{(c.baseCompensation ?? 0).toLocaleString()}</td>
                  <td className="px-3 py-3">{new Date(c.end).toLocaleDateString()}</td>
                  <td className={cn("px-3 py-3 text-xs", toneText[tone])}>{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Academy Monetisation Pipeline (funnel)                                    */
/* -------------------------------------------------------------------------- */

export function AcademyPipeline() {
  const stages = [
    { label: "Discovery",   count: 42, value: 0,         w: 100 },
    { label: "Development", count: 23, value: 130_000,   w: 78  },
    { label: "Decision",    count: 13, value: 350_000,   w: 58  },
    { label: "First Team",  count: 5,  value: 1_500_000, w: 42  },
    { label: "Sale",        count: 2,  value: 1_300_000, w: 26  },
  ];
  const ytd = stages.reduce((a, s) => a + s.value, 0);

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "relative rounded-xl border border-border bg-surface/70 p-6 text-center overflow-hidden",
          "before:absolute before:left-0 before:top-4 before:bottom-4 before:w-[3px] before:rounded-full before:content-[''] before:bg-[var(--neon-yellow)] before:shadow-[0_0_18px_var(--neon-yellow)]",
        )}
      >
        <div className="text-sm text-muted-foreground">Academy Revenue YTD</div>
        <div className="text-glow-gold text-5xl font-semibold tabular-nums mt-1">${ytd.toLocaleString()}</div>
      </div>

      <div className="rounded-xl border border-border bg-surface/70 p-5">
        <div className="text-base font-semibold">Academy Monetisation Pipeline</div>
        <div className="text-xs text-muted-foreground mt-0.5">Projected pathway players and projected notable revenue.</div>

        <div className="mt-6 grid grid-cols-5 gap-2 text-center text-xs text-muted-foreground">
          {stages.map(s => <div key={s.label}>{s.label}</div>)}
        </div>

        <div className="mt-3 flex items-center gap-1">
          {stages.map((s, i) => {
            const hue = i === 0 ? "oklch(0.35 0.08 250)"
                     : i === 1 ? "var(--neon-green)"
                     : i === 2 ? "oklch(0.78 0.18 130)"
                     : i === 3 ? "var(--neon-yellow)"
                     : "oklch(0.70 0.12 60)";
            return (
              <div key={s.label} className="flex-1 flex flex-col items-center justify-center" style={{ height: `${s.w + 20}px` }}>
                <div
                  className="w-full rounded-md transition-all"
                  style={{ height: `${s.w}%`, background: `linear-gradient(180deg, ${hue} 0%, oklch(0.30 0.05 258) 120%)`, opacity: 0.85 }}
                />
                <div className="mt-2 text-xs font-medium text-foreground">{s.count} Players</div>
                <div className="text-[11px] text-glow-green tabular-nums">${s.value.toLocaleString()}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  CK biomarker chart for medical view                                       */
/* -------------------------------------------------------------------------- */

export function CKBiomarkerChart() {
  const weeks = [
    [104, 99, 89], [98, 95, 80], [85, 115, 148],
    [215, 230, 184], [265, 192, 270], [76, 92, 0],
  ];
  const flat = weeks.flat().filter(Boolean);
  const max = Math.max(...flat);
  const thr1 = 185, thr2 = 125;
  return (
    <div className="rounded-xl border border-border bg-surface/70 p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div className="text-base font-semibold">CK-Messung &amp; Biomarker</div>
        <div className="text-xs text-muted-foreground">Last 6 weeks</div>
      </div>
      <div className="mt-4 flex items-end gap-4">
        <div className="flex-1 h-56 relative">
          <div className="absolute left-0 right-0 border-t border-dashed border-[var(--neon-blue)]/40" style={{ bottom: `${(thr1 / max) * 100}%` }}>
            <span className="absolute -top-4 right-0 text-[10px] text-[var(--neon-blue)]">Threshold</span>
          </div>
          <div className="absolute left-0 right-0 border-t border-dashed border-[var(--neon-blue)]/40" style={{ bottom: `${(thr2 / max) * 100}%` }}>
            <span className="absolute -top-4 right-0 text-[10px] text-[var(--neon-blue)]">Threshold</span>
          </div>
          <div className="absolute inset-0 grid grid-cols-6 gap-2 items-end">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex items-end justify-center gap-1.5">
                {week.map((v, i) => {
                  const color = v >= thr1 ? "var(--neon-coral)" : v >= thr2 ? "var(--neon-yellow)" : "var(--neon-green)";
                  return (
                    <div
                      key={i}
                      className="w-3 rounded-t-md"
                      style={{ height: v ? `${(v / max) * 100}%` : 0, background: color, boxShadow: `0 0 8px ${color}` }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {[246, 339, 274].map(v => (
            <div key={v} className="rounded-lg border border-border bg-surface px-4 py-3 min-w-[100px]">
              <div className="text-2xl font-semibold text-glow-gold tabular-nums">{v}</div>
              <div className="text-[11px] text-muted-foreground">KPI mini-card</div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-6 text-center text-[11px] text-muted-foreground">
        {Array.from({ length: 6 }).map((_, i) => <div key={i}>{i + 1} week</div>)}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Revenue Streams (donut + per-stream KPIs)                                 */
/* -------------------------------------------------------------------------- */

export function RevenueStreams() {
  const streams = [
    { label: "Sponsoring",   value: 28, current: 12.0, target: 15, color: "var(--neon-yellow)" },
    { label: "Ticketing",    value: 22, current: 12.0, target: 15, color: "oklch(0.55 0.06 240)" },
    { label: "Broadcasting", value: 22, current: 1.7,  target: 15, color: "oklch(0.55 0.10 200)" },
    { label: "Academy Sales",value: 18, current: 18.0, target: 10, color: "oklch(0.55 0.10 160)" },
    { label: "Merch",        value: 10, current: 2.4,  target: 5,  color: "oklch(0.50 0.08 130)" },
  ];
  const total = streams.reduce((a, s) => a + s.value, 0);
  let cum = 0;
  const arcs = streams.map(s => {
    const start = (cum / total) * 360; cum += s.value;
    const end = (cum / total) * 360;
    return { ...s, start, end };
  });

  function arcPath(cx: number, cy: number, r: number, start: number, end: number) {
    const a1 = ((start - 90) * Math.PI) / 180;
    const a2 = ((end - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const large = end - start > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
  }

  return (
    <div className="rounded-xl border border-border bg-surface/70 p-5">
      <div className="text-base font-semibold mb-4">Revenue Streams Breakdown</div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 items-center">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {streams.slice(0, 2).map(s => <StreamCard key={s.label} {...s} />)}
        </div>
        <div className="relative flex items-center justify-center">
          <svg viewBox="0 0 200 200" className="w-56 h-56">
            {arcs.map(a => (
              <path key={a.label} d={arcPath(100, 100, 95, a.start, a.end)} fill={a.color} opacity={0.9} />
            ))}
            <circle cx="100" cy="100" r="50" fill="var(--surface)" />
          </svg>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {streams.slice(2, 4).map(s => <StreamCard key={s.label} {...s} />)}
        </div>
      </div>
    </div>
  );
}

function StreamCard({ label, current, target, color }: { label: string; current: number; target: number; color: string }) {
  const pct = Math.min(100, Math.round((current / target) * 100));
  return (
    <div
      className={cn(
        "relative rounded-xl border border-border bg-surface p-4 overflow-hidden",
        "before:absolute before:left-0 before:top-3 before:bottom-3 before:w-[3px] before:rounded-full before:content-['']",
      )}
      style={{ ["--accent" as never]: color }}
    >
      <div className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full" style={{ background: color, boxShadow: `0 0 12px ${color}` }} />
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-[11px] text-muted-foreground">Current vs Target</div>
      <div className="mt-2 flex items-baseline justify-between">
        <div className="text-2xl font-semibold tabular-nums">${current}M</div>
        <div className="text-[11px] text-muted-foreground text-right">${current}M / ${target}M<br />Target</div>
      </div>
      <div className="mt-3 flex items-end gap-2">
        <div className="flex-1 flex items-end gap-1 h-12">
          {[6, 11, 9, 13, 9].map((h, i) => (
            <div key={i} className="flex-1 rounded-sm" style={{ height: `${h * 6}px`, background: color, opacity: 0.75 }} />
          ))}
        </div>
        <div className="relative h-12 w-12">
          <svg viewBox="0 0 36 36" className="h-12 w-12">
            <circle cx="18" cy="18" r="15" fill="none" stroke="var(--border)" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15" fill="none" stroke="var(--neon-yellow)" strokeWidth="3"
              strokeDasharray={`${pct * 0.94} 100`} strokeLinecap="round" transform="rotate(-90 18 18)"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-medium">{pct}%</div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Helper: trend indicator                                                   */
/* -------------------------------------------------------------------------- */

export function TrendIndicator({ value, positive }: { value: string; positive?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium", positive ? "text-glow-green" : "text-glow-coral")}>
      {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {value}
    </span>
  );
}

// no-op

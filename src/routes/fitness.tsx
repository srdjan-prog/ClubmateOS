import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { Dumbbell, Heart, Ruler, Activity, ArrowRight, Users } from "lucide-react";

export const Route = createFileRoute("/fitness")({
  head: () => ({ meta: [{ title: "Fitness — FC Bayern OS" }, { name: "description", content: "Strength & cardio, daily monitoring, anthropometry and match performance for the squad." }] }),
  component: FitnessPage,
});

const subModules = [
  { key: "kraft", label: "Kraft / Cardio", icon: Dumbbell, desc: "Strength & cardio programs, set/rep prescriptions.", to: "/training" },
  { key: "monitoring", label: "Monitoring", icon: Heart, desc: "Daily wellness, RPE, HRV and readiness checks.", to: "/performance" },
  { key: "anthro", label: "Anthropometrie", icon: Ruler, desc: "Body composition: weight, fat %, lean mass, skinfolds.", to: "/measurements" },
  { key: "match", label: "Spielergebnis", icon: Activity, desc: "Match GPS load: distance, sprints, accelerations.", to: "/performance" },
  { key: "guest", label: "Gastspieler", icon: Users, desc: "Visiting players (trial/loan) profile & test results.", to: "/players" },
];

function FitnessPage() {
  const { players } = useStore();
  const tested = Math.round(players.length * 0.78);
  return (
    <>
      <PageHeader title="Fitness" description="Strength, cardio, monitoring, anthropometry and match physical output." />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Players tested (30d)" value={tested} hint={`of ${players.length}`} />
        <MetricCard label="Avg readiness" value="7.4 / 10" trend={{ value: "+0.2", positive: true }} />
        <MetricCard label="Avg HSR / match" value="612 m" trend={{ value: "+24m", positive: true }} />
        <MetricCard label="High-risk RPE flags" value={4} trend={{ value: "-1", positive: true }} />
      </div>

      <SectionCard title="Module" description="Open a fitness module to drill into the data.">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {subModules.map(m => {
            const Icon = m.icon;
            return (
              <Link key={m.key} to={m.to} className="rounded-lg border border-border p-3 hover:bg-surface-muted/50 transition">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center"><Icon className="h-4 w-4" /></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium flex items-center justify-between">{m.label} <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" /></div>
                    <div className="text-xs text-muted-foreground mt-0.5">{m.desc}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <SectionCard title="Recent tests">
          <ul className="text-sm divide-y divide-border">
            {players.slice(0, 8).map((p, i) => (
              <li key={p.id} className="py-2 flex items-center justify-between">
                <span>{p.firstName} {p.lastName}</span>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>CMJ {(34 + (i % 7)).toFixed(1)} cm</span>
                  <span>10m {(1.72 + (i % 5) * 0.02).toFixed(2)} s</span>
                  <span>30-15 {(17 + (i % 4) * 0.5).toFixed(1)} km/h</span>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Anthropometry trend" description="Squad mean over last 6 months.">
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 6 }).map((_, i) => {
              const h = 30 + (i * 7) % 50;
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-full rounded bg-primary/20" style={{ height: `${h}px` }} />
                  <div className="text-[10px] text-muted-foreground">M{6 - i}</div>
                </div>
              );
            })}
          </div>
          <div className="text-xs text-muted-foreground mt-3">Lean mass trending up (+0.6kg). Fat % stable at 9.8%.</div>
        </SectionCard>
      </div>
    </>
  );
}

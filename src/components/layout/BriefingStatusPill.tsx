import { Link } from "@tanstack/react-router";
import { useBriefing } from "@/lib/briefing-context";
import { briefings, ampelStyle, personas } from "@/lib/briefing-data";

export function BriefingStatusPill() {
  const { persona } = useBriefing();
  const data = briefings[persona];
  const ampel = ampelStyle[data.ampel];
  const PersonaIcon = personas[persona].icon;

  return (
    <Link
      to="/cockpit"
      title={`${personas[persona].label} · ${data.headline}`}
      className={`hidden md:inline-flex items-center gap-2 h-8 px-2.5 rounded-md border ${ampel.border} ${ampel.bg} hover:opacity-90 transition`}
    >
      <span className={`h-2 w-2 rounded-full ${ampel.dot} ${data.ampel !== "green" ? "animate-pulse" : ""}`} />
      <PersonaIcon className="h-3.5 w-3.5 text-foreground/70" />
      <span className={`text-[11px] font-bold ${ampel.text}`}>{ampel.label}</span>
      <span className="text-[11px] text-muted-foreground hidden lg:inline">Briefing</span>
    </Link>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Crown, Trophy, Wallet, AlertTriangle, ArrowLeft } from "lucide-react";

type Trigger = {
  kpi: string;
  red: string;
  amber: string;
  why: string;
};

type Section = {
  persona: "Präsident / Owner" | "Sportdirektor" | "CFO";
  icon: typeof Crown;
  color: string;
  intro: string;
  triggers: Trigger[];
};

const sections: Section[] = [
  {
    persona: "Präsident / Owner",
    icon: Crown,
    color: "text-amber-600",
    intro: "Den Präsidenten interessieren nur Dinge, die Geld, Ruf oder Lizenz kosten.",
    triggers: [
      { kpi: "Liquidität",            red: "Runway < 3 Monate",                          amber: "Runway 3–6 Monate",                       why: "Existenzbedrohend, Banken-Covenants" },
      { kpi: "DFL-/UEFA-Lizenz",      red: "Eigenkapital negativ oder Auflagen offen",  amber: "Stichtag < 6 Wochen",                     why: "Lizenzentzug = Worst Case" },
      { kpi: "Sportlicher Misserfolg",red: "3 Pflichtspiele in Folge ohne Sieg",        amber: "Tabellenplatz unter Saisonziel",          why: "Sponsoring-Klauseln, Marktwert-Verlust" },
      { kpi: "Marken-/Reputations-Risiko", red: "Negativer Trend + Top-Story (Krise)", amber: "Sentiment-Drop > 15%",                    why: "Sponsoren springen ab" },
      { kpi: "Vertrags-Ablauf Star",  red: "< 6 Monate, kein Angebot raus",             amber: "< 12 Monate, Gespräche stocken",          why: "Marktwert geht auf 0" },
      { kpi: "Sponsor-Verlust",       red: "Hauptsponsor kündigt / verhandelt nicht nach", amber: "Trikot/Stadion-Sponsor in Verhandlung", why: "Direkter Umsatzwegfall" },
      { kpi: "Skandal / Compliance",  red: "Strafverfahren oder DFB-Verfahren offen",   amber: "Interner Hinweis / Whistleblower",        why: "Imageverlust, Strafen" },
    ],
  },
  {
    persona: "Sportdirektor",
    icon: Trophy,
    color: "text-emerald-600",
    intro: "Der Sportdirektor steuert Kader, Verträge und sportliche Performance.",
    triggers: [
      { kpi: "Verletzungen",          red: "≥ 3 Stammspieler out + nächster Gegner Top-4", amber: "2 Stammspieler out",                  why: "Punkteverlust droht" },
      { kpi: "Vertrags-Ablauf",       red: "Stammspieler < 6 Monate, kein Angebot",     amber: "Stammspieler < 12 Monate",                why: "Ablöse-frei = Millionen-Verlust" },
      { kpi: "Kader-Auslastung",      red: "Position < 70% besetzt",                    amber: "Position < 85%",                          why: "Rotations-Notstand, Übertraining" },
      { kpi: "Trainings-Last (ACWR)", red: "> 1,3 (akut > chronisch)",                  amber: "> 1,2 oder < 0,8",                        why: "Verletzungsrisiko +60%" },
      { kpi: "Transfer-Markt",        red: "Top-Ziel hat anderes Angebot angenommen",   amber: "Verhandlungs-Fenster < 2 Wochen",         why: "Plan B aktivieren" },
      { kpi: "Talent-Pipeline",       red: "U19/U23 keine Profi-Anschlüsse > 24 Mo",    amber: "< 2 Talente in Profi-Kader-Nähe",         why: "Strategisches Loch" },
      { kpi: "Trainer-Performance",   red: "PPM < 1,2 über 8 Spiele",                   amber: "PPM < 1,5 über 8 Spiele",                 why: "Saisonziel in Gefahr" },
    ],
  },
  {
    persona: "CFO",
    icon: Wallet,
    color: "text-sky-600",
    intro: "Der CFO sichert Liquidität, Compliance und finanzielle Steuerbarkeit.",
    triggers: [
      { kpi: "Cash & Runway",         red: "< 3 Monate",                                amber: "< 6 Monate (UEFA-Ziel)",                  why: "Insolvenz-Risiko" },
      { kpi: "Personalkostenquote",   red: "> 70% vom Umsatz",                          amber: "> 65% (UEFA Squad Cost Rule ab 2025)",    why: "Sportstrafen + Lizenz" },
      { kpi: "Offene Forderungen",    red: "> 30% > 60 Tage überfällig",                amber: "> 15% > 60 Tage",                         why: "Cash-Flow-Risiko" },
      { kpi: "Sponsoring-Pipeline",   red: "Hauptsponsor < 12 Monate ungeklärt",        amber: "> 1 Sub-Sponsor < 6 Monate offen",        why: "Umsatzlücke Folgesaison" },
      { kpi: "Transfer-ROI",          red: "Negativ über 12-Monats-Rolling",            amber: "< Liga-Mittel",                           why: "Wirtschaftlichkeit verschlechtert sich" },
      { kpi: "Steuern / Audit",       red: "Offener Befund oder Nachzahlung > 5 Mio €", amber: "Audit-Termin < 8 Wochen",                 why: "Strafzahlungen, Image" },
      { kpi: "Währungs-/Zins-Risiko", red: "Offene FX-Position > 10 Mio € unhedged",    amber: "Zins-Anpassung > 100bp anstehend",        why: "GuV-Belastung" },
    ],
  },
];

export const Route = createFileRoute("/briefing-triggers")({
  head: () => ({
    meta: [
      { title: "Briefing-Trigger — FC Bayern OS" },
      { name: "description", content: "Vollständige Liste aller Ampel-Auslöser pro Persona für das Monday Briefing." },
    ],
  }),
  component: BriefingTriggersPage,
});

function BriefingTriggersPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <Link to="/cockpit" className="text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1 mb-2">
            <ArrowLeft className="h-3 w-3" /> Zurück zum Cockpit
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">Briefing-Trigger</h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
            Welche KPIs lösen welche Ampel-Farbe aus? Diese Liste dokumentiert die Regeln, die die KPI-Engine
            automatisch prüft, sobald Live-Daten angebunden sind.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-emerald-500/30 bg-emerald-500/5 text-emerald-700 font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> GRÜN OK
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-amber-500/30 bg-amber-500/5 text-amber-700 font-medium">
            <span className="h-2 w-2 rounded-full bg-amber-500" /> GELB Beobachten
          </span>
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-rose-500/30 bg-rose-500/5 text-rose-700 font-medium">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> ROT Handeln
          </span>
        </div>
      </div>

      {sections.map(section => {
        const Icon = section.icon;
        return (
          <div key={section.persona} className="rounded-xl border border-border bg-surface overflow-hidden">
            <div className="border-b border-border p-4 flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-surface-muted flex items-center justify-center shrink-0">
                <Icon className={`h-5 w-5 ${section.color}`} />
              </div>
              <div>
                <div className="text-base font-semibold">{section.persona}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{section.intro}</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-muted/50 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2 font-medium">KPI</th>
                    <th className="text-left px-4 py-2 font-medium">🔴 ROT-Schwelle</th>
                    <th className="text-left px-4 py-2 font-medium">🟡 GELB-Schwelle</th>
                    <th className="text-left px-4 py-2 font-medium">Warum kritisch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {section.triggers.map(t => (
                    <tr key={t.kpi} className="hover:bg-surface-muted/30">
                      <td className="px-4 py-3 font-medium">{t.kpi}</td>
                      <td className="px-4 py-3 text-rose-700">{t.red}</td>
                      <td className="px-4 py-3 text-amber-700">{t.amber}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      <div className="rounded-lg border border-border bg-surface-muted/30 p-4 flex items-start gap-3">
        <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
        <div className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Demo-Mode:</span> Schwellen sind Vorschlagswerte aus Branchen-Benchmarks
          (UEFA FFP, DFL-Lizenzierungsordnung, Deloitte Football Money League). Bei Live-Anbindung an die KPI-Engine
          werden die Regeln pro Verein konfigurierbar.
        </div>
      </div>
    </div>
  );
}

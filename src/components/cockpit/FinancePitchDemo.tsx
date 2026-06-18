import { SectionCard } from "@/components/shared/Primitives";
import {
  ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { ShieldCheck, TrendingUp, Wallet, AlertTriangle, Eye, FileCheck } from "lucide-react";

// Statische Demo-Daten — bewusst KEIN Supabase-Call, damit der Pitch immer "funktioniert"
const DEMO_MONTHS = [
  { month: "2025-01", Umsatz: 68, Personal: 41, EBITDA: 12, Cash: 95 },
  { month: "2025-02", Umsatz: 71, Personal: 41, EBITDA: 14, Cash: 102 },
  { month: "2025-03", Umsatz: 64, Personal: 42, EBITDA: 8,  Cash: 99 },
  { month: "2025-04", Umsatz: 73, Personal: 42, EBITDA: 16, Cash: 108 },
  { month: "2025-05", Umsatz: 69, Personal: 43, EBITDA: 11, Cash: 113 },
  { month: "2025-06", Umsatz: 82, Personal: 43, EBITDA: 22, Cash: 128 },
];

export function FinancePitchDemo() {
  return (
    <SectionCard
      title="Pitch-Demo — was der Owner hier sieht"
      actions={
        <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
          Demo-Modus
        </span>
      }
    >
      {/* Mini-KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        <DemoTile label="Umsatz (LTM)" value="427 M€" hint="+8,2 % YoY" />
        <DemoTile label="Personalkostenquote" value="61 %" hint="UEFA-Ziel < 70 %" tone="good" />
        <DemoTile label="Liquiditäts-Runway" value="14 M" hint="Cash 128 M€" tone="good" />
        <DemoTile label="UEFA FFP" value="compliant" hint="Squad-Cost 61 %" tone="good" />
      </div>

      {/* Mini-Chart */}
      <div className="rounded-md border border-border bg-card p-3 mb-4">
        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
          Monatsverlauf (Demo, in M€)
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={DEMO_MONTHS} margin={{ left: 0, right: 10, top: 5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Umsatz" fill="hsl(var(--primary))" />
              <Bar dataKey="Personal" fill="hsl(var(--muted-foreground))" />
              <Line type="monotone" dataKey="EBITDA" stroke="hsl(142 70% 40%)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Cash" stroke="hsl(45 90% 50%)" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Owner-Mehrwert */}
      <div className="rounded-md border border-primary/20 bg-primary/5 p-3 mb-3">
        <div className="text-xs uppercase tracking-wide text-primary font-medium mb-2">
          Was der Owner davon hat
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
          <ValueRow icon={<Eye className="h-4 w-4" />}
            title="Eine Wahrheit statt fünf Excels"
            desc="Sport-, Finanz- und Aufsichtsrats-Sicht greifen auf dieselben Monatswerte zu — Diskussionen drehen sich um Entscheidungen, nicht um Zahlen-Abgleich." />
          <ValueRow icon={<ShieldCheck className="h-4 w-4" />}
            title="UEFA-FFP jederzeit lizenzfähig"
            desc="Squad-Cost-Ratio mit Historie und 70 %-Schwelle. Kein Last-Minute-Stress vor der Lizenzierung." />
          <ValueRow icon={<Wallet className="h-4 w-4" />}
            title="Cash-Runway in Monaten, nicht in Quartalen"
            desc="Burn-Rate und Cash automatisch — Owner weiß sofort, wie lange das Polster bei aktueller Kostenstruktur reicht." />
          <ValueRow icon={<TrendingUp className="h-4 w-4" />}
            title="Bankfähige KPIs auf Knopfdruck"
            desc="EBITDA-Marge und Net-Debt/EBITDA für Kreditgespräche, Sponsoren-Pitches und Investoren-Updates — ohne CFO-Lauf." />
          <ValueRow icon={<AlertTriangle className="h-4 w-4" />}
            title="Frühwarnsystem"
            desc="Finanz-News (Sponsoren, FFP-Urteile, Bilanzpressemeldungen) erscheinen automatisch — bevor die Bild-Schlagzeile kommt." />
          <ValueRow icon={<FileCheck className="h-4 w-4" />}
            title="Audit-Spur eingebaut"
            desc="Jeder Monatswert und jeder FFP-Snapshot ist datiert, nachvollziehbar, unveränderlich — DSGVO- und WP-konform." />
        </div>
      </div>

      <div className="text-[11px] text-muted-foreground leading-snug">
        <strong>So lesen Sie diesen Tab:</strong> Oben die Kennzahlen, die jeder Vorstand morgens checkt
        (Umsatz, Personalquote, Runway, FFP). Mitte: 6-Monats-Trend Umsatz vs. Personalkosten — die einzige
        Linie, die wirklich zählt, weil hier 80 % der Lizenz-Risiken entstehen. Unten: Owner-Mehrwert in
        Klartext. In echt befüllt sich alles aus <code>finance_monthly</code>, <code>ffp_snapshots</code> und
        dem täglichen News-Sync — manuell über „+ Monat" oder später per DATEV/SAP-API.
      </div>
    </SectionCard>
  );
}

function DemoTile({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "good" | "bad" }) {
  const t = tone === "good" ? "border-emerald-500/30" : tone === "bad" ? "border-rose-500/30" : "border-border";
  return (
    <div className={`rounded-md border bg-card px-3 py-2 ${t}`}>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
      {hint && <div className="text-[10px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function ValueRow({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex gap-2">
      <div className="mt-0.5 text-primary shrink-0">{icon}</div>
      <div>
        <div className="text-sm font-medium leading-tight">{title}</div>
        <div className="text-[11px] text-muted-foreground leading-snug">{desc}</div>
      </div>
    </div>
  );
}

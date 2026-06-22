import { Crown, Trophy, Wallet } from "lucide-react";

export type Persona = "president" | "sportdirector" | "cfo";
export type Ampel = "green" | "amber" | "red";

export type BriefingPoint = {
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "flat";
  tone: "good" | "ok" | "warn";
  hint: string;
};

export type Briefing = {
  ampel: Ampel;
  headline: string;
  points: BriefingPoint[];
};

export const personas: Record<Persona, { label: string; icon: typeof Crown }> = {
  president: { label: "Präsident / Owner", icon: Crown },
  sportdirector: { label: "Sportdirektor", icon: Trophy },
  cfo: { label: "CFO", icon: Wallet },
};

export const briefings: Record<Persona, Briefing> = {
  president: {
    ampel: "green",
    headline: "Woche startet stabil — keine roten Risiken",
    points: [
      { label: "Cash-Position",       value: "+2,1 Mio €", delta: "+340k vs. Vorwoche", trend: "up",   tone: "good", hint: "Runway: 8,4 Monate — UEFA-Ziel erreicht" },
      { label: "Sportliche Lage",     value: "2:1 vs RBL", delta: "Platz 2, −1 Punkt",  trend: "flat", tone: "ok",   hint: "xG 2.4 — verdienter Sieg" },
      { label: "Verträge < 6 Monate", value: "3 offen",    delta: "1 neu diese Woche",  trend: "down", tone: "warn", hint: "Upamecano, Davies, Müller" },
      { label: "Marken-Sentiment",    value: "+18%",       delta: "Engagement-Spike",   trend: "up",   tone: "good", hint: "2 virale Posts, 0 Krisen" },
      { label: "DFL-Lizenz-Status",   value: "100% bereit", delta: "Nächster Stichtag: 15. März", trend: "flat", tone: "good", hint: "Alle Dokumente aktuell" },
    ],
  },
  sportdirector: {
    ampel: "red",
    headline: "Upamecano-Vertrag läuft aus — Marktwert-Verlust droht",
    points: [
      { label: "Verträge < 6 Monate",  value: "Upamecano",       delta: "Auslauf 30.06., kein Angebot raus", trend: "down", tone: "warn", hint: "Marktwert: 60 Mio € → bei Ablöse 0 € verloren" },
      { label: "Verletzungslage",      value: "3 out / 2 doubt", delta: "Davies + Kim ausgefallen",          trend: "down", tone: "warn", hint: "RTP Davies: 4 Wochen, Kim: 2 Wochen" },
      { label: "Kader-Auslastung",     value: "78%",             delta: "−6% vs. Soll",                       trend: "down", tone: "warn", hint: "IV-Position kritisch unterbesetzt" },
      { label: "Transferziele aktiv",  value: "7",               delta: "+2 neue Scouts-Hits",                trend: "up",   tone: "good", hint: "Budget: 35 Mio € frei" },
      { label: "Trainingslast (ACWR)", value: "1,34",            delta: "Grenzwert überschritten",            trend: "up",   tone: "warn", hint: "Verletzungsrisiko erhöht — Last reduzieren" },
    ],
  },
  cfo: {
    ampel: "amber",
    headline: "Liquidität ok — 2 überfällige Forderungen auf Watchlist",
    points: [
      { label: "Cash & Runway",           value: "8,4 Mo",   delta: "+0,3 Mo vs. Vorwoche", trend: "up",   tone: "good", hint: "Über UEFA-FFP-Ziel (6 Mo)" },
      { label: "Offene Forderungen",      value: "4,2 Mio €", delta: "2 Posten > 60 Tage",   trend: "down", tone: "warn", hint: "Sponsoring-Tranche überfällig" },
      { label: "Personalkostenquote",     value: "63%",       delta: "Ziel: < 65%",          trend: "flat", tone: "ok",   hint: "Innerhalb UEFA-Squad-Cost-Rule" },
      { label: "Transfer-ROI (rolling)",  value: "+18%",      delta: "12-Monats-Schnitt",    trend: "up",   tone: "good", hint: "Über Liga-Mittel (+11%)" },
      { label: "DFL-Lizenz-Forecast",     value: "PASS",      delta: "Nächste Prüfung Q1",   trend: "flat", tone: "good", hint: "Eigenkapital ausreichend" },
    ],
  },
};

export const ampelStyle: Record<Ampel, { dot: string; bg: string; border: string; text: string; label: string }> = {
  green: { dot: "bg-emerald-500", bg: "bg-emerald-500/5",  border: "border-emerald-500/30", text: "text-emerald-700", label: "GRÜN" },
  amber: { dot: "bg-amber-500",   bg: "bg-amber-500/5",    border: "border-amber-500/30",   text: "text-amber-700",   label: "GELB" },
  red:   { dot: "bg-rose-500",    bg: "bg-rose-500/5",     border: "border-rose-500/30",    text: "text-rose-700",    label: "ROT"  },
};

export const toneStyle: Record<"good" | "ok" | "warn", string> = {
  good: "border-emerald-500/30 bg-emerald-500/5",
  ok:   "border-amber-500/30 bg-amber-500/5",
  warn: "border-rose-500/30 bg-rose-500/5",
};

export function getWeekNumber(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

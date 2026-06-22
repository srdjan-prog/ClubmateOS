import { useState } from "react";
import {
  CalendarDays, Download, ChevronDown, X, Crown,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle2,
} from "lucide-react";
import {
  personas, briefings, ampelStyle, toneStyle, getWeekNumber,
  type Persona, type Briefing,
} from "@/lib/briefing-data";
import { useBriefing } from "@/lib/briefing-context";

export function MondayBriefingBar() {
  const { persona, setPersona } = useBriefing();
  const [open, setOpen] = useState(false);
  const [personaOpen, setPersonaOpen] = useState(false);

  const data = briefings[persona];
  const PersonaIcon = personas[persona].icon;
  const ampel = ampelStyle[data.ampel];

  const week = `KW ${getWeekNumber(new Date())}`;

  function handlePdf() {
    setOpen(true);
    setTimeout(() => window.print(), 350);
  }

  return (
    <>
      <div className="flex flex-wrap items-stretch gap-2 mb-4 print:hidden">
        <div className="relative">
          <button
            onClick={() => setPersonaOpen(v => !v)}
            className="h-10 px-3 rounded-lg border border-border bg-surface hover:border-primary/40 flex items-center gap-2 text-sm transition"
          >
            <PersonaIcon className="h-4 w-4 text-primary" />
            <span className="font-medium">{personas[persona].label}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          {personaOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setPersonaOpen(false)} />
              <div className="absolute left-0 top-11 z-40 w-56 rounded-lg border border-border bg-popover shadow-elevated p-1">
                {(Object.keys(personas) as Persona[]).map(key => {
                  const P = personas[key];
                  const Icon = P.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => { setPersona(key); setPersonaOpen(false); }}
                      className={`w-full text-left px-2.5 py-2 rounded-md flex items-center gap-2 text-sm hover:bg-surface-muted transition ${persona === key ? "bg-surface-muted" : ""}`}
                    >
                      <Icon className="h-4 w-4 text-primary" />
                      {P.label}
                      {persona === key && <CheckCircle2 className="h-3.5 w-3.5 ml-auto text-primary" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(true)}
          className="h-10 px-4 rounded-lg bg-primary text-primary-foreground hover:opacity-90 flex items-center gap-2 text-sm font-medium shadow-elevated transition"
        >
          <CalendarDays className="h-4 w-4" />
          Monday Briefing
          <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-white/20 tabular-nums">{week}</span>
        </button>

        <button
          onClick={handlePdf}
          className="h-10 px-3 rounded-lg border border-border bg-surface hover:border-primary/40 flex items-center gap-2 text-sm transition ml-auto"
        >
          <Download className="h-4 w-4" />
          PDF Wochenbericht
        </button>
      </div>

      <div className={`rounded-lg border ${ampel.border} ${ampel.bg} p-3 mb-4 flex items-center gap-3 print:hidden`}>
        <div className={`h-3 w-3 rounded-full ${ampel.dot} animate-pulse`} />
        <div className={`text-xs font-bold ${ampel.text}`}>{ampel.label}</div>
        <div className="text-sm flex-1">{data.headline}</div>
        <button onClick={() => setOpen(true)} className="text-xs text-primary hover:underline shrink-0">
          Details →
        </button>
      </div>

      {open && (
        <BriefingModal
          persona={persona}
          data={data}
          ampel={ampel}
          PersonaIcon={PersonaIcon}
          week={week}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function BriefingModal({
  persona, data, ampel, PersonaIcon, week, onClose,
}: {
  persona: Persona;
  data: Briefing;
  ampel: typeof ampelStyle[keyof typeof ampelStyle];
  PersonaIcon: typeof Crown;
  week: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0 print:block">
      <div className="absolute inset-0 bg-black/50 print:hidden" onClick={onClose} />
      <div className="relative bg-background rounded-xl border border-border shadow-elevated max-w-3xl w-full max-h-[90vh] overflow-auto print:max-w-none print:max-h-none print:shadow-none print:border-0 print:rounded-none">
        <div className="sticky top-0 bg-background border-b border-border p-5 flex items-start gap-3 print:static">
          <div className={`h-12 w-12 rounded-lg ${ampel.bg} ${ampel.border} border flex items-center justify-center shrink-0`}>
            <div className={`h-3 w-3 rounded-full ${ampel.dot}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wide text-muted-foreground">
              <CalendarDays className="h-3 w-3" /> Monday Briefing · {week} · {new Date().toLocaleDateString("de-DE")}
            </div>
            <h2 className="text-xl font-semibold mt-0.5">Wochenstart-Bericht</h2>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
              <PersonaIcon className="h-3.5 w-3.5" />
              Sicht: {personas[persona].label}
            </div>
            <div className={`mt-2 text-sm font-medium ${ampel.text}`}>{data.headline}</div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-md hover:bg-surface-muted flex items-center justify-center print:hidden"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {data.points.map((p, i) => {
            const TrendIcon = p.trend === "up" ? TrendingUp : p.trend === "down" ? TrendingDown : CheckCircle2;
            const trendColor = p.tone === "good" ? "text-emerald-600" : p.tone === "warn" ? "text-rose-600" : "text-amber-600";
            return (
              <div key={i} className={`rounded-lg border p-4 ${toneStyle[p.tone]}`}>
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-background border border-border flex items-center justify-center text-sm font-bold tabular-nums shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="text-sm font-semibold">{p.label}</div>
                      <div className={`flex items-center gap-1 text-xs ${trendColor}`}>
                        <TrendIcon className="h-3.5 w-3.5" />
                        {p.delta}
                      </div>
                    </div>
                    <div className="text-2xl font-semibold mt-1 tabular-nums">{p.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{p.hint}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-border p-4 flex items-center justify-between gap-3 print:hidden">
          <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            <AlertTriangle className="h-3 w-3" />
            Demo-Daten · Bei Cloud-Anbindung live aus KPI-Engine
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="h-9 px-3 rounded-lg border border-border bg-surface hover:border-primary/40 flex items-center gap-2 text-sm transition"
            >
              <Download className="h-4 w-4" /> Als PDF drucken
            </button>
            <button
              onClick={onClose}
              className="h-9 px-4 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-sm font-medium transition"
            >
              Schließen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

type Light = "red" | "orange" | "yellow" | "green";

interface Phase {
  key: string;
  title: string;
  range: string;
  goals: string[];
}

const DEFAULT_PHASES: Phase[] = [
  { key: "p1", title: "Phase 1 · Akut", range: "Woche 0–2", goals: ["Schmerz- & Schwellungs­kontrolle", "Schutz der Struktur", "Sanfte Mobilisation"] },
  { key: "p2", title: "Phase 2 · Aufbau", range: "Woche 2–6", goals: ["ROM wiederherstellen", "Neuromuskuläre Aktivierung", "Isometrische Kraft"] },
  { key: "p3", title: "Phase 3 · Belastung", range: "Woche 6–14", goals: ["Kraft & Hypertrophie", "Propriozeption", "Lauf-ABC"] },
  { key: "p4", title: "Phase 4 · Return-to-Play", range: "Woche 14+", goals: ["Sport-spezifische Belastung", "Change-of-Direction", "Vollkontakt-Freigabe"] },
];

const LIGHT_ORDER: Light[] = ["red", "orange", "yellow", "green"];

const LIGHT_META: Record<Light, { label: string; cls: string; ring: string; text: string }> = {
  red:    { label: "Nicht freigegeben", cls: "bg-rose-500",   ring: "ring-rose-500/60",   text: "text-rose-300" },
  orange: { label: "Eingeschränkt",     cls: "bg-orange-500", ring: "ring-orange-500/60", text: "text-orange-300" },
  yellow: { label: "Teilbelastung",     cls: "bg-amber-400",  ring: "ring-amber-400/60",  text: "text-amber-300" },
  green:  { label: "Freigegeben",       cls: "bg-emerald-500",ring: "ring-emerald-500/60",text: "text-emerald-300" },
};

export function RehabPhases({ caseId }: { caseId: string }) {
  // Per case state — keyed so switching injuries doesn't bleed values
  const [lights, setLights] = useState<Record<string, Light>>({
    [`${caseId}:p1`]: "green",
    [`${caseId}:p2`]: "yellow",
    [`${caseId}:p3`]: "orange",
    [`${caseId}:p4`]: "red",
  });
  const [notes, setNotes] = useState<Record<string, string>>({});

  const get = (k: string): Light => lights[`${caseId}:${k}`] ?? "red";
  const setLight = (k: string, v: Light) => setLights(s => ({ ...s, [`${caseId}:${k}`]: v }));
  const note = (k: string) => notes[`${caseId}:${k}`] ?? "";
  const setNote = (k: string, v: string) => setNotes(s => ({ ...s, [`${caseId}:${k}`]: v }));

  return (
    <div className="mt-6">
      <div className="flex items-end justify-between mb-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Rehab-Phasen</div>
          <div className="text-sm text-foreground/80">4-Phasen-Plan mit Ampelsystem · Physio & Reha-Coach</div>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          {LIGHT_ORDER.map(l => (
            <span key={l} className="inline-flex items-center gap-1.5">
              <span className={cn("h-2 w-2 rounded-full", LIGHT_META[l].cls)} /> {LIGHT_META[l].label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {DEFAULT_PHASES.map((phase, idx) => {
          const status = get(phase.key);
          const meta = LIGHT_META[status];
          return (
            <div key={phase.key} className={cn("rounded-xl border bg-surface p-4 transition", "border-border", `hover:${meta.ring}`)}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Phase {idx + 1}</div>
                  <div className="text-sm font-semibold">{phase.title.replace(/^Phase \d+ · /, "")}</div>
                  <div className="text-[11px] text-muted-foreground">{phase.range}</div>
                </div>
                <TrafficLight value={status} />
              </div>

              <ul className="mt-3 space-y-1">
                {phase.goals.map(g => (
                  <li key={g} className="flex items-start gap-1.5 text-xs text-foreground/85">
                    <Check className="h-3 w-3 mt-0.5 text-muted-foreground shrink-0" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3">
                <div className="flex items-center gap-1.5">
                  {LIGHT_ORDER.map(l => (
                    <button
                      key={l}
                      onClick={() => setLight(phase.key, l)}
                      title={LIGHT_META[l].label}
                      className={cn(
                        "h-5 w-5 rounded-full transition ring-offset-2 ring-offset-surface",
                        LIGHT_META[l].cls,
                        status === l ? cn("ring-2", LIGHT_META[l].ring, "scale-110") : "opacity-40 hover:opacity-80",
                      )}
                    />
                  ))}
                  <span className={cn("ml-2 text-[11px] font-medium", meta.text)}>{meta.label}</span>
                </div>
              </div>

              <textarea
                value={note(phase.key)}
                onChange={e => setNote(phase.key, e.target.value)}
                placeholder="Eintrag Physio / Reha-Coach…"
                className="mt-3 w-full text-xs bg-surface-muted/60 rounded-md px-2 py-1.5 outline-none focus:ring-1 focus:ring-primary min-h-[54px]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TrafficLight({ value }: { value: Light }) {
  return (
    <div className="flex flex-col items-center gap-1 p-1.5 rounded-md bg-black/30 border border-white/5">
      {LIGHT_ORDER.slice().reverse().map(l => (
        <span
          key={l}
          className={cn(
            "h-2.5 w-2.5 rounded-full transition",
            LIGHT_META[l].cls,
            value === l ? "opacity-100 shadow-[0_0_8px_currentColor]" : "opacity-25",
          )}
        />
      ))}
    </div>
  );
}

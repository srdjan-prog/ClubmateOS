import anatomy from "@/assets/anatomy-body.png";
import { cn } from "@/lib/utils";

export type AmpelStatus = "green" | "yellow" | "orange" | "red";

export const AMPEL_META: Record<AmpelStatus, { label: string; bg: string; text: string; ring: string; glow: string }> = {
  green:  { label: "Voll belastbar",  bg: "bg-emerald-400", text: "text-emerald-300", ring: "ring-emerald-400", glow: "0 0 18px rgba(52,211,153,0.85)" },
  yellow: { label: "Teilbelastbar",   bg: "bg-yellow-400",  text: "text-yellow-300",  ring: "ring-yellow-400",  glow: "0 0 18px rgba(250,204,21,0.85)" },
  orange: { label: "Kraftraum",       bg: "bg-orange-400",  text: "text-orange-300",  ring: "ring-orange-400",  glow: "0 0 18px rgba(251,146,60,0.85)" },
  red:    { label: "Nicht aktiv",     bg: "bg-rose-500",    text: "text-rose-300",    ring: "ring-rose-500",    glow: "0 0 18px rgba(244,63,94,0.85)" },
};

interface Marker { x: number; y: number; severity?: "low" | "medium" | "high" | "critical"; label?: string }

/**
 * High-fidelity anatomical front/back muscle map.
 * Markers use x in [0..2] (0..1 = front, 1..2 = back), y in [0..1].
 */
export function AnatomyBody({ markers = [], className, ampel, onAmpelChange }: { markers?: Marker[]; className?: string; ampel?: AmpelStatus | null; onAmpelChange?: (s: AmpelStatus) => void }) {

  return (
    <div className={cn("w-full rounded-xl overflow-hidden border border-border bg-[#0a1530]", className)}>
      {/* Body image — crop top label band ("Position") and bottom built-in legend so only the figure remains */}
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "1516 / 1056" }}>
        <div className="absolute left-0 right-0" style={{ top: "-10%", aspectRatio: "1516 / 1320" }}>
          <img
            src={anatomy}
            alt="Anatomische Front- und Rückansicht mit Muskel- und Sehnenstruktur"
            className="w-full h-full block select-none pointer-events-none"
          />
          {/* Green health tint — overlays the body so it appears uniformly green */}
          <div
            className="absolute inset-0 pointer-events-none mix-blend-multiply"
            style={{ background: "rgba(16, 185, 129, 0.55)" }}
          />
          <div
            className="absolute inset-0 pointer-events-none mix-blend-screen"
            style={{ background: "rgba(16, 185, 129, 0.18)" }}
          />
          {/* Injury markers */}
          <div className="absolute inset-0">
            {markers.map((m, i) => {
              const left = (m.x / 2) * 100;
              const top = m.y * 100;
              const color =
                m.severity === "critical" ? "bg-rose-500"
                : m.severity === "high" ? "bg-orange-400"
                : m.severity === "medium" ? "bg-yellow-400"
                : "bg-emerald-400";
              return (
                <div key={i} className="absolute" style={{ left: `${left}%`, top: `${top}%`, transform: "translate(-50%,-50%)" }} title={m.label}>
                  <span className={cn("relative block h-3.5 w-3.5 rounded-full ring-2 ring-white/90 shadow-[0_0_18px_rgba(244,63,94,0.8)]", color)} />
                  <span className={cn("absolute inset-0 rounded-full animate-ping opacity-70", color)} />
                  {m.label && (
                    <span className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                      {m.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {/* Ampel-Legende — klickbar, um Tagesstatus zu setzen */}
      <div className="p-3 bg-black/60 border-t border-white/10">
        <div className="text-[11px] uppercase tracking-wider text-white font-semibold mb-2 text-center">
          Medizinischer Status {ampel && <span className={cn("ml-1 normal-case", AMPEL_META[ampel].text)}>· {AMPEL_META[ampel].label}</span>}
        </div>
        <div className="flex h-6 gap-0.5 rounded-full overflow-hidden">
          {(["green","yellow","orange","red"] as AmpelStatus[]).map(s => {
            const active = ampel === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onAmpelChange?.(s)}
                aria-label={AMPEL_META[s].label}
                title={AMPEL_META[s].label}
                className={cn(
                  "flex-1 transition outline-none",
                  AMPEL_META[s].bg,
                  active ? "ring-2 ring-white scale-y-110 shadow-[0_0_14px_rgba(255,255,255,0.45)]" : "opacity-70 hover:opacity-100",
                )}
              />
            );
          })}
        </div>
        <div className="flex mt-1.5">
          <span className="flex-1 text-center text-[9px] text-emerald-300 font-medium">Grün · voll</span>
          <span className="flex-1 text-center text-[9px] text-yellow-300 font-medium">Gelb · teil</span>
          <span className="flex-1 text-center text-[9px] text-orange-300 font-medium">Orange · Kraft</span>
          <span className="flex-1 text-center text-[9px] text-rose-300 font-medium">Rot · Pause</span>
        </div>
      </div>
    </div>
  );
}



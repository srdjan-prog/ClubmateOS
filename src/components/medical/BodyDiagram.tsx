import { cn } from "@/lib/utils";

interface Marker { x: number; y: number; severity?: "low" | "medium" | "high"; label?: string }

/** Stylised anatomical front/back silhouettes for injury localisation. */
export function BodyDiagram({ markers = [], className }: { markers?: Marker[]; className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-6 py-4", className)}>
      {(["front", "back"] as const).map(view => (
        <div key={view} className="relative">
          <Silhouette />
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-wider text-muted-foreground">
            {view}
          </div>
          {markers.filter(m => (view === "front" ? m.x < 1 : m.x >= 1)).map((m, i) => {
            const x = view === "front" ? m.x * 100 : (m.x - 1) * 100;
            const sevColor = m.severity === "high" ? "bg-rose-500" : m.severity === "medium" ? "bg-amber-400" : "bg-sky-400";
            return (
              <div key={i} className="absolute" style={{ left: `${x}%`, top: `${m.y * 100}%`, transform: "translate(-50%,-50%)" }} title={m.label}>
                <span className={cn("block h-3 w-3 rounded-full ring-2 ring-background", sevColor)} />
                <span className={cn("absolute inset-0 rounded-full animate-ping opacity-60", sevColor)} />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Silhouette() {
  return (
    <svg viewBox="0 0 100 220" className="h-64 w-auto text-muted-foreground/40" fill="currentColor" aria-hidden>
      {/* Head */}
      <ellipse cx="50" cy="18" rx="11" ry="13" />
      {/* Neck */}
      <rect x="46" y="30" width="8" height="6" />
      {/* Torso */}
      <path d="M30,38 L70,38 L74,52 L72,98 L62,108 L38,108 L28,98 L26,52 Z" />
      {/* Shoulders rounding */}
      <circle cx="28" cy="42" r="6" />
      <circle cx="72" cy="42" r="6" />
      {/* Arms */}
      <path d="M22,46 L18,98 L24,100 L28,52 Z" />
      <path d="M78,46 L82,98 L76,100 L72,52 Z" />
      {/* Forearms */}
      <path d="M18,98 L14,150 L20,152 L24,100 Z" />
      <path d="M82,98 L86,150 L80,152 L76,100 Z" />
      {/* Hips */}
      <path d="M32,108 L68,108 L70,122 L30,122 Z" />
      {/* Legs */}
      <path d="M34,122 L32,180 L40,182 L44,122 Z" />
      <path d="M66,122 L68,180 L60,182 L56,122 Z" />
      {/* Shins */}
      <path d="M32,180 L30,212 L38,214 L40,182 Z" />
      <path d="M68,180 L70,212 L62,214 L60,182 Z" />
    </svg>
  );
}

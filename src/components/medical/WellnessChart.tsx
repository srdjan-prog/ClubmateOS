import { useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePlayerWellnessRange } from "@/lib/wellness-history";

const DAYS = 14;

export function WellnessChart({ playerId, playerName }: { playerId: string; playerName: string }) {
  // offset in 14-day windows back from "today". 0 = window ending today.
  const [offset, setOffset] = useState(0);

  const end = new Date();
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() - offset * DAYS);
  const start = new Date(end);
  start.setDate(end.getDate() - (DAYS - 1));

  const data = usePlayerWellnessRange(playerId, start, DAYS);

  const fmt = (d: Date) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });

  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
            Verlauf · {playerName}
          </div>
          <div className="text-xs text-muted-foreground tabular-nums">
            {fmt(start)} – {fmt(end)} {offset === 0 && "· aktuell"}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setOffset(o => o + 1)}
            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground"
            aria-label="Frühere 2 Wochen"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setOffset(o => Math.max(0, o - 1))}
            disabled={offset === 0}
            className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
            aria-label="Spätere 2 Wochen"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
            <XAxis dataKey="label" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
            <YAxis domain={[1, 10]} ticks={[1, 3, 5, 7, 10]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 6,
                fontSize: 12,
              }}
              labelStyle={{ color: "hsl(var(--foreground))" }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="feeling" name="Wohlbefinden" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} connectNulls />
            <Line type="monotone" dataKey="soreness" name="Muskelkater / Schmerz" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} connectNulls />
            <Line type="monotone" dataKey="sleep" name="Schlafqualität" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

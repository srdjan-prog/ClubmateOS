import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SectionCard } from "@/components/shared/Primitives";
import { fetchFussballTeam, type FussballTeamData } from "@/lib/fussball-de.functions";
import { FCB_TEAMS } from "@/lib/fussball-de.config";
import { RefreshCw, ExternalLink, AlertCircle } from "lucide-react";

function scoreClass(sh: number | null, sa: number | null, isHome: boolean) {
  if (sh === null || sa === null) return "bg-muted text-muted-foreground border-border";
  const us = isHome ? sh : sa;
  const them = isHome ? sa : sh;
  if (us > them) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (us < them) return "bg-rose-100 text-rose-800 border-rose-200";
  return "bg-amber-100 text-amber-800 border-amber-200";
}

export function BundesligaLiveResults() {
  const fetchTeam = useServerFn(fetchFussballTeam);
  const [activeKey, setActiveKey] = useState<string>(FCB_TEAMS[0].key);
  const [data, setData] = useState<FussballTeamData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchTeam({ data: { teamKey: activeKey } })
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((e) => {
        if (!cancelled)
          setData({
            teamKey: activeKey,
            teamLabel: FCB_TEAMS.find((t) => t.key === activeKey)?.label ?? activeKey,
            competition: "",
            configured: false,
            fetchedAt: new Date().toISOString(),
            source: "fussball.de",
            results: [],
            upcoming: [],
            table: [],
            error: e instanceof Error ? e.message : "Fehler beim Laden",
          });
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [activeKey, fetchTeam]);

  const fetchedAt = data?.fetchedAt ? new Date(data.fetchedAt) : null;

  return (
    <SectionCard
      title="Spieltag-Ergebnisse & Tabellen (live)"
      description="Quelle: fussball.de · täglich aktualisiert (00:00 Uhr) · alle FC Bayern Mannschaften"
      actions={
        fetchedAt && (
          <div className="text-[10px] text-muted-foreground flex items-center gap-1">
            <RefreshCw className="h-3 w-3" />
            {fetchedAt.toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}
          </div>
        )
      }
    >
      <div className="flex flex-wrap gap-1.5 mb-4">
        {FCB_TEAMS.map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveKey(t.key)}
            className={`px-2.5 py-1 rounded-md text-xs border transition ${
              activeKey === t.key
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground hover:bg-accent"
            }`}
          >
            {t.label.replace(" (Bundesliga)", "")}
          </button>
        ))}
      </div>

      {loading && (
        <div className="text-xs text-muted-foreground py-6 text-center">Lade Daten…</div>
      )}

      {!loading && data?.error && (
        <div className="flex items-start gap-2 p-3 rounded-md border border-amber-200 bg-amber-50 text-amber-800 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-medium">{data.teamLabel}: {data.error}</div>
            {!data.configured && (
              <div className="mt-1 opacity-80">
                Trage die fussball.de Team-ID in <code className="font-mono">src/lib/fussball-de.config.ts</code> ein.
              </div>
            )}
          </div>
        </div>
      )}

      {!loading && data && !data.error && (
        <div className="space-y-6">
          {/* Oben: letzter Spieltag (nur Profis) ODER letzte Ergebnisse + Tabelle */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {data.lastMatchday ? (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                  Letzter Spieltag · {data.lastMatchday.name}
                </h4>
                <ul className="divide-y divide-border">
                  {data.lastMatchday.matches.map((m, i) => {
                    const isBayernHome = m.home.toLowerCase().includes("bayern");
                    const isBayernAway = m.away.toLowerCase().includes("bayern");
                    const highlight = isBayernHome || isBayernAway;
                    return (
                      <li
                        key={i}
                        className={`py-1.5 flex items-center gap-2 text-xs ${highlight ? "bg-primary/5 -mx-1 px-1 rounded" : ""}`}
                      >
                        <span className="w-12 shrink-0 text-muted-foreground tabular-nums">
                          {new Date(m.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}
                        </span>
                        <span className={`flex-1 truncate text-right ${isBayernHome ? "font-semibold" : ""}`}>
                          {m.home}
                        </span>
                        <span
                          className={`tabular-nums font-semibold px-2 py-0.5 rounded border ${
                            m.scoreHome === null
                              ? "bg-muted text-muted-foreground border-border"
                              : "bg-foreground/5 border-border"
                          }`}
                        >
                          {m.scoreHome ?? "-"}:{m.scoreAway ?? "-"}
                        </span>
                        <span className={`flex-1 truncate ${isBayernAway ? "font-semibold" : ""}`}>
                          {m.away}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                  Letzte Ergebnisse
                </h4>
                {data.results.length === 0 ? (
                  <div className="text-xs text-muted-foreground py-2">Keine Ergebnisse verfügbar.</div>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.results.slice(0, 6).map((m, i) => {
                      const isHome = m.home.toLowerCase().includes("bayern");
                      return (
                        <li key={i} className="py-1.5 flex items-center gap-2 text-xs">
                          <span className="w-12 shrink-0 text-muted-foreground tabular-nums">
                            {new Date(m.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}
                          </span>
                          <span className={`flex-1 truncate text-right ${isHome ? "font-semibold" : ""}`}>{m.home}</span>
                          <span className={`tabular-nums font-semibold px-2 py-0.5 rounded border ${scoreClass(m.scoreHome, m.scoreAway, isHome)}`}>
                            {m.scoreHome}:{m.scoreAway}
                          </span>
                          <span className={`flex-1 truncate ${!isHome ? "font-semibold" : ""}`}>{m.away}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {data.upcoming.length > 0 && (
                  <>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mt-4 mb-2">
                      Anstehend
                    </h4>
                    <ul className="divide-y divide-border">
                      {data.upcoming.slice(0, 4).map((m, i) => {
                        const isHome = m.home.toLowerCase().includes("bayern");
                        return (
                          <li key={i} className="py-1.5 flex items-center gap-2 text-xs">
                            <span className="w-12 shrink-0 text-muted-foreground tabular-nums">
                              {new Date(m.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}
                            </span>
                            <span className={`flex-1 truncate text-right ${isHome ? "font-semibold" : ""}`}>{m.home}</span>
                            <span className="text-muted-foreground text-[10px] px-1">vs</span>
                            <span className={`flex-1 truncate ${!isHome ? "font-semibold" : ""}`}>{m.away}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </div>
            )}

            {/* Tabelle */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                Tabelle · {data.competition}
              </h4>
              {data.table.length === 0 ? (
                <div className="text-xs text-muted-foreground py-2">Keine Tabelle verfügbar.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="text-muted-foreground">
                      <tr className="border-b border-border">
                        <th className="text-left py-1 pr-2">#</th>
                        <th className="text-left py-1 pr-2">Team</th>
                        <th className="text-right py-1 px-1 tabular-nums">Sp</th>
                        <th className="text-right py-1 px-1 tabular-nums">Tore</th>
                        <th className="text-right py-1 px-1 tabular-nums">+/-</th>
                        <th className="text-right py-1 pl-1 tabular-nums">Pkt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.table.map((r) => (
                        <tr
                          key={r.rank}
                          className={`border-b border-border/50 ${r.isUs ? "bg-primary/10 font-semibold" : ""}`}
                        >
                          <td className="py-1 pr-2 tabular-nums">{r.rank}</td>
                          <td className="py-1 pr-2 truncate max-w-[180px]">{r.team}</td>
                          <td className="py-1 px-1 text-right tabular-nums">{r.played}</td>
                          <td className="py-1 px-1 text-right tabular-nums">{r.goals}</td>
                          <td className="py-1 px-1 text-right tabular-nums">{r.diff}</td>
                          <td className="py-1 pl-1 text-right tabular-nums font-semibold">{r.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Bayern letzte Ergebnisse — nur unter Profis, wenn Spieltag gezeigt wird */}
          {data.lastMatchday && data.results.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                Letzte Ergebnisse FC Bayern München
              </h4>
              <ul className="divide-y divide-border">
                {data.results.slice(0, 6).map((m, i) => {
                  const isHome = m.home.toLowerCase().includes("bayern");
                  return (
                    <li key={i} className="py-1.5 flex items-center gap-2 text-xs">
                      <span className="w-16 shrink-0 text-muted-foreground tabular-nums">
                        {new Date(m.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" })}
                      </span>
                      <span className={`flex-1 truncate text-right ${isHome ? "font-semibold" : ""}`}>{m.home}</span>
                      <span className={`tabular-nums font-semibold px-2 py-0.5 rounded border ${scoreClass(m.scoreHome, m.scoreAway, isHome)}`}>
                        {m.scoreHome}:{m.scoreAway}
                      </span>
                      <span className={`flex-1 truncate ${!isHome ? "font-semibold" : ""}`}>{m.away}</span>
                    </li>
                  );
                })}
              </ul>
              {data.upcoming.length > 0 && (
                <>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mt-4 mb-2">
                    Nächste Spiele
                  </h4>
                  <ul className="divide-y divide-border">
                    {data.upcoming.slice(0, 4).map((m, i) => {
                      const isHome = m.home.toLowerCase().includes("bayern");
                      return (
                        <li key={i} className="py-1.5 flex items-center gap-2 text-xs">
                          <span className="w-16 shrink-0 text-muted-foreground tabular-nums">
                            {new Date(m.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" })}
                          </span>
                          <span className={`flex-1 truncate text-right ${isHome ? "font-semibold" : ""}`}>{m.home}</span>
                          <span className="text-muted-foreground text-[10px] px-1">vs</span>
                          <span className={`flex-1 truncate ${!isHome ? "font-semibold" : ""}`}>{m.away}</span>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground">
        <span>Daten werden täglich um 00:00 Uhr automatisch aktualisiert</span>
        <a
          href="https://www.fussball.de"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          fussball.de <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </SectionCard>
  );
}

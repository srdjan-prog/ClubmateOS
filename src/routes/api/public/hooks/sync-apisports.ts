/**
 * API-Sports Sync — Sportliche Performance
 * Dokumentation: https://www.api-football.com/documentation-v3
 *
 * Reichert vorhandene match_results-Zeilen (oder neue) mit fortgeschrittenen
 * Stats an: Possession, Shots, Shots on Target, Corner, optional xG
 * (xG nur in Pro-Tier verfügbar — wir lesen das Feld defensiv).
 *
 * Bayern: team_id = 157, Bundesliga league_id = 78.
 *
 * Auth: APISPORTS_KEY als Lovable-Cloud-Secret. Wenn nicht gesetzt → 200 mit
 * skipped:true, damit der UI-Button nicht hart fehlschlägt.
 */
import { createFileRoute } from "@tanstack/react-router";

const BASE = "https://v3.football.api-sports.io";
const BAYERN_TEAM_ID = 157;
const BUNDESLIGA = 78;
const CHAMPIONS_LEAGUE = 2;

type FixtureResp = {
  response: Array<{
    fixture: { id: number; date: string; status: { short: string } };
    league: { id: number; name: string; season: number };
    teams: {
      home: { id: number; name: string };
      away: { id: number; name: string };
    };
    goals: { home: number | null; away: number | null };
  }>;
};

type StatItem = { type: string; value: number | string | null };
type StatsResp = {
  response: Array<{ team: { id: number; name: string }; statistics: StatItem[] }>;
};

function parseStat(items: StatItem[], type: string): number | null {
  const it = items.find((s) => s.type.toLowerCase() === type.toLowerCase());
  if (!it || it.value == null) return null;
  if (typeof it.value === "number") return it.value;
  const s = String(it.value).replace("%", "").trim();
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

async function fetchJson<T>(url: string, key: string): Promise<T> {
  const r = await fetch(url, { headers: { "x-apisports-key": key } });
  if (!r.ok) throw new Error(`API-Sports ${r.status} on ${url}`);
  return (await r.json()) as T;
}

async function handler(): Promise<Response> {
  const key = process.env.APISPORTS_KEY;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  if (!key) {
    await supabaseAdmin.from("match_sync_log").insert({
      source: "api-sports",
      status: "skipped",
      items_found: 0,
      items_new: 0,
      error: "APISPORTS_KEY nicht gesetzt",
    });
    return new Response(
      JSON.stringify({
        ok: true,
        skipped: true,
        reason: "APISPORTS_KEY fehlt — bitte als Cloud-Secret hinterlegen",
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  }

  let found = 0;
  let inserted = 0;
  let enriched = 0;
  try {
    const season =
      new Date().getUTCMonth() >= 6
        ? new Date().getUTCFullYear()
        : new Date().getUTCFullYear() - 1;

    // 1) Beendete Fixtures Bayerns für Liga + CL der laufenden Saison ziehen.
    const leagues = [BUNDESLIGA, CHAMPIONS_LEAGUE];
    const fixtures: FixtureResp["response"] = [];
    for (const lg of leagues) {
      const url = `${BASE}/fixtures?team=${BAYERN_TEAM_ID}&league=${lg}&season=${season}&status=FT`;
      const data = await fetchJson<FixtureResp>(url, key);
      fixtures.push(...data.response);
    }
    found = fixtures.length;

    // 2) Pro Fixture: Match-Row upserten + Stats abrufen + anreichern.
    for (const f of fixtures) {
      const isHome = f.teams.home.id === BAYERN_TEAM_ID;
      const opponent = isHome ? f.teams.away.name : f.teams.home.name;
      const gf = (isHome ? f.goals.home : f.goals.away) ?? 0;
      const ga = (isHome ? f.goals.away : f.goals.home) ?? 0;
      const points = gf > ga ? 3 : gf === ga ? 1 : 0;
      const match_date = f.fixture.date.slice(0, 10);
      const competition = f.league.name;

      const baseRow = {
        match_date,
        competition,
        opponent,
        home_away: isHome ? "home" : "away",
        goals_for: gf,
        goals_against: ga,
        points,
        source: "api-sports",
      };

      // Stats holen (eigener Endpoint, kostet 1 Call pro Fixture).
      let xg_for: number | null = null;
      let xg_against: number | null = null;
      let possession_pct: number | null = null;
      let shots: number | null = null;
      let shots_on_target: number | null = null;
      let ppda: number | null = null;

      try {
        const stats = await fetchJson<StatsResp>(
          `${BASE}/fixtures/statistics?fixture=${f.fixture.id}`,
          key,
        );
        const us = stats.response.find((t) => t.team.id === BAYERN_TEAM_ID);
        const them = stats.response.find((t) => t.team.id !== BAYERN_TEAM_ID);
        if (us && them) {
          possession_pct = parseStat(us.statistics, "Ball Possession");
          shots = parseStat(us.statistics, "Total Shots");
          shots_on_target = parseStat(us.statistics, "Shots on Goal");
          // xG nur im Pro-Tier — defensiv lesen
          xg_for = parseStat(us.statistics, "expected_goals");
          xg_against = parseStat(them.statistics, "expected_goals");
          // PPDA-Proxy: gegnerische Pässe / unsere Defensiv-Aktionen
          const oppPasses = parseStat(them.statistics, "Total passes") ?? 0;
          const ourDef =
            (parseStat(us.statistics, "Fouls") ?? 0) +
            // API-Sports liefert keine reinen Tackles/Interceptions — Proxy
            (parseStat(us.statistics, "Goalkeeper Saves") ?? 0) * 0; // placeholder
          if (oppPasses > 0 && ourDef > 0) {
            ppda = Number((oppPasses / ourDef).toFixed(2));
          }
        }
      } catch (err) {
        // Stats sind optional — Fixture trotzdem speichern.
        console.warn("api-sports stats failed", f.fixture.id, err);
      }

      const fullRow = {
        ...baseRow,
        xg_for,
        xg_against,
        possession_pct,
        shots,
        shots_on_target,
        ppda,
      };

      const { data: ins, error } = await supabaseAdmin
        .from("match_results")
        .upsert(fullRow, { onConflict: "match_date,opponent,competition" })
        .select("id");
      if (error) throw error;
      if (ins && ins.length > 0) {
        inserted += 1;
        if (possession_pct != null || shots != null || xg_for != null) enriched += 1;
      }
    }

    await supabaseAdmin.from("match_sync_log").insert({
      source: "api-sports",
      status: "ok",
      items_found: found,
      items_new: inserted,
    });

    return new Response(
      JSON.stringify({ ok: true, found, inserted, enriched, season }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await supabaseAdmin.from("match_sync_log").insert({
      source: "api-sports",
      status: "error",
      items_found: found,
      items_new: inserted,
      error: msg,
    });
    return new Response(JSON.stringify({ ok: false, error: msg }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
}

export const Route = createFileRoute("/api/public/hooks/sync-apisports")({
  server: { handlers: { GET: handler, POST: handler } },
});

import { createFileRoute } from "@tanstack/react-router";

type OlMatch = {
  matchID: number;
  matchDateTime: string;
  team1: { teamId: number; teamName: string };
  team2: { teamId: number; teamName: string };
  matchIsFinished: boolean;
  matchResults: Array<{
    resultName: string;
    pointsTeam1: number;
    pointsTeam2: number;
    resultTypeID: number;
  }>;
};

const BAYERN_NAMES = ["fc bayern", "bayern münchen", "bayern muenchen"];

function isBayern(name: string) {
  const n = name.toLowerCase();
  return BAYERN_NAMES.some((k) => n.includes(k));
}

async function handler(): Promise<Response> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const season = new Date().getUTCMonth() >= 6 ? new Date().getUTCFullYear() : new Date().getUTCFullYear() - 1;

  let found = 0;
  let inserted = 0;
  try {
    const res = await fetch(`https://api.openligadb.de/getmatchdata/bl1/${season}`, {
      headers: { accept: "application/json" },
    });
    if (!res.ok) throw new Error(`OpenLigaDB ${res.status}`);
    const data = (await res.json()) as OlMatch[];
    const bayernMatches = data.filter(
      (m) => m.matchIsFinished && (isBayern(m.team1.teamName) || isBayern(m.team2.teamName)),
    );
    found = bayernMatches.length;

    const rows = bayernMatches.map((m) => {
      const bayernHome = isBayern(m.team1.teamName);
      const opponent = bayernHome ? m.team2.teamName : m.team1.teamName;
      const ft = m.matchResults.find((r) => r.resultTypeID === 2) ?? m.matchResults[m.matchResults.length - 1];
      const gf = bayernHome ? ft?.pointsTeam1 ?? 0 : ft?.pointsTeam2 ?? 0;
      const ga = bayernHome ? ft?.pointsTeam2 ?? 0 : ft?.pointsTeam1 ?? 0;
      const points = gf > ga ? 3 : gf === ga ? 1 : 0;
      return {
        match_date: m.matchDateTime.slice(0, 10),
        competition: "Bundesliga",
        opponent,
        home_away: bayernHome ? "home" : "away",
        goals_for: gf,
        goals_against: ga,
        points,
        source: "openligadb",
      };
    });

    if (rows.length) {
      const { data: ins, error } = await supabaseAdmin
        .from("match_results")
        .upsert(rows, { onConflict: "match_date,opponent,competition", ignoreDuplicates: true })
        .select("id");
      if (error) throw error;
      inserted = ins?.length ?? 0;
    }

    await supabaseAdmin.from("match_sync_log").insert({
      source: "openligadb", status: "ok", items_found: found, items_new: inserted,
    });

    return new Response(JSON.stringify({ ok: true, found, inserted, season }), {
      status: 200, headers: { "content-type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await supabaseAdmin.from("match_sync_log").insert({
      source: "openligadb", status: "error", items_found: found, items_new: inserted, error: msg,
    });
    return new Response(JSON.stringify({ ok: false, error: msg }), {
      status: 500, headers: { "content-type": "application/json" },
    });
  }
}

export const Route = createFileRoute("/api/public/hooks/sync-bundesliga-results")({
  server: { handlers: { GET: handler, POST: handler } },
});

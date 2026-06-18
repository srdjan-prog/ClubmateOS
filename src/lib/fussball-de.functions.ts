import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { FCB_TEAMS, type FcbTeamConfig } from "./fussball-de.config";

export type FussballMatch = {
  date: string; // ISO
  competition: string;
  home: string;
  away: string;
  scoreHome: number | null;
  scoreAway: number | null;
  status: "completed" | "scheduled" | "live";
};

export type FussballTableRow = {
  rank: number;
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goals: string; // "23:11"
  diff: number;
  points: number;
  isUs: boolean;
};

export type FussballTeamData = {
  teamKey: string;
  teamLabel: string;
  competition: string;
  configured: boolean;
  fetchedAt: string;
  source: string;
  results: FussballMatch[];
  upcoming: FussballMatch[];
  table: FussballTableRow[];
  /** Alle Spiele des zuletzt komplett abgeschlossenen Spieltags (Profis). */
  lastMatchday?: { number: number; name: string; matches: FussballMatch[] };
  error?: string;
};

// ----- Cache: gültig bis zur nächsten Mitternacht (Europe/Berlin) -----
const cache = new Map<string, { expiresAt: number; data: FussballTeamData }>();

/** Timestamp der nächsten Mitternacht in Europe/Berlin. */
function nextMidnightBerlin(): number {
  const now = new Date();
  const berlinNow = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const offsetMs = berlinNow.getTime() - now.getTime();
  const next = new Date(berlinNow);
  next.setHours(24, 0, 0, 0);
  return next.getTime() - offsetMs;
}

function stripTags(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&auml;/g, "ä")
    .replace(/&ouml;/g, "ö")
    .replace(/&uuml;/g, "ü")
    .replace(/&Auml;/g, "Ä")
    .replace(/&Ouml;/g, "Ö")
    .replace(/&Uuml;/g, "Ü")
    .replace(/&szlig;/g, "ß")
    .replace(/\s+/g, " ")
    .trim();
}

function parseScore(s: string): [number | null, number | null] {
  const m = s.match(/(\d+)\s*[:\-]\s*(\d+)/);
  if (!m) return [null, null];
  return [Number(m[1]), Number(m[2])];
}

function parseMatchplan(html: string, competition: string): FussballMatch[] {
  const rows: FussballMatch[] = [];
  const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let m: RegExpExecArray | null;
  let lastDate = "";
  while ((m = trRegex.exec(html))) {
    const cells = Array.from(m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)).map((c) =>
      stripTags(c[1]),
    );
    if (cells.length === 0) continue;

    // Header-Row mit Datum: meist eine einzelne Zelle wie "Samstag, 31.05.2025 - 15:30 Uhr"
    const joined = cells.join(" ");
    const dm = joined.match(/(\d{2})\.(\d{2})\.(\d{4})(?:\s*-\s*(\d{1,2}):(\d{2}))?/);
    if (dm) {
      lastDate = `${dm[3]}-${dm[2]}-${dm[1]}T${(dm[4] ?? "15").padStart(2, "0")}:${dm[5] ?? "00"}:00`;
    }

    // Spielzeile: Heim, Gast, Ergebnis
    const teamCells = cells.filter((c) => c && !/^\s*\d{2}\.\d{2}/.test(c));
    const scoreCell = cells.find((c) => /^\s*\d+\s*[:\-]\s*\d+\s*$/.test(c));
    if (teamCells.length < 2) continue;

    // Suche zwei Team-Namen (heuristisch — längste, alphabetische Zellen ohne Doppelpunkte)
    const candidates = teamCells.filter(
      (c) => c.length > 2 && !/^\d+$/.test(c) && !/^[:\-]+$/.test(c),
    );
    if (candidates.length < 2) continue;
    const home = candidates[0];
    const away = candidates[1];
    if (!home || !away) continue;
    if (home === away) continue;

    const [sh, sa] = scoreCell ? parseScore(scoreCell) : [null, null];

    rows.push({
      date: lastDate || new Date().toISOString(),
      competition,
      home,
      away,
      scoreHome: sh,
      scoreAway: sa,
      status: sh !== null ? "completed" : "scheduled",
    });
  }
  return rows;
}

function parseTable(html: string, ourTeam: string): FussballTableRow[] {
  const rows: FussballTableRow[] = [];
  const trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let m: RegExpExecArray | null;
  while ((m = trRegex.exec(html))) {
    const cells = Array.from(m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)).map((c) =>
      stripTags(c[1]),
    );
    if (cells.length < 8) continue;
    const rank = Number(cells[0]);
    if (!Number.isFinite(rank) || rank < 1 || rank > 30) continue;
    const team = cells[1] || cells[2] || "";
    const nums = cells.slice(-7).map((c) => c.trim());
    const played = Number(nums[0]);
    const wins = Number(nums[1]);
    const draws = Number(nums[2]);
    const losses = Number(nums[3]);
    const goals = nums[4];
    const diff = Number(nums[5]);
    const points = Number(nums[6]);
    rows.push({
      rank,
      team,
      played,
      wins,
      draws,
      losses,
      goals,
      diff,
      points,
      isUs: ourTeam ? team.toLowerCase().includes(ourTeam.toLowerCase()) : false,
    });
  }
  return rows;
}

// ---------- openligadb (Profis = Bundesliga, vollautomatisch & live) ----------
async function fetchOpenLigaDB(
  shortcut: string,
  season: string,
  cfg: FcbTeamConfig,
): Promise<FussballTeamData> {
  const base: FussballTeamData = {
    teamKey: cfg.key,
    teamLabel: cfg.label,
    competition: cfg.competition,
    configured: true,
    fetchedAt: new Date().toISOString(),
    source: `openligadb.de · ${shortcut} ${season}/${(Number(season) + 1).toString().slice(-2)}`,
    results: [],
    upcoming: [],
    table: [],
  };
  try {
    const [matchesRes, tableRes] = await Promise.all([
      fetch(`https://api.openligadb.de/getmatchdata/${shortcut}/${season}`),
      fetch(`https://api.openligadb.de/getbltable/${shortcut}/${season}`),
    ]);
    const matches = matchesRes.ok ? await matchesRes.json() : [];
    const table = tableRes.ok ? await tableRes.json() : [];

    const toMatch = (m: any): FussballMatch & { matchday: number; matchdayName: string } => {
      const end =
        (m.matchResults || []).find((r: any) => r.resultTypeID === 2) ||
        (m.matchResults || []).slice(-1)[0];
      const hasScore = m.matchIsFinished && end;
      return {
        date: m.matchDateTime,
        competition: cfg.competition,
        home: m.team1?.teamName ?? "",
        away: m.team2?.teamName ?? "",
        scoreHome: hasScore ? end.pointsTeam1 : null,
        scoreAway: hasScore ? end.pointsTeam2 : null,
        status: hasScore ? "completed" : "scheduled",
        matchday: m.group?.groupOrderID ?? 0,
        matchdayName: m.group?.groupName ?? "",
      };
    };

    const all = (matches as any[]).map(toMatch);

    // Letzter komplett abgeschlossener Spieltag
    const byMd = new Map<number, (FussballMatch & { matchday: number; matchdayName: string })[]>();
    for (const m of all) {
      if (!byMd.has(m.matchday)) byMd.set(m.matchday, []);
      byMd.get(m.matchday)!.push(m);
    }
    const completedMds = Array.from(byMd.entries())
      .filter(([, ms]) => ms.length > 0 && ms.every((x) => x.status === "completed"))
      .sort((a, b) => b[0] - a[0]);
    if (completedMds.length > 0) {
      const [mdNum, mdMatches] = completedMds[0];
      base.lastMatchday = {
        number: mdNum,
        name: mdMatches[0].matchdayName || `${mdNum}. Spieltag`,
        matches: mdMatches
          .map(({ matchday: _md, matchdayName: _mn, ...rest }) => rest)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
      };
    }

    const matchName = cfg.teamMatch.toLowerCase();
    const ours = all.filter(
      (m) =>
        m.home.toLowerCase().includes(matchName) ||
        m.away.toLowerCase().includes(matchName),
    );

    const now = Date.now();
    base.results = ours
      .filter((g) => g.scoreHome !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map(({ matchday: _md, matchdayName: _mn, ...rest }) => rest);
    base.upcoming = ours
      .filter((g) => g.scoreHome === null && new Date(g.date).getTime() >= now - 2 * 60 * 60 * 1000)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(({ matchday: _md, matchdayName: _mn, ...rest }) => rest);

    // Tabelle nach Punkten sortieren und Rang vergeben
    const sorted = [...(table as any[])].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      const adiff = (a.goals ?? 0) - (a.opponentGoals ?? 0);
      const bdiff = (b.goals ?? 0) - (b.opponentGoals ?? 0);
      if (bdiff !== adiff) return bdiff - adiff;
      return (b.goals ?? 0) - (a.goals ?? 0);
    });
    base.table = sorted.map((r: any, i: number): FussballTableRow => ({
      rank: i + 1,
      team: r.teamName,
      played: r.matches ?? 0,
      wins: r.won ?? 0,
      draws: r.draw ?? 0,
      losses: r.lost ?? 0,
      goals: `${r.goals ?? 0}:${r.opponentGoals ?? 0}`,
      diff: (r.goals ?? 0) - (r.opponentGoals ?? 0),
      points: r.points ?? 0,
      isUs: r.teamName?.toLowerCase().includes(matchName) ?? false,
    }));
  } catch (err) {
    base.error = err instanceof Error ? err.message : "Fehler beim Abrufen (openligadb)";
  }
  return base;
}

// ---------- BFV Widget API (Jugend U23 - U12) ----------
type BfvMatch = {
  matchId: string;
  compoundId: string;
  competitionName: string;
  competitionType: string;
  kickoffDate: string; // "DD.MM.YYYY"
  kickoffTime: string; // "HH:MM"
  homeTeamName: string;
  guestTeamName: string;
  result: string | null;
};

function bfvDateToISO(d: string, t: string): string {
  const [dd, mm, yyyy] = (d || "").split(".");
  const time = /^\d{1,2}:\d{2}$/.test(t) ? t : "15:00";
  if (!dd || !mm || !yyyy) return new Date().toISOString();
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}T${time.padStart(5, "0")}:00`;
}

function parseBfvResult(r: string | null): [number | null, number | null] {
  if (!r) return [null, null];
  const m = r.match(/^(\d+)\s*:\s*(\d+)/);
  if (!m) return [null, null];
  return [Number(m[1]), Number(m[2])];
}

async function fetchBfv(cfg: FcbTeamConfig): Promise<FussballTeamData> {
  const base: FussballTeamData = {
    teamKey: cfg.key,
    teamLabel: cfg.label,
    competition: cfg.competition,
    configured: true,
    fetchedAt: new Date().toISOString(),
    source: "widget-prod.bfv.de · BFV Widget API",
    results: [],
    upcoming: [],
    table: [],
  };
  if (!cfg.bfvTeamId) {
    base.error = "Keine BFV-Team-ID hinterlegt.";
    return base;
  }
  try {
    const matchesRes = await fetch(
      `https://widget-prod.bfv.de/api/service/widget/v1/team/${cfg.bfvTeamId}/matches`,
      { headers: { accept: "application/json" } },
    );
    if (!matchesRes.ok) {
      base.error = `BFV /matches HTTP ${matchesRes.status}`;
      return base;
    }
    const json = (await matchesRes.json()) as {
      data?: { matches?: BfvMatch[] };
    };
    const rawMatches = json.data?.matches ?? [];

    const all = rawMatches
      .filter((m) => m.competitionType !== "Freundschaftsspiele")
      .map((m): FussballMatch & { compoundId: string } => {
        const [sh, sa] = parseBfvResult(m.result);
        return {
          date: bfvDateToISO(m.kickoffDate, m.kickoffTime),
          competition: m.competitionName || cfg.competition,
          home: m.homeTeamName,
          away: m.guestTeamName,
          scoreHome: sh,
          scoreAway: sa,
          status: sh !== null ? "completed" : "scheduled",
          compoundId: m.compoundId,
        };
      });

    // Dominante Liga-compoundId (häufigster Wettbewerb)
    const compoundCount = new Map<string, number>();
    for (const m of all) {
      compoundCount.set(m.compoundId, (compoundCount.get(m.compoundId) ?? 0) + 1);
    }
    const leagueCompoundId = Array.from(compoundCount.entries()).sort(
      (a, b) => b[1] - a[1],
    )[0]?.[0];

    const now = Date.now();
    base.results = all
      .filter((g) => g.scoreHome !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .map(({ compoundId: _c, ...rest }) => rest);
    base.upcoming = all
      .filter(
        (g) =>
          g.scoreHome === null &&
          new Date(g.date).getTime() >= now - 2 * 60 * 60 * 1000,
      )
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(({ compoundId: _c, ...rest }) => rest);

    if (leagueCompoundId) {
      // Tabelle
      const tableRes = await fetch(
        `https://widget-prod.bfv.de/api/service/widget/v1/competition/${leagueCompoundId}/table`,
        { headers: { accept: "application/json" } },
      );
      if (tableRes.ok) {
        const tjson = (await tableRes.json()) as {
          data?: {
            competitionName?: string;
            table?: Array<{
              position: number;
              matches: number;
              matchesWon: number;
              matchesDrawn: number;
              matchesLost: number;
              goalsDiff: number;
              points: number;
              team: { name: string; permanentId: string | null };
            }>;
          };
        };
        const rows = tjson.data?.table ?? [];
        if (tjson.data?.competitionName) base.competition = tjson.data.competitionName;
        base.table = rows.map(
          (r): FussballTableRow => ({
            rank: r.position,
            team: r.team.name,
            played: r.matches,
            wins: r.matchesWon,
            draws: r.matchesDrawn,
            losses: r.matchesLost,
            goals: `${r.goalsDiff >= 0 ? "+" : ""}${r.goalsDiff}`,
            diff: r.goalsDiff,
            points: r.points,
            isUs:
              r.team.permanentId === cfg.bfvTeamId ||
              r.team.name.toLowerCase().includes(cfg.teamMatch.toLowerCase()),
          }),
        );
      }

      // Letzter Spieltag = alle Ligaspiele am Tag des letzten Bayern-Spiels
      const leagueMatches = all.filter((m) => m.compoundId === leagueCompoundId);
      const completed = leagueMatches.filter((m) => m.scoreHome !== null);
      const ours = completed
        .filter(
          (m) =>
            m.home.toLowerCase().includes(cfg.teamMatch.toLowerCase()) ||
            m.away.toLowerCase().includes(cfg.teamMatch.toLowerCase()),
        )
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      const lastOurDate = ours[0]?.date;
      if (lastOurDate) {
        const day = lastOurDate.slice(0, 10);
        const sameDay = completed
          .filter((m) => m.date.slice(0, 10) === day)
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .map(({ compoundId: _c, ...rest }) => rest);
        const playedCount = base.table.find((r) => r.isUs)?.played ?? 0;
        base.lastMatchday = {
          number: playedCount,
          name: playedCount > 0 ? `${playedCount}. Spieltag` : "Letzte Spielrunde",
          matches: sameDay,
        };
      }
    }

    if (base.results.length === 0 && base.upcoming.length === 0 && base.table.length === 0) {
      base.error = "Aktuell keine BFV-Daten für diese Mannschaft verfügbar.";
    }
  } catch (err) {
    base.error = err instanceof Error ? err.message : "Fehler beim Abrufen (BFV)";
  }
  return base;
}

async function fetchTeamData(teamKey: string): Promise<FussballTeamData> {
  const cfg = FCB_TEAMS.find((t) => t.key === teamKey);
  if (!cfg) throw new Error(`Unknown team key: ${teamKey}`);

  // 1) Profis → openligadb (live, vollautomatisch)
  if (cfg.openligaShortcut && cfg.openligaSeason) {
    return fetchOpenLigaDB(cfg.openligaShortcut, cfg.openligaSeason, cfg);
  }

  // 2) Jugend → BFV Widget API
  if (cfg.bfvTeamId) {
    return fetchBfv(cfg);
  }

  return {
    teamKey,
    teamLabel: cfg.label,
    competition: cfg.competition,
    configured: false,
    fetchedAt: new Date().toISOString(),
    source: "n/a",
    results: [],
    upcoming: [],
    table: [],
    error: "Keine Datenquelle konfiguriert.",
  };
}



export const fetchFussballTeam = createServerFn({ method: "GET" })
  .inputValidator(z.object({ teamKey: z.string().min(1).max(20) }))
  .handler(async ({ data }) => {
    const cached = cache.get(data.teamKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
    const fresh = await fetchTeamData(data.teamKey);
    cache.set(data.teamKey, { expiresAt: nextMidnightBerlin(), data: fresh });
    return fresh;
  });

export const listFussballTeams = createServerFn({ method: "GET" }).handler(async () => {
  return FCB_TEAMS.map((t) => ({
    key: t.key,
    label: t.label,
    competition: t.competition,
    configured: Boolean(t.bfvTeamId || t.openligaShortcut),
  }));
});

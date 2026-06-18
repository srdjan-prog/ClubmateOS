import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Best-effort auto-tracking of a player's appearances, goals and assists from
 * openligadb (Bundesliga). Counts starts vs sub appearances by scanning
 * lineups of completed Bayern matches, and counts goals/assists from the
 * matches' goal feed. Assists may be 0 if the upstream feed doesn't include
 * assist names (openligadb assist data is best-effort).
 */
export const fetchPlayerAppearances = createServerFn({ method: "GET" })
  .inputValidator(
    z.object({
      playerName: z.string().min(1).max(120),
      season: z.string().regex(/^\d{4}$/).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const now = new Date();
    const season = data.season ?? String(now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1);
    const source = `openligadb · bl1 ${season}`;

    let matches: any[] = [];
    try {
      const r = await fetch(`https://api.openligadb.de/getmatchdata/bl1/${season}`);
      if (!r.ok) return { starts: 0, subs: 0, goals: 0, assists: 0, matchesChecked: 0, source, error: `HTTP ${r.status}` };
      matches = (await r.json()) as any[];
    } catch (e) {
      return { starts: 0, subs: 0, goals: 0, assists: 0, matchesChecked: 0, source, error: e instanceof Error ? e.message : "fetch failed" };
    }

    const bayernMatches = matches.filter((m) =>
      m.matchIsFinished &&
      ((m.team1?.teamName ?? "").toLowerCase().includes("bayern münchen") ||
        (m.team2?.teamName ?? "").toLowerCase().includes("bayern münchen")),
    );

    const recent = bayernMatches.slice(-25);
    const lineups = await Promise.all(
      recent.map((m) =>
        fetch(`https://api.openligadb.de/getmatchlineup/${m.matchID}`)
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []),
      ),
    );

    const needle = data.playerName.toLowerCase().trim();
    const tokens = needle.split(/\s+/).filter(Boolean);
    const nameMatches = (raw: string) => {
      const n = (raw || "").toLowerCase();
      if (!n) return false;
      return n.includes(needle) || tokens.every((t) => n.includes(t));
    };

    let starts = 0;
    let subs = 0;
    for (const lineup of lineups as any[][]) {
      for (const p of lineup ?? []) {
        const pName = (p.playerName ?? p.PlayerName ?? "").toString();
        if (!nameMatches(pName)) continue;
        const isStart = Boolean(p.startingLineup ?? p.StartingLineup ?? false);
        if (isStart) starts += 1;
        else subs += 1;
      }
    }

    // Goals & assists from match goal feed
    let goals = 0;
    let assists = 0;
    for (const m of recent) {
      const goalList: any[] = m.goals ?? m.Goals ?? [];
      for (const g of goalList) {
        const scorer = (g.goalGetterName ?? g.GoalGetterName ?? "").toString();
        const assister = (g.assistByPlayerName ?? g.AssistByPlayerName ?? "").toString();
        if (nameMatches(scorer)) goals += 1;
        if (assister && nameMatches(assister)) assists += 1;
      }
    }

    return { starts, subs, goals, assists, matchesChecked: recent.length, source };
  });

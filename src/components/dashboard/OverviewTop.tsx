import { useEffect, useMemo, useState } from "react";
import { SectionCard } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import { Cake, Calendar, Newspaper, Trophy, Clock, Plane, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { BundesligaLiveResults } from "@/components/dashboard/BundesligaLiveResults";

const REFRESH_INTERVAL_MS = 12 * 60 * 60 * 1000; // 12 Stunden
const LEAGUE_REFRESH_KEY = "league-results-last-refresh";

function formatRelative(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "gerade eben";
  if (m < 60) return `vor ${m} Min.`;
  const h = Math.floor(m / 60);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.floor(h / 24);
  return `vor ${d} Tag${d === 1 ? "" : "en"}`;
}

// ---------- Matchday fixtures per league ----------
type Fixture = { home: string; away: string; scoreH?: number; scoreA?: number; kickoff: string; status: "completed" | "scheduled" };
type Standing = { team: string; played: number; won: number; drawn: number; lost: number; gf: number; ga: number; points: number };
type League = { id: string; label: string; competition: string; matchday: string; fixtures: Fixture[]; standings: Standing[] };

const LEAGUES: League[] = [
  {
    id: "bl", label: "Bundesliga", competition: "Bundesliga · Profis", matchday: "18. Spieltag",
    fixtures: [
      { home: "FC Bayern München", away: "Borussia Dortmund", scoreH: 3, scoreA: 1, kickoff: "2026-03-14T18:30", status: "completed" },
      { home: "Bayer 04 Leverkusen", away: "RB Leipzig", scoreH: 2, scoreA: 2, kickoff: "2026-03-14T15:30", status: "completed" },
      { home: "VfB Stuttgart", away: "Eintracht Frankfurt", scoreH: 1, scoreA: 0, kickoff: "2026-03-14T15:30", status: "completed" },
      { home: "Borussia Mönchengladbach", away: "SC Freiburg", scoreH: 2, scoreA: 1, kickoff: "2026-03-14T15:30", status: "completed" },
      { home: "1. FC Heidenheim", away: "FC Augsburg", scoreH: 0, scoreA: 0, kickoff: "2026-03-14T15:30", status: "completed" },
      { home: "Werder Bremen", away: "1. FC Union Berlin", scoreH: 1, scoreA: 2, kickoff: "2026-03-14T15:30", status: "completed" },
      { home: "TSG Hoffenheim", away: "VfL Wolfsburg", scoreH: 3, scoreA: 0, kickoff: "2026-03-15T15:30", status: "completed" },
      { home: "FSV Mainz 05", away: "Hamburger SV", scoreH: 1, scoreA: 1, kickoff: "2026-03-15T17:30", status: "completed" },
      { home: "FC St. Pauli", away: "1. FC Köln", scoreH: 2, scoreA: 2, kickoff: "2026-03-15T19:30", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern München", played: 18, won: 14, drawn: 3, lost: 1, gf: 52, ga: 14, points: 45 },
      { team: "Bayer 04 Leverkusen", played: 18, won: 12, drawn: 4, lost: 2, gf: 41, ga: 18, points: 40 },
      { team: "RB Leipzig", played: 18, won: 10, drawn: 5, lost: 3, gf: 35, ga: 21, points: 35 },
      { team: "VfB Stuttgart", played: 18, won: 9, drawn: 5, lost: 4, gf: 33, ga: 24, points: 32 },
      { team: "Eintracht Frankfurt", played: 18, won: 8, drawn: 5, lost: 5, gf: 30, ga: 26, points: 29 },
      { team: "Borussia Dortmund", played: 18, won: 8, drawn: 4, lost: 6, gf: 31, ga: 28, points: 28 },
      { team: "SC Freiburg", played: 18, won: 7, drawn: 5, lost: 6, gf: 25, ga: 24, points: 26 },
      { team: "Borussia Mönchengladbach", played: 18, won: 7, drawn: 4, lost: 7, gf: 27, ga: 29, points: 25 },
      { team: "1. FC Union Berlin", played: 18, won: 6, drawn: 5, lost: 7, gf: 22, ga: 26, points: 23 },
      { team: "Werder Bremen", played: 18, won: 5, drawn: 6, lost: 7, gf: 24, ga: 29, points: 21 },
    ],
  },
  {
    id: "u23", label: "U23", competition: "Regionalliga Bayern · U23", matchday: "24. Spieltag",
    fixtures: [
      { home: "FC Bayern II", away: "SpVgg Bayreuth", scoreH: 2, scoreA: 0, kickoff: "2026-03-14T14:00", status: "completed" },
      { home: "TSV 1860 München", away: "Würzburger Kickers", scoreH: 1, scoreA: 1, kickoff: "2026-03-14T14:00", status: "completed" },
      { home: "1. FC Nürnberg II", away: "FC Augsburg II", scoreH: 0, scoreA: 2, kickoff: "2026-03-14T14:00", status: "completed" },
      { home: "SpVgg Unterhaching", away: "SV Wacker Burghausen", scoreH: 3, scoreA: 1, kickoff: "2026-03-14T14:00", status: "completed" },
      { home: "DJK Vilzing", away: "Türkgücü München", scoreH: 1, scoreA: 2, kickoff: "2026-03-15T14:00", status: "completed" },
      { home: "FV Illertissen", away: "FC Bamberg", scoreH: 2, scoreA: 2, kickoff: "2026-03-15T14:00", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern II", played: 24, won: 18, drawn: 3, lost: 3, gf: 58, ga: 19, points: 57 },
      { team: "SpVgg Unterhaching", played: 24, won: 15, drawn: 5, lost: 4, gf: 48, ga: 26, points: 50 },
      { team: "TSV 1860 München", played: 24, won: 13, drawn: 6, lost: 5, gf: 42, ga: 28, points: 45 },
      { team: "Würzburger Kickers", played: 24, won: 11, drawn: 7, lost: 6, gf: 38, ga: 30, points: 40 },
      { team: "1. FC Nürnberg II", played: 24, won: 10, drawn: 5, lost: 9, gf: 35, ga: 34, points: 35 },
    ],
  },
  {
    id: "u19", label: "U19", competition: "DFB-Nachwuchsliga U19", matchday: "Spieltag 18",
    fixtures: [
      { home: "FC Bayern U19", away: "VfB Stuttgart U19", scoreH: 4, scoreA: 1, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "Borussia Dortmund U19", away: "Bayer 04 Leverkusen U19", scoreH: 2, scoreA: 2, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "TSG Hoffenheim U19", away: "Eintracht Frankfurt U19", scoreH: 1, scoreA: 3, kickoff: "2026-03-14T13:00", status: "completed" },
      { home: "Hertha BSC U19", away: "RB Leipzig U19", scoreH: 0, scoreA: 1, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "1. FSV Mainz 05 U19", away: "1. FC Köln U19", scoreH: 2, scoreA: 0, kickoff: "2026-03-15T11:00", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern U19", played: 18, won: 15, drawn: 2, lost: 1, gf: 62, ga: 15, points: 47 },
      { team: "Borussia Dortmund U19", played: 18, won: 13, drawn: 3, lost: 2, gf: 51, ga: 22, points: 42 },
      { team: "RB Leipzig U19", played: 18, won: 11, drawn: 4, lost: 3, gf: 44, ga: 24, points: 37 },
      { team: "VfB Stuttgart U19", played: 18, won: 9, drawn: 5, lost: 4, gf: 38, ga: 28, points: 32 },
      { team: "Bayer 04 Leverkusen U19", played: 18, won: 8, drawn: 6, lost: 4, gf: 35, ga: 26, points: 30 },
    ],
  },
  {
    id: "u17", label: "U17", competition: "DFB-Nachwuchsliga U17", matchday: "Spieltag 18",
    fixtures: [
      { home: "FC Bayern U17", away: "TSG Hoffenheim U17", scoreH: 3, scoreA: 2, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "VfB Stuttgart U17", away: "Eintracht Frankfurt U17", scoreH: 1, scoreA: 1, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "Borussia Dortmund U17", away: "Bayer 04 Leverkusen U17", scoreH: 0, scoreA: 2, kickoff: "2026-03-14T13:00", status: "completed" },
      { home: "1. FSV Mainz 05 U17", away: "1. FC Köln U17", scoreH: 2, scoreA: 1, kickoff: "2026-03-15T11:00", status: "completed" },
      { home: "RB Leipzig U17", away: "Hertha BSC U17", scoreH: 4, scoreA: 0, kickoff: "2026-03-15T11:00", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern U17", played: 18, won: 16, drawn: 1, lost: 1, gf: 68, ga: 12, points: 49 },
      { team: "Borussia Dortmund U17", played: 18, won: 12, drawn: 4, lost: 2, gf: 48, ga: 20, points: 40 },
      { team: "RB Leipzig U17", played: 18, won: 10, drawn: 3, lost: 5, gf: 38, ga: 26, points: 33 },
      { team: "VfB Stuttgart U17", played: 18, won: 9, drawn: 5, lost: 4, gf: 34, ga: 25, points: 32 },
      { team: "Bayer 04 Leverkusen U17", played: 18, won: 8, drawn: 4, lost: 6, gf: 30, ga: 28, points: 28 },
    ],
  },
  {
    id: "u16", label: "U16", competition: "Regionalliga Süd U16", matchday: "Spieltag 16",
    fixtures: [
      { home: "FC Bayern U16", away: "1. FC Nürnberg U16", scoreH: 3, scoreA: 1, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "VfB Stuttgart U16", away: "TSG Hoffenheim U16", scoreH: 2, scoreA: 2, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "SpVgg Greuther Fürth U16", away: "FC Augsburg U16", scoreH: 1, scoreA: 2, kickoff: "2026-03-14T13:00", status: "completed" },
      { home: "SC Freiburg U16", away: "Karlsruher SC U16", scoreH: 3, scoreA: 0, kickoff: "2026-03-15T11:00", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern U16", played: 16, won: 14, drawn: 1, lost: 1, gf: 55, ga: 10, points: 43 },
      { team: "VfB Stuttgart U16", played: 16, won: 11, drawn: 3, lost: 2, gf: 42, ga: 18, points: 36 },
      { team: "SC Freiburg U16", played: 16, won: 9, drawn: 4, lost: 3, gf: 35, ga: 20, points: 31 },
      { team: "FC Augsburg U16", played: 16, won: 8, drawn: 3, lost: 5, gf: 30, ga: 26, points: 27 },
      { team: "TSG Hoffenheim U16", played: 16, won: 7, drawn: 4, lost: 5, gf: 28, ga: 24, points: 25 },
    ],
  },
  {
    id: "u15", label: "U15", competition: "Bayernliga Süd U15", matchday: "Spieltag 16",
    fixtures: [
      { home: "FC Bayern U15", away: "TSV 1860 München U15", scoreH: 6, scoreA: 0, kickoff: "2026-03-14T10:30", status: "completed" },
      { home: "FC Augsburg U15", away: "SpVgg Unterhaching U15", scoreH: 1, scoreA: 2, kickoff: "2026-03-14T10:30", status: "completed" },
      { home: "FC Ingolstadt U15", away: "SpVgg Greuther Fürth U15", scoreH: 2, scoreA: 3, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "1. FC Nürnberg U15", away: "Würzburger Kickers U15", scoreH: 4, scoreA: 1, kickoff: "2026-03-15T11:00", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern U15", played: 16, won: 15, drawn: 0, lost: 1, gf: 72, ga: 8, points: 45 },
      { team: "1. FC Nürnberg U15", played: 16, won: 11, drawn: 2, lost: 3, gf: 45, ga: 22, points: 35 },
      { team: "SpVgg Unterhaching U15", played: 16, won: 9, drawn: 4, lost: 3, gf: 38, ga: 24, points: 31 },
      { team: "TSV 1860 München U15", played: 16, won: 8, drawn: 3, lost: 5, gf: 32, ga: 28, points: 27 },
      { team: "FC Augsburg U15", played: 16, won: 7, drawn: 4, lost: 5, gf: 30, ga: 26, points: 25 },
    ],
  },
  {
    id: "u14", label: "U14", competition: "Bayernliga U14", matchday: "Spieltag 15",
    fixtures: [
      { home: "FC Bayern U14", away: "TSV 1860 München U14", scoreH: 4, scoreA: 1, kickoff: "2026-03-14T10:00", status: "completed" },
      { home: "FC Augsburg U14", away: "SpVgg Unterhaching U14", scoreH: 2, scoreA: 2, kickoff: "2026-03-14T10:00", status: "completed" },
      { home: "1. FC Nürnberg U14", away: "FC Ingolstadt U14", scoreH: 3, scoreA: 0, kickoff: "2026-03-14T11:00", status: "completed" },
      { home: "SpVgg Greuther Fürth U14", away: "Würzburger Kickers U14", scoreH: 1, scoreA: 1, kickoff: "2026-03-15T10:30", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern U14", played: 15, won: 14, drawn: 1, lost: 0, gf: 62, ga: 8, points: 43 },
      { team: "1. FC Nürnberg U14", played: 15, won: 10, drawn: 3, lost: 2, gf: 40, ga: 18, points: 33 },
      { team: "FC Augsburg U14", played: 15, won: 8, drawn: 4, lost: 3, gf: 32, ga: 22, points: 28 },
      { team: "SpVgg Unterhaching U14", played: 15, won: 7, drawn: 5, lost: 3, gf: 28, ga: 20, points: 26 },
      { team: "TSV 1860 München U14", played: 15, won: 6, drawn: 4, lost: 5, gf: 26, ga: 24, points: 22 },
    ],
  },
  {
    id: "u13", label: "U13", competition: "Landesliga U13", matchday: "Spieltag 14",
    fixtures: [
      { home: "FC Bayern U13", away: "FC Augsburg U13", scoreH: 5, scoreA: 2, kickoff: "2026-03-14T10:00", status: "completed" },
      { home: "TSV 1860 München U13", away: "SpVgg Unterhaching U13", scoreH: 2, scoreA: 1, kickoff: "2026-03-14T10:00", status: "completed" },
      { home: "1. FC Nürnberg U13", away: "FC Ingolstadt U13", scoreH: 3, scoreA: 3, kickoff: "2026-03-14T10:30", status: "completed" },
      { home: "SpVgg Greuther Fürth U13", away: "Jahn Regensburg U13", scoreH: 0, scoreA: 2, kickoff: "2026-03-15T10:30", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern U13", played: 14, won: 13, drawn: 1, lost: 0, gf: 58, ga: 6, points: 40 },
      { team: "1. FC Nürnberg U13", played: 14, won: 10, drawn: 2, lost: 2, gf: 38, ga: 16, points: 32 },
      { team: "TSV 1860 München U13", played: 14, won: 8, drawn: 3, lost: 3, gf: 30, ga: 18, points: 27 },
      { team: "FC Augsburg U13", played: 14, won: 7, drawn: 3, lost: 4, gf: 26, ga: 22, points: 24 },
      { team: "SpVgg Unterhaching U13", played: 14, won: 6, drawn: 4, lost: 4, gf: 24, ga: 20, points: 22 },
    ],
  },
  {
    id: "u12", label: "U12", competition: "Landesliga U12", matchday: "Spieltag 14",
    fixtures: [
      { home: "FC Bayern U12", away: "TSV 1860 München U12", scoreH: 4, scoreA: 0, kickoff: "2026-03-14T10:00", status: "completed" },
      { home: "FC Augsburg U12", away: "SpVgg Unterhaching U12", scoreH: 2, scoreA: 3, kickoff: "2026-03-14T10:00", status: "completed" },
      { home: "1. FC Nürnberg U12", away: "FC Ingolstadt U12", scoreH: 1, scoreA: 1, kickoff: "2026-03-14T10:30", status: "completed" },
    ],
    standings: [
      { team: "FC Bayern U12", played: 14, won: 13, drawn: 1, lost: 0, gf: 55, ga: 6, points: 40 },
      { team: "FC Augsburg U12", played: 14, won: 9, drawn: 2, lost: 3, gf: 32, ga: 18, points: 29 },
      { team: "1. FC Nürnberg U12", played: 14, won: 8, drawn: 3, lost: 3, gf: 28, ga: 16, points: 27 },
      { team: "TSV 1860 München U12", played: 14, won: 6, drawn: 4, lost: 4, gf: 22, ga: 18, points: 22 },
      { team: "SpVgg Unterhaching U12", played: 14, won: 5, drawn: 4, lost: 5, gf: 20, ga: 22, points: 19 },
    ],
  },
];

const TRAINING_TEAM_ORDER: { id: string; label: string }[] = [
  { id: "t-1", label: "Profis" },
  { id: "t-3", label: "U23" },
  { id: "t-4", label: "U19" },
  { id: "t-5", label: "U17" },
  { id: "t-6", label: "U16" },
  { id: "t-7", label: "U15" },
  { id: "t-8", label: "U14" },
  { id: "t-9", label: "U13" },
];

type NewsItem = { id: string; title: string; body: string; tag: string; date: string };
const NEWS: NewsItem[] = [
  { id: "n-1", tag: "Allgemein", title: "Neue Chat-Funktion live", body: "Ab sofort können alle Mitarbeiter:innen über Handy oder Laptop direkt im OS chatten.", date: "heute" },
  { id: "n-2", tag: "Fitness", title: "Testung U19 am Mittwoch, 13. März", body: "Sprung- und Sprintwerte werden komplett erfasst — Auswertung folgt am Donnerstag.", date: "Mi · 13. Mär" },
  { id: "n-3", tag: "Medical", title: "Return-to-Play Protokoll aktualisiert", body: "Neue Stufen für muskuläre Verletzungen — Reha-Team wurde gebrieft.", date: "gestern" },
  { id: "n-4", tag: "Scouting", title: "Berichte Wirtz & Doué", body: "Zwei neue Top-Scoutings im System — bitte Freigabe durch Sportdirektor.", date: "vor 2 Tagen" },
  { id: "n-5", tag: "Akademie", title: "U17 reist nach Madrid", body: "Internationales Turnier — Logistik & Reiseplanung sind freigegeben.", date: "diese Woche" },
];

function isBayernTeam(name: string) {
  return name.toLowerCase().includes("bayern");
}

function FixtureRow({ f }: { f: Fixture }) {
  const bayern = isBayernTeam(f.home) || isBayernTeam(f.away);
  return (
    <div className={cn(
      "grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-md border px-3 py-2 text-sm",
      bayern
        ? "border-amber-300 bg-amber-50/80"
        : "border-sky-200 bg-sky-50/60",
    )}>
      <div className={cn("text-right truncate font-medium", isBayernTeam(f.home) ? "text-amber-900" : "text-sky-900")}>
        {f.home}
      </div>
      <div className="text-center shrink-0">
        {f.status === "completed" ? (
          <div className="text-base font-semibold tabular-nums px-2">
            {f.scoreH} : {f.scoreA}
          </div>
        ) : (
          <div className="text-[11px] text-muted-foreground tabular-nums px-2">
            {new Date(f.kickoff).toLocaleString("de-DE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })}
          </div>
        )}
      </div>
      <div className={cn("truncate font-medium", isBayernTeam(f.away) ? "text-amber-900" : "text-sky-900")}>
        {f.away}
      </div>
    </div>
  );
}

function StandingsTable({ standings }: { standings: Standing[] }) {
  const top5 = standings.slice(0, 5);
  return (
    <div className="mt-4">
      <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
        <Trophy className="h-3.5 w-3.5" /> Tabelle — Top 5
      </div>
      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-surface-muted border-b border-border text-muted-foreground">
              <th className="text-left px-2 py-1.5 w-6 font-medium">#</th>
              <th className="text-left px-2 py-1.5 font-medium">Team</th>
              <th className="text-center px-1 py-1.5 w-6 font-medium">Sp</th>
              <th className="text-center px-1 py-1.5 w-6 font-medium">S</th>
              <th className="text-center px-1 py-1.5 w-6 font-medium">U</th>
              <th className="text-center px-1 py-1.5 w-6 font-medium">N</th>
              <th className="text-center px-1 py-1.5 w-8 font-medium">Tore</th>
              <th className="text-center px-1 py-1.5 w-8 font-medium">Diff</th>
              <th className="text-center px-2 py-1.5 w-8 font-medium">Pkt</th>
            </tr>
          </thead>
          <tbody>
            {top5.map((s, i) => {
              const isBayern = s.team.toLowerCase().includes("bayern");
              return (
                <tr key={s.team} className={cn(
                  "border-b border-border last:border-b-0",
                  isBayern ? "bg-amber-50/60" : "",
                )}>
                  <td className="px-2 py-1.5 tabular-nums font-medium text-muted-foreground">{i + 1}</td>
                  <td className={cn("px-2 py-1.5 truncate font-medium", isBayern ? "text-amber-900" : "text-foreground")}>
                    {s.team}
                  </td>
                  <td className="px-1 py-1.5 text-center tabular-nums">{s.played}</td>
                  <td className="px-1 py-1.5 text-center tabular-nums">{s.won}</td>
                  <td className="px-1 py-1.5 text-center tabular-nums">{s.drawn}</td>
                  <td className="px-1 py-1.5 text-center tabular-nums">{s.lost}</td>
                  <td className="px-1 py-1.5 text-center tabular-nums">{s.gf}:{s.ga}</td>
                  <td className="px-1 py-1.5 text-center tabular-nums">{s.gf - s.ga > 0 ? `+${s.gf - s.ga}` : s.gf - s.ga}</td>
                  <td className="px-2 py-1.5 text-center tabular-nums font-semibold">{s.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LeagueResultsCard() {
  const [activeTab, setActiveTab] = useState<string>("bl");
  const league = LEAGUES.find(l => l.id === activeTab)!;
  const [lastRefresh, setLastRefresh] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [, force] = useState(0);

  // Hydrate from localStorage after mount to avoid SSR/client mismatch
  useEffect(() => {
    const stored = Number(localStorage.getItem(LEAGUE_REFRESH_KEY));
    setLastRefresh(Number.isFinite(stored) && stored > 0 ? stored : Date.now());
  }, []);

  // Tick every minute so "vor X Min." stays current
  useEffect(() => {
    const id = setInterval(() => force(n => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  const doRefresh = async () => {
    setRefreshing(true);
    // Simuliert das Ziehen aktueller Ergebnisse und der Tabelle aus dem Internet.
    // In Produktion hier den Server-Fetch (z.B. OpenLigaDB / kicker / DFB) anbinden.
    await new Promise(r => setTimeout(r, 800));
    const now = Date.now();
    setLastRefresh(now);
    try { localStorage.setItem(LEAGUE_REFRESH_KEY, String(now)); } catch {}
    setRefreshing(false);
  };

  // Automatisch alle 12 Stunden aktualisieren
  useEffect(() => {
    const sinceLast = Date.now() - (lastRefresh ?? Date.now());
    const initialDelay = Math.max(0, REFRESH_INTERVAL_MS - sinceLast);
    const first = setTimeout(() => {
      doRefresh();
      const id = setInterval(doRefresh, REFRESH_INTERVAL_MS);
      (first as unknown as { _id?: ReturnType<typeof setInterval> })._id = id;
    }, initialDelay);
    return () => {
      clearTimeout(first);
      const id = (first as unknown as { _id?: ReturnType<typeof setInterval> })._id;
      if (id) clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SectionCard
      title="Spieltag · Ergebnisse"
      description="FC Bayern in Gelb · alle anderen in Blau"
      actions={
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground tabular-nums">
            Aktualisiert {lastRefresh == null ? "…" : formatRelative(lastRefresh)}
          </span>
          <button
            onClick={doRefresh}
            disabled={refreshing}
            title="Ergebnisse & Tabellen jetzt aus dem Internet aktualisieren"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-border bg-surface hover:bg-accent disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            {refreshing ? "Lädt…" : "Aktualisieren"}
          </button>
        </div>
      }
    >
      <div className="flex flex-wrap gap-1.5 mb-4">
        {LEAGUES.map(l => (
          <button
            key={l.id}
            onClick={() => setActiveTab(l.id)}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs font-medium transition border",
              activeTab === l.id
                ? "bg-amber-200 text-amber-900 border-amber-300"
                : "bg-surface-muted text-muted-foreground hover:bg-accent border-border",
            )}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Trophy className="h-3.5 w-3.5" /> {league.competition}
        </div>
        <div className="text-[11px] text-muted-foreground">{league.matchday}</div>
      </div>

      <div className="space-y-1.5">
        {league.fixtures.map((f, i) => <FixtureRow key={i} f={f} />)}
      </div>

      <StandingsTable standings={league.standings} />
    </SectionCard>
  );
}

function TrainingTodayCard() {
  const { teams, trainings } = useStore();
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endOfWindow = startOfDay + 2 * 864e5;

  const rows = TRAINING_TEAM_ORDER.map(slot => {
    const next = trainings
      .filter(t => t.teamId === slot.id)
      .map(t => ({ ...t, ts: new Date(t.date).getTime() }))
      .filter(t => t.ts >= startOfDay - 864e5 && t.ts <= endOfWindow)
      .sort((a, b) => a.ts - b.ts)[0];
    return { slot, training: next };
  });

  return (
    <SectionCard title="Trainingstag" description="Heute & morgen — alle Teams">
      <ul className="space-y-2">
        {rows.map(({ slot, training }) => {
          const team = teams.find(t => t.id === slot.id);
          return (
            <li key={slot.id} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2 text-sm">
              <div className="min-w-0">
                <div className="font-medium truncate">{slot.label}</div>
                <div className="text-xs text-muted-foreground truncate">{team?.name}</div>
              </div>
              <div className="text-right shrink-0">
                {training ? (
                  <>
                    <div className="text-sm font-semibold tabular-nums">
                      {new Date(training.date).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate max-w-[140px]">{training.type}</div>
                  </>
                ) : (
                  <div className="text-xs text-muted-foreground">frei</div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
}

function BirthdaysAndNewsCard() {
  const { teams, players } = useStore();
  const now = new Date();
  const upcoming = useMemo(() => {
    return players
      .map(p => {
        const dob = new Date(p.dob);
        const next = new Date(now.getFullYear(), dob.getMonth(), dob.getDate());
        if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) next.setFullYear(now.getFullYear() + 1);
        const days = Math.round((next.getTime() - now.getTime()) / 864e5);
        const age = next.getFullYear() - dob.getFullYear();
        return { p, next, days, age };
      })
      .filter(x => x.days <= 7)
      .sort((a, b) => a.days - b.days)
      .slice(0, 6);
  }, [players]);

  return (
    <SectionCard title="Geburtstage & Neuigkeiten" description="Diese Woche">
      <div className="space-y-4">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2">
            <Cake className="h-3.5 w-3.5" /> Geburtstage
          </div>
          {upcoming.length === 0 ? (
            <div className="text-xs text-muted-foreground py-1">Keine Geburtstage diese Woche.</div>
          ) : (
            <ul className="space-y-1.5">
              {upcoming.map(({ p, next, days, age }) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{p.firstName} {p.lastName}</div>
                    <div className="text-[11px] text-muted-foreground">wird {age} · {teams.find(t => t.id === p.teamId)?.name}</div>
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums text-right shrink-0">
                    <div>{next.toLocaleDateString("de-DE", { day: "2-digit", month: "short" })}</div>
                    <div className="text-[10px]">{days === 0 ? "heute" : `in ${days}d`}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2">
            <Newspaper className="h-3.5 w-3.5" /> Neuigkeiten
          </div>
          <ul className="space-y-2">
            {NEWS.map(n => (
              <li key={n.id} className="rounded-md border border-border bg-surface px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-primary font-medium">{n.tag}</span>
                  <span className="text-[10px] text-muted-foreground">{n.date}</span>
                </div>
                <div className="text-sm font-medium mt-0.5">{n.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{n.body}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionCard>
  );
}

export function OverviewTopRow() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <BundesligaLiveResults />
      <div className="space-y-4">
        <SectionCard title="Heute im Club" description={new Date().toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "long", timeZone: "Europe/Berlin" })}>
          <div className="space-y-2.5">
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Trainingsplan & Ereignisse
            </div>

            <div className="rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-medium text-amber-900/70">Profis · Training heute</div>
                  <div className="text-sm font-semibold text-amber-900 mt-0.5">FC Bayern München</div>
                  <div className="text-[11px] text-amber-900/80 mt-0.5">Säbener Straße · Platz 1</div>
                </div>
                <div className="text-right shrink-0 flex items-center gap-1.5 text-amber-900">
                  <Clock className="h-4 w-4" />
                  <div className="text-base font-bold tabular-nums">10:00</div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-sky-200 bg-sky-50/70 px-3 py-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-medium text-sky-900/70 flex items-center gap-1">
                    <Plane className="h-3 w-3" /> Nächste Reise
                  </div>
                  <div className="text-sm font-semibold text-sky-900 mt-0.5">Madrid · UEFA Champions League</div>
                  <div className="text-[11px] text-sky-900/80 mt-0.5">Spiel: Mittwoch, 04. März · 21:00 Uhr (Ortszeit)</div>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11px] text-sky-900">
                <span className="text-sky-900/60">Abflug</span>
                <span className="tabular-nums font-medium">Di, 03. März · 09:00 Uhr</span>
                <span className="text-sky-900/60">Flughafen</span>
                <span className="font-medium">München (MUC) → Madrid (MAD)</span>
                <span className="text-sky-900/60">Charter</span>
                <span className="font-medium">Team-Charter · Sammelpunkt 07:30 Säbener Straße</span>
              </div>
            </div>
          </div>
        </SectionCard>
        <TrainingTodayCard />
      </div>
      <BirthdaysAndNewsCard />
    </div>
  );
}

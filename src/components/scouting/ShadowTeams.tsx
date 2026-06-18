import { useState } from "react";
import { SectionCard } from "@/components/shared/Primitives";
import { cn } from "@/lib/utils";

// 4-2-3-1 positions with relative coordinates on a vertical pitch (0-100)
// x: left→right, y: bottom (own goal) → top (opponent goal)
type Slot = { key: string; label: string; short: string; x: number; y: number };

const FORMATION: Slot[] = [
  { key: "GK",  label: "Torwart",            short: "TW",  x: 50, y: 8 },
  { key: "RB",  label: "Rechtsverteidiger",  short: "RV",  x: 85, y: 25 },
  { key: "RCB", label: "Innenverteidiger R", short: "IVR", x: 62, y: 22 },
  { key: "LCB", label: "Innenverteidiger L", short: "IVL", x: 38, y: 22 },
  { key: "LB",  label: "Linksverteidiger",   short: "LV",  x: 15, y: 25 },
  { key: "RDM", label: "Doppelsechs R",      short: "DM",  x: 60, y: 42 },
  { key: "LDM", label: "Doppelsechs L",      short: "DM",  x: 40, y: 42 },
  { key: "RW",  label: "Rechtsaußen",        short: "RA",  x: 82, y: 62 },
  { key: "AM",  label: "Zehner",             short: "ZOM", x: 50, y: 62 },
  { key: "LW",  label: "Linksaußen",         short: "LA",  x: 18, y: 62 },
  { key: "ST",  label: "Stürmer",            short: "ST",  x: 50, y: 82 },
];

type Candidate = {
  name: string; club: string; age: number; nat: string;
  marketMin: number; marketMax: number; // in € millions
  goals: number; assists: number; minutes: number; apps: number; injuries: number;
  note?: string;
};

// Three shadow teams: erste Wahl, zweite Wahl, dritte Wahl
type ShadowTeam = { id: string; title: string; subtitle: string; tone: string; players: Record<string, Candidate> };

const make = (
  name: string, club: string, age: number, nat: string,
  marketMin: number, marketMax: number,
  goals: number, assists: number, minutes: number, apps: number, injuries: number,
): Candidate => ({ name, club, age, nat, marketMin, marketMax, goals, assists, minutes, apps, injuries });

const TEAMS: ShadowTeam[] = [
  {
    id: "first", title: "Erste Wahl", subtitle: "Top-Targets — Sofortige Verstärkung",
    tone: "border-amber-400/60 bg-amber-50",
    players: {
      GK:  make("Diogo Costa",      "FC Porto",          26, "POR", 60, 75,  0,  0, 3240, 36, 1),
      RB:  make("Jeremie Frimpong", "Bayer Leverkusen",  25, "NED", 55, 70,  4, 11, 2780, 33, 2),
      RCB: make("Castello Lukeba",  "RB Leipzig",        23, "FRA", 50, 65,  1,  1, 2940, 32, 1),
      LCB: make("Antonio Silva",    "SL Benfica",        22, "POR", 45, 60,  2,  0, 2610, 30, 2),
      LB:  make("Alejandro Grimaldo","Bayer Leverkusen", 30, "ESP", 35, 45, 10, 14, 3010, 34, 1),
      RDM: make("Joshua Kimmich",   "FC Bayern",         31, "GER", 45, 55,  3, 10, 3120, 35, 0),
      LDM: make("Martín Zubimendi", "Real Sociedad",     27, "ESP", 60, 75,  2,  3, 2890, 33, 1),
      RW:  make("Bradley Barcola",  "PSG",               23, "FRA", 80, 95, 13, 12, 2750, 34, 0),
      AM:  make("Florian Wirtz",    "FC Bayern",         23, "GER",120,140, 15, 18, 3050, 34, 1),
      LW:  make("Rafael Leão",      "AC Milan",          26, "POR", 90,110, 14,  9, 2980, 33, 2),
      ST:  make("Harry Kane",       "FC Bayern",         32, "ENG", 80,100, 32, 11, 3180, 35, 0),
    },
  },
  {
    id: "second", title: "Zweite Wahl", subtitle: "Realistische Alternativen",
    tone: "border-sky-400/60 bg-sky-50",
    players: {
      GK:  make("Lucas Chevalier",  "Lille OSC",         24, "FRA", 30, 40,  0,  0, 3060, 34, 0),
      RB:  make("Joao Cancelo",     "Al-Hilal",          31, "POR", 25, 35,  3,  7, 2540, 30, 2),
      RCB: make("Goncalo Inacio",   "Sporting CP",       24, "POR", 45, 60,  3,  1, 2780, 31, 1),
      LCB: make("Levi Colwill",     "Chelsea FC",        23, "ENG", 50, 65,  2,  0, 2820, 32, 1),
      LB:  make("Theo Hernandez",   "AC Milan",          28, "FRA", 35, 45,  5,  6, 2640, 30, 2),
      RDM: make("Manuel Ugarte",    "Manchester United", 25, "URU", 35, 50,  1,  2, 2410, 29, 1),
      LDM: make("Khephren Thuram",  "Juventus",          25, "FRA", 45, 60,  3,  4, 2870, 32, 1),
      RW:  make("Antoine Semenyo",  "Bournemouth",       26, "GHA", 35, 50, 10,  7, 2680, 32, 1),
      AM:  make("Xavi Simons",      "RB Leipzig",        23, "NED", 70, 85, 11, 13, 2840, 32, 1),
      LW:  make("Mohammed Kudus",   "West Ham",          26, "GHA", 45, 60,  9,  6, 2710, 31, 2),
      ST:  make("Viktor Gyökeres",  "Arsenal FC",        28, "SWE", 75, 90, 28,  9, 3010, 33, 1),
    },
  },
  {
    id: "third", title: "Dritte Wahl", subtitle: "Backup-Optionen & Talente",
    tone: "border-violet-400/60 bg-violet-50",
    players: {
      GK:  make("Bart Verbruggen",  "Brighton & HA",     23, "NED", 25, 35,  0,  0, 2880, 32, 0),
      RB:  make("Jordi Mboula",     "RC Lens",           24, "FRA", 18, 25,  1,  3, 2410, 29, 1),
      RCB: make("Murillo",          "Nottingham Forest", 23, "BRA", 35, 50,  2,  1, 2740, 31, 1),
      LCB: make("Riccardo Calafiori","Arsenal FC",       23, "ITA", 40, 55,  1,  3, 2380, 28, 2),
      LB:  make("Milos Kerkez",     "Liverpool FC",      22, "HUN", 35, 50,  3,  5, 2580, 30, 1),
      RDM: make("Joao Neves",       "PSG",               21, "POR", 70, 90,  2,  2, 2620, 31, 1),
      LDM: make("Adam Wharton",     "Crystal Palace",    21, "ENG", 45, 60,  1,  3, 2240, 27, 1),
      RW:  make("Karim Adeyemi",    "Borussia Dortmund", 24, "GER", 30, 45,  7,  5, 2380, 30, 3),
      AM:  make("Arda Güler",       "Real Madrid",       21, "TUR", 55, 70,  8,  6, 2010, 26, 1),
      LW:  make("Jamie Gittens",    "Borussia Dortmund", 21, "ENG", 35, 50,  8,  4, 2270, 29, 1),
      ST:  make("Benjamin Sesko",   "RB Leipzig",        22, "SVN", 70, 90, 18,  4, 2640, 31, 1),
    },
  },
];

const PRIORITY_POSITIONS: { label: string; reason: string; candidates: string[] }[] = [
  { label: "Rechtsverteidiger", reason: "Kein langfristiger Nachfolger — Stammspieler 33+", candidates: ["Jeremie Frimpong", "Joao Cancelo", "Jordi Mboula"] },
  { label: "Backup-Stürmer",    reason: "Kane ohne Alternative, hohe Belastung", candidates: ["Viktor Gyökeres", "Benjamin Sesko", "Hugo Ekitiké"] },
  { label: "Doppelsechs",       reason: "Kimmich/Goretzka altern — neuer Stabilisator nötig", candidates: ["Martín Zubimendi", "Khephren Thuram", "Joao Neves"] },
  { label: "Innenverteidiger",  reason: "Upamecano-Vertrag ausläuft, Tiefe begrenzt", candidates: ["Castello Lukeba", "Goncalo Inacio", "Murillo"] },
];

const BENCH_SLOTS: { number: number; label: string; profile: string; candidates: string[] }[] = [
  { number: 12, label: "Ersatztorwart",       profile: "Erfahren, Pokal-tauglich",         candidates: ["Lucas Chevalier", "Bart Verbruggen"] },
  { number: 13, label: "Backup Außenverteidiger", profile: "Beidfüßig, links/rechts",      candidates: ["Theo Hernandez", "Milos Kerkez"] },
  { number: 14, label: "3. Innenverteidiger", profile: "Aufbaustark, Linksfuß",            candidates: ["Antonio Silva", "Levi Colwill"] },
  { number: 15, label: "Box-to-Box Mittelfeld", profile: "Athletisch, Pressingresistent",  candidates: ["Adam Wharton", "Manuel Ugarte"] },
  { number: 16, label: "Joker-Flügelspieler", profile: "1-gegen-1, Tempo",                 candidates: ["Karim Adeyemi", "Jamie Gittens"] },
];

const REPORT_POSITIONS = [
  "Torwart", "Rechtsverteidiger", "Innenverteidiger Rechts", "Innenverteidiger Links", "Linksverteidiger",
  "Doppelsechs Rechts", "Doppelsechs Links", "Rechtsaußen", "Zehner", "Linksaußen", "Stürmer",
];

const BOARD_SUMMARY = [
  { label: "Schatten-Teams", value: "3 Plätze", detail: "Erste, zweite und dritte Wahl" },
  { label: "Prioritätspositionen", value: PRIORITY_POSITIONS.length, detail: "Kaderlücken mit Kandidaten" },
  { label: "Reports nach Position", value: REPORT_POSITIONS.length, detail: "Alle 11 Rollen abgedeckt" },
  { label: "Bankplanung", value: "Nr. 12–16", detail: "Fünf Schlüsselprofile" },
];

function PlayerPin({ slot, player, onClick, selected }: { slot: Slot; player: Candidate; onClick: () => void; selected: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{ left: `${slot.x}%`, top: `${100 - slot.y}%` }}
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 group focus:outline-none",
      )}
    >
      <div
        className={cn(
          "h-9 w-9 rounded-full border-2 flex items-center justify-center text-[10px] font-bold shadow-md transition-all",
          selected ? "bg-yellow-300 border-yellow-500 scale-110 ring-2 ring-yellow-400" : "bg-white border-red-600 text-red-700 group-hover:scale-105",
        )}
      >
        {slot.short}
      </div>
      <div className="px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-medium whitespace-nowrap max-w-[90px] truncate">
        {player.name.split(" ").slice(-1)[0]}
      </div>
    </button>
  );
}

function Pitch({ team, selectedKey, onSelect }: { team: ShadowTeam; selectedKey: string | null; onSelect: (k: string) => void }) {
  return (
    <div className={cn("rounded-xl border-2 p-3", team.tone)}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-sm font-semibold text-foreground">{team.title}</div>
          <div className="text-[11px] text-muted-foreground">{team.subtitle}</div>
        </div>
        <div className="text-[10px] font-mono text-muted-foreground">4-2-3-1</div>
      </div>
      <div
        className="relative w-full rounded-lg overflow-hidden border border-emerald-700/40"
        style={{
          aspectRatio: "2/3",
          background: "linear-gradient(180deg, #2f8a3f 0%, #3aa050 50%, #2f8a3f 100%)",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 24px, rgba(0,0,0,0.04) 24px 48px)",
        }}
      >
        {/* pitch markings */}
        <div className="absolute inset-2 border-2 border-white/70 rounded" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/70 -translate-x-1/2" />
        <div className="absolute left-1/2 top-1/2 h-16 w-16 border-2 border-white/70 rounded-full -translate-x-1/2 -translate-y-1/2" />
        {/* boxes */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-2 w-3/5 h-[14%] border-2 border-t-2 border-white/70 border-b-0" />
        <div className="absolute left-1/2 -translate-x-1/2 top-2 w-3/5 h-[14%] border-2 border-b-2 border-white/70 border-t-0" />

        {FORMATION.map(slot => (
          <PlayerPin
            key={slot.key}
            slot={slot}
            player={team.players[slot.key]}
            selected={selectedKey === slot.key}
            onClick={() => onSelect(slot.key)}
          />
        ))}
      </div>
    </div>
  );
}

function PlayerDetail({ slot, player }: { slot: Slot; player: Candidate }) {
  return (
    <div className="mt-3 rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{slot.label}</div>
          <div className="text-sm font-semibold">{player.name}</div>
          <div className="text-[11px] text-muted-foreground">{player.club} · {player.age} J. · {player.nat}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase text-muted-foreground">Marktwert</div>
          <div className="text-sm font-semibold text-amber-700">€{player.marketMin}–{player.marketMax}m</div>
        </div>
      </div>
      <div className="grid grid-cols-5 gap-2 mt-3 text-center">
        <Stat label="Tore" value={player.goals} />
        <Stat label="Assists" value={player.assists} />
        <Stat label="Minuten" value={player.minutes.toLocaleString()} />
        <Stat label="Spiele" value={player.apps} />
        <Stat label="Verletz." value={player.injuries} tone={player.injuries >= 2 ? "danger" : undefined} />
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: "danger" }) {
  return (
    <div className="rounded-md bg-surface-muted/60 py-1.5">
      <div className={cn("text-sm font-semibold tabular-nums", tone === "danger" && "text-rose-600")}>{value}</div>
      <div className="text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}

export function ShadowTeams() {
  const [selected, setSelected] = useState<Record<string, string | null>>({ first: "ST", second: null, third: null });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-primary">Sporting · Scouting Core</div>
            <h2 className="mt-1 text-xl font-semibold text-foreground">Schatten-Teams & Positionsplanung</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Oben eingebunden: drei Schatten-Teams auf Fußballplätzen plus Prioritätspositionen, Reports nach Position und Bank Nr. 12–16.
            </p>
          </div>
          <div className="text-xs font-mono text-muted-foreground">4-2-3-1 · FC Bayern Reality Board</div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {BOARD_SUMMARY.map(item => (
            <div key={item.label} className="rounded-lg border border-border bg-surface px-3 py-2">
              <div className="text-[11px] font-medium text-muted-foreground">{item.label}</div>
              <div className="mt-1 text-lg font-semibold text-foreground">{item.value}</div>
              <div className="text-[11px] text-muted-foreground">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>

      <SectionCard
        title="Schatten-Teams — 4-2-3-1"
        description="Drei Pläne: Erste, zweite und dritte Wahl. Spieler anklicken für Marktwert & Saisonstatistik."
      >
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {TEAMS.map(team => {
            const sel = selected[team.id];
            const slot = FORMATION.find(s => s.key === sel);
            return (
              <div key={team.id}>
                <Pitch
                  team={team}
                  selectedKey={sel}
                  onSelect={k => setSelected(s => ({ ...s, [team.id]: s[team.id] === k ? null : k }))}
                />
                {slot && sel && <PlayerDetail slot={slot} player={team.players[sel]} />}
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard
        title="Prioritäre Positionen 2025/26"
        description="Wo wir Lücken haben und welche Kandidaten dafür in Frage kommen."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PRIORITY_POSITIONS.map(p => (
            <div key={p.label} className="rounded-lg border border-border bg-surface p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">{p.label}</div>
                <span className="text-[10px] uppercase tracking-wide bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">Priorität</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">{p.reason}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.candidates.map(c => (
                  <span key={c} className="text-[11px] bg-surface-muted px-2 py-0.5 rounded-full border border-border">{c}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Scouting Reports nach Position"
        description="Berichte gruppiert nach den 11 Stammpositionen."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {REPORT_POSITIONS.map((pos, i) => (
            <div key={pos} className="rounded-md border border-border bg-surface px-3 py-2 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{pos}</div>
                <div className="text-[11px] text-muted-foreground">{3 + (i % 4)} aktive Reports</div>
              </div>
              <button className="text-xs text-primary hover:underline">Öffnen →</button>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Schlüsselpositionen Bank (Nr. 12–16)"
        description="Definierte Profile für die Ersatzbank — gezielte Planung statt Lückenfüller."
      >
        <div className="space-y-2">
          {BENCH_SLOTS.map(b => (
            <div key={b.number} className="flex items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2">
              <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                {b.number}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium">{b.label}</div>
                <div className="text-[11px] text-muted-foreground">{b.profile}</div>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-end">
                {b.candidates.map(c => (
                  <span key={c} className="text-[11px] bg-surface-muted px-2 py-0.5 rounded-full border border-border">{c}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

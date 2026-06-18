import type * as T from "./types";

export const club = {
  id: "club-1", name: "FC Bayern München", legalName: "FC Bayern München AG",
  founded: 1900, country: "Deutschland", city: "München",
  address: "Säbener Straße 51–57, 81547 München", sport: "Fußball",
  colors: ["#dc052d", "#ffffff", "#0066b2"],
};

export const seasons: T.Season[] = [
  { id: "s-25", name: "2025/26", start: "2025-07-01", end: "2026-06-30", status: "active" },
  { id: "s-24", name: "2024/25", start: "2024-07-01", end: "2025-06-30", status: "completed" },
];

type AcademyTeamSpec = { id: string; name: string; ageGroup: string; level: string };
const academyTeamSpecs: AcademyTeamSpec[] = [
  { id: "t-3",  name: "FC Bayern II",  ageGroup: "U23", level: "Regionalliga Bayern" },
  { id: "t-4",  name: "FC Bayern U19", ageGroup: "U19", level: "DFB-Nachwuchsliga U19" },
  { id: "t-5",  name: "FC Bayern U17", ageGroup: "U17", level: "DFB-Nachwuchsliga U17" },
  { id: "t-6",  name: "FC Bayern U16", ageGroup: "U16", level: "Bayernliga U16" },
  { id: "t-7",  name: "FC Bayern U15", ageGroup: "U15", level: "Bayernliga U15" },
  { id: "t-8",  name: "FC Bayern U14", ageGroup: "U14", level: "Bayernliga U14" },
  { id: "t-9",  name: "FC Bayern U13", ageGroup: "U13", level: "Landesliga U13" },
  { id: "t-10", name: "FC Bayern U12", ageGroup: "U12", level: "Landesliga U12" },
];

export const teams: T.Team[] = [
  { id: "t-1", name: "FC Bayern München", sport: "Fußball", ageGroup: "Senior", category: "Men", level: "Professional", seasonId: "s-25", headCoachId: "st-1", status: "active" },
  { id: "t-2", name: "FC Bayern Frauen", sport: "Fußball", ageGroup: "Senior", category: "Women", level: "Google Pixel Frauen-Bundesliga", seasonId: "s-25", headCoachId: "st-2", status: "active" },
  { id: "t-11", name: "FC Bayern Frauen II", sport: "Fußball", ageGroup: "Senior", category: "Women", level: "2. Frauen-Bundesliga", seasonId: "s-25", status: "active" },
  { id: "t-12", name: "FC Bayern Frauen U19", sport: "Fußball", ageGroup: "U19", category: "Women", level: "B-Juniorinnen Bundesliga Süd", seasonId: "s-25", status: "active" },
  { id: "t-13", name: "FC Bayern Frauen U17", sport: "Fußball", ageGroup: "U17", category: "Women", level: "B-Juniorinnen Bayernliga", seasonId: "s-25", status: "active" },
  ...academyTeamSpecs.map((t, i): T.Team => ({
    id: t.id, name: t.name, sport: "Fußball", ageGroup: t.ageGroup,
    category: "Men", level: t.level, seasonId: "s-25",
    headCoachId: `st-aca-${i + 1}-c1`, status: "active",
  })),
];

// ------------------ Staff builder ------------------
const _firstNames = ["Max","Lukas","Tobias","Stefan","Sebastian","Andreas","Markus","Florian","Daniel","Christian","Michael","Philipp","Matthias","Jonas","Benedikt","Sven","Felix","Patrick","Thomas","Jan","Robert","Alexander","Niklas","Simon","David","Julian","Tim","Moritz","Fabian","Manuel","Kevin","Pascal","Nico","Dominik","Hannes","Konstantin","Leon","Marcel","Erik","Bastian","Holger","Werner","Klaus","Achim","Bernd","Ralf","Jürgen","Peter","Uwe","Rainer","Detlef","Hans","Karl","Gregor","Ulrich","Norbert","Frank","Jens","Carsten","Lars"];
const _lastNames = ["Müller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann","Koch","Bauer","Richter","Klein","Wolf","Schröder","Neumann","Schwarz","Zimmermann","Braun","Krüger","Hofmann","Lange","Schmitt","Werner","Schmitz","Krause","Maier","Lehmann","Schmid","Schulze","Köhler","Herrmann","König","Walter","Mayer","Huber","Kaiser","Fuchs","Peters","Möller","Scholz","Lang","Weiß","Jung","Hahn","Schubert","Vogel","Friedrich","Keller","Günther","Frank","Berger","Winkler","Roth","Beck","Lorenz","Baumann","Franke","Albrecht","Simon","Ludwig","Böhm","Winter","Kraus","Martin","Schumacher","Krämer","Vogt","Stein","Jäger","Otto","Sommer","Groß","Seidel","Heinrich","Brandt","Haas","Schreiber"];

function _name(seed: number): { first: string; last: string } {
  return { first: _firstNames[seed % _firstNames.length], last: _lastNames[(seed * 13 + 5) % _lastNames.length] };
}
function _email(first: string, last: string, suffix = ""): string {
  const norm = (s: string) => s.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z]/g,"");
  return `${norm(first)}.${norm(last)}${suffix}@fcbayern.de`;
}
function _mk(id: string, dept: string, role: string, assigned: string[], seed: number, license?: string): T.Staff {
  const n = _name(seed);
  return {
    id, firstName: n.first, lastName: n.last, department: dept, role,
    license, assignedTeamIds: assigned, contractEnd: `${2026 + (seed % 3)}-06-30`,
    status: "active", email: _email(n.first, n.last, id),
  };
}

// First-team coaching staff (5 total incl. Cheftrainer Kompany)
const _firstTeamCoaches: T.Staff[] = [
  { id: "st-1", firstName: "Vincent", lastName: "Kompany", department: "Coaching", role: "Cheftrainer", license: "UEFA Pro", assignedTeamIds: ["t-1"], contractEnd: "2027-06-30", status: "active", email: "vincent.kompany@fcbayern.de" },
  _mk("st-ft-c2", "Coaching", "Co-Trainer", ["t-1"], 11, "UEFA Pro"),
  _mk("st-ft-c3", "Coaching", "Co-Trainer", ["t-1"], 22, "UEFA A"),
  _mk("st-ft-c4", "Coaching", "Torwart-Trainer", ["t-1"], 33, "UEFA Goalkeeping A"),
  _mk("st-ft-c5", "Coaching", "Standard- & Videoanalyse-Trainer", ["t-1"], 44, "UEFA A"),
];

// First-team physios (6)
const _firstTeamPhysios: T.Staff[] = [
  { id: "st-6", firstName: "Stephan", lastName: "Bergmann", department: "Medical", role: "Leitender Physiotherapeut", license: "Sportphysio DOSB", assignedTeamIds: ["t-1"], contractEnd: "2026-06-30", status: "active", email: "stephan.bergmann@fcbayern.de" },
  ...Array.from({ length: 5 }, (_, i) => _mk(`st-ft-phy${i + 2}`, "Medical", "Physiotherapeut", ["t-1"], 50 + i, "Sportphysio DOSB")),
];

// Reha physios (4) + Reha trainers (3)
const _rehaStaff: T.Staff[] = [
  ...Array.from({ length: 4 }, (_, i) => _mk(`st-reha-phy${i + 1}`, "Medical", "Reha-Physiotherapeut", ["t-1"], 60 + i, "Manuelle Therapie")),
  ...Array.from({ length: 3 }, (_, i) => _mk(`st-reha-tr${i + 1}`, "Performance", "Reha-Athletiktrainer", ["t-1"], 70 + i, "BSc Sportwissenschaft")),
];

// First team kit / team management / kitchen / nutrition
const _operationsStaff: T.Staff[] = [
  _mk("st-kit-1", "Kit", "Leitender Zeugwart", ["t-1"], 80),
  _mk("st-kit-2", "Kit", "Zeugwart", ["t-1"], 81),
  _mk("st-kit-3", "Kit", "Zeugwart", ["t-2"], 82),
  _mk("st-tm-1",  "Team Management", "Team Manager", ["t-1"], 83),
  _mk("st-tm-2",  "Team Management", "Team Manager Frauen", ["t-2"], 84),
  _mk("st-tm-3",  "Team Management", "Reise- & Logistik-Manager", ["t-1"], 85),
  _mk("st-cui-1", "Küche & Ernährung", "Chefkoch", ["t-1","t-2"], 86),
  _mk("st-cui-2", "Küche & Ernährung", "Sous-Chef", ["t-1"], 87),
  _mk("st-cui-3", "Küche & Ernährung", "Ernährungsberater", ["t-1","t-2"], 88, "BSc Ernährungswissenschaft"),
  _mk("st-cui-4", "Küche & Ernährung", "Performance-Nutritionist", ["t-1"], 89, "MSc Sports Nutrition"),
];

// Scouting: 6 angestellt + 14 freie Mitarbeiter (Neppe ist #1)
const _scoutingStaff: T.Staff[] = [
  { id: "st-8", firstName: "Marco", lastName: "Neppe", department: "Scouting", role: "Technischer Direktor / Chefscout", assignedTeamIds: [], contractEnd: "2028-06-30", status: "active", email: "marco.neppe@fcbayern.de" },
  ...Array.from({ length: 5 }, (_, i) => _mk(`st-sc-${i + 2}`, "Scouting", ["Leitender Scout","Datenscout","Video-Scout","Match-Scout Profis","Match-Scout Akademie"][i], [], 90 + i)),
  ...Array.from({ length: 14 }, (_, i) => _mk(`st-sc-fl${i + 1}`, "Scouting", "Freier Scout", [], 110 + i)),
];

// Akademie-Führung: Sportlicher Leiter, Administrativer Leiter, Head of Coaching, Head of Athletic
const _academyLeads: T.Staff[] = [
  { id: "st-4", firstName: "Jochen", lastName: "Sauer", department: "Akademie", role: "Sportlicher Leiter Akademie", license: "UEFA A", assignedTeamIds: academyTeamSpecs.map(t => t.id), contractEnd: "2027-06-30", status: "active", email: "jochen.sauer@fcbayern.de" },
  { ..._mk("st-aca-admin", "Akademie", "Administrativer Leiter Akademie", academyTeamSpecs.map(t => t.id), 130), reportsTo: "st-12" },
  _mk("st-aca-hoc",   "Akademie", "Head of Coaching Akademie", academyTeamSpecs.map(t => t.id), 131, "UEFA Pro"),
  _mk("st-aca-hop",   "Akademie", "Head of Athletic & Performance Akademie", academyTeamSpecs.map(t => t.id), 132, "MSc Sportwissenschaft"),
];

// Pro Akademie-Team: 2 Coaches + 2 Physios + 1 Athletiktrainer
const _academyTeamStaff: T.Staff[] = academyTeamSpecs.flatMap((team, idx) => {
  const base = 200 + idx * 10;
  return [
    _mk(`st-aca-${idx + 1}-c1`, "Akademie", `Cheftrainer ${team.ageGroup}`, [team.id], base + 1, "UEFA A"),
    _mk(`st-aca-${idx + 1}-c2`, "Akademie", `Co-Trainer ${team.ageGroup}`, [team.id], base + 2, "UEFA B"),
    _mk(`st-aca-${idx + 1}-p1`, "Medical", `Physiotherapeut ${team.ageGroup}`, [team.id], base + 3, "Sportphysio DOSB"),
    _mk(`st-aca-${idx + 1}-p2`, "Medical", `Physiotherapeut ${team.ageGroup}`, [team.id], base + 4, "Manuelle Therapie"),
    _mk(`st-aca-${idx + 1}-a1`, "Performance", `Athletiktrainer ${team.ageGroup}`, [team.id], base + 5, "BSc Sportwissenschaft"),
  ];
});

// Weitere bestehende Führungsrollen
const _leadership: T.Staff[] = [
  { id: "st-2", firstName: "Alexander", lastName: "Straus", department: "Coaching", role: "Cheftrainer Frauen", license: "UEFA Pro", assignedTeamIds: ["t-2"], contractEnd: "2026-06-30", status: "active", email: "alexander.straus@fcbayern.de" },
  { id: "st-5", firstName: "Roland", lastName: "Schmidt", department: "Medical", role: "Mannschaftsarzt", license: "Facharzt Orthopädie", assignedTeamIds: ["t-1","t-2"], contractEnd: "2027-06-30", status: "active", email: "roland.schmidt@fcbayern.de" },
  { id: "st-7", firstName: "Holger", lastName: "Broich", department: "Performance", role: "Leiter Fitness & Wissenschaft", license: "MSc Sportwissenschaft", assignedTeamIds: ["t-1"], contractEnd: "2027-06-30", status: "active", email: "holger.broich@fcbayern.de" },
  { id: "st-9", firstName: "Jan-Christian", lastName: "Dreesen", department: "Executive", role: "Vorstandsvorsitzender", assignedTeamIds: [], contractEnd: "2027-12-31", status: "active", email: "jc.dreesen@fcbayern.de" },
  { id: "st-10", firstName: "Michael", lastName: "Diederich", department: "Finance", role: "Stellv. Vorstandsvorsitzender / Finanzen", assignedTeamIds: [], contractEnd: "2027-06-30", status: "active", email: "michael.diederich@fcbayern.de" },
  { id: "st-11", firstName: "Max", lastName: "Eberl", department: "Executive", role: "Vorstand Sport", assignedTeamIds: [], contractEnd: "2027-06-30", status: "active", email: "max.eberl@fcbayern.de" },
  { id: "st-12", firstName: "Christoph", lastName: "Freund", department: "Sporting", role: "Sportdirektor", assignedTeamIds: [], contractEnd: "2027-06-30", status: "active", email: "christoph.freund@fcbayern.de" },
];

export const staff: T.Staff[] = [
  ..._leadership,
  ..._firstTeamCoaches,
  ..._firstTeamPhysios,
  ..._rehaStaff,
  ..._operationsStaff,
  ..._scoutingStaff,
  ..._academyLeads,
  ..._academyTeamStaff,
];

// Real-ish FC Bayern squad (2025/26) — used to seed the squad table deterministically.
type Seed = {
  first: string; last: string; pos: string; nat: string; num: number;
  dobY: number; dobM: number; dobD: number; h: number; w: number; foot: "L"|"R"|"Both";
  status?: T.PlayerStatus; availability?: T.Availability; mv: number;
};

const firstTeamSeed: Seed[] = [
  // Goalkeepers
  { first: "Manuel", last: "Neuer", pos: "GK", nat: "Germany", num: 1, dobY: 1986, dobM: 3, dobD: 27, h: 193, w: 92, foot: "R", mv: 4_000_000 },
  { first: "Sven", last: "Ulreich", pos: "GK", nat: "Germany", num: 26, dobY: 1988, dobM: 8, dobD: 3, h: 192, w: 89, foot: "R", mv: 1_500_000 },
  { first: "Jonas", last: "Urbig", pos: "GK", nat: "Germany", num: 35, dobY: 2003, dobM: 8, dobD: 8, h: 192, w: 88, foot: "R", mv: 9_000_000 },
  // Defenders
  { first: "Dayot", last: "Upamecano", pos: "CB", nat: "France", num: 2, dobY: 1998, dobM: 10, dobD: 27, h: 186, w: 84, foot: "R", mv: 70_000_000 },
  { first: "Min-jae", last: "Kim", pos: "CB", nat: "South Korea", num: 3, dobY: 1996, dobM: 11, dobD: 15, h: 190, w: 88, foot: "R", mv: 45_000_000 },
  { first: "Jonathan", last: "Tah", pos: "CB", nat: "Germany", num: 4, dobY: 1996, dobM: 2, dobD: 11, h: 195, w: 92, foot: "R", mv: 50_000_000 },
  { first: "Hiroki", last: "Itō", pos: "CB", nat: "Japan", num: 23, dobY: 1999, dobM: 5, dobD: 12, h: 188, w: 78, foot: "L", mv: 25_000_000, status: "injured", availability: "unavailable" },
  { first: "Josip", last: "Stanišić", pos: "RB", nat: "Croatia", num: 44, dobY: 2000, dobM: 4, dobD: 2, h: 187, w: 82, foot: "R", mv: 25_000_000 },
  { first: "Sacha", last: "Boey", pos: "RB", nat: "France", num: 24, dobY: 2000, dobM: 9, dobD: 13, h: 178, w: 70, foot: "R", mv: 18_000_000 },
  { first: "Alphonso", last: "Davies", pos: "LB", nat: "Canada", num: 19, dobY: 2000, dobM: 11, dobD: 2, h: 181, w: 75, foot: "L", mv: 55_000_000 },
  { first: "Raphaël", last: "Guerreiro", pos: "LB", nat: "Portugal", num: 22, dobY: 1993, dobM: 12, dobD: 22, h: 170, w: 67, foot: "L", mv: 8_000_000 },
  // Midfielders
  { first: "Joshua", last: "Kimmich", pos: "DM", nat: "Germany", num: 6, dobY: 1995, dobM: 2, dobD: 8, h: 177, w: 75, foot: "R", mv: 50_000_000 },
  { first: "Leon", last: "Goretzka", pos: "CM", nat: "Germany", num: 8, dobY: 1995, dobM: 2, dobD: 6, h: 189, w: 83, foot: "R", mv: 22_000_000 },
  { first: "Aleksandar", last: "Pavlović", pos: "DM", nat: "Germany", num: 45, dobY: 2004, dobM: 5, dobD: 3, h: 188, w: 75, foot: "R", mv: 35_000_000 },
  { first: "João", last: "Palhinha", pos: "DM", nat: "Portugal", num: 14, dobY: 1995, dobM: 7, dobD: 9, h: 190, w: 82, foot: "R", mv: 50_000_000 },
  { first: "Konrad", last: "Laimer", pos: "CM", nat: "Austria", num: 27, dobY: 1997, dobM: 5, dobD: 27, h: 180, w: 75, foot: "R", mv: 30_000_000 },
  // Attacking mid / wingers / forwards
  { first: "Jamal", last: "Musiala", pos: "AM", nat: "Germany", num: 42, dobY: 2003, dobM: 2, dobD: 26, h: 184, w: 75, foot: "R", mv: 140_000_000 },
  { first: "Thomas", last: "Müller", pos: "AM", nat: "Germany", num: 25, dobY: 1989, dobM: 9, dobD: 13, h: 186, w: 76, foot: "R", mv: 5_000_000 },
  { first: "Michael", last: "Olise", pos: "RW", nat: "France", num: 17, dobY: 2001, dobM: 12, dobD: 12, h: 176, w: 70, foot: "L", mv: 95_000_000 },
  { first: "Leroy", last: "Sané", pos: "RW", nat: "Germany", num: 10, dobY: 1996, dobM: 1, dobD: 11, h: 183, w: 75, foot: "L", mv: 40_000_000 },
  { first: "Serge", last: "Gnabry", pos: "RW", nat: "Germany", num: 7, dobY: 1995, dobM: 7, dobD: 14, h: 175, w: 75, foot: "R", mv: 30_000_000, status: "injured", availability: "limited" },
  { first: "Mathys", last: "Tel", pos: "LW", nat: "France", num: 39, dobY: 2005, dobM: 4, dobD: 27, h: 183, w: 75, foot: "R", mv: 45_000_000 },
  { first: "Harry", last: "Kane", pos: "ST", nat: "England", num: 9, dobY: 1993, dobM: 7, dobD: 28, h: 188, w: 86, foot: "R", mv: 90_000_000 },
];

const womenSeed: Seed[] = [
  { first: "Maria Luisa", last: "Grohs", pos: "GK", nat: "Germany", num: 1, dobY: 2001, dobM: 6, dobD: 25, h: 178, w: 68, foot: "R", mv: 350_000 },
  { first: "Glodis", last: "Viggosdottir", pos: "CB", nat: "Iceland", num: 4, dobY: 1995, dobM: 6, dobD: 27, h: 180, w: 70, foot: "R", mv: 400_000 },
  { first: "Tuva", last: "Hansen", pos: "CB", nat: "Norway", num: 5, dobY: 1997, dobM: 11, dobD: 19, h: 176, w: 67, foot: "R", mv: 300_000 },
  { first: "Carolin", last: "Simon", pos: "LB", nat: "Germany", num: 13, dobY: 1992, dobM: 10, dobD: 13, h: 167, w: 62, foot: "L", mv: 200_000 },
  { first: "Sarah", last: "Zadrazil", pos: "CM", nat: "Austria", num: 25, dobY: 1993, dobM: 2, dobD: 11, h: 168, w: 60, foot: "R", mv: 250_000 },
  { first: "Georgia", last: "Stanway", pos: "CM", nat: "England", num: 8, dobY: 1999, dobM: 1, dobD: 3, h: 165, w: 60, foot: "R", mv: 600_000 },
  { first: "Lea", last: "Schüller", pos: "ST", nat: "Germany", num: 7, dobY: 1997, dobM: 11, dobD: 12, h: 174, w: 66, foot: "R", mv: 500_000 },
  { first: "Klara", last: "Bühl", pos: "LW", nat: "Germany", num: 17, dobY: 2000, dobM: 12, dobD: 7, h: 175, w: 65, foot: "R", mv: 600_000 },
  { first: "Pernille", last: "Harder", pos: "AM", nat: "Denmark", num: 22, dobY: 1992, dobM: 11, dobD: 15, h: 173, w: 63, foot: "R", mv: 450_000 },
  { first: "Linda", last: "Dallmann", pos: "AM", nat: "Germany", num: 10, dobY: 1994, dobM: 9, dobD: 2, h: 162, w: 56, foot: "R", mv: 350_000 },
];

const academyFirsts = ["Paul","Lennart","Jonas","Tom","David","Jakob","Noah","Elias","Luca","Maximilian","Felix","Moritz","Leon","Tim","Niklas","Jannis","Adam","Yusuf","Mert","Diego"];
const academyLasts = ["Wanner","Karl","Aznou","Bischof","Mai","Krätzig","Kusi-Asare","Pranjić","Vidović","Hofmann","Becker","Schmid","Brunner","Eitschberger","Halilović","Boronkay","Aydoğdu","Demir","Almeida","Sabovic"];

function buildAcademy(teamId: string, count: number, baseAge: number, idStart: number): T.Player[] {
  return Array.from({ length: count }).map((_, i) => {
    const ageOffset = i % 3;
    const age = baseAge + ageOffset;
    const dobYear = 2025 - age;
    const status: T.PlayerStatus = "academy";
    const availability: T.Availability = i % 9 === 0 ? "limited" : "available";
    const pos = ["GK","RB","CB","CB","LB","DM","CM","CM","AM","RW","LW","ST"][i % 12];
    return {
      id: `p-${idStart + i}`,
      firstName: academyFirsts[(i * 3) % academyFirsts.length],
      lastName: academyLasts[(i * 7 + 1) % academyLasts.length],
      dob: `${dobYear}-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 27) + 1).padStart(2, "0")}`,
      nationality: i % 6 === 0 ? "Turkey" : i % 5 === 0 ? "Croatia" : i % 4 === 0 ? "Austria" : "Germany",
      teamId,
      squadNumber: (i % 30) + 1,
      position: pos,
      foot: i % 4 === 0 ? "L" : "R",
      height: 168 + (i % 22),
      weight: 60 + (i % 22),
      status,
      availability,
      registrationStatus: i % 19 === 0 ? "pending" : "registered",
      contractEnd: `${2026 + (i % 3)}-06-30`,
      marketValue: (1 + (i % 12)) * 250_000,
      isMinor: baseAge < 18,
      guardianId: baseAge < 18 ? `g-${idStart + i}` : undefined,
      tags: i % 4 === 0 ? ["homegrown"] : [],
      appearances: Math.max(0, 22 - (i % 22)),
      goals: i % 7,
      assists: i % 6,
      minutes: Math.max(0, 22 - (i % 22)) * 70,
    };
  });
}

function seedToPlayer(s: Seed, idx: number, teamId: string, idStart: number): T.Player {
  const minor = false;
  return {
    id: `p-${idStart + idx}`,
    firstName: s.first,
    lastName: s.last,
    dob: `${s.dobY}-${String(s.dobM).padStart(2, "0")}-${String(s.dobD).padStart(2, "0")}`,
    nationality: s.nat,
    teamId,
    squadNumber: s.num,
    position: s.pos,
    foot: s.foot,
    height: s.h,
    weight: s.w,
    status: s.status ?? "active",
    availability: s.availability ?? "available",
    registrationStatus: "registered",
    contractEnd: `${2026 + (idx % 4)}-06-30`,
    marketValue: s.mv,
    isMinor: minor,
    tags: idx === 0 || idx === 11 || idx === 17 ? ["captain-eligible"] : [],
    appearances: 18 + (idx % 14),
    goals: s.pos === "ST" ? 14 + (idx % 6) : s.pos.includes("W") || s.pos === "AM" ? 6 + (idx % 5) : idx % 3,
    assists: s.pos.includes("W") || s.pos === "AM" ? 5 + (idx % 4) : idx % 3,
    minutes: (18 + (idx % 14)) * 78,
  };
}

export const players: T.Player[] = [
  ...firstTeamSeed.map((s, i) => seedToPlayer(s, i, "t-1", 1)),
  ...womenSeed.map((s, i) => seedToPlayer(s, i, "t-2", 100)),
  ...buildAcademy("t-3", 8, 19, 200),
  ...buildAcademy("t-4", 6, 17, 300),
  ...buildAcademy("t-5", 4, 16, 400),
];

const today = new Date();
const addDays = (d: number) => new Date(today.getTime() + d * 864e5).toISOString();
const addHours = (h: number) => new Date(today.getTime() + h * 36e5).toISOString();

export const matches: T.Match[] = [
  // First Team — Bundesliga
  { id: "m-1", teamId: "t-1", competition: "Bundesliga", opponent: "Borussia Dortmund", venue: "home", location: "Allianz Arena", kickoff: addDays(3), status: "scheduled" },
  { id: "m-2", teamId: "t-1", competition: "Bundesliga", opponent: "Bayer 04 Leverkusen", venue: "away", location: "BayArena", kickoff: addDays(10), status: "scheduled" },
  { id: "m-3", teamId: "t-1", competition: "Bundesliga", opponent: "VfB Stuttgart", venue: "home", location: "Allianz Arena", kickoff: addDays(17), status: "scheduled" },
  { id: "m-4", teamId: "t-1", competition: "Bundesliga", opponent: "RB Leipzig", venue: "away", location: "Red Bull Arena", kickoff: addDays(-3), status: "completed", scoreHome: 2, scoreAway: 2 },
  { id: "m-5", teamId: "t-1", competition: "Bundesliga", opponent: "Eintracht Frankfurt", venue: "home", location: "Allianz Arena", kickoff: addDays(-7), status: "completed", scoreHome: 3, scoreAway: 0 },
  { id: "m-6", teamId: "t-1", competition: "Bundesliga", opponent: "Union Berlin", venue: "away", location: "An der Alten Försterei", kickoff: addDays(-14), status: "completed", scoreHome: 1, scoreAway: 2 },
  { id: "m-7", teamId: "t-1", competition: "Bundesliga", opponent: "SC Freiburg", venue: "home", location: "Allianz Arena", kickoff: addDays(-21), status: "completed", scoreHome: 4, scoreAway: 1 },
  // First Team — DFB-Pokal
  { id: "m-8", teamId: "t-1", competition: "DFB-Pokal", opponent: "1. FC Köln", venue: "home", location: "Allianz Arena", kickoff: addDays(-4), status: "completed", scoreHome: 2, scoreAway: 1, report: "Souveräner Heimsieg, Drehung nach Rückstand." },
  { id: "m-9", teamId: "t-1", competition: "DFB-Pokal", opponent: "VfL Wolfsburg", venue: "away", location: "Volkswagen Arena", kickoff: addDays(28), status: "scheduled" },
  // First Team — UEFA Champions League
  { id: "m-10", teamId: "t-1", competition: "UEFA Champions League", opponent: "Paris Saint-Germain", venue: "away", location: "Parc des Princes", kickoff: addDays(14), status: "scheduled" },
  { id: "m-11", teamId: "t-1", competition: "UEFA Champions League", opponent: "Real Madrid", venue: "home", location: "Allianz Arena", kickoff: addDays(-10), status: "completed", scoreHome: 1, scoreAway: 1 },
  { id: "m-12", teamId: "t-1", competition: "UEFA Champions League", opponent: "Inter Mailand", venue: "away", location: "Giuseppe Meazza", kickoff: addDays(-24), status: "completed", scoreHome: 0, scoreAway: 2 },
  { id: "m-13", teamId: "t-1", competition: "UEFA Champions League", opponent: "Arsenal FC", venue: "home", location: "Allianz Arena", kickoff: addDays(-31), status: "completed", scoreHome: 3, scoreAway: 1 },

  // Women's Team — Frauen-Bundesliga
  { id: "m-20", teamId: "t-2", competition: "Google Pixel Frauen-Bundesliga", opponent: "VfL Wolfsburg", venue: "away", location: "AOK Stadion", kickoff: addDays(5), status: "scheduled" },
  { id: "m-21", teamId: "t-2", competition: "Google Pixel Frauen-Bundesliga", opponent: "Eintracht Frankfurt", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-6), status: "completed", scoreHome: 2, scoreAway: 0 },
  { id: "m-22", teamId: "t-2", competition: "Google Pixel Frauen-Bundesliga", opponent: "TSG Hoffenheim", venue: "away", location: "Dietmar-Hopp-Stadion", kickoff: addDays(-13), status: "completed", scoreHome: 1, scoreAway: 1 },
  { id: "m-23", teamId: "t-2", competition: "UEFA Women's Champions League", opponent: "Olympique Lyonnais", venue: "away", location: "Groupama Stadium", kickoff: addDays(12), status: "scheduled" },

  // FC Bayern II — Regionalliga Bayern
  { id: "m-30", teamId: "t-3", competition: "Regionalliga Bayern", opponent: "SpVgg Bayreuth", venue: "home", location: "FC Bayern Campus", kickoff: addDays(2), status: "scheduled" },
  { id: "m-31", teamId: "t-3", competition: "Regionalliga Bayern", opponent: "TSV 1860 München", venue: "away", location: "Grünwalder Stadion", kickoff: addDays(-5), status: "completed", scoreHome: 1, scoreAway: 3 },
  { id: "m-32", teamId: "t-3", competition: "Regionalliga Bayern", opponent: "1. FC Nürnberg II", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-12), status: "completed", scoreHome: 2, scoreAway: 2 },

  // U19 — DFB-Nachwuchsliga + UEFA Youth League
  { id: "m-40", teamId: "t-4", competition: "DFB-Nachwuchsliga U19", opponent: "VfB Stuttgart U19", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-2), status: "completed", scoreHome: 3, scoreAway: 0 },
  { id: "m-41", teamId: "t-4", competition: "DFB-Nachwuchsliga U19", opponent: "Borussia Dortmund U19", venue: "away", location: "Hohenbuschei", kickoff: addDays(4), status: "scheduled" },
  { id: "m-42", teamId: "t-4", competition: "UEFA Youth League", opponent: "Real Madrid U19", venue: "neutral", location: "Colovray Stadium", kickoff: addDays(-9), status: "completed", scoreHome: 4, scoreAway: 3 },
  { id: "m-43", teamId: "t-4", competition: "UEFA Youth League", opponent: "Paris Saint-Germain U19", venue: "home", location: "FC Bayern Campus", kickoff: addDays(20), status: "scheduled" },

  // U17 — DFB-Nachwuchsliga U17
  { id: "m-50", teamId: "t-5", competition: "DFB-Nachwuchsliga U17", opponent: "TSG Hoffenheim U17", venue: "away", location: "Dietmar-Hopp-Akademie", kickoff: addDays(-1), status: "completed", scoreHome: 1, scoreAway: 2 },
  { id: "m-51", teamId: "t-5", competition: "DFB-Nachwuchsliga U17", opponent: "VfB Stuttgart U17", venue: "home", location: "FC Bayern Campus", kickoff: addDays(6), status: "scheduled" },
  { id: "m-52", teamId: "t-5", competition: "DFB-Nachwuchsliga U17", opponent: "Eintracht Frankfurt U17", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-8), status: "completed", scoreHome: 5, scoreAway: 1 },
  { id: "m-53", teamId: "t-5", competition: "DFB-Nachwuchsliga U17", opponent: "1. FSV Mainz 05 U17", venue: "away", location: "Bruchwegstadion Akademie", kickoff: addDays(-15), status: "completed", scoreHome: 2, scoreAway: 0 },

  // U16 — Regionalliga Süd
  { id: "m-60", teamId: "t-6", competition: "Regionalliga Süd U16", opponent: "1. FC Nürnberg U16", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-2), status: "completed", scoreHome: 3, scoreAway: 1 },
  { id: "m-61", teamId: "t-6", competition: "Regionalliga Süd U16", opponent: "SpVgg Greuther Fürth U16", venue: "away", location: "Sportpark Ronhof", kickoff: addDays(5), status: "scheduled" },
  { id: "m-62", teamId: "t-6", competition: "Regionalliga Süd U16", opponent: "FC Augsburg U16", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-9), status: "completed", scoreHome: 1, scoreAway: 4 },
  { id: "m-63", teamId: "t-6", competition: "Internationales Turnier", opponent: "Real Madrid U16", venue: "neutral", location: "Ciudad Real Madrid", kickoff: addDays(35), status: "scheduled" },

  // U15
  { id: "m-70", teamId: "t-7", competition: "Bayernliga Süd U15", opponent: "TSV 1860 München U15", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-3), status: "completed", scoreHome: 6, scoreAway: 0 },
  { id: "m-71", teamId: "t-7", competition: "Bayernliga Süd U15", opponent: "FC Augsburg U15", venue: "away", location: "FCA Trainingsgelände", kickoff: addDays(7), status: "scheduled" },
  // U14
  { id: "m-80", teamId: "t-8", competition: "Bayernliga U14", opponent: "TSV 1860 München U14", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-2), status: "completed", scoreHome: 4, scoreAway: 1 },
  { id: "m-81", teamId: "t-8", competition: "Bayernliga U14", opponent: "SpVgg Unterhaching U14", venue: "away", location: "Sportpark Unterhaching", kickoff: addDays(6), status: "scheduled" },
  // U13
  { id: "m-90", teamId: "t-9", competition: "Landesliga U13", opponent: "FC Augsburg U13", venue: "home", location: "FC Bayern Campus", kickoff: addDays(-3), status: "completed", scoreHome: 5, scoreAway: 2 },
  { id: "m-91", teamId: "t-9", competition: "Landesliga U13", opponent: "1. FC Nürnberg U13", venue: "away", location: "Max-Morlock-Akademie", kickoff: addDays(5), status: "scheduled" },
];

void addHours;

export const trainings: T.Training[] = [
  { id: "tr-1", teamId: "t-1", date: addDays(1), location: "Säbener Straße — Platz 1", type: "Taktisch", objective: "Spielaufbau gegen hohes Pressing", staffIds: ["st-1","st-7"], attendees: 24, absences: 2, rpe: 7 },
  { id: "tr-2", teamId: "t-1", date: addDays(2), location: "Säbener Straße — Platz 1", type: "Regeneration", objective: "Aktive Erholung", staffIds: ["st-1","st-6"], attendees: 22, absences: 4, rpe: 4 },
  { id: "tr-3", teamId: "t-2", date: addDays(1), location: "FC Bayern Campus — Platz 2", type: "Standards", objective: "Eckenverteidigung", staffIds: ["st-2"], attendees: 20, absences: 1, rpe: 6 },
  { id: "tr-4", teamId: "t-3", date: addDays(0), location: "FC Bayern Campus — Platz 3", type: "Technik", objective: "1v1 Abschluss", staffIds: ["st-aca-1-c1"], attendees: 22, absences: 0, rpe: 6 },
  { id: "tr-5", teamId: "t-4", date: addDays(0), location: "FC Bayern Campus — Platz 4", type: "Entwicklung", objective: "Positionsspiel", staffIds: ["st-4"], attendees: 19, absences: 1, rpe: 5 },
  { id: "tr-6", teamId: "t-1", date: addDays(-1), location: "Säbener Straße — Athletikhalle", type: "Kraft", objective: "Untere Extremität — Maximalkraft", staffIds: ["st-1","st-6"], attendees: 23, absences: 3, rpe: 8 },
  { id: "tr-7", teamId: "t-5", date: addDays(0), location: "FC Bayern Campus — Platz 5", type: "Technik", objective: "Passspiel unter Druck", staffIds: ["st-aca-3-c1"], attendees: 21, absences: 1, rpe: 6 },
  { id: "tr-8", teamId: "t-6", date: addDays(0), location: "FC Bayern Campus — Platz 6", type: "Taktisch", objective: "Pressingauslöser", staffIds: ["st-aca-4-c1"], attendees: 20, absences: 0, rpe: 6 },
  { id: "tr-9", teamId: "t-7", date: addDays(1), location: "FC Bayern Campus — Platz 7", type: "Technik", objective: "Ballmitnahme & Abschluss", staffIds: ["st-aca-5-c1"], attendees: 22, absences: 1, rpe: 5 },
  { id: "tr-10", teamId: "t-8", date: addDays(1), location: "FC Bayern Campus — Platz 8", type: "Spielform", objective: "4v4+2 Positionsspiel", staffIds: ["st-aca-6-c1"], attendees: 18, absences: 0, rpe: 5 },
  { id: "tr-11", teamId: "t-9", date: addDays(0), location: "FC Bayern Campus — Platz 9", type: "Technik", objective: "1v1 Verteidigung", staffIds: ["st-aca-7-c1"], attendees: 18, absences: 0, rpe: 4 },
];

export const medical: T.MedicalRecord[] = [
  { id: "med-1", playerId: "p-7", condition: "Knöchel — Bandverletzung", bodyArea: "Linker Knöchel", startDate: addDays(-22), expectedReturn: addDays(14), status: "rehab", clinician: "Dr. Roland Schmidt", notes: "Rückkehr ins Mannschaftstraining schrittweise.", visibility: "medical_only" },
  { id: "med-2", playerId: "p-22", condition: "Muskelverhärtung Adduktoren", bodyArea: "Adduktoren rechts", startDate: addDays(-6), expectedReturn: addDays(3), status: "return_to_play", clinician: "Stephan Bergmann", notes: "Freigabe für kontaktfreies Training.", visibility: "staff" },
  { id: "med-3", playerId: "p-1", condition: "Belastungssteuerung Knie", bodyArea: "Rechtes Knie", startDate: addDays(-5), status: "monitoring", clinician: "Dr. Roland Schmidt", notes: "Load management gemäß Plan.", visibility: "medical_only" },
  { id: "med-4", playerId: "p-15", condition: "Wadenmuskulatur", bodyArea: "Wade rechts", startDate: addDays(-12), status: "monitoring", clinician: "Stephan Bergmann", notes: "Reduzierte Trainingsbelastung.", visibility: "staff" },
];

export const targets: T.TransferTarget[] = [
  { id: "tg-1", name: "Florian Wirtz", currentClub: "Bayer 04 Leverkusen", position: "AM", age: 22, nationality: "Germany", contractEnd: "2027-06-30", priority: "high", rating: 9.2, status: "shortlist", estimatedCost: 130_000_000, owner: "Christoph Freund" },
  { id: "tg-2", name: "Désiré Doué", currentClub: "Paris Saint-Germain", position: "RW", age: 20, nationality: "France", contractEnd: "2029-06-30", priority: "high", rating: 8.7, status: "monitor", estimatedCost: 90_000_000, owner: "Marco Neppe" },
  { id: "tg-3", name: "Nico Williams", currentClub: "Athletic Bilbao", position: "LW", age: 23, nationality: "Spain", contractEnd: "2027-06-30", priority: "high", rating: 8.6, status: "contacted", estimatedCost: 60_000_000, owner: "Christoph Freund" },
  { id: "tg-4", name: "Xavi Simons", currentClub: "RB Leipzig", position: "AM", age: 22, nationality: "Netherlands", contractEnd: "2027-06-30", priority: "medium", rating: 8.4, status: "monitor", estimatedCost: 70_000_000, owner: "Marco Neppe" },
  { id: "tg-5", name: "Castello Lukeba", currentClub: "RB Leipzig", position: "CB", age: 22, nationality: "France", contractEnd: "2028-06-30", priority: "medium", rating: 8.0, status: "shortlist", estimatedCost: 40_000_000, owner: "Marco Neppe" },
  { id: "tg-6", name: "Lutsharel Geertruida", currentClub: "RB Leipzig", position: "RB", age: 25, nationality: "Netherlands", contractEnd: "2028-06-30", priority: "medium", rating: 7.9, status: "longlist", estimatedCost: 25_000_000, owner: "Christoph Freund" },
  { id: "tg-7", name: "Rafael Leão", currentClub: "AC Milan", position: "LW", age: 26, nationality: "Portugal", contractEnd: "2028-06-30", priority: "low", rating: 8.5, status: "monitor", estimatedCost: 90_000_000, owner: "Marco Neppe" },
  { id: "tg-8", name: "Karim Adeyemi", currentClub: "Borussia Dortmund", position: "LW", age: 23, nationality: "Germany", contractEnd: "2027-06-30", priority: "low", rating: 7.6, status: "longlist", estimatedCost: 35_000_000, owner: "Marco Neppe" },
];

export const scoutingReports: T.ScoutingReport[] = [
  { id: "sr-1", targetId: "tg-1", scout: "Marco Neppe", date: addDays(-8), context: "Bundesliga vs Bayern", position: "AM", rating: 9.2, strengths: "Spielintelligenz, Tempo mit Ball, Endaktionen.", weaknesses: "Verletzungshistorie Knie.", recommendation: "priority", confidence: "high" },
  { id: "sr-2", targetId: "tg-2", scout: "Marco Neppe", date: addDays(-3), context: "Ligue 1 vs Lyon", position: "RW", rating: 8.7, strengths: "1v1 beidfüßig, Dribbling, Konstanz.", weaknesses: "Defensives Verhalten.", recommendation: "sign", confidence: "high" },
  { id: "sr-3", targetId: "tg-3", scout: "Externer Scout (Spanien)", date: addDays(-15), context: "LaLiga vs Real Sociedad", position: "LW", rating: 8.6, strengths: "Tempo, Direktheit, Flanken.", weaknesses: "Konstanz Wochen", recommendation: "shortlist", confidence: "medium" },
  { id: "sr-4", targetId: "tg-5", scout: "Marco Neppe", date: addDays(-20), context: "UCL vs Sporting", position: "CB", rating: 8.0, strengths: "Aufbauspiel, Antizipation, Tempo.", weaknesses: "Luftzweikämpfe.", recommendation: "priority", confidence: "medium" },
];

export const regWindows: T.RegistrationWindow[] = [
  { id: "rw-1", name: "Sommer 2025", country: "Deutschland", opens: "2025-07-01", closes: "2025-09-01" },
  { id: "rw-2", name: "Winter 2026", country: "Deutschland", opens: "2026-01-01", closes: "2026-02-02" },
];

const baseChecklist = () => [
  { label: "Transferfenster geöffnet", done: true },
  { label: "Spielerstatus bestätigt (Amateur/Profi)", done: true },
  { label: "Transferart festgelegt", done: true },
  { label: "National / international", done: true },
  { label: "Daten abgebender Verband", done: true },
  { label: "Daten aufnehmender Verband (DFB)", done: false },
  { label: "ITC (International Transfer Certificate)", done: false },
  { label: "FIFA TMS Datencheck", done: false },
  { label: "Zahlungsnachweis hochgeladen", done: false },
  { label: "Leihvertrag (falls zutreffend)", done: false },
  { label: "Minderjährigenprüfung (Art. 19 FIFA)", done: false },
  { label: "Berater / Intermediär erklärt", done: true },
  { label: "Ausbildungs-/Solidaritätsbeitrag", done: false },
];

export const deals: T.TransferDeal[] = [
  { id: "d-1", type: "incoming", playerName: "Florian Wirtz", sellingClub: "Bayer 04 Leverkusen", buyingClub: "FC Bayern München", agent: "ROOF", windowId: "rw-1", status: "negotiation", fixedFee: 125_000_000, addOns: 15_000_000, sellOn: 10, deadline: "2025-09-01", owner: "Christoph Freund", checklist: baseChecklist(), approvals: [{ role: "Vorstand Sport", status: "approved", by: "Max Eberl" }, { role: "Finanzen", status: "pending" }, { role: "Vorstandsvorsitzender", status: "pending" }, { role: "Aufsichtsrat", status: "pending" }] },
  { id: "d-2", type: "incoming", playerName: "Castello Lukeba", sellingClub: "RB Leipzig", buyingClub: "FC Bayern München", agent: "Stellar Group", windowId: "rw-2", status: "agreed", fixedFee: 38_000_000, addOns: 4_000_000, sellOn: 10, deadline: "2026-02-02", owner: "Marco Neppe", checklist: baseChecklist().map((c, i) => ({ ...c, done: i < 10 })), approvals: [{ role: "Vorstand Sport", status: "approved", by: "Max Eberl" }, { role: "Finanzen", status: "approved", by: "Michael Diederich" }, { role: "Vorstandsvorsitzender", status: "approved" }, { role: "Aufsichtsrat", status: "approved" }] },
  { id: "d-3", type: "outgoing", playerName: "Serge Gnabry", sellingClub: "FC Bayern München", buyingClub: "Tottenham Hotspur", windowId: "rw-2", status: "documents_pending", fixedFee: 25_000_000, addOns: 3_000_000, sellOn: 0, deadline: "2026-02-02", owner: "Christoph Freund", checklist: baseChecklist(), approvals: [{ role: "Vorstand Sport", status: "approved" }, { role: "Finanzen", status: "approved" }, { role: "Vorstandsvorsitzender", status: "pending" }] },
  { id: "d-4", type: "loan_out", playerName: "Paul Wanner", sellingClub: "FC Bayern München", buyingClub: "1. FC Heidenheim", windowId: "rw-2", status: "completed", fixedFee: 0, addOns: 500_000, deadline: "2026-02-02", owner: "Christoph Freund", checklist: baseChecklist().map(c => ({ ...c, done: true })), approvals: [{ role: "Vorstand Sport", status: "approved" }, { role: "Finanzen", status: "approved" }] },
  { id: "d-5", type: "renewal", playerName: "Jamal Musiala", sellingClub: "FC Bayern München", buyingClub: "FC Bayern München", windowId: "rw-2", status: "submitted", fixedFee: 0, addOns: 0, deadline: "2026-06-30", owner: "Max Eberl", checklist: [{ label: "Vertragsentwurf erstellt", done: true }, { label: "Beratereinigung", done: true }, { label: "Aufsichtsratsfreigabe", done: false }], approvals: [{ role: "Vorstand Sport", status: "approved" }, { role: "Finanzen", status: "pending" }] },
  { id: "d-6", type: "incoming", playerName: "Désiré Doué", sellingClub: "Paris Saint-Germain", buyingClub: "FC Bayern München", windowId: "rw-2", status: "shortlisted", fixedFee: 85_000_000, addOns: 12_000_000, deadline: "2026-02-02", owner: "Marco Neppe", checklist: baseChecklist().map((c, i) => ({ ...c, done: i < 3 })), approvals: [{ role: "Vorstand Sport", status: "pending" }] },
];

export const contracts: T.Contract[] = [
  ...players.slice(0, 18).map((p, i): T.Contract => ({
    id: `ct-${i + 1}`, personId: p.id, personName: `${p.firstName} ${p.lastName}`, personType: "player",
    type: i % 5 === 0 ? "Leihe" : "Profivertrag", start: "2023-07-01", end: p.contractEnd,
    status: new Date(p.contractEnd) < new Date(Date.now() + 180 * 864e5) ? "expiring" : "active",
    baseCompensation: 250_000 + (i % 30) * 80_000, bonuses: "Einsatz-, Titel- und Champions-League-Boni",
    clauses: i % 4 === 0 ? "Ausstiegsklausel €100m" : undefined,
  })),
  ...staff.slice(0, 6).map((s, i): T.Contract => ({
    id: `cts-${i + 1}`, personId: s.id, personName: `${s.firstName} ${s.lastName}`, personType: "staff",
    type: "Anstellung", start: "2024-07-01", end: s.contractEnd,
    status: "active", baseCompensation: 25_000 + i * 4_000,
  })),
];

export const documents: T.DocumentItem[] = [
  { id: "doc-1", title: "Lizenzunterlagen Bundesliga 2025/26", type: "Lizenz", ownerType: "team", ownerId: "t-1", version: 3, status: "active", expiry: "2026-06-30", confidentiality: "restricted", tags: ["dfl","lizenz"], uploadedBy: "Michael Diederich", createdAt: addDays(-30) },
  { id: "doc-2", title: "Spielervertrag — Jamal Musiala", type: "Vertrag", ownerType: "player", ownerId: "p-17", version: 1, status: "active", expiry: "2026-06-30", confidentiality: "confidential", tags: ["vertrag"], uploadedBy: "Christoph Freund", createdAt: addDays(-200) },
  { id: "doc-3", title: "Allianz Arena — Sicherheitszertifikat", type: "Compliance", ownerType: "facility", ownerId: "f-1", version: 2, status: "active", expiry: addDays(45), confidentiality: "internal", tags: ["sicherheit","stadion"], uploadedBy: "Operations", createdAt: addDays(-150) },
  { id: "doc-4", title: "Versicherungspolice Medizin", type: "Versicherung", ownerType: "club", version: 1, status: "active", expiry: addDays(120), confidentiality: "restricted", tags: ["versicherung"], uploadedBy: "Michael Diederich", createdAt: addDays(-300) },
  { id: "doc-5", title: "Sorgeberechtigtenerklärung — NLZ U16/U19", type: "Einwilligung", ownerType: "academy", version: 1, status: "active", expiry: "2026-06-30", confidentiality: "restricted", tags: ["nlz","schutz"], uploadedBy: "NLZ", createdAt: addDays(-60) },
  { id: "doc-6", title: "DFB-Spielerlaubnislisten 2025/26", type: "Lizenz", ownerType: "club", version: 4, status: "active", expiry: addDays(15), confidentiality: "restricted", tags: ["dfb","lizenz"], uploadedBy: "Operations", createdAt: addDays(-365) },
  { id: "doc-7", title: "Sponsorenvertrag — Trikothauptsponsor", type: "Kommerziell", ownerType: "club", version: 1, status: "active", expiry: "2027-06-30", confidentiality: "confidential", tags: ["sponsoring"], uploadedBy: "Michael Diederich", createdAt: addDays(-400) },
  ...Array.from({ length: 14 }).map((_, i): T.DocumentItem => ({
    id: `doc-${8 + i}`, title: `Interne Richtlinie / Memo #${i + 1}`, type: i % 2 ? "Richtlinie" : "Memo",
    ownerType: "club", version: 1, status: "active", confidentiality: "internal",
    tags: ["intern"], uploadedBy: "Operations", createdAt: addDays(-30 - i * 5),
  })),
];

export const tasks: T.TaskItem[] = [
  { id: "tk-1", title: "Kader finalisieren vs Borussia Dortmund", assignee: "Vincent Kompany", relatedType: "match", relatedId: "m-1", dueDate: addDays(2), priority: "high", status: "in_progress" },
  { id: "tk-2", title: "ITC-Unterlagen hochladen — Lukeba", assignee: "Operations", relatedType: "deal", relatedId: "d-2", dueDate: addDays(5), priority: "urgent", status: "todo" },
  { id: "tk-3", title: "Vertragsverlängerung — Musiala", assignee: "Max Eberl", relatedType: "contract", relatedId: "ct-17", dueDate: addDays(7), priority: "high", status: "in_progress" },
  { id: "tk-4", title: "Reise-Logistik U19 freigeben", assignee: "Operations", relatedType: "operations", dueDate: addDays(1), priority: "medium", status: "todo" },
  { id: "tk-5", title: "DFL-Lizenz Unterlagen einreichen", assignee: "Michael Diederich", relatedType: "compliance", dueDate: addDays(10), priority: "high", status: "todo" },
  { id: "tk-6", title: "Scouting Trip — Paris (Doué)", assignee: "Marco Neppe", relatedType: "scouting", relatedId: "tg-2", dueDate: addDays(14), priority: "medium", status: "todo" },
  { id: "tk-7", title: "Medizinische Freigabe prüfen", assignee: "Dr. Roland Schmidt", relatedType: "medical", relatedId: "med-2", dueDate: addDays(1), priority: "high", status: "in_progress" },
  { id: "tk-8", title: "Q3 Budgetüberprüfung", assignee: "Michael Diederich", relatedType: "finance", dueDate: addDays(20), priority: "medium", status: "todo" },
];

export const compliance: T.ComplianceItem[] = [
  { id: "c-1", category: "Sportlich", requirement: "Kadermeldung DFL", owner: "Operations", dueDate: addDays(20), status: "in_progress", risk: "medium" },
  { id: "c-2", category: "Infrastruktur", requirement: "Stadioninspektion Allianz Arena", owner: "Operations", dueDate: addDays(45), status: "evidence_needed", risk: "high" },
  { id: "c-3", category: "Finanzen", requirement: "Geprüfter Jahresabschluss", owner: "Michael Diederich", dueDate: addDays(60), status: "in_progress", risk: "high" },
  { id: "c-4", category: "Personal/Admin", requirement: "Lizenznachweise Trainerstab", owner: "Christoph Freund", dueDate: addDays(30), status: "submitted", risk: "low" },
  { id: "c-5", category: "Rechtlich", requirement: "Review Spielerverträge", owner: "Michael Diederich", dueDate: addDays(50), status: "in_progress", risk: "medium" },
  { id: "c-6", category: "Kinder-/Jugendschutz", requirement: "Schutzkonzept NLZ Review", owner: "NLZ", dueDate: addDays(25), status: "approved", risk: "high" },
  { id: "c-7", category: "Verband", requirement: "DFB/DFL Lizenzverlängerung", owner: "Operations", dueDate: addDays(15), status: "evidence_needed", risk: "high" },
  { id: "c-8", category: "Medizinisch", requirement: "Pflichtuntersuchungen Profis", owner: "Dr. Roland Schmidt", dueDate: addDays(40), status: "in_progress", risk: "medium" },
  { id: "c-9", category: "Datenschutz", requirement: "DSFA Trainingsdaten", owner: "Michael Diederich", dueDate: addDays(70), status: "not_started", risk: "low" },
  { id: "c-10", category: "Soziales/Umwelt", requirement: "Nachhaltigkeitsbericht", owner: "Operations", dueDate: addDays(90), status: "not_started", risk: "low" },
];

export const facilities: T.Facility[] = [
  { id: "f-1", name: "Allianz Arena", type: "Stadion", location: "München", capacity: 75024, status: "operational" },
  { id: "f-2", name: "Säbener Straße — Platz 1", type: "Trainingsplatz", location: "München", capacity: 0, status: "operational" },
  { id: "f-3", name: "Säbener Straße — Platz 2", type: "Trainingsplatz", location: "München", capacity: 0, status: "operational" },
  { id: "f-4", name: "FC Bayern Campus — Platz 1", type: "Trainingsplatz", location: "München-Freimann", capacity: 0, status: "operational" },
  { id: "f-5", name: "FC Bayern Campus — Stadion", type: "Stadion", location: "München-Freimann", capacity: 2500, status: "maintenance" },
  { id: "f-6", name: "Säbener Straße — Athletikhalle", type: "Athletik", location: "München", capacity: 40, status: "operational" },
  { id: "f-7", name: "Medizinisches Zentrum Säbener Str.", type: "Medizin", location: "München", capacity: 10, status: "operational" },
  { id: "f-8", name: "Mannschaftsbus 1", type: "Fahrzeug", location: "Depot", capacity: 50, status: "operational" },
];

export const bookings: T.FacilityBooking[] = [
  { id: "fb-1", facilityId: "f-2", teamOrDept: "FC Bayern München", start: addDays(1), end: addDays(1), purpose: "Training", owner: "Vincent Kompany", status: "confirmed" },
  { id: "fb-2", facilityId: "f-2", teamOrDept: "FC Bayern Frauen", start: addDays(1), end: addDays(1), purpose: "Training", owner: "Alexander Straus", status: "conflict" },
  { id: "fb-3", facilityId: "f-1", teamOrDept: "FC Bayern München", start: addDays(3), end: addDays(3), purpose: "Bundesliga vs BVB", owner: "Operations", status: "confirmed" },
  { id: "fb-4", facilityId: "f-4", teamOrDept: "FC Bayern II", start: addDays(0), end: addDays(0), purpose: "Training", owner: "Cheftrainer FCB II", status: "confirmed" },
];

export const inventory: T.InventoryItem[] = [
  { id: "inv-1", name: "Heimtrikot-Set", category: "Ausrüstung", quantity: 40, location: "Materialraum", reorderAt: 20 },
  { id: "inv-2", name: "Auswärtstrikot-Set", category: "Ausrüstung", quantity: 35, location: "Materialraum", reorderAt: 20 },
  { id: "inv-3", name: "Spielbälle", category: "Equipment", quantity: 80, location: "Lager", reorderAt: 30 },
  { id: "inv-4", name: "Hütchen", category: "Equipment", quantity: 200, location: "Lager", reorderAt: 100 },
  { id: "inv-5", name: "Erste-Hilfe-Koffer", category: "Medizin", quantity: 12, location: "Medizinraum", reorderAt: 6 },
  { id: "inv-6", name: "Matchday Tablets", category: "Operations", quantity: 8, location: "Büro", reorderAt: 4 },
];

export const finance: T.FinanceRecord[] = [
  { id: "fr-1", category: "Spielergehälter", dept: "FC Bayern München", season: "2025/26", amount: 285_000_000, type: "budget", status: "approved", dueDate: "2026-06-30" },
  { id: "fr-2", category: "Spielergehälter", dept: "FC Bayern München", season: "2025/26", amount: 142_500_000, type: "actual", status: "paid", dueDate: addDays(-5) },
  { id: "fr-3", category: "Transferausgaben", dept: "Sport", season: "2025/26", amount: 162_500_000, type: "payable", status: "due", dueDate: addDays(60) },
  { id: "fr-4", category: "Transfereinnahmen", dept: "Sport", season: "2025/26", amount: 48_000_000, type: "receivable", status: "due", dueDate: addDays(45) },
  { id: "fr-5", category: "Operations", dept: "Operations", season: "2025/26", amount: 32_000_000, type: "budget", status: "approved", dueDate: "2026-06-30" },
  { id: "fr-6", category: "NLZ / Academy", dept: "Nachwuchs", season: "2025/26", amount: 18_000_000, type: "budget", status: "approved", dueDate: "2026-06-30" },
  { id: "fr-7", category: "Medizin & Performance", dept: "Medical", season: "2025/26", amount: 8_500_000, type: "budget", status: "approved", dueDate: "2026-06-30" },
  { id: "fr-8", category: "Beraterhonorare", dept: "Sport", season: "2025/26", amount: 12_400_000, type: "payable", status: "pending", dueDate: addDays(30) },
];

export const guardians: T.Guardian[] = players.filter(p => p.isMinor).map((p, i) => ({
  id: p.guardianId!, firstName: ["Sabine","Andrea","Stefan","Markus"][i % 4], lastName: p.lastName,
  playerId: p.id, relationship: i % 2 === 0 ? "Mutter" : "Vater",
  phone: "+49 89 XXX XXX XX", email: `erziehungsberechtigt.${p.id}@example.com`, consentSigned: i % 3 !== 0,
}));

export const developmentPlans: T.DevelopmentPlan[] = players.filter(p => p.teamId === "t-3" || p.teamId === "t-4").slice(0, 8).map((p, i) => ({
  id: `dp-${i + 1}`, playerId: p.id, goal: ["Schwacher Fuß verbessern","Taktische Positionierung","Athletik & Belastbarkeit","Entscheidungsfindung"][i % 4],
  status: ["On track","On track","Needs review","On track"][i % 4], reviewDate: addDays(30 + i * 7),
}));

export const activity: T.ActivityEvent[] = [
  { id: "a-1", timestamp: addDays(-0.2), actor: "Max Eberl", action: "Deal aktualisiert", recordType: "deal", recordId: "d-1", summary: "Wirtz-Deal in Verhandlung verschoben" },
  { id: "a-2", timestamp: addDays(-0.5), actor: "Dr. Roland Schmidt", action: "Medical Update", recordType: "medical", recordId: "med-2", summary: "Spieler für kontaktfreies Training freigegeben" },
  { id: "a-3", timestamp: addDays(-1), actor: "Vincent Kompany", action: "Training geplant", recordType: "training", recordId: "tr-1", summary: "Session 'Spielaufbau gegen Pressing' geplant" },
  { id: "a-4", timestamp: addDays(-1.4), actor: "Operations", action: "Dokument hochgeladen", recordType: "document", recordId: "doc-1", summary: "Lizenzunterlagen v3 hochgeladen" },
  { id: "a-5", timestamp: addDays(-2), actor: "Marco Neppe", action: "Scouting Report", recordType: "scouting", recordId: "sr-2", summary: "Bericht zu Doué eingereicht (Rating 8.7)" },
  { id: "a-6", timestamp: addDays(-3), actor: "Michael Diederich", action: "Finanzfreigabe", recordType: "deal", recordId: "d-2", summary: "Lukeba-Finanzierung freigegeben" },
];

export const notifications: T.Notification[] = [
  { id: "n-1", type: "deadline", title: "Transferfenster endet bald", message: "Winterfenster 2026 schließt in 14 Tagen.", read: false, createdAt: addDays(-0.1) },
  { id: "n-2", type: "contract", title: "Vertrag läuft aus", message: "3 Verträge laufen in den nächsten 90 Tagen aus.", recordType: "contract", read: false, createdAt: addDays(-0.4) },
  { id: "n-3", type: "approval", title: "Freigabe angefragt", message: "Wirtz-Deal benötigt Freigabe Finanzen.", recordType: "deal", recordId: "d-1", read: false, createdAt: addDays(-0.6) },
  { id: "n-4", type: "medical", title: "Return-to-Play Update", message: "Spieler für kontaktfreies Training freigegeben.", read: true, createdAt: addDays(-1) },
  { id: "n-5", type: "facility", title: "Platzkonflikt", message: "Säbener Platz 1 morgen doppelt belegt.", read: false, createdAt: addDays(-0.3) },
  { id: "n-6", type: "compliance", title: "Compliance fällig", message: "DFL Lizenzunterlagen in 15 Tagen fällig.", read: false, createdAt: addDays(-0.8) },
];

export const currentUser = { name: "Christoph Freund", role: "Sportdirektor" as const, initials: "CF" };

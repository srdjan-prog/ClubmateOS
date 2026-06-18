// FC Bayern Mannschaften — Datenquellen
//
// Profis: openligadb.de (Bundesliga live)
// Jugend: BFV Widget API (https://widget-prod.bfv.de)
//   - bfvTeamId = permanentId auf widget-prod.bfv.de

export type FcbTeamConfig = {
  key: string;
  label: string;
  competition: string;
  /** Filter-Name für die Bayern-Mannschaft (case-insensitive substring). */
  teamMatch: string;
  /** BFV Widget API permanentId (für U23-U12). */
  bfvTeamId?: string;
  /** Optional: openligadb shortcut (für Profis). */
  openligaShortcut?: string;
  openligaSeason?: string;
  /** Legacy fussball.de Staffel-ID (Fallback, meist blockiert). */
  staffelId?: string;
};

export const FCB_TEAMS: FcbTeamConfig[] = [
  {
    key: "profis",
    label: "Profis (Bundesliga)",
    competition: "Bundesliga",
    teamMatch: "FC Bayern München",
    openligaShortcut: "bl1",
    openligaSeason: "2025",
  },
  {
    key: "u23",
    label: "U23",
    competition: "Regionalliga Bayern",
    teamMatch: "FC Bayern München II",
    bfvTeamId: "011MID1PC4000000VTVG0001VTR8C1K7",
  },
  {
    key: "u19",
    label: "U19",
    competition: "U19 Bundesliga Süd/Südwest",
    teamMatch: "FC Bayern München",
    bfvTeamId: "011MICH8AG000000VTVG0001VTR8C1K7",
  },
  {
    key: "u17",
    label: "U17",
    competition: "U17 Bundesliga Süd/Südwest",
    teamMatch: "FC Bayern München",
    bfvTeamId: "011MIA1U40000000VTVG0001VTR8C1K7",
  },
  {
    key: "u16",
    label: "U16",
    competition: "B-Junioren Bayernliga",
    teamMatch: "FC Bayern München",
    bfvTeamId: "016PA6D304000000VV0AG80NVV8OQVTB",
  },
  {
    key: "u15",
    label: "U15",
    competition: "C-Junioren Regionalliga Süd",
    teamMatch: "FC Bayern München",
    bfvTeamId: "011MIE2L4S000000VTVG0001VTR8C1K7",
  },
  {
    key: "u14",
    label: "U14",
    competition: "C-Junioren Förderliga Bayern",
    teamMatch: "FC Bayern München",
    bfvTeamId: "011MIA8KMK000000VTVG0001VTR8C1K7",
  },
  {
    key: "u13",
    label: "U13",
    competition: "D-Junioren Förderliga Bayern",
    teamMatch: "FC Bayern München",
    bfvTeamId: "01L8FC5CEG000000VV0AG80NVVCEH5BC",
  },
  {
    key: "u12",
    label: "U12",
    competition: "D-Junioren Förderliga Bayern",
    teamMatch: "FC Bayern München",
    bfvTeamId: "011MIDFR3O000000VTVG0001VTR8C1K7",
  },
];

export const FCB_CLUB_ID = "00ES8GNHAK00001AVV0AG08LVUPGND5I";

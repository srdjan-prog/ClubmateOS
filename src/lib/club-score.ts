// Club-Score-Engine — wandelt KPI-Rohwerte in einen 0–100-Score um.
//
// Methodik (transparent & reproduzierbar):
// 1. Jeder numerische KPI wird stückweise linear gegen drei Anker normalisiert:
//      leagueWeak → 20   (unteres Tabellendrittel)
//      leagueMid  → 55   (gesicherter Mittelfeld-Bundesligist)
//      topEurope  → 85   (Top-10–20 Europa, regelmäßig CL-Achtelfinale)
//    Werte oberhalb von topEurope werden mit der gleichen Steigung wie
//    [leagueMid → topEurope] extrapoliert und bei 100 gekappt.
// 2. higherIsBetter=false invertiert die Skala (kleiner ist besser).
// 3. Kategoriale KPIs vergleichen die Klasse direkt:
//      = topEurope → 85, = leagueMid → 55, = leagueWeak → 20, sonst 50.
// 4. Der Dimensions-Score ist der gewichtete Mittelwert aller KPI-Scores.
//    Gewichte sind explizit pro Dimension hinterlegt; fehlt eine Gewichtung,
//    bekommt jeder KPI das gleiche Gewicht (1/n).

import type { CockpitDimension, KpiRow } from "./cockpit-data";

const ANCHOR_WEAK = 20;
const ANCHOR_MID = 55;
const ANCHOR_TOP = 85;
const MAX = 100;

function lerp(x: number, x0: number, x1: number, y0: number, y1: number) {
  if (x1 === x0) return y0;
  return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
}

/** Score 0–100 für einen numerischen KPI. */
export function scoreNumericKpi(
  club: number,
  weak: number,
  mid: number,
  top: number,
  higherIsBetter: boolean,
): number {
  // Niedrig-besser: an höher-besser-Skala spiegeln.
  if (!higherIsBetter) {
    const span = Math.max(weak, mid, top) + Math.min(weak, mid, top);
    return scoreNumericKpi(span - club, span - weak, span - mid, span - top, true);
  }
  // Höher-besser: weak < mid < top erwartet.
  if (club <= weak) {
    // Lineare Extrapolation nach unten, min 0.
    const slope = (ANCHOR_MID - ANCHOR_WEAK) / Math.max(mid - weak, 1e-9);
    return Math.max(0, ANCHOR_WEAK + (club - weak) * slope);
  }
  if (club <= mid) return lerp(club, weak, mid, ANCHOR_WEAK, ANCHOR_MID);
  if (club <= top) return lerp(club, mid, top, ANCHOR_MID, ANCHOR_TOP);
  // Über Top-Europa: extrapolieren mit Steigung des oberen Segments, gekappt.
  const slope = (ANCHOR_TOP - ANCHOR_MID) / Math.max(top - mid, 1e-9);
  return Math.min(MAX, ANCHOR_TOP + (club - top) * slope);
}

export interface KpiScore {
  key: string;
  label: string;
  score: number;        // 0–100
  weight: number;       // 0–1
  contribution: number; // score * weight
  rationale: string;    // kurze Erklärung
}

export interface DimensionScore {
  total: number;        // 0–100, gewichteter Mittelwert
  breakdown: KpiScore[];
  weightSum: number;
}

/** Explizite Gewichte pro Dimension. Schlüssel = KPI.key. Sollte zu 1 summieren.
 *  Begründungen sind kurz in WEIGHT_RATIONALES gespiegelt (für UI-Tooltips & Pitch). */
export const KPI_WEIGHTS: Record<string, Record<string, number>> = {
  // ─── Sporting Performance ─────────────────────────────────────────────
  // Logik: UEFA-Koeffizient = härteste externe Validierung (CL-Niveau).
  // Punkte/Spiel und xG-Diff bilden Output + zugrundeliegende Qualität ab.
  "sporting-performance": {
    uefa_coeff: 0.20,
    points_per_game: 0.14,
    xg_diff_per_90: 0.14,
    league_position: 0.12,
    form_last_5: 0.08,
    xg_for_avg: 0.06,
    xg_against_avg: 0.06,
    ppda: 0.06,
    shot_conversion_pct: 0.06,
    possession_pct: 0.04,
    attacks_opp_half_pct: 0.04,
  },

  // ─── Finanzielle Gesundheit ───────────────────────────────────────────
  // Logik: FFP-Status & Personalkostenquote sind existenzkritisch
  // (Lizenz-Entzug-Risiko). Liquidität vor Profitabilität, Umsatz nachrangig.
  "financial-health": {
    ffp_status: 0.20,
    wage_ratio_pct: 0.18,        // UEFA Squad Cost Ratio < 70 %
    liquidity_runway_months: 0.16,
    ebitda_margin_pct: 0.14,
    leverage_ratio: 0.14,        // Net Debt / EBITDA
    total_revenue: 0.18,         // Skalen-Indikator (Top-5-Liga-Niveau)
  },

  // ─── Transferbilanz & Effizienz ───────────────────────────────────────
  // Logik: ROI + Trefferquote = "machen wir die richtigen Käufe?".
  // Obligo-Risiko & Net Spend sind Bilanz-Hebel mit Kapitalbindung.
  "transfer-efficiency": {
    roi_pct: 0.20,
    hit_rate_pct: 0.16,
    eur_per_point: 0.14,
    net_spend_3y: 0.12,
    obligo_risk_eur: 0.10,       // Pflichtkauf-Trigger
    loan_option_value_eur: 0.10, // werthaltige Kaufoptionen
    loans_expiring_30d: 0.10,    // Handlungsdruck
    active_loans_count: 0.08,    // Portfolio-Größe (kategorial)
  },

  // ─── Kaderqualität & Tiefe ────────────────────────────────────────────
  // Logik: Marktwert = härteste Kaderbewertung. Tiefe & Peak-Age sichern
  // die Saison ab. Eigengewächse + Vertragsrisiken nachgelagert.
  "squad-quality": {
    total_market_value_eur: 0.20,
    depth_score: 0.16,
    peak_age_pct: 0.12,
    a_internationals: 0.10,
    avg_market_value_eur: 0.10,
    intl_players_pct: 0.08,
    contracts_expiring_pct: 0.10, // Cliff-Risiko
    homegrown_pct: 0.08,
    avg_age: 0.06,
  },

  // ─── Talentförderung & Academy ────────────────────────────────────────
  // Logik: Eigengewächs-Minuten + Conversion = harter Output der Akademie.
  // Verkaufsprofit zeigt monetären Hebel. UEFA-Homegrown = Compliance.
  "talent-development": {
    homegrown_minutes_pct: 0.20,
    academy_to_pro_conversion_pct: 0.18,
    talent_sale_profit_eur: 0.18,
    uefa_homegrown_count: 0.14,   // Pflicht 8/25
    evaluation_score_avg: 0.10,
    pro_debut_age_avg: 0.10,
    training_cost_per_player_eur: 0.10,
  },

  // ─── Medical & Performance Science ────────────────────────────────────
  // Logik: Verfügbarkeit der Leistungsträger und Squad-Days-Lost
  // entscheiden Saisonen. Wiederverletzungen = Indikator für Reha-Qualität.
  "medical-performance": {
    core_availability_pct: 0.20,
    squad_days_lost: 0.16,
    reinjury_rate_pct: 0.14,
    severe_injuries: 0.12,
    injury_days_per_player: 0.10,
    acwr_compliance_pct: 0.10,    // proaktives Load-Management
    training_vs_match_ratio: 0.08,
    hrv_morning_avg: 0.06,
    training_load_score: 0.04,
  },
};

/** Kurze fachliche Begründung pro Dimension — wird in der UI angezeigt. */
export const DIMENSION_WEIGHT_RATIONALE: Record<string, string> = {
  "sporting-performance":
    "UEFA-Koeffizient (20 %) ist die einzige externe Validierung auf CL-Niveau, deshalb höchstes Gewicht. PPG + xG-Diff (je 14 %) verbinden Ergebnis und zugrundeliegende Qualität.",
  "financial-health":
    "FFP-Status (20 %) und Personalkostenquote (18 %) sind existenzbedrohend bei Verstoß (Lizenz-Risiko). Liquidität vor Profitabilität, Umsatz als Skalen-Indikator.",
  "transfer-efficiency":
    "ROI (20 %) + Trefferquote (16 %) messen, ob Transfers funktionieren. Obligo-Risiko & Net Spend bilden Bilanz-Hebel ab.",
  "squad-quality":
    "Gesamt-Marktwert (20 %) ist die härteste externe Kaderbewertung, Backup-Tiefe (16 %) schützt vor Verletzungs-Saisons. Vertragsrisiko stärker als Alter.",
  "talent-development":
    "Eigengewächs-Minuten (20 %) + Conversion (18 %) + Verkaufsprofit (18 %) sind der harte ROI-Beweis einer Akademie. UEFA-Homegrown ist Pflicht-Compliance.",
  "medical-performance":
    "Verfügbarkeit der Top-11 (20 %) entscheidet Saisons; Wiederverletzungen (14 %) zeigen Reha-Qualität. ACWR steht für proaktives Load-Management.",
};

function scoreKpi(k: KpiRow): { score: number; rationale: string } {
  const better = k.higherIsBetter !== false;
  if (typeof k.clubValue === "number") {
    const weak = Number(k.benchmarks.leagueWeak);
    const mid = Number(k.benchmarks.leagueMid);
    const top = Number(k.benchmarks.topEurope);
    const club = k.clubValue;
    const s = scoreNumericKpi(club, weak, mid, top, better);
    const dir = better ? "höher" : "niedriger";
    const vsTop = better ? club - top : top - club;
    const vsTopTxt = vsTop >= 0 ? `+${vsTop.toFixed(2)} besser als Top-Europa` : `${vsTop.toFixed(2)} unter Top-Europa`;
    return {
      score: s,
      rationale: `Club ${club} vs. Top ${top} / Mittel ${mid} / Schwach ${weak} (${dir} = besser) → ${vsTopTxt}`,
    };
  }
  // Kategorial
  const c = String(k.clubValue);
  if (c === String(k.benchmarks.topEurope)) return { score: ANCHOR_TOP, rationale: `Status "${c}" entspricht Top-Europa` };
  if (c === String(k.benchmarks.leagueMid)) return { score: ANCHOR_MID, rationale: `Status "${c}" entspricht Liga-Mittel` };
  if (c === String(k.benchmarks.leagueWeak)) return { score: ANCHOR_WEAK, rationale: `Status "${c}" entspricht Liga-Schwach` };
  return { score: 50, rationale: `Status "${c}" nicht klassifiziert → neutral 50` };
}

export function computeDimensionScore(d: CockpitDimension): DimensionScore {
  const explicit = KPI_WEIGHTS[d.id];
  const breakdown: KpiScore[] = d.kpis.map((k) => {
    const w = explicit?.[k.key] ?? 1 / d.kpis.length;
    const { score, rationale } = scoreKpi(k);
    return { key: k.key, label: k.label, score, weight: w, contribution: score * w, rationale };
  });
  const weightSum = breakdown.reduce((a, b) => a + b.weight, 0) || 1;
  const total = breakdown.reduce((a, b) => a + b.contribution, 0) / weightSum;
  return { total, breakdown, weightSum };
}

/** Aggregate: compute live score per dimension (KPI-weighted, same engine).
 *  Use this for the Radar / Overall instead of the static `clubScore` field. */
export function getAllClubScores(dims: CockpitDimension[]): Array<{
  id: string;
  title: string;
  shortTitle: string;
  weight: number;
  score: number;
  staticScore: number;
  delta: number;
}> {
  return dims.map((d) => {
    const s = Math.round(computeDimensionScore(d).total);
    return {
      id: d.id,
      title: d.title,
      shortTitle: d.shortTitle,
      weight: d.weight,
      score: s,
      staticScore: d.clubScore,
      delta: s - d.clubScore,
    };
  });
}

/** Gewichteter Overall-Score über die Live-KPI-Engine (statt statischem clubScore). */
export function computedOverallScore(dims: CockpitDimension[]): number {
  const all = getAllClubScores(dims);
  const weightSum = all.reduce((a, x) => a + x.weight, 0) || 1;
  const total = all.reduce((a, x) => a + x.score * x.weight, 0);
  return Math.round(total / weightSum);
}

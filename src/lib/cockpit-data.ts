// Cockpit data model — 10 C-Level performance dimensions for a top football club.
// Scores are 0–100. Benchmarks represent typical clusters in top-5 European leagues.
// Sources for the formulas/KPIs mirror Claude's Supabase-based finance_monthly /
// v_finance_kpis / v_transfer_roi proposal but are rendered against in-memory
// demo data here. The same KPI keys can later be backed by Supabase views without
// touching the UI.

export type BenchmarkProfile = "topEurope" | "leagueMid" | "leagueWeak";

export interface KpiRow {
  /** stable key — matches the column name when wired to Supabase views */
  key: string;
  label: string;
  unit?: string;
  /** raw club value (display) */
  clubValue: number | string;
  /** typical values per benchmark profile (display only, same unit) */
  benchmarks: Record<BenchmarkProfile, number | string>;
  /** higher is better? used for the comparison hint */
  higherIsBetter?: boolean;
  description?: string;
}

export interface CockpitDimension {
  id: string;
  title: string;
  shortTitle: string;
  /** lucide icon name — resolved in the component to avoid coupling here */
  iconKey: string;
  /** weight for the overall weighted score (0–1) */
  weight: number;
  /** current 0–100 score for the club */
  clubScore: number;
  /** benchmark scores 0–100 */
  benchmarks: Record<BenchmarkProfile, number>;
  /** plain-language summary of the current status */
  summary: string;
  /** detailed KPI breakdown shown on the dimension page */
  kpis: KpiRow[];
  /** data sources where the KPIs would come from in production */
  dataSources: string[];
  /** suggested SQL view name (Claude's pattern) */
  suggestedView?: string;
  /** optional production data pipeline detail (rendered on detail page) */
  dataPipeline?: {
    freshness: string;
    tables?: string[];
    views?: string[];
    providers?: { name: string; tier: "primary" | "secondary" | "fallback"; cost?: string; note?: string }[];
    notes?: string[];
  };
}


export const benchmarkLabels: Record<BenchmarkProfile, string> = {
  topEurope: "Top Europa",
  leagueMid: "Liga-Mittel",
  leagueWeak: "Liga-Schwach",
};

export const benchmarkColors: Record<BenchmarkProfile, string> = {
  topEurope: "hsl(217 91% 60%)",
  leagueMid: "hsl(142 71% 45%)",
  leagueWeak: "hsl(35 92% 55%)",
};

export const clubScoreColor = "hsl(0 84% 60%)";

export const dimensions: CockpitDimension[] = [
  {
    id: "financial-health",
    title: "Finanzielle Gesundheit",
    shortTitle: "Finance",
    iconKey: "Wallet",
    weight: 0.14,
    clubScore: 82,
    benchmarks: { topEurope: 80, leagueMid: 55, leagueWeak: 32 },
    summary:
      "Solide EBITDA-Marge, Personalkostenquote unter UEFA-Squad-Cost-Ratio-Ziel von 70%, hoher Liquiditäts-Runway.",
    suggestedView: "v_finance_kpis",
    dataSources: ["DATEV/SAP-Export → finance_monthly", "UEFA FFP-Snapshots → ffp_snapshots"],
    kpis: [
      { key: "total_revenue", label: "Gesamtumsatz", unit: "€m", clubValue: 854, benchmarks: { topEurope: 720, leagueMid: 180, leagueWeak: 70 }, higherIsBetter: true },
      { key: "ebitda_margin_pct", label: "EBITDA-Marge", unit: "%", clubValue: 14.2, benchmarks: { topEurope: 12, leagueMid: 6, leagueWeak: -2 }, higherIsBetter: true },
      { key: "wage_ratio_pct", label: "Personalkostenquote", unit: "%", clubValue: 56, benchmarks: { topEurope: 62, leagueMid: 72, leagueWeak: 88 }, higherIsBetter: false, description: "UEFA-Ziel < 70%" },
      { key: "liquidity_runway_months", label: "Liquiditäts-Runway", unit: "Monate", clubValue: 8.4, benchmarks: { topEurope: 6, leagueMid: 3, leagueWeak: 1.2 }, higherIsBetter: true },
      { key: "leverage_ratio", label: "Net Debt / EBITDA", unit: "x", clubValue: 0.4, benchmarks: { topEurope: 1.2, leagueMid: 3.0, leagueWeak: 6.5 }, higherIsBetter: false },
      { key: "ffp_status", label: "FFP-Status", clubValue: "compliant", benchmarks: { topEurope: "compliant", leagueMid: "warning", leagueWeak: "breach" } },
    ],
  },
  {
    id: "transfer-efficiency",
    title: "Transferbilanz & Effizienz",
    shortTitle: "Transfers",
    iconKey: "ArrowLeftRight",
    weight: 0.10,
    clubScore: 71,
    benchmarks: { topEurope: 70, leagueMid: 50, leagueWeak: 30 },
    summary:
      "Positive ROI auf jüngste Zugänge, kontrollierter Net Spend, gute Trefferquote. Leih-Portfolio inkl. Kaufoptionen wird täglich gegen Marktwerte und Einsatzschwellen geprüft — Obligo-Trigger (z.B. Pflichtkauf nach 15./20. Liga-Einsatz) und auslaufende Optionen werden 30 Tage vorab gemeldet.",
    suggestedView: "v_transfer_roi · v_active_loans · v_loan_option_alerts",
    dataSources: [
      "transfers (buy/sell/loan_in/loan_out/loan_return/free)",
      "loan_details (1:1 Extension: Leihgebühr, Gehaltsanteil, Kaufoption, Recall, Pflichteinsätze)",
      "player_market_values (Transfermarkt-Snapshot, wöchentlich)",
      "v_transfer_roi (ROI = (Verkaufserlös + ΔMarktwert) / Ablösesumme)",
      "v_active_loans (alle laufenden Leihen + days_remaining + option_attractive)",
    ],
    dataPipeline: {
      freshness: "transfers/loan_details Echtzeit · Marktwerte wöchentlich · process_expired_loans Job täglich 06:00 · Option-Alert T-30/T-14/T-7",
      tables: [
        "transfers (Kerntabelle, alle Richtungen)",
        "loan_details (1:1 zu transfers · loan_start/end, loan_fee_eur, salary_contribution_pct, has_purchase_option, option_price_eur, option_type 'optional'|'obligatory', option_deadline, recall_clause, min_appearances, status 'active'|'returned'|'option_exercised'|'recalled')",
        "player_market_values (für Option-Attraktivität: market_value > option_price_eur)",
        "player_appearances (zählt gegen min_appearances für Obligo-Trigger)",
      ],
      views: [
        "v_transfer_roi (3-Jahres-ROI je Zugang)",
        "v_active_loans (Status-Übersicht, days_remaining, days_to_option_deadline, option_attractive)",
        "v_loan_option_alerts (auslaufende Optionen + drohende Pflichtkäufe)",
      ],
      providers: [
        { name: "Transfermarkt API", tier: "primary", cost: "~2.4k €/J", note: "Marktwerte + Transfer-Historie, wöchentlicher Snapshot in player_market_values" },
        { name: "DFL / Liga-Datafeed", tier: "primary", cost: "Liga-Mitgliedschaft", note: "Einsatzminuten für min_appearances-Trigger (Obligo)" },
        { name: "Capology", tier: "secondary", cost: "~1.8k €/J", note: "Gehaltsdaten für salary_contribution_pct-Validierung" },
        { name: "Manual entry (Sportdirektor)", tier: "primary", cost: "0", note: "Loan-Klauseln (Recall, Pflichteinsätze, Optionspreis) — keine API liefert das, Eingabe in /transfers → Deal-Drawer → Financials-Tab" },
      ],
      notes: [
        "State-Machine (loan_details.status): active → returned | option_exercised | recalled. Jeder Übergang triggert UPDATE players.current_club_id — ohne diese Logik stimmt der Kader-Marktwert nach dem ersten Leihgeschäft nicht mehr.",
        "process_expired_loans (Daily Cron): markiert loan_end < today als 'returned', prüft min_appearances und kippt option_type='obligatory' bei Erreichen auf 'option_exercised' (Pflichtkauf). Verhindert Vertragsbruch bei Übersehen durch Sportdirektor.",
        "Drei Loan-Richtungen als eigene transfer_type-Werte: loan_out (eigener Spieler raus), loan_in (fremder rein), loan_return (Rückkehr). Kein NULL-Tristate.",
        "Eingabepunkt: /transfers (Deal-Pipeline) → Drawer → Tabs Overview/Financials/Checklist. Loan-Felder werden im Financials-Tab gepflegt; Szenario-Planung unter /transfer-simulator.",
        "Cross-Link: Squad-Quality (Leih-Spieler zählen nicht als Kadertiefe), Talent (loan_out für U21-Entwicklung zählt positiv auf Academy-ROI), Finance (loan_fee_eur + salary_contribution_pct fließen in finance_monthly).",
      ],
    },
    kpis: [
      { key: "net_spend_3y", label: "Net Spend (3J)", unit: "€m", clubValue: -22, benchmarks: { topEurope: 180, leagueMid: 40, leagueWeak: -10 }, higherIsBetter: false, description: "SUM(transfer_fee_in) − SUM(transfer_fee_out) inkl. Leihgebühren netto" },
      { key: "roi_pct", label: "Ø ROI Zugänge", unit: "%", clubValue: 38, benchmarks: { topEurope: 25, leagueMid: 5, leagueWeak: -20 }, higherIsBetter: true, description: "(Verkaufserlös + akt. Marktwert − Ablöse) / Ablöse · rolling 3J" },
      { key: "hit_rate_pct", label: "Trefferquote (>20 Spiele)", unit: "%", clubValue: 78, benchmarks: { topEurope: 70, leagueMid: 50, leagueWeak: 35 }, higherIsBetter: true, description: "Anteil Zugänge mit ≥20 Pflichtspielen in Saison 1" },
      { key: "eur_per_point", label: "€ pro Liga-Punkt", unit: "€m", clubValue: 2.8, benchmarks: { topEurope: 3.5, leagueMid: 1.8, leagueWeak: 1.2 }, higherIsBetter: false, description: "Kaderkosten / Liga-Punkte — Effizienz-Proxy" },
      { key: "active_loans_count", label: "Aktive Leihen (in/out)", clubValue: "3 / 7", benchmarks: { topEurope: "2 / 8", leagueMid: "4 / 5", leagueWeak: "6 / 2" }, description: "v_active_loans WHERE loan_status='active'" },
      { key: "loan_option_value_eur", label: "Attraktive Kaufoptionen", unit: "€m", clubValue: 18.5, benchmarks: { topEurope: 12, leagueMid: 4, leagueWeak: 1 }, higherIsBetter: true, description: "SUM(market_value − option_price) WHERE option_attractive=true" },
      { key: "obligo_risk_eur", label: "Obligo-Risiko offen", unit: "€m", clubValue: 6.0, benchmarks: { topEurope: 8, leagueMid: 4, leagueWeak: 2 }, higherIsBetter: false, description: "SUM(option_price) bei option_type='obligatory' AND Einsätze nahe min_appearances" },
      { key: "loans_expiring_30d", label: "Auslaufend ≤30 Tage", clubValue: 2, benchmarks: { topEurope: 1, leagueMid: 2, leagueWeak: 3 }, higherIsBetter: false, description: "v_active_loans WHERE days_remaining ≤ 30 — triggert Recall/Entscheidung" },
    ],
  },
  {
    id: "sporting-performance",
    title: "Sportliche Performance",
    shortTitle: "Sportlich",
    iconKey: "Trophy",
    weight: 0.16,
    clubScore: 88,
    benchmarks: { topEurope: 85, leagueMid: 55, leagueWeak: 28 },
    summary:
      "Champions-League-Stammgast, Top-3 in der Liga, überdurchschnittliche xG-Differenz, hoher Pressing-Wert (niedrige PPDA). Datenpipeline: Opta-Feed 15 Min nach Abpfiff, StatsBomb-Events nach ~2h.",
    suggestedView: "v_season_performance",
    dataSources: [
      "match_stats (1 Row / Spiel, Opta + StatsBomb)",
      "v_season_performance (Saison-Aggregat, Form last 5)",
      "v_rolling_10 (rollierender 10-Spiele-Schnitt für Trend)",
      "Liga-Tabelle (DFL) · UEFA-Koeffizient",
    ],
    dataPipeline: {
      freshness: "Opta T+15 Min · StatsBomb T+2h · UEFA-Koeffizient täglich",
      tables: ["match_stats", "match_events (StatsBomb x/y)", "clubs"],
      views: ["v_season_performance", "v_rolling_10", "v_league_table"],
      providers: [
        { name: "API-Sports", tier: "primary", cost: "50 €/Mo", note: "Einstieg kleine Clubs, deckt Punkte/xG/Possession ab" },
        { name: "StatsBomb Open Data", tier: "secondary", cost: "kostenlos", note: "Backtesting & PPDA-Pipeline-Entwicklung" },
        { name: "Opta Full License", tier: "fallback", cost: "ab ~5-stellig/Jahr", note: "Erst bei produktivem Cockpit + bewiesenem ROI" },
      ],
      notes: [
        "calculate_ppda() ist die aufwendigste Funktion — braucht Event-Level x/y-Koordinaten (nur Opta/StatsBomb).",
        "Form-Score = SUM(points) der letzten 5 Spiele (Subquery in v_season_performance).",
        "Score-Engine mappt Roh-KPIs → 0–100 via Min-Max gegen Top-Europa-Cluster.",
      ],
    },
    kpis: [
      { key: "league_position", label: "Liga-Platz (Ø 3J)", clubValue: 1.7, benchmarks: { topEurope: 2.5, leagueMid: 9, leagueWeak: 15 }, higherIsBetter: false },
      { key: "points_per_game", label: "Punkte pro Spiel", clubValue: 2.18, benchmarks: { topEurope: 2.0, leagueMid: 1.3, leagueWeak: 0.9 }, higherIsBetter: true, description: "AVG(points) aus v_season_performance" },
      { key: "form_last_5", label: "Form (Punkte letzte 5)", clubValue: 13, benchmarks: { topEurope: 11, leagueMid: 7, leagueWeak: 4 }, higherIsBetter: true },
      { key: "xg_diff_per_90", label: "xG-Differenz / 90", clubValue: 1.24, benchmarks: { topEurope: 0.9, leagueMid: 0.05, leagueWeak: -0.7 }, higherIsBetter: true, description: "AVG(xg_for - xg_against)" },
      { key: "xg_for_avg", label: "xG erzielt / Spiel", clubValue: 2.15, benchmarks: { topEurope: 1.85, leagueMid: 1.25, leagueWeak: 0.85 }, higherIsBetter: true },
      { key: "xg_against_avg", label: "xG kassiert / Spiel", clubValue: 0.91, benchmarks: { topEurope: 0.95, leagueMid: 1.35, leagueWeak: 1.75 }, higherIsBetter: false },
      { key: "ppda", label: "PPDA (Pressing-Intensität)", clubValue: 8.6, benchmarks: { topEurope: 10, leagueMid: 13, leagueWeak: 16 }, higherIsBetter: false, description: "Passes Allowed Per Defensive Action — niedriger = aggressiveres Pressing" },
      { key: "possession_pct", label: "Ballbesitz", unit: "%", clubValue: 61.4, benchmarks: { topEurope: 57, leagueMid: 49, leagueWeak: 43 }, higherIsBetter: true },
      { key: "attacks_opp_half_pct", label: "Angriffe in gegn. Hälfte", unit: "%", clubValue: 68, benchmarks: { topEurope: 62, leagueMid: 52, leagueWeak: 43 }, higherIsBetter: true },
      { key: "shot_conversion_pct", label: "Torquote (Schüsse → Tore)", unit: "%", clubValue: 14.8, benchmarks: { topEurope: 13, leagueMid: 9, leagueWeak: 6 }, higherIsBetter: true },
      { key: "uefa_coeff", label: "UEFA-Koeffizient", clubValue: 120, benchmarks: { topEurope: 105, leagueMid: 45, leagueWeak: 10 }, higherIsBetter: true },
    ],
  },

  {
    id: "squad-quality",
    title: "Kaderqualität & Tiefe",
    shortTitle: "Kader",
    iconKey: "Users",
    weight: 0.10,
    clubScore: 84,
    benchmarks: { topEurope: 82, leagueMid: 50, leagueWeak: 30 },
    summary:
      "Hoher Gesamtmarktwert, gute Altersbalance (Ø 26,4 J, 58 % Peak-Age), 18 A-Nationalspieler, Backup-Tiefe-Score 7,4/10.",
    dataSources: [
      "Transfermarkt.de (Scraper / API-Partner)",
      "CIES Football Observatory (Altersstruktur-Benchmarks)",
      "FIFA / Verbandsseiten (Nationalspieler-Status, täglich)",
      "Internes HR-/Kaderplaner-System (Positionen, Verträge, Rollen)",
    ],
    suggestedView: "v_squad_current",
    kpis: [
      { key: "total_market_value_eur", label: "Gesamt-Marktwert", unit: "€m", clubValue: 920, benchmarks: { topEurope: 750, leagueMid: 180, leagueWeak: 60 }, higherIsBetter: true, description: "squad_snapshots.total_market_value (monatlich)" },
      { key: "avg_market_value_eur", label: "Ø Marktwert / Spieler", unit: "€m", clubValue: 34.1, benchmarks: { topEurope: 28, leagueMid: 7, leagueWeak: 2 }, higherIsBetter: true, description: "Summe Marktwerte / Kaderanzahl" },
      { key: "avg_age", label: "Ø Alter", unit: "J", clubValue: 26.4, benchmarks: { topEurope: 26, leagueMid: 27, leagueWeak: 28.5 }, description: "EXTRACT(YEAR FROM age(date_of_birth))" },
      { key: "peak_age_pct", label: "Peak-Age-Anteil (24–28)", unit: "%", clubValue: 58, benchmarks: { topEurope: 55, leagueMid: 42, leagueWeak: 30 }, higherIsBetter: true, description: "Spieler im Peak / Kader × 100 — CIES-Benchmark" },
      { key: "depth_score", label: "Backup-Tiefe Score", unit: "/10", clubValue: 7.4, benchmarks: { topEurope: 7.8, leagueMid: 5.0, leagueWeak: 3.0 }, higherIsBetter: true, description: "Ø(Backup-MW / Starter-MW) × 10 pro Position — eigenentwickelt" },
      { key: "a_internationals", label: "A-Nationalspieler", clubValue: 18, benchmarks: { topEurope: 15, leagueMid: 7, leagueWeak: 2 }, higherIsBetter: true, description: "EXISTS in player_international_status WHERE is_active" },
      { key: "intl_players_pct", label: "A-Nationalspieler-Quote", unit: "%", clubValue: 67, benchmarks: { topEurope: 58, leagueMid: 28, leagueWeak: 8 }, higherIsBetter: true, description: "Aktive Nationalspieler / Kader × 100" },
      { key: "homegrown_pct", label: "Eigengewächse", unit: "%", clubValue: 22, benchmarks: { topEurope: 30, leagueMid: 22, leagueWeak: 14 }, higherIsBetter: true, description: "players.is_homegrown = TRUE / Kader × 100" },
      { key: "contracts_expiring_pct", label: "Verträge < 12 Monate", unit: "%", clubValue: 18, benchmarks: { topEurope: 15, leagueMid: 22, leagueWeak: 35 }, higherIsBetter: false, description: "contract_status IN ('expiring','watch') aus v_squad_current" },
    ],
    dataPipeline: {
      freshness: "Marktwerte täglich · Nationalspieler täglich · Snapshot monatlich",
      tables: ["players (erweitert)", "player_international_status", "player_market_values", "squad_snapshots"],
      views: ["v_squad_current"],
      providers: [
        { name: "Transfermarkt.de", tier: "primary", cost: "Scraper / API-Partner", note: "Marktwerte, Vertragslaufzeiten, Positionen — Pflicht-Quelle, baut auf players-Tabelle aus Transfers-Dimension auf" },
        { name: "CIES Football Observatory", tier: "secondary", cost: "frei / Report-Abo", note: "Altersstruktur- und Peak-Age-Benchmarks für Top-5-Ligen" },
        { name: "FIFA / Verbände", tier: "secondary", cost: "frei (Scraping)", note: "Aktiver Nationalspieler-Status, Caps, Confederation — täglich prüfbar" },
        { name: "Opta / StatsPerform", tier: "fallback", cost: "5-stellig p.a.", note: "Nur bei Bedarf für tieferes Positions-Mapping" },
      ],
      notes: [
        "Kein Duplikat-Schema: ALTER TABLE players ADD position_group, position_detail, squad_role, is_homegrown, current_club_id — erweitert die Transfers-players-Tabelle.",
        "squad_snapshots speichert monatlich (statt overwrite) → Trend-Analyse: Ø-Marktwert-Entwicklung 12M, Altersdrift, Backup-Score-Trend.",
        "Backup-Tiefe-Score-Logik bewusst simpel: Ø(Backup-MW / Starter-MW) × 10 pro Positionsgruppe. 8+ = Bundesliga-Spitze, <4 = echte Schwachstelle. Nirgendwo zu kaufen — Eigenentwicklung.",
        "Cron: nightly Marktwert-Sync (Transfermarkt), nightly Nationalspieler-Check (FIFA), 1×/Monat squad_snapshot-Insert via pg_cron.",
      ],
    },
  },
  {
    id: "talent-development",
    title: "Talentförderung & Academy",
    shortTitle: "Akademie",
    iconKey: "GraduationCap",
    weight: 0.08,
    clubScore: 64,
    benchmarks: { topEurope: 72, leagueMid: 55, leagueWeak: 38 },
    summary:
      "Fast komplett intern — Karriere-Lebenslauf vom U9-Eintritt bis Profivertrag/Verkauf. Eigengewächs-Minuten unter Top-Europa, aber Sell-On-Klauseln + DFL-Ausbildungsentschädigung erzeugen stabilen Cash-Flow. UEFA-Homegrown-Pflicht (8/25) wird täglich auf Compliance geprüft.",
    dataSources: [
      "DFL-Datendienst (Spielminuten Profis, Bundesliga-Paket)",
      "UEFA-Lizenzierungssystem (Homegrown-Meldung, Pflicht/kostenlos)",
      "Internes Academy-Management (TalentConnect o. ä., SaaS)",
      "Manuelle Halbjahres-Evaluationen (Trainer + Akademie-Direktor)",
    ],
    suggestedView: "v_academy_kpis",
    kpis: [
      { key: "homegrown_minutes_pct", label: "Eigengewächse-Minuten im Profi-Kader", unit: "%", clubValue: 22, benchmarks: { topEurope: 32, leagueMid: 22, leagueWeak: 12 }, higherIsBetter: true, description: "SUM(player_match_stats.minutes_played) FILTER (is_homegrown) / SUM(minutes_played) × 100 — wöchentlich" },
      { key: "academy_to_pro_conversion_pct", label: "Academy → Profi Conversion (5J)", unit: "%", clubValue: 8, benchmarks: { topEurope: 12, leagueMid: 6, leagueWeak: 2 }, higherIsBetter: true, description: "COUNT(academy_players) FILTER (promoted_to_pro) / COUNT(*) × 100 — rolling 5 Jahre (U17–U19-Kohorten)" },
      { key: "talent_sale_profit_eur", label: "Talent-Verkauf-Profit (3J)", unit: "€m", clubValue: 42, benchmarks: { topEurope: 60, leagueMid: 18, leagueWeak: 4 }, higherIsBetter: true, description: "SUM(sale_price) − SUM(total_training_cost) für sold-Status — rolling 3J. Inkl. Sell-On-Klauseln." },
      { key: "uefa_homegrown_count", label: "UEFA Homegrown im 25er-Kader", clubValue: 9, benchmarks: { topEurope: 11, leagueMid: 8, leagueWeak: 6 }, higherIsBetter: true, description: "Pflicht: min. 8/25. Täglicher Cron prüft 90-Tage-Frist vor UEFA-Meldung." },
      { key: "pro_debut_age_avg", label: "Ø Alter Profi-Debüt", unit: "J", clubValue: 19.4, benchmarks: { topEurope: 19.2, leagueMid: 20.1, leagueWeak: 21.0 }, higherIsBetter: false, description: "AVG(pro_debut_age) der promoted academy_players — jünger = mutigere Linie" },
      { key: "training_cost_per_player_eur", label: "Ausbildungskosten / Spieler (Schnitt)", unit: "€k", clubValue: 185, benchmarks: { topEurope: 220, leagueMid: 95, leagueWeak: 40 }, higherIsBetter: true, description: "AVG(total_training_cost) — DFL-Ausbildungsentschädigung-konform. Nenner im ROI-Rechner." },
      { key: "evaluation_score_avg", label: "Ø Spielerbewertung (1-10)", clubValue: 7.2, benchmarks: { topEurope: 7.4, leagueMid: 6.5, leagueWeak: 5.8 }, higherIsBetter: true, description: "AVG(academy_career_events.evaluation_score) letzte 6 Monate — Trainer + Akademie-Direktor" },
    ],
    dataPipeline: {
      freshness: "Spielminuten wöchentlich (nach Spieltag) · Karriere-Events on-event (unveränderlich) · UEFA-Homegrown-Check täglich 06:00 · ROI-View nach jedem Transfer + monatlich",
      tables: ["academy_players", "academy_career_events (Event-Log, append-only)", "player_match_stats"],
      views: [
        "v_academy_kpis (aggregiert pro club_id × season — Conversion, Minutes, ROI)",
        "v_uefa_homegrown_check (täglich, mit 90-Tage-Frühwarnung vor Meldefrist)",
        "v_academy_roi (Verkaufserlöse + Sell-On – total_training_cost, rolling 3J)",
      ],
      providers: [
        { name: "DFL-Datendienst", tier: "primary", cost: "Bundesliga-Lizenzpaket (bereits vorhanden)", note: "Profi-Spielminuten + is_homegrown-Flag pro Spieler/Match → player_match_stats. Keine Zusatzkosten." },
        { name: "UEFA-Lizenzierungssystem", tier: "primary", cost: "kostenlos (Pflichtmeldung)", note: "Homegrown-Quote 8/25 muss gemeldet werden. Wir spiegeln Stand in v_uefa_homegrown_check und alerten 90 Tage vorher." },
        { name: "Internes Academy-Management (TalentConnect o. ä.)", tier: "primary", cost: "SaaS ~3–8k €/J", note: "Trainer pflegen academy_career_events (joined/team_change/evaluation/contract/promoted/sold/released) + halbjährliche Evaluation 1–10. Append-only, nie überschreiben." },
        { name: "Manuelle Halbjahres-Evaluationen", tier: "secondary", cost: "intern (Trainerzeit)", note: "evaluation_score in academy_career_events. Halbjährlich, dokumentiert wer (recorded_by) wann (event_date) entschieden hat — wichtig für 10-Jahre-Nachvollziehbarkeit." },
      ],
      notes: [
        "Herzstück = academy_career_events: unveränderliches Event-Log über 10+ Jahre Karriere. Status (active/promoted/sold/released/loan) wird nie überschrieben — in 10 Jahren noch nachvollziehbar, wann genau welche Entscheidung getroffen wurde.",
        "DFL-Ausbildungsentschädigung (total_training_cost) ist Nenner im ROI-Rechner. Viele Clubs wissen nicht, was ein Spieler wirklich gekostet hat — mit diesem Schema automatisch. C-Level-Wert: ein 40-Mio-Verkauf gegen 1,8 Mio Ausbildungskosten = klare ROI-Story.",
        "UEFA-Homegrown-Alert: 90 Tage vor Meldefrist ist der letzte mögliche Zeitpunkt, einen Transfer compliance-konform zu planen. Daily Cron auf v_uefa_homegrown_check triggert Alert an Sporting Director + Academy Director.",
        "sell_on_clause_pct in academy_players: jeder verkaufte Eigengewächs-Spieler hat Sell-On-Anteil → Folge-Cashflow bei Weiterverkauf wird automatisch in v_academy_roi mitgerechnet.",
        "Cross-Link Transfereffizienz: homegrown_minutes_pct + academy_to_pro_conversion_pct fließen in „Eigengewächs-Quote“ der Transfer-Dimension. Cross-Link Squad-Tiefe: aktive U23/U19-Spieler mit Profivertrag = Backup-Pool ohne Transferkosten.",
        "DSGVO: Minors (joined_age < 18) brauchen Guardian-Consent (siehe Academy-Route). C-Level sieht nur v_academy_kpis (aggregiert, keine Einzelnamen) — Detail-Bewertungen + notes nur für Akademie-Direktor + Trainer-Rolle.",
      ],
    },
  },
  {
    id: "commercial-strength",
    title: "Kommerzielle Stärke",
    shortTitle: "Commercial",
    iconKey: "TrendingUp",
    weight: 0.10,
    clubScore: 86,
    benchmarks: { topEurope: 78, leagueMid: 45, leagueWeak: 22 },
    summary:
      "Sponsoring-Portfolio diversifiziert, Merchandising weltweit Top-5, Asien-Tour mit hoher Marge.",
    dataSources: ["CRM / Sponsoring-Mandate", "E-Commerce-Plattform", "Tour-Reporting"],
    kpis: [
      { key: "sponsoring_eur", label: "Sponsoring (Jahresumsatz)", unit: "€m", clubValue: 388, benchmarks: { topEurope: 300, leagueMid: 60, leagueWeak: 18 }, higherIsBetter: true },
      { key: "merch_eur", label: "Merchandising", unit: "€m", clubValue: 112, benchmarks: { topEurope: 85, leagueMid: 18, leagueWeak: 5 }, higherIsBetter: true },
      { key: "tour_margin_pct", label: "Tour-Marge", unit: "%", clubValue: 38, benchmarks: { topEurope: 30, leagueMid: 15, leagueWeak: 0 }, higherIsBetter: true },
      { key: "sponsor_concentration", label: "Top-3-Sponsor-Anteil", unit: "%", clubValue: 42, benchmarks: { topEurope: 45, leagueMid: 60, leagueWeak: 75 }, higherIsBetter: false },
    ],
  },
  {
    id: "fanbase-brand",
    title: "Fanbase & Brand",
    shortTitle: "Brand",
    iconKey: "Heart",
    weight: 0.08,
    clubScore: 90,
    benchmarks: { topEurope: 82, leagueMid: 48, leagueWeak: 22 },
    summary:
      "Mitgliederzahl über 380k, globale Social-Reichweite über 100M, hoher Engagement-Score.",
    dataSources: ["Mitgliederverwaltung", "Social-Media-Analytics", "Brand-Finance-Reports"],
    kpis: [
      { key: "members", label: "Vereinsmitglieder", clubValue: 380000, benchmarks: { topEurope: 250000, leagueMid: 35000, leagueWeak: 6000 }, higherIsBetter: true },
      { key: "social_followers", label: "Social-Followers (Mio)", clubValue: 105, benchmarks: { topEurope: 70, leagueMid: 8, leagueWeak: 1.2 }, higherIsBetter: true },
      { key: "engagement_rate_pct", label: "Ø Engagement-Rate", unit: "%", clubValue: 4.8, benchmarks: { topEurope: 3.5, leagueMid: 2.0, leagueWeak: 1.1 }, higherIsBetter: true },
      { key: "brand_value_eur", label: "Brand Value", unit: "€m", clubValue: 1450, benchmarks: { topEurope: 1100, leagueMid: 180, leagueWeak: 45 }, higherIsBetter: true },
    ],
  },
  {
    id: "medical-performance",
    title: "Medical & Performance Science",
    shortTitle: "Medical",
    iconKey: "HeartPulse",
    weight: 0.08,
    clubScore: 76,
    benchmarks: { topEurope: 74, leagueMid: 58, leagueWeak: 40 },
    summary:
      "Sensibelste Dimension — 100 % interne Daten (DSGVO Art. 9). C-Level sieht nur aggregierte KPIs, keine Einzeldiagnosen. Verletzungstage knapp unter Top-Schnitt, Wiederverletzungsrate akzeptabel, hohe Verfügbarkeit der Kernspieler.",
    dataSources: [
      "Internes Medical-Management-System (z. B. Athletic Intelligence, Smartabase)",
      "Catapult Sports API (GPS-Tracking, Westen)",
      "STATSports / Kinexon (Sensor-Daten, Backup-Provider)",
      "Manuelle Eingaben Teamarzt (Verletzungen, Verfügbarkeit, HRV-Morgenwerte)",
    ],
    suggestedView: "v_medical_kpis",
    kpis: [
      { key: "squad_days_lost", label: "Squad-Days lost / Saison", clubValue: 312, benchmarks: { topEurope: 340, leagueMid: 520, leagueWeak: 820 }, higherIsBetter: false, description: "SUM(injuries.days_out) — Summe aller Ausfalltage" },
      { key: "injury_days_per_player", label: "Verletzungstage / Spieler / J", clubValue: 22, benchmarks: { topEurope: 25, leagueMid: 32, leagueWeak: 45 }, higherIsBetter: false, description: "squad_days_lost / Kadergröße" },
      { key: "reinjury_rate_pct", label: "Wiederverletzungsrate", unit: "%", clubValue: 9, benchmarks: { topEurope: 8, leagueMid: 14, leagueWeak: 22 }, higherIsBetter: false, description: "COUNT(*) FILTER (is_recurrence) / COUNT(*) × 100" },
      { key: "core_availability_pct", label: "Leistungsträger-Verfügbarkeit (Top-11)", unit: "%", clubValue: 86, benchmarks: { topEurope: 84, leagueMid: 75, leagueWeak: 62 }, higherIsBetter: true, description: "Verfügbare Top-11 / 11 × 100 (täglich aus player_availability)" },
      { key: "severe_injuries", label: "Schwere Verletzungen (> 28 Tage)", clubValue: 3, benchmarks: { topEurope: 4, leagueMid: 7, leagueWeak: 12 }, higherIsBetter: false, description: "COUNT(*) FILTER (days_out > 28) — Saison" },
      { key: "training_vs_match_ratio", label: "Training- vs. Match-Verletzungen", unit: "%", clubValue: 38, benchmarks: { topEurope: 35, leagueMid: 48, leagueWeak: 60 }, higherIsBetter: false, description: "Trainingsverletzungen / Gesamt × 100 — hoch = Load-Mgmt-Problem" },
      { key: "acwr_compliance_pct", label: "ACWR im Zielband (0.8–1.3)", unit: "%", clubValue: 78, benchmarks: { topEurope: 75, leagueMid: 60, leagueWeak: 40 }, higherIsBetter: true, description: "Acute:Chronic Workload Ratio aus training_loads (7d/28d Distanz)" },
      { key: "training_load_score", label: "Ø Player Load / Session", unit: "AU", clubValue: 485, benchmarks: { topEurope: 470, leagueMid: 420, leagueWeak: 360 }, description: "training_loads.player_load — Catapult Proprietary Load" },
      { key: "hrv_morning_avg", label: "Ø HRV morgens", unit: "ms", clubValue: 72, benchmarks: { topEurope: 70, leagueMid: 62, leagueWeak: 52 }, higherIsBetter: true, description: "Herzratenvariabilität — Erholungsindikator" },
    ],
    dataPipeline: {
      freshness: "GPS-Sessions live (während Training) · Verfügbarkeit täglich 08:00 · Verletzungen on-event · KPI-View stündlich",
      tables: ["injuries", "player_availability", "training_loads"],
      views: ["v_medical_kpis (aggregiert pro club_id × month — KEINE Einzeldiagnosen)"],
      providers: [
        { name: "Catapult Sports API", tier: "primary", cost: "~15–25k €/J Lizenz + Westen", note: "GPS, Distanz, HSR, Sprints, Player Load, Beschleunigungen — pro Session ein training_loads-Eintrag via catapult_session_id" },
        { name: "STATSports / Kinexon", tier: "secondary", cost: "Alternativ-Lizenz", note: "Backup-Provider falls Catapult ausfällt — selbes Schema, Mapping in ETL" },
        { name: "Internes Medical-Management-System", tier: "primary", cost: "intern (z. B. Athletic Intelligence, SaaS 5–15k €/J)", note: "Teamarzt pflegt injuries + tägliches player_availability (fit/doubt/out/suspended)" },
        { name: "Manuelle HRV-Messung (morgens)", tier: "secondary", cost: "Geräte ~3k € einmalig", note: "hrv_morning in training_loads — Erholungsindikator vor Trainingsbeginn" },
      ],
      notes: [
        "DSGVO Art. 9 (besondere Kategorien): RLS-Policy `medical_data_access` schränkt injuries-Vollzugriff auf Rollen `medical_staff` + `clubos_admin` ein. C-Level liest ausschließlich v_medical_kpis — keine Einzelspieler-Diagnosen, kein Zugriff auf notes-Spalte.",
        "Zwei strikt getrennte Datenbereiche im selben Schema: medizinisch (injuries, player_availability) vs. Performance (training_loads). Verknüpfung nur via player_id, niemals Join in C-Level-Views.",
        "Kein externer API-Anbieter für medizinische Daten — alles bleibt im Club. Catapult/Kinexon-Daten gehen direkt in unsere DB, nicht in deren Cloud-Dashboards (Datenhoheit).",
        "Cross-Link: player_availability speist Backup-Tiefe-Score in Kaderqualität-Dimension → Echtzeit-Risikosicht „welche Position ist heute dünn besetzt?“.",
        "ACWR-Frühwarnung: Cron berechnet 7d/28d-Distanz-Ratio pro Spieler; ACWR > 1.5 triggert Alert an Head of Performance (operativ, nicht C-Level).",
        "Benchmarks: Premier League Injury Audit + UEFA Elite Club Injury Study (frei zugänglich) liefern leagueMid/topEurope-Werte — keine zusätzlichen Kosten.",
      ],
    },
  },
  {
    id: "infrastructure",
    title: "Infrastruktur",
    shortTitle: "Infrastruktur",
    iconKey: "Building2",
    weight: 0.08,
    clubScore: 92,
    benchmarks: { topEurope: 80, leagueMid: 55, leagueWeak: 30 },
    summary:
      "Modernstes Trainingsgelände, eigenes Stadion (75k+), Top-Tier-Akademie, integrierte Analytics-Plattform.",
    dataSources: ["Facility-Management", "Investitionsplan", "IT-Asset-Inventory"],
    kpis: [
      { key: "stadium_capacity", label: "Stadion-Kapazität", clubValue: 75000, benchmarks: { topEurope: 60000, leagueMid: 32000, leagueWeak: 18000 }, higherIsBetter: true },
      { key: "stadium_utilisation_pct", label: "Auslastung", unit: "%", clubValue: 99, benchmarks: { topEurope: 92, leagueMid: 74, leagueWeak: 55 }, higherIsBetter: true },
      { key: "training_pitches", label: "Trainingsplätze", clubValue: 12, benchmarks: { topEurope: 10, leagueMid: 6, leagueWeak: 3 }, higherIsBetter: true },
      { key: "analytics_maturity", label: "Analytics-Reifegrad (1-5)", clubValue: 4.5, benchmarks: { topEurope: 4, leagueMid: 2.5, leagueWeak: 1.5 }, higherIsBetter: true },
    ],
  },
  {
    id: "digital-innovation",
    title: "Digital & Innovation",
    shortTitle: "Digital",
    iconKey: "Workflow",
    weight: 0.04,
    clubScore: 70,
    benchmarks: { topEurope: 72, leagueMid: 45, leagueWeak: 20 },
    summary:
      "Starke App-MAU, OTT-Plattform im Aufbau, Data-/AI-Roadmap definiert, Web3-Initiativen explorativ.",
    dataSources: ["App-Analytics (Firebase)", "OTT-Plattform-Metriken", "CRM/CDP"],
    kpis: [
      { key: "app_mau", label: "App MAU (Mio)", clubValue: 3.2, benchmarks: { topEurope: 4, leagueMid: 0.6, leagueWeak: 0.1 }, higherIsBetter: true },
      { key: "ott_subscribers", label: "OTT-Subscriber (k)", clubValue: 85, benchmarks: { topEurope: 120, leagueMid: 15, leagueWeak: 2 }, higherIsBetter: true },
      { key: "data_ai_maturity", label: "Data/AI-Reife (1-5)", clubValue: 3.6, benchmarks: { topEurope: 3.8, leagueMid: 2.2, leagueWeak: 1.2 }, higherIsBetter: true },
      { key: "first_party_data_pct", label: "1st-Party-Daten-Coverage", unit: "%", clubValue: 62, benchmarks: { topEurope: 65, leagueMid: 35, leagueWeak: 15 }, higherIsBetter: true },
    ],
  },
  {
    id: "infrastructure-facilities",
    title: "Infrastruktur (Stadion/Campus)",
    shortTitle: "Infra+",
    iconKey: "Wrench",
    weight: 0.04,
    clubScore: 88,
    benchmarks: { topEurope: 78, leagueMid: 52, leagueWeak: 28 },
    summary: "Modernes Trainingscampus, Stadion-Upgrades laufend, hohe Energie-Effizienz.",
    dataSources: ["Facility-Management-System", "Investitionsplan"],
    kpis: [
      { key: "capex_5y_eur", label: "CapEx 5J", unit: "€m", clubValue: 220, benchmarks: { topEurope: 180, leagueMid: 45, leagueWeak: 10 }, higherIsBetter: true },
      { key: "energy_eff_idx", label: "Energie-Effizienz-Index", clubValue: 82, benchmarks: { topEurope: 75, leagueMid: 55, leagueWeak: 35 }, higherIsBetter: true },
      { key: "facility_age_yrs", label: "Ø Facility-Alter", unit: "J", clubValue: 9, benchmarks: { topEurope: 12, leagueMid: 22, leagueWeak: 35 }, higherIsBetter: false },
      { key: "campus_score", label: "Campus-Reife (1-5)", clubValue: 4.6, benchmarks: { topEurope: 4, leagueMid: 2.5, leagueWeak: 1.5 }, higherIsBetter: true },
    ],
  },
  {
    id: "internationalization",
    title: "Internationalisierung",
    shortTitle: "International",
    iconKey: "Globe",
    weight: 0.05,
    clubScore: 78,
    benchmarks: { topEurope: 80, leagueMid: 40, leagueWeak: 15 },
    summary: "Starke Asien/USA-Präsenz, internationale Fanclubs wachsen, Tour-Pipeline aktiv.",
    dataSources: ["Social-Analytics nach Region", "Tour-Reporting", "Fanclub-CRM"],
    kpis: [
      { key: "intl_fan_share_pct", label: "Intl. Fan-Anteil", unit: "%", clubValue: 68, benchmarks: { topEurope: 70, leagueMid: 30, leagueWeak: 10 }, higherIsBetter: true },
      { key: "intl_fanclubs", label: "Intl. Fanclubs", clubValue: 4400, benchmarks: { topEurope: 3500, leagueMid: 400, leagueWeak: 40 }, higherIsBetter: true },
      { key: "tours_per_year", label: "Auslandstouren / J", clubValue: 2, benchmarks: { topEurope: 2, leagueMid: 0.5, leagueWeak: 0 }, higherIsBetter: true },
      { key: "intl_tv_reach_m", label: "TV-Reichweite Ausland (Mio)", clubValue: 480, benchmarks: { topEurope: 400, leagueMid: 80, leagueWeak: 15 }, higherIsBetter: true },
    ],
  },
  {
    id: "governance-compliance",
    title: "Governance & Compliance",
    shortTitle: "Governance",
    iconKey: "Scale",
    weight: 0.05,
    clubScore: 84,
    benchmarks: { topEurope: 80, leagueMid: 60, leagueWeak: 35 },
    summary: "UEFA-FFP / DFL-Lizenz unauffällig, Safeguarding-Konzept etabliert, Auditierung sauber.",
    dataSources: ["Lizenzierungsstelle DFL", "UEFA-FFP-Reports", "Audit-Berichte"],
    kpis: [
      { key: "license_status", label: "Lizenz-Status", clubValue: "ohne Auflagen", benchmarks: { topEurope: "ohne Auflagen", leagueMid: "mit Auflagen", leagueWeak: "kritisch" } },
      { key: "audit_findings", label: "Offene Audit-Findings", clubValue: 2, benchmarks: { topEurope: 3, leagueMid: 8, leagueWeak: 18 }, higherIsBetter: false },
      { key: "safeguarding_cov_pct", label: "Safeguarding-Coverage", unit: "%", clubValue: 96, benchmarks: { topEurope: 92, leagueMid: 70, leagueWeak: 40 }, higherIsBetter: true },
      { key: "board_independence_pct", label: "Aufsichtsrat-Unabhängigkeit", unit: "%", clubValue: 55, benchmarks: { topEurope: 50, leagueMid: 35, leagueWeak: 20 }, higherIsBetter: true },
    ],
  },
  {
    id: "media-rights",
    title: "TV- & Medienrechte",
    shortTitle: "Medien",
    iconKey: "Tv",
    weight: 0.05,
    clubScore: 80,
    benchmarks: { topEurope: 82, leagueMid: 55, leagueWeak: 30 },
    summary: "Hoher DFL-Verteilungsanteil, internationale TV-Vermarktung wächst, UEFA-Premium-Pool.",
    dataSources: ["DFL-Erlösverteilung", "UEFA-Auszahlungen", "Eigene Medienrechte-Verträge"],
    kpis: [
      { key: "dfl_distribution_eur", label: "DFL-Erlöse", unit: "€m", clubValue: 88, benchmarks: { topEurope: 80, leagueMid: 40, leagueWeak: 22 }, higherIsBetter: true },
      { key: "uefa_payout_eur", label: "UEFA-Erlöse", unit: "€m", clubValue: 110, benchmarks: { topEurope: 90, leagueMid: 18, leagueWeak: 0 }, higherIsBetter: true },
      { key: "intl_media_rights_eur", label: "Intl. Eigenrechte", unit: "€m", clubValue: 24, benchmarks: { topEurope: 20, leagueMid: 4, leagueWeak: 0.5 }, higherIsBetter: true },
      { key: "media_share_of_rev_pct", label: "Medienanteil am Umsatz", unit: "%", clubValue: 26, benchmarks: { topEurope: 28, leagueMid: 38, leagueWeak: 48 }, higherIsBetter: false },
    ],
  },
  {
    id: "people-culture",
    title: "People & Organisationskultur",
    shortTitle: "People",
    iconKey: "UsersRound",
    weight: 0.04,
    clubScore: 72,
    benchmarks: { topEurope: 74, leagueMid: 58, leagueWeak: 40 },
    summary: "eNPS positiv, Fluktuation kontrolliert, Diversity-Programm ausbaufähig.",
    dataSources: ["HRIS", "Mitarbeiter-Survey", "DEI-Reporting"],
    kpis: [
      { key: "enps", label: "eNPS", clubValue: 32, benchmarks: { topEurope: 35, leagueMid: 15, leagueWeak: -5 }, higherIsBetter: true },
      { key: "turnover_pct", label: "Fluktuation", unit: "%", clubValue: 9.5, benchmarks: { topEurope: 10, leagueMid: 14, leagueWeak: 22 }, higherIsBetter: false },
      { key: "female_leadership_pct", label: "Frauen-Anteil Leadership", unit: "%", clubValue: 28, benchmarks: { topEurope: 30, leagueMid: 18, leagueWeak: 8 }, higherIsBetter: true },
      { key: "training_hours_emp", label: "Trainingsstunden / MA", clubValue: 32, benchmarks: { topEurope: 28, leagueMid: 14, leagueWeak: 5 }, higherIsBetter: true },
    ],
  },
  {
    id: "sustainability-esg",
    title: "Nachhaltigkeit & ESG",
    shortTitle: "ESG",
    iconKey: "Leaf",
    weight: 0.04,
    clubScore: 68,
    benchmarks: { topEurope: 70, leagueMid: 48, leagueWeak: 22 },
    summary: "CO2-Reduktionspfad definiert, Scope-1/2 sinkend, Scope-3 noch lückenhaft.",
    dataSources: ["ESG-Reporting (GRI)", "Energieabrechnungen", "Reise-Tool"],
    kpis: [
      { key: "co2_per_match_t", label: "CO2 / Heimspiel", unit: "t", clubValue: 380, benchmarks: { topEurope: 420, leagueMid: 600, leagueWeak: 900 }, higherIsBetter: false },
      { key: "renewable_share_pct", label: "Erneuerbare Energie", unit: "%", clubValue: 78, benchmarks: { topEurope: 75, leagueMid: 45, leagueWeak: 18 }, higherIsBetter: true },
      { key: "esg_rating", label: "ESG-Rating (A-E)", clubValue: "B", benchmarks: { topEurope: "B", leagueMid: "C", leagueWeak: "D" } },
      { key: "social_invest_eur", label: "Soziale Investitionen", unit: "€m", clubValue: 12, benchmarks: { topEurope: 10, leagueMid: 2.5, leagueWeak: 0.4 }, higherIsBetter: true },
    ],
  },
  {
    id: "fan-experience-nps",
    title: "Fan Experience & NPS",
    shortTitle: "Fan XP",
    iconKey: "Smile",
    weight: 0.04,
    clubScore: 81,
    benchmarks: { topEurope: 76, leagueMid: 58, leagueWeak: 38 },
    summary: "Hoher Matchday-NPS, App-Bewertungen stark, Beschwerde-Quote niedrig.",
    dataSources: ["Matchday-Surveys", "App-Store-Ratings", "Service-Desk"],
    kpis: [
      { key: "matchday_nps", label: "Matchday NPS", clubValue: 58, benchmarks: { topEurope: 50, leagueMid: 30, leagueWeak: 10 }, higherIsBetter: true },
      { key: "app_rating", label: "App-Rating (1-5)", clubValue: 4.6, benchmarks: { topEurope: 4.4, leagueMid: 3.8, leagueWeak: 3.1 }, higherIsBetter: true },
      { key: "complaint_rate_pct", label: "Beschwerde-Quote", unit: "%", clubValue: 1.2, benchmarks: { topEurope: 1.8, leagueMid: 3.5, leagueWeak: 6.5 }, higherIsBetter: false },
      { key: "service_resolution_h", label: "Ø Service-Lösungszeit", unit: "h", clubValue: 6, benchmarks: { topEurope: 9, leagueMid: 24, leagueWeak: 72 }, higherIsBetter: false },
    ],
  },
  {
    id: "risk-resilience",
    title: "Risikomanagement & Krisenresilienz",
    shortTitle: "Risiko",
    iconKey: "ShieldAlert",
    weight: 0.04,
    clubScore: 74,
    benchmarks: { topEurope: 72, leagueMid: 55, leagueWeak: 35 },
    summary: "Krisenhandbuch aktuell, Cyber-Reife gut, Konzentrationsrisiko Sponsoring beobachtet.",
    dataSources: ["ERM-Register", "Cyber-Assessment", "Versicherungsportfolio"],
    kpis: [
      { key: "risk_register_items", label: "Aktive Top-Risiken", clubValue: 14, benchmarks: { topEurope: 16, leagueMid: 24, leagueWeak: 38 }, higherIsBetter: false },
      { key: "cyber_maturity", label: "Cyber-Reife (1-5)", clubValue: 3.8, benchmarks: { topEurope: 3.5, leagueMid: 2.4, leagueWeak: 1.4 }, higherIsBetter: true },
      { key: "insurance_coverage_pct", label: "Versicherungs-Coverage", unit: "%", clubValue: 92, benchmarks: { topEurope: 88, leagueMid: 70, leagueWeak: 45 }, higherIsBetter: true },
      { key: "bcp_drills_year", label: "BCP-Drills / J", clubValue: 4, benchmarks: { topEurope: 3, leagueMid: 1, leagueWeak: 0 }, higherIsBetter: true },
    ],
  },
  {
    id: "womens-youth",
    title: "Frauen- & Nachwuchs-Teams",
    shortTitle: "Frauen/NLZ",
    iconKey: "Sparkles",
    weight: 0.04,
    clubScore: 70,
    benchmarks: { topEurope: 72, leagueMid: 50, leagueWeak: 28 },
    summary: "Frauen-Team in Top-Liga, NLZ-Zertifizierung 3 Sterne, Pipeline der U19 stark.",
    dataSources: ["DFB-NLZ-Zertifizierung", "Frauen-Bundesliga-Tabelle", "U-Team-Reports"],
    kpis: [
      { key: "womens_league_pos", label: "Frauen-Liga-Platz", clubValue: 3, benchmarks: { topEurope: 3, leagueMid: 8, leagueWeak: 14 }, higherIsBetter: false },
      { key: "nlz_stars", label: "NLZ-Sterne (1-3)", clubValue: 3, benchmarks: { topEurope: 3, leagueMid: 2, leagueWeak: 1 }, higherIsBetter: true },
      { key: "u19_points_per_game", label: "U19 Punkte/Spiel", clubValue: 2.1, benchmarks: { topEurope: 2.0, leagueMid: 1.4, leagueWeak: 0.9 }, higherIsBetter: true },
      { key: "youth_promo_3y", label: "Beförderungen Profi (3J)", clubValue: 5, benchmarks: { topEurope: 6, leagueMid: 3, leagueWeak: 1 }, higherIsBetter: true },
    ],
  },
];

export function weightedOverallScore(profile: BenchmarkProfile | "club"): number {
  const total = dimensions.reduce((acc, d) => {
    const v = profile === "club" ? d.clubScore : d.benchmarks[profile];
    return acc + v * d.weight;
  }, 0);
  const weightSum = dimensions.reduce((a, d) => a + d.weight, 0);
  return Math.round(total / weightSum);
}

export function scoreTone(club: number, top: number): "good" | "ok" | "warn" {
  if (club >= top) return "good";
  if (club >= top * 0.8) return "ok";
  return "warn";
}

export type Verdict = "good" | "ok" | "warn";

/** Per-KPI verdict against the Top-Europa benchmark. Mirrors the table on the dimension page. */
export function kpiVerdict(k: KpiRow): Verdict {
  const isNum = typeof k.clubValue === "number";
  const better = k.higherIsBetter !== false;
  if (!isNum) {
    return String(k.clubValue) === String(k.benchmarks.topEurope) ? "good" : "warn";
  }
  const club = Number(k.clubValue);
  const top = Number(k.benchmarks.topEurope);
  if (better) return club >= top ? "good" : club >= top * 0.8 ? "ok" : "warn";
  return club <= top ? "good" : club <= top * 1.2 ? "ok" : "warn";
}

/** Count Risiko-KPIs per dimension. */
export function dimensionRiskCount(d: CockpitDimension): number {
  return d.kpis.filter(k => kpiVerdict(k) === "warn").length;
}

/** Total Risiko-KPIs across all dimensions. */
export function totalRiskCount(): number {
  return dimensions.reduce((acc, d) => acc + dimensionRiskCount(d), 0);
}

/** Numeric "distance from Top-EU" — used to rank the worst KPIs ("KPI des Tages"). */
export function kpiDeviationPct(k: KpiRow): number {
  if (typeof k.clubValue !== "number") return kpiVerdict(k) === "warn" ? 100 : 0;
  const club = Number(k.clubValue);
  const top = Number(k.benchmarks.topEurope) || 1;
  const better = k.higherIsBetter !== false;
  const raw = better ? (top - club) / Math.abs(top) : (club - top) / Math.abs(top);
  return Math.round(raw * 100);
}

export interface RankedKpi { dimension: CockpitDimension; kpi: KpiRow; deviation: number; verdict: Verdict }

export function rankedRiskKpis(limit = 5): RankedKpi[] {
  const all: RankedKpi[] = [];
  for (const d of dimensions) {
    for (const k of d.kpis) {
      const v = kpiVerdict(k);
      if (v === "warn") all.push({ dimension: d, kpi: k, deviation: kpiDeviationPct(k), verdict: v });
    }
  }
  return all.sort((a, b) => b.deviation - a.deviation).slice(0, limit);
}


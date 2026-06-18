// Player finance: per-player economics — acquisition cost, amortization,
// salary, signing/loyalty bonuses, contract-trigger bonuses, agent fees,
// sell-on rights, and a season-to-date P&L derived from sporting performance.
//
// All figures are derived deterministically from existing player data so
// the demo stays consistent across reloads.

import type { Player, Match, Team } from "./types";

// ---------- Types ----------

export type AcquisitionType = "transfer" | "free" | "academy" | "loan_in";

export type BonusTrigger =
  | "per_appearance"
  | "per_start"
  | "per_goal"
  | "per_assist"
  | "per_clean_sheet"
  | "appearance_milestone"
  | "goal_milestone"
  | "team_top4"
  | "team_title"
  | "cup_win"
  | "ucl_qualification"
  | "uel_qualification"
  | "ind_award"
  | "loyalty"
  | "signing"
  | "image_rights";

export interface BonusRule {
  id: string;
  trigger: BonusTrigger;
  label: string;
  unitAmount: number;       // € per unit, or fixed payout for milestone/team
  cap?: number;             // optional season cap (€)
  threshold?: number;       // for milestone triggers
  beneficiary: "player" | "agent" | "selling_club";
}

export interface PlayerFinance {
  playerId: string;
  acquisitionType: AcquisitionType;
  acquiredOn: string;             // ISO
  contractStart: string;
  contractEnd: string;
  // One-off acquisition costs (€)
  transferFee: number;            // 0 for free/academy
  agentFeeOnSigning: number;
  signOnBonus: number;
  // Recurring
  grossAnnualSalary: number;      // € / season
  loyaltyBonusAnnual: number;
  imageRightsAnnual: number;
  // Sell-on / future
  sellOnPct: number;              // % of future profit owed to selling club
  buyBackClause?: number;         // € fixed buy-back, optional
  releaseClause?: number;
  // Performance-linked
  bonusRules: BonusRule[];
}

export interface EarnedBonus {
  ruleId: string;
  label: string;
  trigger: BonusTrigger;
  units: number;
  earned: number;     // €
  capped: boolean;
}

export interface PlayerPnL {
  playerId: string;
  // Costs season-to-date (€)
  amortizationYTD: number;        // transfer fee / contract years, pro-rated
  salaryYTD: number;
  bonusesEarnedYTD: number;
  agentFeesYTD: number;           // amortized agent fee
  totalCostYTD: number;
  // Full-season projected (€)
  amortizationSeason: number;
  salarySeason: number;
  bonusesProjectedSeason: number;
  totalCostSeason: number;
  // Book / value
  bookValue: number;              // remaining unamortized fee
  marketValue: number;
  valueUplift: number;            // marketValue - bookValue (potential capital gain)
  // ROI signal
  costPerAppearance: number;
  costPerGoalContribution: number;
  // Detail
  earned: EarnedBonus[];
}

// ---------- Generator (deterministic) ----------

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const SEASON_START = new Date("2025-07-01");
const SEASON_END = new Date("2026-06-30");

function contractYears(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.max(1, ms / (365.25 * 864e5));
}

export function generatePlayerFinance(p: Player): PlayerFinance {
  const h = hash(p.id);
  const isAcademy = p.tags.includes("homegrown") || p.teamId === "t-4" || p.teamId === "t-3" && h % 3 === 0;
  const isFree = !isAcademy && h % 9 === 0;
  const acquisitionType: AcquisitionType = isAcademy ? "academy" : isFree ? "free" : "transfer";

  const acquiredOn = `${2022 + (h % 4)}-07-01`;
  const contractStart = acquiredOn;
  const contractEnd = p.contractEnd;

  // Transfer fee proportional to market value with some variance.
  const mv = p.marketValue;
  const feeMultiplier = 0.55 + ((h % 70) / 100); // 0.55–1.25
  const transferFee = acquisitionType === "transfer" ? Math.round(mv * feeMultiplier / 50_000) * 50_000 : 0;

  const agentFeeOnSigning = acquisitionType === "transfer" ? Math.round(transferFee * 0.08) : isFree ? Math.round(mv * 0.04) : 0;
  const signOnBonus = acquisitionType === "transfer" ? Math.round(transferFee * 0.05) : isFree ? Math.round(mv * 0.08) : 0;

  // Salary tied to market value — lower bracket for academy/youth.
  const salaryBase = isAcademy ? Math.max(60_000, mv * 0.015) : Math.max(180_000, mv * 0.08);
  const grossAnnualSalary = Math.round(salaryBase / 10_000) * 10_000;
  const loyaltyBonusAnnual = Math.round(grossAnnualSalary * 0.05 / 1000) * 1000;
  const imageRightsAnnual = mv > 5_000_000 ? Math.round(grossAnnualSalary * 0.15 / 1000) * 1000 : 0;

  const sellOnPct = acquisitionType === "transfer" ? [0, 0, 10, 15, 20][h % 5] : 0;
  const releaseClause = mv > 8_000_000 ? Math.round(mv * 3 / 1_000_000) * 1_000_000 : undefined;

  // Bonus rules — tailored to position
  const isGK = p.position === "GK";
  const isStriker = ["ST", "RW", "LW", "AM"].includes(p.position);

  const bonusRules: BonusRule[] = [
    { id: `${p.id}-app`, trigger: "per_appearance", label: "Per first-team appearance", unitAmount: Math.max(500, Math.round(grossAnnualSalary * 0.0008)), cap: Math.round(grossAnnualSalary * 0.15), beneficiary: "player" },
    { id: `${p.id}-start`, trigger: "per_start", label: "Per start (>60 min)", unitAmount: Math.max(800, Math.round(grossAnnualSalary * 0.0012)), cap: Math.round(grossAnnualSalary * 0.18), beneficiary: "player" },
    ...(isStriker ? [
      { id: `${p.id}-goal`, trigger: "per_goal" as BonusTrigger, label: "Per goal scored", unitAmount: Math.max(3_000, Math.round(grossAnnualSalary * 0.004)), cap: Math.round(grossAnnualSalary * 0.4), beneficiary: "player" as const },
      { id: `${p.id}-assist`, trigger: "per_assist" as BonusTrigger, label: "Per assist", unitAmount: Math.max(1_500, Math.round(grossAnnualSalary * 0.002)), cap: Math.round(grossAnnualSalary * 0.2), beneficiary: "player" as const },
      { id: `${p.id}-gmile`, trigger: "goal_milestone" as BonusTrigger, label: "10-goal milestone bonus", unitAmount: Math.round(grossAnnualSalary * 0.08), threshold: 10, beneficiary: "player" as const },
    ] : []),
    ...(isGK ? [
      { id: `${p.id}-cs`, trigger: "per_clean_sheet" as BonusTrigger, label: "Per clean sheet", unitAmount: Math.max(2_000, Math.round(grossAnnualSalary * 0.003)), cap: Math.round(grossAnnualSalary * 0.25), beneficiary: "player" as const },
    ] : []),
    { id: `${p.id}-top4`, trigger: "team_top4", label: "Top-4 league finish", unitAmount: Math.round(grossAnnualSalary * 0.12), beneficiary: "player" },
    { id: `${p.id}-ucl`, trigger: "ucl_qualification", label: "UCL qualification", unitAmount: Math.round(grossAnnualSalary * 0.2), beneficiary: "player" },
    { id: `${p.id}-cup`, trigger: "cup_win", label: "Domestic cup win", unitAmount: Math.round(grossAnnualSalary * 0.08), beneficiary: "player" },
    { id: `${p.id}-loyal`, trigger: "loyalty", label: "Loyalty (paid annually)", unitAmount: loyaltyBonusAnnual, beneficiary: "player" },
  ];

  return {
    playerId: p.id,
    acquisitionType,
    acquiredOn,
    contractStart,
    contractEnd,
    transferFee,
    agentFeeOnSigning,
    signOnBonus,
    grossAnnualSalary,
    loyaltyBonusAnnual,
    imageRightsAnnual,
    sellOnPct,
    releaseClause,
    bonusRules,
  };
}

// ---------- Calculator ----------

export function calculatePlayerPnL(
  p: Player,
  fin: PlayerFinance,
  matches: Match[],
  teams: Team[],
): PlayerPnL {
  const team = teams.find(t => t.id === p.teamId);
  const isFirstTeam = team?.name === "First Team";

  // Season fraction elapsed
  const now = Date.now();
  const elapsed = Math.max(0, Math.min(1,
    (now - SEASON_START.getTime()) / (SEASON_END.getTime() - SEASON_START.getTime())
  ));

  // Amortization: transfer fee + agent fee / contract length
  const years = contractYears(fin.contractStart, fin.contractEnd);
  const amortizationSeason = (fin.transferFee + fin.agentFeeOnSigning) / years;
  const amortizationYTD = amortizationSeason * elapsed;

  // Salary
  const salarySeason = fin.grossAnnualSalary + fin.imageRightsAnnual;
  const salaryYTD = salarySeason * elapsed;

  // Agent fees YTD = portion of signing fee amortized
  const agentFeesYTD = (fin.agentFeeOnSigning / years) * elapsed;

  // Team performance signals (first team only)
  const completed = matches.filter(m => m.teamId === p.teamId && m.status === "completed");
  const wins = completed.filter(m => {
    if (m.scoreHome === undefined || m.scoreAway === undefined) return false;
    return m.venue === "home" ? m.scoreHome > m.scoreAway : m.scoreAway > m.scoreHome;
  }).length;
  const draws = completed.filter(m => m.scoreHome === m.scoreAway).length;
  const ppg = completed.length > 0 ? (wins * 3 + draws) / completed.length : 0;
  const projectedTop4 = isFirstTeam && ppg >= 1.8;
  const projectedUCL = isFirstTeam && ppg >= 2.1;
  const projectedCupWin = isFirstTeam && completed.filter(m => m.competition.includes("Taça") && m.scoreHome !== undefined && ((m.venue === "home" && m.scoreHome > m.scoreAway!) || (m.venue === "away" && m.scoreAway! > m.scoreHome))).length >= 1;

  // Estimate full-season stats from current rate
  const projAppearances = elapsed > 0 ? p.appearances / elapsed : p.appearances;
  const projGoals = elapsed > 0 ? p.goals / elapsed : p.goals;
  const projAssists = elapsed > 0 ? p.assists / elapsed : p.assists;
  // Starts ≈ 75% of appearances when minutes/appearance > 60
  const avgMin = p.appearances > 0 ? p.minutes / p.appearances : 0;
  const startRatio = avgMin >= 70 ? 0.9 : avgMin >= 50 ? 0.6 : 0.3;

  const cleanSheets = Math.round(completed.filter(m =>
    (m.venue === "home" ? m.scoreAway : m.scoreHome) === 0
  ).length * (p.position === "GK" ? 1 : 0));

  const earned: EarnedBonus[] = fin.bonusRules.map(rule => {
    let units = 0;
    let earnedAmount = 0;
    switch (rule.trigger) {
      case "per_appearance":
        units = p.appearances;
        earnedAmount = units * rule.unitAmount;
        break;
      case "per_start":
        units = Math.round(p.appearances * startRatio);
        earnedAmount = units * rule.unitAmount;
        break;
      case "per_goal":
        units = p.goals;
        earnedAmount = units * rule.unitAmount;
        break;
      case "per_assist":
        units = p.assists;
        earnedAmount = units * rule.unitAmount;
        break;
      case "per_clean_sheet":
        units = cleanSheets;
        earnedAmount = units * rule.unitAmount;
        break;
      case "goal_milestone":
        units = rule.threshold && p.goals >= rule.threshold ? 1 : 0;
        earnedAmount = units * rule.unitAmount;
        break;
      case "team_top4":
        units = projectedTop4 ? 1 : 0;
        // Pro-rated by season elapsed (provisional accrual)
        earnedAmount = units * rule.unitAmount * elapsed;
        break;
      case "ucl_qualification":
        units = projectedUCL ? 1 : 0;
        earnedAmount = units * rule.unitAmount * elapsed;
        break;
      case "cup_win":
        units = projectedCupWin ? 1 : 0;
        earnedAmount = units * rule.unitAmount * elapsed;
        break;
      case "loyalty":
        units = 1;
        earnedAmount = rule.unitAmount * elapsed;
        break;
      default:
        units = 0;
    }
    const capped = rule.cap !== undefined && earnedAmount > rule.cap;
    if (capped) earnedAmount = rule.cap!;
    return { ruleId: rule.id, label: rule.label, trigger: rule.trigger, units, earned: Math.round(earnedAmount), capped };
  });

  const bonusesEarnedYTD = earned.reduce((s, b) => s + b.earned, 0);

  // Project full-season bonuses by scaling per-event ones to projected stats
  const bonusesProjectedSeason = fin.bonusRules.reduce((s, rule) => {
    let projected = 0;
    switch (rule.trigger) {
      case "per_appearance": projected = projAppearances * rule.unitAmount; break;
      case "per_start": projected = projAppearances * startRatio * rule.unitAmount; break;
      case "per_goal": projected = projGoals * rule.unitAmount; break;
      case "per_assist": projected = projAssists * rule.unitAmount; break;
      case "per_clean_sheet": projected = cleanSheets / Math.max(elapsed, 0.01) * rule.unitAmount; break;
      case "goal_milestone": projected = rule.threshold && projGoals >= rule.threshold ? rule.unitAmount : 0; break;
      case "team_top4": projected = projectedTop4 ? rule.unitAmount : 0; break;
      case "ucl_qualification": projected = projectedUCL ? rule.unitAmount : 0; break;
      case "cup_win": projected = projectedCupWin ? rule.unitAmount : 0; break;
      case "loyalty": projected = rule.unitAmount; break;
      default: projected = 0;
    }
    if (rule.cap !== undefined) projected = Math.min(projected, rule.cap);
    return s + projected;
  }, 0);

  const totalCostYTD = amortizationYTD + salaryYTD + bonusesEarnedYTD;
  const totalCostSeason = amortizationSeason + salarySeason + bonusesProjectedSeason;

  // Book value: original fee - cumulative amortization since acquisition
  const yearsHeld = (now - new Date(fin.acquiredOn).getTime()) / (365.25 * 864e5);
  const totalYears = contractYears(fin.acquiredOn, fin.contractEnd);
  const bookValue = Math.max(0, fin.transferFee * (1 - Math.min(1, yearsHeld / totalYears)));

  const goalContrib = Math.max(1, p.goals + p.assists);
  const costPerAppearance = p.appearances > 0 ? totalCostYTD / p.appearances : totalCostYTD;
  const costPerGoalContribution = totalCostYTD / goalContrib;

  return {
    playerId: p.id,
    amortizationYTD: Math.round(amortizationYTD),
    salaryYTD: Math.round(salaryYTD),
    bonusesEarnedYTD: Math.round(bonusesEarnedYTD),
    agentFeesYTD: Math.round(agentFeesYTD),
    totalCostYTD: Math.round(totalCostYTD),
    amortizationSeason: Math.round(amortizationSeason),
    salarySeason: Math.round(salarySeason),
    bonusesProjectedSeason: Math.round(bonusesProjectedSeason),
    totalCostSeason: Math.round(totalCostSeason),
    bookValue: Math.round(bookValue),
    marketValue: p.marketValue,
    valueUplift: Math.round(p.marketValue - bookValue),
    costPerAppearance: Math.round(costPerAppearance),
    costPerGoalContribution: Math.round(costPerGoalContribution),
    earned,
  };
}

export function formatEUR(n: number) {
  if (Math.abs(n) >= 1_000_000) return `€${(n / 1_000_000).toFixed(2)}m`;
  if (Math.abs(n) >= 1_000) return `€${(n / 1_000).toFixed(0)}k`;
  return `€${Math.round(n)}`;
}

export function getPlayerFinance(p: Player) {
  return generatePlayerFinance(p);
}

import { contracts } from "./demo-data";
import { emptyContractDetails, type ContractDetails, JLP_DEFAULT_TIER_GAMES } from "./contract-details";

const KEY = "contract-details-v1";

// Deterministic variation helpers
const v = (i: number, mod: number) => ((i * 7 + 3) % mod);

function buildSample(i: number, end: string): ContractDetails {
  // Player tier — first few are stars, then mid, then squad/youngsters
  const tier = i < 4 ? "star" : i < 10 ? "core" : i < 14 ? "rotation" : "young";
  const isLeihe = i % 5 === 0;

  const yearly =
    tier === "star" ? 11_000_000 + v(i, 5) * 500_000 :
    tier === "core" ? 5_500_000 + v(i, 7) * 300_000 :
    tier === "rotation" ? 2_400_000 + v(i, 6) * 200_000 :
    900_000 + v(i, 5) * 120_000;

  const jlp =
    tier === "star" ? 1_500_000 + v(i, 4) * 100_000 :
    tier === "core" ? 800_000 + v(i, 5) * 60_000 :
    tier === "rotation" ? 350_000 + v(i, 4) * 40_000 :
    150_000 + v(i, 3) * 25_000;

  // Start date: a few seasons before contract end (1-4 years)
  const endYear = parseInt(end.slice(0, 4));
  const length = tier === "star" ? 5 : tier === "core" ? 4 : tier === "rotation" ? 3 : 2;
  const startYear = endYear - length;
  const startDate = `${startYear}-07-01`;

  // CL bonus per round
  const clBase = tier === "star" ? 250_000 : tier === "core" ? 150_000 : tier === "rotation" ? 80_000 : 40_000;
  const championsLeagueBonus = {
    achtelfinale: clBase,
    viertelfinale: Math.round(clBase * 1.4),
    halbfinale: Math.round(clBase * 1.9),
    finale: Math.round(clBase * 2.5),
    sieg: Math.round(clBase * 4),
  };

  // Title bonuses
  const tpBase = tier === "star" ? 400_000 : tier === "core" ? 220_000 : tier === "rotation" ? 110_000 : 50_000;
  const titelPraemie = {
    championsLeague: Math.round(tpBase * 2.2),
    meisterschaft: tpBase,
    pokal: Math.round(tpBase * 0.5),
    deutscherSupercup: Math.round(tpBase * 0.25),
    worldCup: Math.round(tpBase * 1.5),
    europaLeague: Math.round(tpBase * 0.8),
    uefaSuperCup: Math.round(tpBase * 0.3),
  };

  // Current season progress: assume Achtelfinale & Viertelfinale reached, deeper rounds open
  const championsLeagueAchieved = {
    achtelfinale: true,
    viertelfinale: true,
    halbfinale: false,
    finale: false,
    sieg: false,
  };
  const titelPraemieAchieved = {
    championsLeague: false,
    meisterschaft: false,
    pokal: false,
    deutscherSupercup: i % 3 === 0, // some won Supercup
    worldCup: false,
    europaLeague: false,
    uefaSuperCup: false,
  };

  // Appearances so far this season
  const starts = tier === "star" ? 18 + v(i, 6) : tier === "core" ? 12 + v(i, 8) : tier === "rotation" ? 6 + v(i, 6) : 2 + v(i, 4);
  const subAppearances = tier === "star" ? 2 + v(i, 3) : tier === "core" ? 4 + v(i, 4) : tier === "rotation" ? 6 + v(i, 5) : 4 + v(i, 3);

  const goalBonus = tier === "star" ? 25_000 : tier === "core" ? 15_000 : tier === "rotation" ? 8_000 : 4_000;
  const assistBonus = Math.round(goalBonus * 0.6);

  const signingFee = isLeihe ? 0 : (tier === "star" ? 3_000_000 + v(i, 4) * 500_000 : tier === "core" ? 1_200_000 : tier === "rotation" ? 400_000 : 100_000);
  const agentFee = Math.round(yearly * 0.08);
  const agentSigningFee = isLeihe ? 0 : Math.round(signingFee * 0.1);

  const extraFees = tier === "star" ? [
    { id: `ef-${i}-1`, label: "Loyalitätsprämie", amount: 500_000 },
    { id: `ef-${i}-2`, label: "Image-Rechte", amount: 750_000 },
  ] : tier === "core" ? [
    { id: `ef-${i}-1`, label: "Loyalitätsprämie", amount: 200_000 },
  ] : [];

  const ausstiegsklausel = tier === "star" ? `€${100 + v(i, 5) * 10}m ab Sommer ${endYear - 2}` : "";

  return {
    ...emptyContractDetails(),
    contractType: isLeihe ? "Leihe" : "Profivertrag",
    startDate,
    endDate: end,
    yearlySalary: yearly,
    monthlySalary: Math.round(yearly / 12),
    jlp,
    jlpTierGames: [...JLP_DEFAULT_TIER_GAMES],
    starts,
    subAppearances,
    gamesPlayed: starts + 0.5 * subAppearances,
    championsLeagueBonus,
    championsLeagueAchieved,
    titelPraemie,
    titelPraemieAchieved,
    goalBonus,
    assistBonus,
    signingFee,
    agentSigningFee,
    agentFee,
    extraFees,
    ausstiegsklausel,
    injuryPaymentDays: 180,
  };
}

let seeded = false;

export function seedSampleContractDetails() {
  if (seeded || typeof window === "undefined") return;
  seeded = true;
  let existing: Record<string, ContractDetails> = {};
  try { existing = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { /* ignore */ }

  let changed = false;
  contracts.forEach((c, idx) => {
    if (c.personType !== "player") return;
    if (existing[c.id]) return; // don't overwrite user edits
    existing[c.id] = buildSample(idx, c.end);
    changed = true;
  });

  if (changed) {
    localStorage.setItem(KEY, JSON.stringify(existing));
  }
}

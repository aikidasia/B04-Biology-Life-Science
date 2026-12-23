import {
  BASE_KCAL_PER_ACRE,
  HEAT_LOSS_RATE,
  KCAL_PER_FEED_BALE,
  KCAL_PER_LION,
  KCAL_PER_ZEBRA,
  TRANSFER_RATE,
} from './seasons';
import { EnergyReport, SeasonConfig, TierStatus, TrophicAllocation } from './types';

export function evaluateAllocation(
  season: SeasonConfig,
  alloc: TrophicAllocation
): EnergyReport {
  const yieldPerAcre = Math.round(BASE_KCAL_PER_ACRE * (1 - season.droughtPenalty));
  const grassBaseKcal = alloc.acres * yieldPerAcre;
  const feedBonusKcal = alloc.feedBales * KCAL_PER_FEED_BALE;
  const producerTotalKcal = grassBaseKcal + feedBonusKcal;
  const producerHeatLoss = Math.round(producerTotalKcal * HEAT_LOSS_RATE);

  const zebraAvailableKcal = Math.round(producerTotalKcal * TRANSFER_RATE);
  const zebraRequiredKcal = alloc.zebras * KCAL_PER_ZEBRA;
  const zebraFedKcal = Math.min(zebraAvailableKcal, zebraRequiredKcal);
  const zebraHeatLoss = Math.round(zebraFedKcal * HEAT_LOSS_RATE);
  const zebraRatio = zebraRequiredKcal > 0 ? zebraAvailableKcal / zebraRequiredKcal : 1;

  const lionAvailableKcal = Math.round(zebraFedKcal * TRANSFER_RATE);
  const lionRequiredKcal = alloc.lions * KCAL_PER_LION;
  const lionRatio = lionRequiredKcal > 0 ? lionAvailableKcal / lionRequiredKcal : 1;

  const zebraStarving = alloc.zebras > 0 && zebraAvailableKcal < zebraRequiredKcal;
  const lionStarving = alloc.lions > 0 && lionAvailableKcal < lionRequiredKcal;
  const quotaMet = alloc.lions >= season.targetLions;
  const overBudget = alloc.acres > season.maxAcres || alloc.feedBales > season.maxFeedBales;

  const zebraStatus: TierStatus = zebraStarving
    ? 'starve'
    : zebraRatio < 1.05
      ? 'ok'
      : 'ok';

  const lionStatus: TierStatus =
    !quotaMet || lionStarving ? 'starve' : 'ok';

  const neededProducerForTarget = season.targetLions * 100 * KCAL_PER_LION;
  const producerStatus: TierStatus =
    overBudget || producerTotalKcal < neededProducerForTarget
      ? 'starve'
      : season.droughtPenalty > 0 && producerTotalKcal < neededProducerForTarget * 1.05
        ? 'warn'
        : 'ok';

  const cascadingCollapse = zebraStarving || lionStarving;
  const sustained = quotaMet && !cascadingCollapse && !overBudget;

  let collapseReason = '';
  if (overBudget) {
    collapseReason = `Reserve budget exceeded! Stay within ${season.maxAcres} acres and ${season.maxFeedBales} feed bales.`;
  } else if (!quotaMet) {
    collapseReason = `Pride quota unmet: allocate at least ${season.targetLions} Apex Lions for this season.`;
  } else if (zebraStarving && lionStarving) {
    collapseReason = `Cascading collapse! Grass only transfers ${formatKcal(zebraAvailableKcal)} (10%) to ${alloc.zebras} zebras needing ${formatKcal(zebraRequiredKcal)}, starving the lions too.`;
  } else if (zebraStarving) {
    collapseReason = `Zebra herd starved! Producers transfer ${formatKcal(zebraAvailableKcal)}, but ${alloc.zebras} zebras need ${formatKcal(zebraRequiredKcal)}. Add more sunlit grass or emergency feed.`;
  } else if (lionStarving) {
    collapseReason = `Lion pride starved! ${alloc.zebras} zebras only transfer ${formatKcal(lionAvailableKcal)} (10%) to ${alloc.lions} lions needing ${formatKcal(lionRequiredKcal)}. Each lion needs 10 zebras!`;
  }

  let stars = 0;
  let scoreEarned = 0;
  if (sustained) {
    // Efficiency scoring: reward staying close to optimal biomass without huge waste
    const optimalProducer = season.targetLions * 100000;
    const wasteRatio = producerTotalKcal / Math.max(1, optimalProducer);
    if (wasteRatio <= 1.15 && alloc.zebras <= season.targetLions * 11) {
      stars = 3;
      scoreEarned = 300 + season.id * 50;
    } else if (wasteRatio <= 1.35) {
      stars = 2;
      scoreEarned = 200 + season.id * 35;
    } else {
      stars = 1;
      scoreEarned = 120 + season.id * 20;
    }
  }

  return {
    yieldPerAcre,
    grassBaseKcal,
    feedBonusKcal,
    producerTotalKcal,
    producerHeatLoss,
    zebraAvailableKcal,
    zebraRequiredKcal,
    zebraFedKcal,
    zebraHeatLoss,
    zebraRatio,
    zebraStatus,
    lionAvailableKcal,
    lionRequiredKcal,
    lionRatio,
    lionStatus,
    producerStatus,
    quotaMet,
    overBudget,
    sustained,
    cascadingCollapse,
    collapseReason,
    stars,
    scoreEarned,
  };
}

export function formatKcal(val: number): string {
  if (val >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(2)}M kcal`;
  }
  if (val >= 10_000) {
    const k = val / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k kcal`;
  }
  return `${val.toLocaleString('en-US')} kcal`;
}

export function formatKcalShort(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1000) {
    const k = val / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `${val}`;
}

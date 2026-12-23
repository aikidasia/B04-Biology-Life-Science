import type { PunnettResult, RoyalOrder } from './types';

export const CORE_ROYAL_ORDERS: RoyalOrder[] = [
  {
    id: 'order_1_monohybrid_3_1',
    number: 1,
    title: 'Royal Abbey Bouquet',
    description: 'Cross two heterozygous Purple Peas (Aa × Aa) to reveal hidden White blossoms in a 3:1 ratio.',
    targetRatioLabel: '3:1 Purple:White',
    rewardCoins: 40,
    rewardBadges: 1,
    species: 'pea',
    requiredMode: 'color',
    matchType: 'ratio',
    expectedRatio: '3:1',
    hint: 'Select the two Aa Purple Pea pots with the Pollination Brush!',
  },
  {
    id: 'order_2_testcross',
    number: 2,
    title: 'The Abbot’s Tall Pea Mystery',
    description: 'Test-cross Mystery Tall Pea (T?) with a Dwarf Tester (tt) to reveal its hidden genotype!',
    targetRatioLabel: 'Test-Cross T? × tt',
    rewardCoins: 55,
    rewardBadges: 1,
    species: 'pea',
    requiredMode: 'height',
    matchType: 'testcross',
    hint: 'Cross the pot marked T? with the short Dwarf Pea (tt) pot.',
  },
  {
    id: 'order_3_snapdragon_1_2_1',
    number: 3,
    title: 'Conservatory Striped Display',
    description: 'Cross two Striped Snapdragons (Rr × Rr) to bloom a 1:2:1 Crimson:Striped:Ivory ratio.',
    targetRatioLabel: '1:2:1 Snapdragons',
    rewardCoins: 65,
    rewardBadges: 1,
    species: 'snapdragon',
    requiredMode: 'color',
    matchType: 'ratio',
    expectedRatio: '1:2:1',
    hint: 'Select both Striped Snapdragon (Rr) pots to cross them!',
  },
  {
    id: 'order_4_ratio_1_1',
    number: 4,
    title: 'Monastery Seed Split',
    description: 'Breed a balanced 1:1 Purple:White pea batch by crossing a carrier (Aa) with a recessive white pea (aa).',
    targetRatioLabel: '1:1 Purple:White',
    rewardCoins: 75,
    rewardBadges: 1,
    species: 'pea',
    requiredMode: 'color',
    matchType: 'ratio',
    expectedRatio: '1:1',
    hint: 'Cross a Purple Carrier (Aa) with a White Pea (aa) pot.',
  },
  {
    id: 'order_5_dihybrid',
    number: 5,
    title: 'Grand Royal Prize Exhibition',
    description: 'Perform a 4×4 Dihybrid Cross (AaTt × AaTt) to hit the classic 9:3:3:1 phenotype ratio!',
    targetRatioLabel: '9:3:3:1 Dihybrid',
    rewardCoins: 110,
    rewardBadges: 2,
    species: 'pea',
    requiredMode: 'dihybrid',
    matchType: 'ratio',
    expectedRatio: '9:3:3:1',
    hint: 'Cross two AaTt Purple Peas and make sure the workbench is in 4×4 Dihybrid mode!',
  },
];

export function getOrderForIndex(completedCount: number): RoyalOrder {
  if (completedCount < CORE_ROYAL_ORDERS.length) {
    return CORE_ROYAL_ORDERS[completedCount];
  }
  const cycle = (completedCount - CORE_ROYAL_ORDERS.length) % 4;
  const num = completedCount + 1;
  if (cycle === 0) {
    return {
      id: `endless_${num}_3_1`,
      number: num,
      title: `Royal Gala Commission #${num}`,
      description: 'Deliver a fresh 3:1 Purple:White pea cross (Aa × Aa) for the Duke’s banquet.',
      targetRatioLabel: '3:1 Purple:White',
      rewardCoins: 60,
      rewardBadges: 1,
      species: 'pea',
      requiredMode: 'color',
      matchType: 'ratio',
      expectedRatio: '3:1',
      hint: 'Cross two Aa Purple Pea carriers.',
    };
  }
  if (cycle === 1) {
    return {
      id: `endless_${num}_snap`,
      number: num,
      title: `Crimson & Gold Showcase #${num}`,
      description: 'Cross Striped Snapdragons (Rr × Rr) to bloom a 1:2:1 bouquet.',
      targetRatioLabel: '1:2:1 Snapdragons',
      rewardCoins: 70,
      rewardBadges: 1,
      species: 'snapdragon',
      requiredMode: 'color',
      matchType: 'ratio',
      expectedRatio: '1:2:1',
      hint: 'Cross two Rr Striped Snapdragons.',
    };
  }
  if (cycle === 2) {
    return {
      id: `endless_${num}_1_1`,
      number: num,
      title: `Abbey Apothecary Order #${num}`,
      description: 'Cross a carrier with a recessive plant to achieve a 1:1 ratio.',
      targetRatioLabel: '1:1 Ratio',
      rewardCoins: 65,
      rewardBadges: 1,
      species: 'pea',
      matchType: 'ratio',
      expectedRatio: '1:1',
      hint: 'Cross Aa × aa (color) or Tt × tt (height).',
    };
  }
  return {
    id: `endless_${num}_dihybrid`,
    number: num,
    title: `Grand Scholar’s Dihybrid #${num}`,
    description: 'Produce a 9:3:3:1 dihybrid batch using two double-heterozygous peas (AaTt × AaTt).',
    targetRatioLabel: '9:3:3:1 Dihybrid',
    rewardCoins: 120,
    rewardBadges: 2,
    species: 'pea',
    requiredMode: 'dihybrid',
    matchType: 'ratio',
    expectedRatio: '9:3:3:1',
    hint: 'Cross two AaTt peas in 4×4 Dihybrid mode.',
  };
}

export function doesCrossFulfillOrder(result: PunnettResult, order: RoyalOrder): boolean {
  if (result.species !== order.species) return false;
  if (order.requiredMode && result.mode !== order.requiredMode) return false;
  if (order.matchType === 'testcross') {
    return result.isTestCross;
  }
  if (order.matchType === 'ratio' && order.expectedRatio) {
    return result.ratioString === order.expectedRatio;
  }
  return false;
}

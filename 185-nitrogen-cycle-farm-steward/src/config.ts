import { CropType, SeasonConfig, UpgradeKey } from './types';

export const NUM_PLOTS = 5;
export const STARTING_COINS = 45;
export const FERTILIZER_COST = 15;
export const IRRIGATE_COST = 2;

export const CROP_CONFIG: Record<
  CropType,
  {
    label: string;
    cost: number;
    baseGrowSec: number;
    nitrogenNeedPerSec: number;
    nitrogenFixPerSec: number;
    harvestCoins: number;
    harvestScore: number;
    tillOrganicN: number;
  }
> = {
  clover: {
    label: 'Red Clover',
    cost: 5,
    baseGrowSec: 11,
    nitrogenNeedPerSec: 0,
    nitrogenFixPerSec: 3.4,
    harvestCoins: 12,
    harvestScore: 30,
    tillOrganicN: 34,
  },
  wheat: {
    label: 'Golden Wheat',
    cost: 10,
    baseGrowSec: 13,
    nitrogenNeedPerSec: 3.2,
    nitrogenFixPerSec: 0,
    harvestCoins: 46,
    harvestScore: 120,
    tillOrganicN: 0,
  },
  marigold: {
    label: 'Marigold',
    cost: 10,
    baseGrowSec: 12,
    nitrogenNeedPerSec: 1.1,
    nitrogenFixPerSec: 0,
    harvestCoins: 24,
    harvestScore: 60,
    tillOrganicN: 8,
  },
};

export const UPGRADE_CONFIG: Record<
  UpgradeKey,
  {
    name: string;
    costs: [number, number, number];
    descriptions: [string, string, string];
  }
> = {
  soilLab: {
    name: 'Soil Lab',
    costs: [40, 75, 115],
    descriptions: [
      'Unlocks live Bacteria readout & boosts Clover N₂ fixation +35%.',
      'Refines nitrifying cultures: Clover fixes N₂ +70% faster.',
      'Master bio-lab: Clover fixes N₂ +105% faster & restores soil microbes.',
    ],
  },
  seedVault: {
    name: 'Heirloom Vault',
    costs: [45, 80, 125],
    descriptions: [
      'Crops grow 22% faster, yield +20% coins, and resist heat & pests.',
      'Resilient heritage lines: +44% growth speed & +40% harvest value.',
      'Golden steward cultivars: +66% growth speed & +65% harvest value.',
    ],
  },
  wetlandBuffer: {
    name: 'Wetland Buffer',
    costs: [45, 85, 125],
    descriptions: [
      'Plants marsh reeds on the bank, filtering 50% of nitrate runoff.',
      'Deep cattail rootbed filters 72% of runoff & boosts pond O₂ recovery.',
      'Lush riparian marsh filters 90% of runoff & protects pond clarity.',
    ],
  },
};

export const SEASONS: SeasonConfig[] = [
  {
    seasonNumber: 1,
    name: 'Spring Year 1',
    weather: 'gentle_rain',
    weatherLabel: 'Gentle Showers',
    isHazard: false,
    durationSec: 36,
    rainIntensity: 0.28,
    heatIntensity: 0.15,
    pestPressure: 0,
    tip: 'Plant Clover on low-N plots to fix N₂ naturally, and Wheat on rich plots for harvest coins!',
  },
  {
    seasonNumber: 2,
    name: 'Summer Year 1',
    weather: 'heatwave',
    weatherLabel: 'Heatwave',
    isHazard: true,
    durationSec: 36,
    rainIntensity: 0,
    heatIntensity: 0.92,
    pestPressure: 0.15,
    tip: 'Heatwave! Soil moisture drops fast — use Irrigate (5) to keep crops thriving.',
  },
  {
    seasonNumber: 3,
    name: 'Autumn Year 1',
    weather: 'heavy_rain',
    weatherLabel: 'Heavy Rainstorm',
    isHazard: true,
    durationSec: 38,
    rainIntensity: 1.0,
    heatIntensity: 0.05,
    pestPressure: 0,
    tip: 'Heavy Rainstorm! Excess Synthetic Fertilizer washes straight into the pond — rely on Clover!',
  },
  {
    seasonNumber: 4,
    name: 'Spring Year 2',
    weather: 'pest_outbreak',
    weatherLabel: 'Pest Outbreak',
    isHazard: true,
    durationSec: 38,
    rainIntensity: 0.2,
    heatIntensity: 0.3,
    pestPressure: 0.95,
    tip: 'Pest Outbreak! Plant Marigolds (3) next to Wheat to deter beetles from neighboring plots.',
  },
  {
    seasonNumber: 5,
    name: 'Summer Year 2',
    weather: 'drought_pests',
    weatherLabel: 'Scorching Pests',
    isHazard: true,
    durationSec: 40,
    rainIntensity: 0.05,
    heatIntensity: 0.85,
    pestPressure: 0.78,
    tip: 'Dry heat + pests! Combine Marigold companions, Irrigation, and Clover rotations.',
  },
  {
    seasonNumber: 6,
    name: 'Autumn Year 2',
    weather: 'monsoon',
    weatherLabel: 'Monsoon Harvest',
    isHazard: true,
    durationSec: 42,
    rainIntensity: 1.0,
    heatIntensity: 0.1,
    pestPressure: 0.35,
    tip: 'Final Season! Bring in a bumper Wheat harvest while keeping Pond O₂ healthy!',
  },
];

export const WETLAND_FILTER_RATES = [0, 0.5, 0.72, 0.9];

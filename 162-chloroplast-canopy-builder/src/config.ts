import { UpgradeId, WeatherType } from './types';

export interface CanopyStageConfig {
  stage: number;
  name: string;
  expandCost: number; // Glucose needed to advance FROM this stage to next
  granaUnlocked: number;
  treeScale: number;
}

export const CANOPY_STAGES: CanopyStageConfig[] = [
  { stage: 1, name: 'Sapling', expandCost: 35, granaUnlocked: 1, treeScale: 0.56 },
  { stage: 2, name: 'Understory', expandCost: 65, granaUnlocked: 2, treeScale: 0.70 },
  { stage: 3, name: 'Mid-Canopy', expandCost: 105, granaUnlocked: 2, treeScale: 0.82 },
  { stage: 4, name: 'Emergent Crown', expandCost: 155, granaUnlocked: 3, treeScale: 0.94 },
  { stage: 5, name: 'Rainforest Bloom', expandCost: 0, granaUnlocked: 3, treeScale: 1.08 },
];

export const MAX_CANOPY_STAGE = 5;

export interface UpgradeConfig {
  id: UpgradeId;
  label: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
}

export const UPGRADE_CONFIGS: Record<UpgradeId, UpgradeConfig> = {
  enzyme: {
    id: 'enzyme',
    label: 'Enzyme Catalyst',
    baseCost: 20,
    costStep: 18,
    maxLevel: 5,
  },
  stomata: {
    id: 'stomata',
    label: 'Stomata Seal',
    baseCost: 22,
    costStep: 20,
    maxLevel: 5,
  },
  granum: {
    id: 'granum',
    label: 'Granum Stack',
    baseCost: 24,
    costStep: 22,
    maxLevel: 5,
  },
};

export function getUpgradeCost(id: UpgradeId, currentLevel: number): number {
  const cfg = UPGRADE_CONFIGS[id];
  return cfg.baseCost + (currentLevel - 1) * cfg.costStep;
}

export const WEATHER_META: Record<
  WeatherType,
  {
    label: string;
    icon: string;
    lightMult: number;
    transpirationMult: number;
    co2Mult: number;
    hazardDamage: number;
    warningText: string;
  }
> = {
  clear: {
    label: 'Sunlit Canopy',
    icon: '☀',
    lightMult: 1.0,
    transpirationMult: 1.0,
    co2Mult: 1.0,
    hazardDamage: 0,
    warningText: '',
  },
  clouds: {
    label: 'Cloud Cover',
    icon: '☁',
    lightMult: 0.42,
    transpirationMult: 0.55,
    co2Mult: 1.0,
    hazardDamage: 0,
    warningText: '☁ Cloud Cover — Sunlight reduced! Tap Grana to boost photons.',
  },
  drought: {
    label: 'Midday Drought',
    icon: '🔥',
    lightMult: 1.25,
    transpirationMult: 2.85,
    co2Mult: 1.0,
    hazardDamage: 0,
    warningText: '🔥 Midday Drought — Close Stomata to prevent rapid H₂O loss!',
  },
  acid_rain: {
    label: 'Acid Rain Squall',
    icon: '🧪',
    lightMult: 0.65,
    transpirationMult: 0.4,
    co2Mult: 0.85,
    hazardDamage: 3.4,
    warningText: '🧪 Acid Rain Squall — Fire Radiant Shield (F) to protect leaves!',
  },
  pollen_storm: {
    label: 'Pollen Dust Storm',
    icon: '🌪',
    lightMult: 0.72,
    transpirationMult: 1.25,
    co2Mult: 0.22,
    hazardDamage: 1.6,
    warningText: '🌪 Pollen Storm — Stomata clogged! Fire Radiant Shield (F) to clear!',
  },
};

export const DAY_CYCLE_SECONDS = 48;
export const PHOTON_BOOST_COOLDOWN = 1.4;
export const WATER_PUMP_COOLDOWN = 2.0;
export const SHIELD_MIN_CHARGE = 50;
export const SHIELD_IMMUNITY_SECONDS = 7.0;

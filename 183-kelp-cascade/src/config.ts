import type { PlayerModifiers, UpgradeDef } from './types';

export const WORLD_WIDTH = 1800;
export const WORLD_HEIGHT = 1200;

export const TOTAL_YEARS = 5;
export const YEAR_DURATION_SEC = 32;

export const BASE_COOLDOWNS = {
  otter: 4.2,
  drone: 5.5,
  sonar: 4.0,
};

export function createDefaultModifiers(): PlayerModifiers {
  return {
    skiffSpeedMult: 1.0,
    ottersPerDeploy: 1,
    otterSpeedMult: 1.0,
    otterCooldownMult: 1.0,
    droneDurationBonus: 0,
    droneRadiusMult: 1.0,
    kelpGrowthMult: 1.0,
    stormResistance: 0.0,
    sonarRadiusMult: 1.0,
    sonarBoostDuration: 5.5,
    weedClearRadius: 72,
    fishSpawnBonus: 0,
  };
}

export const UPGRADE_POOL: UpgradeDef[] = [
  {
    id: 'otter_pod',
    tag: 'Keystone Grant',
    name: 'Bonded Otter Pairs',
    description: 'Release +1 additional sea otter on every deployment to collapse urchin barrens twice as fast.',
    apply: (m) => {
      m.ottersPerDeploy += 1;
    },
  },
  {
    id: 'otter_forage',
    tag: 'Marine Biology',
    name: 'Kelp-Rafting Instinct',
    description: 'Sea otters swim and forage 35% faster, and otter release cooldown drops by 20%.',
    apply: (m) => {
      m.otterSpeedMult *= 1.35;
      m.otterCooldownMult *= 0.8;
    },
  },
  {
    id: 'hydro_skiff',
    tag: 'Survey Vessel',
    name: 'Hydro-Jet Skiff Hull',
    description: 'Boost survey skiff speed by 28% and widen your wake to clear invasive weeds effortlessly.',
    apply: (m) => {
      m.skiffSpeedMult *= 1.28;
      m.weedClearRadius += 42;
    },
  },
  {
    id: 'resilient_spores',
    tag: 'Botany Grant',
    name: 'Golden Spore Cultures',
    description: 'Spore Drones last +4s longer, cover 35% more reef rock, and boost kelp regrowth by 35%.',
    apply: (m) => {
      m.droneDurationBonus += 4;
      m.droneRadiusMult *= 1.35;
      m.kelpGrowthMult *= 1.35;
    },
  },
  {
    id: 'storm_anchors',
    tag: 'Coastal Engineering',
    name: 'Storm-Break Holdfasts',
    description: 'Reinforced kelp holdfasts resist 65% of Storm Surge damage and regrow 20% faster.',
    apply: (m) => {
      m.stormResistance = Math.min(0.75, m.stormResistance + 0.65);
      m.kelpGrowthMult *= 1.2;
    },
  },
  {
    id: 'deep_sonar',
    tag: 'Acoustic Array',
    name: 'Wide-Band Sonar Array',
    description: 'Sonar Ping reaches 45% farther, stuns urchins longer, and boosts otter foraging for +3s.',
    apply: (m) => {
      m.sonarRadiusMult *= 1.45;
      m.sonarBoostDuration += 3.0;
    },
  },
  {
    id: 'nursery_corridor',
    tag: 'Habitat Reserve',
    name: 'Fish Nursery Sanctuary',
    description: 'Lush kelp beds attract +40% more Pacific rockfish schools and accelerate carbon capture.',
    apply: (m) => {
      m.fishSpawnBonus += 0.4;
      m.kelpGrowthMult *= 1.15;
    },
  },
];

// 15 organic rocky reef zones across the 1800x1200 cove
export const REEF_LAYOUT: Array<{ x: number; y: number; radius: number; initialKelp: number }> = [
  { x: 320, y: 270, radius: 96, initialKelp: 0.12 },
  { x: 640, y: 220, radius: 105, initialKelp: 0.35 },
  { x: 960, y: 250, radius: 100, initialKelp: 0.08 },
  { x: 1290, y: 230, radius: 104, initialKelp: 0.22 },
  { x: 1540, y: 310, radius: 95, initialKelp: 0.06 },

  { x: 250, y: 580, radius: 102, initialKelp: 0.05 },
  { x: 560, y: 510, radius: 112, initialKelp: 0.55 },
  { x: 900, y: 570, radius: 115, initialKelp: 0.14 },
  { x: 1210, y: 520, radius: 108, initialKelp: 0.42 },
  { x: 1530, y: 610, radius: 98, initialKelp: 0.08 },

  { x: 340, y: 920, radius: 100, initialKelp: 0.10 },
  { x: 660, y: 890, radius: 106, initialKelp: 0.28 },
  { x: 970, y: 950, radius: 110, initialKelp: 0.06 },
  { x: 1300, y: 900, radius: 104, initialKelp: 0.18 },
  { x: 1550, y: 940, radius: 94, initialKelp: 0.04 },
];

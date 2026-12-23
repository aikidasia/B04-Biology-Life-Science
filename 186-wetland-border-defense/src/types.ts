export type ScreenState = 'title' | 'playing' | 'upgrades' | 'victory' | 'gameover';

export type InvasiveType = 'mussels' | 'kudzu' | 'toad';

export type ToolType = 'patrol' | 'station' | 'crew' | 'refuge';

export type ZoneTerrain = 'dock' | 'water' | 'shore' | 'marsh';

export type EmergencyType = 'flood' | 'algal' | 'birds';

export interface ZoneDef {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  terrain: ZoneTerrain;
  neighbors: string[];
  initialRefuge?: boolean;
}

export interface ZoneState {
  def: ZoneDef;
  invasiveType: InvasiveType | null;
  population: number; // 0..100
  nativeHealth: number; // 0..100
  hasStation: boolean;
  hasCrew: boolean;
  hasRefuge: boolean;
  birdRushTarget: boolean;
  birdRushTimer: number;
  spreadCooldown: number;
}

export interface UpgradeLevels {
  gates: number;     // Tech: faster boat inspection & wider station radius
  crew: number;      // Ranger training: faster manual & crew clearing
  research: number;  // Wetland research: slower invasive J-curve growth
  boots: number;     // Field gear: faster patrol speed & sediment resistance
}

export interface UpgradeConfig {
  key: keyof UpgradeLevels;
  title: string;
  desc: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
}

export const UPGRADE_CONFIGS: UpgradeConfig[] = [
  {
    key: 'gates',
    title: 'Automated Hull Gates',
    desc: 'Inspection stations scan +25% wider and scrub zebra mussels & boats faster.',
    baseCost: 55,
    costStep: 35,
    maxLevel: 3,
  },
  {
    key: 'crew',
    title: 'Ranger Crew Training',
    desc: 'Warden and Removal Crews clear purple invasive patches +35% faster.',
    baseCost: 50,
    costStep: 35,
    maxLevel: 3,
  },
  {
    key: 'research',
    title: 'Biological Balance',
    desc: 'Wetland research introduces native controls, slowing the invasive J-curve by 18%.',
    baseCost: 65,
    costStep: 40,
    maxLevel: 3,
  },
  {
    key: 'boots',
    title: 'Amphibious Patrol Gear',
    desc: 'Boosts warden patrol speed +18% and reduces murky sediment slowdown.',
    baseCost: 45,
    costStep: 30,
    maxLevel: 3,
  },
];

export const TOOL_COSTS: Record<ToolType, number> = {
  patrol: 0,
  station: 45,
  crew: 55,
  refuge: 50,
};

export const WORLD_WIDTH = 1440;
export const WORLD_HEIGHT = 860;
export const TOTAL_SHIFTS = 5;
export const SHIFT_DURATION_S = 55;

export interface ActiveEmergency {
  type: EmergencyType;
  title: string;
  desc: string;
  remaining: number;
  duration: number;
}

export interface SavedRecords {
  bestScore: number;
  highestShift: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  biodiversity: number;
  grants: number;
  shift: number;
  shiftTimeLeft: number;
  patchesCleared: number;
  invasiveCount: number;
  activeTool: ToolType;
  activeEmergency: EmergencyType | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectTool(tool: ToolType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

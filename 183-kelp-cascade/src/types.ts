export type GameScreen = 'title' | 'playing' | 'summary' | 'gameover';

export type ToolId = 'otter' | 'drone' | 'sonar';

export type HazardType = 'none' | 'storm' | 'invasive' | 'bloom';

export interface UpgradeDef {
  id: string;
  tag: string;
  name: string;
  description: string;
  apply: (mods: PlayerModifiers) => void;
}

export interface PlayerModifiers {
  skiffSpeedMult: number;
  ottersPerDeploy: number;
  otterSpeedMult: number;
  otterCooldownMult: number;
  droneDurationBonus: number;
  droneRadiusMult: number;
  kelpGrowthMult: number;
  stormResistance: number; // 0..0.75 reduction
  sonarRadiusMult: number;
  sonarBoostDuration: number;
  weedClearRadius: number;
  fishSpawnBonus: number;
}

export interface YearSnapshot {
  year: number;
  kelpPct: number;
  urchins: number;
  otters: number;
  fish: number;
  carbonTons: number;
  score: number;
  insight: string;
  snapshotDataUrl: string;
}

export interface EcoStats {
  year: number;
  yearProgress: number; // 0..1
  kelpPct: number;
  urchins: number;
  otters: number;
  fish: number;
  carbonTons: number;
  invasiveCount: number;
  activeHazard: HazardType;
  hazardLabel: string;
  activeTool: ToolId;
  cooldowns: Record<ToolId, number>; // 0..1 remaining fraction
  score: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    year: number;
    kelpPct: number;
    urchins: number;
    otters: number;
    fish: number;
    carbonTons: number;
    activeTool: ToolId;
    activeHazard: HazardType;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectTool(tool: ToolId): void;
  deployActiveTool(): boolean;
  startGame(): void;
  advanceFromSummary(upgradeId?: string): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

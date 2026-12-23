export type CropType = 'clover' | 'wheat' | 'marigold';
export type ToolType = CropType | 'fertilizer' | 'irrigate' | 'harvest';
export type WeatherType =
  | 'gentle_rain'
  | 'heatwave'
  | 'heavy_rain'
  | 'pest_outbreak'
  | 'drought_pests'
  | 'monsoon';

export type ScreenMode = 'title' | 'playing' | 'upgrades' | 'gameover' | 'victory';
export type UpgradeKey = 'soilLab' | 'seedVault' | 'wetlandBuffer';

export interface PlotState {
  id: number;
  crop: CropType | null;
  growth: number; // 0..1
  soilNitrogen: number; // 0..100 (organic/fixed, non-leaching)
  syntheticNitrate: number; // 0..100 (fast boost, leaches into pond)
  soilBacteria: number; // 0..100 (Rhizobium & nitrifiers)
  moisture: number; // 0..100
  pestDamage: number; // 0..1
  hasPests: boolean;
  protectedByCompanion: boolean;
  lastCrop: CropType | null;
  matureNotified: boolean;
}

export interface PondState {
  nitrate: number; // 0..100
  algaeBloom: number; // 0..100
  decayingAlgae: number; // 0..100
  dissolvedOxygen: number; // 0..100 (%)
  fishAlive: number; // 0..5
  lowOxygenTimer: number;
}

export interface UpgradesState {
  soilLab: number; // 0..3
  seedVault: number; // 0..3
  wetlandBuffer: number; // 0..3
}

export interface SeasonConfig {
  seasonNumber: number;
  name: string;
  weather: WeatherType;
  weatherLabel: string;
  isHazard: boolean;
  durationSec: number;
  rainIntensity: number; // 0..1
  heatIntensity: number; // 0..1
  pestPressure: number; // 0..1
  tip: string;
}

export interface SeasonSummary {
  seasonNumber: number;
  seasonName: string;
  harvestsCount: number;
  seasonCoinsEarned: number;
  pondHealthBonus: number;
  pondDO: number;
  runoffEvents: number;
  eduNote: string;
}

export interface SimEventMap {
  planted: { plotId: number; crop: CropType };
  irrigated: { plotId: number };
  fertilized: { plotId: number };
  harvested: { plotId: number; crop: CropType; coins: number; score: number; bonusN: number };
  n2_fixed: { plotId: number; amount: number };
  runoff: { plotId: number; amount: number; filtered: boolean };
  pest_deterred: { plotId: number };
  crop_mature: { plotId: number; crop: CropType };
  alert: { message: string; severity: 'info' | 'warn' | 'danger' };
  season_end: SeasonSummary;
  gameover: { reason: string; summary: string };
  victory: { totalScore: number; pondDO: number };
  upgrade_bought: { key: UpgradeKey; level: number };
  state_changed: void;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    coins: number;
    season: number;
    pondDO: number;
    algaeBloom: number;
    selectedTool: ToolType;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  nextSeason(): void;
  selectTool(tool: ToolType): void;
  interactPlot(plotId: number): boolean;
  buyUpgrade(key: UpgradeKey): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

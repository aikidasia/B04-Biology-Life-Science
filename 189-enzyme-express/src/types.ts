export type NutrientType = 'starch' | 'protein' | 'fat';

export type FoodStage = 'raw' | 'partial' | 'absorbable';

export type StationId = 'mouth' | 'hcl' | 'pepsin' | 'liver' | 'pancreas';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface WaveItemSpec {
  nutrient: NutrientType;
  delay: number;
}

export interface WaveConfig {
  id: number;
  title: string;
  subtitle: string;
  beltSpeed: number; // normalized belt units per second (0..1)
  phDriftRate: number; // pH units drifted upward per second
  items: WaveItemSpec[];
}

export interface StationMeta {
  id: StationId;
  label: string;
  shortLabel: string;
  hotkey: string;
  hotkeyAlt: string;
  color: number;
  hexColor: string;
  beltT: number;
  hitMinT: number;
  hitMaxT: number;
  tankCost: number;
  tankRechargePerSec: number;
  roleTip: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  wave: number;
  totalWaves: number;
  combo: number;
  bestCombo: number;
  stomachPh: number;
  clogPercent: number;
  absorptionPercent: number;
  waterReclaimed: number;
  surgeActive: boolean;
  surgeTimeLeft: number;
  muted: boolean;
  itemsProcessed: number;
  totalItems: number;
  player: {
    x: number;
    y: number;
    activeStation: StationId | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMeal(): void;
  triggerStation(id: StationId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

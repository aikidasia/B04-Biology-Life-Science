export type GameScreen = 'title' | 'playing' | 'simulating' | 'result' | 'gameover';

export type TierStatus = 'ok' | 'warn' | 'starve';

export interface SeasonConfig {
  id: number;
  name: string;
  subtitle: string;
  targetLions: number;
  droughtPenalty: number; // 0.0 = clear sun, 0.25 = -25% grass yield
  droughtLabel: string;
  maxAcres: number;
  maxFeedBales: number;
  startAcres: number;
  startZebras: number;
  startLions: number;
  tip: string;
}

export interface TrophicAllocation {
  acres: number;
  zebras: number;
  lions: number;
  feedBales: number;
}

export interface EnergyReport {
  yieldPerAcre: number;
  grassBaseKcal: number;
  feedBonusKcal: number;
  producerTotalKcal: number;
  producerHeatLoss: number;

  zebraAvailableKcal: number;
  zebraRequiredKcal: number;
  zebraFedKcal: number;
  zebraHeatLoss: number;
  zebraRatio: number;
  zebraStatus: TierStatus;

  lionAvailableKcal: number;
  lionRequiredKcal: number;
  lionRatio: number;
  lionStatus: TierStatus;

  producerStatus: TierStatus;
  quotaMet: boolean;
  overBudget: boolean;
  sustained: boolean;
  cascadingCollapse: boolean;
  collapseReason: string;
  stars: number;
  scoreEarned: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  seasonIndex: number;
  seasonName: string;
  score: number;
  lives: number;
  bestScore: number;
  allocation: TrophicAllocation;
  report: EnergyReport;
  player: {
    targetLions: number;
    droughtPenalty: number;
    maxAcres: number;
    maxFeedBales: number;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setAllocation(partial: Partial<TrophicAllocation>): void;
  runSeason(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

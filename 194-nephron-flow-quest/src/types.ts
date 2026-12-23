export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type MoleculeKind = 'glucose' | 'amino' | 'water' | 'urea' | 'acid';

export type PowerupKind = 'turbo' | 'magnet' | 'autoinjector';

export type PumpState = 'active' | 'shielded' | 'damaged';

export interface WaveConfig {
  wave: number;
  name: string;
  tempC: number;
  durationSec: number;
  spawnIntervalSec: number;
  baseSpeed: number;
  dehydrationDrainPerSec: number;
  heatwaveDrainBonus: number;
  weights: {
    glucose: number;
    amino: number;
    water: number;
    urea: number;
    acid: number;
  };
  heatwaveAtSec: number[];
  surgeAtSec: number[];
  narrowingEnabled: boolean;
  leakyValveCount: number;
}

export interface SaveRecord {
  schemaVersion: number;
  highScore: number;
  bestWave: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  hydration: number;
  purity: number;
  adh: number;
  nutrientsReclaimed: number;
  waterReclaimed: number;
  ureaExcreted: number;
  wave: number;
  maxWaves: number;
  isHeatwave: boolean;
  isToxicSurge: boolean;
  player: {
    x: number;
    y: number;
    activePumps: number;
    adhOpen: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  restartGame?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          collector: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls(config: unknown): void;
        clearControls?(): void;
      };
    };
  }
}

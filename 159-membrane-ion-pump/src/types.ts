export type ScreenState = 'title' | 'playing' | 'perk' | 'gameover';

export type PumpPhase =
  | 'E1_BIND_NA'
  | 'E1_HYDROLYZE'
  | 'FLIPPING_OUT'
  | 'E2_BIND_K'
  | 'FLIPPING_IN';

export type SurgeType = 'NA_INFLUX' | 'K_EFFLUX';

export type PerkCategory = 'atp' | 'speed' | 'shield';

export interface PerkDef {
  id: string;
  title: string;
  category: PerkCategory;
  tag: string;
  description: string;
  accentColor: number;
  accentHex: string;
}

export interface RoundConfig {
  round: number;
  durationSec: number;
  startVoltage: number;
  targetVoltage: number;
  passiveLeakMvPerSec: number;
  atpRegenPerSec: number;
  surgeIntervalSec: number;
  surgeDurationSec: number;
  surgeExtraLeakMv: number;
  thresholdShiftEnabled: boolean;
  shiftAmountMv: number;
}

export interface PlayerMods {
  maxAtp: number;
  atpRegenMult: number;
  flipSpeedMult: number;
  voltagePowerMult: number;
  leakDampingMult: number;
  shieldCharges: number;
  shieldDurationSec: number;
  startShieldSec: number;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  bestRound: number;
  totalCycles: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  bestScore: number;
  lives: number;
  round: number;
  voltage: number;
  targetVoltage: number;
  atp: number;
  maxAtp: number;
  phase: PumpPhase;
  boundNa: number;
  boundK: number;
  cyclesCompleted: number;
  roundTimer: number;
  chargeProgress: number;
  shieldActiveSec: number;
  shieldCharges: number;
  activeSurge: SurgeType | null;
  dangerLevel: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    phase: PumpPhase;
    atp: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerPumpAction(): void;
  triggerShield(): void;
  selectPerk(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
    };
  }
}

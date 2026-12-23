export type CellPhase =
  | 'interphase'
  | 'prophase'
  | 'metaphase'
  | 'anaphase'
  | 'telophase'
  | 'cytokinesis'
  | 'apoptosis';

export type UpgradeId = 'fibroblast' | 'spindle' | 'proliferation' | 'scarring';

export interface UpgradeConfig {
  id: UpgradeId;
  name: string;
  shortDesc: string;
  baseCost: number;
  costStep: number;
  maxLevel: number; // 0 = repeatable
  accentColor: number;
}

export interface WaveConfig {
  wave: number;
  title: string;
  minHealing: number;
  maxHealing: number;
  chromatidCount: number;
  damageChance: number;
  subtleDamageChance: number;
  turnTimeSec: number;
  driftSpeed: number;
  healPerCell: number;
}

export interface RunStats {
  won: boolean;
  score: number;
  highScore: number;
  woundHealing: number;
  tumorRisk: number;
  healthyDivisions: number;
  damagedHalted: number;
  damagedApproved: number;
  perfectMetaphases: number;
  brokenDivisions: number;
  maxMultiplier: number;
  waveReached: number;
  elapsedSec: number;
}

export interface SaveRecord {
  highScore: number;
  bestTimeSec: number;
  wins: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  highScore: number;
  lives: number; // 100 - tumorRisk (for health tracking)
  woundHealing: number;
  tumorRisk: number;
  energy: number;
  multiplier: number;
  wave: number;
  phase: CellPhase;
  cellDamaged: boolean;
  alignedCount: number;
  attachedCount: number;
  totalChromatids: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  approveCell?: () => void;
  haltCell?: () => void;
  autoAlignAndAttach?: () => void;
  triggerAnaphase?: () => void;
  buyUpgrade?: (id: UpgradeId) => boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

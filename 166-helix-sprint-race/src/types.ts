export type BaseLetter = 'A' | 'T' | 'C' | 'G';

export type NodeKind = 'base' | 'okazaki' | 'uv' | 'powerup';

export type PowerUpType = 'surge' | 'echo' | 'pulse';

export type UpgradeId = 'speedBoost' | 'backtrackResist' | 'pulseCharge' | 'ligaseWindow';

export interface LabUpgrades {
  speedBoost: number;
  backtrackResist: number;
  pulseCharge: number;
  ligaseWindow: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  atpCredits: number;
  unlockedTrack: number;
  bestTimesMs: Record<number, number>;
  upgrades: LabUpgrades;
}

export interface TrackConfig {
  id: number;
  name: string;
  subtitle: string;
  nodeCount: number;
  baseSpeed: number;
  mitosisLimitSec: number;
  okazakiInterval: number;
  uvChance: number;
  powerupInterval: number;
  forkCollapseEnabled: boolean;
  showPairHint: boolean;
  accentColor: number;
}

export interface TrackNode {
  index: number;
  worldX: number;
  kind: NodeKind;
  templateBase?: BaseLetter;
  expectedBase?: BaseLetter;
  powerupType?: PowerUpType;
  resolved: boolean;
  failed: boolean;
  resolvedByEcho?: boolean;
}

export interface RunResult {
  trackId: number;
  won: boolean;
  reason: 'completed' | 'timeout' | 'proofreader';
  score: number;
  elapsedMs: number;
  matchedCount: number;
  mismatchCount: number;
  stitchesCount: number;
  maxCombo: number;
  atpEarned: number;
  isNewBestTime: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover' | 'mitosis' | 'lab';
  score: number;
  lives: number;
  trackId: number;
  combo: number;
  progress: number;
  elapsedMs: number;
  mitosisRemainingSec: number;
  pulseCharge: number;
  atpCredits: number;
  player: {
    x: number;
    y: number;
    speed: number;
    surgeActive: boolean;
    echoCount: number;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  triggerBase(base: BaseLetter): void;
  triggerStitch(): void;
  triggerPulse(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

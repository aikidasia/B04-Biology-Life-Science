export type ScreenState = 'title' | 'playing' | 'paused' | 'gameover' | 'victory';
export type CellType = 'rbc' | 'paramecium';
export type TonicityState = 'hypotonic' | 'isotonic' | 'hypertonic';
export type GateKind = 'aquaporin' | 'solute';
export type FailReason = 'lysis' | 'crenation' | null;

export interface GateState {
  id: number;
  kind: GateKind;
  label: string;
  hotkey: string;
  angle: number; // radians around the membrane
  open: boolean;
  heat: number; // 0..100
  overheated: boolean;
  overheatTimer: number;
  jammed: boolean;
  jamTimer: number;
  flashTimer: number;
}

export interface MembraneTear {
  id: number;
  angle: number; // radians on membrane
  severity: number; // 0.6..1.2
  age: number;
  pulsePhase: number;
}

export interface SalinityWave {
  id: number;
  x: number; // normalized -0.2..1.2 across screen width
  speed: number; // normalized units per second
  deltaSolute: number; // positive = hypertonic salt wave, negative = hypotonic pure water wave
  width: number; // normalized width
  active: boolean;
}

export interface FluidParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'water' | 'solute';
  inside: boolean;
  size: number;
  alpha: number;
  phase: number;
  streamingGateId: number | null;
  streamingTearId: number | null;
}

export interface WaveConfig {
  waveNumber: number;
  title: string;
  cellType: CellType;
  durationSec: number;
  baseExtSolute: number; // 0.0 (pure water) to 2.0 (brine); 0.9 is physiological isotonic
  shiftAmplitude: number;
  shiftPeriodSec: number;
  waveIntervalSec: number;
  waveStrength: number;
  tearIntervalSec: number;
  jamIntervalSec: number;
  blowoutEnabled: boolean;
  hint: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestWave: number;
  cellsSaved: number;
}

export interface GameDebugState {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  wave: number;
  totalWaves: number;
  waveProgress: number;
  cellType: CellType;
  tonicity: TonicityState;
  volume: number; // 0..100 (safe isotonic zone: 32..68, ideal 50)
  extSolute: number; // % NaCl equivalent (0.0..2.0)
  intSolute: number; // % NaCl equivalent (0.2..1.8)
  osmoticGradient: number; // intSolute - extSolute (>0 means water flows IN)
  vacuoleCharge: number; // 0..100
  bufferCooldown: number; // seconds remaining
  activeTears: number;
  jammedGates: number;
  overheatedGates: number;
  failReason: FailReason;
  player: {
    openAquaporins: number;
    openSoluteGates: number;
    muted: boolean;
  };
}

export interface GameHandle {
  state: GameDebugState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  toggleGate(index: number): void;
  triggerBuffer(): void;
  triggerVacuole(): void;
  patchNearestTear(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

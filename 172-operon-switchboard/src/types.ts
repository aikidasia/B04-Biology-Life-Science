export type ScreenState = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export type OperonMode = 'standard' | 'dual' | 'overload';

export type StatusKind = 'optimal' | 'caution' | 'waste' | 'starve' | 'shock';

export interface WaveConfig {
  index: number;
  name: string;
  shortLabel: string;
  duration: number;
  glucoseTarget: number;
  lactoseTarget: number;
  hasDecay: boolean;
  hasOsmoticShock: boolean;
  hint: string;
}

export interface RnaPolymerase {
  id: number;
  x: number; // 0.0 (Promoter start) to 1.0 (end of lacA)
  speed: number;
  blocked: boolean;
  reboundTimer: number;
  overload: boolean;
  emittedZ: boolean;
  emittedY: boolean;
  emittedA: boolean;
}

export interface SugarMolecule {
  id: number;
  kind: 'glucose' | 'lactose';
  x: number; // 0..1 normalized chamber width
  y: number; // 0..1 normalized chamber height
  vx: number;
  phase: number;
  digested: boolean;
  digestFlash: number;
}

export interface LactaseOrb {
  id: number;
  x: number; // 0..1 normalized chamber width
  y: number; // 0..1 normalized chamber height (1 = near DNA, 0 = top)
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface FloatingDelta {
  id: number;
  text: string;
  color: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  age: number;
  duration: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  bestScore: number;
  lives: number;
  wave: number;
  totalWaves: number;
  waveName: string;
  endless: boolean;
  atp: number;
  rawMaterials: number;
  lactasePool: number;
  glucose: number;
  lactose: number;
  operonOpen: boolean;
  mode: OperonMode;
  capBound: boolean;
  lactoseBound: boolean;
  osmoticShock: boolean;
  efficiency: number;
  statusKind: StatusKind;
  statusMessage: string;
  player: {
    operonOpen: boolean;
    mode: OperonMode;
    atp: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  toggleOperon(): void;
  setMode(mode: OperonMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set?<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls?(config: unknown): void;
        hide?(): void;
      };
    };
  }
}

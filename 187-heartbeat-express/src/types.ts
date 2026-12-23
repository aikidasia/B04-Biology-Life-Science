export type ValveId = 'tricuspid' | 'pulmonary' | 'mitral' | 'aortic';

export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type HeartPhase = 'diastole' | 'systole';

export type SegmentId =
  | 'vena_cava'
  | 'right_atrium'
  | 'right_ventricle'
  | 'pulmonary_artery'
  | 'lungs'
  | 'pulmonary_vein'
  | 'left_atrium'
  | 'left_ventricle'
  | 'aorta'
  | 'muscles';

export interface Vec2 {
  x: number;
  y: number;
}

export interface ValveDef {
  id: ValveId;
  name: string;
  shortName: string;
  keyLabel: string;
  altKeyLabel: string;
  /** Valve group: AV valves open during diastole (fill), Semilunar open during systole (pump) */
  group: 'av' | 'semilunar';
  /** Normalized loop position s in [0, 1) where this valve sits */
  s: number;
  x: number;
  y: number;
  /** Angle in radians perpendicular to flow for flap orientation */
  angle: number;
  side: 'blue' | 'red';
  labelOffsetX: number;
  labelOffsetY: number;
}

export interface CircuitSample {
  x: number;
  y: number;
  tx: number; // unit tangent x
  ty: number; // unit tangent y
  segment: SegmentId;
  oxygenated: boolean;
}

export interface RBCEntity {
  id: number;
  /** Normalized loop position in [0, 1) */
  s: number;
  speed: number;
  baseSpeed: number;
  oxygenated: boolean;
  /** 0 = fresh, 1 = severely fatigued */
  fatigue: number;
  /** Boost timer from Power Pump or Glucose */
  boostTimer: number;
  /** Protected cellular coat from Endurance Mastery Streak */
  shielded: boolean;
  /** Whether currently queued behind a closed valve */
  queuedAt: ValveId | null;
  /** Backflow timer if valve mistimed */
  backflowTimer: number;
  /** Visual trail history */
  trail: Array<{ x: number; y: number; oxygenated: boolean }>;
  sprite?: Phaser.GameObjects.Image;
  shieldRing?: Phaser.GameObjects.Arc;
}

export interface PlaqueObstacle {
  id: number;
  s: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  sprite?: Phaser.GameObjects.Image;
  ring?: Phaser.GameObjects.Arc;
}

export interface PlateletObstacle {
  id: number;
  s: number;
  x: number;
  y: number;
  offsetDist: number;
  driftPhase: number;
  deflected: boolean;
  vx: number;
  vy: number;
  alpha: number;
  sprite?: Phaser.GameObjects.Image;
}

export interface SpasmHazard {
  id: number;
  sStart: number;
  sEnd: number;
  timer: number;
  duration: number;
  warnDuration: number;
  active: boolean;
}

export interface GlucosePickup {
  id: number;
  s: number;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  collected: boolean;
  sprite?: Phaser.GameObjects.Image;
  halo?: Phaser.GameObjects.Arc;
}

export interface WaveConfig {
  wave: number;
  name: string;
  targetO2: number;
  bpm: number;
  muscleDrainPerSec: number;
  spawnInterval: number;
  plaqueInterval: number;
  plateletInterval: number;
  spasmInterval: number;
  glucoseInterval: number;
  maxCells: number;
}

export interface SaveData {
  highScore: number;
  bestStreak: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  o2Delivered: number;
  targetO2: number;
  muscleO2: number;
  heartIntegrity: number;
  wave: number;
  waveName: string;
  bpm: number;
  streak: number;
  bestStreak: number;
  coatTier: number;
  staminaRush: boolean;
  heartPhase: HeartPhase;
  valves: Record<ValveId, boolean>;
  activeCells: number;
  plaques: number;
  platelets: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    score: number;
    streak: number;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  toggleValve(id: ValveId): void;
  triggerPump(): void;
  toggleMute(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave?: (
          callback: (reason: string) => unknown,
          options?: { intervalMs?: number; key?: string },
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}

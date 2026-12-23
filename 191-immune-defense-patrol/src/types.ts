export type AntigenShape = 'triangle' | 'circle' | 'hexagon' | 'star';

export type UnitType = 'macrophage' | 'bcell' | 'tcell';
export type DeploySelection = UnitType | 'barrier';
export type AbilityType = 'fever' | 'chemical' | 'lymph';
export type PathogenKind = 'bacteria' | 'virus' | 'boss_virus';

export interface Vec2 {
  x: number;
  y: number;
}

export interface DefensePad {
  id: string;
  x: number;
  y: number;
  zone: 'normal' | 'fatty';
}

export interface BarrierSlot {
  id: string;
  lane: 0 | 1;
  x: number;
  y: number;
  angle: number;
  pathProgress: number; // approximate distance along lane
}

export interface UnitConfig {
  type: UnitType;
  name: string;
  cost: number;
  range: number;
  damage: number;
  fireRate: number; // attacks per second
  upgradeCosts: [number, number];
  role: string;
  spriteKey: string;
  color: number;
}

export interface WaveSpawnGroup {
  kind: PathogenKind;
  antigen: AntigenShape;
  count: number;
  interval: number;
  lane: 0 | 1 | 'alternate';
  hpScale?: number;
  speedScale?: number;
  delay?: number;
}

export interface WaveDef {
  number: number;
  title: string;
  subtitle: string;
  rewardAtp: number;
  groups: WaveSpawnGroup[];
}

export interface AntigenMemoryState {
  shape: AntigenShape;
  progress: number; // 0..1
  trained: boolean;
  vaccinated: boolean;
  swarmCooldown: number;
}

export interface PlacedUnitState {
  id: string;
  type: UnitType;
  padId: string;
  x: number;
  y: number;
  level: 1 | 2 | 3;
  cooldown: number;
  kills: number;
  totalSpent: number;
  scanningAntigen: AntigenShape | null;
}

export interface PlacedBarrierState {
  id: string;
  slotId: string;
  lane: 0 | 1;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  totalSpent: number;
}

export interface SaveRecord {
  schemaVersion: number;
  highScore: number;
  bestWave: number;
  victories: number;
  muted: boolean;
}

export interface GameSnapshot {
  screen: 'title' | 'playing' | 'gameover' | 'victory';
  score: number;
  lives: number;
  maxLives: number;
  atp: number;
  wave: number;
  totalWaves: number;
  waveActive: boolean;
  speedMultiplier: 1 | 2;
  feverRemaining: number;
  trainedAntigens: AntigenShape[];
  unitCount: number;
  barrierCount: number;
  pathogenCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  launchNextWave(): void;
  selectDeploy(type: DeploySelection | null): void;
  selectAbility(type: AbilityType | null): void;
  vaccinateNext(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}

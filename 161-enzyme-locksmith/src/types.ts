export type EnzymeShape = 'triangle' | 'circle' | 'square' | 'star';

export type ScreenMode = 'title' | 'playing' | 'level_clear' | 'gameover' | 'victory';

export type ToolMode = 'enzyme' | 'shield' | 'clear';

export interface EnzymeSpec {
  shape: EnzymeShape;
  label: string;
  shortName: string;
  color: number;
  hex: string;
  darkColor: number;
  lightColor: number;
  optTemp: number; // °C
  tempTol: number; // ±°C safe zone before denaturation
  optPh: number;   // 1..13
  phTol: number;   // ±pH safe zone before denaturation
  baseEa: number;  // Lowered activation energy (relative 0..1)
}

export interface SlotData {
  id: number;
  lane: number;
  col: number;
  x: number;
  y: number;
  shape: EnzymeShape | null;
  status: 'empty' | 'active' | 'denatured';
  stress: number;        // 0..1 (1 = denatures!)
  shieldTimer: number;   // > 0 means thermal buffer shield active
  clogged: boolean;      // competitive inhibitor occupying active site
  clogHealth: number;    // 0..1, drops when substrate concentration outcompetes it
  catalyzeFlash: number; // 0..1 visual pop after catalysis
  wobblePhase: number;
  lastRate: number;      // 0..1.4 current catalytic efficiency
  busyTimer: number;     // brief catalysis lock animation
  sweatTimer: number;
}

export type MoleculeKind = 'substrate' | 'mutating' | 'inhibitor' | 'product';

export interface MoleculeData {
  id: number;
  lane: number;
  x: number;
  y: number;
  baseY: number;
  speed: number;
  kind: MoleculeKind;
  shape: EnzymeShape;
  nextShape: EnzymeShape;
  mutateTimer: number;
  mutateDuration: number;
  phase: number;
  scale: number;
  catalyzingSlotId: number | null;
  alpha: number;
}

export interface WeatherEventData {
  active: boolean;
  kind: 'thermal_surge' | 'acid_drift' | 'alkaline_drift';
  label: string;
  timer: number;
  duration: number;
  tempDelta: number;
  phDelta: number;
  warningTimer: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  quota: number;
  timeLimit: number;
  lanes: number;
  cols: number;
  shapes: EnzymeShape[];
  startTemp: number;
  startPh: number;
  spawnInterval: number;
  inhibitorChance: number;
  mutatorChance: number;
  surgeInterval: number;
  tip: string;
}

export interface ParticleData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  kind: 'steam' | 'sweat' | 'spark' | 'bubble' | 'frost' | 'debris';
}

export interface FloatingTextData {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  level: number;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  products: number;
  quota: number;
  combo: number;
  maxCombo: number;
  energy: number;
  maxEnergy: number;
  temp: number;
  ph: number;
  timeLeft: number;
  avgRate: number;
  activeEnzymes: number;
  denaturedCount: number;
  cloggedCount: number;
  substrateBoostTimer: number;
  weather: string | null;
  player: {
    selectedShape: EnzymeShape;
    tool: ToolMode;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(level?: number): void;
  restart(): void;
  setTemp(temp: number): void;
  setPh(ph: number): void;
  triggerCoolFlush(): boolean;
  triggerSubstrateBoost(): boolean;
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

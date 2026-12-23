export type ScreenState = 'title' | 'playing' | 'upgrade' | 'gameover';

export type OrganelleType =
  | 'nucleus'
  | 'rough_er'
  | 'golgi'
  | 'mitochondrion'
  | 'lysosome'
  | 'export_port';

export type PacketKind = 'mrna' | 'protein' | 'vesicle' | 'enzyme' | 'atp';

export type UpgradeCategory = 'overclock' | 'pathway' | 'evolution';

export interface UpgradeOption {
  id: string;
  category: UpgradeCategory;
  title: string;
  description: string;
  atpCost: number;
}

export interface OrganelleEntity {
  id: string;
  type: OrganelleType;
  label: string;
  x: number;
  y: number;
  baseScale: number;
  color: number;
  powered: boolean;
  inputCount: number;
  maxInput: number;
  outputCount: number;
  maxOutput: number;
  progress: number; // 0..1
  processDuration: number; // seconds
  heat: number; // 0..100
  jammed: boolean;
  sludged: boolean;
  pulsePhase: number;
  flashTimer: number;
  autoCoolTimer: number;
}

export interface PacketEntity {
  id: number;
  kind: PacketKind;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  targetOrganelleId?: string;
  targetWasteId?: number;
  t: number; // 0..1
  speed: number; // progress per sec
  color: number;
  ctrlX: number;
  ctrlY: number;
}

export interface WasteEntity {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  radius: number;
  age: number;
  scale: number;
}

export interface MoteEntity {
  id: number;
  kind: 'glucose' | 'oxygen';
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  phase: number;
}

export interface ShiftGoal {
  shift: number;
  proteinQuota: number;
  title: string;
  wasteRateMultiplier: number;
  moteInterval: number;
}

export interface CellUIState {
  screen: ScreenState;
  score: number;
  bestScore: number;
  atp: number;
  glucose: number;
  oxygen: number;
  health: number;
  toxins: number;
  shift: number;
  exportedInShift: number;
  shiftQuota: number;
  totalExported: number;
  glycogenCooldown: number;
  glycogenMaxCooldown: number;
  alertText: string;
  alertType: 'danger' | 'info' | '';
  tipText: string;
  paused: boolean;
  muted: boolean;
  upgrades: UpgradeOption[];
  gameOverReason: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    atp: number;
    glucose: number;
    oxygen: number;
    health: number;
    toxins: number;
    shift: number;
    exportedInShift: number;
    shiftQuota: number;
    totalExported: number;
    wasteCount: number;
    organelleCount: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerGlycogen(): void;
  selectUpgrade(index: number): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

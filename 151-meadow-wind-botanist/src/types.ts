export type TraitId = 'parachute' | 'samara' | 'coconut' | 'burr' | 'shell';

export interface TraitMeta {
  id: TraitId;
  name: string;
  hint: string;
  description: string;
  icon: string;
  unlockStage: number; // 0-indexed stage when available
}

export interface ClearingConfig {
  id: string;
  x: number;
  y: number; // ground surface y
  width: number;
  label: string;
}

export interface ThermalConfig {
  x: number;
  width: number;
  bottomY: number;
  topY: number;
  lift: number;
}

export interface RiverConfig {
  x: number;
  width: number;
  surfaceY: number;
  flowSpeed: number; // px/s rightward
  rapid?: boolean;   // swollen river current
}

export interface CritterSpawnConfig {
  kind: 'rabbit' | 'fox' | 'deer';
  minX: number;
  maxX: number;
  y: number;
  speed: number;
  startX: number;
}

export interface BriarConfig {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RainCloudConfig {
  minX: number;
  maxX: number;
  y: number;
  speed: number;
  width: number;
}

export interface BirdConfig {
  homeX: number;
  homeY: number;
  patrolRadius: number;
  speed: number;
}

export interface CanopyBranchConfig {
  x: number;
  y: number;
  closedX: number;
  openX: number;
  periodSec: number;
  phase: number;
}

export interface StageConfig {
  index: number;
  name: string;
  subtitle: string;
  worldWidth: number;
  groundY: number;
  botanistX: number;
  botanistY: number;
  shadeEndX: number; // seeds landing x < shadeEndX are "Shaded out!"
  baseWind: number;  // px/s horizontal ambient wind
  hasGales?: boolean;
  hasFog?: boolean;
  fogStartX?: number;
  clearings: ClearingConfig[];
  thermals: ThermalConfig[];
  rivers: RiverConfig[];
  critters: CritterSpawnConfig[];
  briars: BriarConfig[];
  rainClouds: RainCloudConfig[];
  birds: BirdConfig[];
  canopyBranches: CanopyBranchConfig[];
  rewardSprout?: boolean;
  rewardCompanion?: 'fox' | 'rabbit' | 'deer';
  tip: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedStage: number;
  completedStages: number[];
  totalBlooms: number;
  ancientSprouts: number;
  companions: ('fox' | 'rabbit' | 'deer')[];
  crownUnlocked: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    stageIndex: number;
    stageName: string;
    bloomsFound: number;
    bloomsTarget: number;
    slots: number;
    attachedTraits: TraitId[];
    seedActive: boolean;
    player: { x: number; y: number };
    lastEvent: string;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStage(index: number): void;
  attachTrait(trait: TraitId): void;
  launchSeed(angleDeg?: number, power?: number): void;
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
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

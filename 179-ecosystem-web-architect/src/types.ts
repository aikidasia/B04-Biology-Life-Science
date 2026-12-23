export type TrophicRole = 'sun' | 'producer' | 'herbivore' | 'carnivore' | 'decomposer';

export type BiomeId = 'grassland' | 'rainforest' | 'arctic';

export type DisruptionType =
  | 'drought'
  | 'invasive'
  | 'blight'
  | 'wildfire'
  | 'monsoon'
  | 'migration';

export interface SpeciesCardDef {
  id: string;
  name: string;
  latinName: string;
  role: TrophicRole;
  spriteKey: string;
  xNorm: number; // 0..1 relative to play area
  yNorm: number; // 0..1 relative to play area
  startEnergy: number; // 0..100
  isRare?: boolean;
  isInvasive?: boolean;
  isResilient?: boolean;
}

export interface DisruptionDef {
  type: DisruptionType;
  triggerAtSec: number;
  durationSec: number;
  title: string;
  description: string;
}

export interface StageDef {
  id: string;
  index: number;
  biome: BiomeId;
  biomeLabel: string;
  name: string;
  subtitle: string;
  targetDurationSec: number;
  sunOutput: number;
  species: SpeciesCardDef[];
  presetLinks?: Array<[string, string]>;
  disruptions: DisruptionDef[];
  resilientSeedDef: SpeciesCardDef;
  tintHex: number;
}

export interface SpeciesRuntime {
  def: SpeciesCardDef;
  energy: number;          // 0..100 (starved <= 0, overrun >= 95)
  soilNutrients: number;   // 0..100 (only meaningful for producers)
  inflow: number;
  outflow: number;
  status: 'healthy' | 'starving' | 'overrun' | 'collapsed' | 'invasive';
  statusReason: string;
  mutated: boolean;
  mutationName: string;
  pulseTimer: number;
}

export interface EnergyLink {
  id: string;
  fromId: string;
  toId: string;
  flowRate: number;
  health: 'healthy' | 'weak' | 'starved' | 'invasive';
  isInvasiveSiphon?: boolean;
}

export interface UpgradeState {
  ecoDrone: number;        // 0..2
  nutrientBooster: number; // 0..2
  seedBank: number;        // 0..2
}

export interface SaveData {
  schemaVersion: number;
  sciencePoints: number;
  unlockedStageIndex: number;
  stageStars: Record<string, number>;
  upgrades: UpgradeState;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    stageId: string;
    stageIndex: number;
    biome: BiomeId;
    simRunning: boolean;
    stability: number;
    progress: number;
    linkCount: number;
    activeDisruption: string | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  loadStage?: (index: number) => void;
  toggleSim?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: (key: string, defaultValue?: any) => Promise<any>;
        set: (key: string, value: any) => Promise<void>;
        delete: (key: string) => Promise<void>;
        onAutoSave?: (cb: () => Record<string, any>, opts?: { intervalMs?: number }) => () => void;
      };
      gamepad?: {
        setControls?: (config: any) => void;
      };
    };
  }
}

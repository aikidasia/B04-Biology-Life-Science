export type MorphType =
  | 'typica'
  | 'carbonaria'
  | 'mutant_lichen'
  | 'mutant_ember'
  | 'mutant_frost';

export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export type DisruptionType = 'acid_rain' | 'wildfire_smoke' | 'frost';

export type PanelTab = 'none' | 'breed' | 'lab' | 'log';

export interface EraConfig {
  id: string;
  name: string;
  startYear: number;
  endYear: number;
  startSoot: number; // 0 = pure pale lichen-silver, 1 = heavy charcoal soot
  endSoot: number;
  summary: string;
}

export interface MorphInfo {
  id: MorphType;
  name: string;
  scientificName: string;
  textureKey: string;
  baseTone: number; // 0 = pale, 1 = dark
  colorHex: string;
  isMutant: boolean;
  unlockCost: number;
  unlockMilestone?: string;
  traitSummary: string;
}

export interface HistoryPoint {
  year: number;
  typicaPct: number;
  carbonariaPct: number;
  mutantPct: number;
  sootLevel: number;
  total: number;
}

export interface MilestoneDef {
  id: string;
  title: string;
  description: string;
  encyclopediaId: string;
  rewardResearch: number;
}

export interface EncyclopediaEntry {
  id: string;
  title: string;
  tag: string;
  body: string;
}

export interface ClimateLogEntry {
  year: number;
  title: string;
  detail: string;
  kind: 'era' | 'disruption' | 'domino' | 'milestone';
}

export interface ActiveDisruption {
  type: DisruptionType;
  name: string;
  description: string;
  remainingSec: number;
  durationSec: number;
}

export interface SimSnapshot {
  screen: ScreenState;
  year: number;
  eraName: string;
  sootLevel: number;
  lichenCoverage: number;
  speed: number; // 0, 1, 2, 4
  score: number;
  researchPoints: number;
  lives: number;
  totalMoths: number;
  counts: Record<MorphType, number>;
  alleleLightPct: number;
  alleleDarkPct: number;
  alleleMutantPct: number;
  breedCooldown: number;
  breedMaxCooldown: number;
  unlockedMutants: MorphType[];
  unlockedMilestones: string[];
  activeDisruption: ActiveDisruption | null;
  dominoesActive: string[];
  history: HistoryPoint[];
  logs: ClimateLogEntry[];
  rescues: number;
  predations: number;
  crosses: number;
  centuryCompleted: boolean;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  completedCenturies: number;
  unlockedMilestones: string[];
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    year: number;
    sootLevel: number;
    totalMoths: number;
    speed: number;
    alleleLightPct: number;
    alleleDarkPct: number;
    alleleMutantPct: number;
    player: { rescues: number; researchPoints: number; crosses: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setSpeed(speed: number): void;
  startGame(): void;
  restartGame(): void;
  crossMoths(parentA: MorphType, parentB: MorphType): boolean;
  unlockMutant(morph: MorphType): boolean;
  spliceMutant(morph: MorphType): boolean;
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
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

export type SpeciesId = 'monarch' | 'frog' | 'dragonfly' | 'grasshopper';

export type MetamorphosisKind = 'complete' | 'amphibian' | 'incomplete';

export type HabitatZone = 'pond' | 'shore' | 'meadow' | 'any';

export type FoodKind = 'milkweed' | 'algae' | 'pond_bug' | 'clover';

export type ShelterKind = 'branch' | 'reeds' | 'shoreline' | 'none';

export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'First Frost';

export type ScreenState = 'title' | 'playing' | 'scramble' | 'gameover';

export interface StageConfig {
  id: string;
  label: string;
  spriteKey: string;
  scale: number;
  habitat: HabitatZone;
  foodNeeded: FoodKind | null;
  foodCount: number;
  shelterNeeded: ShelterKind;
  isAdult?: boolean;
  isPupa?: boolean;
  isEgg?: boolean;
  instruction: string;
  journalNote: string;
}

export interface SpeciesConfig {
  id: SpeciesId;
  name: string;
  shortName: string;
  metamorphosis: MetamorphosisKind;
  metamorphosisLabel: string;
  accentColor: string;
  startPos: { x: number; y: number };
  stages: StageConfig[];
}

export interface BadgeConfig {
  id: string;
  name: string;
  description: string;
}

export interface CreatureRuntime {
  speciesId: SpeciesId;
  stageIndex: number;
  foodCollected: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  metamorphosingTimer: number;
  stunTimer: number;
  completedBeforeFrost: boolean;
  isAdult: boolean;
}

export interface PersistentSave {
  schemaVersion: number;
  bestScore: number;
  seasonsCompleted: number;
  unlockedBadges: string[];
  rareSightings: string[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    season: SeasonName;
    seasonProgress: number;
    activeSpecies: SpeciesId;
    adultsCompleted: number;
    magnifyingGlass: boolean;
    mirrorActive: boolean;
    rainActive: boolean;
    badgesUnlocked: number;
    player: { x: number; y: number; stage: string; species: SpeciesId };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  triggerWinter?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: <T>(key: string, defaultValue: T) => Promise<T>;
        set: (key: string, value: unknown) => Promise<void>;
        delete: (key: string) => Promise<void>;
        onAutoSave?: (
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls: (config: unknown) => void;
      };
    };
  }
}

export type Species = 'pea' | 'snapdragon';

export type CrossMode = 'color' | 'height' | 'dihybrid';

export type ToolMode = 'pollinate' | 'plant' | 'sell';

export interface PlantGenotype {
  species: Species;
  /** Locus 1: Pea color ('AA'|'Aa'|'aa') or Snapdragon color ('RR'|'Rr'|'rr') */
  color: string;
  /** Locus 2: Height ('TT'|'Tt'|'tt') */
  height: string;
  /** True if height allele is hidden as 'T?' until test-crossed with 'tt' */
  mysteryHeight?: boolean;
  /** True if this plant bloomed with a rare golden conservatory shimmer */
  rareMutation?: boolean;
}

export interface PlantInstance {
  id: string;
  label: string;
  genotype: PlantGenotype;
  generation: number;
  plantedAt: number;
}

export interface PlotSlot {
  index: number;
  unlocked: boolean;
  plant: PlantInstance | null;
}

export interface SeedPacket {
  id: string;
  label: string;
  genotype: PlantGenotype;
  count: number;
}

export interface PunnettCell {
  row: number;
  col: number;
  gameteRow: string;
  gameteCol: string;
  genotype: PlantGenotype;
  displayGenotype: string;
  phenotypeLabel: string;
  spriteKey: string;
  isRecessiveReveal: boolean;
  filled: boolean;
}

export interface PunnettResult {
  species: Species;
  mode: CrossMode;
  parentAPlot: number;
  parentBPlot: number;
  parentA: PlantInstance;
  parentB: PlantInstance;
  gametesTop: string[];
  gametesLeft: string[];
  cells: PunnettCell[];
  ratioString: string;
  phenotypeCounts: Record<string, number>;
  isTestCross: boolean;
  revealedGenotype?: string;
}

export interface RoyalOrder {
  id: string;
  number: number;
  title: string;
  description: string;
  targetRatioLabel: string;
  rewardCoins: number;
  rewardBadges: number;
  species: Species;
  requiredMode?: CrossMode;
  /** Exact normalized ratio string such as '3:1', '1:1', '1:2:1', '9:3:3:1', or 'testcross' */
  matchType: 'ratio' | 'testcross' | 'recessive_reveal';
  expectedRatio?: string;
  hint: string;
}

export interface PedigreeEntry {
  id: string;
  generation: number;
  summary: string;
  ratio: string;
  note?: string;
}

export interface UpgradeState {
  extraPlotsLevel: number; // 0 = 8 plots, 1 = 12 plots, 2 = 16 plots
  autoWaterer: boolean;
  goldenBrush: boolean;
}

export interface FestivalState {
  active: boolean;
  title: string;
  goalText: string;
  species: Species;
  expectedRatio: string;
  timeRemaining: number;
  duration: number;
  rivalProgress: number; // 0..100
  rewardCoins: number;
}

export interface PersistedSave {
  schemaVersion: number;
  coins: number;
  badges: number;
  generation: number;
  completedOrderCount: number;
  upgrades: UpgradeState;
  discoveredGenotypes: string[];
  pedigree: PedigreeEntry[];
  bestBadges: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    coins: number;
    badges: number;
    generation: number;
    activeOrderId: string;
    selectedPlots: number[];
    punnettOpen: boolean;
    festivalActive: boolean;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: <T>(key: string, defaultValue?: T) => Promise<T>;
        set: (key: string, value: unknown) => Promise<void>;
        delete?: (key: string) => Promise<void>;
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

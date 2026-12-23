export type OrganismMode = 'squirrel' | 'cichlid';
export type BarrierType = 'none' | 'canyon' | 'river' | 'sympatric';
export type ClimateType = 'meadow' | 'arid' | 'alpine';
export type ValleySide = 'west' | 'east';

export interface PopulationTraits {
  climate: ClimateType;
  /** 0 = ancestral meadow, -1 = arid specialist, +1 = alpine specialist */
  morphAxis: number;
  /** 0.85 .. 1.25 visual body scale */
  bodySize: number;
  /** 0 .. 1 ear tuft / fin crest prominence */
  crestSize: number;
  /** 0 .. 1 tail bushiness / fan span */
  tailVolume: number;
  /** Mating song rhythm in beats per bar (2 .. 7) */
  songBeats: number;
  /** Mating song pitch multiplier (0.7 .. 1.45) */
  songPitch: number;
  /** Peak breeding season month (0 .. 11.99) */
  breedingMonth: number;
  /** Independent genetic drift coordinate (-100 .. +100) */
  geneticVector: number;
  /** Predator pressure active (hawks/snakes/pike) */
  predatorPressure: number;
  /** Active radical mutation id if unlocked */
  radicalMutationId: string | null;
}

export interface IsolationScores {
  behavioral: number; // 0..100
  temporal: number;   // 0..100
  genetic: number;    // 0..100
}

export interface LineageSample {
  millennia: number;
  divergence: number;
  geneFlow: number;
  speciated: boolean;
}

export interface RadicalMutation {
  id: string;
  name: string;
  organism: OrganismMode;
  description: string;
  dominoTitle: string;
  dominoEffect: string;
  colorTint: number;
  sizeBonus: number;
}

export interface MuseumEntry {
  id: string;
  timestamp: number;
  organism: OrganismMode;
  westSpeciesName: string;
  eastSpeciesName: string;
  westCommonName: string;
  eastCommonName: string;
  westClimate: ClimateType;
  eastClimate: ClimateType;
  barrierUsed: BarrierType;
  millenniaTaken: number;
  dominantIsolation: 'Behavioral' | 'Temporal' | 'Genetic';
  divergenceAtSplit: number;
  radicalMutationName: string | null;
  dominoEffect: string | null;
}

export interface ReconnectionResult {
  speciated: boolean;
  reason: string;
  dominantIsolation: 'Behavioral' | 'Temporal' | 'Genetic';
  entry?: MuseumEntry;
}

export interface SimSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  organism: OrganismMode;
  barrierType: BarrierType;
  barrierStrength: number; // 0..1
  millennia: number;
  geneFlow: number;        // 0..100
  divergence: number;      // 0..100
  isolation: IsolationScores;
  west: PopulationTraits;
  east: PopulationTraits;
  speciated: boolean;
  reconnecting: boolean;
  reconnectTimer: number;
  timeScale: number;
  paused: boolean;
  score: number;
  speciesCatalogCount: number;
  activeDomino: string | null;
  lineageHistory: LineageSample[];
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    player: { x: number; y: number };
    millennia: number;
    geneFlow: number;
    divergence: number;
    speciated: boolean;
    barrierType: BarrierType;
    barrierStrength: number;
    organism: OrganismMode;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setBarrier(type: BarrierType, strength?: number): void;
  setClimate(side: ValleySide, climate: ClimateType): void;
  testReconnection(): ReconnectionResult | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

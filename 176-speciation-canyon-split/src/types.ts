export type ToolId = 'canyon' | 'river' | 'climate' | 'pressure' | 'volcano' | 'remove';
export type ClimateSubMode = 'arid' | 'alpine' | 'valley';
export type PressureSubMode = 'predator' | 'scarcity';
export type VolcanoSubMode = 'ash' | 'island_hop';

export type SpeciesMode = 'squirrel' | 'cichlid';
export type BarrierType = 'none' | 'canyon' | 'river';
export type BiomeType = 'valley' | 'arid' | 'alpine' | 'ash';

export interface Genome {
  coatTone: number;     // 0 = pale desert sand, 0.5 = warm valley tan, 1 = dark misty alpine slate
  earTailSize: number;  // 0 = compact cold-adapted, 1 = large heat-adapted
  bodySize: number;     // 0 = small nimble, 1 = large stout
  crestMark: number;    // 0 = plain, 1 = bold courtship crest/stripe
  songPitch: number;    // 0..1 (maps to distinct musical frequencies)
  songRhythm: number;   // 0..1 (maps to rhythmic pulse cadence)
  breedSeason: number;  // 0..1 cyclic (0 = early spring, 0.5 = midsummer, 1 = autumn)
  danceStyle: number;   // 0..1 courtship dance geometry
  geneticSeq: number[]; // 8-locus independent neutral/incompatibility alleles
}

export interface Creature {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  age: number;
  energy: number;
  matingCooldown: number;
  songTimer: number;
  regionId: number;
  cladeId: number; // 0 = ancestral, 1 = West/Clade A, 2 = East/Clade B, 3 = Island Founder Clade C
  genome: Genome;
  alertness: number;
  alive: boolean;
}

export interface LineageBranch {
  id: number;
  parentId: number | null;
  name: string;
  color: string;
  startKyr: number;
  divergence: number; // 0..1
  population: number;
  speciated: boolean;
  dominantBiome: BiomeType;
  avgSongPitch: number;
}

export interface IsolationMetrics {
  geneFlow: number;     // 0..100%
  behavioral: number;   // 0..100%
  temporal: number;     // 0..100%
  genetic: number;      // 0..100%
  combined: number;     // 0..100%
  regionCount: number;
  speciesCount: number;
  speciationAchieved: boolean;
  barrierTested: boolean;
  barrierTestResult: 'none' | 'confirmed' | 'merged';
  hybridAttempts: number;
  hybridRejections: number;
}

export interface SimSnapshot {
  millennia: number;
  population: number;
  speed: number;
  speciesMode: SpeciesMode;
  metrics: IsolationMetrics;
  branches: LineageBranch[];
  objectiveText: string;
  objectiveStep: string;
  showQuickSplit: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    millennia: number;
    population: number;
    geneFlow: number;
    isolation: number;
    speciationAchieved: boolean;
    speciesCount: number;
    activeTool: ToolId;
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  quickSplit(): void;
  lowerBarrierTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

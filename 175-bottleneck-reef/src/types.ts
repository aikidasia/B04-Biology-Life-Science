export type AlleleId = 'ruby' | 'sapphire' | 'emerald' | 'amber' | 'violet';

export interface AlleleSpec {
  id: AlleleId;
  label: string;
  color: number;
  pastelColor: number;
  hex: string;
  pastelHex: string;
}

export const ALLELES: AlleleSpec[] = [
  { id: 'ruby', label: 'Ruby', color: 0xff3d5a, pastelColor: 0xf4b6c0, hex: '#ff3d5a', pastelHex: '#f4b6c0' },
  { id: 'sapphire', label: 'Sapphire', color: 0x2e90ff, pastelColor: 0xb4d6fc, hex: '#2e90ff', pastelHex: '#b4d6fc' },
  { id: 'emerald', label: 'Emerald', color: 0x1fd685, pastelColor: 0xb1efd3, hex: '#1fd685', pastelHex: '#b1efd3' },
  { id: 'amber', label: 'Amber', color: 0xffb81c, pastelColor: 0xf8e2ac, hex: '#ffb81c', pastelHex: '#f8e2ac' },
  { id: 'violet', label: 'Violet', color: 0xb45cff, pastelColor: 0xdcc0f7, hex: '#b45cff', pastelHex: '#dcc0f7' },
];

export const ALLELE_MAP: Record<AlleleId, AlleleSpec> = {
  ruby: ALLELES[0],
  sapphire: ALLELES[1],
  emerald: ALLELES[2],
  amber: ALLELES[3],
  violet: ALLELES[4],
};

export type HabitatId = 'lagoon' | 'island';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type SeasonPhase =
  | 'calm'
  | 'hurricane'
  | 'outbreak'
  | 'summary';

export interface FishData {
  id: number;
  allele: AlleleId;
  habitat: HabitatId;
  immune: boolean;
  /** Normalized coordinates inside diorama [0..1] */
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  migrating: boolean;
  migrateTargetX: number;
  migrateTargetY: number;
  migrateDest: HabitatId;
  bobPhase: number;
  sizeScale: number;
}

export interface OutbreakState {
  active: boolean;
  targetHabitat: HabitatId;
  pathogenName: string;
  resistantAllele: AlleleId;
  timeRemaining: number;
  duration: number;
  rescued: boolean;
}

export interface CorridorState {
  active: boolean;
  seasonsRemaining: number;
  charges: number;
  maxCharges: number;
}

export interface HabitatMetrics {
  count: number;
  countsByAllele: Record<AlleleId, number>;
  diversity: number; // 0..1 normalized Simpson diversity
  alleleRichness: number; // 0..5 distinct alleles
  vulnerable: boolean;
  wipedOut: boolean;
}

export interface SimulationSummary {
  won: boolean;
  reason: string;
  seasonsSurvived: number;
  score: number;
  totalRescues: number;
  totalImmuneEmergences: number;
  totalWipeouts: number;
  finalLagoonDiversity: number;
  finalIslandDiversity: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    season: number;
    maxSeasons: number;
    phase: SeasonPhase;
    corridorActive: boolean;
    corridorCharges: number;
    lagoonCount: number;
    islandCount: number;
    lagoonDiversity: number;
    islandDiversity: number;
    outbreakActive: boolean;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?(): void;
  triggerAction?(): void;
  placeCorridor?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

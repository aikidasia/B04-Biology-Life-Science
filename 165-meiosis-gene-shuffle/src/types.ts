export type ScreenMode = 'title' | 'playing' | 'gameover';

export type MeiosisPhase = 'prophase1' | 'meiosis1' | 'meiosis2' | 'gametes';

export type AlleleOrigin = 'maternal' | 'paternal' | 'mutation';

export type PowerUpType = 'enzyme' | 'repair' | 'beacon';

export interface Allele {
  locusId: string;
  label: string;
  origin: AlleleOrigin;
  mutated?: boolean;
}

export interface Chromatid {
  id: string;
  pairId: number;
  alleles: Allele[];
  /** Signature string for uniqueness comparison */
  signature: string;
}

export interface DuplicatedChromosome {
  id: string;
  pairId: number;
  baseOrigin: 'maternal' | 'paternal';
  /** Two sister chromatids: index 0 = outer/left, index 1 = inner/right */
  chromatids: [Chromatid, Chromatid];
  /** Whether sister chromatids have been split in Meiosis II */
  splitInM2: boolean;
  /** Nondisjunction flag in Meiosis II */
  m2Error: boolean;
  /** Current animated position in stage coordinates */
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  /** Spindle oscillation phase (radians) */
  oscPhase: number;
}

export interface HomologousPair {
  pairId: number;
  name: string;
  traitNames: [string, string, string, string];
  maternal: DuplicatedChromosome;
  paternal: DuplicatedChromosome;
  /** false = maternal on left, paternal on right; true = flipped (Independent Assortment) */
  flipped: boolean;
  /** Number of crossovers performed on this pair */
  crossovers: number;
  /** Which locus indices have already been crossed over */
  crossedLoci: boolean[];
  /** Whether homologs have been separated in Meiosis I */
  separated: boolean;
  /** Whether a nondisjunction error occurred on this pair in Meiosis I */
  m1Error: boolean;
  /** Which pole received both homologs on M1 nondisjunction ('left' | 'right' | null) */
  m1ErrorSide: 'left' | 'right' | null;
  /** Spindle alignment phase for timing ring */
  oscPhase: number;
  /** Speed multiplier for oscillation */
  oscSpeed: number;
}

export interface DaughterCell {
  side: 'left' | 'right';
  chromosomes: DuplicatedChromosome[];
  /** Gametes produced after Meiosis II: [top, bottom] */
  gametes: [GameteCell, GameteCell];
}

export interface GameteCell {
  index: number;
  label: string;
  chromatids: Chromatid[];
  ploidyStatus: 'haploid' | 'trisomy' | 'monosomy';
  isUnique: boolean;
  hasRecombinant: boolean;
  hasMutation: boolean;
  signature: string;
}

export interface EvaluationSummary {
  gametes: GameteCell[];
  expectedN: number;
  haploidCount: number;
  uniqueCount: number;
  recombinantCount: number;
  mutationCount: number;
  roundScore: number;
  conservationEarned: number;
  newlyUnlockedSpecies: SpeciesMilestone | null;
  perfectPloidy: boolean;
  allUnique: boolean;
}

export interface SpeciesMilestone {
  id: string;
  name: string;
  trait: string;
  threshold: number;
  badgeFrame: number;
  accentColor: number;
  description: string;
}

export interface CosmicRayHazard {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  active: boolean;
  sprite?: Phaser.GameObjects.Image;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  conservationPoints: number;
  unlockedSpeciesIds: string[];
  bestRound: number;
  totalGametesProduced: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  phase: MeiosisPhase;
  round: number;
  score: number;
  highScore: number;
  viability: number;
  energy: number;
  maxEnergy: number;
  heat: number;
  timeRemaining: number;
  combo: number;
  rushActive: boolean;
  enzymeActive: boolean;
  nondisjunctionCount: number;
  pairCount: number;
  crossoversDone: number;
  conservationPoints: number;
  unlockedSpecies: string[];
  powerUps: Record<PowerUpType, number>;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  advancePhase(): void;
  usePowerUp(type: PowerUpType): boolean;
  triggerCrossover(pairIndex: number, locusIndex: number): boolean;
  flipPair(pairIndex: number): boolean;
  splitPairM1(pairIndex: number, forceClean?: boolean): boolean;
  splitChromM2(cellIndex: number, chromIndex: number, forceClean?: boolean): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

export type MorphType = 'AA' | 'Aa' | 'aa';

export type HWConditionId =
  | 'natural_selection'
  | 'migration'
  | 'genetic_drift'
  | 'non_random_mating'
  | 'mutation';

export type ScreenState = 'title' | 'playing' | 'gameover';

export type AuditPhase =
  | 'sampling'
  | 'investigating'
  | 'celebrating'
  | 'report';

export interface MorphCounts {
  AA: number;
  Aa: number;
  aa: number;
  mutant: number;
}

export interface CensusStats {
  total: number;
  counts: MorphCounts;
  obsAA: number;
  obsAa: number;
  obsaa: number;
  p: number;
  q: number;
  expAA: number; // p^2
  expAa: number; // 2pq
  expaa: number; // q^2
  maxGenotypeDiff: number;
  alleleShift: number; // |p - prevP|
  chiSquare: number;
  isDeviating: boolean;
}

export interface ConditionInfo {
  id: HWConditionId;
  name: string;
  shortName: string;
  badgeColor: string;
  hwAssumption: string;
  clueTitle: string;
  clueText: string;
  explanation: string;
}

export interface GenerationScenario {
  generation: number; // 1..5
  title: string;
  isEquilibrium: boolean;
  brokenCondition: HWConditionId | null;
  targetCounts: { AA: number; Aa: number; aa: number; mutant: number };
  expectedBaselineP: number; // Previous generation's p for allele-shift comparison
  fieldNote: string;
  cluePrompt: string;
  meadowEffect:
    | 'calm'
    | 'predator'
    | 'migration_wind'
    | 'wildfire_bottleneck'
    | 'mating_clusters'
    | 'mutant_spores';
}

export interface GenerationResult {
  generation: number;
  scenarioTitle: string;
  expectedVerdict: 'equilibrium' | 'evolving';
  playerVerdict: 'equilibrium' | 'evolving';
  verdictCorrect: boolean;
  expectedCondition: HWConditionId | null;
  playerCondition: HWConditionId | null;
  conditionCorrect: boolean;
  stats: CensusStats;
  pointsEarned: number;
}

export interface SavedProfile {
  schemaVersion: number;
  highScore: number;
  runsCompleted: number;
  bestAccuracy: number;
  conditionsMastered: HWConditionId[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    phase: AuditPhase;
    score: number;
    lives: number;
    generation: number;
    sampledCount: number;
    targetSample: number;
    p: number;
    q: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startAudit(): void;
  quickSampleAll(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

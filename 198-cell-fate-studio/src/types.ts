export type GeneId = 'OCT4' | 'NKX2-5' | 'PDX1' | 'PAX6';

export type OrganId = 'heart' | 'pancreas' | 'retina';

export type ScreenState = 'title' | 'playing' | 'case_complete' | 'victory' | 'gameover';

export interface GeneDefinition {
  id: GeneId;
  name: string;
  role: string;
  color: string;
  colorHex: number;
}

export interface ReagentDefinition {
  id: string;
  label: string;
  sub: string;
  color: string;
  colorHex: number;
  decayRate: number; // fraction per second (e.g. 0.045 = ~22s shelf life)
}

export interface DifferentiationStep {
  stageName: string;
  shortName: string;
  requiredGenes: Record<GeneId, boolean>;
  requiredReagent: string;
  cueText: string;
  biologyNote: string;
}

export interface OrganProtocol {
  id: OrganId;
  organName: string;
  tissueName: string;
  accentColor: string;
  accentHex: number;
  matureTexture: string;
  healedSummary: string;
  steps: [DifferentiationStep, DifferentiationStep, DifferentiationStep];
  reagents: ReagentDefinition[];
}

export interface ReagentState {
  def: ReagentDefinition;
  freshness: number; // 0..1
  expired: boolean;
}

export interface TelemetryEntry {
  id: number;
  text: string;
  kind: 'info' | 'good' | 'warn' | 'danger';
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  stability: number;
  caseIndex: number;
  totalCases: number;
  organsHealed: number;
  organId: OrganId;
  stageIndex: number; // 0 = PSC, 1 = germ layer, 2 = progenitor, 3 = mature
  genes: Record<GeneId, boolean>;
  selectedReagent: string | null;
  activeSpores: number;
  powerSurgeActive: boolean;
  player: {
    x: number;
    y: number;
    loadedReagent: string | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  toggleGene(gene: GeneId): void;
  selectReagent(reagentId: string): void;
  applyPipette(): void;
  calibrateSurge(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

export type SpecimenCategory = 'beetle' | 'leaf' | 'fish';
export type RarityTag = 'COMMON' | 'RARE' | 'VENOMOUS';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface TraitHotspot {
  /** Normalized offset from specimen center (-0.5 to 0.5) */
  nx: number;
  ny: number;
  label: string;
}

export interface Specimen {
  id: string;
  commonName: string;
  scientificName: string;
  category: SpecimenCategory;
  categoryLabel: string;
  textureKey: string;
  assetPath: string;
  tag: RarityTag;
  glowColor: number;
  fieldNote: string;
  /** Exact sequence of boolean answers from root node to this species */
  path: boolean[];
  hotspots: TraitHotspot[];
}

export interface DichotomousNode {
  id: string;
  stepNumber: number;
  question: string;
  tip: string;
  yesLabel: string;
  noLabel: string;
  yesCrumb: string;
  noCrumb: string;
  yesNext: string; // node id or "species:<id>"
  noNext: string;  // node id or "species:<id>"
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number; // mapped from reputation ticks for contract compatibility
  reputation: number;
  catalogedCount: number;
  totalSpecies: number;
  quarantinedCount: number;
  deadlineRemaining: number;
  turnGraceRemaining: number;
  inPanic: boolean;
  streak: number;
  currentSpecimenId: string | null;
  currentNodeId: string | null;
  highScore: number;
  player: { x: number; y: number };
}

export interface ExpeditionSummary {
  victory: boolean;
  reason: string;
  score: number;
  highScore: number;
  catalogedIds: string[];
  totalSpecies: number;
  reputation: number;
  accuracyPct: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  answerGate(choice: boolean): void;
  getExpectedAnswer(): boolean | null;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

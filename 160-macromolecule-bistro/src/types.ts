export type MonomerType =
  | 'glucose'
  | 'glycerol'
  | 'fatty_acid'
  | 'amino'
  | 'nucleotide';

export type MacroType =
  | 'carbohydrate'
  | 'lipid'
  | 'protein'
  | 'nucleic_acid';

export type ReactionType = 'dehydration' | 'hydrolysis';

export type CustomerArchetype = 'runner' | 'bear' | 'muscle' | 'cell';

export type ShiftEventType =
  | 'none'
  | 'nucleotide_rush'
  | 'enzyme_catalyst'
  | 'rogue_molecules';

export interface RecipeSpec {
  id: string;
  title: string;
  shortLabel: string;
  bioTag: string;
  macroType: MacroType;
  reaction: ReactionType;
  customer: CustomerArchetype;
  customerName: string;
  /** Required monomers for dehydration, or resulting monomers for hydrolysis */
  requiredMonomers: MonomerType[];
  basePoints: number;
  patienceSec: number;
  minWave: number;
  accentColor: number;
  accentHex: string;
}

export interface ActiveOrder {
  uid: number;
  recipe: RecipeSpec;
  patience: number;
  maxPatience: number;
  bonusMultiplier: number;
  /** For hydrolysis orders, whether the pre-made polymer is currently on the hydrolysis station */
  hydrolysisSplitDone: boolean;
}

export interface RunSummary {
  score: number;
  bestScore: number;
  ordersServed: number;
  ordersMissed: number;
  maxCombo: number;
  dehydrations: number;
  hydrolyses: number;
  roguesCleared: number;
  waveReached: number;
  reason: 'shift_complete' | 'kitchen_overload';
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  combo: number;
  wave: number;
  timeRemaining: number;
  activeEvent: ShiftEventType;
  activeOrderCount: number;
  matMonomerCount: number;
  matBonded: boolean;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift?(): void;
  triggerEvent?(eventType: ShiftEventType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null>;
        setItem?(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

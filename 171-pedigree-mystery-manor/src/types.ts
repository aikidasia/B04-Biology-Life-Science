export type TransmissionMode =
  | 'autosomal_recessive'
  | 'autosomal_dominant'
  | 'x_linked_recessive'
  | 'x_linked_dominant';

export type Sex = 'female' | 'male';

export type GameScreen = 'title' | 'playing' | 'solved' | 'gameover' | 'victory';

export interface PedigreeNode {
  id: string; // e.g., "I-1", "II-2", "IV-2"
  name: string;
  generation: 1 | 2 | 3 | 4;
  /** Normalized horizontal position in [0.08, 0.92] across the board */
  xNorm: number;
  sex: Sex;
  affected: boolean;
  /** True genotype for verification & tagging bonus (e.g. "X^C X^c", "Rr", "dd") */
  genotype: string;
  /** Acceptable genotypes if ambiguous (e.g. ["AA", "Aa"]) */
  acceptableGenotypes?: string[];
  /** Portrait frame index in portraits_sheet_4x2 (0-3 female, 4-7 male) */
  portraitFrame: number;
  /** Parent node IDs if this node is an offspring of a couple in the previous generation */
  parents?: [string, string];
  /** Whether this node is eligible to be veiled during clue reshuffles */
  canBeVeiled?: boolean;
  /** Whether this node starts veiled */
  startsVeiled?: boolean;
  /** Whether this node is the Target Individual for probability deduction */
  isTarget?: boolean;
  /** If true, target phenotype is concealed (for unborn/untested probability questions) */
  hideTargetPhenotype?: boolean;
  /** Short editorial clue note shown when inspecting */
  note: string;
}

export interface MarriageEdge {
  partnerA: string;
  partnerB: string;
  children: string[];
}

export interface PedigreeVariant {
  variantId: string;
  nodes: PedigreeNode[];
  marriages: MarriageEdge[];
  targetNodeId: string;
  targetQuestion: string;
  correctProbability: 0 | 25 | 50 | 100;
  /** Specific hint when mode is wrong */
  modeNudge: string;
  /** Specific hint when probability is wrong */
  probNudge: string;
  /** Concise explanation shown on Case Solved */
  solvedSummary: string;
}

export interface TraitCase {
  id: string;
  roman: string;
  title: string;
  traitName: string;
  mode: TransmissionMode;
  alleleDominant: string;
  alleleRecessive: string;
  isXLinked: boolean;
  variants: PedigreeVariant[];
}

export interface PlayerNodePin {
  genotypeTag: string | null;
  markedCarrier: boolean;
  manuallyUnveiled: boolean;
}

export interface RuntimeGameState {
  screen: GameScreen;
  caseIndex: number;
  variantIndex: number;
  score: number;
  lives: number; // Case Files remaining
  maxLives: number;
  casesSolved: number;
  selectedNodeId: string | null;
  selectedMode: TransmissionMode | null;
  selectedProbability: number | null;
  reshuffleCountdown: number;
  reshuffleDuration: number;
  muted: boolean;
  player: {
    selectedNode: string | null;
    pinnedCount: number;
    casesSolved: number;
  };
}

export interface GameHandle {
  state: RuntimeGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectNode(nodeId: string): void;
  submitDeduction(mode: TransmissionMode, probability: number): boolean;
  triggerReshuffle(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<string | null>;
        set?: (key: string, value: string) => Promise<void>;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}

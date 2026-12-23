export type TraitId =
  | 'vertebrae'
  | 'jaws'
  | 'bony_skeleton'
  | 'four_limbs'
  | 'lungs_limbs'
  | 'amniotic_egg'
  | 'diapsid_skull'
  | 'feathers'
  | 'keeled_sternum'
  | 'homologous_limbs'
  | 'fur_mammary';

export type SpecimenId =
  | 'lamprey'
  | 'shark'
  | 'perch'
  | 'frog'
  | 'lizard'
  | 'crocodile'
  | 'triceratops'
  | 'velociraptor'
  | 'eagle'
  | 'bat'
  | 'dragonfly';

export interface TraitDef {
  id: TraitId;
  name: string;
  shortName: string;
  description: string;
  anatomicalCue: string;
}

export interface SpecimenDef {
  id: SpecimenId;
  name: string;
  scientificName: string;
  cladeLabel: string;
  era: string;
  traits: TraitId[];
  features: { label: string; present: boolean }[];
  curatorNote: string;
  isWinged?: boolean;
  isInvertebrate?: boolean;
}

export interface Point {
  x: number; // normalized 0..1 inside board play area
  y: number; // normalized 0..1 inside board play area
}

export interface TreeEdge {
  id: string;
  from: Point;
  to: Point;
  /** IDs of hash-marks below or on this edge (used for inheritance highlighting) */
  inheritedFromHashIds: string[];
  /** Tip slot IDs reachable above this edge */
  descendantTipIds: string[];
}

export interface HashMarkSlot {
  id: string;
  x: number;
  y: number;
  /** Angle of the branch in radians so the hash-mark bar sits perpendicular */
  branchAngle: number;
  expectedTrait: TraitId;
  /** All tip slot IDs that sit above this hash-mark (inherit its trait) */
  descendantTipIds: string[];
  /** Optional pre-filled fixed trait (e.g. a museum clue on complex trees) */
  fixedTrait?: TraitId;
  /** Label offset direction so pills never overlap branches */
  labelSide: 'left' | 'right';
}

export interface TipSlot {
  id: string;
  x: number;
  y: number;
  expectedSpecimen: SpecimenId;
  /** If true, specimen is pre-pinned on the board and cannot be moved */
  fixed: boolean;
}

export interface LevelDef {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  briefing: string;
  mode: 'traits' | 'mixed';
  edges: TreeEdge[];
  hashSlots: HashMarkSlot[];
  tipSlots: TipSlot[];
  /** Traits in the player's tray */
  availableTraits: TraitId[];
  /** Specimens in the player's tray (empty if all tips are fixed) */
  availableSpecimens: SpecimenId[];
}

export type SlotStatus = 'empty' | 'valid' | 'invalid';

export interface CuratorFeedback {
  tone: 'info' | 'warning' | 'success' | 'hint';
  title: string;
  message: string;
  timestamp: number;
}

export interface DragPayload {
  kind: 'trait' | 'specimen';
  id: string;
  sourceSlotId: string | null; // null if dragged from tray
  x: number;
  y: number;
  startX: number;
  startY: number;
  isDragging: boolean;
}

export interface SelectedItem {
  kind: 'trait' | 'specimen';
  id: string;
  sourceSlotId: string | null;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestScore: number;
}

export interface SaveData {
  schemaVersion: number;
  levels: Record<string, LevelProgress>;
  lastLevelIndex: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  levelIndex: number;
  levelId: string;
  levelTitle: string;
  score: number;
  lives: number;
  mistakes: number;
  hintsUsed: number;
  placedTraits: Record<string, TraitId>;
  placedSpecimens: Record<string, SpecimenId>;
  isLevelComplete: boolean;
  totalStars: number;
  player: {
    selectedKind: string | null;
    selectedId: string | null;
    inspectedSpecimen: SpecimenId | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  loadLevel(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

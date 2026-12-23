export type BeneficialSpecies = 'bifido' | 'lacto' | 'butyro' | 'akkermansia';
export type MicrobeSpecies = BeneficialSpecies | 'pathogen';
export type FiberType = 'inulin' | 'pectin' | 'starch';
export type ScreenState = 'title' | 'playing' | 'gameover';

export type EcosystemEventType =
  | 'calm'
  | 'festival'
  | 'pollen'
  | 'traveler'
  | 'sugar_wave'
  | 'antibiotic';

export interface SpeciesInfo {
  id: MicrobeSpecies;
  name: string;
  shortName: string;
  textureKey: string;
  preferredFiber: FiberType | 'any' | null;
  color: number;
  hex: string;
  role: string;
}

export interface FiberInfo {
  id: FiberType;
  name: string;
  shortName: string;
  frameIndex: number;
  targetSpecies: BeneficialSpecies;
  color: number;
  hex: string;
  cost: number;
  hint: string;
}

export interface CellState {
  col: number;
  row: number;
  species: MicrobeSpecies | null;
  level: number; // 1..3
  health: number; // 0..100
  fedTimer: number; // seconds of recent nourishment
  biofilm: number; // 0..100 protective layer
  isSpore: boolean;
  sporeSpecies: BeneficialSpecies | null;
  sporeTimer: number;
  age: number;
}

export interface SimEventFeedback {
  type:
    | 'feed'
    | 'grow'
    | 'crowd_out'
    | 'spore_wake'
    | 'spore_enter'
    | 'shield_zap'
    | 'biofilm'
    | 'vitamin_pulse'
    | 'bloom'
    | 'antibiotic_warn'
    | 'antibiotic_hit'
    | 'sugar_drop'
    | 'pollen_boost'
    | 'traveler_arrive'
    | 'festival_start'
    | 'hint';
  col?: number;
  row?: number;
  text?: string;
  color?: string;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  bestScore: number;
  lives: number;
  vitality: number;
  diversity: number;
  shield: number;
  energy: number;
  vitamins: number;
  scfaTotal: number;
  bloomProgress: number;
  bloomTier: number;
  event: EcosystemEventType;
  eventPhase: 'warning' | 'active';
  eventTimer: number;
  selectedFiber: FiberType;
  beneficialCount: number;
  pathogenCount: number;
  sporeCount: number;
  player: {
    col: number;
    row: number;
    selectedFiber: FiberType;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  feedTile(col: number, row: number, fiber?: FiberType): boolean;
  triggerBiofilm(): boolean;
  triggerVitaminPulse(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

export const GRID_COLS = 7;
export const GRID_ROWS = 5;

export const SPECIES_DATA: Record<MicrobeSpecies, SpeciesInfo> = {
  bifido: {
    id: 'bifido',
    name: 'Bifido Round',
    shortName: 'Bifido',
    textureKey: 'microbe_bifido',
    preferredFiber: 'inulin',
    color: 0x5fd3bc,
    hex: '#5fd3bc',
    role: 'B-Vitamins & Acetate',
  },
  lacto: {
    id: 'lacto',
    name: 'Lacto Rod',
    shortName: 'Lacto',
    textureKey: 'microbe_lacto',
    preferredFiber: 'pectin',
    color: 0xf7b948,
    hex: '#f7b948',
    role: 'Immune Shield Trainer',
  },
  butyro: {
    id: 'butyro',
    name: 'Butyro Bloom',
    shortName: 'Butyro',
    textureKey: 'microbe_butyro',
    preferredFiber: 'starch',
    color: 0xb185e8,
    hex: '#b185e8',
    role: 'Butyrate SCFA & Healing',
  },
  akkermansia: {
    id: 'akkermansia',
    name: 'Akkermansia Jewel',
    shortName: 'Jewel',
    textureKey: 'microbe_akkermansia',
    preferredFiber: 'any',
    color: 0xe66a9e,
    hex: '#e66a9e',
    role: 'Rare Mucus & Biofilm',
  },
  pathogen: {
    id: 'pathogen',
    name: 'Saccharo Spiker',
    shortName: 'Spiker',
    textureKey: 'microbe_pathogen',
    preferredFiber: null,
    color: 0x8f2d56,
    hex: '#8f2d56',
    role: 'Opportunistic Pathogen',
  },
};

export const FIBER_DATA: Record<FiberType, FiberInfo> = {
  inulin: {
    id: 'inulin',
    name: 'Inulin',
    shortName: 'Inulin',
    frameIndex: 0,
    targetSpecies: 'bifido',
    color: 0x56cfb8,
    hex: '#56cfb8',
    cost: 12,
    hint: 'Feeds Bifido (Vitamins)',
  },
  pectin: {
    id: 'pectin',
    name: 'Pectin',
    shortName: 'Pectin',
    frameIndex: 1,
    targetSpecies: 'lacto',
    color: 0xf48c5b,
    hex: '#f48c5b',
    cost: 12,
    hint: 'Feeds Lacto (Shield)',
  },
  starch: {
    id: 'starch',
    name: 'Starch',
    shortName: 'Starch',
    frameIndex: 2,
    targetSpecies: 'butyro',
    color: 0xf2c94c,
    hex: '#f2c94c',
    cost: 12,
    hint: 'Feeds Butyro (SCFA)',
  },
};

export const EVENT_LABELS: Record<EcosystemEventType, { title: string; subtitle: string; color: string }> = {
  calm: {
    title: 'Cozy Mutualism',
    subtitle: 'Feed diverse fibers to grow',
    color: '#4caf8c',
  },
  festival: {
    title: 'Fiber Festival!',
    subtitle: 'Half-cost fibers & 2x SCFA',
    color: '#3bb59b',
  },
  pollen: {
    title: 'Pollen Flurry',
    subtitle: 'Golden motes nourish colonies',
    color: '#e6a82e',
  },
  traveler: {
    title: 'Traveler Microbe!',
    subtitle: 'Rare Akkermansia visits!',
    color: '#d9538f',
  },
  sugar_wave: {
    title: 'Sugary Diet Wave!',
    subtitle: 'Shield zaps incoming pathogens',
    color: '#c9436d',
  },
  antibiotic: {
    title: 'Antibiotic Wave!',
    subtitle: 'Deploy Biofilm! Spores rebound',
    color: '#d97b29',
  },
};

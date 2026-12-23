export type PollinatorKind = 'bee' | 'hummingbird' | 'moth' | 'bat';
export type FlowerRole = 'anther' | 'stigma' | 'fruiting';
export type DayPhase = 'day' | 'dusk' | 'night';
export type ToolKind = 'guide' | 'glass' | 'shrub' | 'ladybug' | 'trap' | 'smokehorn';
export type PestKind = 'aphid' | 'beetle';
export type GameScreen = 'title' | 'playing' | 'summary' | 'gameover';

export interface PollinatorSpec {
  kind: PollinatorKind;
  label: string;
  spriteKey: string;
  flowerKey: string;
  flowerName: string;
  activePhases: DayPhase[];
  speed: number;
  accentColor: number;
  accentHex: string;
  fact: string;
}

export const POLLINATOR_SPECS: Record<PollinatorKind, PollinatorSpec> = {
  bee: {
    kind: 'bee',
    label: 'Bumblebee',
    spriteKey: 'bee',
    flowerKey: 'flower_bee',
    flowerName: 'Sun-Cup Blossom',
    activePhases: ['day', 'dusk'],
    speed: 235,
    accentColor: 0xf6c445,
    accentHex: '#f6c445',
    fact: 'Bees see bright yellow & violet open-cup blooms and carry pollen on fuzzy legs.',
  },
  hummingbird: {
    kind: 'hummingbird',
    label: 'Hummingbird',
    spriteKey: 'hummingbird',
    flowerKey: 'flower_hummingbird',
    flowerName: 'Ruby Trumpet',
    activePhases: ['day', 'dusk'],
    speed: 310,
    accentColor: 0xe84a43,
    accentHex: '#e84a43',
    fact: 'Hummingbirds spot bright red tubular flowers and reach deep nectar with long beaks.',
  },
  moth: {
    kind: 'moth',
    label: 'Luna Moth',
    spriteKey: 'moth',
    flowerKey: 'flower_moth',
    flowerName: 'Moonflower Star',
    activePhases: ['dusk', 'night'],
    speed: 245,
    accentColor: 0xd9f2e6,
    accentHex: '#d9f2e6',
    fact: 'Moths follow sweet night scents to pale star-shaped blooms after sunset.',
  },
  bat: {
    kind: 'bat',
    label: 'Nectar Bat',
    spriteKey: 'bat',
    flowerKey: 'flower_bat',
    flowerName: 'Orchard Bell',
    activePhases: ['night'],
    speed: 270,
    accentColor: 0xe9e0c5,
    accentHex: '#e9e0c5',
    fact: 'Bats visit large pale wide-mouthed night blossoms to pollinate orchard trees.',
  },
};

export interface BlueprintUpgrade {
  id: string;
  name: string;
  description: string;
}

export const GALA_BLUEPRINTS: BlueprintUpgrade[] = [
  {
    id: 'golden_pollen',
    name: 'Golden Pollen Lens',
    description: '+15% Rare Gala Fruit mutation chance on every bloom.',
  },
  {
    id: 'warm_rails',
    name: 'Heated Glass Rails',
    description: 'Rolling glass panes stay active 50% longer against chilly winds.',
  },
  {
    id: 'nectar_lantern',
    name: 'Lantern Nectar Boost',
    description: 'Pollinators fly 20% faster during Dusk & Night lantern walks.',
  },
  {
    id: 'clover_border',
    name: 'Clover Hedgerow',
    description: 'Start each spring day with 2 extra native windbreak shrubs.',
  },
];

export interface SavedProgress {
  bestScore: number;
  totalRibbons: number;
  highestDay: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  day: number;
  phase: DayPhase;
  phaseProgress: number;
  fruits: number;
  rareFruits: number;
  ribbons: number;
  dayGoal: number;
  activeTool: ToolKind;
  stormActive: boolean;
  stormWarning: boolean;
  shrubCount: number;
  pollinatorCount: number;
  flowerCount: number;
  pestCount: number;
  player: { x: number; y: number; activeTool: ToolKind };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setTool(tool: ToolKind): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get(key: string): Promise<string | null>;
        set(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}

export type SeasonName = 'spring' | 'autumn' | 'winter';
export type GameScreen = 'title' | 'playing' | 'report' | 'victory' | 'gameover';
export type CullLevel = 0 | 1 | 2 | 3; // 0: None, 1: Light, 2: Moderate, 3: Heavy

export interface MeadowZone {
  id: string;
  name: string;
  /** Normalized coordinates (0..1) on the 2048x1024 valley map */
  nx: number;
  ny: number;
  /** Current forage health 0..100 */
  forage: number;
  /** Natural timber migration blockade active */
  blockaded: boolean;
  /** Local blight modifier active this year */
  blighted: boolean;
  /** Bark-stripping damage indicator (0..1) */
  barkDamage: number;
}

export interface HistoryPoint {
  time: number; // continuous years (0..10)
  wolves: number;
  deer: number;
  forage: number;
}

export interface SeasonalEvent {
  id: string;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'danger';
  wolfMortalityMult?: number;
  deerInflux?: number;
  wolfInflux?: number;
  forageRegenMult?: number;
  winterSeverityMult?: number;
  blightZoneIndex?: number;
  isBlizzard?: boolean;
}

export interface ConservationPerk {
  id: string;
  name: string;
  summary: string;
  forageRegenBonus?: number;
  extraBlockade?: number;
  barkResistance?: number;
  wolfWinterSurvival?: number;
  carryingCapacityBonus?: number;
  deerWinterResilience?: number;
}

export interface WinterReport {
  winter: number;
  wolves: number;
  deer: number;
  forage: number;
  survivalRate: number; // 0..100
  wolfTarget: [number, number];
  deerTarget: [number, number];
  forageTarget: number;
  wolfMet: boolean;
  deerMet: boolean;
  forageMet: boolean;
  targetsMet: number;
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  note: string;
  barkStrippingOccurred: boolean;
  perkChoices: ConservationPerk[];
}

export interface SimSnapshot {
  screen: GameScreen;
  winter: number; // 1..10
  season: SeasonName;
  seasonProgress: number; // 0..1
  wolves: number;
  deer: number;
  forage: number; // 0..100 mean across zones
  carryingCapacity: number; // effective K for deer
  wolfCull: CullLevel;
  deerCull: CullLevel;
  maxBlockades: number;
  activeBlockades: number;
  zones: MeadowZone[];
  history: HistoryPoint[];
  activeEvent: SeasonalEvent | null;
  barkStripping: boolean;
  perks: ConservationPerk[];
  score: number;
  bestWinters: number;
  paused: boolean;
  speed: 1 | 2;
  collapseReason: string | null;
  lastReport: WinterReport | null;
}

export interface GameHandle {
  state: {
    screen: string;
    score: number;
    lives: number;
    winter: number;
    season: SeasonName;
    wolves: number;
    deer: number;
    forage: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  skipSeason(): void;
  toggleBlockade(zoneIndex: number): void;
  setCull(species: 'wolf' | 'deer', level: CullLevel): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

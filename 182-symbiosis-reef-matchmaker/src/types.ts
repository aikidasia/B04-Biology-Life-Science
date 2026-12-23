export type BiomeZone = 'reef' | 'land';

export type HabitatType = 'anemone' | 'coral' | 'lagoon' | 'canopy' | 'savanna';

export type SpeciesId =
  | 'clownfish'
  | 'anemone'
  | 'cleaner_shrimp'
  | 'reef_fish'
  | 'remora'
  | 'sea_isopod'
  | 'reef_shark'
  | 'oxpecker'
  | 'buffalo'
  | 'deer'
  | 'bromeliad'
  | 'tick'
  | 'harpy_eagle'
  | 'invasive';

export type RelationType =
  | 'mutualism'
  | 'commensalism'
  | 'parasitism'
  | 'biocontrol'
  | 'competition';

export type EnvEventType = 'none' | 'nutrient_bloom' | 'coral_bleaching' | 'monsoon_flood';

export interface SpeciesDef {
  id: SpeciesId;
  name: string;
  biome: BiomeZone;
  habitats: HabitatType[];
  roleLabel: string;
  roleClass: 'mutual' | 'commensal' | 'parasite' | 'cleaner' | 'apex';
  hint: string;
  baseVitality: number;
  maxVitality: number;
  heatTolerant?: boolean;
  floodResistant?: boolean;
  isCleaner?: boolean;
  isParasite?: boolean;
  isApex?: boolean;
  isInvasive?: boolean;
  spriteKey: string;
}

export interface GridNode {
  row: number;
  col: number;
  habitat: HabitatType;
  speciesId: SpeciesId | null;
  vitality: number;
  maxVitality: number;
  shielded: boolean;
  bleachingStress: boolean;
  placedTurn: number;
}

export interface ActiveLink {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  type: RelationType;
  /** Which endpoint is beneficiary/parasite: 'both' | 'a' | 'b' */
  beneficiary: 'both' | 'a' | 'b';
  cleaned?: boolean;
}

export interface PulseEvent {
  row: number;
  col: number;
  text: string;
  color: string;
  subText?: string;
}

export interface PlacementResult {
  success: boolean;
  links: ActiveLink[];
  pulses: PulseEvent[];
  collapses: Array<{ row: number; col: number }>;
  clearedInvasives: Array<{ row: number; col: number }>;
  scoreDelta: number;
  eventTriggered: EnvEventType | null;
  apexUnlocked: boolean;
  flushedNodes: Array<{ row: number; col: number }>;
}

export interface DraftSlot {
  uid: number;
  speciesId: SpeciesId;
  isApexBonus?: boolean;
}

export interface EventScheduleState {
  active: EnvEventType;
  activeTurnsLeft: number;
  upcoming: EnvEventType;
  turnsUntilUpcoming: number;
}

export interface GameHandleState {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  highScore: number;
  turn: number;
  maxTurns: number;
  lives: number;
  collapses: number;
  mutualisms: number;
  commensalisms: number;
  parasitesCleaned: number;
  apexMeter: number;
  activeEvent: EnvEventType;
  selectedDraftIndex: number;
  occupiedCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  placeSelectedAt?: (row: number, col: number) => boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}

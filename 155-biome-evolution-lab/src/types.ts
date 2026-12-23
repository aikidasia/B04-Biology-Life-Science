export type BiomeId = 'desert' | 'tundra' | 'ocean';

export type TraitId =
  | 'blubber'
  | 'fur'
  | 'ears'
  | 'burrow'
  | 'lure'
  | 'fins';

export type GamePhase = 'title' | 'lab' | 'expedition' | 'result';

export type ResultKind = 'biome_cleared' | 'metabolic_crash' | 'grand_victory';

export interface TraitDef {
  id: TraitId;
  name: string;
  shortName: string;
  kind: 'structural' | 'behavioral';
  cost: number;
  spriteKey: string;
  spritePath: string;
  bestBiome: BiomeId;
  badBiomes: BiomeId[];
  summary: string;
  strengthNote: string;
  weaknessNote: string;
  /** Offset in creature-base local pixels (512x512 space, origin 0.5,0.5) */
  attachX: number;
  attachY: number;
  attachScale: number;
  attachDepth: number;
}

export interface BiomeDef {
  id: BiomeId;
  name: string;
  shortName: string;
  bgKey: string;
  bgPath: string;
  disruptionName: string;
  disruptionDesc: string;
  forecastTag: string;
  forecastHint: string;
  /** Target distance in world units to complete biome */
  distanceGoal: number;
  /** Ambient heat push per second (positive = heats up, negative = freezes) */
  ambientHeatDelta: number;
  /** Base hydration loss per second */
  baseHydrationDrain: number;
  /** Base metabolic energy drain per second */
  baseEnergyDrain: number;
  /** Ripple color hex */
  rippleColor: number;
  /** Disruption triggers around this fraction of distance */
  disruptionAt: number;
  disruptionDuration: number;
  scienceFact: string;
}

export interface ExpeditionVitals {
  /** -100 (frozen) to +100 (overheated); optimal is -35..+35 */
  temperature: number;
  /** 0..100 */
  hydration: number;
  /** 0..100 */
  energy: number;
  /** 0..1 */
  progress: number;
  /** true when energy < 30 */
  isSlowed: boolean;
  /** true during mid-biome disruption */
  disruptionActive: boolean;
  disruptionRemaining: number;
  burrowing: boolean;
}

export interface ResultPayload {
  kind: ResultKind;
  biomeId: BiomeId;
  title: string;
  subtitle: string;
  scoreEarned: number;
  totalScore: number;
  notes: string[];
  canAdvance: boolean;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  biomesCleared: BiomeId[];
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  score: number;
  highScore: number;
  lives: number;
  biomeId: BiomeId;
  equippedTraits: TraitId[];
  budgetUsed: number;
  budgetMax: number;
  vitals: ExpeditionVitals;
  biomesCleared: BiomeId[];
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLab(): void;
  launchExpedition(): void;
  toggleTrait(id: TraitId): void;
  shedTrait(id: TraitId): void;
  selectBiome(id: BiomeId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          provider: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

export type ScreenState = 'title' | 'playing' | 'gameover' | 'victory';

export type SeasonId = 'spring' | 'summer' | 'autumn';

export interface SeasonConfig {
  id: SeasonId;
  name: string;
  subtitle: string;
  baseSun: number;        // 0..100
  baseHeat: number;       // 0..100
  soilRegen: number;      // per second
  pestInterval: number;   // seconds
  mineralInterval: number;
  tintHex: number;
  badgeColor: string;
}

export interface DropletEntity {
  id: number;
  kind: 'water' | 'sugar' | 'mineral_water';
  /** Normalized vertical position: 0 = roots (bottom), 1 = canopy (top) */
  yNorm: number;
  /** Slight horizontal lane offset -1..1 */
  lane: number;
  speed: number;
  size: number;
}

export interface EmbolismBubble {
  id: number;
  /** Normalized vertical position 0.15..0.85 along xylem */
  yNorm: number;
  /** Radius/severity 0.2..1.0 */
  severity: number;
  /** Pulse phase */
  phase: number;
}

export interface PestEntity {
  id: number;
  kind: 'beetle' | 'aphid';
  /** Normalized vertical position 0.18..0.82 along phloem */
  yNorm: number;
  /** Approach progress: 1.0 = outer bark, 0.0 = latched onto phloem channel */
  distance: number;
  hp: number;
  maxHp: number;
  chewTimer: number;
  wobblePhase: number;
}

export interface SoilMineral {
  id: number;
  /** Normalized X offset -1..1 within root zone */
  xNorm: number;
  /** Normalized Y offset 0..1 within soil */
  yNorm: number;
  ttl: number;
  maxTtl: number;
  pulsePhase: number;
}

export interface TrunkPulseWave {
  id: number;
  /** 0 = bottom, 1 = top */
  yNorm: number;
  color: 'sapphire' | 'gold' | 'teal';
  strength: number;
}

export interface SimEvent {
  type:
    | 'guard_toggle'
    | 'sugar_delivered'
    | 'mineral_absorbed'
    | 'pest_blocked'
    | 'pest_hit'
    | 'pest_siphon'
    | 'bubble_warn'
    | 'embolism_formed'
    | 'embolism_cleared'
    | 'pulse_wave'
    | 'season_change'
    | 'weather_alert'
    | 'gameover'
    | 'victory';
  yNorm?: number;
  xNorm?: number;
  label?: string;
  value?: number;
}

export interface SimState {
  screen: ScreenState;
  time: number;
  score: number;
  highScore: number;
  /** Tree height in meters (0..100+) */
  heightMeters: number;
  targetMeters: number;
  /** Guard cells open = transpiration pulling water up */
  stomataOpen: boolean;
  /** Canopy hydration 0..100 (0 = wilted gameover) */
  hydration: number;
  /** Soil moisture 0..100 */
  soilMoisture: number;
  /** Xylem negative tension 0..100 (>78 = strain warning, >92 = embolism risk) */
  tension: number;
  /** Stored photosynthetic sugar 0..100 */
  sugarReserve: number;
  /** Current sunlight intensity 0..100 */
  sunlight: number;
  /** Current heat/evaporative demand 0..100 */
  heat: number;
  /** Current upward xylem flow rate 0..1 */
  xylemFlow: number;
  /** Current downward phloem flow rate 0..1 */
  phloemFlow: number;
  /** Active season */
  season: SeasonId;
  seasonTimer: number;
  /** Weather surge state */
  weatherEvent: 'calm' | 'mineral_flush' | 'heatwave' | 'frost';
  weatherTimer: number;
  weatherBanner: string;
  /** Bubble strain warning intensity 0..1 */
  strainWarning: number;
  /** Root growth level 1..5 */
  rootLevel: number;
  /** Stats */
  sugarsDelivered: number;
  pestsBlocked: number;
  mineralsAbsorbed: number;
  embolismsCleared: number;
  /** Lives equivalent (3 hearts/vascular integrity) for contract visibility */
  lives: number;
  /** Entities */
  droplets: DropletEntity[];
  embolisms: EmbolismBubble[];
  pests: PestEntity[];
  minerals: SoilMineral[];
  pulses: TrunkPulseWave[];
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    heightMeters: number;
    hydration: number;
    soilMoisture: number;
    tension: number;
    stomataOpen: boolean;
    season: SeasonId;
    weatherEvent: string;
    player: { x: number; y: number; stomataOpen: boolean };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  toggleStomata?(): void;
  startGame?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}

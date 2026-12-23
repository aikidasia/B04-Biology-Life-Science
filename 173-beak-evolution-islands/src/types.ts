export type ZoneId = 'left' | 'right';

export type WeatherType =
  | 'berry_boom'
  | 'drought'
  | 'volcanic_ash'
  | 'monsoon'
  | 'rising_tides'
  | 'windstorm'
  | 'heatwave';

export type BeakMorph = 'thin' | 'medium' | 'thick';

export type FinchState =
  | 'foraging'
  | 'hopping'
  | 'flying'
  | 'eating'
  | 'fleeing'
  | 'drinking';

export interface Finch {
  id: number;
  /** Fixed at birth; NEVER mutates during an individual's lifetime. */
  readonly beakDepth: number;
  readonly morph: BeakMorph;
  zone: ZoneId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  energy: number;
  hydration: number;
  age: number;
  alive: boolean;
  state: FinchState;
  stateTimer: number;
  targetFoodId: number | null;
  hopPhase: number;
  flapPhase: number;
  peckCooldown: number;
  lastFeedback: '' | 'eat' | 'cant_crack' | 'drink' | 'flee';
  feedbackTimer: number;
}

export type FoodKind = 'berry' | 'seed';

export interface Bush {
  id: number;
  kind: FoodKind;
  zone: ZoneId;
  x: number;
  y: number;
  elevation: 'low' | 'high';
  flooded: boolean;
  vitality: number; // 0..1 visual lushness
}

export interface FoodItem {
  id: number;
  kind: FoodKind;
  bushId: number;
  zone: ZoneId;
  x: number;
  y: number;
  eaten: boolean;
  rotted: boolean;
}

export interface WateringHole {
  id: number;
  zone: ZoneId;
  x: number;
  y: number;
  waterLevel: number; // 0 = dried up in heatwave, 1 = full
}

export interface HawkEntity {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  swooping: boolean;
  targetFinchId: number | null;
  cooldown: number;
  flapPhase: number;
}

export interface SeasonConfig {
  season: number;
  weather: WeatherType;
  label: string;
  badgeClass: '' | 'drought' | 'ash' | 'monsoon' | 'danger';
  berryRate: number;
  seedRate: number;
  hawkActivity: number; // 0..1
  tideRise: boolean;
  windStrength: number; // 0..1
  heatDrain: number; // 0..1
  summaryHint: string;
}

export interface SeasonRecord {
  season: number;
  weather: WeatherType;
  population: number;
  meanBeak: number;
  leftMeanBeak: number | null;
  rightMeanBeak: number | null;
  barrierActive: boolean;
}

export interface SimEvent {
  type:
    | 'eat_berry'
    | 'crack_seed'
    | 'cant_crack'
    | 'hawk_appear'
    | 'hawk_catch'
    | 'season_change'
    | 'expedition_complete';
  x?: number;
  y?: number;
  beakDepth?: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    season: number;
    maxSeasons: number;
    population: number;
    meanBeakDepth: number;
    leftMeanBeak: number | null;
    rightMeanBeak: number | null;
    weather: WeatherType;
    barrierActive: boolean;
    mutationRate: number;
    warmingTrend: number;
    paused: boolean;
    speed: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startExpedition(): void;
  nextSeason(): void;
  toggleBarrier(): void;
  reset(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

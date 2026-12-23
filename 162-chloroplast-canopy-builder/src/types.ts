export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type StomataState = 'closed' | 'half' | 'open';

export type WeatherType =
  | 'clear'
  | 'clouds'
  | 'drought'
  | 'acid_rain'
  | 'pollen_storm';

export type TimePhase = 'Morning' | 'Midday' | 'Afternoon' | 'Dusk';

export type UpgradeId = 'enzyme' | 'stomata' | 'granum';

export interface UpgradeState {
  enzyme: number;
  stomata: number;
  granum: number;
}

export interface SimEvent {
  type:
    | 'photon_boost'
    | 'root_pump'
    | 'stomata_change'
    | 'glucose_made'
    | 'o2_bubble'
    | 'shuttle_launch'
    | 'shield_burst'
    | 'upgrade_bought'
    | 'canopy_expand'
    | 'weather_start'
    | 'weather_warn'
    | 'victory'
    | 'gameover';
  amount?: number;
  weather?: WeatherType;
  stage?: number;
  reason?: string;
}

export interface FactorySnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  water: number;
  maxWater: number;
  co2: number;
  maxCo2: number;
  energy: number; // ATP/NADPH charge
  maxEnergy: number;
  glucose: number;
  totalGlucose: number;
  o2Produced: number;
  vitality: number;
  shieldCharge: number;
  shieldActiveTimer: number;
  stomata: StomataState;
  canopyStage: number; // 1..5
  maxCanopyStage: number;
  activeGrana: number; // 1..3
  upgrades: UpgradeState;
  sunlight: number; // 0.15..1.0
  dayNumber: number;
  dayProgress: number; // 0..1
  timePhase: TimePhase;
  weather: WeatherType;
  weatherTimer: number;
  upcomingWeather: WeatherType | null;
  upcomingIn: number;
  glucoseRate: number;
  photonCooldown: number;
  waterCooldown: number;
  endReason: string;
  elapsed: number;
  player: {
    stomata: StomataState;
    canopyStage: number;
    vitality: number;
  };
}

export interface GameHandle {
  state: FactorySnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  setStomata(state: StomataState): void;
  triggerPhotonBoost(): boolean;
  triggerRootPump(): boolean;
  triggerRadiantShield(): boolean;
  buyUpgrade(id: UpgradeId): boolean;
  expandCanopy(): boolean;
  setWeather(weather: WeatherType, duration?: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

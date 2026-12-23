export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type WeatherKind = 'clear' | 'thin_air' | 'blizzard' | 'wind_gust' | 'rockslide';

export interface CampMilestone {
  name: string;
  shortName: string;
  altitude: number; // meters
  ambientO2Factor: number; // relative to base camp
}

export interface Molecule {
  id: number;
  kind: 'o2' | 'co2';
  zone: 'airway' | 'alveolus' | 'membrane' | 'capillary';
  /** Normalized coordinates relative to the alveolus center (-1..1) */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Progress along capillary arc (0..1) if in capillary */
  capT: number;
  /** Transition progress across membrane (0..1) */
  diffT: number;
  radius: number;
  alpha: number;
  life: number;
}

export interface RedBloodCell {
  id: number;
  /** Progress along capillary path 0..1 */
  t: number;
  /** Oxygen saturation 0 (deoxygenated venous) -> 1 (oxygenated arterial) */
  o2Load: number;
  /** Carbon dioxide load 1 (high venous CO2) -> 0 (vented) */
  co2Load: number;
  /** Perpendicular wobble offset */
  laneOffset: number;
  rot: number;
}

export interface TrappedBubble {
  id: number;
  /** Normalized offset inside alveolar sac (-0.6..0.6) */
  nx: number;
  ny: number;
  radius: number;
  maxRadius: number;
  age: number;
  pulsePhase: number;
  popped: boolean;
}

export interface SimState {
  screen: ScreenState;
  time: number;
  altitude: number; // 5364m -> 8848m
  campIndex: number;
  score: number;
  highScore: number;

  // Player controls
  diaphragmContracted: boolean;
  capillaryFlow: number; // 0.30 .. 1.50 (optimal ~0.75-1.15 depending on altitude/exertion)
  optimalFlow: number;
  valveActiveTimer: number; // seconds remaining of active stabilization
  valveCooldown: number; // seconds until valve can be used again

  // Respiratory physiology variables
  lungVolume: number; // 0.20 (exhaled) .. 1.00 (full inhale)
  lungPressure: number; // mmHg relative to ambient (-8 .. +8)
  airflow: number; // positive = inhaling, negative = exhaling
  alveolarO2: number; // mmHg (partial pressure pAO2, nominal ~75-105)
  alveolarCO2: number; // mmHg (partial pressure pACO2, nominal ~32-48)
  spO2: number; // Blood O2 saturation % (40..100, <40 = hypoxia loss)
  co2Toxicity: number; // Blood CO2 buildup % (0..100, >=100 = hypercapnia loss)
  membraneEfficiency: number; // 0.35 .. 1.0 (reduced by trapped CO2 bubbles)
  rhythmStreak: number; // consecutive clean breath cycles
  lastBreathPhase: 'inhale' | 'exhale';
  breathPhasePeak: number;
  breathPhaseTrough: number;
  breathCycles: number;

  // Ascent & stats
  climbRate: number; // meters/sec
  bubblesPopped: number;
  peakSpO2Avg: number;
  spO2SampleSum: number;
  spO2SampleCount: number;
  lossReason: '' | 'hypoxia' | 'hypercapnia';

  // Weather & dynamic events
  weather: WeatherKind;
  weatherLabel: string;
  weatherTimer: number;
  weatherCooldown: number;
  weatherIntensity: number; // 0..1 smooth blend
  pressureDisturbance: number; // mmHg perturbation from wind/blizzard/drop

  // Entities for rendering
  molecules: Molecule[];
  rbcs: RedBloodCell[];
  bubbles: TrappedBubble[];
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    outcome?: 'victory' | 'gameover';
    score: number;
    lives: number;
    altitude: number;
    spO2: number;
    co2Toxicity: number;
    lungVolume: number;
    lungPressure: number;
    capillaryFlow: number;
    weather: WeatherKind;
    bubblesCount: number;
    player: { x: number; y: number; altitude: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

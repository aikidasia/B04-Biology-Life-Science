export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameOutcome = 'none' | 'victory' | 'defeat';

export type GlucoseZone =
  | 'hypo_danger'
  | 'hypo_caution'
  | 'optimal'
  | 'hyper_caution'
  | 'hyper_danger';

export type EventKind =
  | 'baseline'
  | 'meal'
  | 'caffeine'
  | 'adrenaline'
  | 'exercise'
  | 'heat'
  | 'fasting';

export interface DailyEvent {
  id: string;
  name: string;
  shortName: string;
  startHour: number; // 0 to 24 (where 0 = 07:00 AM)
  endHour: number;
  glucoseDeltaPerSec: number; // direct mg/dL per second effect
  muscleDemand: number; // 0..1 intensity of muscle activity
  noiseAmp: number; // erratic stress jitter amplitude
  noiseFreq: number; // Hz
  color: number;
  hexColor: string;
  kind: EventKind;
  bioTip: string;
}

export interface GlucoseSample {
  timeSec: number;
  glucose: number;
  zone: GlucoseZone;
}

export interface SaveRecord {
  bestScore: number;
  bestTimeInRange: number;
  muted: boolean;
}

export interface SimulationSnapshot {
  elapsedSec: number;
  totalDurationSec: number;
  simHourOffset: number; // 0..24
  clockLabel: string;
  glucose: number; // mg/dL (40..220)
  glucoseVelocity: number; // mg/dL per sec
  zone: GlucoseZone;
  insulinLevel: number; // 0..1 active plasma insulin
  glucagonLevel: number; // 0..1 active plasma glucagon
  glycogen: number; // 0..100 reservoir %
  stability: number; // 0..100 patient stability %
  heartBpm: number;
  score: number;
  timeInRangeSec: number;
  timeInRangePct: number;
  insulinValveOpen: boolean;
  glucagonValveOpen: boolean;
  activeEvent: DailyEvent;
  upcomingEvent: DailyEvent | null;
  upcomingInSec: number;
  feedbackBanner: string;
  lowGlycogenWarning: boolean;
  dangerDurationSec: number;
  outcome: GameOutcome;
  paused: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    outcome: GameOutcome;
    score: number;
    lives: number;
    glucose: number;
    glycogen: number;
    stability: number;
    timeInRangePct: number;
    simHourOffset: number;
    paused: boolean;
    player: {
      insulinOpen: boolean;
      glucagonOpen: boolean;
      insulinLevel: number;
      glucagonLevel: number;
    };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setValves(insulin: boolean, glucagon: boolean): void;
  startGame(): void;
  restartGame(): void;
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
        hide?(): void;
      };
    };
  }
}

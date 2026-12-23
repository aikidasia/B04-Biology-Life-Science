export type GameScreen = 'title' | 'playing' | 'shift_summary' | 'gameover';

export type PathogenKind = 'bacteria' | 'virus';

export type PathogenId =
  | 'bacteria_rod'
  | 'bacteria_coccus'
  | 'virus_phage'
  | 'virus_spiked'
  | 'virus_diamond';

export type ViralCycle = 'none' | 'lytic' | 'lysogenic';

export type SpikeType = 'none' | 'alpha' | 'beta';

export type TreatmentType = 'antibiotic' | 'vaccine_a' | 'vaccine_b' | 'antiviral';

export interface PathogenSpec {
  id: PathogenId;
  name: string;
  kind: PathogenKind;
  spriteKey: string;
  cycle: ViralCycle;
  spikeType: SpikeType;
  markerSummary: string;
  accentColor: number;
  accentHex: string;
  minShift: number;
}

export interface PatientRecord {
  id: number;
  name: string;
  symptoms: string[];
  pathogen: PathogenSpec;
  maxPatience: number;
  patience: number;
  wrongAttempts: number;
  inspected: boolean;
}

export interface UpgradeLevels {
  scanner: number; // 0..2
  centrifuge: number; // 0..2
  vip: number; // 0..2
}

export interface UpgradeDef {
  id: keyof UpgradeLevels;
  title: string;
  costs: [number, number];
  descriptions: [string, string, string];
}

export interface ClinicEventFeedback {
  text: string;
  tone: 'good' | 'bad' | 'warn' | 'info';
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  shift: number;
  shiftCured: number;
  shiftTarget: number;
  funds: number;
  reputation: number;
  resistance: number;
  combo: number;
  totalCured: number;
  totalAttempts: number;
  correctAttempts: number;
  auditActive: boolean;
  auditCleanNeeded: number;
  queueCount: number;
  maxQueue: number;
  activePatientId: number | null;
  stocks: {
    antibiotic: number;
    vaccine_a: number;
    vaccine_b: number;
  };
  centrifugeRunning: boolean;
  centrifugeProgress: number;
  upgrades: UpgradeLevels;
  player: {
    activeSlide: PathogenId | null;
    paused: boolean;
  };
  gameOverReason?: string;
  gameOverDetail?: string;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectPatient(id: number): void;
  prescribe(tx: TreatmentType): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set?<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

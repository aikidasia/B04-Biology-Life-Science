export type StrainType = 'alpha' | 'beta' | 'gamma';

export type AntibioticId = 'penicillin' | 'macrolide' | 'fluoroquin' | 'broad';

export type ColonyKind = 'sensitive' | 'mutating' | 'resistant';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface ColonyEntity {
  id: number;
  kind: ColonyKind;
  /** Normalized dish coordinates in [-0.78, 0.78] */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Visual radius scale (0.35 to 1.15) */
  size: number;
  /** Health / vitality (0 to 1); <= 0 triggers dissolve */
  hp: number;
  /** Phase offset for organic pulsing */
  phase: number;
  /** Time remaining in mutating state before turning resistant */
  mutateTimer: number;
  /** Dissolving animation timer (0 = alive, >0 = dissolving) */
  dissolving: number;
  /** Rotation in radians */
  angle: number;
}

export interface ActiveCourse {
  drugId: AntibioticId;
  /** Progress in [0, 1] */
  progress: number;
  /** Total course duration in seconds */
  duration: number;
  /** Whether drug is a narrow-spectrum match for this patient's strain */
  matched: boolean;
}

export interface PatientPlate {
  id: number;
  slotIndex: number;
  label: string;
  strain: StrainType;
  isVip: boolean;
  colonies: ColonyEntity[];
  course: ActiveCourse | null;
  /** Drug resistance memory per antibiotic [0, 1] */
  resistanceByDrug: Record<AntibioticId, number>;
  lastCompletedDrug: AntibioticId | null;
  /** Active mutation surge countdown in seconds */
  mutationSurgeTimer: number;
  /** Competitive release surge countdown in seconds after aborting course */
  releaseSurgeTimer: number;
  /** UV flash visual timer in seconds */
  uvFlashTimer: number;
  /** Cured celebration timer in seconds before replacing plate */
  curedTimer: number;
  /** Time this patient has been in the ward */
  age: number;
  /** Recent status message specific to this plate */
  statusBanner: string;
  statusTone: 'neutral' | 'good' | 'warn' | 'danger';
}

export interface ClinicEventState {
  type: 'none' | 'mutation_surge' | 'supply_shortage' | 'vip_arrival';
  title: string;
  detail: string;
  timer: number;
  affectedDrug: AntibioticId | null;
  affectedSlot: number | null;
}

export interface DiagnosticStats {
  coursesCompleted: number;
  coursesAborted: number;
  broadSpecUses: number;
  rotationsUsed: number;
  uvPurgesUsed: number;
  vipsCured: number;
  mutantsEmerged: number;
}

export interface SaveRecord {
  schemaVersion: number;
  highScore: number;
  bestShift: number;
  totalCured: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  shift: number;
  curedCount: number;
  outbreakMeter: number;
  activeSlot: number;
  uvCooldown: number;
  uvMaxCooldown: number;
  paused: boolean;
  plates: PatientPlate[];
  activeEvent: ClinicEventState;
  stats: DiagnosticStats;
  alertText: string;
  alertTone: 'info' | 'good' | 'warn' | 'danger';
  lockdownReason: string;
  /** Compatibility fields for playtest probes */
  lives: number;
  player: {
    activeSlot: number;
    score: number;
    shift: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  selectPlate(slotIndex: number): void;
  applyAntibiotic(drugId: AntibioticId): void;
  stopAntibiotic(): void;
  triggerUvPurge(): void;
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
          collector: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

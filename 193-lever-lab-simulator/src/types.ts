export type ChallengeId = 'weight' | 'soccer' | 'ladder';
export type ControlMode = 'manual' | 'sequence';
export type ScreenState = 'title' | 'playing' | 'gameover';
export type PairAction = 'off' | 'flex' | 'ext' | 'both';
export type BannerTone = 'info' | 'warning' | 'danger' | 'fatigue' | 'success';

export interface MuscleState {
  name: string;
  role: string;
  activation: number; // 0..1 current contraction
  input: boolean;     // manual hold or sequencer drive
  fatigue: number;    // 0..1 muscle fatigue
  loadPulse: number;  // 0..1 high-load orange pulse intensity
}

export interface JointPairState {
  id: string;
  label: string;
  angle: number;        // radians
  omega: number;        // rad/s
  minAngle: number;     // radians
  maxAngle: number;     // radians
  restAngle: number;    // radians
  flexDir: number;      // +1 or -1 torque direction for flexor
  strength: number;     // base torque multiplier
  flexor: MuscleState;
  extensor: MuscleState;
  stress: number;           // 0..1 joint overload stress
  coContraction: number;    // 0..1 opposing tension magnitude
  coContractTimer: number;  // seconds of sustained co-contraction
  vibrationStrain: number;  // 0..1 shake & red-flash intensity
  floppyTimer: number;      // > 0 means muscle control dropped limply
  snapped: boolean;         // true if joint dislocated/snapped
  snapTimer: number;        // countdown before auto-repair
  dislocationX: number;     // visual offset when snapped
  dislocationY: number;
  prevActivationSum: number;
}

export interface SequenceStep {
  pair0: PairAction;
  pair1: PairAction;
  duration: number; // seconds
}

export interface WeightChallengeState {
  weightKg: 20 | 45 | 80;
  barbellSway: number;      // radians pendulum tilt
  barbellSwayVel: number;
  prevHandX: number;
  prevHandY: number;
  holdProgress: number;     // 0..1 toward completing lift
  repsCompleted: number;
  barbellDropped: boolean;
  droppedY: number;
  droppedVelY: number;
  inTargetZone: boolean;
}

export interface SoccerChallengeState {
  ballX: number;            // world coords relative to stage origin
  ballY: number;
  ballVx: number;
  ballVy: number;
  ballSpin: number;
  ballAngle: number;
  kicked: boolean;
  scored: boolean;
  goalsScored: number;
  netRipple: number;
  shotSpeedMps: number;
  resetTimer: number;
  prevFootX: number;
  prevFootY: number;
}

export interface LadderChallengeState {
  bodyY: number;            // height climbed in px (0 = bottom, up to 340)
  bodyVy: number;
  handLatchedRung: number;  // -1 if unlatched, else 0..5
  footLatchedRung: number;  // -1 if unlatched, else 0..5
  highestRung: number;
  climbsCompleted: number;
  prevHandY: number;
  prevFootY: number;
  lastGrabbedRung: number;
}

export interface AlertBanner {
  text: string;
  tone: BannerTone;
  timer: number;
}

export interface SimEvent {
  type:
    | 'joint_snap'
    | 'floppy_drop'
    | 'vibration_strain'
    | 'fatigue_warn'
    | 'barbell_clank'
    | 'soccer_kick'
    | 'goal_scored'
    | 'rung_grab'
    | 'challenge_complete'
    | 'joint_click';
  x?: number;
  y?: number;
  message?: string;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    challenge: ChallengeId;
    mode: ControlMode;
    completed: Record<ChallengeId, boolean>;
    player: {
      pair0AngleDeg: number;
      pair1AngleDeg: number;
      pair0Snapped: boolean;
      pair1Snapped: boolean;
      pair0Fatigue: number;
      pair1Fatigue: number;
      bodyClimbY: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setChallenge(id: ChallengeId): void;
  setMode(mode: ControlMode): void;
  runOptimalSequence(): void;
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
      };
    };
  }
}

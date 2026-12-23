export type Base = 'A' | 'T' | 'C' | 'G';

export type MutationType = 'silent' | 'missense' | 'nonsense' | 'frameshift';

export type GameMode = 'campaign' | 'timetrial' | 'sandbox';

export type ScreenState = 'title' | 'playing' | 'gameover';

export type ResidueStatus =
  | 'normal'
  | 'silent'
  | 'missense'
  | 'stop'
  | 'truncated'
  | 'frameshift';

export interface CodonInfo {
  dna: string;
  mrna: string;
  aa: string;
  full: string;
  kind: 'start' | 'stop' | 'normal';
  polarity: 'hydrophobic' | 'polar' | 'charged' | 'special';
}

export interface TranslatedCodon {
  index: number;
  dna: string;
  mrna: string;
  aa: string;
  full: string;
  kind: 'start' | 'stop' | 'normal' | 'incomplete';
  status: ResidueStatus;
  translated: boolean;
}

export interface BaseDiffCell {
  index: number;
  base: string;
  kind: 'match' | 'sub' | 'ins' | 'del' | 'shift';
}

export interface DiffAnalysis {
  wildDna: string;
  mutDna: string;
  wildCodons: TranslatedCodon[];
  mutCodons: TranslatedCodon[];
  mutBaseDiffs: BaseDiffCell[];
  impact: MutationType | 'wildtype';
  isExactWildtype: boolean;
  isMultiMutation: boolean;
  mutationCount: number;
  firstMutatedCodon: number;
  firstMutatedBase: number;
  indelKind: 'none' | 'insertion' | 'deletion';
  indelPosition: number;
  fluorescence: number; // 0..100
  summaryTitle: string;
  summaryDetail: string;
}

export interface CaseSample {
  id: string;
  code: string;
  title: string;
  cause: string;
  hint: string;
  wildDna: string;
  mutDna: string;
  indelKind?: 'none' | 'insertion' | 'deletion';
  indelPosition?: number;
  multiNote?: string;
}

export type BadgeId =
  | 'first_scan'
  | 'streak_5'
  | 'frame_hunter'
  | 'multi_master'
  | 'speed_seq'
  | 'chromophore_saver';

export interface BadgeDef {
  id: BadgeId;
  title: string;
  desc: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestTimeTrialScore: number;
  bestStreak: number;
  casesCleared: number;
  badges: BadgeId[];
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: GameMode;
    score: number;
    lives: number;
    streak: number;
    caseIndex: number;
    timeLeft: number;
    currentImpact: MutationType | 'wildtype';
    player: { x: number; y: number; selectedCodon: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMode?(mode: GameMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: <T>(key: string, defaultValue?: T) => Promise<T>;
        set: (key: string, value: unknown) => Promise<void>;
        delete: (key: string) => Promise<void>;
        onAutoSave?: (
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}

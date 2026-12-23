export type PathwayMode = 'aerobic' | 'anaerobic';

export type RaceZoneType = 'cruise' | 'sprint' | 'hill' | 'kick';

export type GameScreen = 'title' | 'playing' | 'upgrade' | 'gameover' | 'victory';

export interface UpgradeLevels {
  mitochondria: number; // Base ATP conversion speed
  vascular: number;     // Wider O2 pipelines & throughput
  enzyme: number;       // Faster recovery reflexes after lactic overload
}

export interface RoundConfig {
  round: number;
  name: string;
  distanceMeters: number;
  parSeconds: number;
  baseDemand: number;
  zones: Array<{
    startPct: number;
    endPct: number;
    type: RaceZoneType;
    label: string;
    demandMult: number;
    o2SupplyMult: number;
  }>;
}

export interface SimulationState {
  screen: GameScreen;
  round: number;
  roundName: string;
  distance: number;
  targetDistance: number;
  raceTime: number;
  parTime: number;
  score: number;
  atpCredits: number;
  totalAtpGenerated: number;

  // Player controls
  pathway: PathwayMode;
  glucoseFlow: number; // 0.1 .. 1.0
  oxygenFlow: number;  // 0.1 .. 1.0

  // Live cellular telemetry (0..100 unless noted)
  oxygenSupply: number;     // Available O2 % (dips during oxygen debt)
  pyruvateBuffer: number;   // Intermediate pyruvate pool
  atpOutputRate: number;    // Current ATP/s generated
  atpDemandRate: number;    // Current ATP/s required by runner
  stamina: number;          // Runner stamina / muscle energy 0..100
  lacticAcid: number;       // 0..100 (100 triggers 3-effect overload)
  runnerSpeed: number;      // Current m/s

  // Active status timers
  stumbleTimer: number;     // >0 means sudden stumble penalty active
  acidBoostTimer: number;   // >0 means high-risk acid-boost speed surge active
  fatigueTimer: number;     // >0 means temporary fatigue slow-down active
  overloadCount: number;
  surgeActive: boolean;
  crowdExcitement: number;  // 0..1 for stadium grandstands & roars

  // Zone info
  currentZone: RaceZoneType;
  currentZoneLabel: string;

  // Upgrades
  upgrades: UpgradeLevels;
  highScore: number;
  best5kTime: number | null;

  // Event banners / feedback
  statusBanner: string;
  statusBannerTimer: number;
  lastResultWon: boolean;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  best5kTime: number | null;
  upgrades: UpgradeLevels;
  atpCredits: number;
  round: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    round: number;
    distance: number;
    targetDistance: number;
    pathway: PathwayMode;
    glucoseFlow: number;
    oxygenFlow: number;
    stamina: number;
    lacticAcid: number;
    atpCredits: number;
    overloadCount: number;
    upgrades: UpgradeLevels;
    player: { x: number; y: number; speed: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setPathway(mode: PathwayMode): void;
  setFlows(glucose: number, oxygen: number): void;
  triggerOverloadForTest?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}

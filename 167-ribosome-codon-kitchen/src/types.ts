export type DnaBase = 'A' | 'T' | 'C' | 'G';
export type RnaBase = 'A' | 'U' | 'C' | 'G';

export interface AminoAcidInfo {
  code: string;     // 3-letter code e.g. 'Met', 'Ala', 'STOP'
  name: string;     // Full name e.g. 'Methionine', 'Alanine', 'Stop Codon'
  color: number;    // Hex color for bead
  isStop?: boolean;
  isStart?: boolean;
}

export interface CodonTicket {
  id: number;
  codon: string;          // 3-letter RNA e.g. 'AUG'
  anticodon: string;      // 3-letter complementary RNA e.g. 'UAC'
  aminoAcid: AminoAcidInfo;
  isMutated: boolean;     // Shift 3+ corrupted codon requiring repair/recycle
  originalCodon?: string; // Clean codon after mutation fix
  translated: boolean;
}

export interface ProteinRecipe {
  id: string;
  name: string;
  subtitle: string;
  dnaCodons: string[];    // Array of 3-letter DNA template triplets (3'->5'), starts with TAC (AUG), ends with ATT/ATC/ACT (STOP)
  rewardAtp: number;
  rewardScore: number;
  timeLimit: number;      // Seconds for order patience
  isVip?: boolean;
  isCollagen?: boolean;
  mutantIndex?: number;   // Optional codon index (1..n-2) that spawns mutated
}

export interface UpgradeState {
  turboSpinner: number;     // 0..3: faster tRNA + highlights target 1st ring
  autoProofreader: number;  // 0..3: absorbs N mistakes per order
  wideConveyor: number;     // 0..3: extra patience time & slower thermal rise
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestShift: number;
  totalProteins: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'shop' | 'gameover';
  score: number;
  lives: number;
  atp: number;
  shift: number;
  ordersCompleted: number;
  ordersTarget: number;
  activeOrderName: string;
  activeCodon: string;
  transcribeProgress: number;
  transcribeTotal: number;
  chainLength: number;
  temperature: number;
  isJammed: boolean;
  recycleReady: boolean;
  upgrades: UpgradeState;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
        hide?(): void;
      };
    };
  }
}

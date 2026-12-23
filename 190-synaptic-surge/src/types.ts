export type ScreenState = 'title' | 'playing' | 'stageclear' | 'gameover' | 'victory';

export type EntityKind =
  | 'myelin'
  | 'synapse_gold'
  | 'synapse_inhibitory'
  | 'ion_blockade'
  | 'tempest'
  | 'neurotoxin'
  | 'powerup_atp'
  | 'powerup_shield'
  | 'powerup_adrenaline';

export interface LevelEntitySpec {
  id: number;
  kind: EntityKind;
  x: number;
  lane: 0 | 1 | 2;
  /** Optional cleft group id to tie excitatory/inhibitory gates at a synaptic junction */
  cleftId?: number;
  /** Optional oscillation for tempest spikes in later stages */
  oscillate?: boolean;
}

export interface StageConfig {
  index: number;
  code: string;
  name: string;
  subtitle: string;
  bioTip: string;
  length: number;
  baseSpeed: number;
  maxSpeed: number;
  burnRatePerSec: number;
  energyDrainPerSec: number;
  entities: LevelEntitySpec[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  stage: number;
  stageName: string;
  burnDamage: number;
  reactionMs: number;
  energy: number;
  speed: number;
  chain: number;
  blocked: boolean;
  shielded: boolean;
  adrenalineTime: number;
  player: {
    x: number;
    y: number;
    lane: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStage?(stageIndex: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

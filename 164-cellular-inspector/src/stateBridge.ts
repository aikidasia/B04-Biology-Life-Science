import { GameStateSnapshot } from './types';
import { getCachedRecord } from './storage';
import { labAudio } from './audio';

export const sharedState: GameStateSnapshot = {
  screen: 'title',
  score: 0,
  highScore: 0,
  lives: 100,
  woundHealing: 0,
  tumorRisk: 0,
  energy: 30,
  multiplier: 1,
  wave: 1,
  phase: 'interphase',
  cellDamaged: false,
  alignedCount: 0,
  attachedCount: 0,
  totalChromatids: 2,
  muted: false,
  player: { x: 0, y: 0 },
};

export function updateGlobalScreen(screen: 'title' | 'playing' | 'gameover'): void {
  sharedState.screen = screen;
  sharedState.highScore = Math.max(sharedState.highScore, getCachedRecord().highScore);
  sharedState.muted = labAudio.isMuted();
}

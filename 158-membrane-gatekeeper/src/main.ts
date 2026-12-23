import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { MembraneScene } from './scenes/MembraneScene';
import { OsmosisSimulation } from './simulation';
import { SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestWave: 1,
  cellsSaved: 0,
};

async function bootstrap(): Promise<void> {
  // Wait for offline @font-face fonts so canvas text renders cleanly on first frame
  try {
    await document.fonts.ready;
  } catch {
    // Fallback if fonts API unavailable
  }

  const saveData: SaveData = { ...DEFAULT_SAVE };
  const sim = new OsmosisSimulation();
  const audio = new GameAudio();

  // Hydrate persistent save asynchronously without blocking initial scene boot
  void loadState<Partial<SaveData>>('membrane_gatekeeper_save', DEFAULT_SAVE).then((rawSave) => {
    saveData.highScore = Number.isFinite(rawSave?.highScore) ? Number(rawSave.highScore) : 0;
    saveData.bestWave = Number.isFinite(rawSave?.bestWave) ? Math.max(1, Number(rawSave.bestWave)) : 1;
    saveData.cellsSaved = Number.isFinite(rawSave?.cellsSaved) ? Number(rawSave.cellsSaved) : 0;
    sim.highScore = Math.max(sim.highScore, saveData.highScore);
  });

  const persistProgress = (score: number, wave: number) => {
    saveData.highScore = Math.max(saveData.highScore, Math.floor(score));
    saveData.bestWave = Math.max(saveData.bestWave, wave);
    sim.highScore = saveData.highScore;
    void saveState('membrane_gatekeeper_save', saveData);
  };

  registerAutoSave(
    () => {
      saveData.highScore = Math.max(saveData.highScore, Math.floor(sim.score));
      saveData.bestWave = Math.max(saveData.bestWave, sim.waveNumber);
      return { membrane_gatekeeper_save: saveData };
    },
    { intervalMs: 12000 }
  );

  const membraneScene = new MembraneScene(sim, audio, persistProgress);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#04101a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [membraneScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return membraneScene.getDebugState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        membraneScene.stepSimulation(dt);
      }
    },
    pause() {
      if (sim.screen === 'playing' && membraneScene.getDebugState().screen === 'playing') {
        membraneScene.togglePause();
      }
    },
    resume() {
      if (membraneScene.getDebugState().screen === 'paused') {
        membraneScene.togglePause();
      }
    },
    startGame() {
      membraneScene.startFromTitle();
    },
    toggleGate(index: number) {
      sim.toggleGate(index);
    },
    triggerBuffer() {
      sim.triggerBuffer();
    },
    triggerVacuole() {
      sim.triggerVacuole();
    },
    patchNearestTear() {
      return sim.patchNearestTear();
    },
  };
}

void bootstrap();

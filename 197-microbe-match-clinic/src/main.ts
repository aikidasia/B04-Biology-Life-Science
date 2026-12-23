import Phaser from 'phaser';
import { ClinicAudio } from './audio';
import { ClinicEngine } from './ClinicEngine';
import { MicroscopeScene } from './MicroscopeScene';
import { TreatmentType } from './types';
import { UIManager } from './UIManager';

async function bootstrap(): Promise<void> {
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Proceed with fallback fonts
  }

  const audio = new ClinicAudio();
  const engine = new ClinicEngine(audio);
  const microscopeScene = new MicroscopeScene();
  microscopeScene.bindEngine(engine);

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#07131a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [microscopeScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  new UIManager(engine, audio, microscopeScene);

  // Unlock audio on first pointer or key gesture
  const unlockOnce = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Register deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      return engine.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 30));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        engine.step(dt);
      }
    },
    pause() {
      engine.paused = true;
      engine.emitState();
    },
    resume() {
      engine.paused = false;
      engine.emitState();
    },
    startGame() {
      engine.startNewGame();
    },
    selectPatient(id: number) {
      engine.selectPatient(id);
    },
    prescribe(tx: TreatmentType) {
      engine.prescribe(tx);
    },
  };
}

void bootstrap();

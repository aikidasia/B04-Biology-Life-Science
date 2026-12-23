import Phaser from 'phaser';
import { OperonScene } from './scenes/OperonScene';
import { GameHandle, OperonMode } from './types';

function boot(): void {
  const container = document.getElementById('game-container');
  const width = window.innerWidth || 1280;
  const height = window.innerHeight || 720;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container ?? 'game-container',
    width,
    height,
    backgroundColor: '#07101a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [OperonScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  const getScene = (): OperonScene | null => {
    const s = game.scene.getScene('OperonScene') as unknown as OperonScene | null;
    return s && s.sim ? s : null;
  };

  const handle: GameHandle = {
    get state() {
      const s = getScene();
      if (!s) {
        return {
          screen: 'title' as const,
          score: 0,
          bestScore: 0,
          lives: 1,
          wave: 1,
          totalWaves: 6,
          waveName: 'GLUCOSE BASELINE',
          endless: false,
          atp: 78,
          rawMaterials: 100,
          lactasePool: 18,
          glucose: 80,
          lactose: 0,
          operonOpen: false,
          mode: 'standard' as const,
          capBound: false,
          lactoseBound: false,
          osmoticShock: false,
          efficiency: 100,
          statusKind: 'optimal' as const,
          statusMessage: 'Booting...',
          player: { operonOpen: false, mode: 'standard' as const, atp: 78 },
        };
      }
      return s.sim.getSnapshot();
    },
    sim(seconds: number) {
      const s = getScene();
      if (!s) return;
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        s.sim.step(dt);
      }
    },
    pause() {
      const s = getScene();
      if (s && s.sim.screen === 'playing') s.sim.togglePause();
    },
    resume() {
      const s = getScene();
      if (s && s.sim.screen === 'paused') s.sim.togglePause();
    },
    start() {
      const s = getScene();
      if (s) s.sim.startNewShift(false);
    },
    toggleOperon() {
      const s = getScene();
      if (s) s.sim.toggleOperon();
    },
    setMode(mode: OperonMode) {
      const s = getScene();
      if (s) s.sim.setMode(mode);
    },
  };

  window.game = handle;
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(boot).catch(boot);
} else {
  boot();
}

import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { GameOverScene } from './scenes/GameOverScene';
import type { GameHandle } from './types';

const container = document.getElementById('game-container') ?? document.body;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: container,
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#1b2a3b',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scene: [BootScene, TitleScene, GameScene, GameOverScene],
};

const phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.events.once('ready', () => {
  const canvas = phaserGame.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

const gameHandle: GameHandle = {
  state: {
    screen: 'title',
    score: 0,
    lives: 3,
    combo: 0,
    wave: 1,
    timeRemaining: 120,
    activeEvent: 'none',
    activeOrderCount: 0,
    matMonomerCount: 0,
    matBonded: false,
    player: { x: 0, y: 0 },
  },
  sim(seconds: number): void {
    const gs = phaserGame.scene.getScene('GameScene') as GameScene | null;
    if (gs && phaserGame.scene.isActive('GameScene')) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gs.stepSimulation(dt);
      }
    }
  },
  pause(): void {
    phaserGame.scene.scenes.forEach((s) => {
      if (phaserGame.scene.isActive(s.scene.key)) {
        phaserGame.scene.pause(s.scene.key);
      }
    });
  },
  resume(): void {
    phaserGame.scene.scenes.forEach((s) => {
      if (phaserGame.scene.isPaused(s.scene.key)) {
        phaserGame.scene.resume(s.scene.key);
      }
    });
  },
};

window.game = gameHandle;

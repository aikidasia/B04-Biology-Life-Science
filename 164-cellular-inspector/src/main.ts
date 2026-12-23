import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { ResultScene } from './scenes/ResultScene';
import { sharedState } from './stateBridge';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#050a14',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    pixelArt: false,
  },
  scene: [BootScene, TitleScene, GameScene, ResultScene],
};

const game = new Phaser.Game(config);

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
  state: sharedState,
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dtMs = (seconds * 1000) / steps;
    let now = performance.now();
    for (let i = 0; i < steps; i++) {
      now += dtMs;
      game.step(now, dtMs);
    }
  },
  pause(): void {
    game.loop.sleep();
  },
  resume(): void {
    game.loop.wake();
  },
};

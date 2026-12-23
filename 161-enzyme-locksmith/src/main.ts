import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';

async function boot(): Promise<void> {
  // Explicitly load offline @font-face fonts so Phaser Canvas text uses them on frame 1
  if (document.fonts && document.fonts.load) {
    await Promise.race([
      Promise.all([
        document.fonts.load('24px LilitaOne'),
        document.fonts.load('16px VarelaRound'),
        document.fonts.load('bold 16px SpaceMono'),
      ]).then(() => document.fonts.ready),
      new Promise<void>((resolve) => setTimeout(resolve, 900)),
    ]);
  }

  const parent = document.getElementById('game-container') ?? undefined;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#062834',
    antialias: true,
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [GameScene],
  });

  // Graceful WebGL context loss handler
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
}

void boot();

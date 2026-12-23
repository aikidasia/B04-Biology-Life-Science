import Phaser from 'phaser';
import { LabScene } from './scenes/LabScene';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Proceed with fallback font if needed
    }
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#e9f5f3',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [LabScene],
  };

  const game = new Phaser.Game(config);

  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  }
}

void boot();

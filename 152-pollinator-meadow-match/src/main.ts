import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MeadowScene } from './scenes/MeadowScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#1f3322',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, MeadowScene],
};

const game = new Phaser.Game(config);

game.events.once(Phaser.Core.Events.READY, () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

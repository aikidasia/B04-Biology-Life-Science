import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { KitchenScene } from './scenes/KitchenScene';
import { TitleScene } from './scenes/TitleScene';
import { GameHandle } from './types';

const initialHandle: GameHandle = {
  state: {
    screen: 'title',
    score: 0,
    lives: 3,
    atp: 0,
    shift: 1,
    ordersCompleted: 0,
    ordersTarget: 3,
    activeOrderName: '',
    activeCodon: '',
    transcribeProgress: 0,
    transcribeTotal: 0,
    chainLength: 0,
    temperature: 37,
    isJammed: false,
    recycleReady: true,
    upgrades: { turboSpinner: 0, autoProofreader: 0, wideConveyor: 0 },
    player: { x: 0, y: 0 },
  },
  sim(seconds: number) {
    const kitchen = game.scene.getScene('KitchenScene') as KitchenScene | undefined;
    if (kitchen && game.scene.isActive('KitchenScene')) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        kitchen.stepSimulation(dt);
      }
    }
  },
  pause() {
    game.loop.sleep();
  },
  resume() {
    game.loop.wake();
  },
};

window.game = initialHandle;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#07222b',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  audio: {
    disableWebAudio: false,
  },
  scene: [BootScene, TitleScene, KitchenScene],
};

const game = new Phaser.Game(config);

// WebGL context-loss resilience
game.events.once(Phaser.Core.Events.READY, () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      if (game.isBooted) {
        game.scale.refresh();
      }
    });
  }
});

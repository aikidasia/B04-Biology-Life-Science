import Phaser from 'phaser';
import { DashboardScene } from './scenes/DashboardScene';

function createGame(): void {
  const container = document.getElementById('game-container');
  const width = container ? container.clientWidth : window.innerWidth;
  const height = container ? container.clientHeight : window.innerHeight;

  const dashboardScene = new DashboardScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: Math.max(320, width),
    height: Math.max(240, height),
    backgroundColor: '#060d18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [dashboardScene],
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
      const snap = dashboardScene.sim?.getSnapshot();
      return {
        screen: dashboardScene.screen,
        outcome: snap?.outcome ?? 'none',
        score: snap?.score ?? 0,
        lives: snap ? Math.ceil(snap.stability / 25) : 4,
        glucose: snap ? Math.round(snap.glucose * 10) / 10 : 102,
        glycogen: snap ? Math.round(snap.glycogen * 10) / 10 : 52,
        stability: snap ? Math.round(snap.stability * 10) / 10 : 100,
        timeInRangePct: snap?.timeInRangePct ?? 100,
        simHourOffset: snap ? Math.round(snap.simHourOffset * 100) / 100 : 0,
        paused: snap?.paused ?? false,
        player: {
          insulinOpen: snap?.insulinValveOpen ?? false,
          glucagonOpen: snap?.glucagonValveOpen ?? false,
          insulinLevel: snap ? Math.round(snap.insulinLevel * 100) / 100 : 0,
          glucagonLevel: snap ? Math.round(snap.glucagonLevel * 100) / 100 : 0,
        },
      };
    },
    sim(seconds: number) {
      dashboardScene.stepDeterministic(seconds);
    },
    pause() {
      dashboardScene.togglePause(true);
    },
    resume() {
      dashboardScene.togglePause(false);
    },
    setValves(insulin: boolean, glucagon: boolean) {
      dashboardScene.setValveOverride(insulin, glucagon);
    },
    startGame() {
      dashboardScene.startShift();
    },
    restartGame() {
      dashboardScene.startShift();
    },
  };
}

// Await offline @font-face fonts so Phaser text renders with Chakra Petch & Space Mono immediately
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(createGame, createGame);
} else {
  createGame();
}

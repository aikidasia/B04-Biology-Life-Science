import Phaser from 'phaser';
import { ExpeditionScene } from './scene';

function bootGame(): void {
  const container = document.getElementById('game-container') ?? document.body;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#060f1d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [ExpeditionScene],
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

  const getScene = (): ExpeditionScene | null => {
    const sc = game.scene.getScene('ExpeditionScene');
    return sc instanceof ExpeditionScene ? sc : null;
  };

  // Expose deterministic debug/playtest handle on window.game
  window.game = {
    get state() {
      const sc = getScene();
      const s = sc?.sim?.state;
      if (!s) {
        return {
          screen: 'title' as const,
          score: 0,
          lives: 1,
          altitude: 5364,
          spO2: 95,
          co2Toxicity: 14,
          lungVolume: 0.5,
          lungPressure: 0,
          capillaryFlow: 0.85,
          weather: 'clear' as const,
          bubblesCount: 0,
          player: { x: 0, y: 0, altitude: 5364 },
        };
      }
      const mappedScreen: 'title' | 'playing' | 'gameover' =
        s.screen === 'victory' ? 'gameover' : s.screen;
      const outcome: 'victory' | 'gameover' | undefined =
        s.screen === 'victory' ? 'victory' : s.screen === 'gameover' ? 'gameover' : undefined;
      return {
        screen: mappedScreen,
        outcome,
        score: Math.round(s.score),
        lives: s.screen === 'gameover' ? 0 : 1,
        altitude: Math.round(s.altitude),
        spO2: Math.round(s.spO2),
        co2Toxicity: Math.round(s.co2Toxicity),
        lungVolume: Number(s.lungVolume.toFixed(2)),
        lungPressure: Number(s.lungPressure.toFixed(2)),
        capillaryFlow: Number(s.capillaryFlow.toFixed(2)),
        weather: s.weather,
        bubblesCount: s.bubbles.filter((b) => !b.popped).length,
        player: { x: Math.round(s.altitude), y: Math.round(s.spO2), altitude: Math.round(s.altitude) },
      };
    },
    sim(seconds: number) {
      const sc = getScene();
      if (!sc || !sc.sim) return;
      const step = 1 / 60;
      let rem = Math.max(0, seconds);
      while (rem > 0) {
        const dt = Math.min(step, rem);
        sc.stepSimulation(dt);
        rem -= dt;
      }
    },
    pause() {
      getScene()?.setPaused(true);
    },
    resume() {
      getScene()?.setPaused(false);
    },
    startGame() {
      getScene()?.startExpedition();
    },
    restart() {
      getScene()?.restartExpedition();
    },
  };
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(bootGame).catch(bootGame);
} else {
  bootGame();
}

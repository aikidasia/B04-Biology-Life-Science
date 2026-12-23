import Phaser from 'phaser';
import { SoundController } from './audio';
import { ValleyScene } from './scenes/ValleyScene';
import { EvolutionSim } from './sim/EvolutionSim';
import { WorldGrid } from './sim/WorldGrid';
import { HudController } from './ui/HudController';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

function bootstrap(): void {
  const grid = new WorldGrid();
  const sim = new EvolutionSim(grid);
  const sound = new SoundController();
  const valleyScene = new ValleyScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2c342a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [],
  };

  const game = new Phaser.Game(config);
  game.scene.add('ValleyScene', valleyScene, true, { sim, grid, audioCtrl: sound });

  let hud: HudController | null = null;
  let screenState: 'title' | 'playing' | 'gameover' = 'title';

  const syncWindowGameState = () => {
    if (!window.game) return;
    window.game.state.screen = screenState;
    window.game.state.score = sim.metrics.combined;
    window.game.state.millennia = Number(sim.millennia.toFixed(1));
    window.game.state.population = sim.creatures.length;
    window.game.state.geneFlow = sim.metrics.geneFlow;
    window.game.state.isolation = sim.metrics.combined;
    window.game.state.speciationAchieved = sim.metrics.speciationAchieved;
    window.game.state.speciesCount = sim.metrics.speciesCount;
    window.game.state.activeTool = valleyScene.activeTool;
  };

  hud = new HudController(sim, valleyScene, sound, () => {
    screenState = 'playing';
    syncWindowGameState();
  });

  // Periodic HUD refresh (6 Hz)
  window.setInterval(() => {
    if (hud) {
      hud.updateFromSnapshot(sim.getSnapshot());
    }
    syncWindowGameState();
  }, 160);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game debug & playtest handle
  window.game = {
    state: {
      screen: 'title',
      score: 0,
      millennia: 0,
      population: sim.creatures.length,
      geneFlow: 100,
      isolation: 0,
      speciationAchieved: false,
      speciesCount: 1,
      activeTool: 'canyon',
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      sim.recomputeMetrics();
      if (hud) hud.updateFromSnapshot(sim.getSnapshot());
      syncWindowGameState();
    },
    pause(): void {
      sim.speed = 0;
      if (hud) hud.setSpeed(0);
    },
    resume(): void {
      if (sim.speed === 0) sim.speed = 1;
      if (hud) hud.setSpeed(sim.speed);
    },
    startGame(): void {
      if (hud) hud.startGameplay();
    },
    quickSplit(): void {
      grid.applyQuickSplit();
      sim.recomputeMetrics();
      if (hud) hud.updateFromSnapshot(sim.getSnapshot());
      syncWindowGameState();
    },
    lowerBarrierTest(): void {
      if (hud) hud.lowerBarrierAndTest();
      sim.recomputeMetrics();
      syncWindowGameState();
    },
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

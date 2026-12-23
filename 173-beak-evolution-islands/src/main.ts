import Phaser from 'phaser';
import { IslandSimulation } from './simulation';
import { IslandAudio } from './audio';
import { FieldJournalUI } from './ui';
import { IslandScene } from './scenes/IslandScene';
import { MAX_SEASONS } from './seasons';
import './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => unknown } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: { source?: { glTexture?: { wrapS: number; wrapT: number } }; u0: number; v0: number; u1: number; v1: number };
        uvMatrix?: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: typeof texturer, ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const sim = new IslandSimulation();
  const audio = new IslandAudio();
  audio.init().catch(() => {});
  const ui = new FieldJournalUI(sim, audio);

  const islandScene = new IslandScene();
  islandScene.setDependencies(sim, audio, ui);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#25424d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR'
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat
    },
    scene: [islandScene]
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game debug/playtest handle
  window.game = {
    get state() {
      const pop = sim.getAliveFinches().length;
      const meanBeak = sim.getMeanBeakDepth();
      return {
        screen: sim.screen,
        score: sim.season * 100 + pop,
        lives: pop,
        season: sim.season,
        maxSeasons: MAX_SEASONS,
        population: pop,
        meanBeakDepth: meanBeak,
        leftMeanBeak: sim.getZoneMeanBeak('left'),
        rightMeanBeak: sim.getZoneMeanBeak('right'),
        weather: sim.getCurrentSeasonConfig().weather,
        barrierActive: sim.barrierActive,
        mutationRate: sim.mutationRate,
        warmingTrend: sim.warmingTrend,
        paused: sim.paused,
        speed: sim.speed,
        player: { x: 800, y: 360 }
      };
    },
    sim(seconds: number) {
      const stepSize = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / stepSize));
      for (let i = 0; i < steps; i++) {
        sim.step(stepSize);
      }
      ui.sync();
    },
    pause() {
      sim.paused = true;
      ui.sync();
    },
    resume() {
      sim.paused = false;
      ui.sync();
    },
    startExpedition() {
      sim.startExpedition();
      ui.sync();
    },
    nextSeason() {
      sim.advanceSeason();
      ui.sync();
    },
    toggleBarrier() {
      sim.toggleBarrier();
      ui.sync();
    },
    reset() {
      sim.resetExpedition(true);
      ui.sync();
    }
  };
}

boot();

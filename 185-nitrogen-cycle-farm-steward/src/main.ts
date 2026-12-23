import Phaser from 'phaser';
import { GameAudio } from './audio';
import { FarmScene } from './scenes/FarmScene';
import { FarmSimulation } from './simulation';
import { GameUI } from './ui';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | { _hwRepeatPatched?: boolean; run: (...args: unknown[]) => void; frame?: any; uvMatrix?: any }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: unknown, go: any, el: unknown) {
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

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const sim = new FarmSimulation();
  const audio = new GameAudio();
  void audio.init();

  const ui = new GameUI(sim, audio);
  const farmScene = new FarmScene();
  farmScene.attachSimulation(sim, () => ui.syncHud());

  const container = document.getElementById('game-container')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#d9c28c',
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        const canvas = g.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
          });
        }
      },
    },
    scene: [farmScene],
  });

  // Expose deterministic debug/playtest handle on window.game
  window.game = {
    get state() {
      return {
        screen: sim.screen,
        score: sim.score,
        lives: sim.pond.fishAlive,
        coins: sim.coins,
        season: sim.getCurrentSeason().seasonNumber,
        pondDO: Math.round(sim.pond.dissolvedOxygen),
        algaeBloom: Math.round(sim.pond.algaeBloom),
        selectedTool: sim.selectedTool,
        player: { x: 0, y: 0 },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      ui.syncAll();
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startGame() {
      audio.unlockAndStartBgm();
      sim.startNewGame();
    },
    nextSeason() {
      sim.nextSeason();
    },
    selectTool(tool) {
      sim.selectTool(tool);
    },
    interactPlot(plotId) {
      return sim.interactPlot(plotId);
    },
    buyUpgrade(key) {
      return sim.buyUpgrade(key);
    },
  };

  // Prevent unused var lint warning
  void game;
}

void boot();

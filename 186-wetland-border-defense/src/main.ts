import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { WetlandScene } from './scenes/WetlandScene';
import { WetlandUI } from './ui';
import { wetlandAudio } from './audio';
import type { SavedRecords, ToolType, UpgradeLevels } from './types';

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

const DEFAULT_RECORDS: SavedRecords = {
  bestScore: 0,
  highestShift: 1,
};

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before rendering Canvas/WebGL text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Kick off audio asset preloading in background
  void wetlandAudio.preload();

  // Initialize records synchronously and hydrate from platform storage in background
  const records: SavedRecords = { ...DEFAULT_RECORDS };

  const scene = new WetlandScene();

  const ui = new WetlandUI({
    onStartGame: () => scene.startNewGame(),
    onSelectTool: (tool: ToolType) => scene.selectTool(tool),
    onBuyUpgrade: (key: keyof UpgradeLevels) => scene.buyUpgrade(key),
    onNextShift: () => scene.startNextShift(),
    onRestart: () => scene.startNewGame(),
  });
  ui.setSavedRecords(records);

  void loadState<SavedRecords>('wetland_records_v1', DEFAULT_RECORDS).then((rawRecords) => {
    if (Number.isFinite(rawRecords?.bestScore)) {
      records.bestScore = Math.max(records.bestScore, rawRecords.bestScore);
    }
    if (Number.isFinite(rawRecords?.highestShift)) {
      records.highestShift = Math.max(records.highestShift, rawRecords.highestShift);
    }
    ui.setSavedRecords(records);
  });

  scene.setHooks({
    ui,
    getBestScore: () => records.bestScore,
    onRecordUpdate: (score: number, shift: number) => {
      const nextBest = Math.max(records.bestScore, Math.floor(score));
      const nextShift = Math.max(records.highestShift, shift);
      if (nextBest > records.bestScore || nextShift > records.highestShift) {
        records.bestScore = nextBest;
        records.highestShift = nextShift;
        ui.setSavedRecords(records);
        void saveState('wetland_records_v1', records);
      }
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0e2c30',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        g.canvas?.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      },
    },
    scene: [scene],
  });

  // Expose deterministic handle on window.game
  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame() {
      scene.startNewGame();
    },
    selectTool(tool: ToolType) {
      scene.selectTool(tool);
    },
  };

  // Prevent unused lint warning
  void game;
}

void boot();

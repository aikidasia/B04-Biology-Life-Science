import Phaser from 'phaser';
import { GameAudio } from './audio';
import { GameUI } from './ui';
import { ReefScene } from './scenes/ReefScene';
import type { ToolId } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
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

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const audio = new GameAudio();
  void audio.preload();

  const reefScene = new ReefScene();

  const ui = new GameUI({
    onStart: () => reefScene.startNewGame(),
    onSelectTool: (tool: ToolId, deployIfTouch?: boolean) =>
      reefScene.selectTool(tool, Boolean(deployIfTouch)),
    onToggleMute: () => audio.toggleMute(),
    onTogglePause: () => reefScene.togglePause(),
    onAdvanceYear: (upgradeId?: string) => reefScene.advanceFromSummary(upgradeId),
    onPlayAgain: () => reefScene.startNewGame(),
  });

  ui.setStartReady(false);
  ui.setMuteLabel(audio.isMuted());

  reefScene.bindExternal(audio, ui, () => {
    ui.setStartReady(true);
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#062124',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      preserveDrawingBuffer: true, // Enables underwater snapshot capture
    },
    callbacks: {
      postBoot: (game: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
    scene: [reefScene],
  };

  new Phaser.Game(config);

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return reefScene.getPublicState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        reefScene.stepSimulation(dt);
      }
    },
    pause() {
      reefScene.setPaused(true);
      ui.setPauseLabel(true);
    },
    resume() {
      reefScene.setPaused(false);
      ui.setPauseLabel(false);
    },
    selectTool(tool: ToolId) {
      reefScene.selectTool(tool, false);
    },
    deployActiveTool() {
      return reefScene.deployActiveTool();
    },
    startGame() {
      reefScene.startNewGame();
    },
    advanceFromSummary(upgradeId?: string) {
      reefScene.advanceFromSummary(upgradeId);
    },
  };
}

void boot();

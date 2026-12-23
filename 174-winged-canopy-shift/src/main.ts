import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadSaveData, registerAutoSave, saveProgress } from './platform';
import { CanopyScene } from './sim/CanopyScene';
import { HudController } from './ui/HudController';
import type { MorphType, SaveData } from './types';

/**
 * Phaser 4 safeguard: hardware-repeat UVs on full-frame TileSprites
 * so trilinear mipmapping renders without 1px tile-border seams.
 */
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
  // Wait briefly for offline OFL fonts so Canvas/HUD typography is crisp
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const audio = new AudioManager(false);
  const canopyScene = new CanopyScene();
  canopyScene.attachAudio(audio);

  const hud = new HudController(canopyScene, audio);

  let lifetimeSave: SaveData = {
    schemaVersion: 1,
    bestScore: 0,
    completedCenturies: 0,
    unlockedMilestones: [],
    muted: false,
  };

  void loadSaveData().then((loaded) => {
    lifetimeSave = loaded;
    if (loaded.muted) {
      audio.setMuted(true);
      const muteBtn = document.getElementById('btn-mute');
      if (muteBtn) {
        muteBtn.textContent = 'Muted';
        muteBtn.classList.add('is-muted');
      }
    }
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1b1915',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [canopyScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Register deterministic window.game handle
  const syncWindowState = () => {
    const snap = canopyScene.getSnapshot();
    if (window.game) {
      window.game.state = {
        screen: snap.screen,
        score: snap.score,
        lives: snap.lives,
        year: snap.year,
        sootLevel: snap.sootLevel,
        totalMoths: snap.totalMoths,
        speed: snap.speed,
        alleleLightPct: snap.alleleLightPct,
        alleleDarkPct: snap.alleleDarkPct,
        alleleMutantPct: snap.alleleMutantPct,
        player: {
          rescues: snap.rescues,
          researchPoints: snap.researchPoints,
          crosses: snap.crosses,
        },
      };
    }
    if (snap.score > lifetimeSave.bestScore) {
      lifetimeSave.bestScore = snap.score;
    }
  };

  canopyScene.bus.on('snapshot', syncWindowState);
  canopyScene.bus.on('milestone', (id) => {
    if (!lifetimeSave.unlockedMilestones.includes(id)) {
      lifetimeSave.unlockedMilestones.push(id);
    }
    lifetimeSave.muted = audio.isMuted();
    saveProgress(lifetimeSave);
  });

  registerAutoSave(() => {
    lifetimeSave.muted = audio.isMuted();
    return lifetimeSave;
  });

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 22,
      year: 1850,
      sootLevel: 6,
      totalMoths: 22,
      speed: 1,
      alleleLightPct: 86,
      alleleDarkPct: 14,
      alleleMutantPct: 0,
      player: { rescues: 0, researchPoints: 25, crosses: 0 },
    },
    sim(seconds: number) {
      canopyScene.stepSimulation(seconds);
      syncWindowState();
    },
    pause() {
      canopyScene.setSpeed(0);
    },
    resume() {
      canopyScene.setSpeed(1);
    },
    setSpeed(speed: number) {
      canopyScene.setSpeed(speed);
    },
    startGame() {
      canopyScene.startGame();
    },
    restartGame() {
      hud.setTab('none');
      canopyScene.resetSimulation('playing');
    },
    crossMoths(a: MorphType, b: MorphType) {
      return canopyScene.crossMoths(a, b);
    },
    unlockMutant(m: MorphType) {
      return canopyScene.unlockMutant(m);
    },
    spliceMutant(m: MorphType) {
      return canopyScene.spliceMutant(m);
    },
  };
}

void boot();

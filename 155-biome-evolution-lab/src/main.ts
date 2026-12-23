import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager } from './audio';
import { loadSave, persistSave, registerAutoSave } from './platform';
import { GameScene } from './scenes/GameScene';
import { UIController } from './ui';
import type { BiomeId, TraitId } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as {
    renderNodes?: { getNode?: (name: string) => Record<string, unknown> | undefined };
  })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions: { wrapFrame: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          source?: { glTexture?: { wrapS: number; wrapT: number } };
          u0: number;
          v0: number;
          u1: number;
          v1: number;
        };
        uvMatrix: { quad: number[] };
      }
    | undefined;

  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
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
  // Wait briefly for offline @font-face fonts so Phaser canvas text renders crisp
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // ignore
  }

  const bus = new EventEmitter();
  const audio = new AudioManager(false);
  const scene = new GameScene(bus, audio);

  const uiRoot = document.getElementById('ui-root');
  if (uiRoot) {
    new UIController(
      uiRoot,
      bus,
      {
        onStartLab: () => scene.startLab(),
        onSelectBiome: (id: BiomeId) => scene.selectBiome(id),
        onToggleTrait: (id: TraitId) => {
          scene.toggleTrait(id);
        },
        onLaunchExpedition: () => scene.launchExpedition(),
        onShedTrait: (id: TraitId) => {
          scene.shedTrait(id);
        },
        onAdvanceBiome: () => scene.advanceNextBiome(),
        onRetryBiome: () => scene.startLab(),
        onToggleMute: () => {
          const muted = audio.toggleMute();
          saveNow();
          return muted;
        },
      },
      audio
    );
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#102a33',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (game: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(game);
        game.canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      },
    },
    scene: [scene],
  };

  new Phaser.Game(config);

  const saveNow = () => {
    const snap = scene.getSnapshot();
    persistSave({
      schemaVersion: 1,
      highScore: Math.max(snap.highScore, snap.score),
      biomesCleared: snap.biomesCleared,
      muted: audio.isMuted(),
    });
  };

  bus.on('save:needed', saveNow);

  registerAutoSave(() => {
    const snap = scene.getSnapshot();
    return {
      schemaVersion: 1,
      highScore: Math.max(snap.highScore, snap.score),
      biomesCleared: snap.biomesCleared,
      muted: audio.isMuted(),
    };
  });

  // Hydrate persistent save asynchronously without blocking boot
  loadSave()
    .then((saved) => {
      audio.setMuted(saved.muted);
      scene.setPersistedState(saved.highScore, saved.biomesCleared);
    })
    .catch(() => {});

  // Expose deterministic window.game handle for testing & inspection
  window.game = {
    get state() {
      return scene.getSnapshot();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.pause();
    },
    resume() {
      scene.resume();
    },
    startLab() {
      scene.startLab();
    },
    launchExpedition() {
      scene.launchExpedition();
    },
    toggleTrait(id: TraitId) {
      scene.toggleTrait(id);
    },
    shedTrait(id: TraitId) {
      scene.shedTrait(id);
    },
    selectBiome(id: BiomeId) {
      scene.selectBiome(id);
    },
  };
}

boot();

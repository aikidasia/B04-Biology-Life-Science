import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/soundEngine';
import { MicroscopeScene } from './game/MicroscopeScene';
import { OverlayUI } from './ui/OverlayUI';
import type { HabitatId, OrganelleId, SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  highestRound: 1,
  unlockedSkins: ['emerald_fluor'],
  selectedSkin: 'emerald_fluor',
};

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

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const rawSave = await loadState<Partial<SaveData>>('cellular_architect_save', DEFAULT_SAVE);
  const save: SaveData = {
    ...DEFAULT_SAVE,
    ...(rawSave && typeof rawSave === 'object' ? rawSave : {}),
    bestScore: Number.isFinite(rawSave?.bestScore) ? Number(rawSave.bestScore) : 0,
    highestRound: Number.isFinite(rawSave?.highestRound) ? Number(rawSave.highestRound) : 1,
    selectedSkin: typeof rawSave?.selectedSkin === 'string' ? rawSave.selectedSkin : 'emerald_fluor',
  };

  const sfx = new SoundEngine();
  void sfx.preload();

  const ui = new OverlayUI();
  ui.setMutedLabel(sfx.isMuted());
  ui.setBestScore(save.bestScore);

  const scene = new MicroscopeScene();
  scene.attachServices(ui, sfx, save.bestScore, save.selectedSkin, (best, round, skinId) => {
    save.bestScore = Math.max(save.bestScore, best);
    save.highestRound = Math.max(save.highestRound, round);
    save.selectedSkin = skinId;
    void saveState('cellular_architect_save', save);
  });

  // Wire UI events to Scene
  ui.events.on('preview-habitat', (habId: HabitatId) => {
    sfx.unlockAndStartBgm();
    sfx.playSnap();
    scene.previewHabitat(habId);
  });

  ui.events.on('start-game', (habId: HabitatId) => {
    scene.startNewRun(habId);
  });

  ui.events.on('toggle-mute', () => {
    const muted = sfx.toggleMute();
    ui.setMutedLabel(muted);
  });

  ui.events.on('organelle-add', (payload: { id: OrganelleId }) => {
    sfx.unlockAndStartBgm();
    scene.tryAddOrganelle(payload.id);
  });

  ui.events.on('organelle-locked', () => {
    sfx.unlockAndStartBgm();
    sfx.playLocked();
  });

  ui.events.on('launch-survival', () => {
    scene.launchSurvival();
  });

  ui.events.on('trigger-ability', () => {
    scene.triggerAbility();
  });

  ui.events.on(
    'lab-confirm',
    (choice: { mutationId: string | null; cloneBonus: number; skinId: string | null }) => {
      scene.confirmLabChoices(choice);
    }
  );

  ui.events.on('retry-round', () => {
    scene.retryCurrentRound();
  });

  ui.events.on('back-title', () => {
    scene.enterTitle();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#040d12',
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
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    scene.setPaused(true);
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    scene.setPaused(false);
  });

  // Expose deterministic window.game handle for playtesting & inspection
  window.game = {
    get state() {
      return {
        screen: scene.phase,
        score: Math.floor(scene.score),
        lives: scene.hp > 0 ? 1 : 0,
        round: scene.round,
        habitat: scene.habitatId,
        energy: Math.round(scene.energy),
        water: Math.round(scene.water),
        health: Math.round(scene.hp),
        timer: Number(scene.timer.toFixed(2)),
        cloneMultiplier: scene.modifiers.cloneMultiplier,
        player: { x: Math.round(scene.cellX), y: Math.round(scene.cellY) },
        placedOrganelles: scene.placed.map((p) => p.id),
      };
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
    startHabitat(habitatId?: HabitatId) {
      scene.startNewRun(habitatId ?? 'meadow');
    },
    launchSurvival() {
      scene.launchSurvival();
    },
  };
}

void boot();

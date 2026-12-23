import Phaser from 'phaser';
import { meadowAudio } from './audio';
import { SPECIES_CONFIGS } from './gameData';
import { hideTouchGamepad, loadPersistentSave, registerAutoSave, savePersistentSave } from './platform';
import { MeadowScene } from './scenes/MeadowScene';
import { WinterScrambleScene } from './scenes/WinterScrambleScene';
import { PersistentSave, ScreenState } from './types';

import { MeadowUI } from './ui';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })?.renderNodes;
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
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  }

  hideTouchGamepad();

  let screenState: ScreenState = 'title';
  const persistent: PersistentSave = await loadPersistentSave();

  const meadowScene = new MeadowScene();
  const winterScene = new WinterScrambleScene();

  // Hydrate persistent unlocks into scene
  for (const b of persistent.unlockedBadges) meadowScene.unlockedBadges.add(b);
  for (const r of persistent.rareSightings) meadowScene.rareSightings.add(r);

  const persistNow = () => {
    persistent.bestScore = Math.max(persistent.bestScore, meadowScene.score);
    persistent.unlockedBadges = Array.from(meadowScene.unlockedBadges);
    persistent.rareSightings = Array.from(meadowScene.rareSightings);
    savePersistentSave(persistent);
  };

  registerAutoSave(() => {
    persistent.bestScore = Math.max(persistent.bestScore, meadowScene.score);
    persistent.unlockedBadges = Array.from(meadowScene.unlockedBadges);
    persistent.rareSightings = Array.from(meadowScene.rareSightings);
    return persistent;
  });

  const ui = new MeadowUI({
    onStart: () => {
      if (screenState !== 'title') return;
      screenState = 'playing';
      ui.showHud();
      ui.restoreMeadowDock();
      meadowScene.startSeason();
      syncWindowGame();
    },
    onSelectSpecies: (id) => {
      if (screenState !== 'playing') return;
      meadowScene.selectSpecies(id);
      syncWindowGame();
    },
    onToggleMagnify: () => {
      if (screenState !== 'playing') return;
      meadowScene.toggleMagnifyingGlass();
      syncWindowGame();
    },
    onToggleJournal: (open) => {
      meadowScene.isPaused = open;
      meadowAudio.playSfx('ui', 0.45);
    },
    onToggleMute: () => meadowAudio.toggleMute(),
    onNextSeason: () => {
      meadowAudio.playSfx('ui', 0.5);
      screenState = 'playing';
      ui.showHud();
      ui.restoreMeadowDock();
      if (game.scene.isActive('WinterScrambleScene')) {
        game.scene.stop('WinterScrambleScene');
      }
      game.scene.start('MeadowScene');
      // Ensure MeadowScene starts playing immediately on Next Spring
      meadowScene.events.once('create', () => {
        for (const b of persistent.unlockedBadges) meadowScene.unlockedBadges.add(b);
        for (const r of persistent.rareSightings) meadowScene.rareSightings.add(r);
        meadowScene.startSeason();
        syncWindowGame();
      });
    },
  });

  meadowScene.bridge = {
    onHudSync: () => {
      if (screenState === 'playing') {
        ui.updateHud({
          season: meadowScene.getSeasonName(),
          seasonProgress: meadowScene.getSeasonProgress(),
          score: meadowScene.score,
          activeSpecies: meadowScene.activeSpecies,
          creatures: meadowScene.creatures,
          magnifyingGlass: meadowScene.magnifyingGlass,
          unlockedBadges: Array.from(meadowScene.unlockedBadges),
          rareSightings: Array.from(meadowScene.rareSightings),
        });
      }
      syncWindowGame();
    },
    onToast: (msg, durationMs) => ui.showToast(msg, durationMs),
    onBadgeUnlock: () => {
      persistNow();
      syncWindowGame();
    },
    onRareSighting: () => {
      persistNow();
      syncWindowGame();
    },
    onWinterArrive: (completedEarly, baseScore) => {
      const adults = meadowScene.getAdultsCompletedCount();
      screenState = 'scramble';
      persistNow();
      ui.showScrambleHud(
        'First Frost Scramble!',
        'Guide your adult creature to the Winter Sanctuary — gather warm sunbeams & dodge bullfrogs!'
      );
      meadowScene.scene.pause();
      meadowScene.scene.launch('WinterScrambleScene', {
        speciesId: meadowScene.activeSpecies,
        adultsCompleted: adults,
        baseScore,
        completedEarly,
        onFinish: (bonusScore: number) => {
          const totalScore = baseScore + bonusScore;
          meadowScene.score = totalScore;
          persistent.seasonsCompleted += 1;
          persistNow();
          screenState = 'gameover';
          game.scene.stop('WinterScrambleScene');

          ui.showSummary({
            eyebrow: completedEarly ? 'Finished Before First Frost!' : 'Winter Sanctuary Reached',
            title: `${adults}/4 Life Cycles Completed`,
            body: completedEarly
              ? `Every creature completed metamorphosis before frost arrived and rested safely until spring! Total Score: ${totalScore} pts (Best: ${persistent.bestScore} pts).`
              : `${adults} creature(s) completed metamorphosis and rested safely without penalty, while the remaining adults scrambled to sanctuary! Total Score: ${totalScore} pts.`,
            unlockedBadges: Array.from(meadowScene.unlockedBadges),
          });
          syncWindowGame();
        },
      });
      syncWindowGame();
    },
  };

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2f5d50',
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
    scene: [meadowScene, winterScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    meadowScene.isPaused = true;
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    meadowScene.isPaused = false;
  });

  // Global keyboard shortcut for Field Journal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'j' || e.key === 'J') {
      if (screenState === 'playing') {
        if (meadowScene.isPaused) {
          ui.closeJournal();
        } else {
          ui.openJournal();
        }
      }
    }
  });

  const syncWindowGame = () => {
    const rt = meadowScene.creatures[meadowScene.activeSpecies];
    const stageLabel = rt
      ? SPECIES_CONFIGS[meadowScene.activeSpecies].stages[rt.stageIndex]?.label ?? 'Egg'
      : 'Egg';
    if (window.game) {
      window.game.state = {
        screen: screenState,
        score: meadowScene.score,
        lives: 4,
        season: meadowScene.getSeasonName(),
        seasonProgress: Number(meadowScene.getSeasonProgress().toFixed(3)),
        activeSpecies: meadowScene.activeSpecies,
        adultsCompleted: meadowScene.getAdultsCompletedCount(),
        magnifyingGlass: meadowScene.magnifyingGlass,
        mirrorActive: meadowScene.mirrorTimer > 0,
        rainActive: meadowScene.rainTimer > 0,
        badgesUnlocked: meadowScene.unlockedBadges.size,
        player: {
          x: Math.round(rt?.x ?? 0),
          y: Math.round(rt?.y ?? 0),
          stage: stageLabel,
          species: meadowScene.activeSpecies,
        },
      };
    }
  };

  window.game = {
    state: {
      screen: 'title',
      score: 0,
      lives: 4,
      season: 'Spring',
      seasonProgress: 0,
      activeSpecies: 'monarch',
      adultsCompleted: 0,
      magnifyingGlass: false,
      mirrorActive: false,
      rainActive: false,
      badgesUnlocked: persistent.unlockedBadges.length,
      player: { x: 1120, y: 420, stage: 'Egg', species: 'monarch' },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        if (screenState === 'playing') {
          meadowScene.stepSimulation(dt);
        } else if (screenState === 'scramble') {
          winterScene.stepSimulation(dt);
        }
      }
      syncWindowGame();
    },
    pause() {
      meadowScene.isPaused = true;
    },
    resume() {
      meadowScene.isPaused = false;
    },
    startGame() {
      if (screenState === 'title') {
        screenState = 'playing';
        ui.showHud();
        ui.restoreMeadowDock();
        meadowScene.startSeason();
        syncWindowGame();
      }
    },
    triggerWinter() {
      if (screenState === 'playing') {
        meadowScene.seasonElapsed = meadowScene.seasonDuration;
        meadowScene.stepSimulation(0.05);
      }
    },
  };

  ui.showTitle();
}

boot();

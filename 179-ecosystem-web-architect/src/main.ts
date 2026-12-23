import Phaser from 'phaser';
import { soundManager } from './audio';
import { STAGES, UPGRADE_DEFS } from './levels';
import { DEFAULT_SAVE, loadSaveData, registerAutoSave, saveProgress } from './platform';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';
import { StageResult } from './simulation';
import { GameHandle, SaveData } from './types';
import { FieldGuideUI } from './ui';

async function boot(): Promise<void> {
  let save: SaveData = structuredClone(DEFAULT_SAVE);
  let screenState: 'title' | 'playing' | 'gameover' = 'title';
  let currentStageIndex = 0;

  // Hydrate persistent save asynchronously without blocking boot
  loadSaveData().then((loaded) => {
    save = loaded;
    soundManager.setMuted(save.muted);
  });

  soundManager.init(false);

  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((r) => setTimeout(r, 800)),
    ]);
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2c2116',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [TitleScene, GameScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    game.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  });

  const getGameScene = (): GameScene | null => {
    return (game.scene.getScene('GameScene') as GameScene | null) ?? null;
  };

  const ui = new FieldGuideUI({
    onStartGame: () => startGameplay(save.unlockedStageIndex > 0 ? 0 : 0),
    onSelectStage: (idx) => {
      currentStageIndex = idx;
      screenState = 'playing';
      const gs = getGameScene();
      if (gs && game.scene.isActive('GameScene')) {
        gs.loadStage(idx);
      } else {
        startGameplay(idx);
      }
    },
    onToggleSim: () => getGameScene()?.toggleSimulation(),
    onToggleSpeed: () => getGameScene()?.toggleSpeed(),
    onClearLinks: () => getGameScene()?.clearLinks(),
    onPlantSeed: () => getGameScene()?.plantSeedBankProducer(),
    onBuyUpgrade: (key) => {
      const def = UPGRADE_DEFS.find((u) => u.key === key);
      if (!def) return;
      const lv = save.upgrades[key];
      if (lv >= 2) return;
      const cost = def.costs[lv];
      if (save.sciencePoints < cost) return;
      save.sciencePoints -= cost;
      save.upgrades[key] = lv + 1;
      saveProgress(save);
      soundManager.play('upgrade');
      getGameScene()?.refreshUpgrades();
      ui.showToast(`${def.name} upgraded to Level ${lv + 1}!`, 'good');
    },
    onToggleMute: () => {
      save.muted = !save.muted;
      soundManager.setMuted(save.muted);
      saveProgress(save);
      const gs = getGameScene();
      if (gs?.sim) ui.updateHud(gs.sim);
    },
    getSave: () => save,
    getCurrentStageIndex: () => currentStageIndex,
  });

  function startGameplay(stageIdx: number): void {
    currentStageIndex = stageIdx;
    screenState = 'playing';
    ui.showGameplay();

    const callbacks = {
      getSave: () => save,
      onHudUpdate: (sim: any) => {
        ui.updateHud(sim);
        syncWindowHandle();
      },
      onToast: (text: string, style?: 'normal' | 'warn' | 'good') => ui.showToast(text, style),
      onStageComplete: (result: StageResult, sim: any) => {
        screenState = result.won ? 'playing' : 'gameover';
        save.sciencePoints += result.scienceEarned;
        if (result.won) {
          const prevStars = save.stageStars[sim.stage.id] ?? 0;
          save.stageStars[sim.stage.id] = Math.max(prevStars, result.stars);
          if (sim.stage.index >= save.unlockedStageIndex && sim.stage.index < STAGES.length - 1) {
            save.unlockedStageIndex = sim.stage.index + 1;
          }
        }
        saveProgress(save);
        ui.updateHud(sim);
        ui.showResult(result, sim.stage.index < STAGES.length - 1);
        syncWindowHandle();
      },
    };

    if (game.scene.isActive('TitleScene')) {
      game.scene.stop('TitleScene');
    }
    game.scene.start('GameScene', { stageIndex: stageIdx, callbacks });
    syncWindowHandle();
  }

  // Register seamless tab-close auto-save
  registerAutoSave(() => save);

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      stageId: STAGES[0].id,
      stageIndex: 0,
      biome: STAGES[0].biome,
      simRunning: false,
      stability: 100,
      progress: 0,
      linkCount: 0,
      activeDisruption: null,
      player: { x: 0, y: 0 },
    },
    sim: (seconds: number) => {
      const gs = getGameScene();
      if (gs && game.scene.isActive('GameScene') && gs.sim) {
        gs.stepDeterministic(seconds);
      }
    },
    pause: () => {
      const gs = getGameScene();
      if (gs?.sim) gs.sim.running = false;
    },
    resume: () => {
      const gs = getGameScene();
      if (gs?.sim) gs.sim.running = true;
    },
    startGame: () => startGameplay(0),
    loadStage: (index: number) => startGameplay(index),
    toggleSim: () => getGameScene()?.toggleSimulation(),
  };

  function syncWindowHandle(): void {
    const gs = getGameScene();
    const sim = gs?.sim;
    handle.state.screen = screenState;
    handle.state.score = save.sciencePoints;
    handle.state.stageIndex = currentStageIndex;
    handle.state.stageId = sim?.stage.id ?? STAGES[currentStageIndex].id;
    handle.state.biome = sim?.stage.biome ?? STAGES[currentStageIndex].biome;
    handle.state.simRunning = Boolean(sim?.running);
    handle.state.stability = sim?.stability ?? 100;
    handle.state.progress = sim
      ? Math.min(100, Math.round((sim.elapsedSec / sim.stage.targetDurationSec) * 100))
      : 0;
    handle.state.linkCount = sim?.links.length ?? 0;
    handle.state.activeDisruption = sim?.activeDisruption?.type ?? null;
  }

  window.game = handle;
}

boot();

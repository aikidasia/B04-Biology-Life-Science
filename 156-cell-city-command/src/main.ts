import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { CellScene } from './scenes/CellScene';
import { CellUIController } from './ui';
import { CellAudio } from './audio';
import { WORLD_WIDTH, WORLD_HEIGHT } from './config';

interface SavedProgress {
  bestScore: number;
}

const SAVE_KEY = 'cell_city_command_v1';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const audio = new CellAudio();
  void audio.preload();

  const saved = await loadState<SavedProgress>(SAVE_KEY, { bestScore: 0 });
  const ui = new CellUIController();
  const cellScene = new CellScene();
  cellScene.bindAudio(audio, saved.bestScore || 0);

  // Wire UI <-> Scene events BEFORE Phaser.Game boots so ready/state events are never missed
  cellScene.eventsBus.on('ready', () => {
    ui.setReady();
  });

  cellScene.eventsBus.on('state', (uiState) => {
    ui.render(uiState);
  });

  cellScene.eventsBus.on('bestScore', (best: number) => {
    void saveState<SavedProgress>(SAVE_KEY, { bestScore: best });
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#031d26',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [cellScene],
  });

  // WebGL context loss resilience
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  ui.on('start', () => cellScene.startGame());
  ui.on('restart', () => cellScene.restartGame());
  ui.on('glycogen', () => cellScene.triggerGlycogenReserve());
  ui.on('toggleMute', () => {
    audio.toggleMute();
    ui.render(cellScene.getUIState());
  });
  ui.on('toggleLegend', (open: boolean) => {
    audio.play('click');
    cellScene.setPaused(open);
  });
  ui.on('selectUpgrade', (idx: number) => cellScene.selectUpgrade(idx));

  // Register deterministic window.game handle
  window.game = {
    get state() {
      return {
        screen: cellScene.screen,
        score: Math.floor(cellScene.score),
        lives: Math.max(0, Math.ceil(cellScene.health / 25)),
        atp: Math.floor(cellScene.atp),
        glucose: Math.floor(cellScene.glucose),
        oxygen: Math.floor(cellScene.oxygen),
        health: Math.round(cellScene.health),
        toxins: Math.round(cellScene.toxins),
        shift: cellScene.shift,
        exportedInShift: cellScene.exportedInShift,
        shiftQuota: cellScene.shiftQuota,
        totalExported: cellScene.totalExported,
        wasteCount: cellScene.getWasteCount(),
        organelleCount: cellScene.getOrganelleCount(),
        player: { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 },
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        cellScene.stepSimulation(dt);
        remaining -= dt;
      }
    },
    pause() {
      cellScene.setPaused(true);
    },
    resume() {
      cellScene.setPaused(false);
    },
    startGame() {
      cellScene.startGame();
    },
    triggerGlycogen() {
      cellScene.triggerGlycogenReserve();
    },
    selectUpgrade(index: number) {
      cellScene.selectUpgrade(index);
    },
    restartGame() {
      cellScene.restartGame();
    },
  };
}

void bootstrap();

import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadRecord, saveRecord } from './platform';
import { GameScene } from './scenes/GameScene';
import type { GameHandle, SaveRecord } from './types';
import { GameUI } from './ui';

async function bootstrap(): Promise<void> {
  // Wait for bundled OFL fonts before creating canvas text
  if (document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  let record: SaveRecord = await loadRecord();
  const audio = new AudioManager(record.muted);
  const scene = new GameScene();

  const ui = new GameUI({
    onStartGame: () => scene.startGame(),
    onRestartGame: () => scene.restartGame(),
    onLaunchWave: () => scene.launchNextWave(),
    onSelectDeploy: (sel) => scene.selectDeploy(sel),
    onSelectAbility: (ab) => scene.selectAbility(ab),
    onVaccinate: () => scene.vaccinateNext(),
    onToggleSpeed: () => scene.toggleSpeed(),
    onToggleMute: () => {
      audio.unlock();
      const muted = audio.toggleMute();
      ui.updateMute(muted);
      record = { ...record, muted };
      void saveRecord(record);
    },
    onCancelAction: () => scene.cancelAction(),
    onUpgradeSelected: () => scene.upgradeSelected(),
    onSellSelected: () => scene.sellSelected(),
    onCloseInspector: () => scene.closeInspector(),
  });

  ui.setRecord(record);

  scene.attachServices(audio, ui, (partial) => {
    record = {
      ...record,
      highScore: Math.max(record.highScore, partial.highScore ?? 0),
      bestWave: Math.max(record.bestWave, partial.bestWave ?? 0),
      victories: record.victories + (partial.victories ?? 0),
    };
    ui.setRecord(record);
    void saveRecord(record);
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1a0610',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [scene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const handle: GameHandle = {
    get state() {
      return scene.getSnapshot();
    },
    sim(seconds: number) {
      scene.stepSimulation(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame() {
      scene.startGame();
    },
    launchNextWave() {
      scene.launchNextWave();
    },
    selectDeploy(sel) {
      scene.selectDeploy(sel);
    },
    selectAbility(ab) {
      scene.selectAbility(ab);
    },
    vaccinateNext() {
      return scene.vaccinateNext();
    },
  };

  window.game = handle;
}

void bootstrap();

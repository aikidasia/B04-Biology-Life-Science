import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadLifetimeRecords, saveLifetimeRecords } from './platform';
import { DioramaScene } from './scenes/DioramaScene';
import { EcoSimulation, MAX_COLLAPSES, MAX_TURNS } from './simulation';
import { GameHandleState } from './types';
import { HudController } from './ui/HudController';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Continue even if font readiness check fails
  }

  const sim = new EcoSimulation();
  const audio = new AudioManager();
  const scene = new DioramaScene();

  // Hydrate lifetime best score asynchronously without blocking initial render
  void loadLifetimeRecords().then((records) => {
    if (records.highScore > sim.highScore) {
      sim.highScore = records.highScore;
      hud.sync();
      syncWindowState();
    }
  });

  const handlePlaceAt = (row: number, col: number): boolean => {
    audio.unlock();
    const res = sim.placeSelectedAt(row, col);
    if (!res.success) return false;

    audio.play('place');

    if (res.collapses.length > 0) {
      audio.play('collapse');
    } else if (res.apexUnlocked) {
      audio.play('apex');
    } else if (res.links.some((l) => l.type === 'biocontrol')) {
      audio.play('cleaner');
    } else if (res.links.some((l) => l.type === 'mutualism')) {
      audio.play('mutualism');
    } else if (res.links.some((l) => l.type === 'commensalism')) {
      audio.play('commensalism');
    } else if (res.links.some((l) => l.type === 'parasitism')) {
      audio.play('parasite');
    }

    if (res.eventTriggered) {
      audio.play('event');
    }

    scene.playPlacementEffects(row, col, res);
    hud.sync();
    syncWindowState();

    if (sim.screen === 'gameover' || sim.score >= sim.highScore) {
      void saveLifetimeRecords({
        highScore: sim.highScore,
        bestMutualisms: sim.mutualisms,
      });
    }

    return true;
  };

  scene.bindController(sim, (row, col) => {
    handlePlaceAt(row, col);
  });

  const hud = new HudController(sim, audio, {
    onStart: () => {
      sim.reset(true);
      scene.syncBoard();
      hud.sync();
      syncWindowState();
    },
    onRestart: () => {
      sim.reset(true);
      scene.syncBoard();
      hud.sync();
      syncWindowState();
    },
    onSelectDraft: (index: number) => {
      sim.selectDraft(index);
      scene.syncBoard();
      hud.sync();
      syncWindowState();
    },
    onRefreshDeck: () => {
      const { refreshed } = sim.refreshDraftFromDeck();
      if (refreshed) {
        audio.play('ui_click');
        scene.syncBoard();
        hud.sync();
        syncWindowState();
      }
    },
    onClaimApex: () => {
      const unlocked = sim.claimApexIfReady();
      if (unlocked) {
        audio.play('apex');
        scene.syncBoard();
        hud.sync();
        syncWindowState();
      }
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0d3b46',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // WebGL context loss resilience
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Keyboard shortcuts for desktop players
  window.addEventListener('keydown', (e) => {
    if (sim.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      audio.unlock();
      audio.play('ui_click');
      sim.reset(true);
      scene.syncBoard();
      hud.sync();
      syncWindowState();
      return;
    }

    if (sim.screen === 'playing') {
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        sim.selectDraft(idx);
        audio.unlock();
        audio.play('ui_click');
        scene.syncBoard();
        hud.sync();
        syncWindowState();
      } else if (e.key.toLowerCase() === 'd') {
        audio.unlock();
        const { refreshed } = sim.refreshDraftFromDeck();
        if (refreshed) {
          audio.play('ui_click');
          scene.syncBoard();
          hud.sync();
          syncWindowState();
        }
      } else if (e.key.toLowerCase() === 'a') {
        audio.unlock();
        if (sim.claimApexIfReady()) {
          audio.play('apex');
          scene.syncBoard();
          hud.sync();
          syncWindowState();
        }
      }
    }

    if (e.key.toLowerCase() === 'm') {
      audio.unlock();
      const muted = audio.toggleMute();
      const btnMute = document.getElementById('btn-mute');
      if (btnMute) btnMute.textContent = muted ? '🔇' : '🔊';
    }
  });

  const gameState: GameHandleState = {
    screen: sim.screen,
    score: sim.score,
    highScore: sim.highScore,
    turn: sim.turn,
    maxTurns: MAX_TURNS,
    lives: MAX_COLLAPSES - sim.collapses,
    collapses: sim.collapses,
    mutualisms: sim.mutualisms,
    commensalisms: sim.commensalisms,
    parasitesCleaned: sim.parasitesCleaned,
    apexMeter: sim.apexMeter,
    activeEvent: sim.eventState.active,
    selectedDraftIndex: sim.selectedDraftIndex,
    occupiedCount: sim.countOccupied(),
    player: { x: 0, y: 0 },
  };

  function syncWindowState(): void {
    gameState.screen = sim.screen;
    gameState.score = sim.score;
    gameState.highScore = sim.highScore;
    gameState.turn = sim.turn;
    gameState.lives = Math.max(0, MAX_COLLAPSES - sim.collapses);
    gameState.collapses = sim.collapses;
    gameState.mutualisms = sim.mutualisms;
    gameState.commensalisms = sim.commensalisms;
    gameState.parasitesCleaned = sim.parasitesCleaned;
    gameState.apexMeter = sim.apexMeter;
    gameState.activeEvent = sim.eventState.active;
    gameState.selectedDraftIndex = sim.selectedDraftIndex;
    gameState.occupiedCount = sim.countOccupied();
  }

  window.game = {
    state: gameState,
    sim: (seconds: number) => {
      const steps = Math.max(1, Math.round(seconds * 60));
      for (let i = 0; i < steps; i++) {
        game.step(performance.now() + i * 16.6667, 16.6667);
      }
      syncWindowState();
    },
    pause: () => {
      game.scene.pause('DioramaScene');
    },
    resume: () => {
      game.scene.resume('DioramaScene');
    },
    startGame: () => {
      sim.reset(true);
      scene.syncBoard();
      hud.sync();
      syncWindowState();
    },
    placeSelectedAt: (row: number, col: number) => handlePlaceAt(row, col),
  };

  hud.sync();
  syncWindowState();
}

void boot();

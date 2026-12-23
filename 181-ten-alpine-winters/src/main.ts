import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { AlpineAudio } from './audio';
import { ValleyScene } from './scenes/ValleyScene';
import { EcologySim } from './sim/ecology';
import type { CullLevel, GameHandle } from './types';
import { JournalUI } from './ui/JournalUI';

const SAVE_KEY = 'ten_alpine_winters_v1';

interface SavedRecord {
  bestWinters: number;
  bestScore: number;
}

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face fonts before rendering canvas labels
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    } catch {
      // ignore font loading timeout
    }
  }

  const saved = await loadState<SavedRecord>(SAVE_KEY, { bestWinters: 0, bestScore: 0 });
  const sim = new EcologySim(saved.bestWinters);
  const audio = new AlpineAudio();

  const persistBest = () => {
    const next: SavedRecord = {
      bestWinters: Math.max(saved.bestWinters, sim.bestWinters),
      bestScore: Math.max(saved.bestScore, sim.score),
    };
    saved.bestWinters = next.bestWinters;
    saved.bestScore = next.bestScore;
    void saveState(SAVE_KEY, next);
  };

  sim.on('winter-report', persistBest);
  sim.on('victory', persistBest);
  sim.on('collapse', persistBest);

  const handleZoneToggle = (zoneIndex: number) => {
    audio.unlockAndStartBgm();
    const active = sim.toggleBlockade(zoneIndex);
    audio.play('blockade', 0.72);
    const zone = sim.zones[zoneIndex];
    if (zone) {
      ui.showBanner(
        active ? 'BLOCKADE PLACED' : 'BLOCKADE REMOVED',
        active
          ? `${zone.name} protected — deer grazing deflected so forage can regenerate.`
          : `${zone.name} reopened to valley grazing.`,
        'info'
      );
    }
  };

  const ui = new JournalUI(sim, audio, {
    onStart: () => {
      sim.startGame();
    },
    onRestart: () => {
      sim.reset(true);
    },
  });

  // Boot Phaser 4 in RESIZE mode for crisp responsive framing on desktop & mobile
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#17231e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [],
  };

  const game = new Phaser.Game(config);
  game.scene.add('ValleyScene', ValleyScene, true, {
    sim,
    onZoneToggle: handleZoneToggle,
  });

  // WebGL context loss safety
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      sim.paused = true;
    });
  }

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && sim.screen === 'playing') {
      e.preventDefault();
      sim.togglePause();
    } else if (e.code === 'Enter') {
      if (sim.screen === 'title') {
        audio.unlockAndStartBgm();
        sim.startGame();
      } else if (sim.screen === 'victory' || sim.screen === 'gameover') {
        sim.reset(true);
      }
    } else if (e.key === '1' && sim.screen === 'playing') {
      sim.speed = 1;
      ui.render(sim.getSnapshot());
    } else if (e.key === '2' && sim.screen === 'playing') {
      sim.speed = 2;
      ui.render(sim.getSnapshot());
    }
  });

  // Expose deterministic window.game handle for automated playtests & inspection
  const handle: GameHandle = {
    get state() {
      const s = sim.getSnapshot();
      const mappedScreen =
        s.screen === 'title'
          ? 'title'
          : s.screen === 'gameover' || s.screen === 'victory'
          ? 'gameover'
          : 'playing';
      return {
        screen: mappedScreen,
        subScreen: s.screen,
        score: s.score,
        lives: s.wolves > 0 && s.deer > 0 && s.forage > 0 ? 1 : 0,
        winter: s.winter,
        season: s.season,
        wolves: s.wolves,
        deer: s.deer,
        forage: s.forage,
        activeBlockades: s.activeBlockades,
        player: { x: 1024, y: 512 },
      };
    },
    sim(seconds: number) {
      sim.stepForced(seconds);
    },
    pause() {
      sim.paused = true;
      ui.render(sim.getSnapshot());
    },
    resume() {
      sim.paused = false;
      ui.render(sim.getSnapshot());
    },
    startGame() {
      sim.startGame();
    },
    skipSeason() {
      sim.skipCurrentSeason();
    },
    toggleBlockade(zoneIndex: number) {
      handleZoneToggle(zoneIndex);
    },
    setCull(species: 'wolf' | 'deer', level: CullLevel) {
      sim.setCull(species, level);
    },
  };
  window.game = handle;
}

void boot();

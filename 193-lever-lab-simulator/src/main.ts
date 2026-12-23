import Phaser from 'phaser';
import { LabAudio } from './audio';
import { loadSavedString, saveString } from './platform';
import { LabScene } from './scenes/LabScene';
import { BiomechanicalSim } from './sim/biomechanics';
import { ChallengeId, ControlMode, GameHandle, ScreenState } from './types';
import { LabConsole } from './ui/console';

const SAVE_KEY = 'lever_lab_progress_v1';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const sim = new BiomechanicalSim();
  const audio = new LabAudio();
  let screen: ScreenState = 'title';
  let paused = false;
  let lastSavedScore = 0;

  // Hydrate saved best score & completions asynchronously without blocking boot
  loadSavedString(SAVE_KEY)
    .then((raw) => {
      if (!raw) return;
      const parsed = JSON.parse(raw) as { score?: number; completed?: Record<ChallengeId, boolean> };
      if (typeof parsed.score === 'number' && parsed.score > sim.score) {
        sim.score = parsed.score;
        lastSavedScore = parsed.score;
      }
      if (parsed.completed) {
        sim.completed.weight = Boolean(parsed.completed.weight);
        sim.completed.soccer = Boolean(parsed.completed.soccer);
        sim.completed.ladder = Boolean(parsed.completed.ladder);
      }
    })
    .catch(() => {});

  const scene = new LabScene();

  const persistIfChanged = () => {
    if (sim.score !== lastSavedScore) {
      lastSavedScore = sim.score;
      saveString(SAVE_KEY, JSON.stringify({ score: sim.score, completed: sim.completed })).catch(() => {});
    }
  };

  let labConsole!: LabConsole;
  labConsole = new LabConsole(
    sim,
    audio,
    () => {
      screen = 'playing';
      sim.demoMode = false;
      sim.setupChallenge('weight');
      labConsole.showGameplay();
    },
    (id: ChallengeId) => {
      sim.setupChallenge(id);
      audio.play('ui_click', 0.65);
    }
  );

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#081221',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
    scene.scene.restart({
      sim,
      audio,
      onHudSync: () => {
        labConsole.sync();
        persistIfChanged();
      },
    });
  });

  // Expose deterministic window.game handle for automated playtests & inspection
  const handle: GameHandle = {
    get state() {
      return {
        screen,
        score: sim.score,
        lives: 3,
        challenge: sim.challenge,
        mode: sim.mode,
        completed: { ...sim.completed },
        player: {
          pair0AngleDeg: Math.round((sim.pair0.angle * 180) / Math.PI),
          pair1AngleDeg: Math.round((sim.pair1.angle * 180) / Math.PI),
          pair0Snapped: sim.pair0.snapped,
          pair1Snapped: sim.pair1.snapped,
          pair0Fatigue: Math.round(sim.pair0.flexor.fatigue * 100),
          pair1Fatigue: Math.round(sim.pair1.flexor.fatigue * 100),
          bodyClimbY: Math.round(sim.ladder.bodyY),
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepFixed(dt);
      }
      labConsole.sync();
    },
    pause() {
      paused = true;
      phaserGame.loop.sleep();
    },
    resume() {
      if (!paused) return;
      paused = false;
      phaserGame.loop.wake();
    },
    setChallenge(id: ChallengeId) {
      if (screen === 'title') {
        screen = 'playing';
        sim.demoMode = false;
        labConsole.showGameplay();
      }
      sim.setupChallenge(id);
      labConsole.sync();
    },
    setMode(mode: ControlMode) {
      sim.mode = mode;
      labConsole.rebuildSequenceUI();
      labConsole.sync();
    },
    runOptimalSequence() {
      sim.mode = 'sequence';
      sim.sequence = sim.getOptimalPreset(sim.challenge);
      sim.startSequence();
      labConsole.rebuildSequenceUI();
      labConsole.sync();
    },
  };

  window.game = handle;
}

boot();

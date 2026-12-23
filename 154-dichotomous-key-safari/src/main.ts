import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SafariAudio } from './audio';
import { FieldJournalUI } from './ui/FieldJournalUI';
import { SafariDeskScene } from './scenes/SafariDeskScene';

const HIGH_SCORE_KEY = 'dks_high_score_v1';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const savedHigh = await loadState<number>(HIGH_SCORE_KEY, 0);
  const initialHighScore = Number.isFinite(savedHigh) ? savedHigh : 0;

  const audio = new SafariAudio();
  const deskScene = new SafariDeskScene();

  const ui = new FieldJournalUI({
    onStart: () => deskScene.startNewExpedition(),
    onReplay: () => deskScene.startNewExpedition(),
    onAnswer: (choice: boolean) => deskScene.answerGate(choice),
    onToggleMute: () => {
      const muted = audio.toggleMute();
      ui.setMutedLabel(muted);
    },
  });
  ui.setMutedLabel(audio.isMuted());

  deskScene.configure(audio, ui, initialHighScore, (newHigh: number) => {
    void saveState(HIGH_SCORE_KEY, newHigh);
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#141c17',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [deskScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        deskScene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        deskScene.setPaused(false);
      });
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return deskScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        deskScene.stepSimulation(dt);
      }
    },
    pause() {
      deskScene.setPaused(true);
    },
    resume() {
      deskScene.setPaused(false);
    },
    startGame() {
      deskScene.startNewExpedition();
    },
    answerGate(choice: boolean) {
      deskScene.answerGate(choice);
    },
    getExpectedAnswer() {
      return deskScene.getExpectedAnswer();
    },
  };
}

void bootstrap();

import Phaser from 'phaser';
import { SoundManager } from './audio';
import { HudController } from './hud';
import { loadRecords, registerAutoSave, saveRecords } from './platform';
import { ClinicScene } from './scenes/ClinicScene';
import { ClinicSimulation } from './simulation';
import type { AntibioticId, GameHandle, SaveRecord } from './types';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL fonts before first paint
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const sim = new ClinicSimulation();
  const sound = new SoundManager(false);
  sound.init();

  let records: SaveRecord = {
    schemaVersion: 1,
    highScore: 0,
    bestShift: 1,
    totalCured: 0,
    muted: false,
  };

  // Hydrate saved records asynchronously without blocking boot
  loadRecords().then((loaded) => {
    records = loaded;
    sim.setHighScore(loaded.highScore);
    sound.setMuted(loaded.muted);
    hud.setMutedVisual(loaded.muted);
  });

  const persistRecords = (): void => {
    const snap = sim.getSnapshot();
    records = {
      schemaVersion: 1,
      highScore: Math.max(records.highScore, snap.highScore),
      bestShift: Math.max(records.bestShift, snap.shift),
      totalCured: records.totalCured,
      muted: sound.isMuted(),
    };
    void saveRecords(records);
  };

  registerAutoSave(() => {
    const snap = sim.getSnapshot();
    return {
      schemaVersion: 1,
      highScore: Math.max(records.highScore, snap.highScore),
      bestShift: Math.max(records.bestShift, snap.shift),
      totalCured: records.totalCured,
      muted: sound.isMuted(),
    };
  });

  sim.events.on('sfx', (key) => {
    sound.play(key);
  });

  sim.events.on('milestone', () => {
    records.totalCured++;
    persistRecords();
  });

  const startSession = (): void => {
    sound.unlockAndStartBgm();
    sound.play('ui_click');
    sim.startNewGame();
    hud.render(sim.getSnapshot());
  };

  const hud = new HudController(sim, {
    onStart: startSession,
    onRestart: startSession,
    onSelectPlate: (slotIndex) => {
      sound.unlockAndStartBgm();
      sim.selectPlate(slotIndex);
      hud.render(sim.getSnapshot());
    },
    onApplyDrug: (drugId: AntibioticId) => {
      sound.unlockAndStartBgm();
      sim.applyAntibiotic(drugId);
      hud.render(sim.getSnapshot());
    },
    onStopDrug: () => {
      sound.unlockAndStartBgm();
      sim.stopAntibiotic();
      hud.render(sim.getSnapshot());
    },
    onUvPurge: () => {
      sound.unlockAndStartBgm();
      sim.triggerUvPurge();
      hud.render(sim.getSnapshot());
    },
    onToggleMute: () => {
      sound.unlockAndStartBgm();
      const muted = sound.toggleMute();
      hud.setMutedVisual(muted);
      persistRecords();
    },
  });

  // Unlock audio on first pointer or key interaction
  const unlockOnce = (): void => {
    sound.unlockAndStartBgm();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Keyboard shortcuts for fast clinical triage
  window.addEventListener('keydown', (e) => {
    const snap = sim.getSnapshot();
    if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startSession();
      return;
    }
    if (snap.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startSession();
      return;
    }
    if (snap.screen !== 'playing') return;

    const k = e.key.toLowerCase();
    if (k === '1') sim.selectPlate(0);
    else if (k === '2') sim.selectPlate(1);
    else if (k === '3') sim.selectPlate(2);
    else if (k === 'q') sim.applyAntibiotic('penicillin');
    else if (k === 'w') sim.applyAntibiotic('macrolide');
    else if (k === 'e') sim.applyAntibiotic('fluoroquin');
    else if (k === 'r') sim.applyAntibiotic('broad');
    else if (k === 'x') sim.stopAntibiotic();
    else if (e.code === 'Space') {
      e.preventDefault();
      sim.triggerUvPurge();
    }
  });

  const clinicScene = new ClinicScene();
  clinicScene.bindSimulation(sim);

  const container = document.getElementById('game-container')!;
  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#07111e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [clinicScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        sim.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        sim.setPaused(false);
      });
    }
  });

  // Sync HUD at smooth ~20 Hz (plus instant sync on user actions)
  let hudAccum = 0;
  const origUpdate = clinicScene.update.bind(clinicScene);
  clinicScene.update = (time: number, delta: number) => {
    origUpdate(time, delta);
    hudAccum += delta;
    if (hudAccum >= 50) {
      hudAccum = 0;
      hud.render(sim.getSnapshot());
    }
  };

  // Initial HUD render
  hud.render(sim.getSnapshot());

  // Expose deterministic debug/playtest handle on window.game
  const gameHandle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      hud.render(sim.getSnapshot());
    },
    pause() {
      sim.setPaused(true);
    },
    resume() {
      sim.setPaused(false);
    },
    start() {
      startSession();
    },
    restart() {
      startSession();
    },
    selectPlate(slotIndex: number) {
      sim.selectPlate(slotIndex);
      hud.render(sim.getSnapshot());
    },
    applyAntibiotic(drugId: AntibioticId) {
      sim.applyAntibiotic(drugId);
      hud.render(sim.getSnapshot());
    },
    stopAntibiotic() {
      sim.stopAntibiotic();
      hud.render(sim.getSnapshot());
    },
    triggerUvPurge() {
      sim.triggerUvPurge();
      hud.render(sim.getSnapshot());
    },
  };

  window.game = gameHandle;
}

void bootstrap();

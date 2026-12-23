import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { EvolutionSim } from './sim/evolution';
import { ValleyScene } from './scenes/ValleyScene';
import { Soundscape } from './audio/soundscape';
import { HudController } from './ui/HudController';
import type { BarrierType, ClimateType, MuseumEntry, ValleySide } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as {
    renderNodes?: { getNode?: (name: string) => any };
  })?.renderNodes;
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

const ARCHIVE_STORAGE_KEY = 'canyon_divergence_archive_v1';

async function bootstrap(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback gracefully if font ready rejects
    }
  }

  const sim = new EvolutionSim();
  const soundscape = new Soundscape();
  void soundscape.preload();

  // Hydrate persistent Museum Archive
  const savedArchive = await loadState<MuseumEntry[]>(ARCHIVE_STORAGE_KEY, []);
  if (Array.isArray(savedArchive)) {
    sim.catalog = savedArchive.filter((e) => e && typeof e.westSpeciesName === 'string');
  }

  const valleyScene = new ValleyScene();
  let hud!: HudController;

  const persistArchive = (): void => {
    void saveState(ARCHIVE_STORAGE_KEY, sim.catalog.slice(0, 24));
  };

  registerAutoSave(() => ({ [ARCHIVE_STORAGE_KEY]: sim.catalog.slice(0, 24) }), {
    intervalMs: 15000,
  });

  const startGame = (): void => {
    soundscape.unlockAndStartBgm();
    soundscape.playClick();
    sim.screen = 'playing';
    hud.setTitleVisible(false);
    hud.showBanner(
      'Raise a Canyon or River barrier (or drag the center handle ⇅) and contrast West/East climates to cut gene flow!',
      'info',
      5500
    );
    syncWindowState();
  };

  const selectBarrier = (type: BarrierType): void => {
    soundscape.unlockAndStartBgm();
    sim.setBarrier(type, type === 'none' ? 0 : Math.max(0.85, sim.barrierStrength));
    soundscape.playBarrierSound(type);
    if (type === 'canyon') {
      hud.showBanner('Tectonic Canyon rising — Allopatric isolation cutting gene flow!', 'info', 3000);
    } else if (type === 'river') {
      hud.showBanner('River Channel carved — Valley populations separated by rushing current!', 'info', 3000);
    } else if (type === 'sympatric') {
      hud.showBanner('Sympatric Song & Season Shift active — Assortative mating driving divergence!', 'info', 3400);
    } else {
      hud.showBanner('Barrier lowered — Valley open for gene flow.', 'warning', 2800);
    }
    hud.update(sim.getSnapshot());
    syncWindowState();
  };

  const selectClimate = (side: ValleySide, climate: ClimateType): void => {
    soundscape.unlockAndStartBgm();
    soundscape.playClick();
    sim.setClimate(side, climate);
    hud.update(sim.getSnapshot());
    syncWindowState();
  };

  const triggerReconnection = () => {
    soundscape.unlockAndStartBgm();
    if (sim.speciated) {
      // Start a fresh valley split while keeping the Museum Archive!
      soundscape.playClick();
      sim.resetRun(sim.organism);
      sim.screen = 'playing';
      hud.showBanner('New ancestral valley initialized! Try a different barrier or organism mode.', 'info', 3500);
      hud.update(sim.getSnapshot());
      syncWindowState();
      return null;
    }
    soundscape.playBarrierSound('none');
    hud.showBanner('Reconnection Test: Barrier lowered — observing contact zone interbreeding...', 'info', 2800);
    const res = sim.startReconnectionTest();
    hud.update(sim.getSnapshot());
    syncWindowState();
    return res;
  };

  hud = new HudController({
    onStartGame: startGame,
    onSelectBarrier: selectBarrier,
    onBarrierSlider: (strength) => {
      soundscape.unlockAndStartBgm();
      sim.setBarrierStrength(strength);
      soundscape.playBarrierSound(sim.barrierType);
      hud.update(sim.getSnapshot());
      syncWindowState();
    },
    onSelectClimate: selectClimate,
    onToggleOrganism: () => {
      soundscape.unlockAndStartBgm();
      soundscape.playClick();
      const next = sim.organism === 'squirrel' ? 'cichlid' : 'squirrel';
      sim.resetRun(next);
      sim.screen = 'playing';
      hud.showBanner(
        next === 'cichlid'
          ? 'Switched to Rift-Lake Cichlids — Watch courtship colors & fin shapes radiate!'
          : 'Switched to Canyon Squirrels — Watch coat pigments, ear tufts & mating songs diverge!',
        'info',
        3600
      );
      hud.update(sim.getSnapshot());
      syncWindowState();
    },
    onToggleSpeed: () => {
      soundscape.unlockAndStartBgm();
      soundscape.playClick();
      sim.timeScale = sim.timeScale === 1 ? 3 : 1;
      hud.update(sim.getSnapshot());
    },
    onTestReconnection: triggerReconnection,
    onSelectMutation: (mutationId) => {
      const mut = sim.applyRadicalMutation(mutationId);
      if (mut) {
        soundscape.playMutationPop();
        valleyScene.triggerDominoBurst();
        hud.renderArchive(sim.catalog);
        persistArchive();
        hud.showBanner(`Ecosystem Domino: ${mut.dominoTitle} — ${mut.dominoEffect}`, 'success', 6500);
        hud.update(sim.getSnapshot());
        syncWindowState();
      }
    },
    onToggleMute: () => soundscape.toggleMute(),
  });

  hud.renderArchive(sim.catalog);

  sim.onMutationEvent = (_side, msg) => {
    soundscape.playMutationPop();
    hud.showBanner(msg, 'info', 3400);
  };

  sim.onReconnectComplete = (result) => {
    soundscape.playReconnectionResult(result.speciated);
    if (result.speciated && result.entry) {
      valleyScene.triggerDominoBurst();
      hud.renderArchive(sim.catalog);
      persistArchive();
      hud.showBanner(result.reason, 'success', 5500);
      hud.openRadicalMutationModal(result.entry, sim.organism);
    } else {
      hud.showBanner(result.reason, 'warning', 5200);
    }
    hud.update(sim.getSnapshot());
    syncWindowState();
  };

  valleyScene.onBarrierDragged = () => {
    hud.update(sim.getSnapshot());
    syncWindowState();
  };

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#231912',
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
    scene: [valleyScene],
  });

  game.scene.start('ValleyScene', { sim, soundscape });

  // Fixed-timestep simulation & HUD tick synced with requestAnimationFrame
  let lastTime = performance.now();
  let hudAccum = 0;
  let gamepadCooldown = 0;

  const syncWindowState = (): void => {
    if (!window.game) return;
    window.game.state = {
      screen: sim.screen,
      score: Math.round(sim.score),
      lives: 1,
      player: { x: Math.round(window.innerWidth * 0.5), y: Math.round(window.innerHeight * 0.5) },
      millennia: Math.round(sim.millennia),
      geneFlow: Math.round(sim.geneFlow),
      divergence: Math.round(sim.divergence),
      speciated: sim.speciated,
      barrierType: sim.barrierType,
      barrierStrength: Number(sim.barrierStrength.toFixed(2)),
      organism: sim.organism,
    };
  };

  const pollGamepad = (dt: number): void => {
    gamepadCooldown -= dt;
    if (gamepadCooldown > 0 || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad) continue;
      const ly = pad.axes[1] ?? 0;
      if (Math.abs(ly) > 0.35 && sim.screen === 'playing') {
        sim.setBarrierStrength(sim.barrierStrength - ly * dt * 0.7);
        hud.update(sim.getSnapshot());
      }
      if (pad.buttons[0]?.pressed) {
        gamepadCooldown = 0.35;
        if (sim.screen === 'title') startGame();
        else triggerReconnection();
      }
    }
  };

  const tick = (now: number): void => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    sim.step(dt);
    pollGamepad(dt);

    hudAccum += dt;
    if (hudAccum >= 0.1) {
      hudAccum = 0;
      hud.update(sim.getSnapshot());
      syncWindowState();
    }

    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && sim.screen === 'title') {
      startGame();
      return;
    }
    if (sim.screen !== 'playing') return;
    if (e.key === '1') selectBarrier('none');
    else if (e.key === '2') selectBarrier('canyon');
    else if (e.key === '3') selectBarrier('river');
    else if (e.key === '4') selectBarrier('sympatric');
    else if (e.key === 'r' || e.key === 'R') triggerReconnection();
    else if (e.key === ' ') {
      e.preventDefault();
      sim.timeScale = sim.timeScale === 1 ? 3 : 1;
      hud.update(sim.getSnapshot());
    }
  });

  // Expose typed window.game handle for deterministic testing & inspection
  window.game = {
    state: {
      screen: sim.screen,
      score: 0,
      lives: 1,
      player: { x: 640, y: 360 },
      millennia: 0,
      geneFlow: 100,
      divergence: 0,
      speciated: false,
      barrierType: 'none',
      barrierStrength: 0,
      organism: 'squirrel',
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      hud.update(sim.getSnapshot());
      syncWindowState();
    },
    pause() {
      sim.paused = true;
      hud.update(sim.getSnapshot());
    },
    resume() {
      sim.paused = false;
      hud.update(sim.getSnapshot());
    },
    startGame,
    setBarrier(type: BarrierType, strength?: number) {
      sim.setBarrier(type, strength);
      hud.update(sim.getSnapshot());
      syncWindowState();
    },
    setClimate(side: ValleySide, climate: ClimateType) {
      sim.setClimate(side, climate);
      hud.update(sim.getSnapshot());
      syncWindowState();
    },
    testReconnection() {
      sim.startReconnectionTest();
      const result = sim.evaluateReconnectionNow();
      hud.update(sim.getSnapshot());
      syncWindowState();
      return result;
    },
  };

  syncWindowState();
}

void bootstrap();

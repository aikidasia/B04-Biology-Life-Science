import Phaser from 'phaser';
import { AudioController } from './audio';
import { HudController } from './hud';
import { ChloroplastScene } from './scenes/ChloroplastScene';
import { ChloroplastSim } from './simulation';
import { GameHandle, StomataState, UpgradeId, WeatherType } from './types';

async function bootstrap(): Promise<void> {
  // Ensure offline OFL fonts are ready before canvas text draws
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading fallback
    }
  }

  const sim = new ChloroplastSim();
  const audio = new AudioController();
  void audio.preload();

  const hud = new HudController(sim, audio);
  const scene = new ChloroplastScene();
  scene.bindSimulation(sim, (ev) => hud.handleAudioEvent(ev));

  const container = document.getElementById('game-container')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#06211c',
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

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Poll HUD & optional hardware gamepad at display cadence
  let prevButtons: boolean[] = [];
  const pollLoop = () => {
    hud.render(sim.getSnapshot());
    pollGamepad();
    requestAnimationFrame(pollLoop);
  };

  function pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;
    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !prevButtons[idx];

    if (sim.screen === 'title' && (justPressed(0) || justPressed(9))) {
      audio.unlockAndStartBgm();
      sim.start();
    } else if (sim.screen === 'playing') {
      if (justPressed(0)) sim.triggerPhotonBoost(); // A
      if (justPressed(1)) sim.triggerRootPump(); // B
      if (justPressed(2)) sim.cycleStomata(); // X
      if (justPressed(3)) sim.triggerRadiantShield(); // Y
      if (justPressed(5)) sim.expandCanopy(); // RB
    }
    prevButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  // Expose deterministic window.game handle for playtesting and inspection
  const handle: GameHandle = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      hud.render(sim.getSnapshot());
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    start() {
      sim.start();
      hud.render(sim.getSnapshot());
    },
    restart() {
      sim.restart();
      hud.render(sim.getSnapshot());
    },
    setStomata(state: StomataState) {
      sim.setStomata(state);
      hud.render(sim.getSnapshot());
    },
    triggerPhotonBoost() {
      const ok = sim.triggerPhotonBoost();
      hud.render(sim.getSnapshot());
      return ok;
    },
    triggerRootPump() {
      const ok = sim.triggerRootPump();
      hud.render(sim.getSnapshot());
      return ok;
    },
    triggerRadiantShield() {
      const ok = sim.triggerRadiantShield();
      hud.render(sim.getSnapshot());
      return ok;
    },
    buyUpgrade(id: UpgradeId) {
      const ok = sim.buyUpgrade(id);
      hud.render(sim.getSnapshot());
      return ok;
    },
    expandCanopy() {
      const ok = sim.expandCanopy();
      hud.render(sim.getSnapshot());
      return ok;
    },
    setWeather(weather: WeatherType, duration = 12) {
      sim.setWeather(weather, duration);
      hud.render(sim.getSnapshot());
    },
  };

  window.game = handle;
  hud.render(sim.getSnapshot());
  requestAnimationFrame(pollLoop);
}

void bootstrap();

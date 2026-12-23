import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { IslandScene } from './scenes/IslandScene';
import { EcologySimulation } from './simulation';
import { ScenarioId, SpeciesId } from './types';
import { GameUI } from './ui';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as {
    _hwRepeatPatched?: boolean;
    run?: (ctx: unknown, go: unknown, el: unknown) => void;
    frame?: {
      source?: { glTexture?: { wrapS: number; wrapT: number } };
      u0: number;
      v0: number;
      u1: number;
      v1: number;
    };
    uvMatrix?: { quad: number[] };
  } | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const audio = createAudio({
    bgmVolume: 0.38,
    sfxVolume: 0.65,
    muteStorageKey: 'volcanic_succession_muted',
  });

  // Preload audio tracks asynchronously (won't block initial frame)
  void audio.load({
    bgm: 'assets/audio/ambient_woodland.mp3',
    seed: 'assets/audio/sfx_seed.wav',
    reject: 'assets/audio/sfx_reject.wav',
    milestone: 'assets/audio/sfx_milestone.wav',
    thunder: 'assets/audio/sfx_thunder.wav',
    rain: 'assets/audio/sfx_rain.wav',
    click: 'assets/audio/sfx_click.wav',
    beetle: 'assets/audio/sfx_beetle.wav',
  });

  const scene = new IslandScene();
  let ui!: GameUI;

  const sim = new EcologySimulation({
    onStageChange: () => {
      scene.onStageMilestone();
    },
    onEventStart: (kind, _msg, colIndex) => {
      scene.onEventTriggered(kind, colIndex);
    },
    onComplete: (snap) => {
      scene.onStageMilestone();
      ui.showSummary(snap);
    },
  });

  ui = new GameUI({
    onStartScenario: (scenario: ScenarioId) => {
      scene.startScenario(scenario);
    },
    onSelectSpecies: (species: SpeciesId) => {
      sim.selectedSpecies = species;
      audio.unlock();
      audio.playSfx('click', { volume: 0.45 });
      scene.syncUI();
    },
    onSetSpeed: (speed: number) => {
      sim.speed = speed;
      audio.unlock();
      audio.playSfx('click', { volume: 0.45 });
      scene.syncUI();
    },
    onToggleMute: () => {
      audio.unlock();
      audio.toggleMute();
      return audio.isMuted();
    },
    onOpenScenarios: () => {
      sim.screen = 'title';
      ui.showTitle();
      audio.playSfx('click', { volume: 0.45 });
    },
    onContinueObserving: () => {
      sim.speed = 1;
      scene.syncUI();
    },
  });

  scene.attachRuntime(sim, ui, audio);

  const container = document.getElementById('game-container')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2c6882',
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
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return sim.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        sim.step(dt);
      }
      scene.syncUI();
    },
    pause() {
      sim.speed = 0;
      scene.syncUI();
    },
    resume() {
      if (sim.speed === 0) sim.speed = 1;
      scene.syncUI();
    },
    startScenario(id: ScenarioId) {
      scene.startScenario(id);
    },
    setSpeed(mult: number) {
      sim.speed = mult;
      scene.syncUI();
    },
    selectSpecies(id: SpeciesId) {
      sim.selectedSpecies = id;
      scene.syncUI();
    },
    disperseAtNorm(xNorm: number, species?: SpeciesId) {
      const res = sim.disperseAt(xNorm, species);
      scene.syncUI();
      return res.ok;
    },
    triggerEvent(kind: 'rain' | 'ash' | 'beetle' | 'fire') {
      sim.triggerEvent(kind);
      scene.syncUI();
    },
  };
}

void boot();

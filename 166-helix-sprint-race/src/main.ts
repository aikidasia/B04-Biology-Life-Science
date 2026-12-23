import Phaser from 'phaser';
import { TRACKS } from './config';
import { BootScene } from './scenes/BootScene';
import { LabScene } from './scenes/LabScene';
import { MitosisScene } from './scenes/MitosisScene';
import { RaceScene } from './scenes/RaceScene';
import { TitleScene } from './scenes/TitleScene';
import { BaseLetter } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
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

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#060818',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    powerPreference: 'high-performance',
  },
  callbacks: {
    postBoot: enableTileSpriteHardwareRepeat,
  },
  scene: [BootScene, TitleScene, RaceScene, MitosisScene, LabScene],
};

const phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.events.once(Phaser.Core.Events.READY, () => {
  const canvas = phaserGame.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

// Expose typed window.game handle for deterministic playtesting & inspection
window.game = {
  state: {
    screen: 'title',
    score: 0,
    lives: 3,
    trackId: 1,
    combo: 0,
    progress: 0,
    elapsedMs: 0,
    mitosisRemainingSec: TRACKS[0].mitosisLimitSec,
    pulseCharge: 0,
    atpCredits: 0,
    player: { x: 0, y: 0, speed: 0, surgeActive: false, echoCount: 0 },
  },
  sim(seconds: number): void {
    const race = phaserGame.scene.getScene('RaceScene') as RaceScene | null;
    if (race && phaserGame.scene.isActive('RaceScene')) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        race.stepSimulation(dt);
      }
    }
  },
  pause(): void {
    const race = phaserGame.scene.getScene('RaceScene') as RaceScene | null;
    if (race && phaserGame.scene.isActive('RaceScene')) {
      race.togglePause();
    }
  },
  resume(): void {
    const race = phaserGame.scene.getScene('RaceScene') as RaceScene | null;
    if (race && phaserGame.scene.isActive('RaceScene')) {
      race.togglePause();
    }
  },
  triggerBase(base: BaseLetter): void {
    const race = phaserGame.scene.getScene('RaceScene') as RaceScene | null;
    if (race && phaserGame.scene.isActive('RaceScene')) {
      race.handleBaseInput(base);
    }
  },
  triggerStitch(): void {
    const race = phaserGame.scene.getScene('RaceScene') as RaceScene | null;
    if (race && phaserGame.scene.isActive('RaceScene')) {
      race.handleStitchInput();
    }
  },
  triggerPulse(): void {
    const race = phaserGame.scene.getScene('RaceScene') as RaceScene | null;
    if (race && phaserGame.scene.isActive('RaceScene')) {
      race.handlePulseInput();
    }
  },
};

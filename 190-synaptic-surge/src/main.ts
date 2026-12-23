import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { STAGES } from './levels';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => unknown } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame?: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: { source?: { glTexture?: { wrapS?: number; wrapT?: number } }; u0: number; v0: number; u1: number; v1: number };
        uvMatrix?: { quad: number[] };
      }
    | undefined;
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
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
      f &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix?.quad) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

// Initialize window.game immediately so automated playtests see a valid handle during boot
window.game = {
  state: {
    screen: 'title',
    score: 0,
    lives: 1,
    stage: 0,
    stageName: STAGES[0].name,
    burnDamage: 0,
    reactionMs: 0,
    energy: 100,
    speed: 0,
    chain: 0,
    blocked: false,
    shielded: false,
    adrenalineTime: 0,
    player: { x: 0, y: 0, lane: 1 },
  },
  sim: () => {},
  pause: () => {},
  resume: () => {},
};

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#040814',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  callbacks: {
    postBoot: (game) => {
      enableTileSpriteHardwareRepeat(game);
      if (game.canvas) {
        game.canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    },
  },
  scene: [BootScene, TitleScene, GameScene],
};

new Phaser.Game(config);

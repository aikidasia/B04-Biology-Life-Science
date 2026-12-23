import Phaser from 'phaser';
import { COLORS } from '../config';

export class BootScene extends Phaser.Scene {
  private fontsReady = false;
  private assetsLoaded = false;
  private startedNext = false;

  constructor() {
    super({ key: 'BootScene' });
  }

  public init(): void {
    this.fontsReady = false;
    this.assetsLoaded = false;
    this.startedNext = false;
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(COLORS.bgDeep);

    const barW = Math.min(320, width * 0.65);
    const barH = 10;
    const cx = width * 0.5;
    const cy = height * 0.5;

    const frame = this.add.rectangle(cx, cy, barW + 8, barH + 8, 0x071524, 0.95);
    frame.setStrokeStyle(1.5, COLORS.teal, 0.7);
    const fill = this.add.rectangle(cx - barW * 0.5, cy, 4, barH, COLORS.teal, 1).setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      fill.width = Math.max(4, barW * val);
    });

    // Backgrounds & sprites
    this.load.image('cytoplasm_bg', 'assets/backgrounds/cytoplasm_bg.png');
    this.load.image('phospholipid_tile', 'assets/sprites/phospholipid_tile.png');
    this.load.spritesheet('pump_states', 'assets/sprites/pump_states_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('leak_channel_na', 'assets/sprites/leak_channel_na.png');
    this.load.image('leak_channel_k', 'assets/sprites/leak_channel_k.png');
    this.load.image('ion_na', 'assets/sprites/ion_na.png');
    this.load.image('ion_k', 'assets/sprites/ion_k.png');
    this.load.image('atp_molecule', 'assets/sprites/atp_molecule.png');

    // Audio
    this.load.audio('bgm_molecular', 'assets/audio/bgm_molecular.mp3');
    this.load.audio('sfx_bind_na', 'assets/audio/sfx_bind_na.wav');
    this.load.audio('sfx_bind_k', 'assets/audio/sfx_bind_k.wav');
    this.load.audio('sfx_atp_snap', 'assets/audio/sfx_atp_snap.wav');
    this.load.audio('sfx_flip', 'assets/audio/sfx_flip.wav');
    this.load.audio('sfx_surge', 'assets/audio/sfx_surge.wav');
    this.load.audio('sfx_crackle', 'assets/audio/sfx_crackle.wav');
    this.load.audio('sfx_round_clear', 'assets/audio/sfx_round_clear.wav');
    this.load.audio('sfx_gameover', 'assets/audio/sfx_gameover.wav');
    this.load.audio('sfx_shield', 'assets/audio/sfx_shield.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');

    // Explicitly load offline @font-face fonts so frame 1 of Title Screen uses custom typography
    const fontLoads = document.fonts
      ? Promise.all([
          document.fonts.load('700 32px ChakraPetch'),
          document.fonts.load('400 16px ChakraPetch'),
          document.fonts.load('700 20px SpaceMono'),
          document.fonts.ready,
        ])
      : Promise.resolve();

    Promise.race([
      fontLoads,
      new Promise<void>((resolve) => setTimeout(resolve, 1200)),
    ]).then(() => {
      this.fontsReady = true;
      this.tryAdvance();
    });
  }

  public create(): void {
    this.assetsLoaded = true;
    this.tryAdvance();
  }

  private tryAdvance(): void {
    if (this.startedNext || !this.assetsLoaded || !this.fontsReady) return;
    this.startedNext = true;
    this.scene.start('GameScene');
  }
}

import Phaser from 'phaser';
import { sound } from '../audio';
import { PALETTE } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(PALETTE.bgDark);

    const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 18, 0x452035)
      .setStrokeStyle(3, 0xffc845);
    const barFill = this.add.rectangle(width / 2 - 134, height / 2 + 24, 4, 12, 0x38bdf8)
      .setOrigin(0, 0.5);
    const label = this.add.text(width / 2, height / 2 - 14, 'LOADING ENZYME EXPRESS...', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '18px',
      color: '#fff6e8',
    }).setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, 268 * val);
    });
    this.load.once('complete', () => {
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    // Backgrounds & belt
    this.load.image('bg_lab', 'assets/backgrounds/digestive_lab_bg.png');
    this.load.image('belt_tile', 'assets/backgrounds/conveyor_belt_single.png');

    // Food state sheets
    this.load.spritesheet('food_starch', 'assets/sprites/food_starch_states_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('food_protein', 'assets/sprites/food_protein_states_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('food_fat', 'assets/sprites/food_fat_states_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });

    // Organ stations
    this.load.image('station_mouth', 'assets/sprites/station_mouth.png');
    this.load.image('station_stomach', 'assets/sprites/station_stomach.png');
    this.load.image('station_liver', 'assets/sprites/station_liver.png');
    this.load.image('station_pancreas', 'assets/sprites/station_pancreas.png');
    this.load.image('villi_static', 'assets/sprites/villi_cluster.png');
    this.load.image('colon_reclaimer', 'assets/sprites/colon_reclaimer.png');

    // Waving velvet villi spritesheet (8x4, 25 frames, 512x512 each)
    this.load.spritesheet('villi_wave', 'assets/sprites/villi_wave_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Kick off WebAudio track loading in parallel
    void sound.preload();
  }

  public create(): void {
    if (!this.anims.exists('villi_sway')) {
      this.anims.create({
        key: 'villi_sway',
        frames: this.anims.generateFrameNumbers('villi_wave', { start: 0, end: 20 }),
        frameRate: 10,
        repeat: -1,
        yoyo: true,
      });
    }

    const startNext = (): void => {
      this.scene.start('GameScene');
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startNext).catch(startNext);
    } else {
      startNext();
    }
  }
}

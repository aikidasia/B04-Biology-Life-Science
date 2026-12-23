import Phaser from 'phaser';
import { sound } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    // Backgrounds
    this.load.image('neural_bg', 'assets/backgrounds/neural_bg.png');
    this.load.image('neural_mid', 'assets/backgrounds/neural_mid.png');

    // Core sprites
    this.load.image('spark_player', 'assets/sprites/spark_player.png');
    this.load.spritesheet('spark_player_anim', 'assets/sprites/spark_player_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('myelin_node', 'assets/sprites/myelin_node.png');
    this.load.image('synapse_gold', 'assets/sprites/synapse_gold.png');
    this.load.image('synapse_inhibitory', 'assets/sprites/synapse_inhibitory.png');

    // Hazards
    this.load.image('hazard_ion_blockade', 'assets/sprites/hazard_ion_blockade.png');
    this.load.image('hazard_tempest', 'assets/sprites/hazard_tempest.png');
    this.load.image('hazard_neurotoxin', 'assets/sprites/hazard_neurotoxin.png');

    // Power-ups 4x1 sheet (frames 0=ATP, 1=Shield, 2=Adrenaline)
    this.load.spritesheet('powerups_sheet', 'assets/sprites/powerups_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    this.createParticleTextures();

    if (!this.anims.exists('spark_zip')) {
      this.anims.create({
        key: 'spark_zip',
        frames: this.anims.generateFrameNumbers('spark_player_anim', { start: 0, end: 23 }),
        frameRate: 14,
        repeat: -1,
      });
    }

    // Start audio preload in background
    void sound.preload();

    // Force-load both ChakraPetch weights so TitleScene renders in ChakraPetch on frame 1
    const fontsReady =
      typeof document !== 'undefined' && document.fonts
        ? Promise.all([
            document.fonts.load('400 16px "ChakraPetch"'),
            document.fonts.load('700 32px "ChakraPetch"'),
          ]).then(() => document.fonts.ready)
        : Promise.resolve();

    fontsReady.then(() => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('TitleScene');
      }
    });
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('pt_spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 10);
      g.fillStyle(0x66f3ff, 0.55);
      g.fillCircle(16, 16, 15);
      g.generateTexture('pt_spark', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('pt_ring')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.lineStyle(4, 0xffffff, 1);
      g.strokeCircle(32, 32, 26);
      g.generateTexture('pt_ring', 64, 64);
      g.destroy();
    }
  }
}

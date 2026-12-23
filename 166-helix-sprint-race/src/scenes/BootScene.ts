import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { FONT_DISPLAY } from '../config';
import { hydrateSave } from '../storage';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(340, width * 0.65);
    const barX = width * 0.5 - barW * 0.5;
    const barY = height * 0.54;

    const bgRect = this.add.rectangle(width * 0.5, height * 0.5, width, height, 0x060818);
    const label = this.add
      .text(width * 0.5, height * 0.45, 'INITIALIZING HELIX SPRINT...', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        color: '#1ce8ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const frame = this.add.rectangle(width * 0.5, barY, barW + 6, 16, 0x0e1838).setStrokeStyle(2, 0x1ce8ff, 0.8);
    const fill = this.add.rectangle(barX, barY, 0, 10, 0x22f58a).setOrigin(0, 0.5);

    this.load.on('progress', (value: number) => {
      fill.width = barW * value;
    });

    this.load.on('complete', () => {
      bgRect.destroy();
      label.destroy();
      frame.destroy();
      fill.destroy();
    });

    // Backgrounds
    this.load.image('bio_bg', 'assets/backgrounds/bio_bg.png');
    this.load.image('bio_mid_parallax', 'assets/backgrounds/bio_mid_parallax.png');

    // Static sprites
    this.load.image('polymerase_cart', 'assets/sprites/polymerase_cart.png');
    this.load.image('helicase_unzipper', 'assets/sprites/helicase_unzipper.png');
    this.load.image('proofreader_drone', 'assets/sprites/proofreader_drone.png');
    this.load.image('uv_hazard', 'assets/sprites/uv_hazard.png');

    // Item state sheets
    this.load.spritesheet('powerup_orbs', 'assets/sprites/powerup_orbs_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('mitosis_cell', 'assets/sprites/mitosis_cell_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Animated spritesheets (4096x2048 -> 8x4 of 512x512 cells)
    this.load.spritesheet('polymerase_cart_anim', 'assets/sprites/polymerase_cart_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('helicase_unzipper_anim', 'assets/sprites/helicase_unzipper_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  async create(): Promise<void> {
    // Create reusable glow particle texture safely
    if (!this.textures.exists('glow_dot')) {
      const canvasTex = this.textures.createCanvas('glow_dot', 32, 32);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(255,255,255,0.65)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        canvasTex.refresh();
      }
    }

    // Register smooth looping animations using clean middle sub-ranges
    if (!this.anims.exists('cart_cruise')) {
      this.anims.create({
        key: 'cart_cruise',
        frames: this.anims.generateFrameNumbers('polymerase_cart_anim', { start: 2, end: 15 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    if (!this.anims.exists('helicase_spin')) {
      this.anims.create({
        key: 'helicase_spin',
        frames: this.anims.generateFrameNumbers('helicase_unzipper_anim', { start: 2, end: 15 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    // Wait for fonts & hydrate persistent storage + audio preload
    await Promise.all([
      document.fonts?.ready?.catch(() => undefined),
      hydrateSave(),
      gameAudio.init().catch(() => undefined),
    ]);

    this.scene.start('TitleScene');
  }
}

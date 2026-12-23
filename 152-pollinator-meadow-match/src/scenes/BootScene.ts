import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#1f3322');

    const barW = Math.min(340, width * 0.65);
    const barH = 16;
    const barBg = this.add.rectangle(width / 2, height / 2 + 12, barW, barH, 0x2e4a31).setStrokeStyle(2, 0xd4b36a);
    const barFill = this.add.rectangle(width / 2 - barW / 2 + 3, height / 2 + 12, 4, barH - 6, 0xf6c445).setOrigin(0, 0.5);
    const label = this.add
      .text(width / 2, height / 2 - 22, 'Preparing the Spring Greenhouse...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#f7efd8',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, (barW - 6) * val);
    });
    this.load.on('complete', () => {
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    // Background
    this.load.image('bg_meadow', 'assets/backgrounds/meadow_orchard.png');

    // Pollinators
    this.load.image('bee', 'assets/sprites/bee.png');
    this.load.image('hummingbird', 'assets/sprites/hummingbird.png');
    this.load.image('moth', 'assets/sprites/moth.png');
    this.load.image('bat', 'assets/sprites/bat.png');

    // Flowers
    this.load.image('flower_bee', 'assets/sprites/flower_bee.png');
    this.load.image('flower_hummingbird', 'assets/sprites/flower_hummingbird.png');
    this.load.image('flower_moth', 'assets/sprites/flower_moth.png');
    this.load.image('flower_bat', 'assets/sprites/flower_bat.png');

    // Fruits
    this.load.image('fruit_orchard', 'assets/sprites/fruit_orchard.png');
    this.load.image('fruit_rare', 'assets/sprites/fruit_rare.png');

    // Helpers, Pests, Defenses
    this.load.image('ladybug', 'assets/sprites/ladybug.png');
    this.load.image('aphid', 'assets/sprites/aphid.png');
    this.load.image('beetle', 'assets/sprites/beetle.png');
    this.load.image('shrub', 'assets/sprites/shrub.png');
    this.load.image('amber_trap', 'assets/sprites/amber_trap.png');

    // Audio
    this.load.audio('bgm_meadow', 'assets/audio/meadow_theme.mp3');
    this.load.audio('sfx_pollen', 'assets/audio/sfx_pollen.wav');
    this.load.audio('sfx_fertilize', 'assets/audio/sfx_fertilize.wav');
    this.load.audio('sfx_bloom', 'assets/audio/sfx_bloom.wav');
    this.load.audio('sfx_nudge', 'assets/audio/sfx_nudge.wav');
    this.load.audio('sfx_glass', 'assets/audio/sfx_glass.wav');
    this.load.audio('sfx_smoke', 'assets/audio/sfx_smoke.wav');
    this.load.audio('sfx_ladybug', 'assets/audio/sfx_ladybug.wav');
    this.load.audio('sfx_wind', 'assets/audio/sfx_wind.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  public create(): void {
    this.createParticleTextures();

    const startMeadow = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('MeadowScene');
      }
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]).then(startMeadow);
    } else {
      startMeadow();
    }
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('pollen_mote')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffe169, 0.35);
      g.fillCircle(8, 8, 8);
      g.fillStyle(0xfff4b0, 1);
      g.fillCircle(8, 8, 4);
      g.generateTexture('pollen_mote', 16, 16);
      g.destroy();
    }

    if (!this.textures.exists('smoke_puff')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xd9f2dd, 0.45);
      g.fillCircle(16, 16, 15);
      g.fillStyle(0xf1faee, 0.35);
      g.fillCircle(14, 14, 9);
      g.generateTexture('smoke_puff', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('rain_drop')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xb8e0ff, 0.8);
      g.fillRoundedRect(0, 0, 3, 14, 1.5);
      g.generateTexture('rain_drop', 4, 16);
      g.destroy();
    }
  }
}

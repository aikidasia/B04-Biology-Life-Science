import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    const bg = this.add.rectangle(cx, cy, width, height, 0x10202d);
    const barBg = this.add.rectangle(cx, cy + 28, 280, 16, 0x1c384a).setStrokeStyle(2, 0xff8c69);
    const barFill = this.add.rectangle(cx - 136, cy + 28, 0, 10, 0xffd166).setOrigin(0, 0.5);
    const label = this.add
      .text(cx, cy - 12, 'LOADING NEPHRON...', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '20px',
        color: '#fce4d6',
      })
      .setOrigin(0.5);

    this.load.on('progress', (v: number) => {
      barFill.width = 272 * v;
    });

    this.load.once('complete', () => {
      bg.destroy();
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    // Background & Sprites
    this.load.image('nephron_bg', 'assets/backgrounds/nephron_bg.png');
    this.load.image('glomerulus', 'assets/sprites/glomerulus.png');

    this.load.spritesheet('molecules', 'assets/sprites/molecules_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('pumps', 'assets/sprites/pump_states_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('hazards', 'assets/sprites/hazards_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('aquaporins', 'assets/sprites/aquaporin_states_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('powerups', 'assets/sprites/powerups_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio
    this.load.audio('bgm_nephron', 'assets/audio/bgm_nephron.mp3');
    this.load.audio('sfx_reclaim', 'assets/audio/sfx_reclaim.wav');
    this.load.audio('sfx_water', 'assets/audio/sfx_water.wav');
    this.load.audio('sfx_adh', 'assets/audio/sfx_adh.wav');
    this.load.audio('sfx_pump_toggle', 'assets/audio/sfx_pump_toggle.wav');
    this.load.audio('sfx_acid_hit', 'assets/audio/sfx_acid_hit.wav');
    this.load.audio('sfx_valve_seal', 'assets/audio/sfx_valve_seal.wav');
    this.load.audio('sfx_urea_leak', 'assets/audio/sfx_urea_leak.wav');
    this.load.audio('sfx_surge_alarm', 'assets/audio/sfx_surge_alarm.wav');
    this.load.audio('sfx_powerup', 'assets/audio/sfx_powerup.wav');
    this.load.audio('sfx_ui_click', 'assets/audio/sfx_ui_click.wav');
    this.load.audio('sfx_wave_clear', 'assets/audio/sfx_wave_clear.wav');
  }

  public create(): void {
    const startMain = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('GameScene');
      }
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]).then(startMain);
    } else {
      startMain();
    }
  }
}

import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Backgrounds & textures
    this.load.image('forest_bg', 'assets/backgrounds/redwood_forest_bg.png');
    this.load.image('trunk_bark', 'assets/backgrounds/trunk_bark_tile.png');

    // Sprites & state sheets
    this.load.spritesheet('guard_cells', 'assets/sprites/guard_cell_sheet_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('beetle_pest', 'assets/sprites/beetle_pest.png');
    this.load.image('aphid_pest', 'assets/sprites/aphid_pest.png');
    this.load.image('water_droplet', 'assets/sprites/water_droplet.png');
    this.load.image('sugar_drop', 'assets/sprites/sugar_drop.png');
    this.load.image('mineral_crystal', 'assets/sprites/mineral_crystal.png');
    this.load.image('redwood_canopy', 'assets/sprites/redwood_canopy.png');
    this.load.image('redwood_roots', 'assets/sprites/redwood_roots.png');

    // Audio
    this.load.audio('forest_bgm', 'assets/audio/forest_bgm.mp3');
    this.load.audio('guard_open', 'assets/audio/guard_open.wav');
    this.load.audio('guard_close', 'assets/audio/guard_close.wav');
    this.load.audio('sugar_chime', 'assets/audio/sugar_chime.wav');
    this.load.audio('pest_squish', 'assets/audio/pest_squish.wav');
    this.load.audio('bubble_warn', 'assets/audio/bubble_warn.wav');
    this.load.audio('embolism_pop', 'assets/audio/embolism_pop.wav');
    this.load.audio('pulse_whoosh', 'assets/audio/pulse_whoosh.wav');
    this.load.audio('mineral_pickup', 'assets/audio/mineral_pickup.wav');
    this.load.audio('season_shift', 'assets/audio/season_shift.wav');
  }

  create(): void {
    const startNext = () => {
      this.scene.start('GameScene');
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]).then(startNext);
    } else {
      startNext();
    }
  }
}

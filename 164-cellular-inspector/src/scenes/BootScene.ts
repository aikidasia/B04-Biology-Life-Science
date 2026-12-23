import Phaser from 'phaser';
import { labAudio } from '../audio';
import { hydrateRecord } from '../storage';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this.load.image('microscope_bg', 'assets/backgrounds/microscope_bg.png');
    this.load.image('cell_healthy', 'assets/sprites/cell_healthy.png');
    this.load.image('cell_damaged', 'assets/sprites/cell_damaged.png');
    this.load.image('chromatid_healthy', 'assets/sprites/chromatid_healthy.png');
    this.load.image('chromatid_damaged', 'assets/sprites/chromatid_damaged.png');
    this.load.image('chromatid_half', 'assets/sprites/chromatid_half.png');
    this.load.image('centrosome', 'assets/sprites/centrosome.png');
    this.load.image('fibroblast', 'assets/sprites/fibroblast.png');
  }

  create(): void {
    void labAudio.preloadBgm();
    const waitFonts = document.fonts?.ready
      ? Promise.race([
          document.fonts.ready,
          new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
        ])
      : Promise.resolve();

    void Promise.all([waitFonts, hydrateRecord()]).then(() => {
      if (this.scene && this.scene.isActive('BootScene')) {
        this.scene.start('TitleScene');
      }
    });
  }
}

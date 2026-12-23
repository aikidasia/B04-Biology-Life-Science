import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x07222b);
    const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 18, 0x0e3b49).setStrokeStyle(2, 0x38bdf8);
    const barFill = this.add.rectangle(width / 2 - 136, height / 2 + 24, 0, 12, 0x52e067).setOrigin(0, 0.5);
    const label = this.add
      .text(width / 2, height / 2 - 12, 'Warming up Ribosome...', {
        fontFamily: 'sans-serif',
        fontSize: '20px',
        color: '#a5f3fc',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = 272 * val;
    });

    this.load.on('complete', () => {
      bg.destroy();
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    // Visual assets
    this.load.image('cytoplasm_bg', 'assets/backgrounds/cytoplasm_kitchen.png');
    this.load.image('chef_ribosome', 'assets/sprites/chef_ribosome.png');
    this.load.image('ribosome_counter', 'assets/sprites/ribosome_counter.png');
    this.load.image('trna_carrier', 'assets/sprites/trna_carrier.png');
    this.load.image('cooling_vent', 'assets/sprites/cooling_vent.png');
    this.load.image('recycle_enzyme', 'assets/sprites/recycle_enzyme.png');

    // Audio assets
    this.load.audio('kitchen_bgm', 'assets/audio/kitchen_bgm.mp3');
    this.load.audio('sfx_base_click', 'assets/audio/sfx_base_click.wav');
    this.load.audio('sfx_wheel_tick', 'assets/audio/sfx_wheel_tick.wav');
    this.load.audio('sfx_bead_snap', 'assets/audio/sfx_bead_snap.wav');
    this.load.audio('sfx_mistake', 'assets/audio/sfx_mistake.wav');
    this.load.audio('sfx_order_bell', 'assets/audio/sfx_order_bell.wav');
    this.load.audio('sfx_cool_vent', 'assets/audio/sfx_cool_vent.wav');
    this.load.audio('sfx_recycle', 'assets/audio/sfx_recycle.wav');
    this.load.audio('sfx_alert', 'assets/audio/sfx_alert.wav');
  }

  public async create(): Promise<void> {
    let saveData: SaveData | null = null;
    try {
      const fontLoads = document.fonts
        ? Promise.all([
            document.fonts.load('400 32px LilitaOne'),
            document.fonts.load('400 16px VarelaRound'),
            document.fonts.load('700 16px SpaceMono'),
            document.fonts.ready,
          ])
        : Promise.resolve();
      await Promise.race([fontLoads, new Promise((resolve) => setTimeout(resolve, 900))]);
      saveData = await loadSaveData();
    } catch {
      saveData = null;
    }

    if (saveData) {
      this.registry.set('saveData', saveData);
    }

    this.scene.start('TitleScene');
  }
}

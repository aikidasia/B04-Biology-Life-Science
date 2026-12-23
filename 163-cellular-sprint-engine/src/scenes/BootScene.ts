import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { soundManager } from '../audio';
import { SaveData } from '../types';

export interface BootRegistryData {
  save: SaveData;
  hasSprinterAnim: boolean;
  sprinterAnimMeta?: {
    fps: number;
    frameCount: number;
    originX: number;
    originY: number;
    contentHeight: number;
  };
}

export class BootScene extends Phaser.Scene {
  private hasSprinterAnim = false;
  private sprinterAnimMeta: BootRegistryData['sprinterAnimMeta'] = undefined;

  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x16040b);
    bg.setOrigin(0.5);

    const barW = Math.min(360, width * 0.65);
    const barBg = this.add.rectangle(width / 2, height / 2 + 24, barW, 14, 0x360d1c).setStrokeStyle(2, 0xf5c542);
    const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2 + 24, 4, 10, 0xf5c542).setOrigin(0, 0.5);
    const label = this.add
      .text(width / 2, height / 2 - 12, 'INITIALIZING CELLULAR ENGINE...', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#f9d76e',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, (barW - 4) * val);
    });
    this.load.on('complete', () => {
      label.setText('READY');
    });

    // Core raster backgrounds & sprites
    this.load.image('cell_engine_bg', 'assets/backgrounds/cell_engine_bg.png');
    this.load.image('track_stadium_bg', 'assets/backgrounds/track_stadium_bg.png');
    this.load.image('atp_turbine', 'assets/sprites/atp_turbine.png');
    this.load.image('krebs_rotor', 'assets/sprites/krebs_rotor.png');
    this.load.image('fermentation_chamber', 'assets/sprites/fermentation_chamber.png');
    this.load.image('valve_control', 'assets/sprites/valve_control.png');
    this.load.image('sprinter_runner', 'assets/sprites/sprinter_runner.png');

    // Load animated sprinter pack & animation metadata
    this.load.pack('sprinter_run_pack', 'assets/sprinter_run/pack.json');
    this.load.json('sprinter_anim_json', 'assets/sprinter_run/animation.json');
  }

  async create(): Promise<void> {
    soundManager.init();

    // Wait for custom ChakraPetch font to be ready before rendering canvas text
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed with fallback font
    }

    const animJson = this.cache.json.get('sprinter_anim_json');
    if (animJson && typeof animJson === 'object' && this.textures.exists('sprinter_run__f000')) {
      if (!this.anims.exists('sprinter_run')) {
        this.anims.fromJSON(animJson);
      }
      const originArr = Array.isArray(animJson.origin) ? animJson.origin : [0.5, 0.9922];
      const box = Array.isArray(animJson.contentBox) ? animJson.contentBox : [0, 0, 512, 270];
      const contentH = Math.max(120, (box[3] ?? 270) - (box[1] ?? 0));
      this.hasSprinterAnim = this.anims.exists('sprinter_run');
      this.sprinterAnimMeta = {
        fps: animJson.anims?.[0]?.frameRate ?? 10,
        frameCount: animJson.anims?.[0]?.frames?.length ?? 10,
        originX: originArr[0] ?? 0.5,
        originY: originArr[1] ?? 0.9922,
        contentHeight: contentH,
      };
    }

    const save = await loadSaveData();
    const bootData: BootRegistryData = {
      save,
      hasSprinterAnim: this.hasSprinterAnim,
      sprinterAnimMeta: this.sprinterAnimMeta,
    };
    this.registry.set('bootData', bootData);
    this.scene.start('EngineScene');
  }
}

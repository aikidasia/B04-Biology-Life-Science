import Phaser from 'phaser';
import { NUM_PLOTS } from '../config';
import { FarmSimulation } from '../simulation';
import { CropType } from '../types';

interface LayoutMetrics {
  width: number;
  height: number;
  groundY: number;
  pondStartX: number;
  pondWidth: number;
  pondWaterTopY: number;
  pondBedY: number;
  farmStartX: number;
  farmWidth: number;
  plotWidth: number;
  plotGap: number;
  soilTopY: number;
  soilHeight: number;
}

interface FishVisual {
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  baseDepthFrac: number;
  phase: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: number;
  kind: 'n2' | 'nitrate' | 'runoff' | 'bubble' | 'decay' | 'water' | 'rain';
}

export class FarmScene extends Phaser.Scene {
  private sim!: FarmSimulation;
  private layout!: LayoutMetrics;

  private skyImage!: Phaser.GameObjects.Image;
  private barnImage!: Phaser.GameObjects.Image;
  private soilTile!: Phaser.GameObjects.TileSprite;
  private wetlandSprite!: Phaser.GameObjects.Image;

  private backdropGfx!: Phaser.GameObjects.Graphics;
  private soilOverlayGfx!: Phaser.GameObjects.Graphics;
  private pondGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;

  private cropSprites: Phaser.GameObjects.Sprite[] = [];
  private pestSprites: Phaser.GameObjects.Sprite[] = [];
  private plotHitZones: Phaser.GameObjects.Zone[] = [];
  private plotLabels: Phaser.GameObjects.Text[] = [];
  private pondLabel!: Phaser.GameObjects.Text;
  private bufferLabel!: Phaser.GameObjects.Text;

  private fishVisuals: FishVisual[] = [];
  private particles: FloatingParticle[] = [];

  private hoveredPlotId = -1;
  private animTime = 0;
  private hudSyncTimer = 0;
  private uiSyncCallback?: () => void;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'FarmScene' });
  }

  public attachSimulation(sim: FarmSimulation, onHudTick: () => void): void {
    this.sim = sim;
    this.uiSyncCallback = onHudTick;
  }

  public preload(): void {
    this.load.image('pastoral_sky', 'assets/backgrounds/pastoral_sky.png');
    this.load.image('soil_cutaway', 'assets/backgrounds/soil_cutaway.png');
    this.load.image('barn', 'assets/sprites/barn.png');
    this.load.image('wetland_reeds', 'assets/sprites/wetland_reeds.png');

    this.load.spritesheet('clover_stages', 'assets/sprites/clover_stages_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('wheat_stages', 'assets/sprites/wheat_stages_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('marigold_stages', 'assets/sprites/marigold_stages_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('fish_swim', 'assets/sprites/fish_swim_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('pest_fly', 'assets/sprites/pest_fly_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    this.hoveredPlotId = -1;
    this.particles = [];
    this.cropSprites = [];
    this.pestSprites = [];
    this.plotHitZones = [];
    this.plotLabels = [];
    this.fishVisuals = [];

    // Animations (guard against duplicate creation across restarts)
    if (!this.anims.exists('fish_swim_loop')) {
      this.anims.create({
        key: 'fish_swim_loop',
        frames: this.anims.generateFrameNumbers('fish_swim', { start: 0, end: 24 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    if (!this.anims.exists('pest_fly_loop')) {
      this.anims.create({
        key: 'pest_fly_loop',
        frames: this.anims.generateFrameNumbers('pest_fly', { start: 6, end: 18 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    // 1. Sky & Barn
    this.skyImage = this.add.image(0, 0, 'pastoral_sky').setOrigin(0.5, 0).setDepth(0);
    this.barnImage = this.add.image(0, 0, 'barn').setOrigin(0, 1).setDepth(3);

    // 2. Cutaway soil & pond graphics layers
    this.soilTile = this.add
      .tileSprite(0, 0, 800, 300, 'soil_cutaway')
      .setOrigin(0, 0)
      .setDepth(4);
    this.backdropGfx = this.add.graphics().setDepth(5);
    this.soilOverlayGfx = this.add.graphics().setDepth(8);
    this.pondGfx = this.add.graphics().setDepth(6);

    // 3. Wetland Buffer Reeds
    this.wetlandSprite = this.add
      .image(0, 0, 'wetland_reeds')
      .setOrigin(0.5, 0.94)
      .setDepth(12)
      .setVisible(false);

    // 4. Crops, Pests, Hit Zones, and Underground Plot Readouts
    for (let i = 0; i < NUM_PLOTS; i++) {
      const crop = this.add
        .sprite(0, 0, 'clover_stages', 0)
        .setOrigin(0.5, 0.95)
        .setDepth(11)
        .setVisible(false);
      this.cropSprites.push(crop);

      const pest = this.add
        .sprite(0, 0, 'pest_fly', 6)
        .setOrigin(0.5, 0.5)
        .setDepth(14)
        .setVisible(false);
      pest.play('pest_fly_loop');
      this.pestSprites.push(pest);

      const label = this.add
        .text(0, 0, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#fdf5e2',
          backgroundColor: 'rgba(42, 26, 15, 0.72)',
          padding: { x: 6, y: 3 },
          align: 'center',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(16);
      this.plotLabels.push(label);

      const zone = this.add
        .zone(0, 0, 100, 200)
        .setOrigin(0.5, 0.5)
        .setInteractive({ useHandCursor: true })
        .setDepth(20);

      zone.on('pointerover', () => {
        this.hoveredPlotId = i;
      });
      zone.on('pointerout', () => {
        if (this.hoveredPlotId === i) this.hoveredPlotId = -1;
      });
      zone.on('pointerdown', () => {
        if (this.sim) {
          this.sim.interactPlot(i);
        }
      });
      this.plotHitZones.push(zone);
    }

    // 5. Pond Swimming Fish (5 trout)
    for (let i = 0; i < 5; i++) {
      const fish = this.add
        .sprite(0, 0, 'fish_swim', (i * 5) % 25)
        .setOrigin(0.5, 0.5)
        .setDepth(9);
      fish.play('fish_swim_loop');
      this.fishVisuals.push({
        sprite: fish,
        vx: (i % 2 === 0 ? 1 : -1) * (24 + i * 5),
        baseDepthFrac: 0.28 + i * 0.13,
        phase: i * 1.4,
      });
    }

    // 6. Pond & Wetland Diegetic Labels
    this.pondLabel = this.add
      .text(0, 0, 'Farm Pond', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        color: '#f7f3e3',
        backgroundColor: 'rgba(20, 56, 70, 0.75)',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(16);

    this.bufferLabel = this.add
      .text(0, 0, 'Wetland Buffer', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#eaffde',
        backgroundColor: 'rgba(32, 74, 38, 0.82)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(16)
      .setVisible(false);

    // 7. Particles & Weather Overlay
    this.particleGfx = this.add.graphics().setDepth(15);
    this.weatherGfx = this.add.graphics().setDepth(18);

    // 8. Bind simulation events for juicy visual feedback
    if (this.sim) {
      this.bindSimVisualEvents();
    }

    // 9. Initial layout + resize listener
    this.layoutScene(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });
  }

  private bindSimVisualEvents(): void {
    this.sim.events.on('planted', ({ plotId, crop }) => {
      const cx = this.getPlotCenterX(plotId);
      const label = crop === 'clover' ? 'Clover Planted!' : crop === 'wheat' ? 'Wheat Sown!' : 'Marigold Planted!';
      this.spawnFloatingText(cx, this.layout.groundY - 58, label, '#f4ffda');
    });

    this.sim.events.on('irrigated', ({ plotId }) => {
      const cx = this.getPlotCenterX(plotId);
      for (let k = 0; k < 12; k++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * this.layout.plotWidth * 0.7,
          y: this.layout.groundY - 50 - Math.random() * 25,
          vx: (Math.random() - 0.5) * 18,
          vy: 55 + Math.random() * 45,
          life: 0,
          maxLife: 0.75,
          radius: 3.5,
          color: 0x5cd4ff,
          kind: 'water',
        });
      }
      this.spawnFloatingText(cx, this.layout.groundY - 64, '+Water!', '#a8ecff');
    });

    this.sim.events.on('fertilized', ({ plotId }) => {
      const cx = this.getPlotCenterX(plotId);
      this.spawnFloatingText(cx, this.layout.groundY - 68, '+44 Fast N (Runoff Risk!)', '#ffe094');
    });

    this.sim.events.on('harvested', ({ plotId, crop, coins, bonusN }) => {
      const cx = this.getPlotCenterX(plotId);
      const msg =
        bonusN > 0 ? `+$${coins} · +${bonusN} Soil N!` : `+$${coins} ${crop === 'wheat' ? 'Wheat!' : 'Harvest!'}`;
      this.spawnFloatingText(cx, this.layout.groundY - 72, msg, '#fff29c');
    });

    this.sim.events.on('n2_fixed', ({ plotId }) => {
      const cx = this.getPlotCenterX(plotId);
      // Atmospheric N2 drifting down into clover nodules
      for (let k = 0; k < 3; k++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 34,
          y: this.layout.groundY - 75 - Math.random() * 35,
          vx: (Math.random() - 0.5) * 8,
          vy: 42 + Math.random() * 14,
          life: 0,
          maxLife: 2.2,
          radius: 3.2,
          color: 0xbef5ff,
          kind: 'n2',
        });
      }
      // Fixed golden nitrates radiating in soil around nodules
      for (let k = 0; k < 4; k++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 30,
          y: this.layout.groundY + 34 + Math.random() * 26,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 16,
          life: 0,
          maxLife: 1.5,
          radius: 3.6,
          color: 0xffe066,
          kind: 'nitrate',
        });
      }
    });

    this.sim.events.on('runoff', ({ plotId, filtered }) => {
      const startX = this.getPlotCenterX(plotId);
      const targetX = filtered
        ? this.layout.pondStartX - 18
        : this.layout.pondStartX + 36;
      const dist = Math.max(40, targetX - startX);
      for (let k = 0; k < 5; k++) {
        this.particles.push({
          x: startX + Math.random() * 20,
          y: this.layout.groundY + 32 + Math.random() * 48,
          vx: dist / 1.35,
          vy: 8 + Math.random() * 10,
          life: 0,
          maxLife: 1.35,
          radius: 4,
          color: filtered ? 0x6ce392 : 0x4ca6ff,
          kind: 'runoff',
        });
      }
    });

    this.sim.events.on('crop_mature', ({ plotId }) => {
      const cx = this.getPlotCenterX(plotId);
      this.spawnFloatingText(cx, this.layout.groundY - 82, 'Ready to Harvest!', '#fff9b0');
    });
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#2c190c',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);

    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 1450,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private layoutScene(width: number, height: number): void {
    const w = Math.max(320, width);
    const h = Math.max(320, height);

    const groundY = Math.round(h * 0.52);
    const pondStartX = Math.round(w * 0.65);
    const pondWidth = w - pondStartX;
    const pondWaterTopY = groundY + 12;
    const pondBedY = Math.round(h * 0.86);

    const farmStartX = Math.round(w * 0.085);
    const farmEndX = pondStartX - Math.round(w * 0.045);
    const farmWidth = Math.max(220, farmEndX - farmStartX);
    const plotGap = Math.max(6, Math.round(farmWidth * 0.022));
    const plotWidth = (farmWidth - plotGap * (NUM_PLOTS - 1)) / NUM_PLOTS;

    this.layout = {
      width: w,
      height: h,
      groundY,
      pondStartX,
      pondWidth,
      pondWaterTopY,
      pondBedY,
      farmStartX,
      farmWidth,
      plotWidth,
      plotGap,
      soilTopY: groundY,
      soilHeight: h - groundY,
    };

    // Sky background sized cleanly to cover upper sky & horizon
    const skyScale = Math.max(w / 2048, (groundY + 70) / 720);
    this.skyImage.setPosition(w * 0.5, 0).setScale(skyScale);

    // Barn nestled on the far left hillside (unclipped inside left margin)
    const barnScale = Math.min(0.38, (w * 0.12) / 310);
    this.barnImage.setPosition(6, groundY + 6).setScale(barnScale);

    // Soil cutaway tile sprite across the left/center farm cutaway
    this.soilTile.setPosition(0, groundY - 4);
    this.soilTile.setSize(pondStartX + 36, h - groundY + 8);
    const soilScaleY = (h - groundY + 16) / 1024;
    this.soilTile.setTileScale(soilScaleY, soilScaleY);

    // Wetland buffer reeds on the bank between Plot 5 and Pond
    const reedScale = Math.min(0.36, (h * 0.24) / 360);
    this.wetlandSprite
      .setPosition(pondStartX - Math.max(18, w * 0.02), groundY + 10)
      .setScale(reedScale);
    this.bufferLabel.setPosition(pondStartX - Math.max(18, w * 0.02), groundY + 34);

    // Position plot sprites, hit zones, and underground labels
    const compact = h < 480;
    const cropTargetH = Math.min(plotWidth * 1.15, h * (compact ? 0.25 : 0.23));
    const cropScale = cropTargetH / 410;

    for (let i = 0; i < NUM_PLOTS; i++) {
      const cx = this.getPlotCenterX(i);
      this.cropSprites[i].setPosition(cx, groundY + 4).setScale(cropScale);
      this.pestSprites[i].setPosition(cx, groundY - cropTargetH * 0.62).setScale(cropScale * 0.9);

      this.plotHitZones[i].setPosition(cx, groundY + 10);
      this.plotHitZones[i].setSize(plotWidth + plotGap * 0.5, h * 0.44);

      this.plotLabels[i]
        .setPosition(cx, Math.min(h - (compact ? 74 : 96), groundY + (compact ? 74 : 112)))
        .setFontSize(compact ? '10px' : '11.5px');
    }

    // Position pond label
    this.pondLabel
      .setPosition(pondStartX + pondWidth * 0.52, Math.min(h - (compact ? 72 : 92), pondBedY - 12))
      .setFontSize(compact ? '11.5px' : '13.5px');

    // Position swimming fish inside pond bounds
    const fishScale = Math.min(0.28, (pondWidth * 0.16) / 220);
    for (let i = 0; i < this.fishVisuals.length; i++) {
      const fv = this.fishVisuals[i];
      const fx = pondStartX + 44 + ((i + 0.5) / this.fishVisuals.length) * Math.max(40, pondWidth - 84);
      const fy = pondWaterTopY + fv.baseDepthFrac * (pondBedY - pondWaterTopY);
      fv.sprite.setPosition(fx, fy).setScale(fishScale);
    }
  }

  private getPlotCenterX(plotId: number): number {
    return (
      this.layout.farmStartX +
      plotId * (this.layout.plotWidth + this.layout.plotGap) +
      this.layout.plotWidth * 0.5
    );
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.animTime += dt;

    if (this.sim) {
      this.sim.step(dt);
      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.15) {
        this.hudSyncTimer = 0;
        this.uiSyncCallback?.();
      }
    }

    this.updateWeatherAndSky(dt);
    this.renderFarmAndSoil();
    this.renderPondAndFish(dt);
    this.updateAndRenderParticles(dt);
  }

  private updateWeatherAndSky(dt: number): void {
    const season = this.sim?.getCurrentSeason();
    const rain = season ? season.rainIntensity : 0;
    const heat = season ? season.heatIntensity : 0;

    // Subtle sky tint by weather
    if (rain >= 0.65) {
      this.skyImage.setTint(0xb5c9d8);
    } else if (heat >= 0.7) {
      this.skyImage.setTint(0xffe1b0);
    } else {
      this.skyImage.clearTint();
    }

    // Spawn rain droplets
    if (rain > 0.1) {
      const count = rain >= 0.8 ? 4 : 1;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * (this.layout.width + 80),
          y: -10,
          vx: -65,
          vy: 360 + Math.random() * 140,
          life: 0,
          maxLife: 1.4,
          radius: 1.8,
          color: 0xd6f0ff,
          kind: 'rain',
        });
      }
    }

    // Weather atmosphere overlay (sun haze during heatwaves, soft rain veil)
    this.weatherGfx.clear();
    if (heat >= 0.7) {
      const pulse = 0.08 + Math.sin(this.animTime * 2.4) * 0.03;
      this.weatherGfx.fillStyle(0xffb830, pulse);
      this.weatherGfx.fillRect(0, 0, this.layout.width, this.layout.groundY);
    } else if (rain >= 0.75) {
      this.weatherGfx.fillStyle(0x2d4a66, 0.16);
      this.weatherGfx.fillRect(0, 0, this.layout.width, this.layout.height);
    }

    // Keep particle count bounded for smooth mobile 60fps
    if (this.particles.length > 160) {
      this.particles.splice(0, this.particles.length - 160);
    }
    void dt;
  }

  private renderFarmAndSoil(): void {
    if (!this.sim) return;
    const { groundY, pondStartX, plotWidth } = this.layout;

    this.backdropGfx.clear();
    this.soilOverlayGfx.clear();

    // Lush green grass turf cap over the soil cutaway seam
    this.backdropGfx.fillStyle(0x528f33, 1);
    this.backdropGfx.fillRect(0, groundY - 8, pondStartX + 12, 14);
    this.backdropGfx.fillStyle(0x72b346, 1);
    this.backdropGfx.fillRect(0, groundY - 8, pondStartX + 6, 5);

    // Wetland buffer visual state
    const hasWetland = this.sim.upgrades.wetlandBuffer > 0;
    this.wetlandSprite.setVisible(hasWetland);
    this.bufferLabel.setVisible(hasWetland);
    if (hasWetland) {
      this.bufferLabel.setText(`Buffer Lv${this.sim.upgrades.wetlandBuffer}`);
      // Deep filtering roots below reeds
      const rx = this.wetlandSprite.x;
      this.soilOverlayGfx.lineStyle(2.5, 0x458038, 0.75);
      for (let r = -2; r <= 2; r++) {
        this.soilOverlayGfx.beginPath();
        this.soilOverlayGfx.moveTo(rx + r * 7, groundY + 6);
        this.soilOverlayGfx.lineTo(rx + r * 11, groundY + 75 + Math.abs(r) * 8);
        this.soilOverlayGfx.strokePath();
      }
    }

    // Render each farm plot: tilled soil bed, roots, nodules, synthetic granules, crop sprite, pests
    for (let i = 0; i < NUM_PLOTS; i++) {
      const plot = this.sim.plots[i];
      const cx = this.getPlotCenterX(i);
      const leftX = cx - plotWidth * 0.5;
      const isHovered = this.hoveredPlotId === i && this.sim.screen === 'playing';

      // Underground soil column subtle shading based on richness & moisture
      const richAlpha = (plot.soilNitrogen / 100) * 0.28;
      if (richAlpha > 0.03) {
        this.soilOverlayGfx.fillStyle(0x28180a, richAlpha);
        this.soilOverlayGfx.fillRoundedRect(leftX + 3, groundY + 6, plotWidth - 6, 125, 8);
      }

      // Companion protection subtle golden aura ring on turf
      if (plot.protectedByCompanion) {
        this.soilOverlayGfx.lineStyle(2, 0xffb838, 0.45);
        this.soilOverlayGfx.strokeRoundedRect(leftX + 2, groundY - 7, plotWidth - 4, 15, 6);
      }

      // Hover highlight frame
      if (isHovered) {
        this.soilOverlayGfx.lineStyle(2.5, 0xfff3b0, 0.92);
        this.soilOverlayGfx.strokeRoundedRect(leftX, groundY - 9, plotWidth, 144, 10);
      }

      // Tilled soil mound on surface
      const soilMoundColor = plot.moisture < 28 ? 0x9c734b : 0x5c3a21;
      this.backdropGfx.fillStyle(soilMoundColor, 1);
      this.backdropGfx.fillRoundedRect(leftX + 4, groundY - 5, plotWidth - 8, 12, 5);

      // Synthetic fertilizer blue-white granules visibly sitting in upper soil
      if (plot.syntheticNitrate > 2) {
        const dotCount = Math.min(14, Math.ceil(plot.syntheticNitrate / 7));
        this.soilOverlayGfx.fillStyle(0x5ec6ff, 0.85);
        for (let d = 0; d < dotCount; d++) {
          const dx = leftX + 12 + ((d * 29) % Math.max(20, Math.floor(plotWidth - 24)));
          const dy = groundY + 14 + ((d * 17) % 34);
          this.soilOverlayGfx.fillCircle(dx, dy, 2.7);
        }
      }

      // Crop sprite + underground root system
      const sprite = this.cropSprites[i];
      const pest = this.pestSprites[i];

      if (plot.crop) {
        const texKey: Record<CropType, string> = {
          clover: 'clover_stages',
          wheat: 'wheat_stages',
          marigold: 'marigold_stages',
        };
        const stageFrame = plot.growth < 0.35 ? 0 : plot.growth < 0.82 ? 1 : 2;
        if (sprite.texture.key !== texKey[plot.crop]) {
          sprite.setTexture(texKey[plot.crop], stageFrame);
        } else {
          sprite.setFrame(stageFrame);
        }
        sprite.setVisible(true);

        // Gentle wind sway + mature golden pulse
        const sway = Math.sin(this.animTime * 2.2 + i * 1.1) * 0.035;
        sprite.setRotation(sway);
        if (plot.growth >= 1) {
          const glow = 0.85 + Math.sin(this.animTime * 5 + i) * 0.15;
          sprite.setTint(Phaser.Display.Color.GetColor(255, Math.round(240 * glow + 15), 185));
          // Subtle harvest ready beacon above crop
          this.soilOverlayGfx.fillStyle(0xffe86b, 0.9);
          this.soilOverlayGfx.fillCircle(cx, groundY - 6, 4.5);
        } else if (plot.moisture < 22) {
          sprite.setTint(0xd9b88c);
        } else {
          sprite.clearTint();
        }

        // Draw underground root system
        const rootDepth = 20 + plot.growth * 58;
        this.soilOverlayGfx.lineStyle(2, 0xd9c29c, 0.82);
        const branches = [-0.35, -0.15, 0, 0.15, 0.35];
        for (const b of branches) {
          this.soilOverlayGfx.beginPath();
          this.soilOverlayGfx.moveTo(cx, groundY + 6);
          this.soilOverlayGfx.lineTo(cx + b * plotWidth * 0.7, groundY + 6 + rootDepth);
          this.soilOverlayGfx.strokePath();
        }

        // Glowing Clover Root Nodules (Rhizobium nitrogen-fixing bacteria!)
        if (plot.crop === 'clover') {
          const pulse = 0.65 + Math.sin(this.animTime * 4 + i) * 0.35;
          for (let n = 0; n < branches.length; n++) {
            const nx = cx + branches[n] * plotWidth * 0.52;
            const ny = groundY + 18 + (0.35 + (n % 2) * 0.35) * rootDepth;
            this.soilOverlayGfx.fillStyle(0xffea75, 0.25 * pulse);
            this.soilOverlayGfx.fillCircle(nx, ny, 7.5);
            this.soilOverlayGfx.fillStyle(0xfff4b8, 0.95);
            this.soilOverlayGfx.fillCircle(nx, ny, 3.6);
          }
        }

        // Pest swarm animation if unprotected
        if (plot.hasPests) {
          pest.setVisible(true);
          pest.x = cx + Math.sin(this.animTime * 4.5 + i) * 16;
          pest.y = groundY - 52 + Math.cos(this.animTime * 6 + i) * 7;
        } else {
          pest.setVisible(false);
        }
      } else {
        sprite.setVisible(false);
        pest.setVisible(false);
      }

      // Underground chemistry readout label
      const totalN = Math.round(plot.soilNitrogen + plot.syntheticNitrate);
      const waterPct = Math.round(plot.moisture);
      const showBac = this.sim.upgrades.soilLab > 0;
      const bacText = showBac ? ` · B:${Math.round(plot.soilBacteria)}` : '';
      const synWarn = plot.syntheticNitrate > 12 ? '!' : '';
      this.plotLabels[i].setText(`N:${totalN}${synWarn} · H₂O:${waterPct}%${bacText}`);
    }
  }

  private renderPondAndFish(dt: number): void {
    if (!this.sim) return;
    const { width, height, groundY, pondStartX, pondWidth, pondWaterTopY, pondBedY } = this.layout;
    const pond = this.sim.pond;

    this.pondGfx.clear();

    // Pond basin earthen bank cutaway behind water
    this.pondGfx.fillStyle(0x4f3521, 1);
    this.pondGfx.fillRect(pondStartX - 10, groundY + 4, pondWidth + 10, height - groundY);

    // Water color shifts smoothly from crystal cerulean to murky olive-green as algae increases
    const algaeFrac = Phaser.Math.Clamp(pond.algaeBloom / 100, 0, 1);
    const r = Math.round(Phaser.Math.Linear(38, 86, algaeFrac));
    const g = Math.round(Phaser.Math.Linear(154, 128, algaeFrac));
    const b = Math.round(Phaser.Math.Linear(186, 62, algaeFrac));
    const waterColor = Phaser.Display.Color.GetColor(r, g, b);

    const deepR = Math.round(Phaser.Math.Linear(20, 44, algaeFrac));
    const deepG = Math.round(Phaser.Math.Linear(94, 72, algaeFrac));
    const deepB = Math.round(Phaser.Math.Linear(126, 36, algaeFrac));
    const deepWaterColor = Phaser.Display.Color.GetColor(deepR, deepG, deepB);

    // Water body
    this.pondGfx.fillStyle(waterColor, 0.92);
    this.pondGfx.fillRect(pondStartX, pondWaterTopY, pondWidth, (pondBedY - pondWaterTopY) * 0.55);
    this.pondGfx.fillStyle(deepWaterColor, 0.95);
    this.pondGfx.fillRect(
      pondStartX,
      pondWaterTopY + (pondBedY - pondWaterTopY) * 0.5,
      pondWidth,
      (pondBedY - pondWaterTopY) * 0.52
    );

    // Sandy/pebbly pond bed
    this.pondGfx.fillStyle(0x8a7251, 1);
    this.pondGfx.fillRect(pondStartX, pondBedY, pondWidth, height - pondBedY);

    // Gentle sunlit surface shimmer wave
    this.pondGfx.lineStyle(3, 0xbef2ff, 0.72);
    this.pondGfx.beginPath();
    for (let x = pondStartX; x <= width; x += 14) {
      const wy = pondWaterTopY + Math.sin(this.animTime * 2.6 + x * 0.04) * 2.5;
      if (x === pondStartX) this.pondGfx.moveTo(x, wy);
      else this.pondGfx.lineTo(x, wy);
    }
    this.pondGfx.strokePath();

    // Swaying aquatic plants on pond bed
    const plantCount = 4;
    this.pondGfx.lineStyle(3, 0x3b8c52, 0.85);
    for (let p = 0; p < plantCount; p++) {
      const px = pondStartX + 32 + (p / plantCount) * (pondWidth - 52);
      const sway = Math.sin(this.animTime * 1.8 + p) * 8;
      this.pondGfx.beginPath();
      this.pondGfx.moveTo(px, pondBedY + 2);
      this.pondGfx.lineTo(px + sway, pondBedY - 38 - (p % 2) * 14);
      this.pondGfx.strokePath();
    }

    // Surface Algae Bloom Mat!
    if (pond.algaeBloom > 6) {
      const matThickness = 5 + (pond.algaeBloom / 100) * 24;
      this.pondGfx.fillStyle(0x4da832, 0.88);
      this.pondGfx.fillRect(pondStartX, pondWaterTopY - 2, pondWidth, matThickness);
      this.pondGfx.fillStyle(0x7fd642, 0.68);
      for (let bx = pondStartX + 18; bx < width - 12; bx += 34) {
        const rad = 5 + (pond.algaeBloom / 100) * 6;
        this.pondGfx.fillCircle(bx, pondWaterTopY + matThickness * 0.4, rad);
      }

      // Spawn sinking decaying algae flakes
      if (Math.random() < (pond.algaeBloom / 100) * 0.35) {
        this.particles.push({
          x: pondStartX + 14 + Math.random() * (pondWidth - 28),
          y: pondWaterTopY + matThickness,
          vx: (Math.random() - 0.5) * 8,
          vy: 18 + Math.random() * 14,
          life: 0,
          maxLife: 3.0,
          radius: 3.2,
          color: 0x5c752b,
          kind: 'decay',
        });
      }
    }

    // Oxygen bubbles rising in healthy pond
    if (Math.random() < (pond.dissolvedOxygen / 100) * 0.22) {
      this.particles.push({
        x: pondStartX + 18 + Math.random() * (pondWidth - 36),
        y: pondBedY - 8,
        vx: (Math.random() - 0.5) * 6,
        vy: -(24 + Math.random() * 20),
        life: 0,
        maxLife: 2.5,
        radius: 2.8,
        color: 0xd9f9ff,
        kind: 'bubble',
      });
    }

    // Update swimming trout
    const minX = pondStartX + 36;
    const maxX = Math.max(minX + 20, width - 36);
    const speedFactor = pond.dissolvedOxygen > 40 ? 1.0 : 0.4;

    for (let i = 0; i < this.fishVisuals.length; i++) {
      const fv = this.fishVisuals[i];
      const alive = i < pond.fishAlive;
      const sp = fv.sprite;

      if (!alive) {
        // Belly-up floating near top on oxygen depletion
        sp.setFlipY(true);
        sp.y = Phaser.Math.Linear(sp.y, pondWaterTopY + 14, dt * 1.6);
        sp.setTint(0x9ab09e);
        sp.anims.pause();
        continue;
      }

      sp.setFlipY(false);
      sp.clearTint();
      if (sp.anims.isPaused) sp.anims.resume();

      sp.x += fv.vx * speedFactor * dt;
      if (sp.x > maxX) {
        sp.x = maxX;
        fv.vx = -Math.abs(fv.vx);
      } else if (sp.x < minX) {
        sp.x = minX;
        fv.vx = Math.abs(fv.vx);
      }
      sp.setFlipX(fv.vx < 0);

      // Stressed fish rise near the surface to gasp when DO < 45%
      const targetFrac = pond.dissolvedOxygen < 45 ? 0.18 + i * 0.04 : fv.baseDepthFrac;
      const targetY =
        pondWaterTopY +
        targetFrac * (pondBedY - pondWaterTopY) +
        Math.sin(this.animTime * 2.1 + fv.phase) * 6;
      sp.y = Phaser.Math.Linear(sp.y, targetY, dt * 2.2);
    }

    // Update diegetic pond status label
    const algaePct = Math.round(pond.algaeBloom);
    const doPct = Math.round(pond.dissolvedOxygen);
    this.pondLabel.setText(
      `Pond O₂: ${doPct}% · Algae: ${algaePct}% · Fish: ${pond.fishAlive}/5`
    );
  }

  private updateAndRenderParticles(dt: number): void {
    this.particleGfx.clear();

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const alpha = 1 - p.life / p.maxLife;
      if (p.kind === 'rain') {
        this.particleGfx.lineStyle(1.6, p.color, 0.55 * alpha);
        this.particleGfx.beginPath();
        this.particleGfx.moveTo(p.x, p.y);
        this.particleGfx.lineTo(p.x + 5, p.y - 16);
        this.particleGfx.strokePath();
      } else if (p.kind === 'bubble') {
        this.particleGfx.lineStyle(1.4, p.color, 0.8 * alpha);
        this.particleGfx.strokeCircle(p.x, p.y, p.radius);
      } else {
        this.particleGfx.fillStyle(p.color, 0.9 * alpha);
        this.particleGfx.fillCircle(p.x, p.y, p.radius);
      }
    }
  }
}

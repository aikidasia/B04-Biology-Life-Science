import Phaser from 'phaser';
import type { AudioManager } from '@pillowfort/web-kit/audio';
import { COLUMN_COUNT, SPECIES } from '../config';
import { EcologySimulation } from '../simulation';
import { ScenarioId, SpeciesId } from '../types';
import { GameUI } from '../ui';

interface ColumnVisuals {
  snag: Phaser.GameObjects.Image;
  lichen: Phaser.GameObjects.Image;
  grass: Phaser.GameObjects.Image;
  shrub: Phaser.GameObjects.Image;
  pine: Phaser.GameObjects.Image;
  oak: Phaser.GameObjects.Image;
  swayPhase: number;
}

interface BirdAgent {
  sprite: Phaser.GameObjects.Sprite;
  xNorm: number;
  yFrac: number;
  speed: number;
  dir: 1 | -1;
  bobPhase: number;
}

interface DeerAgent {
  sprite: Phaser.GameObjects.Sprite;
  xNorm: number;
  speed: number;
  dir: 1 | -1;
  pauseTimer: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  alpha: number;
  kind: 'spore' | 'rain' | 'ash' | 'ember' | 'steam' | 'butterfly';
}

export class IslandScene extends Phaser.Scene {
  public sim!: EcologySimulation;
  private ui!: GameUI;
  private audio!: AudioManager;

  // Background & parallax
  private skyBg!: Phaser.GameObjects.Image;
  private volcanoLayer!: Phaser.GameObjects.Image;
  private weatherTint!: Phaser.GameObjects.Rectangle;

  // Island terrain canvas layer (crisp pattern-clipped basalt + dynamic soil stratum + nutrient glow)
  private terrainTexKey = 'island_terrain_canvas';
  private terrainCanvasTex?: Phaser.Textures.CanvasTexture;
  private terrainImage!: Phaser.GameObjects.Image;
  private basaltPattern: CanvasPattern | null = null;
  private soilPattern: CanvasPattern | null = null;
  private terrainDirty = true;
  private lastTerrainRedrawTime = -1;
  private terrainOverlayGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Flora sprites per column
  private colVisuals: ColumnVisuals[] = [];

  // Fauna & beetles
  private birds: BirdAgent[] = [];
  private deer: DeerAgent[] = [];
  private beetleSprites: Phaser.GameObjects.Image[] = [];

  // Particles
  private particles: FloatingParticle[] = [];
  private lightningAlpha = 0;
  private lightningColIndex = -1;

  // Pointer dispersal state
  private isPointerDown = false;
  private lastDisperseTime = 0;
  private lastRejectToastTime = 0;
  private elapsedSec = 0;
  private uiSyncAccum = 0;
  private bgmStarted = false;

  // Cached layout geometry
  private viewW = 1280;
  private viewH = 720;
  private islandLeft = 80;
  private islandRight = 1200;
  private seaLineY = 540;
  private peakHeight = 145;

  private boundResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'IslandScene' });
  }

  public attachRuntime(sim: EcologySimulation, ui: GameUI, audio: AudioManager): void {
    this.sim = sim;
    this.ui = ui;
    this.audio = audio;
  }

  public preload(): void {
    this.load.image('sky_ocean_bg', 'assets/backgrounds/sky_ocean_bg.png');
    this.load.image('volcano_mid_layer', 'assets/backgrounds/volcano_mid_layer.png');
    this.load.image('basalt_tile', 'assets/backgrounds/basalt_tile.png');
    this.load.image('soil_tile', 'assets/backgrounds/soil_tile.png');

    this.load.image('lichen_moss', 'assets/sprites/lichen_moss.png');
    this.load.image('meadow_grass', 'assets/sprites/meadow_grass.png');
    this.load.image('hardy_shrub', 'assets/sprites/hardy_shrub.png');
    this.load.image('pioneer_pine', 'assets/sprites/pioneer_pine.png');
    this.load.image('climax_oak', 'assets/sprites/climax_oak.png');
    this.load.image('charred_snag', 'assets/sprites/charred_snag.png');
    this.load.image('beetle_swarm', 'assets/sprites/beetle_swarm.png');

    this.load.spritesheet('fauna_bird_fly', 'assets/sprites/fauna_bird_fly_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('fauna_deer_walk', 'assets/sprites/fauna_deer_walk_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.colVisuals = [];
    this.birds = [];
    this.deer = [];
    this.beetleSprites = [];
    this.particles = [];
    this.isPointerDown = false;
    this.lastDisperseTime = 0;
    this.lastRejectToastTime = 0;
    this.lastTerrainRedrawTime = -1;
    this.uiSyncAccum = 0;
    this.lightningAlpha = 0;
    this.lightningColIndex = -1;
    this.elapsedSec = 0;
    this.terrainDirty = true;

    // Create animations safely (textures/anims persist across restarts)
    if (!this.anims.exists('bird_fly')) {
      this.anims.create({
        key: 'bird_fly',
        frames: this.anims.generateFrameNumbers('fauna_bird_fly', { start: 2, end: 25 }),
        frameRate: 11,
        repeat: -1,
      });
    }
    if (!this.anims.exists('deer_walk')) {
      this.anims.create({
        key: 'deer_walk',
        frames: this.anims.generateFrameNumbers('fauna_deer_walk', { start: 2, end: 23 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    // Sky & ocean backdrop
    this.skyBg = this.add.image(0, 0, 'sky_ocean_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.volcanoLayer = this.add.image(0, 0, 'volcano_mid_layer').setOrigin(0.5, 0.5).setDepth(2).setAlpha(0.92);

    // Prepare CanvasTexture for crisp pattern-clipped volcanic basalt + dynamic soil cross-section
    if (this.textures.exists(this.terrainTexKey)) {
      this.textures.remove(this.terrainTexKey);
    }
    this.terrainCanvasTex = this.textures.createCanvas(
      this.terrainTexKey,
      Math.max(320, Math.round(this.scale.width)),
      Math.max(240, Math.round(this.scale.height))
    ) ?? undefined;
    this.terrainImage = this.add.image(0, 0, this.terrainTexKey).setOrigin(0, 0).setDepth(12);
    this.buildTerrainPatterns();

    // Animated shoreline water shimmer overlay
    this.terrainOverlayGfx = this.add.graphics().setDepth(14);

    // Create flora sprites for each island column
    for (let i = 0; i < COLUMN_COUNT; i++) {
      const snag = this.add.image(0, 0, 'charred_snag').setOrigin(0.5, 0.96).setDepth(18).setVisible(false);
      const oak = this.add.image(0, 0, 'climax_oak').setOrigin(0.5, 0.95).setDepth(20).setVisible(false);
      const pine = this.add.image(0, 0, 'pioneer_pine').setOrigin(0.5, 0.96).setDepth(22).setVisible(false);
      const shrub = this.add.image(0, 0, 'hardy_shrub').setOrigin(0.5, 0.94).setDepth(25).setVisible(false);
      const grass = this.add.image(0, 0, 'meadow_grass').setOrigin(0.5, 0.94).setDepth(27).setVisible(false);
      const lichen = this.add.image(0, 0, 'lichen_moss').setOrigin(0.5, 0.88).setDepth(29).setVisible(false);

      this.colVisuals.push({
        snag,
        lichen,
        grass,
        shrub,
        pine,
        oak,
        swayPhase: i * 0.73,
      });
    }

    // Pool of beetle sprites for beetle swarm events
    for (let i = 0; i < 14; i++) {
      const b = this.add.image(0, 0, 'beetle_swarm').setOrigin(0.5, 0.5).setDepth(35).setVisible(false);
      this.beetleSprites.push(b);
    }

    // Atmospheric weather tint & particles
    this.weatherTint = this.add
      .rectangle(0, 0, 1280, 720, 0x1b2c38, 0)
      .setOrigin(0, 0)
      .setDepth(38);
    this.fxGfx = this.add.graphics().setDepth(42);

    // Pointer dispersal input
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.unlockAudio();
      if (this.sim.screen !== 'playing') return;
      this.isPointerDown = true;
      this.tryDisperseAtScreen(pointer.x, pointer.y, true);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown || this.sim.screen !== 'playing') return;
      const now = this.time.now;
      if (now - this.lastDisperseTime > 95) {
        this.tryDisperseAtScreen(pointer.x, pointer.y, false);
      }
    });

    this.input.on('pointerup', () => {
      this.isPointerDown = false;
    });

    // Keyboard shortcuts (1-5 species, Space pause/play)
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.sim.screen !== 'playing') return;
      const keyMap: Record<string, SpeciesId> = {
        '1': 'lichen',
        '2': 'grass',
        '3': 'shrub',
        '4': 'pine',
        '5': 'oak',
      };
      if (keyMap[ev.key]) {
        this.sim.selectedSpecies = keyMap[ev.key];
        this.audio.playSfx('click', { volume: 0.45 });
        this.syncUI();
      } else if (ev.code === 'Space') {
        this.sim.speed = this.sim.speed === 0 ? 1 : 0;
        this.audio.playSfx('click', { volume: 0.45 });
        this.syncUI();
      }
    });

    // Responsive resize handling
    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);
    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
    });

    this.layout(this.scale.width, this.scale.height);
    this.redrawTerrainAndFlora();
    this.syncUI();
  }

  public unlockAudio(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 900 });
    }
  }

  public startScenario(id: ScenarioId): void {
    this.unlockAudio();
    this.sim.reset(id, 'playing');
    this.clearFauna();
    this.particles = [];
    this.terrainDirty = true;
    this.ui.showPlaying();
    this.redrawTerrainAndFlora();
    this.syncUI();
    this.audio.playSfx('click', { volume: 0.5 });
  }

  public onEventTriggered(kind: 'rain' | 'ash' | 'beetle' | 'fire', colIndex?: number): void {
    if (kind === 'rain') {
      this.audio.playSfx('rain', { volume: 0.55 });
    } else if (kind === 'fire') {
      this.lightningAlpha = 0.85;
      this.lightningColIndex = colIndex ?? Math.floor(COLUMN_COUNT / 2);
      this.audio.playSfx('thunder', { volume: 0.65 });
    } else if (kind === 'beetle') {
      this.audio.playSfx('beetle', { volume: 0.5 });
    }
  }

  public onStageMilestone(): void {
    this.audio.playSfx('milestone', { volume: 0.6 });
  }

  private clearFauna(): void {
    for (const b of this.birds) b.sprite.destroy();
    for (const d of this.deer) d.sprite.destroy();
    this.birds = [];
    this.deer = [];
    this.sim.faunaCount = 0;
  }

  private buildTerrainPatterns(): void {
    if (!this.terrainCanvasTex) return;
    const ctx = this.terrainCanvasTex.getContext();
    const makeScaledPattern = (key: string, targetSize: number): CanvasPattern | null => {
      const src = this.textures.get(key)?.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
      if (!src) return null;
      const off = document.createElement('canvas');
      off.width = targetSize;
      off.height = targetSize;
      const octx = off.getContext('2d');
      if (!octx) return null;
      octx.drawImage(src, 0, 0, targetSize, targetSize);
      return ctx.createPattern(off, 'repeat');
    };
    this.basaltPattern = makeScaledPattern('basalt_tile', 280);
    this.soilPattern = makeScaledPattern('soil_tile', 240);
  }

  private layout(w: number, h: number): void {
    this.viewW = Math.max(320, Math.round(w));
    this.viewH = Math.max(240, Math.round(h));

    // Cover background seamlessly
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.skyBg.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);

    // Volcano sits cleanly above the island bay horizon
    const volScale = Math.max(this.viewW / 2048, this.viewH / 1024) * 0.92;
    this.volcanoLayer.setPosition(this.viewW * 0.5, this.viewH * 0.44).setScale(volScale);

    this.weatherTint.setSize(this.viewW, this.viewH);

    // Island framing: leave safe space for top HUD and bottom species dock
    const compact = this.viewH < 500;
    const marginX = Math.max(28, this.viewW * 0.06);
    this.islandLeft = marginX;
    this.islandRight = this.viewW - marginX;
    this.seaLineY = this.viewH * (compact ? 0.74 : 0.77);
    this.peakHeight = Math.min(this.viewH * (compact ? 0.2 : 0.21), 165);

    if (this.terrainCanvasTex) {
      if (this.terrainCanvasTex.width !== this.viewW || this.terrainCanvasTex.height !== this.viewH) {
        this.terrainCanvasTex.setSize(this.viewW, this.viewH);
        this.terrainImage.setDisplaySize(this.viewW, this.viewH);
        this.buildTerrainPatterns();
      }
    }

    this.terrainDirty = true;
    this.redrawTerrainAndFlora();
  }

  private getSurfacePoint(xNorm: number): { x: number; y: number } {
    const clamped = Math.max(0, Math.min(1, xNorm));
    const idxFloat = clamped * (COLUMN_COUNT - 1);
    const i0 = Math.floor(idxFloat);
    const i1 = Math.min(COLUMN_COUNT - 1, i0 + 1);
    const t = idxFloat - i0;
    const elev =
      this.sim.columns[i0].elevationNorm * (1 - t) +
      this.sim.columns[i1].elevationNorm * t;
    const x = this.islandLeft + clamped * (this.islandRight - this.islandLeft);
    const y = this.seaLineY - elev * this.peakHeight;
    return { x, y };
  }

  private tryDisperseAtScreen(sx: number, sy: number, isClick: boolean): void {
    // Ignore clicks in the very top HUD or bottom species dock margins
    if (sy < 54 || sy > this.viewH - 78) return;
    if (sx < this.islandLeft - 30 || sx > this.islandRight + 30) return;

    const xNorm = Math.max(0, Math.min(1, (sx - this.islandLeft) / (this.islandRight - this.islandLeft)));
    const result = this.sim.disperseAt(xNorm);
    this.lastDisperseTime = this.time.now;

    const surf = this.getSurfacePoint(xNorm);
    if (result.ok) {
      this.audio.playSfx('seed', { volume: 0.45, jitter: 0.14, minGapMs: 75 });
      this.spawnSporeBurst(surf.x, surf.y - 12, this.sim.selectedSpecies);
      this.syncUI();
    } else if (isClick && result.reason && this.time.now - this.lastRejectToastTime > 700) {
      this.lastRejectToastTime = this.time.now;
      this.audio.playSfx('reject', { volume: 0.4 });
      this.spawnFloatingNotice(surf.x, surf.y - 36, result.reason);
    }
  }

  private spawnFloatingNotice(x: number, y: number, message: string): void {
    const clampedX = Math.max(150, Math.min(this.viewW - 150, x));
    const txt = this.add
      .text(clampedX, y, message, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#ffe4b8',
        backgroundColor: 'rgba(22,28,32,0.88)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(50);

    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 1550,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnSporeBurst(x: number, y: number, species: SpeciesId): void {
    const colorMap: Record<SpeciesId, number> = {
      lichen: 0xaee89a,
      grass: 0xead46c,
      shrub: 0x76c26b,
      pine: 0x5ea875,
      oak: 0xf2c85b,
    };
    const col = colorMap[species];
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 34,
        y: y - 16 - Math.random() * 24,
        vx: (Math.random() - 0.5) * 38,
        vy: 18 + Math.random() * 28,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        size: 2.5 + Math.random() * 2.5,
        color: col,
        alpha: 0.95,
        kind: 'spore',
      });
    }
  }

  public syncUI(): void {
    this.ui.update(this.sim.getSnapshot(), this.sim.getMaxSoilDepth());
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.elapsedSec += dt;

    if (this.sim.screen === 'playing') {
      this.sim.step(dt);
    }

    this.updateWeatherAndParticles(dt);
    this.updateFauna(dt);
    this.redrawTerrainAndFlora();

    this.uiSyncAccum += dt;
    if (this.uiSyncAccum >= 0.14) {
      this.uiSyncAccum = 0;
      this.syncUI();
    }
  }

  private updateWeatherAndParticles(dt: number): void {
    // Smooth atmospheric weather tint
    const targetTint =
      this.sim.weather === 'rain'
        ? { color: 0x1e3a52, alpha: 0.24 }
        : this.sim.weather === 'ash'
          ? { color: 0x3b3530, alpha: 0.34 }
          : { color: 0xf5d98e, alpha: this.sim.getSnapshot().stage === 'Climax Woodland' ? 0.06 : 0 };
    this.weatherTint.setFillStyle(targetTint.color, targetTint.alpha);

    // Distant volcano subtle steam wisps
    if (Math.random() < dt * 2.8) {
      this.particles.push({
        x: this.viewW * 0.58 + (Math.random() - 0.5) * 18,
        y: this.viewH * 0.32,
        vx: 10 + Math.random() * 10,
        vy: -16 - Math.random() * 14,
        life: 0,
        maxLife: 2.8 + Math.random() * 1.4,
        size: 6 + Math.random() * 8,
        color: 0xe6edf2,
        alpha: 0.22,
        kind: 'steam',
      });
    }

    // Rainstorm streaks
    if (this.sim.weather === 'rain') {
      const count = Math.min(10, Math.ceil(dt * 120));
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * (this.viewW + 140),
          y: -15,
          vx: -115,
          vy: 480 + Math.random() * 140,
          life: 0,
          maxLife: 1.8,
          size: 1.6,
          color: 0xbde4ff,
          alpha: 0.55,
          kind: 'rain',
        });
      }
    }

    // Heavy Ash Fall flakes
    if (this.sim.weather === 'ash') {
      const count = Math.min(7, Math.ceil(dt * 70));
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * this.viewW,
          y: -10,
          vx: -24 + Math.random() * 48,
          vy: 42 + Math.random() * 38,
          life: 0,
          maxLife: 6.5,
          size: 2.4 + Math.random() * 2.5,
          color: 0x5c5752,
          alpha: 0.72,
          kind: 'ash',
        });
      }
    }

    // Spot fire embers
    for (const c of this.sim.columns) {
      if (c.burnTimer > 0 && Math.random() < dt * 16) {
        const pt = this.getSurfacePoint(c.xNorm);
        this.particles.push({
          x: pt.x + (Math.random() - 0.5) * 28,
          y: pt.y - 6,
          vx: (Math.random() - 0.5) * 26,
          vy: -45 - Math.random() * 55,
          life: 0,
          maxLife: 0.8 + Math.random() * 0.5,
          size: 3 + Math.random() * 3.5,
          color: Math.random() < 0.5 ? 0xff7b29 : 0xffd24d,
          alpha: 0.9,
          kind: 'ember',
        });
      }
    }

    // Butterflies once meadow/woodland flourishes
    const snap = this.sim.getSnapshot();
    if (snap.canopyCover >= 35 && this.sim.weather === 'sunny' && Math.random() < dt * 2.2) {
      const xNorm = 0.15 + Math.random() * 0.7;
      const pt = this.getSurfacePoint(xNorm);
      this.particles.push({
        x: pt.x,
        y: pt.y - 24 - Math.random() * 55,
        vx: (Math.random() - 0.5) * 32,
        vy: (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: 3.5,
        size: 3.2,
        color: Math.random() < 0.5 ? 0xffe478 : 0x9be6ff,
        alpha: 0.9,
        kind: 'butterfly',
      });
    }

    // Decay lightning flash
    if (this.lightningAlpha > 0) {
      this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 2.8);
    }

    // Integrate & draw particles
    this.fxGfx.clear();
    if (this.lightningAlpha > 0.02 && this.lightningColIndex >= 0) {
      const pt = this.getSurfacePoint(this.sim.columns[this.lightningColIndex].xNorm);
      this.fxGfx.lineStyle(3.5, 0xfff8cf, this.lightningAlpha);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(pt.x + 28, 0);
      this.fxGfx.lineTo(pt.x - 10, pt.y * 0.35);
      this.fxGfx.lineTo(pt.x + 14, pt.y * 0.65);
      this.fxGfx.lineTo(pt.x, pt.y);
      this.fxGfx.strokePath();
    }

    const alive: FloatingParticle[] = [];
    for (const p of this.particles) {
      p.life += dt;
      if (p.life >= p.maxLife || p.y > this.viewH + 30) continue;

      if (p.kind === 'butterfly') {
        p.vy += Math.sin(this.elapsedSec * 7 + p.x) * 24 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const fade = 1 - p.life / p.maxLife;
      const a = p.alpha * (p.kind === 'rain' ? 1 : fade);

      if (p.kind === 'rain') {
        this.fxGfx.lineStyle(p.size, p.color, a);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(p.x, p.y);
        this.fxGfx.lineTo(p.x - 6, p.y + 18);
        this.fxGfx.strokePath();
      } else {
        this.fxGfx.fillStyle(p.color, a);
        this.fxGfx.fillCircle(p.x, p.y, p.size);
      }

      alive.push(p);
    }
    this.particles = alive.slice(-260);
  }

  private updateFauna(dt: number): void {
    const snap = this.sim.getSnapshot();
    const targetBirds = snap.canopyCover >= 58 ? 4 : snap.canopyCover >= 25 ? 2 : 0;
    const targetDeer = snap.canopyCover >= 64 ? 2 : snap.canopyCover >= 42 ? 1 : 0;

    while (this.birds.length < targetBirds) {
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const sp = this.add.sprite(0, 0, 'fauna_bird_fly').setDepth(32);
      sp.play('bird_fly');
      sp.setScale(0.11);
      sp.setFlipX(dir < 0);
      this.birds.push({
        sprite: sp,
        xNorm: dir === 1 ? -0.05 : 1.05,
        yFrac: 0.2 + Math.random() * 0.22,
        speed: 0.045 + Math.random() * 0.035,
        dir,
        bobPhase: Math.random() * Math.PI * 2,
      });
    }

    while (this.deer.length < targetDeer) {
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const sp = this.add.sprite(0, 0, 'fauna_deer_walk').setOrigin(0.5, 0.92).setDepth(30);
      sp.play('deer_walk');
      sp.setScale(0.13);
      sp.setFlipX(dir < 0);
      this.deer.push({
        sprite: sp,
        xNorm: 0.25 + Math.random() * 0.5,
        speed: 0.018 + Math.random() * 0.01,
        dir,
        pauseTimer: 0,
      });
    }

    this.sim.faunaCount = this.birds.length + this.deer.length;

    for (const b of this.birds) {
      b.xNorm += b.dir * b.speed * dt;
      if (b.xNorm > 1.12) {
        b.dir = -1;
        b.sprite.setFlipX(true);
      } else if (b.xNorm < -0.12) {
        b.dir = 1;
        b.sprite.setFlipX(false);
      }
      const px = b.xNorm * this.viewW;
      const py = b.yFrac * this.viewH + Math.sin(this.elapsedSec * 3.2 + b.bobPhase) * 14;
      b.sprite.setPosition(px, py);
    }

    for (const d of this.deer) {
      if (d.pauseTimer > 0) {
        d.pauseTimer -= dt;
      } else {
        d.xNorm += d.dir * d.speed * dt;
        if (d.xNorm > 0.82) {
          d.dir = -1;
          d.sprite.setFlipX(true);
          d.pauseTimer = 1.4;
        } else if (d.xNorm < 0.18) {
          d.dir = 1;
          d.sprite.setFlipX(false);
          d.pauseTimer = 1.4;
        }
      }
      const pt = this.getSurfacePoint(d.xNorm);
      d.sprite.setPosition(pt.x, pt.y + 4);
    }

    // Beetle swarm sprites around affected columns
    const affectedCols = this.sim.columns.filter((c) => c.beetleTimer > 0);
    for (let i = 0; i < this.beetleSprites.length; i++) {
      const b = this.beetleSprites[i];
      if (affectedCols.length === 0) {
        b.setVisible(false);
        continue;
      }
      const col = affectedCols[i % affectedCols.length];
      const pt = this.getSurfacePoint(col.xNorm);
      const orbit = this.elapsedSec * 4.5 + i * 1.3;
      b.setVisible(true);
      b.setScale(0.095);
      b.setPosition(
        pt.x + Math.cos(orbit) * (20 + (i % 3) * 10),
        pt.y - 36 - (i % 4) * 18 + Math.sin(orbit * 1.4) * 12
      );
      b.setFlipX(Math.sin(orbit) < 0);
    }
  }

  private redrawTerrainCanvas(): void {
    if (!this.terrainCanvasTex) return;
    const ctx = this.terrainCanvasTex.getContext();
    const w = this.terrainCanvasTex.width;
    const h = this.terrainCanvasTex.height;
    const cols = this.sim.columns;
    const maxSoilPx = Math.min(54, this.peakHeight * 0.42);
    const waterTopY = this.seaLineY + 14;

    ctx.clearRect(0, 0, w, h);

    // Build smooth surface points
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < COLUMN_COUNT; i++) {
      pts.push(this.getSurfacePoint(cols[i].xNorm));
    }

    // 1. Volcanic basalt dome cross-section
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(this.islandLeft - 22, h + 4);
    ctx.lineTo(this.islandLeft - 14, waterTopY + 4);
    for (let i = 0; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.lineTo(this.islandRight + 14, waterTopY + 4);
    ctx.lineTo(this.islandRight + 22, h + 4);
    ctx.closePath();

    ctx.fillStyle = this.basaltPattern || '#24292e';
    ctx.fill();

    // Subtle dark volcanic depth shading toward the underwater base
    ctx.clip();
    const rockGrad = ctx.createLinearGradient(0, this.seaLineY - this.peakHeight, 0, h);
    rockGrad.addColorStop(0, 'rgba(18, 22, 26, 0.12)');
    rockGrad.addColorStop(0.55, 'rgba(14, 18, 22, 0.34)');
    rockGrad.addColorStop(1, 'rgba(10, 14, 18, 0.72)');
    ctx.fillStyle = rockGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Dynamic fertile soil stratum hugging the island surface
    const hasSoil = cols.some((c) => c.soilDepth > 1.5);
    if (hasSoil) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x - 10, pts[0].y + 8);
      for (let i = 0; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.lineTo(pts[pts.length - 1].x + 10, pts[pts.length - 1].y + 8);
      for (let i = pts.length - 1; i >= 0; i--) {
        const thick = (cols[i].soilDepth / 100) * maxSoilPx;
        ctx.lineTo(pts[i].x, pts[i].y + thick);
      }
      ctx.closePath();

      ctx.fillStyle = this.soilPattern || '#4e3522';
      ctx.fill();

      // Soft continuous nutrient color glow inside the soil stratum
      ctx.clip();
      for (let i = 0; i < pts.length; i++) {
        const c = cols[i];
        if (c.soilDepth < 3) continue;
        const thick = (c.soilDepth / 100) * maxSoilPx;
        const cy = pts[i].y + thick * 0.5;
        const rad = Math.max(18, thick * 1.15);
        const alpha = Math.min(0.46, (c.nutrients / 100) * 0.42);
        const rgb =
          c.moisture > 72
            ? '92, 222, 184'
            : c.nutrients > 62
              ? '168, 232, 108'
              : '234, 192, 98';
        const g = ctx.createRadialGradient(pts[i].x, cy, 2, pts[i].x, cy, rad);
        g.addColorStop(0, `rgba(${rgb}, ${alpha.toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(pts[i].x - rad, cy - rad, rad * 2, rad * 2);
      }
      ctx.restore();

      // Subtle warm-dark geological boundary between soil and basalt
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const thick = (cols[i].soilDepth / 100) * maxSoilPx;
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y + thick);
        else ctx.lineTo(pts[i].x, pts[i].y + thick);
      }
      ctx.strokeStyle = 'rgba(24, 18, 12, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // 3. Crisp hand-inked island contour outline
    ctx.beginPath();
    ctx.moveTo(this.islandLeft - 14, waterTopY + 4);
    for (let i = 0; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.lineTo(this.islandRight + 14, waterTopY + 4);
    ctx.strokeStyle = 'rgba(22, 28, 32, 0.9)';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 4. Translucent coastal sea foreground band so the island rises cleanly from the ocean
    const seaGrad = ctx.createLinearGradient(0, waterTopY, 0, h);
    seaGrad.addColorStop(0, 'rgba(38, 128, 148, 0.56)');
    seaGrad.addColorStop(0.45, 'rgba(24, 86, 106, 0.72)');
    seaGrad.addColorStop(1, 'rgba(14, 48, 66, 0.88)');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, waterTopY, w, h - waterTopY);

    this.terrainCanvasTex.refresh();
  }

  private redrawTerrainAndFlora(): void {
    const cols = this.sim.columns;

    // Redraw terrain texture at ~10 Hz or immediately when dirty
    if (this.terrainDirty || this.elapsedSec - this.lastTerrainRedrawTime >= 0.1) {
      this.terrainDirty = false;
      this.lastTerrainRedrawTime = this.elapsedSec;
      this.redrawTerrainCanvas();
    }

    // Animated shoreline water foam shimmer
    this.terrainOverlayGfx.clear();
    const waveShift = Math.sin(this.elapsedSec * 1.8) * 3;
    this.terrainOverlayGfx.lineStyle(2.5, 0xe4f7f5, 0.52);
    this.terrainOverlayGfx.beginPath();
    this.terrainOverlayGfx.moveTo(0, this.seaLineY + 15 + waveShift);
    this.terrainOverlayGfx.lineTo(this.viewW, this.seaLineY + 15 - waveShift);
    this.terrainOverlayGfx.strokePath();

    // 4. Position & scale flora sprites for each column
    const worldScale = Math.min(1, this.viewH / 720);
    const windSway = Math.sin(this.elapsedSec * 1.7) * 0.035;

    for (let i = 0; i < COLUMN_COUNT; i++) {
      const c = cols[i];
      const vis = this.colVisuals[i];
      const pt = this.getSurfacePoint(c.xNorm);
      const sway = windSway * Math.sin(this.elapsedSec * 1.3 + vis.swayPhase);

      // Charred snag (Secondary Succession)
      if (c.hasSnag) {
        const s = (155 / 512) * worldScale;
        vis.snag.setVisible(true).setPosition(pt.x, pt.y + 6).setScale(s);
      } else {
        vis.snag.setVisible(false);
      }

      // Lichen & Moss
      if (c.lichen > 0.02) {
        const sc = ((SPECIES.lichen.maxHeightPx / 128) * (0.45 + c.lichen * 0.65)) * worldScale;
        vis.lichen.setVisible(true).setPosition(pt.x, pt.y + 4).setScale(sc);
      } else {
        vis.lichen.setVisible(false);
      }

      // Meadow Grass
      if (c.grass > 0.02) {
        const sc = ((SPECIES.grass.maxHeightPx / 256) * (0.35 + c.grass * 0.7)) * worldScale;
        vis.grass.setVisible(true).setPosition(pt.x, pt.y + 5).setScale(sc).setRotation(sway * 1.4);
      } else {
        vis.grass.setVisible(false);
      }

      // Hardy Shrub
      if (c.shrub > 0.02) {
        const sc = ((SPECIES.shrub.maxHeightPx / 256) * (0.32 + c.shrub * 0.72)) * worldScale;
        vis.shrub.setVisible(true).setPosition(pt.x + 5, pt.y + 6).setScale(sc).setRotation(sway * 0.8);
      } else {
        vis.shrub.setVisible(false);
      }

      // Pioneer Pine
      if (c.pine > 0.02) {
        const sc = ((SPECIES.pine.maxHeightPx / 512) * (0.28 + c.pine * 0.78)) * worldScale;
        vis.pine.setVisible(true).setPosition(pt.x - 4, pt.y + 6).setScale(sc).setRotation(sway * 0.65);
        if (c.beetleTimer > 0) {
          vis.pine.setTint(0xd8a86a);
        } else {
          vis.pine.clearTint();
        }
      } else {
        vis.pine.setVisible(false);
      }

      // Climax Oak
      if (c.oak > 0.02) {
        const sc = ((SPECIES.oak.maxHeightPx / 512) * (0.26 + c.oak * 0.82)) * worldScale;
        vis.oak.setVisible(true).setPosition(pt.x + 2, pt.y + 8).setScale(sc).setRotation(sway * 0.45);
      } else {
        vis.oak.setVisible(false);
      }
    }
  }
}

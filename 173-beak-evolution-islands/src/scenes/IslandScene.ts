import Phaser from 'phaser';
import { BARRIER_X, GROUND_BASE_Y, IslandSimulation, WORLD_WIDTH } from '../simulation';
import { IslandAudio } from '../audio';
import { FieldJournalUI } from '../ui';
import { Finch, FoodItem } from '../types';

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export class IslandScene extends Phaser.Scene {
  private sim!: IslandSimulation;
  private audio!: IslandAudio;
  private ui!: FieldJournalUI;

  private skyTile!: Phaser.GameObjects.TileSprite;
  private volcanoTile!: Phaser.GameObjects.TileSprite;
  private groundTile!: Phaser.GameObjects.TileSprite;
  private naturalistBoat!: Phaser.GameObjects.Image;
  private barrierSprite!: Phaser.GameObjects.Image;
  private tideRect!: Phaser.GameObjects.Rectangle;
  private weatherOverlay!: Phaser.GameObjects.Rectangle;

  private bushSprites = new Map<number, Phaser.GameObjects.Image>();
  private holeSprites = new Map<number, Phaser.GameObjects.Image>();
  private finchSprites = new Map<number, Phaser.GameObjects.Image>();
  private foodGfx!: Phaser.GameObjects.Graphics;
  private feedbackGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private hawkSprite!: Phaser.GameObjects.Image;
  private hawkShadow!: Phaser.GameObjects.Ellipse;

  private zoneLabelLeft!: Phaser.GameObjects.Text;
  private zoneLabelRight!: Phaser.GameObjects.Text;

  private weatherParticles: WeatherParticle[] = [];
  private uiSyncAccum = 0;
  private boatPhase = 0;
  private isDragging = false;
  private dragStartX = 0;
  private camStartScrollX = 0;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'IslandScene' });
  }

  setDependencies(sim: IslandSimulation, audio: IslandAudio, ui: FieldJournalUI): void {
    this.sim = sim;
    this.audio = audio;
    this.ui = ui;
  }

  preload(): void {
    this.load.image('island_sky', 'assets/backgrounds/island_sky.png');
    this.load.image('volcano_mid', 'assets/backgrounds/volcano_mid.png');
    this.load.image('island_ground', 'assets/backgrounds/island_ground.png');

    this.load.image('finch_thin', 'assets/sprites/finch_thin.png');
    this.load.image('finch_medium', 'assets/sprites/finch_medium.png');
    this.load.image('finch_thick', 'assets/sprites/finch_thick.png');
    this.load.image('hawk', 'assets/sprites/hawk.png');
    this.load.image('berry_bush', 'assets/sprites/berry_bush.png');
    this.load.image('seed_bush', 'assets/sprites/seed_bush.png');
    this.load.image('volcanic_barrier', 'assets/sprites/volcanic_barrier.png');
    this.load.image('watering_hole', 'assets/sprites/watering_hole.png');
    this.load.image('naturalist_boat', 'assets/sprites/naturalist_boat.png');
  }

  create(): void {
    // Clear display object maps & interaction state on restart
    this.bushSprites.clear();
    this.holeSprites.clear();
    this.finchSprites.clear();
    this.weatherParticles = [];
    this.isDragging = false;
    this.dragStartX = 0;
    this.camStartScrollX = 0;
    this.uiSyncAccum = 0;
    this.boatPhase = 0;

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_WIDTH, 720);

    // 1. Parallax Sky
    this.skyTile = this.add
      .tileSprite(0, 0, WORLD_WIDTH, 720, 'island_sky')
      .setOrigin(0, 0)
      .setDepth(0);
    this.skyTile.setTileScale(0.75, 0.72);

    // 2. Naturalist Sailing Boat on distant ocean horizon
    this.naturalistBoat = this.add
      .image(280, 355, 'naturalist_boat')
      .setScale(0.36)
      .setDepth(2)
      .setAlpha(0.92);

    // 3. Parallax Volcanic Peaks Midground
    this.volcanoTile = this.add
      .tileSprite(0, 40, WORLD_WIDTH, 680, 'volcano_mid')
      .setOrigin(0, 0)
      .setDepth(3);
    this.volcanoTile.setTileScale(0.72, 0.68);

    // 4. Island Ground Strip (extends cleanly past bottom edge)
    this.groundTile = this.add
      .tileSprite(0, 128, WORLD_WIDTH, 720, 'island_ground')
      .setOrigin(0, 0)
      .setDepth(5);
    this.groundTile.setTileScale(0.68, 0.64);

    // 5. Rising Tide Water Overlay (depth 6)
    this.tideRect = this.add
      .rectangle(WORLD_WIDTH / 2, 610, WORLD_WIDTH, 130, 0x2a8899, 0.0)
      .setDepth(6);

    // 6. Watering Holes
    for (const hole of this.sim.wateringHoles) {
      const img = this.add
        .image(hole.x, hole.y, 'watering_hole')
        .setOrigin(0.5, 0.65)
        .setScale(0.38)
        .setDepth(7);
      this.holeSprites.set(hole.id, img);
    }

    // 7. Berry & Hard-Seed Bushes
    for (const bush of this.sim.bushes) {
      const key = bush.kind === 'berry' ? 'berry_bush' : 'seed_bush';
      const img = this.add
        .image(bush.x, bush.y, key)
        .setOrigin(0.5, 0.88)
        .setScale(0.52)
        .setDepth(8);
      this.bushSprites.set(bush.id, img);
    }

    // 8. Food graphics (berries & thorny seeds)
    this.foodGfx = this.add.graphics().setDepth(9);

    // 9. Isolating Volcanic Barrier Spire (hidden until toggled)
    this.barrierSprite = this.add
      .image(BARRIER_X, GROUND_BASE_Y + 34, 'volcanic_barrier')
      .setOrigin(0.5, 0.92)
      .setScale(0.82)
      .setDepth(14)
      .setVisible(this.sim.barrierActive);

    // Zone headers for split-island speciation mode
    this.zoneLabelLeft = this.add
      .text(BARRIER_X - 240, 290, 'WEST COVE\n(Windward Berries)', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fdf6e3',
        stroke: '#2b1e13',
        strokeThickness: 4,
        align: 'center'
      })
      .setOrigin(0.5)
      .setDepth(16)
      .setVisible(false);

    this.zoneLabelRight = this.add
      .text(BARRIER_X + 240, 290, 'EAST RIDGE\n(Rain-Shadow Seeds)', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fdf6e3',
        stroke: '#2b1e13',
        strokeThickness: 4,
        align: 'center'
      })
      .setOrigin(0.5)
      .setDepth(16)
      .setVisible(false);

    // 10. Hawk shadow & Hawk predator
    this.hawkShadow = this.add
      .ellipse(-200, GROUND_BASE_Y + 4, 95, 22, 0x1a120a, 0.28)
      .setDepth(10)
      .setVisible(false);

    this.hawkSprite = this.add
      .image(-200, 120, 'hawk')
      .setOrigin(0.5, 0.5)
      .setScale(0.42)
      .setDepth(18)
      .setVisible(false);

    // 11. Feedback particles & Weather overlay
    this.feedbackGfx = this.add.graphics().setDepth(19);
    this.weatherGfx = this.add.graphics().setDepth(20);
    this.weatherOverlay = this.add
      .rectangle(WORLD_WIDTH / 2, 360, WORLD_WIDTH, 720, 0x000000, 0)
      .setDepth(21);

    // Seed weather particles
    for (let i = 0; i < 90; i++) {
      this.weatherParticles.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * 680,
        vx: 0,
        vy: 120,
        size: 2 + Math.random() * 2.5,
        alpha: 0.4 + Math.random() * 0.4
      });
    }

    // Camera panning & finch click-to-inspect
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();

      // Check if user tapped/clicked a finch
      const worldPt = cam.getWorldPoint(pointer.x, pointer.y);
      let closest: Finch | null = null;
      let bestDist = 34;
      for (const f of this.sim.finches) {
        if (!f.alive) continue;
        const d = Math.hypot(f.x - worldPt.x, f.y - 14 - worldPt.y);
        if (d < bestDist) {
          bestDist = d;
          closest = f;
        }
      }
      if (closest) {
        this.sim.selectedFinchId = closest.id;
        this.audio.playChirp(closest.beakDepth);
        this.ui.sync();
        return;
      }

      this.isDragging = true;
      this.dragStartX = pointer.x;
      this.camStartScrollX = cam.scrollX;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging) return;
      const dx = (this.dragStartX - pointer.x) / cam.zoom;
      cam.scrollX = Phaser.Math.Clamp(this.camStartScrollX + dx, 0, Math.max(0, WORLD_WIDTH - cam.width / cam.zoom));
    });

    this.input.on('pointerup', () => {
      this.isDragging = false;
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    }

    // Responsive camera framing
    this.updateCameraLayout();
    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });
  }

  private updateCameraLayout(): void {
    const cam = this.cameras.main;
    const vw = this.scale.width;
    const vh = this.scale.height;

    // Fit vertical 720 world height smoothly while allowing wide panoramic view
    const zoomY = vh / 700;
    const zoomX = vw / WORLD_WIDTH;
    const zoom = Math.max(zoomX, zoomY * 0.92);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH / 2, 365);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);

    this.handlePanInput(dt);
    this.sim.step(dt);
    this.processSimEvents();
    this.syncWorldVisuals(dt);

    this.uiSyncAccum += dt;
    if (this.uiSyncAccum >= 0.18) {
      this.uiSyncAccum = 0;
      this.ui.sync();
    }
  }

  private handlePanInput(dt: number): void {
    if (this.sim.screen !== 'playing') return;
    const cam = this.cameras.main;
    let panDir = 0;

    if (this.cursors?.left?.isDown || this.keyA?.isDown) panDir -= 1;
    if (this.cursors?.right?.isDown || this.keyD?.isDown) panDir += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.25) {
        panDir += pad.axes[0];
      }
    }

    if (panDir !== 0) {
      cam.scrollX += panDir * 420 * dt;
    }
  }

  private processSimEvents(): void {
    const events = this.sim.consumeEvents();
    for (const ev of events) {
      switch (ev.type) {
        case 'eat_berry':
          this.audio.playBerryEat();
          if (Math.random() < 0.22 && ev.beakDepth) this.audio.playChirp(ev.beakDepth);
          break;
        case 'crack_seed':
          this.audio.playSeedCrack();
          if (Math.random() < 0.22 && ev.beakDepth) this.audio.playChirp(ev.beakDepth);
          break;
        case 'hawk_appear':
          this.audio.playHawkCry();
          break;
        case 'season_change':
          this.audio.playSeasonChime();
          this.ui.sync();
          break;
        case 'expedition_complete':
          this.audio.playSeasonChime();
          this.ui.sync();
          break;
      }
    }
  }

  private syncWorldVisuals(dt: number): void {
    const cfg = this.sim.getCurrentSeasonConfig();

    // Gentle boat bobbing on the ocean bay
    this.boatPhase += dt * 1.4;
    this.naturalistBoat.y = 354 + Math.sin(this.boatPhase) * 4.5;
    this.naturalistBoat.rotation = Math.sin(this.boatPhase * 0.8) * 0.03;
    this.naturalistBoat.x = 260 + Math.sin(this.boatPhase * 0.12) * 55;

    // Weather tint & atmosphere
    let overlayColor = 0x000000;
    let overlayAlpha = 0.0;
    let skyTint = 0xffffff;
    if (cfg.weather === 'drought') {
      overlayColor = 0xd99b43;
      overlayAlpha = 0.14;
      skyTint = 0xffe4b8;
    } else if (cfg.weather === 'volcanic_ash') {
      overlayColor = 0x3b3532;
      overlayAlpha = 0.24;
      skyTint = 0xb5aba4;
    } else if (cfg.weather === 'monsoon') {
      overlayColor = 0x1c3d52;
      overlayAlpha = 0.2;
      skyTint = 0x9bb7c7;
    } else if (cfg.weather === 'heatwave') {
      overlayColor = 0xe36c2d;
      overlayAlpha = 0.16;
      skyTint = 0xffd5a6;
    } else if (cfg.weather === 'windstorm') {
      overlayColor = 0x35515e;
      overlayAlpha = 0.12;
      skyTint = 0xc5d8e0;
    }
    this.skyTile.setTint(skyTint);
    this.weatherOverlay.setFillStyle(overlayColor, overlayAlpha);

    // Rising tides water animation
    const targetTideAlpha = cfg.tideRise ? 0.56 : 0.0;
    const targetTideY = cfg.tideRise ? 592 + Math.sin(this.boatPhase * 2) * 3 : 660;
    this.tideRect.setAlpha(Phaser.Math.Linear(this.tideRect.alpha, targetTideAlpha, dt * 3));
    this.tideRect.y = Phaser.Math.Linear(this.tideRect.y, targetTideY, dt * 3);

    // Barrier & zone labels
    this.barrierSprite.setVisible(this.sim.barrierActive);
    this.zoneLabelLeft.setVisible(this.sim.barrierActive && this.sim.screen === 'playing');
    this.zoneLabelRight.setVisible(this.sim.barrierActive && this.sim.screen === 'playing');

    // Bush vitality & flooding
    for (const bush of this.sim.bushes) {
      const img = this.bushSprites.get(bush.id);
      if (!img) continue;
      const scale = 0.42 + bush.vitality * 0.16;
      img.setScale(scale);
      if (bush.flooded) {
        img.setTint(0x6e9aa8);
      } else if (cfg.weather === 'volcanic_ash' && bush.kind === 'berry') {
        img.setTint(0x8c8782);
      } else if (cfg.weather === 'drought' && bush.kind === 'berry') {
        img.setTint(0xb5a179);
      } else {
        img.clearTint();
      }
    }

    // Watering holes (dim/cracked during heatwave)
    for (const hole of this.sim.wateringHoles) {
      const img = this.holeSprites.get(hole.id);
      if (!img) continue;
      if (hole.waterLevel <= 0.1) {
        img.setTint(0x8c7356);
        img.setAlpha(0.75);
      } else {
        img.clearTint();
        img.setAlpha(1);
      }
    }

    // Draw food items (soft ruby berries vs. hard brown thorny seeds)
    this.drawFoods(this.sim.foods);

    // Sync finch sprites
    this.syncFinchSprites();

    // Sync hawk
    if (this.sim.hawk.active) {
      this.hawkSprite.setVisible(true);
      this.hawkSprite.setPosition(this.sim.hawk.x, this.sim.hawk.y);
      this.hawkSprite.setFlipX(this.sim.hawk.vx < 0);
      const wingBob = 1 + Math.sin(this.sim.hawk.flapPhase) * 0.08;
      this.hawkSprite.setScale(0.42, 0.42 * wingBob);
      this.hawkShadow.setVisible(true);
      this.hawkShadow.setPosition(this.sim.hawk.x, GROUND_BASE_Y + 8);
    } else {
      this.hawkSprite.setVisible(false);
      this.hawkShadow.setVisible(false);
    }

    // Weather particles
    this.updateWeatherParticles(dt, cfg.weather);
  }

  private drawFoods(foods: FoodItem[]): void {
    this.foodGfx.clear();
    for (const food of foods) {
      if (food.eaten) continue;
      if (food.kind === 'berry') {
        // Soft plump ruby berry with pale highlight
        this.foodGfx.fillStyle(0xc82333, 1);
        this.foodGfx.fillCircle(food.x, food.y, 4.5);
        this.foodGfx.fillStyle(0xff8fa3, 0.85);
        this.foodGfx.fillCircle(food.x - 1.3, food.y - 1.3, 1.5);
      } else {
        // Hard thorny nut/seed pod
        this.foodGfx.fillStyle(0x5c3818, 1);
        this.foodGfx.fillCircle(food.x, food.y, 5.2);
        this.foodGfx.lineStyle(1.4, 0x2b1808, 1);
        this.foodGfx.strokeCircle(food.x, food.y, 5.2);
        this.foodGfx.fillStyle(0xa87643, 0.9);
        this.foodGfx.fillCircle(food.x - 1.2, food.y - 1.4, 1.8);
      }
    }
  }

  private syncFinchSprites(): void {
    const activeIds = new Set<number>();
    this.feedbackGfx.clear();

    for (const f of this.sim.finches) {
      if (!f.alive) continue;
      activeIds.add(f.id);

      let spr = this.finchSprites.get(f.id);
      const texKey = f.morph === 'thin' ? 'finch_thin' : f.morph === 'thick' ? 'finch_thick' : 'finch_medium';

      if (!spr) {
        spr = this.add.image(f.x, f.y, texKey).setOrigin(0.5, 0.85).setDepth(12);
        this.finchSprites.set(f.id, spr);
      }

      // Expressive hopping & fluttering animation
      const hopOffset =
        f.state === 'hopping' || f.state === 'fleeing'
          ? Math.abs(Math.sin(f.hopPhase)) * (f.state === 'fleeing' ? 14 : 7)
          : f.state === 'flying'
            ? Math.sin(f.flapPhase) * 6
            : 0;

      spr.setPosition(f.x, f.y - hopOffset);
      spr.setFlipX(!f.facingRight);

      // Subtle ground contact shadow so finches pop cleanly against lush foliage
      this.feedbackGfx.fillStyle(0x1b1209, 0.28);
      this.feedbackGfx.fillEllipse(f.x, f.y + 2, 26, 8);

      // Natural size variation proportional to beak depth
      const baseScale = 0.255 + ((f.beakDepth - 6) / 8) * 0.04;
      const squashY = f.state === 'eating' ? 0.92 : 1.0;
      spr.setScale(baseScale, baseScale * squashY);
      spr.setRotation(f.state === 'eating' ? (f.facingRight ? 0.22 : -0.22) : 0);

      // Highlight selected finch
      if (this.sim.selectedFinchId === f.id) {
        this.feedbackGfx.lineStyle(2.5, 0xfff2b2, 0.95);
        this.feedbackGfx.strokeCircle(f.x, f.y - 22 - hopOffset, 24);
      }

      // Visual foraging feedback (green sparkle on eat, red X when thin beak can't crack hard nut)
      if (f.feedbackTimer > 0 && f.lastFeedback) {
        const fx = f.x + (f.facingRight ? 16 : -16);
        const fy = f.y - 34 - hopOffset;
        if (f.lastFeedback === 'eat') {
          this.feedbackGfx.fillStyle(0x47c96b, f.feedbackTimer);
          this.feedbackGfx.fillCircle(fx, fy, 4.5);
        } else if (f.lastFeedback === 'cant_crack') {
          this.feedbackGfx.lineStyle(2.2, 0xd93829, f.feedbackTimer);
          this.feedbackGfx.beginPath();
          this.feedbackGfx.moveTo(fx - 4, fy - 4);
          this.feedbackGfx.lineTo(fx + 4, fy + 4);
          this.feedbackGfx.moveTo(fx + 4, fy - 4);
          this.feedbackGfx.lineTo(fx - 4, fy + 4);
          this.feedbackGfx.strokePath();
        } else if (f.lastFeedback === 'drink') {
          this.feedbackGfx.fillStyle(0x4cc9f0, f.feedbackTimer);
          this.feedbackGfx.fillCircle(fx, fy, 4);
        }
      }
    }

    // Clean up sprites of dead/removed finches
    for (const [id, spr] of this.finchSprites.entries()) {
      if (!activeIds.has(id)) {
        spr.destroy();
        this.finchSprites.delete(id);
      }
    }
  }

  private updateWeatherParticles(dt: number, weather: string): void {
    this.weatherGfx.clear();

    const showRain = weather === 'berry_boom' || weather === 'monsoon';
    const showAsh = weather === 'volcanic_ash';
    const showWind = weather === 'windstorm';
    const showDust = weather === 'drought' || weather === 'heatwave';

    if (!showRain && !showAsh && !showWind && !showDust) return;

    for (const p of this.weatherParticles) {
      if (showRain) {
        const heavy = weather === 'monsoon';
        p.vx = heavy ? -140 : -35;
        p.vy = heavy ? 480 : 280;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        this.weatherGfx.lineStyle(heavy ? 1.8 : 1.2, 0xd9eef7, heavy ? 0.52 : 0.32);
        this.weatherGfx.beginPath();
        this.weatherGfx.moveTo(p.x, p.y);
        this.weatherGfx.lineTo(p.x + p.vx * 0.03, p.y + p.vy * 0.03);
        this.weatherGfx.strokePath();
      } else if (showAsh) {
        p.vx = -22 + Math.sin(p.y * 0.03) * 18;
        p.vy = 52;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        this.weatherGfx.fillStyle(0x45403d, 0.58);
        this.weatherGfx.fillCircle(p.x, p.y, p.size * 0.9);
      } else if (showWind) {
        p.vx = 420;
        p.vy = 25;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        this.weatherGfx.lineStyle(1.4, 0xf2f7f5, 0.36);
        this.weatherGfx.beginPath();
        this.weatherGfx.moveTo(p.x, p.y);
        this.weatherGfx.lineTo(p.x - 28, p.y - 2);
        this.weatherGfx.strokePath();
      } else if (showDust) {
        p.vx = 35;
        p.vy = -12 + Math.sin(p.x * 0.02) * 10;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        this.weatherGfx.fillStyle(0xe8be7b, 0.35);
        this.weatherGfx.fillCircle(p.x, p.y, p.size * 0.8);
      }

      if (p.y > 680) p.y = -10;
      if (p.y < -15) p.y = 670;
      if (p.x > WORLD_WIDTH + 20) p.x = -10;
      if (p.x < -20) p.x = WORLD_WIDTH + 10;
    }
  }
}

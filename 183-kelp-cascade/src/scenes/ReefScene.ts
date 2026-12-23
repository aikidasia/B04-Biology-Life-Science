import Phaser from 'phaser';
import {
  BASE_COOLDOWNS,
  createDefaultModifiers,
  REEF_LAYOUT,
  TOTAL_YEARS,
  UPGRADE_POOL,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  YEAR_DURATION_SEC,
} from '../config';
import type {
  EcoStats,
  GameScreen,
  HazardType,
  PlayerModifiers,
  ToolId,
  UpgradeDef,
  YearSnapshot,
} from '../types';
import type { GameAudio } from '../audio';
import type { GameUI } from '../ui';

interface ReefZone {
  id: number;
  x: number;
  y: number;
  radius: number;
  kelpHealth: number; // 0..1
  rockSprite: Phaser.GameObjects.Image;
  kelpMain: Phaser.GameObjects.Sprite;
  kelpSubA: Phaser.GameObjects.Sprite;
  kelpSubB: Phaser.GameObjects.Sprite;
  barrenRing: Phaser.GameObjects.Arc;
  pingHighlightTimer: number;
  swayPhase: number;
}

interface UrchinEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetReefId: number;
  stunTimer: number;
  grazeCooldown: number;
  sprite: Phaser.GameObjects.Image;
  pulsePhase: number;
}

interface OtterEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  forageCooldown: number;
  boostTimer: number;
  sprite: Phaser.GameObjects.Sprite;
  ring: Phaser.GameObjects.Arc;
}

interface DroneEntity {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  pulseTimer: number;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
}

interface FishEntity {
  x: number;
  y: number;
  angle: number;
  speed: number;
  reefId: number;
  orbitRadius: number;
  orbitDir: number;
  sprite: Phaser.GameObjects.Sprite;
}

interface WeedEntity {
  x: number;
  y: number;
  reefId: number;
  hp: number;
  sprite: Phaser.GameObjects.Image;
}

interface SonarWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  graphics: Phaser.GameObjects.Arc;
}

interface FloatingBubble {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface SunbeamRibbon {
  rect: Phaser.GameObjects.Rectangle;
  baseX: number;
  phase: number;
  speed: number;
}

export class ReefScene extends Phaser.Scene {
  private audio!: GameAudio;
  private ui!: GameUI;

  // Game state
  public screen: GameScreen = 'title';
  private paused = false;
  private year = 1;
  private yearElapsed = 0;
  private totalCarbon = 0;
  private score = 0;
  private modifiers: PlayerModifiers = createDefaultModifiers();
  private chosenUpgradeIds = new Set<string>();
  private history: YearSnapshot[] = [];
  private offeredUpgrades: UpgradeDef[] = [];

  // Tool state
  private activeTool: ToolId = 'otter';
  private cooldownTimers: Record<ToolId, number> = { otter: 0, drone: 0, sonar: 0 };

  // Hazard state
  private activeHazard: HazardType = 'none';
  private hazardTimer = 0;
  private hazardCooldown = 14;
  private hazardLabel = '';
  private stormGraphics!: Phaser.GameObjects.Graphics;
  private bloomOverlay!: Phaser.GameObjects.Rectangle;
  private stormOverlay!: Phaser.GameObjects.Rectangle;

  // World & entities
  private seabed!: Phaser.GameObjects.TileSprite;
  private skiff!: Phaser.GameObjects.Image;
  private skiffX = WORLD_WIDTH * 0.5;
  private skiffY = WORLD_HEIGHT * 0.52;
  private skiffVx = 0;
  private skiffVy = 0;
  private skiffAngle = -Math.PI / 2;
  private wakeTimer = 0;

  private reefs: ReefZone[] = [];
  private urchins: UrchinEntity[] = [];
  private otters: OtterEntity[] = [];
  private drones: DroneEntity[] = [];
  private fish: FishEntity[] = [];
  private weeds: WeedEntity[] = [];
  private sonarWaves: SonarWave[] = [];
  private bubbles: FloatingBubble[] = [];
  private sunbeams: SunbeamRibbon[] = [];
  private sonarIndicator!: Phaser.GameObjects.Triangle;
  private sonarIndicatorTimer = 0;
  private sonarTargetX = WORLD_WIDTH * 0.5;
  private sonarTargetY = WORLD_HEIGHT * 0.5;

  // Input
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    one: Phaser.Input.Keyboard.Key;
    two: Phaser.Input.Keyboard.Key;
    three: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
  };
  private pointerDown = false;
  private pointerWorldX = WORLD_WIDTH * 0.5;
  private pointerWorldY = WORLD_HEIGHT * 0.5;
  private pointerDownTime = 0;
  private pointerMovedDist = 0;
  private pointerStartX = 0;
  private pointerStartY = 0;

  // Timing & simulation accumulators
  private simTime = 0;
  private urchinSpawnAccum = 0;
  private hudSyncAccum = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private onReadyCallback?: () => void;

  constructor() {
    super({ key: 'ReefScene' });
  }

  public bindExternal(audio: GameAudio, ui: GameUI, onReady?: () => void): void {
    this.audio = audio;
    this.ui = ui;
    this.onReadyCallback = onReady;
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.year = 1;
    this.yearElapsed = 0;
    this.totalCarbon = 0;
    this.score = 0;
    this.modifiers = createDefaultModifiers();
    this.chosenUpgradeIds.clear();
    this.history = [];
    this.offeredUpgrades = [];
    this.activeTool = 'otter';
    this.cooldownTimers = { otter: 0, drone: 0, sonar: 0 };
    this.activeHazard = 'none';
    this.hazardTimer = 0;
    this.hazardCooldown = 12;
    this.hazardLabel = '';
    this.skiffX = WORLD_WIDTH * 0.5;
    this.skiffY = WORLD_HEIGHT * 0.52;
    this.skiffVx = 0;
    this.skiffVy = 0;
    this.skiffAngle = -Math.PI / 2;
    this.simTime = 0;
    this.urchinSpawnAccum = 0;
    this.hudSyncAccum = 0;
    this.pointerDown = false;
    this.pointerWorldX = WORLD_WIDTH * 0.5;
    this.pointerWorldY = WORLD_HEIGHT * 0.5;
    this.pointerDownTime = 0;
    this.pointerMovedDist = 0;
    this.pointerStartX = 0;
    this.pointerStartY = 0;
    this.sonarIndicatorTimer = 0;

    this.reefs = [];
    this.urchins = [];
    this.otters = [];
    this.drones = [];
    this.fish = [];
    this.weeds = [];
    this.sonarWaves = [];
    this.bubbles = [];
    this.sunbeams = [];
  }

  public preload(): void {
    this.load.image('seabed', 'assets/backgrounds/seabed_tile.png');
    this.load.image('skiff', 'assets/sprites/skiff.png');
    this.load.image('otter', 'assets/sprites/otter.png');
    this.load.image('urchin', 'assets/sprites/urchin.png');
    this.load.image('kelp_canopy', 'assets/sprites/kelp_canopy.png');
    this.load.image('spore_drone', 'assets/sprites/spore_drone.png');
    this.load.image('fish_school', 'assets/sprites/fish_school.png');
    this.load.image('invasive_weed', 'assets/sprites/invasive_weed.png');
    this.load.image('reef_rock', 'assets/sprites/reef_rock.png');

    this.load.spritesheet('otter_swim', 'assets/sprites/otter_swim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('kelp_sway', 'assets/sprites/kelp_sway_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('fish_swim', 'assets/sprites/fish_swim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.createProceduralParticles();
    this.createAnimations();

    // Seamless tiled seabed
    this.seabed = this.add
      .tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 'seabed')
      .setDepth(0)
      .setTint(0xcdeee6);

    // Subtle deep coastal border vignette
    const borderGfx = this.add.graphics().setDepth(1);
    borderGfx.lineStyle(24, 0x041d21, 0.55);
    borderGfx.strokeRect(12, 12, WORLD_WIDTH - 24, WORLD_HEIGHT - 24);

    // Build 15 rocky reef zones with dynamic swaying kelp canopies
    this.buildReefs();

    // Spawn initial crisis state: lots of purple sea urchins & sparse fish
    this.populateInitialEcosystem();

    // Player coastal survey skiff
    this.skiff = this.add
      .image(this.skiffX, this.skiffY, 'skiff')
      .setDepth(35)
      .setScale(0.36);

    // Sunbeams & atmospheric weather layers
    this.createSunbeams();

    this.bloomOverlay = this.add
      .rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0x7d8a2e, 0)
      .setDepth(42);
    this.stormOverlay = this.add
      .rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0x051c24, 0)
      .setDepth(43);
    this.stormGraphics = this.add.graphics().setDepth(44);

    // Off-screen sonar arrow indicator (HUD-space via scrollFactor 0)
    this.sonarIndicator = this.add
      .triangle(0, 0, 0, -14, 11, 12, -11, 12, 0xc38cff, 0.92)
      .setStrokeStyle(2, 0xfff5d6, 0.95)
      .setDepth(60)
      .setScrollFactor(0)
      .setVisible(false);

    // Camera setup
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.skiff, true, 0.08, 0.08);
    this.updateCameraFraming(this.scale.width, this.scale.height);

    // Responsive resize listener (cleaned up on shutdown)
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateCameraFraming(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.bindInputs();

    // Record baseline Year 0 snapshot for the trophic cascade chart
    this.recordBaselineYear0();

    // Title screen shows live animated reef behind the title frame
    this.ui.showTitle();
    this.onReadyCallback?.();
  }

  private createProceduralParticles(): void {
    if (!this.textures.exists('fx_bubble')) {
      const c = this.textures.createCanvas('fx_bubble', 32, 32);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createRadialGradient(12, 11, 2, 16, 16, 14);
        g.addColorStop(0, 'rgba(255,255,255,0.95)');
        g.addColorStop(0.55, 'rgba(170,245,232,0.45)');
        g.addColorStop(1, 'rgba(120,230,210,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(16, 16, 14, 0, Math.PI * 2);
        ctx.fill();
        c.refresh();
      }
    }
    if (!this.textures.exists('fx_spore')) {
      const c = this.textures.createCanvas('fx_spore', 32, 32);
      if (c) {
        const ctx = c.getContext();
        const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
        g.addColorStop(0, 'rgba(255,236,158,1)');
        g.addColorStop(0.5, 'rgba(98,238,180,0.65)');
        g.addColorStop(1, 'rgba(72,214,161,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(16, 16, 15, 0, Math.PI * 2);
        ctx.fill();
        c.refresh();
      }
    }
  }

  private createAnimations(): void {
    if (!this.anims.exists('otter_paddle')) {
      this.anims.create({
        key: 'otter_paddle',
        frames: this.anims.generateFrameNumbers('otter_swim', { start: 0, end: 25 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    if (!this.anims.exists('kelp_undulate')) {
      this.anims.create({
        key: 'kelp_undulate',
        frames: this.anims.generateFrameNumbers('kelp_sway', { start: 0, end: 26 }),
        frameRate: 9,
        repeat: -1,
      });
    }
    if (!this.anims.exists('fish_glide')) {
      this.anims.create({
        key: 'fish_glide',
        frames: this.anims.generateFrameNumbers('fish_swim', { start: 0, end: 26 }),
        frameRate: 12,
        repeat: -1,
      });
    }
  }

  private buildReefs(): void {
    REEF_LAYOUT.forEach((cfg, idx) => {
      const rock = this.add
        .image(cfg.x, cfg.y, 'reef_rock')
        .setDepth(5)
        .setScale((cfg.radius * 2.15) / 256)
        .setAngle((idx * 47) % 360)
        .setAlpha(0.95);

      const barrenRing = this.add
        .circle(cfg.x, cfg.y, cfg.radius * 0.92, 0xb680ff, 0)
        .setStrokeStyle(3, 0xc38cff, 0)
        .setDepth(6);

      const kelpMain = this.add
        .sprite(cfg.x, cfg.y, 'kelp_sway', idx % 20)
        .setDepth(14)
        .setAngle((idx * 61) % 360);
      kelpMain.play('kelp_undulate');
      kelpMain.anims.setProgress((idx * 0.13) % 1);

      const kelpSubA = this.add
        .sprite(cfg.x - 28, cfg.y + 20, 'kelp_sway', (idx + 7) % 20)
        .setDepth(13)
        .setAngle(((idx + 3) * 83) % 360);
      kelpSubA.play('kelp_undulate');
      kelpSubA.anims.setProgress(((idx + 5) * 0.17) % 1);

      const kelpSubB = this.add
        .sprite(cfg.x + 26, cfg.y - 18, 'kelp_sway', (idx + 14) % 20)
        .setDepth(13)
        .setAngle(((idx + 7) * 53) % 360);
      kelpSubB.play('kelp_undulate');
      kelpSubB.anims.setProgress(((idx + 11) * 0.11) % 1);

      const reef: ReefZone = {
        id: idx,
        x: cfg.x,
        y: cfg.y,
        radius: cfg.radius,
        kelpHealth: cfg.initialKelp,
        rockSprite: rock,
        kelpMain,
        kelpSubA,
        kelpSubB,
        barrenRing,
        pingHighlightTimer: 0,
        swayPhase: idx * 0.9,
      };
      this.syncReefVisuals(reef);
      this.reefs.push(reef);
    });
  }

  private syncReefVisuals(reef: ReefZone): void {
    const h = Phaser.Math.Clamp(reef.kelpHealth, 0, 1);
    if (h < 0.04) {
      reef.kelpMain.setVisible(false);
      reef.kelpSubA.setVisible(false);
      reef.kelpSubB.setVisible(false);
    } else {
      reef.kelpMain.setVisible(true);
      const mainScale = 0.22 + h * 0.68;
      reef.kelpMain.setScale(mainScale).setAlpha(0.55 + h * 0.45);

      const showSubA = h > 0.32;
      reef.kelpSubA.setVisible(showSubA);
      if (showSubA) {
        const subScale = 0.22 + ((h - 0.32) / 0.68) * 0.52;
        reef.kelpSubA.setScale(subScale).setAlpha(0.45 + h * 0.5);
      }

      const showSubB = h > 0.58;
      reef.kelpSubB.setVisible(showSubB);
      if (showSubB) {
        const subScale = 0.22 + ((h - 0.58) / 0.42) * 0.48;
        reef.kelpSubB.setScale(subScale).setAlpha(0.45 + h * 0.5);
      }
    }
  }

  private populateInitialEcosystem(): void {
    // 54 purple sea urchins swarming the reef outcrops at start of Year 1
    for (let i = 0; i < 54; i++) {
      const reef = this.reefs[i % this.reefs.length];
      const ang = (i * 2.399) % (Math.PI * 2);
      const dist = 18 + (i % 5) * 18;
      this.spawnUrchin(reef.x + Math.cos(ang) * dist, reef.y + Math.sin(ang) * dist, reef.id);
    }

    // 8 initial rockfish around the two healthiest starting kelp patches
    for (let i = 0; i < 8; i++) {
      const reefId = i % 2 === 0 ? 6 : 8;
      this.spawnFish(reefId);
    }
  }

  private createSunbeams(): void {
    for (let i = 0; i < 7; i++) {
      const bx = 180 + i * 250;
      const rect = this.add
        .rectangle(bx, WORLD_HEIGHT / 2, 130 + (i % 3) * 45, WORLD_HEIGHT * 1.4, 0xffe49e, 0.065)
        .setAngle(18)
        .setDepth(40)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.sunbeams.push({
        rect,
        baseX: bx,
        phase: i * 1.25,
        speed: 0.22 + (i % 3) * 0.07,
      });
    }
  }

  private updateCameraFraming(width: number, height: number): void {
    if (!this.cameras?.main) return;
    // Maintain a comfortable field of view across desktop (1280x720), editor (~820px), and mobile landscape (844x390)
    const minDim = Math.min(width, height);
    const zoom = Phaser.Math.Clamp(minDim / 640, 0.62, 1.15);
    this.cameras.main.setZoom(zoom);
  }

  private bindInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        one: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        two: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        three: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        m: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
        p: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P),
      };

      this.keys.one.on('down', () => this.selectTool('otter'));
      this.keys.two.on('down', () => this.selectTool('drone'));
      this.keys.three.on('down', () => this.selectTool('sonar'));
      this.keys.space.on('down', () => {
        if (this.screen === 'playing' && !this.paused) {
          this.deployActiveTool();
        }
      });
      this.keys.m.on('down', () => {
        const muted = this.audio.toggleMute();
        this.ui.setMuteLabel(muted);
      });
      this.keys.p.on('down', () => {
        if (this.screen === 'playing') {
          const isPaused = this.togglePause();
          this.ui.setPauseLabel(isPaused);
        }
      });
    }

    // Pointer / Touch controls:
    // - Drag/hold anywhere on canvas to steer skiff smoothly toward pointer
    // - Quick click/tap on desktop deploys active tool (on touch, tool buttons deploy immediately and dragging steers)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      this.audio.unlockAndStartBgm();
      this.pointerDown = true;
      this.pointerDownTime = this.time.now;
      this.pointerMovedDist = 0;
      this.pointerStartX = pointer.x;
      this.pointerStartY = pointer.y;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = worldPt.x;
      this.pointerWorldY = worldPt.y;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDown || this.screen !== 'playing') return;
      const dx = pointer.x - this.pointerStartX;
      const dy = pointer.y - this.pointerStartY;
      this.pointerMovedDist = Math.max(this.pointerMovedDist, Math.hypot(dx, dy));
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.pointerWorldX = worldPt.x;
      this.pointerWorldY = worldPt.y;
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDown) return;
      this.pointerDown = false;
      if (this.screen !== 'playing' || this.paused) return;
      const elapsed = this.time.now - this.pointerDownTime;
      const isMouse = !pointer.wasTouch;
      if (isMouse && elapsed < 260 && this.pointerMovedDist < 14) {
        this.deployActiveTool();
      }
    });
  }

  // ==================== PUBLIC CONTROLS & LIFECYCLE ====================

  public startNewGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    if (this.screen === 'gameover') {
      this.scene.restart();
      // After restart, start immediately once create finishes
      this.events.once(Phaser.Scenes.Events.CREATE, () => {
        this.screen = 'playing';
        this.ui.showPlaying();
        this.syncHud();
      });
      return;
    }
    this.screen = 'playing';
    this.paused = false;
    this.ui.showPlaying();
    this.syncHud();
  }

  public selectTool(tool: ToolId, autoDeploy = false): void {
    this.activeTool = tool;
    this.audio.play('click', { volume: 0.45 });
    if (autoDeploy && this.screen === 'playing' && !this.paused) {
      this.deployActiveTool();
    }
    this.syncHud();
  }

  public togglePause(): boolean {
    if (this.screen !== 'playing') return false;
    this.paused = !this.paused;
    return this.paused;
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public deployActiveTool(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    if (this.cooldownTimers[this.activeTool] > 0) return false;

    const frontX = this.skiffX + Math.cos(this.skiffAngle) * 34;
    const frontY = this.skiffY + Math.sin(this.skiffAngle) * 34;

    if (this.activeTool === 'otter') {
      const count = this.modifiers.ottersPerDeploy;
      for (let i = 0; i < count; i++) {
        const spread = count > 1 ? (i - (count - 1) / 2) * 34 : 0;
        const ox = Phaser.Math.Clamp(frontX + Math.cos(this.skiffAngle + Math.PI / 2) * spread, 60, WORLD_WIDTH - 60);
        const oy = Phaser.Math.Clamp(frontY + Math.sin(this.skiffAngle + Math.PI / 2) * spread, 60, WORLD_HEIGHT - 60);
        this.spawnOtter(ox, oy);
      }
      this.cooldownTimers.otter = BASE_COOLDOWNS.otter * this.modifiers.otterCooldownMult;
      this.audio.play('splash', { volume: 0.65 });
      this.audio.play('otter', { volume: 0.72 });
      this.spawnSplashBurst(frontX, frontY, 'fx_bubble', 10);
      this.spawnFloatingLabel(frontX, frontY - 18, count > 1 ? `+${count} Sea Otters!` : '+1 Sea Otter!', '#ffd98a');
      navigator.vibrate?.(15);
      this.syncHud();
      return true;
    }

    if (this.activeTool === 'drone') {
      this.spawnDrone(frontX, frontY);
      this.cooldownTimers.drone = BASE_COOLDOWNS.drone;
      this.audio.play('spore', { volume: 0.7 });
      this.spawnSplashBurst(frontX, frontY, 'fx_spore', 12);
      this.spawnFloatingLabel(frontX, frontY - 18, 'Spore Drone Active', '#7af0c2');
      navigator.vibrate?.(15);
      this.syncHud();
      return true;
    }

    if (this.activeTool === 'sonar') {
      this.triggerSonarPing(this.skiffX, this.skiffY);
      this.cooldownTimers.sonar = BASE_COOLDOWNS.sonar;
      this.audio.play('sonar', { volume: 0.75 });
      this.spawnFloatingLabel(this.skiffX, this.skiffY - 28, 'Acoustic Ping!', '#8ad8ff');
      navigator.vibrate?.(12);
      this.syncHud();
      return true;
    }

    return false;
  }

  public advanceFromSummary(upgradeId?: string): void {
    if (this.screen !== 'summary') return;
    const chosen =
      this.offeredUpgrades.find((u) => u.id === upgradeId) ?? this.offeredUpgrades[0];
    if (chosen) {
      chosen.apply(this.modifiers);
      this.chosenUpgradeIds.add(chosen.id);
    }

    this.audio.play('grant', { volume: 0.65 });
    this.year += 1;
    this.yearElapsed = 0;
    this.activeHazard = 'none';
    this.hazardTimer = 0;
    this.hazardCooldown = Math.max(7, 13 - this.year * 1.4);
    this.hazardLabel = '';
    this.cooldownTimers = { otter: 0, drone: 0, sonar: 0 };

    // Natural ecological pressure at the start of each new year
    const extraUrchins = Math.max(4, 14 - Math.floor(this.otters.length * 0.6));
    for (let i = 0; i < extraUrchins; i++) {
      const reef = this.reefs[(i * 3 + this.year) % this.reefs.length];
      const ang = Math.random() * Math.PI * 2;
      this.spawnUrchin(
        reef.x + Math.cos(ang) * (reef.radius * 0.7),
        reef.y + Math.sin(ang) * (reef.radius * 0.7),
        reef.id
      );
    }

    this.screen = 'playing';
    this.paused = false;
    this.ui.showPlaying();
    this.syncHud();
  }

  // ==================== ENTITY SPAWNERS ====================

  private spawnUrchin(x: number, y: number, reefId: number): void {
    if (this.urchins.length >= 95) return;
    const sprite = this.add
      .image(x, y, 'urchin')
      .setDepth(16)
      .setScale(0.14 + Math.random() * 0.04)
      .setAngle(Math.random() * 360);
    this.urchins.push({
      x,
      y,
      vx: 0,
      vy: 0,
      targetReefId: reefId,
      stunTimer: 0,
      grazeCooldown: Math.random() * 1.2,
      sprite,
      pulsePhase: Math.random() * Math.PI * 2,
    });
  }

  private spawnOtter(x: number, y: number): void {
    // Cap active otters for crisp readability & mobile framerate (max 24)
    if (this.otters.length >= 24) {
      const oldest = this.otters.shift();
      oldest?.sprite.destroy();
      oldest?.ring.destroy();
    }
    const ring = this.add
      .circle(x, y, 22, 0xf2b857, 0.08)
      .setStrokeStyle(1.8, 0xffd98a, 0.45)
      .setDepth(18);
    // otter_swim is 512x512 cell with ~253px body; 0.24 scale gives ~60px otter (matching skiff ~92px)
    const sprite = this.add
      .sprite(x, y, 'otter_swim', 0)
      .setDepth(22)
      .setScale(0.24);
    sprite.play('otter_paddle');
    this.otters.push({
      x,
      y,
      vx: 0,
      vy: 0,
      homeX: x,
      homeY: y,
      forageCooldown: 0.4,
      boostTimer: 0,
      sprite,
      ring,
    });
  }

  private spawnDrone(x: number, y: number): void {
    const maxLife = 8.5 + this.modifiers.droneDurationBonus;
    const radius = 145 * this.modifiers.droneRadiusMult;
    const ring = this.add
      .circle(x, y, radius, 0x48d6a1, 0.08)
      .setStrokeStyle(2, 0x7af0c2, 0.55)
      .setDepth(17);
    const sprite = this.add
      .image(x, y, 'spore_drone')
      .setDepth(24)
      .setScale(0.21);
    this.drones.push({
      x,
      y,
      life: maxLife,
      maxLife,
      pulseTimer: 0.2,
      sprite,
      ring,
    });
  }

  private spawnFish(reefId: number): void {
    if (this.fish.length >= 52) return;
    const reef = this.reefs[reefId];
    if (!reef) return;
    const angle = Math.random() * Math.PI * 2;
    const orbitRadius = 35 + Math.random() * (reef.radius * 0.85);
    const x = reef.x + Math.cos(angle) * orbitRadius;
    const y = reef.y + Math.sin(angle) * orbitRadius;
    // fish_swim is 512x512 cell; 0.13 scale gives crisp shimmering rockfish
    const sprite = this.add
      .sprite(x, y, 'fish_swim', Math.floor(Math.random() * 20))
      .setDepth(20)
      .setScale(0.11 + Math.random() * 0.035);
    sprite.play('fish_glide');
    this.fish.push({
      x,
      y,
      angle: angle + Math.PI / 2,
      speed: 44 + Math.random() * 28,
      reefId,
      orbitRadius,
      orbitDir: Math.random() < 0.5 ? 1 : -1,
      sprite,
    });
  }

  private spawnWeed(reef: ReefZone): void {
    if (this.weeds.length >= 16) return;
    const ang = Math.random() * Math.PI * 2;
    const dist = 16 + Math.random() * (reef.radius * 0.55);
    const x = reef.x + Math.cos(ang) * dist;
    const y = reef.y + Math.sin(ang) * dist;
    const sprite = this.add
      .image(x, y, 'invasive_weed')
      .setDepth(15)
      .setScale(0.32 + Math.random() * 0.08)
      .setAngle(Math.random() * 360)
      .setAlpha(0.92);
    this.weeds.push({ x, y, reefId: reef.id, hp: 1, sprite });
  }

  private triggerSonarPing(x: number, y: number): void {
    const maxRadius = 460 * this.modifiers.sonarRadiusMult;
    const arc = this.add
      .circle(x, y, 24, 0x7af0c2, 0.05)
      .setStrokeStyle(3.5, 0x8ad8ff, 0.9)
      .setDepth(38);
    this.sonarWaves.push({ x, y, radius: 24, maxRadius, graphics: arc });

    // Stun urchins in range & buff otters in range
    for (const u of this.urchins) {
      const dist = Phaser.Math.Distance.Between(x, y, u.x, u.y);
      if (dist <= maxRadius) {
        u.stunTimer = Math.max(u.stunTimer, 4.0);
        const pushAng = Math.atan2(u.y - y, u.x - x);
        u.vx += Math.cos(pushAng) * 45;
        u.vy += Math.sin(pushAng) * 45;
      }
    }
    for (const o of this.otters) {
      const dist = Phaser.Math.Distance.Between(x, y, o.x, o.y);
      if (dist <= maxRadius * 1.15) {
        o.boostTimer = Math.max(o.boostTimer, this.modifiers.sonarBoostDuration);
      }
    }

    // Highlight the top 4 densest urchin barren reefs & aim off-screen sonar arrow
    const ranked = this.reefs
      .map((r) => {
        let localUrchins = 0;
        for (const u of this.urchins) {
          if (Phaser.Math.Distance.Between(r.x, r.y, u.x, u.y) < r.radius + 55) {
            localUrchins++;
          }
        }
        return { reef: r, localUrchins, threat: localUrchins * 2 + (1 - r.kelpHealth) * 3 };
      })
      .filter((entry) => entry.localUrchins > 0)
      .sort((a, b) => b.threat - a.threat);

    ranked.slice(0, 4).forEach((entry) => {
      entry.reef.pingHighlightTimer = 5.5;
    });

    if (ranked.length > 0) {
      this.sonarTargetX = ranked[0].reef.x;
      this.sonarTargetY = ranked[0].reef.y;
      this.sonarIndicatorTimer = 5.5;
    }

    // Disperse algae bloom partially if active
    if (this.activeHazard === 'bloom') {
      this.hazardTimer = Math.max(0.5, this.hazardTimer - 3.5);
    }
  }

  private spawnSplashBurst(x: number, y: number, texture: string, count: number): void {
    for (let i = 0; i < count; i++) {
      if (this.bubbles.length >= 90) break;
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 65;
      const sp = this.add
        .image(x, y, texture)
        .setDepth(32)
        .setScale(0.35 + Math.random() * 0.45)
        .setAlpha(0.85);
      this.bubbles.push({
        sprite: sp,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 1.0,
      });
    }
  }

  private spawnFloatingLabel(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'VarelaBody, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#041a1e',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.Out',
      onComplete: () => label.destroy(),
    });
  }

  // ==================== MAIN UPDATE & DETERMINISTIC SIMULATION ====================

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    if (this.paused) return;

    if (this.screen === 'title') {
      // Gentle living underwater diorama behind the title screen
      this.simTime += dt;
      this.updateAmbientAtmosphere(dt);
      this.updateFish(dt);
      this.updateUrchinsAmbient(dt);
      return;
    }

    if (this.screen !== 'playing') {
      this.simTime += dt;
      this.updateAmbientAtmosphere(dt);
      return;
    }

    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    this.simTime += dt;
    this.yearElapsed += dt;

    // 1. Cooldowns
    (['otter', 'drone', 'sonar'] as ToolId[]).forEach((t) => {
      if (this.cooldownTimers[t] > 0) {
        this.cooldownTimers[t] = Math.max(0, this.cooldownTimers[t] - dt);
      }
    });

    // 2. Player skiff steering (Keyboard + Touch/Mouse + Gamepad)
    this.updateSkiff(dt);

    // 3. Environmental hazards (Years 2..5, plus light event late in Year 1)
    this.updateHazards(dt);

    // 4. Entities & Trophic Cascade Ecology
    this.updateUrchins(dt);
    this.updateOtters(dt);
    this.updateDrones(dt);
    this.updateWeeds(dt);
    this.updateReefsAndCarbon(dt);
    this.updateFish(dt);
    this.updateSonarWaves(dt);
    this.updateAmbientAtmosphere(dt);

    // 5. Update score
    const kelpPct = this.computeKelpPercent();
    this.score = Math.round(
      kelpPct * 12 + this.fish.length * 18 + this.totalCarbon * 4 + this.otters.length * 15
    );

    // 6. Sync HUD at ~10Hz
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.1) {
      this.hudSyncAccum = 0;
      this.syncHud();
    }

    // 7. Check Year completion
    if (this.yearElapsed >= YEAR_DURATION_SEC) {
      this.completeCurrentYear();
    }
  }

  private updateSkiff(dt: number): void {
    let ix = 0;
    let iy = 0;

    if (this.cursors?.left.isDown || this.keys?.a.isDown) ix -= 1;
    if (this.cursors?.right.isDown || this.keys?.d.isDown) ix += 1;
    if (this.cursors?.up.isDown || this.keys?.w.isDown) iy -= 1;
    if (this.cursors?.down.isDown || this.keys?.s.isDown) iy += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      if (Math.abs(pad.axes[0] ?? 0) > 0.2) ix += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.2) iy += pad.axes[1];
      if (pad.buttons[0]?.pressed) this.deployActiveTool();
      break;
    }

    // Direct touch/pointer steering when holding/dragging water
    if (this.pointerDown && Math.hypot(ix, iy) < 0.1) {
      const dx = this.pointerWorldX - this.skiffX;
      const dy = this.pointerWorldY - this.skiffY;
      const dist = Math.hypot(dx, dy);
      if (dist > 26) {
        ix = dx / dist;
        iy = dy / dist;
      }
    }

    const mag = Math.hypot(ix, iy);
    const accel = 760 * this.modifiers.skiffSpeedMult;
    const maxSpeed = 285 * this.modifiers.skiffSpeedMult;

    if (mag > 0.05) {
      const nx = ix / Math.max(1, mag);
      const ny = iy / Math.max(1, mag);
      this.skiffVx += nx * accel * dt;
      this.skiffVy += ny * accel * dt;
    }

    // Water drag
    const drag = Math.exp(-3.4 * dt);
    this.skiffVx *= drag;
    this.skiffVy *= drag;

    const spd = Math.hypot(this.skiffVx, this.skiffVy);
    if (spd > maxSpeed) {
      this.skiffVx = (this.skiffVx / spd) * maxSpeed;
      this.skiffVy = (this.skiffVy / spd) * maxSpeed;
    }

    this.skiffX = Phaser.Math.Clamp(this.skiffX + this.skiffVx * dt, 48, WORLD_WIDTH - 48);
    this.skiffY = Phaser.Math.Clamp(this.skiffY + this.skiffVy * dt, 48, WORLD_HEIGHT - 48);

    if (spd > 18) {
      const targetAngle = Math.atan2(this.skiffVy, this.skiffVx);
      this.skiffAngle = Phaser.Math.Angle.RotateTo(this.skiffAngle, targetAngle, 7.5 * dt);

      // Gentle wake foam trail behind stern
      this.wakeTimer -= dt;
      if (this.wakeTimer <= 0) {
        this.wakeTimer = 0.09;
        const sternX = this.skiffX - Math.cos(this.skiffAngle) * 34;
        const sternY = this.skiffY - Math.sin(this.skiffAngle) * 34;
        this.spawnSplashBurst(sternX, sternY, 'fx_bubble', 1);
      }
    }

    this.skiff.setPosition(this.skiffX, this.skiffY);
    // Sprite faces upward (-PI/2), so add +PI/2 when rotating to velocity angle
    this.skiff.setRotation(this.skiffAngle + Math.PI / 2);
  }

  private updateHazards(dt: number): void {
    if (this.activeHazard !== 'none') {
      this.hazardTimer -= dt;
      if (this.hazardTimer <= 0) {
        this.activeHazard = 'none';
        this.hazardLabel = '';
        this.hazardCooldown = Math.max(8, 15 - this.year * 1.5);
      }
    } else if (this.year >= 2 || this.yearElapsed > 16) {
      this.hazardCooldown -= dt;
      if (this.hazardCooldown <= 0) {
        this.triggerRandomHazard();
      }
    }

    // Visual weather transitions
    const targetBloomAlpha = this.activeHazard === 'bloom' ? 0.32 : 0;
    this.bloomOverlay.alpha = Phaser.Math.Linear(this.bloomOverlay.alpha, targetBloomAlpha, dt * 2.5);

    const targetStormAlpha = this.activeHazard === 'storm' ? 0.34 : 0;
    this.stormOverlay.alpha = Phaser.Math.Linear(this.stormOverlay.alpha, targetStormAlpha, dt * 2.5);

    this.stormGraphics.clear();
    if (this.activeHazard === 'storm') {
      this.stormGraphics.lineStyle(2, 0xc8f6ff, 0.36);
      const cam = this.cameras.main;
      const left = cam.worldView.x - 40;
      const top = cam.worldView.y - 40;
      const vw = cam.worldView.width + 80;
      const vh = cam.worldView.height + 80;
      for (let i = 0; i < 38; i++) {
        const rx = left + ((i * 197 + this.simTime * 480) % vw);
        const ry = top + ((i * 131 + this.simTime * 680) % vh);
        this.stormGraphics.lineBetween(rx, ry, rx - 18, ry + 34);
      }
    }
  }

  private triggerRandomHazard(): void {
    const roll = (this.year + Math.floor(this.simTime)) % 3;
    if (roll === 0) {
      this.activeHazard = 'storm';
      this.hazardTimer = 8.5;
      this.hazardLabel = 'STORM SURGE: Heavy swells battering exposed kelp canopies!';
      this.audio.play('storm', { volume: 0.72 });
    } else if (roll === 1) {
      this.activeHazard = 'invasive';
      this.hazardTimer = 9.0;
      this.hazardLabel = 'INVASIVE WEEDS: Clear reddish Sargassum with your skiff wake or Spore Drone!';
      // Sprout 3 invasive weeds on healthy reefs
      const sorted = [...this.reefs].sort((a, b) => b.kelpHealth - a.kelpHealth);
      for (let i = 0; i < 3; i++) {
        if (sorted[i]) this.spawnWeed(sorted[i]);
      }
      this.audio.play('storm', { volume: 0.5, rate: 1.25 });
    } else {
      this.activeHazard = 'bloom';
      this.hazardTimer = 9.0;
      this.hazardLabel = 'WARM ALGAE BLOOM: Low visibility & slowed kelp growth — Sonar Ping disperses haze!';
      this.audio.play('storm', { volume: 0.55, rate: 0.85 });
    }
  }

  private updateUrchinsAmbient(dt: number): void {
    for (const u of this.urchins) {
      u.pulsePhase += dt * 2.2;
      u.sprite.setScale(0.15 + Math.sin(u.pulsePhase) * 0.008);
    }
  }

  private updateUrchins(dt: number): void {
    // Slow natural urchin reproduction when kelp is being grazed and otters are scarce
    this.urchinSpawnAccum += dt;
    const spawnInterval = Math.max(2.6, 5.5 - this.year * 0.4);
    if (this.urchinSpawnAccum >= spawnInterval && this.urchins.length < 75) {
      this.urchinSpawnAccum = 0;
      // Pick a reef with low otter presence
      const reef = this.reefs[Math.floor(Math.random() * this.reefs.length)];
      const ang = Math.random() * Math.PI * 2;
      this.spawnUrchin(
        reef.x + Math.cos(ang) * (reef.radius * 0.65),
        reef.y + Math.sin(ang) * (reef.radius * 0.65),
        reef.id
      );
    }

    for (const u of this.urchins) {
      u.pulsePhase += dt * 2.8;
      if (u.stunTimer > 0) {
        u.stunTimer -= dt;
        u.vx *= Math.exp(-3 * dt);
        u.vy *= Math.exp(-3 * dt);
        u.x = Phaser.Math.Clamp(u.x + u.vx * dt, 30, WORLD_WIDTH - 30);
        u.y = Phaser.Math.Clamp(u.y + u.vy * dt, 30, WORLD_HEIGHT - 30);
        u.sprite.setPosition(u.x, u.y).setTint(0x9be2ff);
        continue;
      }

      u.sprite.clearTint();
      const targetReef = this.reefs[u.targetReefId] ?? this.reefs[0];
      const dx = targetReef.x - u.x;
      const dy = targetReef.y - u.y;
      const dist = Math.hypot(dx, dy);

      if (dist > targetReef.radius * 0.55) {
        const crawlSpeed = 16;
        u.x += (dx / dist) * crawlSpeed * dt;
        u.y += (dy / dist) * crawlSpeed * dt;
      } else {
        // Graze kelp holdfast!
        u.grazeCooldown -= dt;
        if (u.grazeCooldown <= 0) {
          u.grazeCooldown = 1.0;
          if (targetReef.kelpHealth > 0.01) {
            targetReef.kelpHealth = Math.max(0, targetReef.kelpHealth - 0.022);
          } else {
            // Migrate to a nearby reef that still has kelp
            const lush = this.reefs.find(
              (r) => r.kelpHealth > 0.25 && Phaser.Math.Distance.Between(r.x, r.y, u.x, u.y) < 420
            );
            if (lush) u.targetReefId = lush.id;
          }
        }
      }

      u.sprite.setPosition(u.x, u.y).setScale(0.15 + Math.sin(u.pulsePhase) * 0.01);
    }
  }

  private updateOtters(dt: number): void {
    const baseSpeed = 108 * this.modifiers.otterSpeedMult;

    for (const o of this.otters) {
      if (o.boostTimer > 0) o.boostTimer -= dt;
      if (o.forageCooldown > 0) o.forageCooldown -= dt;

      const speed = baseSpeed * (o.boostTimer > 0 ? 1.45 : 1.0);

      // Find nearest purple sea urchin within foraging range (480px)
      let nearestIdx = -1;
      let nearestDist = 480;
      for (let i = 0; i < this.urchins.length; i++) {
        const u = this.urchins[i];
        const d = Phaser.Math.Distance.Between(o.x, o.y, u.x, u.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearestIdx = i;
        }
      }

      if (nearestIdx >= 0) {
        const target = this.urchins[nearestIdx];
        const dx = target.x - o.x;
        const dy = target.y - o.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        o.vx = Phaser.Math.Linear(o.vx, (dx / dist) * speed, dt * 4);
        o.vy = Phaser.Math.Linear(o.vy, (dy / dist) * speed, dt * 4);

        if (dist < 28 && o.forageCooldown <= 0) {
          // Otter eats the purple sea urchin!
          target.sprite.destroy();
          this.urchins.splice(nearestIdx, 1);
          o.forageCooldown = 0.72 / this.modifiers.otterSpeedMult;
          this.audio.play('urchin', { volume: 0.42 });
          this.spawnSplashBurst(target.x, target.y, 'fx_bubble', 5);
        }
      } else {
        // Patrol gracefully near home reef
        const patrolAngle = this.simTime * 0.5 + o.homeX * 0.01;
        const tx = o.homeX + Math.cos(patrolAngle) * 70;
        const ty = o.homeY + Math.sin(patrolAngle) * 70;
        const dx = tx - o.x;
        const dy = ty - o.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        o.vx = Phaser.Math.Linear(o.vx, (dx / dist) * (speed * 0.45), dt * 2.5);
        o.vy = Phaser.Math.Linear(o.vy, (dy / dist) * (speed * 0.45), dt * 2.5);
      }

      o.x = Phaser.Math.Clamp(o.x + o.vx * dt, 40, WORLD_WIDTH - 40);
      o.y = Phaser.Math.Clamp(o.y + o.vy * dt, 40, WORLD_HEIGHT - 40);

      const moveSpd = Math.hypot(o.vx, o.vy);
      if (moveSpd > 8) {
        const rot = Math.atan2(o.vy, o.vx) + Math.PI / 2;
        o.sprite.setRotation(Phaser.Math.Angle.RotateTo(o.sprite.rotation, rot, 6 * dt));
      }
      o.sprite.setPosition(o.x, o.y);
      o.ring
        .setPosition(o.x, o.y)
        .setStrokeStyle(o.boostTimer > 0 ? 2.6 : 1.5, o.boostTimer > 0 ? 0x7af0c2 : 0xffd98a, o.boostTimer > 0 ? 0.85 : 0.35);
    }
  }

  private updateDrones(dt: number): void {
    const radius = 145 * this.modifiers.droneRadiusMult;

    for (let i = this.drones.length - 1; i >= 0; i--) {
      const d = this.drones[i];
      d.life -= dt;
      d.sprite.rotation += dt * 1.1;
      d.pulseTimer -= dt;

      if (d.pulseTimer <= 0) {
        d.pulseTimer = 0.65;
        this.spawnSplashBurst(d.x, d.y, 'fx_spore', 4);

        // Reseed kelp on nearby reefs
        for (const r of this.reefs) {
          if (Phaser.Math.Distance.Between(d.x, d.y, r.x, r.y) <= radius + r.radius * 0.5) {
            r.kelpHealth = Math.min(1, r.kelpHealth + 0.085 * this.modifiers.kelpGrowthMult);
          }
        }

        // Dissolve nearby invasive weeds
        for (let wIdx = this.weeds.length - 1; wIdx >= 0; wIdx--) {
          const w = this.weeds[wIdx];
          if (Phaser.Math.Distance.Between(d.x, d.y, w.x, w.y) <= radius) {
            w.sprite.destroy();
            this.weeds.splice(wIdx, 1);
            this.spawnFloatingLabel(w.x, w.y - 12, 'Weed Cleared!', '#7af0c2');
          }
        }
      }

      const alphaFrac = Phaser.Math.Clamp(d.life / 1.5, 0, 1);
      d.sprite.setAlpha(alphaFrac);
      d.ring.setAlpha(alphaFrac * 0.75);

      if (d.life <= 0) {
        d.sprite.destroy();
        d.ring.destroy();
        this.drones.splice(i, 1);
      }
    }
  }

  private updateWeeds(dt: number): void {
    for (let i = this.weeds.length - 1; i >= 0; i--) {
      const w = this.weeds[i];
      // Clear invasive weeds by sailing the skiff wake through them
      const distToSkiff = Phaser.Math.Distance.Between(this.skiffX, this.skiffY, w.x, w.y);
      if (distToSkiff <= this.modifiers.weedClearRadius) {
        w.sprite.destroy();
        this.weeds.splice(i, 1);
        this.audio.play('kelp', { volume: 0.45, rate: 1.2 });
        this.spawnSplashBurst(w.x, w.y, 'fx_spore', 6);
        this.spawnFloatingLabel(w.x, w.y - 14, 'Invasive Cleared!', '#7af0c2');
        continue;
      }

      // Compete with kelp on its host reef
      const reef = this.reefs[w.reefId];
      if (reef) {
        reef.kelpHealth = Math.max(0, reef.kelpHealth - 0.018 * dt);
      }
      w.sprite.rotation += Math.sin(this.simTime * 1.5 + i) * 0.15 * dt;
    }
  }

  private updateReefsAndCarbon(dt: number): void {
    const bloomSlow = this.activeHazard === 'bloom' ? 0.35 : 1.0;
    const stormDamage =
      this.activeHazard === 'storm' ? 0.022 * (1 - this.modifiers.stormResistance) : 0;

    let lushReefCount = 0;

    for (const r of this.reefs) {
      // Count local urchins on this reef
      let localUrchins = 0;
      for (const u of this.urchins) {
        if (Phaser.Math.Distance.Between(r.x, r.y, u.x, u.y) < r.radius + 38) {
          localUrchins++;
        }
      }

      // Natural kelp rebound when urchin grazing is under control!
      if (localUrchins <= 1) {
        const baseGrow = r.kelpHealth > 0.06 ? 0.036 : 0.016;
        const prev = r.kelpHealth;
        r.kelpHealth = Math.min(
          1,
          r.kelpHealth + baseGrow * this.modifiers.kelpGrowthMult * bloomSlow * dt
        );
        if (prev < 0.7 && r.kelpHealth >= 0.7) {
          this.audio.play('kelp', { volume: 0.45 });
        }
      } else if (localUrchins === 2) {
        r.kelpHealth = Math.min(1, r.kelpHealth + 0.01 * this.modifiers.kelpGrowthMult * bloomSlow * dt);
      }

      // Storm surge damages exposed canopies
      if (stormDamage > 0 && r.kelpHealth > 0.12) {
        r.kelpHealth = Math.max(0.08, r.kelpHealth - stormDamage * dt);
      }

      if (r.kelpHealth >= 0.52) lushReefCount++;

      // Sway rotation subtly stronger during storm surge
      const swayAmp = this.activeHazard === 'storm' ? 0.09 : 0.025;
      r.swayPhase += dt * (this.activeHazard === 'storm' ? 3.5 : 1.1);
      r.kelpMain.rotation += Math.sin(r.swayPhase) * swayAmp * dt;

      // Sonar highlight ring on barren reefs
      if (r.pingHighlightTimer > 0) {
        r.pingHighlightTimer -= dt;
        const pulse = 0.45 + 0.4 * Math.sin(this.simTime * 7);
        r.barrenRing.setStrokeStyle(3, 0xc38cff, pulse);
      } else {
        r.barrenRing.setStrokeStyle(0, 0xc38cff, 0);
      }

      this.syncReefVisuals(r);
    }

    // Coastal carbon capture scales with live kelp canopy
    const kelpPct = this.computeKelpPercent();
    const carbonRate = (kelpPct / 100) * (1.8 + this.modifiers.fishSpawnBonus * 0.6);
    this.totalCarbon += carbonRate * dt;

    // Fish nursery population tracks lush kelp canopies
    const targetFish = Math.min(
      50,
      Math.round((6 + lushReefCount * 3.1) * (1 + this.modifiers.fishSpawnBonus))
    );
    if (this.fish.length < targetFish && Math.random() < dt * 1.4) {
      const lushReefs = this.reefs.filter((r) => r.kelpHealth >= 0.45);
      const chosen =
        lushReefs.length > 0
          ? lushReefs[Math.floor(Math.random() * lushReefs.length)]
          : this.reefs[0];
      this.spawnFish(chosen.id);
    } else if (this.fish.length > targetFish + 3 && Math.random() < dt * 0.5) {
      const removed = this.fish.pop();
      removed?.sprite.destroy();
    }
  }

  private updateFish(dt: number): void {
    for (const f of this.fish) {
      const reef = this.reefs[f.reefId] ?? this.reefs[0];
      const toCenterAng = Math.atan2(reef.y - f.y, reef.x - f.x);
      const dist = Phaser.Math.Distance.Between(f.x, f.y, reef.x, reef.y);
      const tangent = toCenterAng + (Math.PI / 2) * f.orbitDir;
      const pullWeight = Phaser.Math.Clamp((dist - f.orbitRadius) / 90, -0.5, 0.7);
      const desiredAngle = tangent - pullWeight * f.orbitDir;

      f.angle = Phaser.Math.Angle.RotateTo(f.angle, desiredAngle, 2.6 * dt);
      f.x += Math.cos(f.angle) * f.speed * dt;
      f.y += Math.sin(f.angle) * f.speed * dt;

      f.sprite.setPosition(f.x, f.y);
      f.sprite.setRotation(f.angle + Math.PI / 2);
    }
  }

  private updateSonarWaves(dt: number): void {
    for (let i = this.sonarWaves.length - 1; i >= 0; i--) {
      const w = this.sonarWaves[i];
      w.radius += 340 * dt;
      const frac = Math.min(1, w.radius / w.maxRadius);
      w.graphics.setRadius(w.radius).setAlpha(1 - frac);
      if (frac >= 1) {
        w.graphics.destroy();
        this.sonarWaves.splice(i, 1);
      }
    }

    // Off-screen sonar arrow pointing to densest urchin barren
    if (this.sonarIndicatorTimer > 0 && this.screen === 'playing') {
      this.sonarIndicatorTimer -= dt;
      const cam = this.cameras.main;
      const worldView = cam.worldView;
      const inView =
        this.sonarTargetX > worldView.x + 40 &&
        this.sonarTargetX < worldView.right - 40 &&
        this.sonarTargetY > worldView.y + 40 &&
        this.sonarTargetY < worldView.bottom - 40;

      if (inView) {
        this.sonarIndicator.setVisible(false);
      } else {
        const ang = Math.atan2(this.sonarTargetY - this.skiffY, this.sonarTargetX - this.skiffX);
        const cx = this.scale.width / 2;
        const cy = this.scale.height / 2;
        const rx = this.scale.width * 0.42;
        const ry = this.scale.height * 0.36;
        this.sonarIndicator
          .setVisible(true)
          .setPosition(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry)
          .setRotation(ang + Math.PI / 2)
          .setAlpha(Math.min(1, this.sonarIndicatorTimer));
      }
    } else {
      this.sonarIndicator.setVisible(false);
    }
  }

  private updateAmbientAtmosphere(dt: number): void {
    // Gently drifting sunlit golden-amber caustics
    const sunAlpha = this.activeHazard === 'storm' ? 0.02 : this.activeHazard === 'bloom' ? 0.035 : 0.07;
    for (const s of this.sunbeams) {
      s.phase += dt * s.speed;
      s.rect.x = s.baseX + Math.sin(s.phase) * 55;
      s.rect.alpha = sunAlpha * (0.75 + 0.25 * Math.sin(s.phase * 1.6));
    }

    // Floating splash / spore bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life -= dt;
      b.sprite.x += b.vx * dt;
      b.sprite.y += b.vy * dt;
      b.vx *= Math.exp(-2.2 * dt);
      b.vy *= Math.exp(-2.2 * dt);
      b.sprite.setAlpha(Math.max(0, b.life / b.maxLife));
      if (b.life <= 0) {
        b.sprite.destroy();
        this.bubbles.splice(i, 1);
      }
    }
  }

  // ==================== YEAR SUMMARY & TELEMETRY ====================

  private computeKelpPercent(): number {
    if (this.reefs.length === 0) return 0;
    const sum = this.reefs.reduce((acc, r) => acc + r.kelpHealth, 0);
    return (sum / this.reefs.length) * 100;
  }

  private captureCanvasSnapshot(): string {
    try {
      const canvas = this.game.canvas;
      if (!canvas) return '';
      return canvas.toDataURL('image/jpeg', 0.72);
    } catch {
      return '';
    }
  }

  private recordBaselineYear0(): void {
    this.history = [
      {
        year: 0,
        kelpPct: this.computeKelpPercent(),
        urchins: this.urchins.length,
        otters: 0,
        fish: this.fish.length,
        carbonTons: 0,
        score: 0,
        insight: 'Baseline survey: Unchecked sea urchins have grazed the reef into barrens.',
        snapshotDataUrl: '',
      },
    ];
  }

  private completeCurrentYear(): void {
    const kelpPct = this.computeKelpPercent();
    const prev = this.history[this.history.length - 1];
    const urchinDelta = this.urchins.length - prev.urchins;
    const kelpDelta = Math.round(kelpPct - prev.kelpPct);

    let insight = '';
    if (urchinDelta < -8 && kelpDelta > 8) {
      insight = `Trophic cascade thriving! Sea otters cut urchins by ${Math.abs(urchinDelta)}, allowing giant kelp canopy to surge +${kelpDelta}%.`;
    } else if (kelpDelta > 5) {
      insight = `Kelp holdfasts are rebounding (+${kelpDelta}% canopy), drawing ${this.fish.length} rockfish into sheltered nurseries.`;
    } else if (this.otters.length < 3) {
      insight = `Urchin grazing remains intense (${this.urchins.length} urchins). Reintroduce more sea otters to trigger canopy recovery.`;
    } else {
      insight = `Your ${this.otters.length} sea otters are holding back urchin barrens. Pair Spore Drones with Sonar Pings to accelerate regrowth.`;
    }

    const snap: YearSnapshot = {
      year: this.year,
      kelpPct,
      urchins: this.urchins.length,
      otters: this.otters.length,
      fish: this.fish.length,
      carbonTons: this.totalCarbon,
      score: this.score,
      insight,
      snapshotDataUrl: this.captureCanvasSnapshot(),
    };
    this.history.push(snap);

    const isFinal = this.year >= TOTAL_YEARS;
    this.screen = isFinal ? 'gameover' : 'summary';
    this.audio.play('grant', { volume: 0.75 });

    // Pick 3 Ecosystem Grant upgrades (prioritizing unpicked ones)
    const remaining = UPGRADE_POOL.filter((u) => !this.chosenUpgradeIds.has(u.id));
    const pool = remaining.length >= 3 ? remaining : UPGRADE_POOL;
    this.offeredUpgrades = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);

    this.ui.showYearSummary(this.history, this.offeredUpgrades, isFinal);
  }

  private syncHud(): void {
    const stats: EcoStats = {
      year: this.year,
      yearProgress: Phaser.Math.Clamp(this.yearElapsed / YEAR_DURATION_SEC, 0, 1),
      kelpPct: this.computeKelpPercent(),
      urchins: this.urchins.length,
      otters: this.otters.length,
      fish: this.fish.length,
      carbonTons: this.totalCarbon,
      invasiveCount: this.weeds.length,
      activeHazard: this.activeHazard,
      hazardLabel: this.hazardLabel,
      activeTool: this.activeTool,
      cooldowns: {
        otter: Phaser.Math.Clamp(
          this.cooldownTimers.otter / (BASE_COOLDOWNS.otter * this.modifiers.otterCooldownMult),
          0,
          1
        ),
        drone: Phaser.Math.Clamp(this.cooldownTimers.drone / BASE_COOLDOWNS.drone, 0, 1),
        sonar: Phaser.Math.Clamp(this.cooldownTimers.sonar / BASE_COOLDOWNS.sonar, 0, 1),
      },
      score: this.score,
    };
    this.ui.updateHud(stats);
  }

  public getPublicState() {
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(1, TOTAL_YEARS - this.year + 1),
      year: this.year,
      kelpPct: Math.round(this.computeKelpPercent()),
      urchins: this.urchins.length,
      otters: this.otters.length,
      fish: this.fish.length,
      carbonTons: Math.round(this.totalCarbon),
      activeTool: this.activeTool,
      activeHazard: this.activeHazard,
      player: { x: Math.round(this.skiffX), y: Math.round(this.skiffY) },
    };
  }
}

import Phaser from 'phaser';
import { GenerationScenario, MorphType } from './types';

interface ButterflyEntity {
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  ring: Phaser.GameObjects.Arc;
  morph: MorphType;
  isMutant: boolean;
  tagged: boolean;
  vx: number;
  vy: number;
  wanderAngle: number;
  speed: number;
  homeX: number;
  homeY: number;
  homeRadius: number;
  danceAngle: number;
  danceRadius: number;
  baseScale: number;
  phaseOffset: number;
}

interface PredatorEntity {
  sprite: Phaser.GameObjects.Sprite;
  angle: number;
  orbitRx: number;
  orbitRy: number;
  speed: number;
}

interface ActiveTrap {
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  x: number;
  y: number;
  timeLeft: number;
  tagTimer: number;
  taggedCount: number;
  maxTags: number;
}

interface AmbientMote {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  alpha: number;
}

export interface MeadowSceneCallbacks {
  onReady: () => void;
  onButterflyTagged: (morph: MorphType, isMutant: boolean) => void;
  onNetSwoosh: () => void;
}

export class MeadowScene extends Phaser.Scene {
  private cb!: MeadowSceneCallbacks;
  private meadowBg!: Phaser.GameObjects.TileSprite;
  private meadowWash!: Phaser.GameObjects.Rectangle;
  private effectGfx!: Phaser.GameObjects.Graphics;
  private netGfx!: Phaser.GameObjects.Graphics;
  private flowers: Phaser.GameObjects.Image[] = [];
  private butterflies: ButterflyEntity[] = [];
  private predators: PredatorEntity[] = [];
  private motes: AmbientMote[] = [];
  private activeTrap: ActiveTrap | null = null;

  private scenario: GenerationScenario | null = null;
  private isSamplingEnabled = false;
  private isDancing = false;
  private danceTimer = 0;

  private isDraggingNet = false;
  private netX = 0;
  private netY = 0;
  private lastSwooshTime = 0;

  private playBounds = new Phaser.Geom.Rectangle(60, 100, 760, 520);
  private resizeHandler?: () => void;

  constructor() {
    super('MeadowScene');
  }

  public setCallbacks(cb: MeadowSceneCallbacks): void {
    this.cb = cb;
  }

  public preload(): void {
    this.load.image('meadow_tile', 'assets/backgrounds/meadow_tile.png');
    this.load.image('butterfly_AA_static', 'assets/sprites/butterfly_AA.png');
    this.load.image('butterfly_Aa_static', 'assets/sprites/butterfly_Aa.png');
    this.load.image('butterfly_aa_static', 'assets/sprites/butterfly_aa.png');
    this.load.image('butterfly_mutant', 'assets/sprites/butterfly_mutant.png');
    this.load.image('trap_sensor', 'assets/sprites/trap_sensor.png');
    this.load.image('predator_dragonfly_static', 'assets/sprites/predator_dragonfly.png');
    this.load.image('wildflower_cluster', 'assets/sprites/wildflower_cluster.png');

    this.load.spritesheet('butterfly_AA_fly', 'assets/sprites/butterfly_AA_fly_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('butterfly_Aa_fly', 'assets/sprites/butterfly_Aa_fly_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('butterfly_aa_fly', 'assets/sprites/butterfly_aa_fly_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet(
      'predator_dragonfly_fly',
      'assets/sprites/predator_dragonfly_fly_8x4.png',
      {
        frameWidth: 256,
        frameHeight: 256,
      },
    );
  }

  public create(): void {
    this.isDraggingNet = false;
    this.netX = 0;
    this.netY = 0;
    this.lastSwooshTime = 0;
    this.createAnimations();
    this.computePlayBounds();

    const w = this.scale.width;
    const h = this.scale.height;

    // Seamless tiled sanctuary meadow backdrop with soft atmospheric wash so butterflies pop
    this.meadowBg = this.add.tileSprite(0, 0, w, h, 'meadow_tile').setOrigin(0, 0).setDepth(0);
    this.meadowBg.setTint(0xf2f7ec);
    this.meadowWash = this.add
      .rectangle(0, 0, w, h, 0xdfe9d6, 0.34)
      .setOrigin(0, 0)
      .setDepth(1);

    this.effectGfx = this.add.graphics().setDepth(3);
    this.netGfx = this.add.graphics().setDepth(30);

    this.spawnWildflowers();
    this.spawnTitleButterflies();

    // Pointer interaction: click/tap or drag sweep net
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.isSamplingEnabled) return;
      if (!this.isInsideMeadowInput(pointer.x, pointer.y)) return;
      this.isDraggingNet = true;
      this.netX = pointer.x;
      this.netY = pointer.y;
      this.tryNetSweep(pointer.x, pointer.y, true);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isSamplingEnabled || !this.isDraggingNet) return;
      if (!pointer.isDown) {
        this.isDraggingNet = false;
        this.netGfx.clear();
        return;
      }
      this.netX = pointer.x;
      this.netY = pointer.y;
      this.tryNetSweep(pointer.x, pointer.y, false);
    });

    this.input.on('pointerup', () => {
      this.isDraggingNet = false;
      this.netGfx.clear();
    });

    this.resizeHandler = () => this.handleResize();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.cb?.onReady();
  }

  private createAnimations(): void {
    if (!this.anims.exists('anim_AA_fly')) {
      this.anims.create({
        key: 'anim_AA_fly',
        frames: this.anims.generateFrameNumbers('butterfly_AA_fly', { start: 2, end: 24 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('anim_Aa_fly')) {
      this.anims.create({
        key: 'anim_Aa_fly',
        frames: this.anims.generateFrameNumbers('butterfly_Aa_fly', { start: 2, end: 25 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('anim_aa_fly')) {
      this.anims.create({
        key: 'anim_aa_fly',
        frames: this.anims.generateFrameNumbers('butterfly_aa_fly', { start: 2, end: 24 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('anim_dragonfly_fly')) {
      this.anims.create({
        key: 'anim_dragonfly_fly',
        frames: this.anims.generateFrameNumbers('predator_dragonfly_fly', { start: 1, end: 18 }),
        frameRate: 14,
        repeat: -1,
      });
    }
  }

  private computePlayBounds(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const clipboardWidth = w <= 900 ? 294 : 346;
    const rightMargin = Math.min(clipboardWidth, Math.max(240, w * 0.36));
    const leftPad = 48;
    const topPad = h < 480 ? 86 : 118;
    const bottomPad = h < 480 ? 74 : 96;

    const usableW = Math.max(240, w - rightMargin - leftPad - 18);
    const usableH = Math.max(180, h - topPad - bottomPad);
    this.playBounds.setTo(leftPad, topPad, usableW, usableH);
  }

  private isInsideMeadowInput(x: number, y: number): boolean {
    return x < this.playBounds.right + 16 && y > 40;
  }

  private handleResize(): void {
    if (!this.meadowBg) return;
    this.meadowBg.setSize(this.scale.width, this.scale.height);
    this.meadowWash?.setSize(this.scale.width, this.scale.height);
    this.computePlayBounds();
    this.repositionWildflowers();
    this.redrawScenarioBackdrop();
    for (const b of this.butterflies) {
      b.sprite.x = Phaser.Math.Clamp(b.sprite.x, this.playBounds.left, this.playBounds.right);
      b.sprite.y = Phaser.Math.Clamp(b.sprite.y, this.playBounds.top, this.playBounds.bottom);
    }
  }

  private spawnWildflowers(): void {
    for (const f of this.flowers) f.destroy();
    this.flowers = [];

    const positions = [
      { rx: 0.14, ry: 0.22, s: 0.34 },
      { rx: 0.82, ry: 0.18, s: 0.32 },
      { rx: 0.24, ry: 0.78, s: 0.36 },
      { rx: 0.76, ry: 0.82, s: 0.35 },
      { rx: 0.52, ry: 0.48, s: 0.28 },
    ];
    for (const p of positions) {
      const img = this.add
        .image(
          this.playBounds.left + this.playBounds.width * p.rx,
          this.playBounds.top + this.playBounds.height * p.ry,
          'wildflower_cluster',
        )
        .setScale(p.s)
        .setAlpha(0.86)
        .setDepth(2)
        .setData('rx', p.rx)
        .setData('ry', p.ry);
      this.flowers.push(img);
    }
  }

  private repositionWildflowers(): void {
    for (const f of this.flowers) {
      const rx = (f.getData('rx') as number) ?? 0.5;
      const ry = (f.getData('ry') as number) ?? 0.5;
      f.setPosition(
        this.playBounds.left + this.playBounds.width * rx,
        this.playBounds.top + this.playBounds.height * ry,
      );
    }
  }

  private clearEntities(): void {
    for (const b of this.butterflies) {
      b.sprite.destroy();
      b.shadow.destroy();
      b.ring.destroy();
    }
    this.butterflies = [];

    for (const p of this.predators) {
      p.sprite.destroy();
    }
    this.predators = [];

    for (const m of this.motes) {
      m.gfx.destroy();
    }
    this.motes = [];

    if (this.activeTrap) {
      this.activeTrap.sprite.destroy();
      this.activeTrap.ring.destroy();
      this.activeTrap = null;
    }

    this.effectGfx.clear();
    this.netGfx.clear();
    this.isDancing = false;
    this.danceTimer = 0;
  }

  private spawnTitleButterflies(): void {
    this.clearEntities();
    this.isSamplingEnabled = false;
    const morphs: MorphType[] = ['AA', 'Aa', 'aa', 'AA', 'Aa', 'aa', 'Aa', 'AA', 'aa', 'Aa'];
    morphs.forEach((m, i) => {
      const x = Phaser.Math.Between(80, Math.max(200, this.scale.width - 80));
      const y = Phaser.Math.Between(80, Math.max(200, this.scale.height - 80));
      this.createButterfly(m, false, x, y, x, y, 220, i);
    });
  }

  public loadScenario(scenario: GenerationScenario): void {
    this.scenario = scenario;
    this.isSamplingEnabled = true;
    this.clearEntities();
    this.computePlayBounds();
    this.redrawScenarioBackdrop();

    const cx = this.playBounds.centerX;
    const cy = this.playBounds.centerY;

    // Build butterfly list
    const list: Array<{ morph: MorphType; isMutant: boolean }> = [];
    for (let i = 0; i < scenario.targetCounts.AA; i++) list.push({ morph: 'AA', isMutant: false });
    for (let i = 0; i < scenario.targetCounts.Aa; i++) list.push({ morph: 'Aa', isMutant: false });
    for (let i = 0; i < scenario.targetCounts.aa; i++) list.push({ morph: 'aa', isMutant: false });

    // Mark some as carrying visible novel wing-spot mutations in mutation scenario
    let mutRemaining = scenario.targetCounts.mutant;
    for (let i = 0; i < list.length && mutRemaining > 0; i += 3) {
      list[i].isMutant = true;
      mutRemaining--;
    }

    Phaser.Utils.Array.Shuffle(list);

    list.forEach((item, idx) => {
      let x = Phaser.Math.FloatBetween(this.playBounds.left + 20, this.playBounds.right - 20);
      let y = Phaser.Math.FloatBetween(this.playBounds.top + 20, this.playBounds.bottom - 20);
      let homeX = cx;
      let homeY = cy;
      let homeR = Math.max(this.playBounds.width, this.playBounds.height) * 0.6;

      if (scenario.meadowEffect === 'wildfire_bottleneck') {
        const refugeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.28;
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * refugeR * 0.85;
        x = cx + Math.cos(a) * d;
        y = cy + Math.sin(a) * d;
        homeX = cx;
        homeY = cy;
        homeR = refugeR;
      } else if (scenario.meadowEffect === 'mating_clusters') {
        if (item.morph === 'AA') {
          homeX = this.playBounds.left + this.playBounds.width * 0.28;
          homeY = this.playBounds.top + this.playBounds.height * 0.34;
          homeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.22;
        } else if (item.morph === 'aa') {
          homeX = this.playBounds.left + this.playBounds.width * 0.72;
          homeY = this.playBounds.top + this.playBounds.height * 0.68;
          homeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.22;
        } else {
          homeX = cx;
          homeY = cy;
          homeR = 90;
        }
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * homeR * 0.75;
        x = homeX + Math.cos(a) * d;
        y = homeY + Math.sin(a) * d;
      }

      this.createButterfly(item.morph, item.isMutant, x, y, homeX, homeY, homeR, idx);
    });

    // Spawn scenario-specific ecological evidence
    if (scenario.meadowEffect === 'predator') {
      for (let i = 0; i < 2; i++) {
        const spr = this.add
          .sprite(cx, cy, 'predator_dragonfly_fly')
          .setScale(0.32)
          .setDepth(18);
        spr.play('anim_dragonfly_fly');
        this.predators.push({
          sprite: spr,
          angle: i * Math.PI,
          orbitRx: this.playBounds.width * 0.34,
          orbitRy: this.playBounds.height * 0.3,
          speed: 1.05 + i * 0.25,
        });
      }
    } else if (scenario.meadowEffect === 'migration_wind') {
      for (let i = 0; i < 16; i++) {
        const dot = this.add
          .circle(
            Phaser.Math.FloatBetween(this.playBounds.left, this.playBounds.right),
            Phaser.Math.FloatBetween(this.playBounds.top, this.playBounds.bottom),
            Phaser.Math.FloatBetween(2, 4),
            0xfff5dc,
            0.55,
          )
          .setDepth(16);
        this.motes.push({
          gfx: dot,
          vx: -Phaser.Math.FloatBetween(75, 130),
          vy: Phaser.Math.FloatBetween(-12, 12),
          alpha: 0.55,
        });
      }
    } else if (scenario.meadowEffect === 'wildfire_bottleneck') {
      for (let i = 0; i < 18; i++) {
        const dot = this.add
          .circle(
            Phaser.Math.FloatBetween(this.playBounds.left, this.playBounds.right),
            Phaser.Math.FloatBetween(this.playBounds.top, this.playBounds.bottom),
            Phaser.Math.FloatBetween(2, 3.8),
            0xff7a2f,
            0.7,
          )
          .setDepth(16);
        this.motes.push({
          gfx: dot,
          vx: Phaser.Math.FloatBetween(-18, 18),
          vy: -Phaser.Math.FloatBetween(24, 52),
          alpha: 0.7,
        });
      }
    } else if (scenario.meadowEffect === 'mutant_spores') {
      for (let i = 0; i < 20; i++) {
        const dot = this.add
          .circle(
            Phaser.Math.FloatBetween(this.playBounds.left, this.playBounds.right),
            Phaser.Math.FloatBetween(this.playBounds.top, this.playBounds.bottom),
            Phaser.Math.FloatBetween(2.5, 4.5),
            0xe266ff,
            0.65,
          )
          .setDepth(16);
        this.motes.push({
          gfx: dot,
          vx: Phaser.Math.FloatBetween(-16, 16),
          vy: Phaser.Math.FloatBetween(-16, 16),
          alpha: 0.65,
        });
      }
    }
  }

  private redrawScenarioBackdrop(): void {
    this.effectGfx.clear();
    if (!this.scenario) return;
    const cx = this.playBounds.centerX;
    const cy = this.playBounds.centerY;

    if (this.scenario.meadowEffect === 'wildfire_bottleneck') {
      const refugeR = Math.min(this.playBounds.width, this.playBounds.height) * 0.31;
      // Outer scorched ring indicating wildfire habitat loss
      this.effectGfx.lineStyle(54, 0x2c1b12, 0.58);
      this.effectGfx.strokeCircle(cx, cy, refugeR + 36);
      this.effectGfx.lineStyle(3, 0xe8732a, 0.72);
      this.effectGfx.strokeCircle(cx, cy, refugeR + 8);
    } else if (this.scenario.meadowEffect === 'mating_clusters') {
      const r = Math.min(this.playBounds.width, this.playBounds.height) * 0.24;
      const ax = this.playBounds.left + this.playBounds.width * 0.28;
      const ay = this.playBounds.top + this.playBounds.height * 0.34;
      const bx = this.playBounds.left + this.playBounds.width * 0.72;
      const by = this.playBounds.top + this.playBounds.height * 0.68;

      this.effectGfx.fillStyle(0x394899, 0.14);
      this.effectGfx.fillCircle(ax, ay, r);
      this.effectGfx.lineStyle(2, 0x394899, 0.55);
      this.effectGfx.strokeCircle(ax, ay, r);

      this.effectGfx.fillStyle(0xd47b1c, 0.15);
      this.effectGfx.fillCircle(bx, by, r);
      this.effectGfx.lineStyle(2, 0xd47b1c, 0.55);
      this.effectGfx.strokeCircle(bx, by, r);
    } else if (this.scenario.meadowEffect === 'migration_wind') {
      this.effectGfx.lineStyle(2, 0xf8f3e6, 0.45);
      for (let i = 0; i < 4; i++) {
        const y = this.playBounds.top + this.playBounds.height * (0.2 + i * 0.2);
        this.effectGfx.beginPath();
        this.effectGfx.moveTo(this.playBounds.right + 10, y);
        this.effectGfx.lineTo(this.playBounds.left + 40, y + 10);
        this.effectGfx.strokePath();
      }
    }
  }

  private createButterfly(
    morph: MorphType,
    isMutant: boolean,
    x: number,
    y: number,
    homeX: number,
    homeY: number,
    homeRadius: number,
    index: number,
  ): void {
    const baseScale = this.scale.height < 480 ? 0.21 : 0.24;
    const shadow = this.add.ellipse(x + 6, y + 10, 34, 22, 0x16261d, 0.22).setDepth(7);
    const ring = this.add
      .circle(x, y, 26, isMutant ? 0xd946ef : 0xf4d35e, 0)
      .setStrokeStyle(2.5, isMutant ? 0xe879f9 : 0xf4d35e, isMutant ? 0.65 : 0)
      .setDepth(8);

    const texKey = isMutant
      ? 'butterfly_mutant'
      : morph === 'AA'
        ? 'butterfly_AA_fly'
        : morph === 'Aa'
          ? 'butterfly_Aa_fly'
          : 'butterfly_aa_fly';

    const sprite = this.add.sprite(x, y, texKey).setScale(baseScale).setDepth(10);
    if (!isMutant) {
      const animKey =
        morph === 'AA' ? 'anim_AA_fly' : morph === 'Aa' ? 'anim_Aa_fly' : 'anim_aa_fly';
      sprite.play({ key: animKey, startFrame: index % 12 });
    }

    const angle = Math.random() * Math.PI * 2;
    const speed = Phaser.Math.FloatBetween(38, 66);

    this.butterflies.push({
      sprite,
      shadow,
      ring,
      morph,
      isMutant,
      tagged: false,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      wanderAngle: angle,
      speed,
      homeX,
      homeY,
      homeRadius,
      danceAngle: (index / 25) * Math.PI * 2,
      danceRadius: 60 + (index % 3) * 42,
      baseScale,
      phaseOffset: index * 0.7,
    });
  }

  private tryNetSweep(x: number, y: number, isInitialTap: boolean): void {
    const now = this.time.now;
    if (isInitialTap || now - this.lastSwooshTime > 260) {
      this.lastSwooshTime = now;
      this.cb?.onNetSwoosh();
    }

    // Draw crisp brass-and-gauze sweep net ring
    const radius = isInitialTap ? 54 : 48;
    this.netGfx.clear();
    this.netGfx.fillStyle(0xf8f3e6, 0.22);
    this.netGfx.fillCircle(x, y, radius);
    this.netGfx.lineStyle(3, 0xd4a953, 0.92);
    this.netGfx.strokeCircle(x, y, radius);

    for (const b of this.butterflies) {
      if (b.tagged) continue;
      const dist = Phaser.Math.Distance.Between(x, y, b.sprite.x, b.sprite.y);
      if (dist <= radius + 16) {
        this.tagButterfly(b);
      }
    }

    if (isInitialTap) {
      this.time.delayedCall(150, () => {
        if (!this.isDraggingNet) this.netGfx.clear();
      });
    }
  }

  private tagButterfly(b: ButterflyEntity): void {
    if (b.tagged) return;
    b.tagged = true;

    const tagColor = b.isMutant
      ? 0xe879f9
      : b.morph === 'AA'
        ? 0x6377e6
        : b.morph === 'Aa'
          ? 0x2ec4b6
          : 0xf4a236;

    b.ring.setStrokeStyle(3, tagColor, 0.95);
    b.ring.setFillStyle(tagColor, 0.14);

    // Pop tween on sprite
    this.tweens.add({
      targets: b.sprite,
      scaleX: b.baseScale * 1.24,
      scaleY: b.baseScale * 1.24,
      duration: 130,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    // Floating editorial genotype ping label
    const labelStr = b.isMutant ? `+${b.morph} (A*)` : `+${b.morph}`;
    const txt = this.add
      .text(b.sprite.x, b.sprite.y - 20, labelStr, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: b.isMutant
          ? '#9a2f8c'
          : b.morph === 'AA'
            ? '#394899'
            : b.morph === 'Aa'
              ? '#1d8a7b'
              : '#d47b1c',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(28);

    this.tweens.add({
      targets: txt,
      y: txt.y - 34,
      alpha: 0,
      duration: 750,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });

    this.cb?.onButterflyTagged(b.morph, b.isMutant);
  }

  public deployAutoTrap(): boolean {
    if (!this.isSamplingEnabled) return false;
    if (this.activeTrap) {
      this.activeTrap.sprite.destroy();
      this.activeTrap.ring.destroy();
    }

    const x = this.playBounds.centerX + Phaser.Math.Between(-60, 60);
    const y = this.playBounds.centerY + Phaser.Math.Between(-50, 50);

    const ring = this.add
      .circle(x, y, 24, 0x5be3b8, 0.16)
      .setStrokeStyle(2.5, 0x5be3b8, 0.9)
      .setDepth(6);
    const sprite = this.add.image(x, y, 'trap_sensor').setScale(0.24).setDepth(14);

    this.activeTrap = {
      sprite,
      ring,
      x,
      y,
      timeLeft: 4.0,
      tagTimer: 0.45,
      taggedCount: 0,
      maxTags: 5,
    };
    return true;
  }

  public triggerGelScanner(): { tagged: number; foundMutant: boolean } {
    if (!this.isSamplingEnabled) return { tagged: 0, foundMutant: false };

    const cx = this.playBounds.centerX;
    const cy = this.playBounds.centerY;
    const pulse = this.add
      .circle(cx, cy, 24, 0x38d9a9, 0.14)
      .setStrokeStyle(4, 0x38d9a9, 0.95)
      .setDepth(26);

    this.tweens.add({
      targets: pulse,
      radius: Math.max(this.playBounds.width, this.playBounds.height) * 0.65,
      alpha: 0,
      duration: 580,
      ease: 'Cubic.easeOut',
      onComplete: () => pulse.destroy(),
    });

    const untagged = this.butterflies.filter((b) => !b.tagged);
    const batch = untagged.slice(0, 6);
    let foundMutant = false;
    batch.forEach((b, idx) => {
      if (b.isMutant) foundMutant = true;
      this.time.delayedCall(idx * 65, () => {
        if (!b.tagged) this.tagButterfly(b);
      });
    });

    const anyMutant = foundMutant || this.butterflies.some((b) => b.isMutant);
    return { tagged: batch.length, foundMutant: anyMutant };
  }

  public tagAllRemainingForTest(): void {
    for (const b of this.butterflies) {
      if (!b.tagged) this.tagButterfly(b);
    }
  }

  public setSamplingEnabled(enabled: boolean): void {
    this.isSamplingEnabled = enabled;
    if (!enabled) {
      this.isDraggingNet = false;
      this.netGfx.clear();
    }
  }

  public playMorphDance(): void {
    this.isSamplingEnabled = false;
    this.isDancing = true;
    this.danceTimer = 0;

    const cx = this.playBounds.centerX;
    const cy = this.playBounds.centerY;

    // Celebratory golden sparkle burst
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const star = this.add
        .circle(cx, cy, Phaser.Math.FloatBetween(3, 6), i % 2 === 0 ? 0xf6d56a : 0x5be3b8, 0.95)
        .setDepth(29);
      this.tweens.add({
        targets: star,
        x: cx + Math.cos(a) * Phaser.Math.FloatBetween(80, 180),
        y: cy + Math.sin(a) * Phaser.Math.FloatBetween(80, 160),
        alpha: 0,
        scale: 0.2,
        duration: 900,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }

  public getPlayerCursor(): { x: number; y: number } {
    return { x: Math.round(this.netX), y: Math.round(this.netY) };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.simStep(dt);
  }

  public simStep(dt: number): void {
    const cx = this.playBounds.centerX;
    const cy = this.playBounds.centerY;

    // Update butterflies
    if (this.isDancing) {
      this.danceTimer += dt;
      for (const b of this.butterflies) {
        b.danceAngle += dt * 2.1;
        const r = b.danceRadius + Math.sin(this.danceTimer * 4 + b.phaseOffset) * 14;
        const tx = cx + Math.cos(b.danceAngle) * r;
        const ty = cy + Math.sin(b.danceAngle) * r * 0.78;
        const dx = tx - b.sprite.x;
        const dy = ty - b.sprite.y;
        b.sprite.x += dx * Math.min(1, dt * 4.5);
        b.sprite.y += dy * Math.min(1, dt * 4.5);
        b.sprite.rotation = Math.atan2(dy, dx) + Math.PI / 2;
        b.shadow.setPosition(b.sprite.x + 6, b.sprite.y + 10);
        b.ring.setPosition(b.sprite.x, b.sprite.y);
      }
    } else {
      for (const b of this.butterflies) {
        b.wanderAngle += Phaser.Math.FloatBetween(-2.2, 2.2) * dt;

        // Gentle lure toward active trap if untagged
        if (this.activeTrap && !b.tagged) {
          const dTrap = Phaser.Math.Distance.Between(
            b.sprite.x,
            b.sprite.y,
            this.activeTrap.x,
            this.activeTrap.y,
          );
          if (dTrap < 220) {
            const toTrap = Math.atan2(
              this.activeTrap.y - b.sprite.y,
              this.activeTrap.x - b.sprite.x,
            );
            b.wanderAngle = Phaser.Math.Angle.RotateTo(b.wanderAngle, toTrap, dt * 3.5);
          }
        }

        // Migration breeze push
        let windVx = 0;
        if (this.scenario?.meadowEffect === 'migration_wind' && b.morph === 'aa') {
          windVx = -24;
        }

        b.vx = Math.cos(b.wanderAngle) * b.speed + windVx;
        b.vy = Math.sin(b.wanderAngle) * b.speed;

        b.sprite.x += b.vx * dt;
        b.sprite.y += b.vy * dt;

        // Soft containment inside home radius for wildfire bottleneck or mating clusters
        if (
          this.scenario?.meadowEffect === 'wildfire_bottleneck' ||
          this.scenario?.meadowEffect === 'mating_clusters'
        ) {
          const distHome = Phaser.Math.Distance.Between(
            b.sprite.x,
            b.sprite.y,
            b.homeX,
            b.homeY,
          );
          if (distHome > b.homeRadius) {
            b.wanderAngle = Math.atan2(b.homeY - b.sprite.y, b.homeX - b.sprite.x);
          }
        }

        // Keep inside playable meadow bounds
        const pad = 16;
        if (b.sprite.x < this.playBounds.left + pad) {
          if (this.scenario?.meadowEffect === 'migration_wind' && b.morph === 'aa') {
            b.sprite.x = this.playBounds.right - pad;
          } else {
            b.sprite.x = this.playBounds.left + pad;
            b.wanderAngle = Math.PI - b.wanderAngle;
          }
        } else if (b.sprite.x > this.playBounds.right - pad) {
          b.sprite.x = this.playBounds.right - pad;
          b.wanderAngle = Math.PI - b.wanderAngle;
        }
        if (b.sprite.y < this.playBounds.top + pad) {
          b.sprite.y = this.playBounds.top + pad;
          b.wanderAngle = -b.wanderAngle;
        } else if (b.sprite.y > this.playBounds.bottom - pad) {
          b.sprite.y = this.playBounds.bottom - pad;
          b.wanderAngle = -b.wanderAngle;
        }

        b.sprite.rotation = Math.atan2(b.vy, b.vx) + Math.PI / 2;

        // Subtle wing-beat pulse for mutant static sprite
        if (b.isMutant) {
          const beat = 1 + Math.sin(this.time.now * 0.014 + b.phaseOffset) * 0.1;
          b.sprite.setScale(b.baseScale * beat, b.baseScale);
        }

        b.shadow.setPosition(b.sprite.x + 6, b.sprite.y + 10);
        b.ring.setPosition(b.sprite.x, b.sprite.y);
      }
    }

    // Update predators
    for (const p of this.predators) {
      p.angle += p.speed * dt;
      const nx = cx + Math.cos(p.angle) * p.orbitRx;
      const ny = cy + Math.sin(p.angle * 1.4) * p.orbitRy;
      const dx = nx - p.sprite.x;
      const dy = ny - p.sprite.y;
      p.sprite.setPosition(nx, ny);
      p.sprite.rotation = Math.atan2(dy, dx) + Math.PI / 2;
    }

    // Update ambient motes (wind, embers, mutant pollen)
    for (const m of this.motes) {
      m.gfx.x += m.vx * dt;
      m.gfx.y += m.vy * dt;
      if (m.gfx.x < this.playBounds.left) m.gfx.x = this.playBounds.right;
      if (m.gfx.x > this.playBounds.right) m.gfx.x = this.playBounds.left;
      if (m.gfx.y < this.playBounds.top) m.gfx.y = this.playBounds.bottom;
      if (m.gfx.y > this.playBounds.bottom) m.gfx.y = this.playBounds.top;
    }

    // Update active auto-trap sensor
    if (this.activeTrap) {
      this.activeTrap.timeLeft -= dt;
      this.activeTrap.tagTimer -= dt;
      const pulseR = 26 + ((this.time.now * 0.07) % 58);
      this.activeTrap.ring.setRadius(pulseR);
      this.activeTrap.ring.setAlpha(Math.max(0.08, 1 - pulseR / 90));

      if (
        this.activeTrap.tagTimer <= 0 &&
        this.activeTrap.taggedCount < this.activeTrap.maxTags
      ) {
        this.activeTrap.tagTimer = 0.55;
        // Tag nearest untagged butterfly
        let best: ButterflyEntity | null = null;
        let bestDist = Infinity;
        for (const b of this.butterflies) {
          if (b.tagged) continue;
          const d = Phaser.Math.Distance.Between(
            this.activeTrap.x,
            this.activeTrap.y,
            b.sprite.x,
            b.sprite.y,
          );
          if (d < bestDist) {
            bestDist = d;
            best = b;
          }
        }
        if (best) {
          this.tagButterfly(best);
          this.activeTrap.taggedCount += 1;
        }
      }

      if (
        this.activeTrap.timeLeft <= 0 ||
        this.activeTrap.taggedCount >= this.activeTrap.maxTags
      ) {
        this.activeTrap.sprite.destroy();
        this.activeTrap.ring.destroy();
        this.activeTrap = null;
      }
    }
  }
}

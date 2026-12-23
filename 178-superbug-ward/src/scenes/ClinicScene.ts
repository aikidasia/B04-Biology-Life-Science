import Phaser from 'phaser';
import { ANTIBIOTICS } from '../config';
import type { ClinicSimulation } from '../simulation';
import type { ColonyEntity } from '../types';

interface ColonyVisual {
  sprite: Phaser.GameObjects.Image;
  kind: ColonyEntity['kind'];
}

interface DissolveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

export class ClinicScene extends Phaser.Scene {
  private sim!: ClinicSimulation;

  private bgImage!: Phaser.GameObjects.Image;
  private dishImage!: Phaser.GameObjects.Image;
  private dishGlowGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;

  private colonyVisuals = new Map<number, ColonyVisual>();
  private dissolveRings: DissolveRing[] = [];
  private seenDissolvingIds = new Set<number>();

  private dishCenterX = 640;
  private dishCenterY = 360;
  private dishDisplayRadius = 210;
  private pulseTime = 0;

  private onResizeBound?: () => void;
  private onPlateCuredBound?: (slotIndex: number) => void;
  private onCourseAbortedBound?: (slotIndex: number) => void;
  private onUvFlashBound?: (slotIndex: number) => void;

  constructor() {
    super({ key: 'ClinicScene' });
  }

  public bindSimulation(sim: ClinicSimulation): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('lab_bench', 'assets/backgrounds/lab_bench.png');
    this.load.image('petri_dish', 'assets/sprites/petri_dish.png');
    this.load.image('colony_sensitive', 'assets/sprites/colony_sensitive.png');
    this.load.image('colony_resistant', 'assets/sprites/colony_resistant.png');
    this.load.image('colony_mutating', 'assets/sprites/colony_mutating.png');
  }

  public create(): void {
    // Reset per-run collections on scene restart
    this.colonyVisuals.clear();
    this.dissolveRings = [];
    this.seenDissolvingIds.clear();
    this.pulseTime = 0;

    this.bgImage = this.add.image(0, 0, 'lab_bench').setOrigin(0.5, 0.5).setDepth(0);
    this.dishGlowGfx = this.add.graphics().setDepth(2);
    this.dishImage = this.add.image(0, 0, 'petri_dish').setOrigin(0.5, 0.5).setDepth(3);
    this.overlayGfx = this.add.graphics().setDepth(20);

    this.applyLayout();

    this.onResizeBound = () => this.applyLayout();
    this.scale.on('resize', this.onResizeBound);

    if (this.sim) {
      this.onPlateCuredBound = (slotIndex: number) => {
        if (slotIndex === this.sim.getSnapshot().activeSlot) {
          this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 1.15, 0x34d399);
          this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 0.9, 0x38e8ff);
        }
      };
      this.onCourseAbortedBound = (slotIndex: number) => {
        if (slotIndex === this.sim.getSnapshot().activeSlot) {
          this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 1.1, 0xf43f5e);
          this.cameras.main.shake(180, 0.0045);
        }
      };
      this.onUvFlashBound = (slotIndex: number) => {
        if (slotIndex === this.sim.getSnapshot().activeSlot) {
          this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 1.12, 0xa855f7);
          this.spawnRing(this.dishCenterX, this.dishCenterY, this.dishDisplayRadius * 0.78, 0x38e8ff);
        }
      };

      this.sim.events.on('plateCured', this.onPlateCuredBound);
      this.sim.events.on('courseAborted', this.onCourseAbortedBound);
      this.sim.events.on('uvFlash', this.onUvFlashBound);
    }

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.sim) {
        if (this.onPlateCuredBound) this.sim.events.off('plateCured', this.onPlateCuredBound);
        if (this.onCourseAbortedBound)
          this.sim.events.off('courseAborted', this.onCourseAbortedBound);
        if (this.onUvFlashBound) this.sim.events.off('uvFlash', this.onUvFlashBound);
      }
      this.colonyVisuals.clear();
      this.dissolveRings = [];
    });
  }

  private applyLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Position central petri dish cleanly between left ward rail and right antibiotic console
    const isCompact = w < 900 || h < 480;
    const topReserve = isCompact ? 54 : 74;
    const bottomReserve = isCompact ? 34 : 52;
    const leftReserve = isCompact ? 168 : 244;
    const rightReserve = isCompact ? 236 : 284;

    const availW = Math.max(180, w - leftReserve - rightReserve);
    const availH = Math.max(180, h - topReserve - bottomReserve);

    this.dishCenterX = leftReserve + availW * 0.5;
    this.dishCenterY = topReserve + availH * 0.5;

    const dishDiameter = Math.min(availW, availH) * 0.88;
    this.dishDisplayRadius = dishDiameter * 0.5;
    this.dishImage
      .setPosition(this.dishCenterX, this.dishCenterY)
      .setScale(dishDiameter / 512);
  }

  private spawnRing(x: number, y: number, maxRadius: number, color: number): void {
    this.dissolveRings.push({
      x,
      y,
      radius: maxRadius * 0.12,
      maxRadius,
      color,
      alpha: 0.92,
    });
  }

  public update(_time: number, delta: number): void {
    if (!this.sim) return;
    const dt = Math.min(delta / 1000, 0.1);
    this.pulseTime += dt;

    this.sim.step(dt);

    const snap = this.sim.getSnapshot();
    const plate = snap.plates[snap.activeSlot];
    if (!plate) return;

    this.syncColonies(plate.colonies);
    this.drawDishEffects(plate, dt);
  }

  private syncColonies(colonies: ColonyEntity[]): void {
    const activeIds = new Set<number>();
    const agarRadius = this.dishDisplayRadius * 0.82;

    for (const c of colonies) {
      activeIds.add(c.id);
      let vis = this.colonyVisuals.get(c.id);
      const texKey =
        c.kind === 'resistant'
          ? 'colony_resistant'
          : c.kind === 'mutating'
            ? 'colony_mutating'
            : 'colony_sensitive';

      if (!vis) {
        const sprite = this.add.image(0, 0, texKey).setDepth(10);
        vis = { sprite, kind: c.kind };
        this.colonyVisuals.set(c.id, vis);
      } else if (vis.kind !== c.kind) {
        vis.sprite.setTexture(texKey);
        vis.kind = c.kind;
      }

      const px = this.dishCenterX + c.x * agarRadius;
      const py = this.dishCenterY + c.y * agarRadius;

      // Spawn a clean dissolving ring when a colony begins dissolving
      if (c.dissolving > 0 && !this.seenDissolvingIds.has(c.id)) {
        this.seenDissolvingIds.add(c.id);
        this.spawnRing(
          px,
          py,
          this.dishDisplayRadius * 0.16 * c.size,
          c.kind === 'resistant' ? 0xfbbf24 : 0x38e8ff
        );
      }

      const breathe = 1 + Math.sin(c.phase) * (c.kind === 'resistant' ? 0.075 : 0.045);
      const baseScale = (this.dishDisplayRadius * 0.25) / 256;
      const dissolveScale = c.dissolving > 0 ? Math.max(0.05, 1 - c.dissolving * 0.85) : 1;
      const finalScale = baseScale * c.size * breathe * dissolveScale;

      vis.sprite
        .setPosition(px, py)
        .setScale(finalScale)
        .setRotation(c.angle + Math.sin(c.phase * 0.5) * 0.08)
        .setAlpha(c.dissolving > 0 ? Math.max(0, 1 - c.dissolving) : 0.94)
        .setDepth(c.kind === 'resistant' ? 12 : c.kind === 'mutating' ? 11 : 10);
    }

    // Cleanup removed colonies
    for (const [id, vis] of this.colonyVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.sprite.destroy();
        this.colonyVisuals.delete(id);
        this.seenDissolvingIds.delete(id);
      }
    }
  }

  private drawDishEffects(
    plate: ReturnType<ClinicSimulation['getSnapshot']>['plates'][number],
    dt: number
  ): void {
    this.dishGlowGfx.clear();
    this.overlayGfx.clear();

    const cx = this.dishCenterX;
    const cy = this.dishCenterY;
    const r = this.dishDisplayRadius;

    // Subtle ambient outer glow behind dish
    const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 3.2);
    let ringColor = 0x38e8ff;
    let ringAlpha = 0.16 + pulse * 0.08;

    if (plate.curedTimer > 0) {
      ringColor = 0x34d399;
      ringAlpha = 0.42 + pulse * 0.18;
    } else if (plate.releaseSurgeTimer > 0 || plate.mutationSurgeTimer > 0) {
      ringColor = 0xf43f5e;
      ringAlpha = 0.34 + pulse * 0.24;
    } else if (plate.course) {
      ringColor = ANTIBIOTICS[plate.course.drugId].accentInt;
      ringAlpha = 0.26 + pulse * 0.16;
    }

    this.dishGlowGfx.lineStyle(12, ringColor, ringAlpha * 0.45);
    this.dishGlowGfx.strokeCircle(cx, cy, r + 9);
    this.dishGlowGfx.lineStyle(3, ringColor, ringAlpha);
    this.dishGlowGfx.strokeCircle(cx, cy, r + 4);

    // Course Progress Pulse Arc around the petri dish rim
    if (plate.course) {
      const arcR = r + 13;
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + Math.PI * 2 * plate.course.progress;
      const color = ANTIBIOTICS[plate.course.drugId].accentInt;

      // Track ring
      this.overlayGfx.lineStyle(6, 0x0f172a, 0.72);
      this.overlayGfx.strokeCircle(cx, cy, arcR);

      // Active progress arc
      this.overlayGfx.lineStyle(6, color, 0.95);
      this.overlayGfx.beginPath();
      this.overlayGfx.arc(cx, cy, arcR, startAngle, endAngle, false);
      this.overlayGfx.strokePath();

      // Glowing tip dot
      const tipX = cx + Math.cos(endAngle) * arcR;
      const tipY = cy + Math.sin(endAngle) * arcR;
      this.overlayGfx.fillStyle(0xffffff, 0.95);
      this.overlayGfx.fillCircle(tipX, tipY, 4.5);
      this.overlayGfx.fillStyle(color, 0.45);
      this.overlayGfx.fillCircle(tipX, tipY, 9 + pulse * 3);

      // Soft antibiotic diffusion tint inside dish
      this.overlayGfx.fillStyle(color, 0.05 + pulse * 0.03);
      this.overlayGfx.fillCircle(cx, cy, r * 0.86);
    }

    // UV Sterilize Flash overlay
    if (plate.uvFlashTimer > 0) {
      const a = Math.min(0.55, plate.uvFlashTimer * 0.65);
      this.overlayGfx.fillStyle(0xa855f7, a);
      this.overlayGfx.fillCircle(cx, cy, r * 0.88);
      this.overlayGfx.lineStyle(5, 0xe879f9, a * 1.4);
      this.overlayGfx.strokeCircle(cx, cy, r * (0.92 - plate.uvFlashTimer * 0.25));
    }

    // Expanding dissolve & feedback rings
    for (let i = this.dissolveRings.length - 1; i >= 0; i--) {
      const ring = this.dissolveRings[i];
      ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 6.5) + dt * 28;
      ring.alpha -= dt * 1.5;
      if (ring.alpha <= 0) {
        this.dissolveRings.splice(i, 1);
        continue;
      }
      this.overlayGfx.lineStyle(3, ring.color, ring.alpha);
      this.overlayGfx.strokeCircle(ring.x, ring.y, ring.radius);
    }
  }
}

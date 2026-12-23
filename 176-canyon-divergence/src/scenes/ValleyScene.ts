import Phaser from 'phaser';
import type { ClimateType, OrganismMode, ValleySide } from '../types';
import { EvolutionSim, RADICAL_MUTATIONS } from '../sim/evolution';
import type { Soundscape } from '../audio/soundscape';

interface CreatureAgent {
  side: ValleySide;
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  hopPhase: number;
  singCooldown: number;
  baseScale: number;
}

interface SongPulse {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  rings: number;
}

interface FloraProp {
  side: ValleySide;
  sprite: Phaser.GameObjects.Sprite;
  normX: number; // 0..1 within its half
  normY: number; // 0..1 vertically
  baseScale: number;
  angle: number;
}

export class ValleyScene extends Phaser.Scene {
  public sim!: EvolutionSim;
  public soundscape!: Soundscape;
  public onBarrierDragged?: (strength: number) => void;
  public onSceneReady?: () => void;

  private westTerrain!: Phaser.GameObjects.TileSprite;
  private eastTerrain!: Phaser.GameObjects.TileSprite;
  private waterTintOverlay!: Phaser.GameObjects.Rectangle;
  private barrierGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private canyonSprites: Phaser.GameObjects.Image[] = [];
  private floraProps: FloraProp[] = [];
  private agents: CreatureAgent[] = [];
  private pulses: SongPulse[] = [];
  private dragHandle!: Phaser.GameObjects.Container;
  private dragHandleRing!: Phaser.GameObjects.Arc;
  private dragHandleLabel!: Phaser.GameObjects.Text;

  private isDraggingBarrier = false;
  private dragStartY = 0;
  private dragStartStrength = 0;

  private lastWestClimate: ClimateType = 'meadow';
  private lastEastClimate: ClimateType = 'meadow';
  private lastOrganism: OrganismMode = 'squirrel';
  private waterScroll = 0;
  private predatorAngle = 0;
  private predatorX = -200;
  private predatorY = 200;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'ValleyScene' });
  }

  public init(data?: { sim?: EvolutionSim; soundscape?: Soundscape }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.soundscape) this.soundscape = data.soundscape;
    this.isDraggingBarrier = false;
    this.canyonSprites = [];
    this.floraProps = [];
    this.agents = [];
    this.pulses = [];
  }

  public preload(): void {
    this.load.image('terrain_meadow', 'assets/backgrounds/terrain_meadow.png');
    this.load.image('terrain_arid', 'assets/backgrounds/terrain_arid.png');
    this.load.image('terrain_alpine', 'assets/backgrounds/terrain_alpine.png');

    this.load.image('squirrel_base', 'assets/sprites/squirrel_base.png');
    this.load.image('squirrel_arid', 'assets/sprites/squirrel_arid.png');
    this.load.image('squirrel_alpine', 'assets/sprites/squirrel_alpine.png');

    this.load.image('cichlid_base', 'assets/sprites/cichlid_base.png');
    this.load.image('cichlid_crimson', 'assets/sprites/cichlid_crimson.png');
    this.load.image('cichlid_cobalt', 'assets/sprites/cichlid_cobalt.png');

    this.load.image('canyon_ridge', 'assets/sprites/canyon_ridge.png');
    this.load.spritesheet('props_flora', 'assets/sprites/props_flora_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Split-Valley Terrain Layers (TileSprite with hardware repeat)
    this.westTerrain = this.add
      .tileSprite(0, 0, Math.ceil(w * 0.5) + 2, h, 'terrain_meadow')
      .setOrigin(0, 0)
      .setTileScale(0.45, 0.45)
      .setDepth(0);

    this.eastTerrain = this.add
      .tileSprite(Math.floor(w * 0.5), 0, Math.ceil(w * 0.5) + 2, h, 'terrain_meadow')
      .setOrigin(0, 0)
      .setTileScale(0.45, 0.45)
      .setDepth(0);

    // Water caustic tint overlay (visible in Cichlid rift-lake mode)
    this.waterTintOverlay = this.add
      .rectangle(w * 0.5, h * 0.5, w, h, 0x16688a, 0)
      .setDepth(1);

    // 2. Barrier Graphics (River / Canyon Shadow / Sympatric Acoustic Waves)
    this.barrierGraphics = this.add.graphics().setDepth(3);

    // 3. Canyon Ridge Sprites stacked vertically down the valley center
    for (let i = 0; i < 6; i++) {
      const seg = this.add
        .image(w * 0.5, (i + 0.5) * (h / 6), 'canyon_ridge')
        .setDepth(4)
        .setVisible(false);
      this.canyonSprites.push(seg);
    }

    // 4. Flora & Terrain Props on West & East
    this.spawnFloraProps();

    // 5. Creature Agents (16 West, 16 East)
    this.spawnCreatures();

    // 6. Effects Graphics (Gene Flow Arcs, Mating-Song Pulses, Predator Shadow, Reconnection Icons)
    this.fxGraphics = this.add.graphics().setDepth(8);

    // 7. Interactive Center Barrier Drag Handle
    this.createBarrierDragHandle();

    // 8. Responsive Resize Listener (unsubscribed cleanly on shutdown)
    this.applyLayout(w, h);
    this.resizeHandler = () => {
      this.applyLayout(this.scale.width, this.scale.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Pointer drag handlers for directly sliding the central tectonic barrier
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingBarrier || !this.sim || this.sim.screen !== 'playing') return;
      const dy = this.dragStartY - pointer.y;
      const delta = dy / Math.max(160, this.scale.height * 0.42);
      const nextStrength = Phaser.Math.Clamp(this.dragStartStrength + delta, 0, 1);
      this.sim.setBarrierStrength(nextStrength);
      this.soundscape?.playBarrierSound(this.sim.barrierType);
      this.onBarrierDragged?.(nextStrength);
    });

    this.input.on('pointerup', () => {
      this.isDraggingBarrier = false;
    });

    this.onSceneReady?.();
  }

  private createBarrierDragHandle(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.dragHandle = this.add.container(w * 0.5, h * 0.5).setDepth(12);
    const bg = this.add.circle(0, 0, 26, 0x2a1d15, 0.85);
    this.dragHandleRing = this.add.circle(0, 0, 26, 0x000000, 0).setStrokeStyle(2.5, 0xf2c572, 0.95);
    this.dragHandleLabel = this.add
      .text(0, 0, '⇅', {
        fontFamily: 'AtlasSans, sans-serif',
        fontSize: '20px',
        color: '#fff4df',
      })
      .setOrigin(0.5);

    this.dragHandle.add([bg, this.dragHandleRing, this.dragHandleLabel]);
    this.dragHandle.setSize(56, 56);
    this.dragHandle.setInteractive({ useHandCursor: true });

    this.dragHandle.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.sim || this.sim.screen !== 'playing') return;
      this.soundscape?.unlockAndStartBgm();
      this.isDraggingBarrier = true;
      this.dragStartY = pointer.y;
      this.dragStartStrength = this.sim.barrierStrength;
      if (this.sim.barrierType === 'none') {
        this.sim.setBarrier('canyon', 0.25);
        this.dragStartStrength = 0.25;
        this.onBarrierDragged?.(0.25);
      }
    });
  }

  private spawnFloraProps(): void {
    // Deterministic decorative layout on West and East edges so creatures have clear roaming space
    const spots: Array<{ nx: number; ny: number; s: number }> = [
      { nx: 0.14, ny: 0.22, s: 0.32 },
      { nx: 0.34, ny: 0.19, s: 0.26 },
      { nx: 0.72, ny: 0.26, s: 0.25 },
      { nx: 0.18, ny: 0.52, s: 0.3 },
      { nx: 0.76, ny: 0.58, s: 0.27 },
      { nx: 0.24, ny: 0.78, s: 0.32 },
      { nx: 0.66, ny: 0.8, s: 0.28 },
    ];

    (['west', 'east'] as ValleySide[]).forEach((side) => {
      spots.forEach((pt, idx) => {
        const sprite = this.add
          .sprite(0, 0, 'props_flora', 0)
          .setDepth(2)
          .setAlpha(0.92);
        this.floraProps.push({
          side,
          sprite,
          normX: side === 'west' ? pt.nx : 1 - pt.nx,
          normY: pt.ny,
          baseScale: pt.s,
          angle: ((idx * 67 + (side === 'east' ? 35 : 0)) % 360),
        });
      });
    });
  }

  private spawnCreatures(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const countPerSide = 14;

    for (let i = 0; i < countPerSide * 2; i++) {
      const side: ValleySide = i < countPerSide ? 'west' : 'east';
      const x =
        side === 'west'
          ? Phaser.Math.FloatBetween(w * 0.08, w * 0.42)
          : Phaser.Math.FloatBetween(w * 0.58, w * 0.92);
      const y = Phaser.Math.FloatBetween(h * 0.2, h * 0.78);

      const shadow = this.add
        .ellipse(x, y + 6, 30, 18, 0x160e08, 0.32)
        .setDepth(5);
      const sprite = this.add
        .sprite(x, y, 'squirrel_base')
        .setDepth(6)
        .setScale(0.2);

      this.agents.push({
        side,
        sprite,
        shadow,
        x,
        y,
        vx: Phaser.Math.FloatBetween(-25, 25),
        vy: Phaser.Math.FloatBetween(-25, 25),
        targetX: x,
        targetY: y,
        hopPhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        singCooldown: Phaser.Math.FloatBetween(1.5, 6.0),
        baseScale: Phaser.Math.FloatBetween(0.18, 0.22),
      });
    }
  }

  private applyLayout(w: number, h: number): void {
    const halfW = Math.ceil(w * 0.5);
    this.westTerrain.setPosition(0, 0).setSize(halfW + 2, h);
    this.eastTerrain
      .setPosition(halfW, 0)
      .setSize(halfW + 2, h)
      .setTilePosition(halfW / 0.45, 0);
    this.waterTintOverlay.setPosition(w * 0.5, h * 0.5).setSize(w, h);

    // Position flora
    const padY = Math.max(76, h * 0.14);
    const usableH = Math.max(120, h - padY * 2);
    this.floraProps.forEach((fp) => {
      const x =
        fp.side === 'west'
          ? fp.normX * (w * 0.44) + w * 0.02
          : w * 0.54 + fp.normX * (w * 0.44);
      const y = padY + fp.normY * usableH;
      const scaleFactor = Math.min(1, Math.max(0.65, w / 1100));
      fp.sprite.setPosition(x, y).setScale(fp.baseScale * scaleFactor).setAngle(fp.angle);
    });

    // Position canyon segments vertically down center
    const segCount = this.canyonSprites.length;
    const segH = h / segCount;
    this.canyonSprites.forEach((seg, idx) => {
      seg.setPosition(w * 0.5, (idx + 0.5) * segH);
    });

    // Keep drag handle centered vertically at current barrier strength
    if (this.dragHandle) {
      this.dragHandle.setPosition(w * 0.5, h * 0.5);
    }

    // Clamp creatures inside new bounds
    this.agents.forEach((a) => {
      a.x = Phaser.Math.Clamp(a.x, 28, w - 28);
      a.y = Phaser.Math.Clamp(a.y, padY, h - padY);
    });
  }

  private syncTerrainAndFlora(): void {
    if (!this.sim) return;

    const terrainKey = (c: ClimateType): string =>
      c === 'arid' ? 'terrain_arid' : c === 'alpine' ? 'terrain_alpine' : 'terrain_meadow';

    if (this.sim.west.climate !== this.lastWestClimate) {
      this.lastWestClimate = this.sim.west.climate;
      this.westTerrain.setTexture(terrainKey(this.sim.west.climate));
      this.updateFloraSide('west');
    }

    if (this.sim.east.climate !== this.lastEastClimate) {
      this.lastEastClimate = this.sim.east.climate;
      this.eastTerrain.setTexture(terrainKey(this.sim.east.climate));
      this.updateFloraSide('east');
    }

    if (this.sim.organism !== this.lastOrganism) {
      this.lastOrganism = this.sim.organism;
      this.updateFloraSide('west');
      this.updateFloraSide('east');
    }

    // Smooth water tint when viewing Rift-Lake Cichlids
    const targetWaterAlpha = this.sim.organism === 'cichlid' ? 0.42 : 0;
    this.waterTintOverlay.fillAlpha += (targetWaterAlpha - this.waterTintOverlay.fillAlpha) * 0.1;
  }

  private updateFloraSide(side: ValleySide): void {
    const climate = side === 'west' ? this.sim.west.climate : this.sim.east.climate;
    const isCichlid = this.sim.organism === 'cichlid';
    this.floraProps.forEach((fp, idx) => {
      if (fp.side !== side) return;
      if (isCichlid) {
        fp.sprite.setFrame(3); // Aquatic reeds & lily pads
      } else if (climate === 'arid') {
        fp.sprite.setFrame(1); // Desert cactus & red boulder
      } else if (climate === 'alpine') {
        fp.sprite.setFrame(idx % 2 === 0 ? 0 : 2); // Pines & alpine berry bushes
      } else {
        fp.sprite.setFrame(idx % 3 === 0 ? 0 : 2); // Meadow trees & bushes
      }
    });
  }

  public triggerDominoBurst(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < 6; i++) {
      this.pulses.push({
        x: w * 0.55 + Math.random() * (w * 0.35),
        y: h * 0.22 + Math.random() * (h * 0.56),
        radius: 10,
        maxRadius: 95,
        color: 0x7ef2b2,
        alpha: 0.9,
        rings: 2,
      });
    }
  }

  public update(_time: number, deltaMs: number): void {
    if (!this.sim) return;
    const dt = Math.min(deltaMs / 1000, 0.05);

    this.syncTerrainAndFlora();
    this.waterScroll += dt * 42;

    const w = this.scale.width;
    const h = this.scale.height;
    const centerX = w * 0.5;
    const padY = Math.max(76, h * 0.14);

    // 1. Draw Barrier & Central Valley Seam
    this.drawBarrier(w, h, centerX);

    // 2. Update Creatures
    this.updateCreatures(dt, w, h, centerX, padY);

    // 3. Draw FX (Gene Flow Arcs, Mating-Song Pulses, Predator Shadow, Reconnection Visuals)
    this.drawFx(dt, w, h, centerX);

    // 4. Update Drag Handle visibility & subtle pulse
    if (this.dragHandle) {
      const showHandle = this.sim.screen === 'playing' && !this.sim.reconnecting;
      this.dragHandle.setVisible(showHandle);
      const targetY = Phaser.Math.Linear(h * 0.68, h * 0.32, this.sim.barrierStrength);
      this.dragHandle.setPosition(centerX, targetY);
      this.dragHandleRing.setStrokeStyle(
        2.5,
        this.isDraggingBarrier ? 0xffffff : 0xf2c572,
        this.isDraggingBarrier ? 1 : 0.85
      );
    }
  }

  private drawBarrier(w: number, h: number, centerX: number): void {
    const g = this.barrierGraphics;
    g.clear();

    // Subtle organic blend strip along the center seam
    g.fillStyle(0x281c14, 0.14);
    g.fillRect(centerX - 10, 0, 20, h);

    const strength = this.sim.barrierStrength;
    const type = this.sim.barrierType;

    // Show/hide canyon ridge sprites
    const showCanyon = type === 'canyon' && strength > 0.05;
    const segH = h / this.canyonSprites.length;
    this.canyonSprites.forEach((seg, idx) => {
      seg.setVisible(showCanyon);
      if (showCanyon) {
        const scaleX = Phaser.Math.Linear(0.18, 0.58, strength);
        const scaleY = (segH / 460) * 1.12;
        seg.setPosition(centerX + Math.sin(idx * 1.7) * 6, (idx + 0.5) * segH);
        seg.setScale(scaleX, scaleY);
        seg.setAlpha(Phaser.Math.Clamp(strength * 1.4, 0.25, 1));
      }
    });

    if (showCanyon) {
      // Soft canyon chasm shadow beneath rocks
      const ridgeW = Phaser.Math.Linear(24, 108, strength);
      g.fillStyle(0x1b0f09, 0.42 * strength);
      g.fillRect(centerX - ridgeW * 0.56, 0, ridgeW * 1.12, h);
    } else if (type === 'river' && strength > 0.05) {
      // Flowing turquoise river channel
      const riverW = Phaser.Math.Linear(22, 118, strength);
      // Sandy bank
      g.fillStyle(0xc8a97a, 0.72);
      g.fillRect(centerX - riverW * 0.58, 0, riverW * 1.16, h);
      // Deep water body
      g.fillStyle(0x1f7d9e, 0.92);
      g.fillRect(centerX - riverW * 0.46, 0, riverW * 0.92, h);
      // Inner lighter current
      g.fillStyle(0x3ba8c9, 0.65);
      g.fillRect(centerX - riverW * 0.24, 0, riverW * 0.48, h);

      // Animated scrolling water ripples
      g.lineStyle(2.2, 0xcff6ff, 0.55);
      for (let y = -40; y < h + 40; y += 36) {
        const wy = ((y + this.waterScroll) % (h + 80)) - 40;
        const sway = Math.sin(wy * 0.03) * (riverW * 0.16);
        g.beginPath();
        g.moveTo(centerX + sway - riverW * 0.16, wy);
        g.lineTo(centerX + sway + riverW * 0.16, wy + 12);
        g.strokePath();
      }
    } else if (type === 'sympatric' && strength > 0.05) {
      // Glowing acoustic & seasonal divergence contour wave (no physical wall!)
      g.lineStyle(3, 0xf2b857, 0.75 * strength);
      g.beginPath();
      for (let y = 0; y <= h; y += 16) {
        const wave = Math.sin(y * 0.045 + this.waterScroll * 0.08) * (18 * strength);
        if (y === 0) g.moveTo(centerX + wave, y);
        else g.lineTo(centerX + wave, y);
      }
      g.strokePath();

      g.lineStyle(2, 0x73e2d4, 0.65 * strength);
      g.beginPath();
      for (let y = 0; y <= h; y += 16) {
        const wave = Math.cos(y * 0.06 - this.waterScroll * 0.11) * (18 * strength);
        if (y === 0) g.moveTo(centerX + wave, y);
        else g.lineTo(centerX + wave, y);
      }
      g.strokePath();
    }
  }

  private getTextureForSide(side: ValleySide): string {
    const pop = side === 'west' ? this.sim.west : this.sim.east;
    if (this.sim.organism === 'squirrel') {
      if (pop.morphAxis < -0.35) return 'squirrel_arid';
      if (pop.morphAxis > 0.35) return 'squirrel_alpine';
      return 'squirrel_base';
    } else {
      if (pop.morphAxis < -0.35) return 'cichlid_crimson';
      if (pop.morphAxis > 0.35) return 'cichlid_cobalt';
      return 'cichlid_base';
    }
  }

  private updateCreatures(
    dt: number,
    w: number,
    h: number,
    centerX: number,
    padY: number
  ): void {
    const barrierBlocked =
      (this.sim.barrierType === 'canyon' || this.sim.barrierType === 'river') &&
      this.sim.barrierStrength > 0.25 &&
      !this.sim.reconnecting;
    const halfBarrierW = barrierBlocked
      ? Phaser.Math.Linear(24, 72, this.sim.barrierStrength)
      : 10;

    const westTex = this.getTextureForSide('west');
    const eastTex = this.getTextureForSide('east');
    const eastMut = this.sim.east.radicalMutationId
      ? RADICAL_MUTATIONS.find((m) => m.id === this.sim.east.radicalMutationId)
      : null;

    this.agents.forEach((a) => {
      const pop = a.side === 'west' ? this.sim.west : this.sim.east;
      const desiredTex = a.side === 'west' ? westTex : eastTex;
      if (a.sprite.texture.key !== desiredTex) {
        a.sprite.setTexture(desiredTex);
      }

      // Apply subtle radical mutation tint on East lineage when unlocked
      if (a.side === 'east' && eastMut) {
        a.sprite.setTint(eastMut.colorTint);
      } else {
        a.sprite.clearTint();
      }

      // Determine movement target
      if (this.sim.reconnecting) {
        // Stream toward central contact zone!
        const contactOffset = a.side === 'west' ? -34 : 34;
        a.targetX = centerX + contactOffset + Math.sin(a.hopPhase) * 14;
        a.targetY = Phaser.Math.Clamp(a.y, padY + 20, h - padY - 20);
      } else {
        const distToTarget = Phaser.Math.Distance.Between(a.x, a.y, a.targetX, a.targetY);
        if (distToTarget < 18 || Math.random() < dt * 0.45) {
          const canCross = !barrierBlocked && this.sim.geneFlow > 22 && !this.sim.speciated;
          let minX = a.side === 'west' ? 36 : centerX + halfBarrierW + 18;
          let maxX = a.side === 'west' ? centerX - halfBarrierW - 18 : w - 36;
          if (canCross && Math.random() < this.sim.geneFlow / 140) {
            minX = 40;
            maxX = w - 40;
          }
          a.targetX = Phaser.Math.FloatBetween(minX, Math.max(minX + 10, maxX));
          a.targetY = Phaser.Math.FloatBetween(padY, h - padY);
        }
      }

      const speed = this.sim.reconnecting ? 125 : 46 * Math.min(2, this.sim.timeScale);
      const angle = Phaser.Math.Angle.Between(a.x, a.y, a.targetX, a.targetY);
      a.vx += (Math.cos(angle) * speed - a.vx) * Math.min(1, dt * 4);
      a.vy += (Math.sin(angle) * speed - a.vy) * Math.min(1, dt * 4);

      a.x += a.vx * dt;
      a.y += a.vy * dt;

      // Enforce physical barrier wall
      if (barrierBlocked) {
        if (a.side === 'west' && a.x > centerX - halfBarrierW - 12) {
          a.x = centerX - halfBarrierW - 12;
          a.vx = -Math.abs(a.vx);
        } else if (a.side === 'east' && a.x < centerX + halfBarrierW + 12) {
          a.x = centerX + halfBarrierW + 12;
          a.vx = Math.abs(a.vx);
        }
      }

      a.x = Phaser.Math.Clamp(a.x, 26, w - 26);
      a.y = Phaser.Math.Clamp(a.y, padY, h - padY);

      // Hopping / swimming animation
      a.hopPhase += dt * (this.sim.organism === 'squirrel' ? 8.5 : 5.5);
      const bob = Math.abs(Math.sin(a.hopPhase)) * (this.sim.organism === 'squirrel' ? 4.5 : 1.5);
      const heading = Math.atan2(a.vy, a.vx);
      const responsiveScale = Math.min(1, Math.max(0.72, w / 1150));
      const finalScale = a.baseScale * pop.bodySize * responsiveScale;

      a.sprite.setPosition(a.x, a.y - bob);
      a.sprite.setRotation(heading);
      a.sprite.setScale(finalScale * (1 + Math.sin(a.hopPhase) * 0.04), finalScale);
      a.shadow.setPosition(a.x, a.y + 6);
      a.shadow.setScale(pop.bodySize * responsiveScale);

      // Periodic mating-song visual pulse & chirp
      a.singCooldown -= dt;
      if (a.singCooldown <= 0 && this.sim.screen === 'playing') {
        a.singCooldown = Phaser.Math.FloatBetween(3.8, 7.5);
        const pulseColor = a.side === 'west' ? 0xf5b342 : 0x5be3d2;
        this.pulses.push({
          x: a.x,
          y: a.y,
          radius: 10,
          maxRadius: 42 + pop.songBeats * 5,
          color: pulseColor,
          alpha: 0.85,
          rings: Math.max(1, Math.min(3, Math.round(pop.songBeats * 0.45))),
        });
        this.soundscape?.playMatingChirp(
          a.side,
          pop.songBeats,
          pop.songPitch,
          this.sim.organism
        );
      }
    });
  }

  private drawFx(dt: number, w: number, h: number, centerX: number): void {
    const g = this.fxGraphics;
    g.clear();

    // 1. Gene Flow Migration Arcs across the center when gene flow is active
    if (this.sim.geneFlow > 20 && !this.sim.speciated) {
      const flowAlpha = Phaser.Math.Clamp((this.sim.geneFlow - 20) / 100, 0.12, 0.55);
      g.lineStyle(2.5, 0xf2d179, flowAlpha);
      for (let i = 0; i < 3; i++) {
        const y = h * (0.28 + i * 0.22);
        const offset = Math.sin(this.waterScroll * 0.05 + i * 2) * 16;
        g.beginPath();
        g.moveTo(centerX - 85, y + offset);
        g.lineTo(centerX, y - 14 + offset);
        g.lineTo(centerX + 85, y + offset);
        g.strokePath();
      }
    }

    // 2. Reconnection Contact Zone Highlight
    if (this.sim.reconnecting) {
      const pulse = 0.5 + 0.5 * Math.sin(this.waterScroll * 0.2);
      g.lineStyle(3, 0xffd57a, 0.45 + pulse * 0.4);
      g.strokeEllipse(centerX, h * 0.5, 130, h * 0.58);
      g.fillStyle(0xffd57a, 0.08 + pulse * 0.08);
      g.fillEllipse(centerX, h * 0.5, 130, h * 0.58);
    }

    // 3. Mating-Song & Mutation Pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.radius += dt * 52;
      p.alpha -= dt * 0.72;
      if (p.alpha <= 0 || p.radius >= p.maxRadius) {
        this.pulses.splice(i, 1);
        continue;
      }
      for (let r = 0; r < p.rings; r++) {
        const rr = Math.max(2, p.radius - r * 9);
        g.lineStyle(2, p.color, p.alpha * (1 - r * 0.22));
        g.strokeCircle(p.x, p.y, rr);
      }
    }

    // 4. Sweeping Predator Shadow (hawk or pike) when climate pressure is high
    if (this.sim.west.predatorPressure > 0.4 || this.sim.east.predatorPressure > 0.4) {
      this.predatorAngle += dt * 0.38;
      this.predatorX = w * 0.5 + Math.cos(this.predatorAngle) * (w * 0.36);
      this.predatorY = h * 0.5 + Math.sin(this.predatorAngle * 1.4) * (h * 0.28);
      g.fillStyle(0x140d09, 0.16);
      g.fillEllipse(this.predatorX, this.predatorY, 64, 20);
      g.fillEllipse(this.predatorX, this.predatorY, 20, 44);
    }
  }
}

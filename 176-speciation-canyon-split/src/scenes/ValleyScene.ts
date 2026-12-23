import Phaser from 'phaser';
import type { SoundController } from '../audio';
import { EvolutionSim, type SongEvent } from '../sim/EvolutionSim';
import {
  CELL_H,
  CELL_W,
  GRID_COLS,
  GRID_ROWS,
  WORLD_H,
  WORLD_W,
  WorldGrid,
} from '../sim/WorldGrid';
import type {
  ClimateSubMode,
  Creature,
  PressureSubMode,
  ToolId,
  VolcanoSubMode,
} from '../types';

interface FloatingNote {
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
  vy: number;
  vx: number;
}

interface AshPuff {
  gfx: Phaser.GameObjects.Arc;
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
}

const CLADE_TINT_HEX = [0xf2e4cc, 0x89c4ba, 0xf2a566, 0xc39be8];

export class ValleyScene extends Phaser.Scene {
  public grid!: WorldGrid;
  public sim!: EvolutionSim;
  public audioCtrl!: SoundController;

  public activeTool: ToolId = 'canyon';
  public climateSubMode: ClimateSubMode = 'arid';
  public pressureSubMode: PressureSubMode = 'predator';
  public volcanoSubMode: VolcanoSubMode = 'ash';
  public playing = false;

  private floorTile!: Phaser.GameObjects.TileSprite;
  private biomeGraphics!: Phaser.GameObjects.Graphics;
  private riverGraphics!: Phaser.GameObjects.Graphics;
  private canyonLayer!: Phaser.GameObjects.Container;
  private pineLayer!: Phaser.GameObjects.Container;
  private creatureSprites: Map<number, Phaser.GameObjects.Sprite> = new Map();
  private crestGraphics!: Phaser.GameObjects.Graphics;
  private hawkSprites: Map<number, Phaser.GameObjects.Sprite> = new Map();
  private hawkShadows: Map<number, Phaser.GameObjects.Ellipse> = new Map();
  private brushReticle!: Phaser.GameObjects.Graphics;

  private floatingNotes: FloatingNote[] = [];
  private ashPuffs: AshPuff[] = [];
  private isPointerPainting = false;
  private lastPaintSfxTime = 0;
  private riverAnimPhase = 0;

  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private onSongBound?: (ev: SongEvent) => void;
  private onVolcanoBound?: (ev: { x: number; y: number; casualties: number }) => void;

  constructor() {
    super({ key: 'ValleyScene' });
  }

  public init(data?: { sim?: EvolutionSim; grid?: WorldGrid; audioCtrl?: SoundController }): void {
    if (data?.grid) this.grid = data.grid;
    if (data?.sim) this.sim = data.sim;
    if (data?.audioCtrl) this.audioCtrl = data.audioCtrl;
    this.isPointerPainting = false;
    this.lastPaintSfxTime = 0;
    this.floatingNotes = [];
    this.ashPuffs = [];
    this.creatureSprites.clear();
    this.hawkSprites.clear();
    this.hawkShadows.clear();
  }

  public preload(): void {
    if (!this.textures.exists('valley_floor')) {
      this.load.image('valley_floor', 'assets/backgrounds/valley_floor.png');
    }
    if (!this.textures.exists('squirrel_base')) {
      this.load.image('squirrel_base', 'assets/sprites/squirrel_base.png');
    }
    if (!this.textures.exists('cichlid_base')) {
      this.load.image('cichlid_base', 'assets/sprites/cichlid_base.png');
    }
    if (!this.textures.exists('predator_hawk')) {
      this.load.image('predator_hawk', 'assets/sprites/predator_hawk.png');
    }
    if (!this.textures.exists('canyon_rock')) {
      this.load.image('canyon_rock', 'assets/sprites/canyon_rock.png');
    }
    if (!this.textures.exists('pine_cluster')) {
      this.load.image('pine_cluster', 'assets/sprites/pine_cluster.png');
    }
  }

  public create(): void {
    // 1. Seamless valley floor TileSprite
    this.floorTile = this.add.tileSprite(WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W, WORLD_H, 'valley_floor');
    this.floorTile.setDepth(0);

    // 2. Biome wash & cartographic contour graphics layer
    this.biomeGraphics = this.add.graphics().setDepth(2);

    // 3. Flowing river layer
    this.riverGraphics = this.add.graphics().setDepth(4);

    // 4. Pine clusters & sandstone canyon ridge containers
    this.pineLayer = this.add.container(0, 0).setDepth(6);
    this.canyonLayer = this.add.container(0, 0).setDepth(8);

    // 5. Crest & courtship ring overlay drawn beneath/over creatures
    this.crestGraphics = this.add.graphics().setDepth(13);

    // 6. Brush reticle preview
    this.brushReticle = this.add.graphics().setDepth(30);

    // Initial terrain draw
    this.rebuildTerrainVisuals();

    // Camera framing & responsive resize listener
    this.updateCameraLayout(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.updateCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    // Input pointer painting
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.playing) return;
      this.isPointerPainting = true;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.applyToolAt(wp.x, wp.y, true);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.drawBrushReticle(wp.x, wp.y);
      if (this.playing && this.isPointerPainting && pointer.isDown) {
        // Continuous drag tools: canyon, river, climate, remove, scarcity
        if (
          this.activeTool === 'canyon' ||
          this.activeTool === 'river' ||
          this.activeTool === 'climate' ||
          this.activeTool === 'remove' ||
          (this.activeTool === 'pressure' && this.pressureSubMode === 'scarcity')
        ) {
          this.applyToolAt(wp.x, wp.y, false);
        }
      }
    });

    this.input.on('pointerup', () => {
      this.isPointerPainting = false;
    });

    // Listen to simulation events for visual notes & volcanic plumes
    this.onSongBound = (ev: SongEvent) => this.spawnSongNote(ev);
    this.onVolcanoBound = (ev) => this.spawnVolcanoPlume(ev.x, ev.y);
    this.sim.events.on('song', this.onSongBound);
    this.sim.events.on('volcano', this.onVolcanoBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.onSongBound) this.sim.events.off('song', this.onSongBound);
      if (this.onVolcanoBound) this.sim.events.off('volcano', this.onVolcanoBound);
    });

    // Signal ready for external bootstrap
    this.game.events.emit('valley-ready');
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.riverAnimPhase += dt * 2.6;

    // Even on title screen, let creatures gently wander at 0.5x so the live world feels alive!
    if (this.playing) {
      this.sim.step(dt);
    } else {
      const prevSpeed = this.sim.speed;
      this.sim.speed = 0.45;
      this.sim.step(dt);
      this.sim.speed = prevSpeed;
    }

    if (this.grid.dirty) {
      this.rebuildTerrainVisuals();
      this.grid.dirty = false;
    }

    this.renderRivers();
    this.syncCreatures();
    this.syncPredators();
    this.updateEffects(dt);
  }

  private updateCameraLayout(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const zoomX = viewW / WORLD_W;
    const zoomY = viewH / WORLD_H;
    // Cover-fit slightly or contain-fit cleanly so the entire split valley is visible without cropping
    const zoom = Math.max(Math.min(zoomX, zoomY), Math.min(zoomX, zoomY) * 1.0);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W * 0.5, WORLD_H * 0.5);
    cam.setBackgroundColor('#2c342a');
  }

  private applyToolAt(worldX: number, worldY: number, isClick: boolean): void {
    if (worldX < 0 || worldX > WORLD_W || worldY < 0 || worldY > WORLD_H) return;
    const now = performance.now();
    const canSfx = isClick || now - this.lastPaintSfxTime > 150;

    switch (this.activeTool) {
      case 'canyon': {
        const changed = this.grid.paintBarrier(worldX, worldY, 'canyon', 1.65);
        if (changed && canSfx) {
          this.audioCtrl.playSfx('canyon', { jitter: 0.14 });
          this.lastPaintSfxTime = now;
        }
        break;
      }
      case 'river': {
        const changed = this.grid.paintBarrier(worldX, worldY, 'river', 1.55);
        if (changed && canSfx) {
          this.audioCtrl.playSfx('river', { jitter: 0.15 });
          this.lastPaintSfxTime = now;
        }
        break;
      }
      case 'climate': {
        const changed = this.grid.paintBiome(worldX, worldY, this.climateSubMode, 4.4);
        if (changed && canSfx) {
          this.audioCtrl.playSfx('climate', { jitter: 0.12 });
          this.lastPaintSfxTime = now;
        }
        break;
      }
      case 'pressure': {
        if (this.pressureSubMode === 'predator') {
          if (isClick) {
            this.grid.addPredatorZone(worldX, worldY);
            this.audioCtrl.playSfx('predator', { jitter: 0.08 });
          }
        } else {
          const changed = this.grid.paintScarcity(worldX, worldY, 4.4);
          if (changed && canSfx) {
            this.audioCtrl.playSfx('climate', { rate: 0.72, jitter: 0.1 });
            this.lastPaintSfxTime = now;
          }
        }
        break;
      }
      case 'volcano': {
        if (!isClick) return;
        if (this.volcanoSubMode === 'ash') {
          this.sim.triggerVolcanicAsh(worldX, worldY);
          this.audioCtrl.playSfx('volcano');
        } else {
          const count = this.sim.triggerIslandHop(worldX, worldY);
          if (count > 0) {
            this.audioCtrl.playSfx('climate', { rate: 1.25 });
            this.spawnIslandHopRing(worldX, worldY);
          }
        }
        break;
      }
      case 'remove': {
        const changed = this.grid.paintBarrier(worldX, worldY, 'none', 2.4);
        if (changed) {
          this.sim.notifyBarrierRemoved();
          if (canSfx) {
            this.audioCtrl.playSfx('remove', { jitter: 0.12 });
            this.lastPaintSfxTime = now;
          }
        }
        break;
      }
    }
  }

  private drawBrushReticle(worldX: number, worldY: number): void {
    this.brushReticle.clear();
    if (!this.playing) return;
    if (worldX < 0 || worldX > WORLD_W || worldY < 0 || worldY > WORLD_H) return;

    let radius = 42;
    let color = 0xd97138;
    if (this.activeTool === 'river') {
      radius = 39;
      color = 0x2c9ab7;
    } else if (this.activeTool === 'climate') {
      radius = 108;
      color = this.climateSubMode === 'arid' ? 0xe0a143 : this.climateSubMode === 'alpine' ? 0x3b7a75 : 0x6ba368;
    } else if (this.activeTool === 'pressure') {
      radius = this.pressureSubMode === 'predator' ? 140 : 108;
      color = 0xb83b2a;
    } else if (this.activeTool === 'volcano') {
      radius = this.volcanoSubMode === 'ash' ? 115 : 54;
      color = this.volcanoSubMode === 'ash' ? 0x5c4b47 : 0x8b5fbf;
    } else if (this.activeTool === 'remove') {
      radius = 60;
      color = 0x4ca66b;
    }

    this.brushReticle.lineStyle(2.5, color, 0.85);
    this.brushReticle.strokeCircle(worldX, worldY, radius);
    this.brushReticle.fillStyle(color, 0.1);
    this.brushReticle.fillCircle(worldX, worldY, radius);
  }

  private rebuildTerrainVisuals(): void {
    this.biomeGraphics.clear();
    this.canyonLayer.removeAll(true);
    this.pineLayer.removeAll(true);

    // 1. Biome watercolor tints + scarcity dry crosshatch
    for (const cell of this.grid.cells) {
      const x = cell.col * CELL_W;
      const y = cell.row * CELL_H;

      if (cell.biome === 'arid') {
        this.biomeGraphics.fillStyle(0xe5a94c, 0.38);
        this.biomeGraphics.fillRect(x, y, CELL_W, CELL_H);
      } else if (cell.biome === 'alpine') {
        this.biomeGraphics.fillStyle(0x2d5e58, 0.34);
        this.biomeGraphics.fillRect(x, y, CELL_W, CELL_H);
      } else if (cell.biome === 'ash') {
        this.biomeGraphics.fillStyle(0x3a3230, 0.58);
        this.biomeGraphics.fillRect(x, y, CELL_W, CELL_H);
      }

      if (cell.scarcity > 0.15 && cell.barrier === 'none') {
        this.biomeGraphics.lineStyle(1.5, 0x8c5628, cell.scarcity * 0.45);
        this.biomeGraphics.lineBetween(x + 4, y + CELL_H - 4, x + CELL_W - 4, y + 4);
      }

      // Subtle topographic contour borders where biome changes
      const right = this.grid.getCell(cell.col + 1, cell.row);
      const down = this.grid.getCell(cell.col, cell.row + 1);
      if (right && right.biome !== cell.biome) {
        this.biomeGraphics.lineStyle(1.5, 0x3a2d20, 0.25);
        this.biomeGraphics.lineBetween(x + CELL_W, y, x + CELL_W, y + CELL_H);
      }
      if (down && down.biome !== cell.biome) {
        this.biomeGraphics.lineStyle(1.5, 0x3a2d20, 0.25);
        this.biomeGraphics.lineBetween(x, y + CELL_H, x + CELL_W, y + CELL_H);
      }
    }

    // 2. Stamp crisp raster canyon rocks on canyon cells (strided cleanly to avoid overlap clutter)
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid.getCell(c, r);
        if (!cell) continue;
        const cx = c * CELL_W + CELL_W * 0.5;
        const cy = r * CELL_H + CELL_H * 0.5;

        if (cell.barrier === 'canyon') {
          // Dark canyon shadow base under rocks
          this.biomeGraphics.fillStyle(0x3d2415, 0.42);
          this.biomeGraphics.fillCircle(cx + 3, cy + 4, CELL_W * 0.72);

          if ((c + r) % 2 === 0) {
            const rock = this.add.image(cx, cy, 'canyon_rock');
            const seed = ((c * 37 + r * 73) % 100) / 100;
            rock.setScale(0.22 + seed * 0.08);
            rock.setRotation(seed * Math.PI * 2);
            this.canyonLayer.add(rock);
          }
        } else if (cell.barrier === 'none' && cell.biome === 'alpine' && (c * 13 + r * 29) % 19 === 0) {
          const pine = this.add.image(cx, cy, 'pine_cluster');
          pine.setScale(0.18 + ((c + r) % 3) * 0.03);
          pine.setAlpha(0.88);
          this.pineLayer.add(pine);
        }
      }
    }
  }

  private renderRivers(): void {
    this.riverGraphics.clear();
    const phase = this.riverAnimPhase;

    for (const cell of this.grid.cells) {
      if (cell.barrier !== 'river') continue;
      const cx = cell.col * CELL_W + CELL_W * 0.5;
      const cy = cell.row * CELL_H + CELL_H * 0.5;
      const surge = cell.floodPulse > 0 ? 1.32 : 1.0;

      // Riverbank silt edge
      this.riverGraphics.fillStyle(0x205d6e, 0.65);
      this.riverGraphics.fillCircle(cx, cy, CELL_W * 0.78 * surge);

      // Vibrant turquoise river core
      this.riverGraphics.fillStyle(cell.floodPulse > 0 ? 0x56c3dc : 0x399cb5, 0.92);
      this.riverGraphics.fillCircle(cx, cy, CELL_W * 0.62 * surge);

      // Animated white foam current streaks
      const waveOffset = Math.sin(phase + cell.row * 0.7 + cell.col * 0.4) * 5;
      this.riverGraphics.lineStyle(2, 0xe8fbff, 0.6);
      this.riverGraphics.lineBetween(cx - 4, cy - 5 + waveOffset, cx + 4, cy + 5 + waveOffset);
    }
  }

  private syncCreatures(): void {
    const aliveIds = new Set<number>();
    const texKey = this.sim.speciesMode === 'squirrel' ? 'squirrel_base' : 'cichlid_base';
    this.crestGraphics.clear();

    for (const c of this.sim.creatures) {
      aliveIds.add(c.id);
      let sprite = this.creatureSprites.get(c.id);
      if (!sprite) {
        sprite = this.add.sprite(c.x, c.y, texKey);
        sprite.setDepth(12);
        this.creatureSprites.set(c.id, sprite);
      } else if (sprite.texture.key !== texKey) {
        sprite.setTexture(texKey);
      }

      sprite.setPosition(c.x, c.y);
      // Top-down sprites face upward (-PI/2), so add PI/2 to align with movement angle
      sprite.setRotation(c.angle + Math.PI * 0.5);

      // Phenotype morphing: bodySize + earTailSize visually reshape the creature in real time!
      const baseScale = this.sim.speciesMode === 'squirrel' ? 0.165 : 0.16;
      const scaleX = baseScale * (0.82 + c.genome.bodySize * 0.36);
      const scaleY = baseScale * (0.82 + c.genome.earTailSize * 0.42);
      sprite.setScale(scaleX, scaleY);

      // Coat color tint blends coatTone (pale desert ochre -> warm valley -> deep alpine slate)
      const tint = this.computePhenotypeTint(c);
      sprite.setTint(tint);

      // Subtle clade lineage halo & ornamental courtship crest mark when diverged
      if (c.cladeId > 0) {
        const cladeHex = CLADE_TINT_HEX[c.cladeId] ?? 0xf2e4cc;
        this.crestGraphics.lineStyle(1.6, cladeHex, 0.55);
        this.crestGraphics.strokeCircle(c.x, c.y, 14 + c.genome.crestMark * 4);
      }
    }

    // Remove dead sprites
    for (const [id, sprite] of this.creatureSprites.entries()) {
      if (!aliveIds.has(id)) {
        sprite.destroy();
        this.creatureSprites.delete(id);
      }
    }
  }

  private computePhenotypeTint(c: Creature): number {
    // Interpolate coatTone: 0 = bright sandy gold (0xf7d89c), 0.5 = warm tan (0xdcb98a), 1 = cool alpine teal-slate (0x678d94)
    const t = c.genome.coatTone;
    let r: number;
    let g: number;
    let b: number;
    if (t < 0.5) {
      const k = t * 2;
      r = Math.round(247 + (220 - 247) * k);
      g = Math.round(216 + (185 - 216) * k);
      b = Math.round(156 + (138 - 156) * k);
    } else {
      const k = (t - 0.5) * 2;
      r = Math.round(220 + (103 - 220) * k);
      g = Math.round(185 + (141 - 185) * k);
      b = Math.round(138 + (148 - 138) * k);
    }
    return Phaser.Display.Color.GetColor(r, g, b);
  }

  private syncPredators(): void {
    const activeIds = new Set<number>();
    for (const p of this.grid.predators) {
      activeIds.add(p.id);
      const hx = p.x + Math.cos(p.angle) * (p.radius * 0.58);
      const hy = p.y + Math.sin(p.angle) * (p.radius * 0.58);

      let shadow = this.hawkShadows.get(p.id);
      if (!shadow) {
        shadow = this.add.ellipse(hx + 16, hy + 22, 46, 28, 0x1a1410, 0.25).setDepth(15);
        this.hawkShadows.set(p.id, shadow);
      }
      shadow.setPosition(hx + 18, hy + 24);

      let hawk = this.hawkSprites.get(p.id);
      if (!hawk) {
        hawk = this.add.sprite(hx, hy, 'predator_hawk').setScale(0.28).setDepth(22);
        this.hawkSprites.set(p.id, hawk);
      }
      hawk.setPosition(hx, hy);
      // Tangent to circular glide path
      hawk.setRotation(p.angle + Math.PI);
    }

    for (const [id, hawk] of this.hawkSprites.entries()) {
      if (!activeIds.has(id)) {
        hawk.destroy();
        this.hawkSprites.delete(id);
        const sh = this.hawkShadows.get(id);
        if (sh) {
          sh.destroy();
          this.hawkShadows.delete(id);
        }
      }
    }
  }

  private spawnSongNote(ev: SongEvent): void {
    if (this.floatingNotes.length > 26) return;
    const symbol = ev.rejected ? '✕' : ev.songRhythm > 0.55 ? '♫' : '♪';
    const colors = ['#f7f1e3', '#52e0c4', '#ff9d4d', '#d39bff'];
    const color = ev.rejected ? '#ff5959' : colors[ev.cladeId] ?? '#f7f1e3';

    const txt = this.add
      .text(ev.x, ev.y - 12, symbol, {
        fontFamily: 'Space Mono, monospace',
        fontSize: ev.rejected ? '18px' : '16px',
        color,
        stroke: '#231f1a',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(24);

    this.floatingNotes.push({
      text: txt,
      life: 0,
      maxLife: 1.15,
      vy: -24,
      vx: (Math.random() - 0.5) * 14,
    });

    if (this.playing && !ev.rejected && Math.random() < 0.35) {
      this.audioCtrl.playMatingSongChime(ev.songPitch, ev.songRhythm);
    }
  }

  private spawnVolcanoPlume(x: number, y: number): void {
    for (let i = 0; i < 16; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 20 + Math.random() * 65;
      const puff = this.add
        .circle(x, y, 10 + Math.random() * 14, i % 3 === 0 ? 0xd95d39 : 0x3b3330, 0.75)
        .setDepth(25);
      this.ashPuffs.push({
        gfx: puff,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
      });
    }
  }

  private spawnIslandHopRing(x: number, y: number): void {
    const ring = this.add.circle(x, y, 14, 0x8b5fbf, 0.35).setDepth(25);
    ring.setStrokeStyle(3, 0xe8d5ff, 0.9);
    this.tweens.add({
      targets: ring,
      scale: 3.4,
      alpha: 0,
      duration: 650,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private updateEffects(dt: number): void {
    for (let i = this.floatingNotes.length - 1; i >= 0; i--) {
      const n = this.floatingNotes[i];
      n.life += dt;
      n.text.x += n.vx * dt;
      n.text.y += n.vy * dt;
      n.text.setAlpha(Math.max(0, 1 - n.life / n.maxLife));
      if (n.life >= n.maxLife) {
        n.text.destroy();
        this.floatingNotes.splice(i, 1);
      }
    }

    for (let i = this.ashPuffs.length - 1; i >= 0; i--) {
      const p = this.ashPuffs[i];
      p.life += dt;
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.setScale(1 + (p.life / p.maxLife) * 1.4);
      p.gfx.setAlpha(Math.max(0, 0.75 * (1 - p.life / p.maxLife)));
      if (p.life >= p.maxLife) {
        p.gfx.destroy();
        this.ashPuffs.splice(i, 1);
      }
    }
  }
}

import Phaser from 'phaser';
import type { EcologySim } from '../sim/ecology';
import type { MeadowZone, SeasonName } from '../types';

const WORLD_W = 2048;
const WORLD_H = 1024;

interface ZoneVisual {
  index: number;
  x: number;
  y: number;
  hitZone: Phaser.GameObjects.Zone;
  forageSprites: Phaser.GameObjects.Image[];
  blockadeSprite: Phaser.GameObjects.Image;
  ringGfx: Phaser.GameObjects.Graphics;
  labelContainer: Phaser.GameObjects.Container;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
}

interface AnimalAgent {
  species: 'wolf' | 'deer';
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetZone: number;
  retargetTimer: number;
  trackTimer: number;
  stridePhase: number;
}

interface SnowTrack {
  x: number;
  y: number;
  angle: number;
  species: 'wolf' | 'deer';
  life: number;
  maxLife: number;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

export class ValleyScene extends Phaser.Scene {
  private sim!: EcologySim;
  private onZoneToggle!: (index: number) => void;

  private bgSpring!: Phaser.GameObjects.Image;
  private bgAutumn!: Phaser.GameObjects.Image;
  private bgWinter!: Phaser.GameObjects.Image;

  private trackGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;

  private zoneVisuals: ZoneVisual[] = [];
  private wolves: AnimalAgent[] = [];
  private deer: AnimalAgent[] = [];
  private tracks: SnowTrack[] = [];
  private particles: WeatherParticle[] = [];

  private currentSeason: SeasonName = 'spring';
  private springAlpha = 1;
  private autumnAlpha = 0;
  private winterAlpha = 0;

  private onSeasonChangedBound?: (season: SeasonName) => void;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ValleyScene' });
  }

  public init(data: { sim?: EcologySim; onZoneToggle?: (index: number) => void }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.onZoneToggle) this.onZoneToggle = data.onZoneToggle;
    this.zoneVisuals = [];
    this.wolves = [];
    this.deer = [];
    this.tracks = [];
    this.particles = [];
    this.currentSeason = this.sim ? this.sim.season : 'spring';
    this.springAlpha = this.currentSeason === 'spring' ? 1 : 0;
    this.autumnAlpha = this.currentSeason === 'autumn' ? 1 : 0;
    this.winterAlpha = this.currentSeason === 'winter' ? 1 : 0;
  }

  public preload(): void {
    this.load.image('valley_spring', 'assets/backgrounds/valley_spring.png');
    this.load.image('valley_autumn', 'assets/backgrounds/valley_autumn.png');
    this.load.image('valley_winter', 'assets/backgrounds/valley_winter.png');
    this.load.image('wolf', 'assets/sprites/wolf.png');
    this.load.image('deer', 'assets/sprites/deer.png');
    this.load.image('blockade', 'assets/sprites/blockade.png');
    this.load.image('forage_patch', 'assets/sprites/forage_patch.png');
  }

  public create(): void {
    // Three seasonal painted valley layers stacked for smooth crossfading
    this.bgSpring = this.add.image(WORLD_W / 2, WORLD_H / 2, 'valley_spring').setDepth(0);
    this.bgAutumn = this.add.image(WORLD_W / 2, WORLD_H / 2, 'valley_autumn').setDepth(1).setAlpha(this.autumnAlpha);
    this.bgWinter = this.add.image(WORLD_W / 2, WORLD_H / 2, 'valley_winter').setDepth(2).setAlpha(this.winterAlpha);

    // Snow tracks layer (above ground, below animals)
    this.trackGfx = this.add.graphics().setDepth(4);

    // Build 4 interactive meadow zones
    const zones = this.sim ? this.sim.zones : [];
    for (let i = 0; i < zones.length; i++) {
      this.createZoneVisual(zones[i], i);
    }

    // Weather particles layer (screen/world overlay above animals)
    this.weatherGfx = this.add.graphics().setDepth(30);
    this.initWeatherParticles();

    // Seed initial visible animals
    this.syncAnimalCounts();

    // Camera framing
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.updateCameraLayout(this.scale.width, this.scale.height);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.updateCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    if (this.sim) {
      this.onSeasonChangedBound = (season: SeasonName) => {
        this.currentSeason = season;
        if (season !== 'winter') {
          this.tracks.length = 0;
        }
      };
      this.sim.on('season-changed', this.onSeasonChangedBound);
    }

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.sim && this.onSeasonChangedBound) {
        this.sim.off('season-changed', this.onSeasonChangedBound);
      }
    });
  }

  private createZoneVisual(zone: MeadowZone, index: number): void {
    const x = zone.nx * WORLD_W;
    const y = zone.ny * WORLD_H;

    // 3 organic forage patches per meadow zone
    const offsets = [
      { dx: -56, dy: -22, s: 0.34, rot: 0.2 },
      { dx: 48, dy: -16, s: 0.30, rot: 1.7 },
      { dx: 4, dy: 34, s: 0.36, rot: 3.1 },
    ];
    const forageSprites = offsets.map((o) =>
      this.add
        .image(x + o.dx, y + o.dy, 'forage_patch')
        .setScale(o.s)
        .setRotation(o.rot)
        .setDepth(3)
        .setAlpha(0.88)
    );

    const ringGfx = this.add.graphics().setDepth(5);

    // Timber migration blockade sprite (shown when blockaded)
    const blockadeSprite = this.add
      .image(x, y, 'blockade')
      .setScale(0.72)
      .setDepth(6)
      .setAlpha(0);

    // Diegetic painted field-tag badge for the meadow
    const labelContainer = this.add.container(x, y + 84).setDepth(20);
    const labelBg = this.add.graphics();
    const labelText = this.add
      .text(0, -9, zone.name, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#1e2a24',
      })
      .setOrigin(0.5);
    const subText = this.add
      .text(0, 12, 'Forage 80%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2d6138',
      })
      .setOrigin(0.5);

    labelContainer.add([labelBg, labelText, subText]);

    // Generous interactive hit area over the entire meadow clearing
    const hitZone = this.add
      .zone(x, y + 10, 260, 210)
      .setInteractive({ useHandCursor: true })
      .setDepth(22);

    hitZone.on('pointerdown', () => {
      if (this.sim && this.sim.screen === 'playing' && this.onZoneToggle) {
        this.onZoneToggle(index);
      }
    });

    hitZone.on('pointerover', () => {
      if (this.sim && this.sim.screen === 'playing') {
        labelContainer.setScale(1.06);
      }
    });
    hitZone.on('pointerout', () => {
      labelContainer.setScale(1.0);
    });

    this.zoneVisuals.push({
      index,
      x,
      y,
      hitZone,
      forageSprites,
      blockadeSprite,
      ringGfx,
      labelContainer,
      labelBg,
      labelText,
      subText,
    });
  }

  private updateCameraLayout(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    // Frame the full valley width/height gracefully so all 4 meadows stay clearly visible
    const coverZoom = Math.max(viewW / WORLD_W, viewH / WORLD_H);
    const containZoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
    // Blend toward cover on wide screens while ensuring all 4 meadow quadrants stay inside safe margins
    const zoom = Phaser.Math.Clamp(containZoom * 1.12, containZoom, coverZoom);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);
  }

  private initWeatherParticles(): void {
    this.particles = [];
    for (let i = 0; i < 85; i++) {
      this.particles.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: -18 - Math.random() * 26,
        vy: 35 + Math.random() * 55,
        size: 2.2 + Math.random() * 3.4,
        alpha: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);

    // Step ecological simulation when active
    if (this.sim) {
      this.sim.step(dt);
    }

    // 1. Crossfade seasonal valley maps smoothly
    const targetSpring = this.currentSeason === 'spring' ? 1 : 0;
    const targetAutumn = this.currentSeason === 'autumn' ? 1 : 0;
    const targetWinter = this.currentSeason === 'winter' ? 1 : 0;
    const fadeRate = dt * 1.8;

    this.springAlpha = Phaser.Math.Linear(this.springAlpha, targetSpring, Math.min(1, fadeRate));
    this.autumnAlpha = Phaser.Math.Linear(this.autumnAlpha, targetAutumn, Math.min(1, fadeRate));
    this.winterAlpha = Phaser.Math.Linear(this.winterAlpha, targetWinter, Math.min(1, fadeRate));

    this.bgSpring.setAlpha(1); // Base always opaque behind fades
    this.bgAutumn.setAlpha(this.autumnAlpha);
    this.bgWinter.setAlpha(this.winterAlpha);

    // 2. Update meadow zone visuals (forage vitality, blockades, badges)
    this.updateZoneVisuals(dt);

    // 3. Sync visible animal sprites to live ecological counts & steer them
    this.syncAnimalCounts();
    this.updateAnimals(dt);

    // 4. Draw winter snow tracks & seasonal weather particles
    this.updateSnowTracks(dt);
    this.updateWeather(dt);
  }

  private updateZoneVisuals(dt: number): void {
    if (!this.sim) return;
    const zones = this.sim.zones;

    for (let i = 0; i < this.zoneVisuals.length; i++) {
      const vis = this.zoneVisuals[i];
      const z = zones[i];
      if (!z) continue;

      const forageRatio = Phaser.Math.Clamp(z.forage / 100, 0, 1);

      // Scale & tint forage patches to visually communicate meadow health
      for (let j = 0; j < vis.forageSprites.length; j++) {
        const sp = vis.forageSprites[j];
        const baseScale = j === 0 ? 0.34 : j === 1 ? 0.30 : 0.36;
        const targetScale = baseScale * (0.35 + 0.72 * forageRatio);
        sp.setScale(Phaser.Math.Linear(sp.scaleX, targetScale, Math.min(1, dt * 4)));

        if (this.currentSeason === 'winter') {
          sp.setAlpha(0.14 * forageRatio);
          sp.setTint(z.barkDamage > 0.25 ? 0x8a6d52 : 0xdbeaf2);
        } else if (z.blighted) {
          sp.setAlpha(0.75);
          sp.setTint(0xb59b5c);
        } else if (forageRatio < 0.38) {
          sp.setAlpha(0.7);
          sp.setTint(0xb88b4a);
        } else if (this.currentSeason === 'autumn') {
          sp.setAlpha(0.84);
          sp.setTint(0xe3b662);
        } else {
          sp.setAlpha(0.92);
          sp.clearTint();
        }
      }

      // Blockade smooth pop-in
      const targetBlockAlpha = z.blockaded ? 0.94 : 0;
      vis.blockadeSprite.setAlpha(
        Phaser.Math.Linear(vis.blockadeSprite.alpha, targetBlockAlpha, Math.min(1, dt * 8))
      );

      // Subtle meadow boundary ring when blockaded or stressed
      vis.ringGfx.clear();
      if (z.blockaded) {
        vis.ringGfx.lineStyle(4, 0x244534, 0.55);
        vis.ringGfx.strokeCircle(vis.x, vis.y, 102);
      } else if (z.forage < 35) {
        vis.ringGfx.lineStyle(4, 0xa8322d, 0.52);
        vis.ringGfx.strokeCircle(vis.x, vis.y, 96);
      } else if (z.blighted) {
        vis.ringGfx.lineStyle(3, 0xb56c24, 0.5);
        vis.ringGfx.strokeCircle(vis.x, vis.y, 96);
      }

      // Update diegetic meadow tag
      const pct = Math.round(z.forage);
      const statusSuffix = z.blockaded ? ' • PROTECTED' : z.blighted ? ' • BLIGHT' : z.forage < 35 ? ' • LOW' : '';
      vis.subText.setText(`Forage ${pct}%${statusSuffix}`);
      vis.subText.setColor(
        z.blockaded ? '#244534' : z.forage < 35 ? '#a8322d' : z.blighted ? '#9e5c16' : '#2d6138'
      );

      const pillW = Math.max(158, vis.subText.width + 26);
      const pillH = 50;
      vis.labelBg.clear();
      vis.labelBg.fillStyle(0xf4eedf, 0.9);
      vis.labelBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);
      vis.labelBg.lineStyle(2.5, z.blockaded ? 0x244534 : z.forage < 35 ? 0xa8322d : 0x8c6523, 0.8);
      vis.labelBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);
    }
  }

  private syncAnimalCounts(): void {
    if (!this.sim) return;
    // Map continuous ecological populations to readable top-down wildlife sprites
    const desiredWolves = Math.max(0, Math.min(16, Math.round(this.sim.wolves / 2.2)));
    const desiredDeer = Math.max(0, Math.min(30, Math.round(this.sim.deer / 6.5)));

    while (this.wolves.length < desiredWolves) {
      this.wolves.push(this.spawnAnimal('wolf'));
    }
    while (this.wolves.length > desiredWolves) {
      const removed = this.wolves.pop();
      removed?.sprite.destroy();
    }

    while (this.deer.length < desiredDeer) {
      this.deer.push(this.spawnAnimal('deer'));
    }
    while (this.deer.length > desiredDeer) {
      const removed = this.deer.pop();
      removed?.sprite.destroy();
    }
  }

  private spawnAnimal(species: 'wolf' | 'deer'): AnimalAgent {
    const zones = this.sim.zones;
    const zIdx = Math.floor(Math.random() * zones.length);
    const z = zones[zIdx];
    const angle = Math.random() * Math.PI * 2;
    const radius = 35 + Math.random() * 95;
    const x = Phaser.Math.Clamp(z.nx * WORLD_W + Math.cos(angle) * radius, 220, WORLD_W - 220);
    const y = Phaser.Math.Clamp(z.ny * WORLD_H + Math.sin(angle) * radius, 160, WORLD_H - 160);

    const sprite = this.add
      .image(x, y, species)
      .setScale(species === 'wolf' ? 0.24 : 0.23)
      .setDepth(species === 'wolf' ? 12 : 10);

    return {
      species,
      sprite,
      x,
      y,
      vx: Math.cos(angle) * 20,
      vy: Math.sin(angle) * 20,
      targetZone: zIdx,
      retargetTimer: 1.5 + Math.random() * 3.5,
      trackTimer: Math.random() * 0.4,
      stridePhase: Math.random() * Math.PI * 2,
    };
  }

  private updateAnimals(dt: number): void {
    const zones = this.sim ? this.sim.zones : [];
    const speedMult = this.sim && !this.sim.paused ? this.sim.speed : 0.55;
    const isWinter = this.currentSeason === 'winter';

    const stepGroup = (group: AnimalAgent[], baseSpeed: number) => {
      for (const a of group) {
        a.retargetTimer -= dt;
        if (a.retargetTimer <= 0 && zones.length > 0) {
          a.retargetTimer = 2.6 + Math.random() * 4.2;
          if (a.species === 'deer') {
            // Deer strongly prefer un-blockaded meadows with higher forage
            const candidates = zones
              .map((z, idx) => ({ idx, weight: (z.blockaded ? 0.12 : 1.0) * (15 + z.forage) }))
              .sort((u, v) => v.weight * Math.random() - u.weight * Math.random());
            a.targetZone = candidates[0].idx;
          } else {
            // Wolves patrol across all four meadow basins
            a.targetZone = Math.floor(Math.random() * zones.length);
          }
        }

        const tz = zones[a.targetZone];
        if (tz) {
          const tx = tz.nx * WORLD_W + Math.sin(a.stridePhase * 0.4) * 115;
          const ty = tz.ny * WORLD_H + Math.cos(a.stridePhase * 0.35) * 85;
          const dx = tx - a.x;
          const dy = ty - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const desiredVx = (dx / dist) * baseSpeed * speedMult;
          const desiredVy = (dy / dist) * baseSpeed * speedMult;
          a.vx = Phaser.Math.Linear(a.vx, desiredVx, Math.min(1, dt * 1.9));
          a.vy = Phaser.Math.Linear(a.vy, desiredVy, Math.min(1, dt * 1.9));
        }

        a.x = Phaser.Math.Clamp(a.x + a.vx * dt, 190, WORLD_W - 190);
        a.y = Phaser.Math.Clamp(a.y + a.vy * dt, 140, WORLD_H - 140);
        a.stridePhase += dt * (a.species === 'wolf' ? 6.5 : 5.0) * speedMult;

        const heading = Math.atan2(a.vy, a.vx);
        a.sprite.setPosition(a.x, a.y);
        a.sprite.setRotation(heading);
        // Subtle organic gait bob in scale
        const baseScale = a.species === 'wolf' ? 0.24 : 0.23;
        const bob = 1 + Math.sin(a.stridePhase) * 0.04;
        a.sprite.setScale(baseScale * bob, baseScale * (2 - bob));

        // Leave visible snow tracks during Winter
        if (isWinter) {
          a.trackTimer -= dt * speedMult;
          if (a.trackTimer <= 0) {
            a.trackTimer = a.species === 'wolf' ? 0.34 : 0.42;
            this.tracks.push({
              x: a.x,
              y: a.y,
              angle: heading,
              species: a.species,
              life: 5.5,
              maxLife: 5.5,
            });
            if (this.tracks.length > 260) {
              this.tracks.shift();
            }
          }
        }
      }
    };

    stepGroup(this.deer, 34);
    stepGroup(this.wolves, 52);
  }

  private updateSnowTracks(dt: number): void {
    this.trackGfx.clear();
    if (this.tracks.length === 0) return;

    for (let i = this.tracks.length - 1; i >= 0; i--) {
      const tr = this.tracks[i];
      tr.life -= dt;
      if (tr.life <= 0) {
        this.tracks.splice(i, 1);
        continue;
      }
      const alpha = (tr.life / tr.maxLife) * 0.55;
      const color = tr.species === 'wolf' ? 0x3b5978 : 0x7d5836;
      const perpX = -Math.sin(tr.angle) * 4;
      const perpY = Math.cos(tr.angle) * 4;
      this.trackGfx.fillStyle(color, alpha);
      this.trackGfx.fillCircle(tr.x + perpX, tr.y + perpY, tr.species === 'wolf' ? 2.4 : 2.0);
      this.trackGfx.fillCircle(tr.x - perpX, tr.y - perpY, tr.species === 'wolf' ? 2.4 : 2.0);
    }
  }

  private updateWeather(dt: number): void {
    this.weatherGfx.clear();
    const isWinter = this.currentSeason === 'winter';
    const isAutumn = this.currentSeason === 'autumn';
    const isBlizzard = Boolean(isWinter && this.sim?.activeEvent?.isBlizzard);

    const activeCount = isBlizzard ? this.particles.length : isWinter ? 68 : isAutumn ? 34 : 24;

    for (let i = 0; i < activeCount; i++) {
      const p = this.particles[i];
      p.phase += dt * 2.2;
      const windX = isBlizzard ? -240 : isWinter ? -42 : isAutumn ? -28 : 14;
      const fallY = isBlizzard ? 170 : isWinter ? 78 : isAutumn ? 46 : 22;

      p.x += (windX + Math.sin(p.phase) * 18) * dt;
      p.y += (fallY + p.vy * 0.3) * dt;

      if (p.x < -20) p.x = WORLD_W + 20;
      if (p.x > WORLD_W + 20) p.x = -20;
      if (p.y > WORLD_H + 20) {
        p.y = -20;
        p.x = Math.random() * WORLD_W;
      }

      if (isWinter) {
        this.weatherGfx.fillStyle(0xffffff, isBlizzard ? p.alpha * 0.95 : p.alpha * 0.78);
        if (isBlizzard) {
          this.weatherGfx.fillEllipse(p.x, p.y, p.size * 2.6, p.size * 0.85);
        } else {
          this.weatherGfx.fillCircle(p.x, p.y, p.size);
        }
      } else if (isAutumn) {
        this.weatherGfx.fillStyle(i % 2 === 0 ? 0xd98a2b : 0xb55324, p.alpha * 0.75);
        this.weatherGfx.fillEllipse(p.x, p.y, p.size * 1.9, p.size * 0.9);
      } else {
        // Spring alpine pollen / white-gold wildflower petals
        this.weatherGfx.fillStyle(i % 2 === 0 ? 0xfff8d6 : 0xe4f5cf, p.alpha * 0.55);
        this.weatherGfx.fillCircle(p.x, p.y, p.size * 0.8);
      }
    }
  }
}

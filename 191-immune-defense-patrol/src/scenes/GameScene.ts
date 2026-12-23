import Phaser from 'phaser';
import {
  ABILITY_CONFIGS,
  ANTIGEN_META,
  ANTIGEN_ORDER,
  BARRIER_COST,
  BARRIER_MAX_HP,
  BARRIER_REPAIR_COST,
  BARRIER_SLOTS,
  BLOOD_LANES,
  DEFENSE_PADS,
  FATTY_POCKETS,
  IDENTIFY_SECONDS,
  STARTING_ATP,
  STARTING_HEALTH,
  TISSUE_CORE_POS,
  UNIT_CONFIGS,
  VACCINATE_COST,
  WAVES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../config';
import type { AudioManager } from '../audio';
import type { GameUI } from '../ui';
import type {
  AbilityType,
  AntigenMemoryState,
  AntigenShape,
  DeploySelection,
  GameSnapshot,
  PathogenKind,
  PlacedBarrierState,
  PlacedUnitState,
  SaveRecord,
  UnitType,
  Vec2,
} from '../types';

interface PathogenEntity {
  id: string;
  kind: PathogenKind;
  antigen: AntigenShape;
  lane: 0 | 1;
  pathDist: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  baseSpeed: number;
  rewardAtp: number;
  scoreValue: number;
  tissueDamage: number;
  slowTimer: number;
  weakenTimer: number;
  mutatePhase: number;
  mutationBoostTimer: number;
  mutationDisruptedTimer: number;
  sprite: Phaser.GameObjects.Image;
  badgeGfx: Phaser.GameObjects.Graphics;
  dead: boolean;
}

interface UnitVisual {
  state: PlacedUnitState;
  sprite: Phaser.GameObjects.Image;
  ringGfx: Phaser.GameObjects.Graphics;
  baseScale: number;
  pulseTime: number;
}

interface BarrierVisual {
  state: PlacedBarrierState;
  sprite: Phaser.GameObjects.Image;
  barGfx: Phaser.GameObjects.Graphics;
}

interface ProjectileEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  damage: number;
  targetId: string | null;
  kind: 'antibody' | 'generic' | 'lymph';
  antigen: AntigenShape | null;
  isMemorySwarm: boolean;
  life: number;
  gfx: Phaser.GameObjects.Graphics;
}

interface BeamEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: number;
  width: number;
  life: number;
  maxLife: number;
}

interface RingBurst {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  life: number;
  maxLife: number;
}

interface LymphDrone {
  centerX: number;
  centerY: number;
  angle: number;
  orbitRadius: number;
  life: number;
  fireCd: number;
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
}

interface ScheduledSpawn {
  delay: number;
  kind: PathogenKind;
  antigen: AntigenShape;
  lane: 0 | 1;
  hpScale: number;
  speedScale: number;
}

interface BloodMote {
  lane: 0 | 1;
  dist: number;
  offset: number;
  speed: number;
  radius: number;
  alpha: number;
}

export class GameScene extends Phaser.Scene {
  private audio!: AudioManager;
  private ui!: GameUI;
  private onSaveProgress!: (record: Partial<SaveRecord>) => void;

  // Game State
  private screen: 'title' | 'playing' | 'gameover' | 'victory' = 'title';
  private paused = false;
  private speedMultiplier: 1 | 2 = 1;
  private score = 0;
  private lives = STARTING_HEALTH;
  private atp = STARTING_ATP;
  private wave = 0;
  private waveActive = false;
  private simTime = 0;
  private idCounter = 1;

  // Selection & Inspector
  private selectedDeploy: DeploySelection | null = null;
  private selectedAbility: AbilityType | null = null;
  private inspectedUnitId: string | null = null;
  private inspectedBarrierId: string | null = null;

  // Memory B-Cell Bank
  private memory!: Record<AntigenShape, AntigenMemoryState>;

  // Abilities
  private abilityCooldowns: Record<AbilityType, number> = { fever: 0, chemical: 0, lymph: 0 };
  private feverRemaining = 0;

  // World Geometry (precomputed lane segment lengths)
  private laneLengths: [number[], number[]] = [[], []];
  private laneTotalLength: [number, number] = [0, 0];

  // Entities
  private pathogens: PathogenEntity[] = [];
  private units: Map<string, UnitVisual> = new Map();
  private barriers: Map<string, BarrierVisual> = new Map();
  private projectiles: ProjectileEntity[] = [];
  private beams: BeamEffect[] = [];
  private ringBursts: RingBurst[] = [];
  private lymphDrones: LymphDrone[] = [];
  private spawnQueue: ScheduledSpawn[] = [];
  private bloodMotes: BloodMote[] = [];

  // Visual Layers
  private bgImage!: Phaser.GameObjects.Image;
  private tissueCoreSprite!: Phaser.GameObjects.Image;
  private vesselGfx!: Phaser.GameObjects.Graphics;
  private flowGfx!: Phaser.GameObjects.Graphics;
  private padGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private feverOverlayGfx!: Phaser.GameObjects.Graphics;

  private boundResize?: () => void;
  private hudSyncAccum = 0;
  private seenWaveSwarmBanner: Set<string> = new Set();

  constructor() {
    super('GameScene');
  }

  public attachServices(
    audio: AudioManager,
    ui: GameUI,
    onSaveProgress: (record: Partial<SaveRecord>) => void
  ): void {
    this.audio = audio;
    this.ui = ui;
    this.onSaveProgress = onSaveProgress;
  }

  public init(): void {
    this.resetRunState('title');
  }

  public preload(): void {
    this.load.image('cellular_arena', 'assets/backgrounds/cellular_arena.png');
    this.load.image('tissue_core', 'assets/sprites/tissue_core.png');
    this.load.image('mucus_barrier', 'assets/sprites/mucus_barrier.png');
    this.load.image('macrophage', 'assets/sprites/macrophage.png');
    this.load.image('bcell', 'assets/sprites/bcell.png');
    this.load.image('tcell', 'assets/sprites/tcell.png');
    this.load.image('bacteria', 'assets/sprites/bacteria.png');
    this.load.image('virus', 'assets/sprites/virus.png');
  }

  public create(): void {
    this.precomputeLanes();
    this.initBloodMotes();

    // Backdrop filling entire world (oversized slightly to cover wide/tall camera margins)
    this.bgImage = this.add
      .image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'cellular_arena')
      .setDisplaySize(WORLD_WIDTH * 1.35, WORLD_HEIGHT * 1.35)
      .setDepth(0);

    this.vesselGfx = this.add.graphics().setDepth(2);
    this.flowGfx = this.add.graphics().setDepth(3);
    this.padGfx = this.add.graphics().setDepth(4);

    // Subtle organic region labels
    this.createTerrainLabels();

    // Healthy Tissue Core on the right end
    this.tissueCoreSprite = this.add
      .image(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y, 'tissue_core')
      .setScale(0.54)
      .setDepth(7);

    this.fxGfx = this.add.graphics().setDepth(25);
    this.feverOverlayGfx = this.add.graphics().setDepth(30);

    this.drawStaticVessels();
    this.drawPadsAndSlots();

    // Responsive camera framing
    this.layoutCamera();
    this.boundResize = () => this.layoutCamera();
    this.scale.on('resize', this.boundResize);

    // Pointer input for placement, ability targeting, and unit inspection
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlock();
      if (this.screen !== 'playing') return;
      this.handleWorldPointerDown(pointer.worldX, pointer.worldY);
    });

    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
    });

    this.ui?.setScreen(this.screen);
    this.syncHUD();
  }

  private resetRunState(targetScreen: 'title' | 'playing'): void {
    this.screen = targetScreen;
    this.paused = false;
    this.speedMultiplier = 1;
    this.score = 0;
    this.lives = STARTING_HEALTH;
    this.atp = STARTING_ATP;
    this.wave = 0;
    this.waveActive = false;
    this.simTime = 0;
    this.selectedDeploy = null;
    this.selectedAbility = null;
    this.inspectedUnitId = null;
    this.inspectedBarrierId = null;
    this.abilityCooldowns = { fever: 0, chemical: 0, lymph: 0 };
    this.feverRemaining = 0;
    this.spawnQueue = [];
    this.beams = [];
    this.ringBursts = [];
    this.seenWaveSwarmBanner.clear();

    this.memory = {
      triangle: { shape: 'triangle', progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 },
      circle: { shape: 'circle', progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 },
      hexagon: { shape: 'hexagon', progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 },
      star: { shape: 'star', progress: 0, trained: false, vaccinated: false, swarmCooldown: 0 },
    };

    // Destroy existing display objects if restarting in-place
    this.pathogens.forEach((p) => {
      p.sprite.destroy();
      p.badgeGfx.destroy();
    });
    this.pathogens = [];

    this.units.forEach((u) => {
      u.sprite.destroy();
      u.ringGfx.destroy();
    });
    this.units.clear();

    this.barriers.forEach((b) => {
      b.sprite.destroy();
      b.barGfx.destroy();
    });
    this.barriers.clear();

    this.projectiles.forEach((pr) => pr.gfx.destroy());
    this.projectiles = [];

    this.lymphDrones.forEach((d) => d.sprite.destroy());
    this.lymphDrones = [];
  }

  private layoutCamera(): void {
    const cam = this.cameras?.main;
    if (!cam) return;
    const w = this.scale.width;
    const h = this.scale.height;
    // Leave subtle vertical margin for top/bottom HUD bars while filling viewport cleanly
    const zoom = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
    cam.setZoom(Math.max(0.35, zoom));
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);

    if (this.bgImage) {
      const worldVisW = w / cam.zoom;
      const worldVisH = h / cam.zoom;
      const bgScale = Math.max(worldVisW / 2048, worldVisH / 1024, WORLD_WIDTH / 2048);
      this.bgImage.setScale(bgScale * 1.04);
    }
  }

  private precomputeLanes(): void {
    for (let l = 0; l < 2; l++) {
      const pts = BLOOD_LANES[l];
      const segs: number[] = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Phaser.Math.Distance.Between(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
        segs.push(d);
        total += d;
      }
      this.laneLengths[l] = segs;
      this.laneTotalLength[l] = total;
    }
  }

  private sampleLane(lane: 0 | 1, dist: number): { x: number; y: number; angle: number; done: boolean } {
    const pts = BLOOD_LANES[lane];
    const segs = this.laneLengths[lane];
    let remaining = Math.max(0, dist);
    for (let i = 0; i < segs.length; i++) {
      const len = segs[i];
      if (remaining <= len || i === segs.length - 1) {
        const t = len > 0 ? Math.min(1, remaining / len) : 1;
        const a = pts[i];
        const b = pts[i + 1];
        const x = a.x + (b.x - a.x) * t;
        const y = a.y + (b.y - a.y) * t;
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        return { x, y, angle, done: i === segs.length - 1 && remaining >= len };
      }
      remaining -= len;
    }
    const last = pts[pts.length - 1];
    return { x: last.x, y: last.y, angle: 0, done: true };
  }

  private initBloodMotes(): void {
    this.bloodMotes = [];
    for (let i = 0; i < 42; i++) {
      const lane: 0 | 1 = i % 2 === 0 ? 0 : 1;
      this.bloodMotes.push({
        lane,
        dist: (i / 42) * this.laneTotalLength[lane],
        offset: ((i * 37) % 34) - 17,
        speed: 48 + (i % 5) * 10,
        radius: 4 + (i % 3) * 1.5,
        alpha: 0.25 + (i % 4) * 0.08,
      });
    }
  }

  private createTerrainLabels(): void {
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      color: '#fde68a',
      stroke: '#1e0814',
      strokeThickness: 4,
    };

    this.add
      .text(112, 198, 'BLOOD VESSEL CURRENT', { ...labelStyle, color: '#fda4af' })
      .setOrigin(0.5)
      .setAlpha(0.75)
      .setDepth(5);
    this.add
      .text(425, 134, 'NARROW CAPILLARY', { ...labelStyle, color: '#6ee7b7' })
      .setOrigin(0.5)
      .setAlpha(0.75)
      .setDepth(5);
    this.add
      .text(1035, 315, 'CAPILLARY CHOKE', { ...labelStyle, color: '#6ee7b7' })
      .setOrigin(0.5)
      .setAlpha(0.78)
      .setDepth(5);
    this.add
      .text(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y + 82, 'HEALTHY TISSUE', {
        ...labelStyle,
        fontSize: '13px',
        color: '#fbcfe8',
      })
      .setOrigin(0.5)
      .setDepth(8);

    FATTY_POCKETS.forEach((p) => {
      this.add
        .text(p.x, p.y, p.label.toUpperCase(), { ...labelStyle, fontSize: '11px', color: '#fde68a' })
        .setOrigin(0.5)
        .setAlpha(0.62)
        .setDepth(5);
    });
  }

  private drawStaticVessels(): void {
    const g = this.vesselGfx;
    g.clear();

    // Fatty tissue pocket soft golden glow zones
    FATTY_POCKETS.forEach((p) => {
      g.fillStyle(0xf59e0b, 0.14);
      g.fillEllipse(p.x, p.y, p.rx * 2, p.ry * 2);
      g.lineStyle(2, 0xfbbf24, 0.32);
      g.strokeEllipse(p.x, p.y, p.rx * 2, p.ry * 2);
    });

    // Blood Vessel Currents (outer membrane + deep crimson plasma channel + bright core current)
    const strokeLane = (pts: Vec2[], width: number, color: number, alpha: number) => {
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    };

    BLOOD_LANES.forEach((pts) => {
      strokeLane(pts, 64, 0x3b0718, 0.85);
      strokeLane(pts, 52, 0x7f1130, 0.78);
      strokeLane(pts, 36, 0xb91c48, 0.42);
      strokeLane(pts, 4, 0xfda4af, 0.25);
    });

    // Subtle tissue vitality halo under Tissue Core
    g.fillStyle(0xfb7185, 0.18);
    g.fillCircle(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y, 82);
    g.lineStyle(2.5, 0xfda4af, 0.48);
    g.strokeCircle(TISSUE_CORE_POS.x, TISSUE_CORE_POS.y, 76);
  }

  private drawPadsAndSlots(): void {
    const g = this.padGfx;
    g.clear();

    const placingUnit = this.selectedDeploy !== null && this.selectedDeploy !== 'barrier';
    const placingBarrier = this.selectedDeploy === 'barrier';
    const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 5.2);

    // Draw Tissue Defense Pads
    for (const pad of DEFENSE_PADS) {
      const occupied = Array.from(this.units.values()).some((u) => u.state.padId === pad.id);
      const highlight = placingUnit && !occupied;
      const baseColor = pad.zone === 'fatty' ? 0xfbbf24 : 0x38bdf8;

      g.fillStyle(highlight ? 0x2dd4bf : baseColor, highlight ? 0.24 + pulse * 0.16 : 0.12);
      g.fillCircle(pad.x, pad.y, highlight ? 28 + pulse * 3 : 24);

      g.lineStyle(
        highlight ? 2.6 : 1.6,
        highlight ? 0x5eead4 : baseColor,
        highlight ? 0.88 : occupied ? 0.22 : 0.48
      );
      g.strokeCircle(pad.x, pad.y, highlight ? 28 : 24);

      if (!occupied) {
        g.fillStyle(highlight ? 0x99f6e4 : baseColor, highlight ? 0.75 : 0.35);
        g.fillCircle(pad.x, pad.y, 4);
      }
    }

    // Draw Narrow Capillary Barrier Slots
    for (const slot of BARRIER_SLOTS) {
      const occupied = Array.from(this.barriers.values()).some((b) => b.state.slotId === slot.id);
      const highlight = placingBarrier && !occupied;

      g.fillStyle(0x10b981, highlight ? 0.32 + pulse * 0.18 : 0.14);
      g.fillRoundedRect(slot.x - 22, slot.y - 26, 44, 52, 10);

      g.lineStyle(
        highlight ? 3 : 1.8,
        highlight ? 0x6ee7b7 : 0x34d399,
        highlight ? 0.95 : occupied ? 0.2 : 0.52
      );
      g.strokeRoundedRect(slot.x - 22, slot.y - 26, 44, 52, 10);
    }

    // Range circle for inspected unit
    if (this.inspectedUnitId) {
      const uv = this.units.get(this.inspectedUnitId);
      if (uv) {
        const range = this.getUnitRange(uv.state);
        g.fillStyle(UNIT_CONFIGS[uv.state.type].color, 0.1);
        g.fillCircle(uv.state.x, uv.state.y, range);
        g.lineStyle(2, UNIT_CONFIGS[uv.state.type].color, 0.7);
        g.strokeCircle(uv.state.x, uv.state.y, range);
      }
    }
  }

  private drawFlowingBlood(): void {
    const g = this.flowGfx;
    g.clear();

    // Animated Red Blood Cell motes drifting along currents
    for (const m of this.bloodMotes) {
      const sample = this.sampleLane(m.lane, m.dist);
      const nx = -Math.sin(sample.angle) * m.offset;
      const ny = Math.cos(sample.angle) * m.offset;
      g.fillStyle(0xfb7185, m.alpha);
      g.fillCircle(sample.x + nx, sample.y + ny, m.radius);
      g.fillStyle(0x881337, m.alpha * 0.8);
      g.fillCircle(sample.x + nx, sample.y + ny, m.radius * 0.45);
    }

    // Animated directional current chevrons
    for (let l = 0; l < 2; l++) {
      const total = this.laneTotalLength[l];
      const spacing = 140;
      const shift = (this.simTime * 55) % spacing;
      for (let d = shift; d < total - 60; d += spacing) {
        const s = this.sampleLane(l as 0 | 1, d);
        const cos = Math.cos(s.angle);
        const sin = Math.sin(s.angle);
        const sz = 7;
        g.lineStyle(2, 0xfda4af, 0.34);
        g.beginPath();
        g.moveTo(s.x - cos * sz - sin * sz, s.y - sin * sz + cos * sz);
        g.lineTo(s.x + cos * sz, s.y + sin * sz);
        g.lineTo(s.x - cos * sz + sin * sz, s.y - sin * sz - cos * sz);
        g.strokePath();
      }
    }
  }

  // --- PUBLIC COMMANDS (called by UI & window.game) ---

  public startGame(): void {
    this.audio?.unlock();
    this.audio?.play('ui');
    this.resetRunState('playing');
    this.drawPadsAndSlots();
    this.ui?.setScreen('playing');
    this.ui?.showToast(
      'Deploy White Blood Cells on glowing pads, then launch Wave 1!',
      'info',
      4000
    );
    this.syncHUD();
  }

  public restartGame(): void {
    this.startGame();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public toggleSpeed(): void {
    this.audio?.unlock();
    this.audio?.play('ui');
    this.speedMultiplier = this.speedMultiplier === 1 ? 2 : 1;
    this.syncHUD();
  }

  public selectDeploy(sel: DeploySelection | null): void {
    this.audio?.unlock();
    this.audio?.play('ui');
    this.selectedAbility = null;
    this.closeInspector();
    this.selectedDeploy = this.selectedDeploy === sel ? null : sel;
    this.drawPadsAndSlots();
    this.syncHUD();
  }

  public selectAbility(ability: AbilityType | null): void {
    this.audio?.unlock();
    if (!ability) {
      this.selectedAbility = null;
      this.syncHUD();
      return;
    }
    if (this.abilityCooldowns[ability] > 0.05) return;

    this.selectedDeploy = null;
    this.closeInspector();

    if (ABILITY_CONFIGS[ability].instant) {
      this.triggerFeverSurge();
      return;
    }
    this.audio?.play('ui');
    this.selectedAbility = this.selectedAbility === ability ? null : ability;
    this.syncHUD();
  }

  public cancelAction(): void {
    this.selectedDeploy = null;
    this.selectedAbility = null;
    this.closeInspector();
    this.drawPadsAndSlots();
    this.syncHUD();
  }

  public closeInspector(): void {
    this.inspectedUnitId = null;
    this.inspectedBarrierId = null;
    this.ui?.hideInspector();
    this.drawPadsAndSlots();
  }

  public vaccinateNext(): boolean {
    this.audio?.unlock();
    if (this.screen !== 'playing') return false;
    if (this.atp < VACCINATE_COST) return false;
    const nextShape = ANTIGEN_ORDER.find((s) => !this.memory[s].trained);
    if (!nextShape) return false;

    this.atp -= VACCINATE_COST;
    this.memory[nextShape].progress = 1;
    this.memory[nextShape].trained = true;
    this.memory[nextShape].vaccinated = true;
    this.score += 120;

    this.audio?.play('memory_swarm');
    this.ui?.showToast(
      `VACCINE TRAINED: ${ANTIGEN_META[nextShape].label} Memory B-Cells ready for instant swarms!`,
      'swarm',
      3800
    );

    // If any matching pathogens are currently alive, fire an immediate Memory Swarm!
    const matching = this.pathogens.filter((p) => !p.dead && p.antigen === nextShape);
    if (matching.length > 0) {
      this.launchMemorySwarm(nextShape);
    }

    this.syncHUD();
    return true;
  }

  public launchNextWave(): void {
    this.audio?.unlock();
    if (this.screen !== 'playing' || this.waveActive) return;
    if (this.wave >= WAVES.length) return;

    this.wave += 1;
    const def = WAVES[this.wave - 1];
    this.waveActive = true;
    this.seenWaveSwarmBanner.clear();
    this.spawnQueue = [];

    for (const grp of def.groups) {
      const baseDelay = grp.delay ?? 0;
      for (let i = 0; i < grp.count; i++) {
        const lane: 0 | 1 = grp.lane === 'alternate' ? ((i % 2) as 0 | 1) : grp.lane;
        this.spawnQueue.push({
          delay: baseDelay + i * grp.interval,
          kind: grp.kind,
          antigen: grp.antigen,
          lane,
          hpScale: grp.hpScale ?? 1,
          speedScale: grp.speedScale ?? 1,
        });
      }
    }
    this.spawnQueue.sort((a, b) => a.delay - b.delay);

    this.audio?.play('wave');
    this.ui?.showToast(`Wave ${def.number}: ${def.title} — ${def.subtitle}`, 'info', 4400);
    this.syncHUD();
  }

  public upgradeSelected(): void {
    this.audio?.unlock();
    if (this.inspectedUnitId) {
      const uv = this.units.get(this.inspectedUnitId);
      if (!uv || uv.state.level >= 3) return;
      const cfg = UNIT_CONFIGS[uv.state.type];
      const cost = cfg.upgradeCosts[uv.state.level - 1];
      if (this.atp < cost) return;

      this.atp -= cost;
      uv.state.level = (uv.state.level + 1) as 1 | 2 | 3;
      uv.state.totalSpent += cost;
      uv.baseScale = 0.24 + (uv.state.level - 1) * 0.025;
      uv.sprite.setScale(uv.baseScale);

      this.ringBursts.push({
        x: uv.state.x,
        y: uv.state.y,
        radius: 10,
        maxRadius: 56,
        color: cfg.color,
        life: 0.4,
        maxLife: 0.4,
      });

      this.audio?.play('place');
      this.ui?.showUnitInspector(uv.state, this.atp);
      this.drawPadsAndSlots();
      this.syncHUD();
      return;
    }

    if (this.inspectedBarrierId) {
      const bv = this.barriers.get(this.inspectedBarrierId);
      if (!bv || bv.state.hp >= bv.state.maxHp - 1) return;
      if (this.atp < BARRIER_REPAIR_COST) return;

      this.atp -= BARRIER_REPAIR_COST;
      bv.state.hp = bv.state.maxHp;
      bv.state.totalSpent += BARRIER_REPAIR_COST;
      this.audio?.play('barrier');
      this.ringBursts.push({
        x: bv.state.x,
        y: bv.state.y,
        radius: 8,
        maxRadius: 46,
        color: 0x34d399,
        life: 0.35,
        maxLife: 0.35,
      });
      this.ui?.showBarrierInspector(bv.state, this.atp);
      this.syncHUD();
    }
  }

  public sellSelected(): void {
    this.audio?.unlock();
    if (this.inspectedUnitId) {
      const uv = this.units.get(this.inspectedUnitId);
      if (!uv) return;
      this.atp += Math.round(uv.state.totalSpent * 0.7);
      uv.sprite.destroy();
      uv.ringGfx.destroy();
      this.units.delete(this.inspectedUnitId);
      this.audio?.play('ui');
      this.closeInspector();
      this.syncHUD();
      return;
    }

    if (this.inspectedBarrierId) {
      const bv = this.barriers.get(this.inspectedBarrierId);
      if (!bv) return;
      this.atp += Math.round(bv.state.totalSpent * 0.65);
      bv.sprite.destroy();
      bv.barGfx.destroy();
      this.barriers.delete(this.inspectedBarrierId);
      this.audio?.play('ui');
      this.closeInspector();
      this.syncHUD();
    }
  }

  // --- POINTER INTERACTION ---

  private handleWorldPointerDown(wx: number, wy: number): void {
    // 1. Targeted ability cast
    if (this.selectedAbility === 'chemical') {
      this.triggerChemicalFlood(wx, wy);
      return;
    }
    if (this.selectedAbility === 'lymph') {
      this.triggerLymphDrop(wx, wy);
      return;
    }

    // 2. Deploying a Skin & Mucus Barrier on a Narrow Capillary slot
    if (this.selectedDeploy === 'barrier') {
      const slot = BARRIER_SLOTS.find(
        (s) => Phaser.Math.Distance.Between(wx, wy, s.x, s.y) <= 44
      );
      if (slot) {
        const exists = Array.from(this.barriers.values()).some((b) => b.state.slotId === slot.id);
        if (!exists && this.atp >= BARRIER_COST) {
          this.placeBarrier(slot.id);
          return;
        }
      }
      this.selectedDeploy = null;
      this.drawPadsAndSlots();
      this.syncHUD();
      return;
    }

    // 3. Deploying a White Blood Cell on a Tissue Defense Pad
    if (this.selectedDeploy) {
      const pad = DEFENSE_PADS.find((p) => Phaser.Math.Distance.Between(wx, wy, p.x, p.y) <= 40);
      if (pad) {
        const occupied = Array.from(this.units.values()).some((u) => u.state.padId === pad.id);
        const cfg = UNIT_CONFIGS[this.selectedDeploy];
        if (!occupied && this.atp >= cfg.cost) {
          this.placeUnit(this.selectedDeploy, pad.id);
          return;
        }
      }
      this.selectedDeploy = null;
      this.drawPadsAndSlots();
      this.syncHUD();
      return;
    }

    // 4. Inspect an existing unit or barrier
    for (const [id, uv] of this.units.entries()) {
      if (Phaser.Math.Distance.Between(wx, wy, uv.state.x, uv.state.y) <= 36) {
        this.inspectedUnitId = id;
        this.inspectedBarrierId = null;
        this.audio?.play('ui');
        this.ui?.showUnitInspector(uv.state, this.atp);
        this.drawPadsAndSlots();
        return;
      }
    }

    for (const [id, bv] of this.barriers.entries()) {
      if (Phaser.Math.Distance.Between(wx, wy, bv.state.x, bv.state.y) <= 36) {
        this.inspectedBarrierId = id;
        this.inspectedUnitId = null;
        this.audio?.play('ui');
        this.ui?.showBarrierInspector(bv.state, this.atp);
        this.drawPadsAndSlots();
        return;
      }
    }

    this.closeInspector();
  }

  private placeUnit(type: UnitType, padId: string): void {
    const pad = DEFENSE_PADS.find((p) => p.id === padId);
    if (!pad) return;
    const cfg = UNIT_CONFIGS[type];
    this.atp -= cfg.cost;

    const id = `unit_${this.idCounter++}`;
    const state: PlacedUnitState = {
      id,
      type,
      padId,
      x: pad.x,
      y: pad.y,
      level: 1,
      cooldown: 0.1,
      kills: 0,
      totalSpent: cfg.cost,
      scanningAntigen: null,
    };

    const baseScale = 0.24;
    const sprite = this.add
      .image(pad.x, pad.y, cfg.spriteKey)
      .setScale(baseScale)
      .setDepth(14);
    const ringGfx = this.add.graphics().setDepth(15);

    this.units.set(id, { state, sprite, ringGfx, baseScale, pulseTime: Math.random() * 6 });
    this.ringBursts.push({
      x: pad.x,
      y: pad.y,
      radius: 10,
      maxRadius: 48,
      color: cfg.color,
      life: 0.35,
      maxLife: 0.35,
    });

    this.audio?.play('place');
    this.selectedDeploy = null;
    this.drawPadsAndSlots();
    this.syncHUD();
  }

  private placeBarrier(slotId: string): void {
    const slot = BARRIER_SLOTS.find((s) => s.id === slotId);
    if (!slot) return;
    this.atp -= BARRIER_COST;

    const id = `barrier_${this.idCounter++}`;
    const state: PlacedBarrierState = {
      id,
      slotId,
      lane: slot.lane,
      x: slot.x,
      y: slot.y,
      hp: BARRIER_MAX_HP,
      maxHp: BARRIER_MAX_HP,
      totalSpent: BARRIER_COST,
    };

    const sprite = this.add
      .image(slot.x, slot.y, 'mucus_barrier')
      .setScale(0.22)
      .setDepth(11);
    const barGfx = this.add.graphics().setDepth(16);

    this.barriers.set(id, { state, sprite, barGfx });
    this.ringBursts.push({
      x: slot.x,
      y: slot.y,
      radius: 8,
      maxRadius: 44,
      color: 0x34d399,
      life: 0.35,
      maxLife: 0.35,
    });

    this.audio?.play('barrier');
    this.selectedDeploy = null;
    this.drawPadsAndSlots();
    this.syncHUD();
  }

  // --- EMERGENCY ABILITIES ---

  private triggerFeverSurge(): void {
    const cfg = ABILITY_CONFIGS.fever;
    this.abilityCooldowns.fever = cfg.cooldown;
    this.feverRemaining = cfg.duration;
    this.audio?.play('fever');
    this.ui?.showToast(
      'FEVER SURGE ACTIVE! White Blood Cells boosted +55%, Pathogens slowed -35%!',
      'fever',
      3500
    );
    this.syncHUD();
  }

  private triggerChemicalFlood(wx: number, wy: number): void {
    const cfg = ABILITY_CONFIGS.chemical;
    this.abilityCooldowns.chemical = cfg.cooldown;
    this.selectedAbility = null;

    this.ringBursts.push({
      x: wx,
      y: wy,
      radius: 14,
      maxRadius: cfg.radius,
      color: 0x2dd4bf,
      life: 0.6,
      maxLife: 0.6,
    });
    this.ringBursts.push({
      x: wx,
      y: wy,
      radius: 8,
      maxRadius: cfg.radius * 0.72,
      color: 0xa3e635,
      life: 0.45,
      maxLife: 0.45,
    });

    let hits = 0;
    for (const p of this.pathogens) {
      if (p.dead) continue;
      if (Phaser.Math.Distance.Between(wx, wy, p.x, p.y) <= cfg.radius) {
        p.weakenTimer = Math.max(p.weakenTimer, cfg.duration);
        p.slowTimer = Math.max(p.slowTimer, 2.5);
        this.damagePathogen(p, 85, null);
        hits++;
      }
    }

    this.audio?.play('chemical');
    this.ui?.showToast(
      `CHEMICAL FLOOD! Cytokine burst hit ${hits} pathogen${hits === 1 ? '' : 's'} & weakened armor!`,
      'swarm',
      2800
    );
    this.syncHUD();
  }

  private triggerLymphDrop(wx: number, wy: number): void {
    const cfg = ABILITY_CONFIGS.lymph;
    this.abilityCooldowns.lymph = cfg.cooldown;
    this.selectedAbility = null;

    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      const sprite = this.add
        .image(wx, wy, 'bcell')
        .setScale(0.16)
        .setTint(0xe879f9)
        .setDepth(17);
      this.lymphDrones.push({
        centerX: wx,
        centerY: wy,
        angle,
        orbitRadius: 42,
        life: cfg.duration,
        fireCd: 0.15 * i,
        x: wx,
        y: wy,
        sprite,
      });
    }

    this.ringBursts.push({
      x: wx,
      y: wy,
      radius: 10,
      maxRadius: 95,
      color: 0xc084fc,
      life: 0.45,
      maxLife: 0.45,
    });

    this.audio?.play('lymph');
    this.ui?.showToast('LYMPH NODE DROP! Rapid-response patrol squad deployed!', 'info', 2800);
    this.syncHUD();
  }

  // --- SIMULATION LOOP (deterministic stepSimulation used by both update() and window.game.sim) ---

  public update(_time: number, delta: number): void {
    const clamped = Math.min(delta / 1000, 0.05);
    if (this.screen === 'title') {
      this.simTime += clamped;
      this.stepAmbientVisuals(clamped);
      return;
    }
    if (this.paused || this.screen !== 'playing') return;

    this.stepSimulation(clamped * this.speedMultiplier);
  }

  public stepSimulation(totalSeconds: number): void {
    const fixedDt = 1 / 60;
    let remaining = Math.max(0, totalSeconds);
    while (remaining > 1e-6) {
      const dt = Math.min(fixedDt, remaining);
      this.simTime += dt;
      this.stepAmbientVisuals(dt);

      if (this.screen === 'playing') {
        this.stepCooldowns(dt);
        this.stepSpawns(dt);
        this.stepPathogens(dt);
        this.stepUnits(dt);
        this.stepLymphDrones(dt);
        this.stepProjectiles(dt);
        this.stepEffects(dt);
        this.checkWaveComplete();
      }
      remaining -= dt;
    }

    this.renderEffects();
    this.hudSyncAccum += totalSeconds;
    if (this.hudSyncAccum >= 0.12) {
      this.hudSyncAccum = 0;
      this.syncHUD();
    }
  }

  private stepAmbientVisuals(dt: number): void {
    // Tissue core breathing
    if (this.tissueCoreSprite) {
      const s = 0.53 + Math.sin(this.simTime * 2.6) * 0.022;
      this.tissueCoreSprite.setScale(s);
    }

    // Flowing red blood cells
    for (const m of this.bloodMotes) {
      m.dist += m.speed * dt;
      if (m.dist > this.laneTotalLength[m.lane]) {
        m.dist -= this.laneTotalLength[m.lane];
      }
    }
    this.drawFlowingBlood();

    if (this.selectedDeploy) {
      this.drawPadsAndSlots();
    }
  }

  private stepCooldowns(dt: number): void {
    if (this.feverRemaining > 0) {
      this.feverRemaining = Math.max(0, this.feverRemaining - dt);
    }
    (Object.keys(this.abilityCooldowns) as AbilityType[]).forEach((k) => {
      if (this.abilityCooldowns[k] > 0) {
        this.abilityCooldowns[k] = Math.max(0, this.abilityCooldowns[k] - dt);
      }
    });
    for (const shape of ANTIGEN_ORDER) {
      if (this.memory[shape].swarmCooldown > 0) {
        this.memory[shape].swarmCooldown = Math.max(0, this.memory[shape].swarmCooldown - dt);
      }
    }
  }

  private stepSpawns(dt: number): void {
    if (this.spawnQueue.length === 0) return;
    for (const s of this.spawnQueue) {
      s.delay -= dt;
    }
    while (this.spawnQueue.length > 0 && this.spawnQueue[0].delay <= 0) {
      const next = this.spawnQueue.shift()!;
      this.spawnPathogen(next);
    }
  }

  private spawnPathogen(spec: ScheduledSpawn): void {
    const start = this.sampleLane(spec.lane, 0);
    const isBoss = spec.kind === 'boss_virus';
    const isVirus = spec.kind === 'virus' || isBoss;

    const baseHp = isBoss ? 860 : isVirus ? 95 : 112;
    const baseSpeed = isBoss ? 40 : isVirus ? 66 : 54;
    const maxHp = Math.round(baseHp * spec.hpScale * (1 + (this.wave - 1) * 0.14));

    const spriteKey = isVirus ? 'virus' : 'bacteria';
    const scale = isBoss ? 0.36 : isVirus ? 0.21 : 0.22;

    const sprite = this.add
      .image(start.x, start.y, spriteKey)
      .setScale(scale)
      .setDepth(isBoss ? 14 : 12);
    const badgeGfx = this.add.graphics().setDepth(18);

    const entity: PathogenEntity = {
      id: `path_${this.idCounter++}`,
      kind: spec.kind,
      antigen: spec.antigen,
      lane: spec.lane,
      pathDist: 0,
      x: start.x,
      y: start.y,
      hp: maxHp,
      maxHp,
      baseSpeed: baseSpeed * spec.speedScale,
      rewardAtp: isBoss ? 90 : isVirus ? 18 : 15,
      scoreValue: isBoss ? 400 : isVirus ? 65 : 45,
      tissueDamage: isBoss ? 5 : 1,
      slowTimer: 0,
      weakenTimer: 0,
      mutatePhase: Math.random() * Math.PI * 2,
      mutationBoostTimer: 0,
      mutationDisruptedTimer: 0,
      sprite,
      badgeGfx,
      dead: false,
    };

    this.pathogens.push(entity);

    // Secondary Exposure Check: if Memory B-Cells already know this antigen, trigger instant Antibody Swarm!
    const mem = this.memory[spec.antigen];
    if (mem.trained && mem.swarmCooldown <= 0) {
      mem.swarmCooldown = 4.2;
      this.launchMemorySwarm(spec.antigen);
      const bannerKey = `${this.wave}_${spec.antigen}`;
      if (!this.seenWaveSwarmBanner.has(bannerKey)) {
        this.seenWaveSwarmBanner.add(bannerKey);
        this.ui?.showToast(
          `SECONDARY EXPOSURE! ${ANTIGEN_META[spec.antigen].label} Memory B-Cells launch instant antibody swarm!`,
          'swarm',
          3400
        );
      }
    }
  }

  private launchMemorySwarm(shape: AntigenShape): void {
    const targets = this.pathogens.filter((p) => !p.dead && p.antigen === shape);
    if (targets.length === 0) return;

    this.audio?.play('memory_swarm', 300);

    // Launch homing lock-and-key antibodies from existing B-Cells (or from the Tissue Core Memory Reserve)
    const bcells = Array.from(this.units.values()).filter((u) => u.state.type === 'bcell');
    const origins: Vec2[] =
      bcells.length > 0
        ? bcells.map((b) => ({ x: b.state.x, y: b.state.y }))
        : [{ x: TISSUE_CORE_POS.x - 45, y: TISSUE_CORE_POS.y }];

    const swarmCount = Math.min(8, Math.max(4, targets.length * 2));
    for (let i = 0; i < swarmCount; i++) {
      const origin = origins[i % origins.length];
      const tgt = targets[i % targets.length];
      const ang = Math.atan2(tgt.y - origin.y, tgt.x - origin.x) + (i - swarmCount / 2) * 0.18;
      this.spawnProjectile({
        x: origin.x,
        y: origin.y,
        angle: ang,
        speed: 440,
        damage: 44,
        targetId: tgt.id,
        kind: 'antibody',
        antigen: shape,
        isMemorySwarm: true,
      });
    }

    origins.forEach((o) => {
      this.ringBursts.push({
        x: o.x,
        y: o.y,
        radius: 10,
        maxRadius: 72,
        color: ANTIGEN_META[shape].colorNum,
        life: 0.45,
        maxLife: 0.45,
      });
    });
  }

  private stepPathogens(dt: number): void {
    for (const p of this.pathogens) {
      if (p.dead) continue;

      if (p.slowTimer > 0) p.slowTimer = Math.max(0, p.slowTimer - dt);
      if (p.weakenTimer > 0) p.weakenTimer = Math.max(0, p.weakenTimer - dt);
      if (p.mutationDisruptedTimer > 0) {
        p.mutationDisruptedTimer = Math.max(0, p.mutationDisruptedTimer - dt);
      }

      // Mutating viruses periodically surge unless disrupted by a Killer T-Cell
      const isVirus = p.kind === 'virus' || p.kind === 'boss_virus';
      if (isVirus) {
        p.mutatePhase += dt * 3.8;
        if (p.mutationDisruptedTimer <= 0 && Math.sin(p.mutatePhase * 0.45) > 0.88) {
          p.mutationBoostTimer = 0.6;
        }
        if (p.mutationBoostTimer > 0) p.mutationBoostTimer = Math.max(0, p.mutationBoostTimer - dt);
      }

      // Calculate effective movement speed
      let speedMult = 1.0;
      if (this.feverRemaining > 0) speedMult *= 0.65;
      if (p.slowTimer > 0) speedMult *= 0.55;
      if (p.mutationBoostTimer > 0 && p.mutationDisruptedTimer <= 0) speedMult *= 1.32;

      // Fatty Tissue Pocket subtle slowing
      for (const pocket of FATTY_POCKETS) {
        const dx = (p.x - pocket.x) / (pocket.rx + 42);
        const dy = (p.y - pocket.y) / (pocket.ry + 42);
        if (dx * dx + dy * dy <= 1) {
          speedMult *= 0.88;
          break;
        }
      }

      // Skin & Mucus Barrier collision & slowing
      for (const [bId, bv] of this.barriers.entries()) {
        if (Phaser.Math.Distance.Between(p.x, p.y, bv.state.x, bv.state.y) <= 36) {
          speedMult *= 0.42;
          bv.state.hp -= (p.kind === 'boss_virus' ? 24 : 9) * dt;
          if (bv.state.hp <= 0) {
            bv.sprite.destroy();
            bv.barGfx.destroy();
            this.barriers.delete(bId);
            if (this.inspectedBarrierId === bId) this.closeInspector();
            this.drawPadsAndSlots();
          }
          break;
        }
      }

      p.pathDist += p.baseSpeed * speedMult * dt;
      const sample = this.sampleLane(p.lane, p.pathDist);
      p.x = sample.x;
      p.y = sample.y;

      p.sprite.setPosition(p.x, p.y);
      if (isVirus) {
        p.sprite.setRotation(this.simTime * 1.4 + p.mutatePhase * 0.25);
      } else {
        p.sprite.setRotation(sample.angle + Math.sin(this.simTime * 10 + p.mutatePhase) * 0.12);
      }

      this.drawPathogenOverlays(p);

      // Reached Healthy Tissue Core
      if (sample.done) {
        p.dead = true;
        p.sprite.destroy();
        p.badgeGfx.destroy();
        this.lives = Math.max(0, this.lives - p.tissueDamage);
        this.audio?.play('hit_tissue', 120);
        this.ringBursts.push({
          x: TISSUE_CORE_POS.x,
          y: TISSUE_CORE_POS.y,
          radius: 18,
          maxRadius: 96,
          color: 0xf43f5e,
          life: 0.45,
          maxLife: 0.45,
        });

        if (this.lives <= 0) {
          this.triggerEndScreen('gameover');
          return;
        }
      }
    }

    // Update Barrier HP bars
    for (const bv of this.barriers.values()) {
      const g = bv.barGfx;
      g.clear();
      const pct = Math.max(0, bv.state.hp / bv.state.maxHp);
      g.fillStyle(0x0f172a, 0.8);
      g.fillRect(bv.state.x - 20, bv.state.y - 30, 40, 5);
      g.fillStyle(pct > 0.4 ? 0x34d399 : 0xfb7185, 1);
      g.fillRect(bv.state.x - 19, bv.state.y - 29, 38 * pct, 3);
    }

    this.pathogens = this.pathogens.filter((p) => !p.dead);
  }

  private drawPathogenOverlays(p: PathogenEntity): void {
    const g = p.badgeGfx;
    g.clear();

    const isVirus = p.kind === 'virus' || p.kind === 'boss_virus';
    const meta = ANTIGEN_META[p.antigen];

    // Mutating Virus Indicators: Pulsing Aura + Distortion Ripples
    if (isVirus) {
      const auraR = (p.kind === 'boss_virus' ? 46 : 27) + Math.sin(p.mutatePhase * 2) * 4;
      const auraColor = p.mutationDisruptedTimer > 0 ? 0x38bdf8 : 0xd946ef;
      g.lineStyle(2, auraColor, 0.42);
      g.strokeCircle(p.x, p.y, auraR);

      // Expanding distortion ripple
      const rippleFrac = (this.simTime * 1.1 + p.mutatePhase) % 1;
      g.lineStyle(1.6, 0xfb7185, (1 - rippleFrac) * 0.55);
      g.strokeCircle(p.x, p.y, auraR * (0.75 + rippleFrac * 0.75));
    }

    // Weakened chemical flood aura
    if (p.weakenTimer > 0) {
      g.lineStyle(2, 0x2dd4bf, 0.65);
      g.strokeCircle(p.x, p.y, 24);
    }

    // Geometric Lock-and-Key Antigen Shape Badge (above-right of pathogen)
    const bx = p.x + (p.kind === 'boss_virus' ? 24 : 15);
    const by = p.y - (p.kind === 'boss_virus' ? 26 : 16);
    g.fillStyle(0x0f172a, 0.88);
    g.fillCircle(bx, by, 10);
    g.lineStyle(1.6, meta.colorNum, 0.95);
    g.strokeCircle(bx, by, 10);
    this.drawAntigenShape(g, p.antigen, bx, by, 6, meta.colorNum);

    // Compact Health Bar
    const barW = p.kind === 'boss_virus' ? 54 : 32;
    const barY = p.y + (p.kind === 'boss_virus' ? 38 : 22);
    const pct = Math.max(0, p.hp / p.maxHp);
    g.fillStyle(0x0f172a, 0.82);
    g.fillRect(p.x - barW / 2, barY, barW, 5);
    g.fillStyle(pct > 0.5 ? 0x4ade80 : pct > 0.25 ? 0xfbbf24 : 0xfb7185, 1);
    g.fillRect(p.x - barW / 2 + 1, barY + 1, (barW - 2) * pct, 3);
  }

  private drawAntigenShape(
    g: Phaser.GameObjects.Graphics,
    shape: AntigenShape,
    x: number,
    y: number,
    r: number,
    color: number
  ): void {
    g.fillStyle(color, 1);
    if (shape === 'circle') {
      g.fillCircle(x, y, r * 0.85);
      return;
    }
    if (shape === 'triangle') {
      g.fillTriangle(x, y - r, x + r * 0.92, y + r * 0.78, x - r * 0.92, y + r * 0.78);
      return;
    }
    if (shape === 'hexagon') {
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fillPath();
      return;
    }
    // Star
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r * 1.05 : r * 0.48;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillPath();
  }

  private getUnitRange(u: PlacedUnitState): number {
    const cfg = UNIT_CONFIGS[u.type];
    return cfg.range * (1 + (u.level - 1) * 0.12);
  }

  private getUnitDamage(u: PlacedUnitState): number {
    const cfg = UNIT_CONFIGS[u.type];
    return cfg.damage * (1 + (u.level - 1) * 0.42);
  }

  private stepUnits(dt: number): void {
    const feverBoost = this.feverRemaining > 0 ? 1.55 : 1.0;

    for (const uv of this.units.values()) {
      const u = uv.state;
      uv.pulseTime += dt * 3.4;
      const breath = 1 + Math.sin(uv.pulseTime) * 0.04;
      uv.sprite.setScale(uv.baseScale * breath);

      const g = uv.ringGfx;
      g.clear();

      // Level pips below unit
      for (let i = 0; i < u.level; i++) {
        const px = u.x + (i - (u.level - 1) / 2) * 9;
        g.fillStyle(0xfde68a, 0.95);
        g.fillCircle(px, u.y + 27, 2.8);
      }

      const range = this.getUnitRange(u);
      const inRange = this.pathogens.filter(
        (p) => !p.dead && Phaser.Math.Distance.Between(u.x, u.y, p.x, p.y) <= range
      );

      u.scanningAntigen = null;
      if (inRange.length === 0) {
        u.cooldown = Math.max(0, u.cooldown - dt * feverBoost);
        continue;
      }

      // Priority targeting by unit specialty
      let target: PathogenEntity;
      if (u.type === 'tcell') {
        const viruses = inRange.filter((p) => p.kind === 'virus' || p.kind === 'boss_virus');
        const pool = viruses.length > 0 ? viruses : inRange;
        target = pool.reduce((best, cur) => (cur.pathDist > best.pathDist ? cur : best), pool[0]);
      } else if (u.type === 'macrophage') {
        const bacteria = inRange.filter((p) => p.kind === 'bacteria');
        const pool = bacteria.length > 0 ? bacteria : inRange;
        target = pool.reduce((best, cur) => (cur.pathDist > best.pathDist ? cur : best), pool[0]);
      } else {
        // B-Cell prefers trained antigens to shred, otherwise scans untrained primary antigen
        const trainedTargets = inRange.filter((p) => this.memory[p.antigen].trained);
        const pool = trainedTargets.length > 0 ? trainedTargets : inRange;
        target = pool.reduce((best, cur) => (cur.pathDist > best.pathDist ? cur : best), pool[0]);
      }

      const angleToTarget = Math.atan2(target.y - u.y, target.x - u.x);
      uv.sprite.setRotation(angleToTarget);

      // B-Cell Primary Infection Identification Mechanic
      if (u.type === 'bcell') {
        const untrainedTarget = inRange.find((p) => !this.memory[p.antigen].trained);
        if (untrainedTarget) {
          const shape = untrainedTarget.antigen;
          u.scanningAntigen = shape;
          const mem = this.memory[shape];
          const scanRate = (1 / IDENTIFY_SECONDS) * (1 + (u.level - 1) * 0.25) * feverBoost;
          mem.progress = Math.min(1, mem.progress + scanRate * dt);

          // Draw identification radial progress arc + scanning beam
          const meta = ANTIGEN_META[shape];
          g.lineStyle(3.5, meta.colorNum, 0.92);
          g.beginPath();
          g.arc(u.x, u.y, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * mem.progress, false);
          g.strokePath();

          this.beams.push({
            x1: u.x,
            y1: u.y,
            x2: untrainedTarget.x,
            y2: untrainedTarget.y,
            color: meta.colorNum,
            width: 2,
            life: 0.05,
            maxLife: 0.05,
          });

          if (mem.progress >= 1 && !mem.trained) {
            mem.trained = true;
            this.score += 150;
            this.ui?.showToast(
              `ANTIGEN IDENTIFIED! ${meta.label} Memory B-Cells unlocked — firing custom antibodies!`,
              'swarm',
              3600
            );
            this.launchMemorySwarm(shape);
          }
        }
      }

      u.cooldown -= dt * feverBoost;
      if (u.cooldown > 0) continue;

      const cfg = UNIT_CONFIGS[u.type];
      const baseDmg = this.getUnitDamage(u);
      u.cooldown = 1 / (cfg.fireRate * (1 + (u.level - 1) * 0.14));

      if (u.type === 'macrophage') {
        // Gobbling engulf strike with short cleave!
        const mult = target.kind === 'bacteria' ? 2.2 : 1.0;
        this.damagePathogen(target, baseDmg * mult, u);
        // Secondary cleave on adjacent bacteria
        for (const other of inRange) {
          if (other.id !== target.id && !other.dead && Phaser.Math.Distance.Between(target.x, target.y, other.x, other.y) <= 44) {
            this.damagePathogen(other, baseDmg * 0.5, u);
          }
        }
        this.beams.push({
          x1: u.x,
          y1: u.y,
          x2: target.x,
          y2: target.y,
          color: 0x38bdf8,
          width: 7,
          life: 0.14,
          maxLife: 0.14,
        });
        this.ringBursts.push({
          x: target.x,
          y: target.y,
          radius: 6,
          maxRadius: 30,
          color: 0x7dd3fc,
          life: 0.22,
          maxLife: 0.22,
        });
        this.audio?.play('engulf', 120);
      } else if (u.type === 'bcell') {
        const isTrained = this.memory[target.antigen].trained;
        this.spawnProjectile({
          x: u.x,
          y: u.y,
          angle: angleToTarget,
          speed: isTrained ? 410 : 280,
          damage: isTrained ? baseDmg * 2.5 : baseDmg * 0.65,
          targetId: target.id,
          kind: isTrained ? 'antibody' : 'generic',
          antigen: isTrained ? target.antigen : null,
          isMemorySwarm: false,
        });
        this.audio?.play('antibody', 110);
      } else if (u.type === 'tcell') {
        // Cytolytic beam — shreds mutating viruses & disrupts their mutation surge!
        const isVirus = target.kind === 'virus' || target.kind === 'boss_virus';
        const mult = isVirus ? 2.5 : 0.9;
        if (isVirus) {
          target.mutationDisruptedTimer = 3.0;
        }
        this.damagePathogen(target, baseDmg * mult, u);
        this.beams.push({
          x1: u.x,
          y1: u.y,
          x2: target.x,
          y2: target.y,
          color: 0xe879f9,
          width: 4.5,
          life: 0.13,
          maxLife: 0.13,
        });
        this.ringBursts.push({
          x: target.x,
          y: target.y,
          radius: 5,
          maxRadius: 24,
          color: 0xf0abfc,
          life: 0.18,
          maxLife: 0.18,
        });
        this.audio?.play('tcell', 100);
      }
    }
  }

  private stepLymphDrones(dt: number): void {
    for (const d of this.lymphDrones) {
      d.life -= dt;
      d.angle += dt * 3.2;
      d.x = d.centerX + Math.cos(d.angle) * d.orbitRadius;
      d.y = d.centerY + Math.sin(d.angle) * d.orbitRadius;
      d.sprite.setPosition(d.x, d.y);
      d.sprite.setRotation(d.angle);

      d.fireCd -= dt;
      if (d.fireCd <= 0) {
        const tgt = this.pathogens.find(
          (p) => !p.dead && Phaser.Math.Distance.Between(d.x, d.y, p.x, p.y) <= 175
        );
        if (tgt) {
          d.fireCd = 0.42;
          this.spawnProjectile({
            x: d.x,
            y: d.y,
            angle: Math.atan2(tgt.y - d.y, tgt.x - d.x),
            speed: 420,
            damage: 26,
            targetId: tgt.id,
            kind: 'lymph',
            antigen: null,
            isMemorySwarm: false,
          });
        }
      }
    }

    for (const d of this.lymphDrones) {
      if (d.life <= 0) d.sprite.destroy();
    }
    this.lymphDrones = this.lymphDrones.filter((d) => d.life > 0);
  }

  private spawnProjectile(opts: {
    x: number;
    y: number;
    angle: number;
    speed: number;
    damage: number;
    targetId: string | null;
    kind: 'antibody' | 'generic' | 'lymph';
    antigen: AntigenShape | null;
    isMemorySwarm: boolean;
  }): void {
    const gfx = this.add.graphics().setDepth(20);
    this.projectiles.push({
      x: opts.x,
      y: opts.y,
      vx: Math.cos(opts.angle) * opts.speed,
      vy: Math.sin(opts.angle) * opts.speed,
      speed: opts.speed,
      damage: opts.damage,
      targetId: opts.targetId,
      kind: opts.kind,
      antigen: opts.antigen,
      isMemorySwarm: opts.isMemorySwarm,
      life: 2.4,
      gfx,
    });
  }

  private stepProjectiles(dt: number): void {
    for (const pr of this.projectiles) {
      pr.life -= dt;
      let target = pr.targetId ? this.pathogens.find((p) => p.id === pr.targetId && !p.dead) : null;

      // Retarget matching antigen for homing antibodies
      if (!target && pr.kind === 'antibody' && pr.antigen) {
        target = this.pathogens.find((p) => !p.dead && p.antigen === pr.antigen) ?? null;
        pr.targetId = target?.id ?? null;
      }

      if (target) {
        const dx = target.x - pr.x;
        const dy = target.y - pr.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 20) {
          this.damagePathogen(target, pr.damage, null);
          this.ringBursts.push({
            x: target.x,
            y: target.y,
            radius: 4,
            maxRadius: pr.isMemorySwarm ? 26 : 18,
            color: pr.antigen ? ANTIGEN_META[pr.antigen].colorNum : 0x5eead4,
            life: 0.2,
            maxLife: 0.2,
          });
          pr.life = 0;
          continue;
        }
        const desiredVx = (dx / dist) * pr.speed;
        const desiredVy = (dy / dist) * pr.speed;
        const turn = Math.min(1, dt * 11);
        pr.vx += (desiredVx - pr.vx) * turn;
        pr.vy += (desiredVy - pr.vy) * turn;
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      // Render Y-shaped custom lock-and-key antibody or bolt
      const g = pr.gfx;
      g.clear();
      const ang = Math.atan2(pr.vy, pr.vx);
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);

      if (pr.kind === 'antibody' && pr.antigen) {
        const col = ANTIGEN_META[pr.antigen].colorNum;
        // Y-shaped antibody stem + forks
        g.lineStyle(2.8, pr.isMemorySwarm ? 0xfde68a : 0xffffff, 0.95);
        g.beginPath();
        g.moveTo(pr.x - cos * 9, pr.y - sin * 9);
        g.lineTo(pr.x, pr.y);
        g.moveTo(pr.x, pr.y);
        g.lineTo(pr.x + cos * 7 - sin * 6, pr.y + sin * 7 + cos * 6);
        g.moveTo(pr.x, pr.y);
        g.lineTo(pr.x + cos * 7 + sin * 6, pr.y + sin * 7 - cos * 6);
        g.strokePath();
        // Matching geometric antigen lock tip
        this.drawAntigenShape(g, pr.antigen, pr.x + cos * 9, pr.y + sin * 9, 4.5, col);
      } else {
        const col = pr.kind === 'lymph' ? 0xe879f9 : 0x99f6e4;
        g.fillStyle(col, 0.92);
        g.fillCircle(pr.x, pr.y, 4.5);
      }
    }

    for (const pr of this.projectiles) {
      if (pr.life <= 0) pr.gfx.destroy();
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0);
  }

  private damagePathogen(p: PathogenEntity, rawDmg: number, attacker: PlacedUnitState | null): void {
    if (p.dead) return;
    const mult = p.weakenTimer > 0 ? 1.35 : 1.0;
    p.hp -= rawDmg * mult;

    // Brief Phaser 4 fill flash
    p.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(65, () => {
      if (!p.dead && p.sprite?.scene) {
        p.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    });

    if (p.hp <= 0) {
      p.dead = true;
      p.sprite.destroy();
      p.badgeGfx.destroy();
      this.atp += p.rewardAtp;
      this.score += p.scoreValue;
      if (attacker) attacker.kills += 1;

      this.ringBursts.push({
        x: p.x,
        y: p.y,
        radius: 8,
        maxRadius: p.kind === 'boss_virus' ? 70 : 34,
        color: ANTIGEN_META[p.antigen].colorNum,
        life: 0.32,
        maxLife: 0.32,
      });
    }
  }

  private stepEffects(dt: number): void {
    for (const b of this.beams) b.life -= dt;
    this.beams = this.beams.filter((b) => b.life > 0);

    for (const r of this.ringBursts) {
      r.life -= dt;
      const t = 1 - Math.max(0, r.life / r.maxLife);
      r.radius = r.maxRadius * t;
    }
    this.ringBursts = this.ringBursts.filter((r) => r.life > 0);
  }

  private renderEffects(): void {
    const g = this.fxGfx;
    g.clear();

    for (const b of this.beams) {
      const a = Math.max(0, b.life / b.maxLife);
      g.lineStyle(b.width, b.color, a * 0.9);
      g.beginPath();
      g.moveTo(b.x1, b.y1);
      g.lineTo(b.x2, b.y2);
      g.strokePath();
    }

    for (const r of this.ringBursts) {
      const a = Math.max(0, r.life / r.maxLife);
      g.lineStyle(3, r.color, a * 0.85);
      g.strokeCircle(r.x, r.y, r.radius);
      g.fillStyle(r.color, a * 0.14);
      g.fillCircle(r.x, r.y, r.radius);
    }

    // Fever Surge warm thermal vignette
    const fg = this.feverOverlayGfx;
    fg.clear();
    if (this.feverRemaining > 0) {
      const pulse = 0.09 + 0.05 * Math.sin(this.simTime * 7);
      fg.fillStyle(0xf97316, pulse);
      fg.fillRect(-200, -200, WORLD_WIDTH + 400, WORLD_HEIGHT + 400);
    }
  }

  private checkWaveComplete(): void {
    if (!this.waveActive) return;
    if (this.spawnQueue.length > 0 || this.pathogens.length > 0) return;

    this.waveActive = false;
    const def = WAVES[this.wave - 1];
    this.atp += def.rewardAtp;
    this.score += 100 * this.wave;

    this.onSaveProgress?.({
      highScore: this.score,
      bestWave: this.wave,
    });

    if (this.wave >= WAVES.length) {
      this.triggerEndScreen('victory');
      return;
    }

    this.audio?.play('wave');
    this.ui?.showToast(
      `Wave ${this.wave} Cleared! +${def.rewardAtp} ATP — Upgrade cells, Vaccinate, or Launch Wave ${this.wave + 1}!`,
      'info',
      4000
    );
    this.syncHUD();
  }

  private triggerEndScreen(outcome: 'gameover' | 'victory'): void {
    this.screen = outcome;
    this.waveActive = false;
    const trainedCount = ANTIGEN_ORDER.filter((s) => this.memory[s].trained).length;

    this.onSaveProgress?.({
      highScore: this.score,
      bestWave: this.wave,
      victories: outcome === 'victory' ? 1 : 0,
    });

    const summary =
      outcome === 'victory'
        ? `You neutralized all ${WAVES.length} pathogen waves with ${this.lives}/${STARTING_HEALTH} tissue integrity, ${trainedCount}/4 Memory B-Cell strains trained, and a final score of ${this.score}!`
        : `Reached Wave ${this.wave}/${WAVES.length} with ${trainedCount}/4 Memory B-Cell strains trained and a score of ${this.score}. Tip: Place Mucus Walls in capillaries & Vaccinate early!`;

    this.ui?.setScreen(outcome, summary);
    this.syncHUD();
  }

  public getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      maxLives: STARTING_HEALTH,
      atp: this.atp,
      wave: this.wave,
      totalWaves: WAVES.length,
      waveActive: this.waveActive,
      speedMultiplier: this.speedMultiplier,
      feverRemaining: this.feverRemaining,
      trainedAntigens: ANTIGEN_ORDER.filter((s) => this.memory?.[s]?.trained),
      unitCount: this.units.size,
      barrierCount: this.barriers.size,
      pathogenCount: this.pathogens.length,
      player: { x: TISSUE_CORE_POS.x, y: TISSUE_CORE_POS.y },
    };
  }

  private syncHUD(): void {
    if (!this.ui) return;
    this.ui.updateHUD(
      this.getSnapshot(),
      this.memory,
      this.abilityCooldowns,
      this.selectedDeploy,
      this.selectedAbility
    );
    if (this.inspectedUnitId) {
      const uv = this.units.get(this.inspectedUnitId);
      if (uv) this.ui.showUnitInspector(uv.state, this.atp);
    } else if (this.inspectedBarrierId) {
      const bv = this.barriers.get(this.inspectedBarrierId);
      if (bv) this.ui.showBarrierInspector(bv.state, this.atp);
    }
  }
}

import Phaser from 'phaser';
import { BOAT_LANES, MARSH_ISLANDS, ZONE_DEFS } from '../mapData';
import {
  SHIFT_DURATION_S,
  TOOL_COSTS,
  TOTAL_SHIFTS,
  UPGRADE_CONFIGS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type ActiveEmergency,
  type EmergencyType,
  type GameStateSnapshot,
  type InvasiveType,
  type ScreenState,
  type ToolType,
  type UpgradeLevels,
  type ZoneState,
} from '../types';
import { wetlandAudio } from '../audio';
import type { WetlandUI } from '../ui';

interface TouristBoat {
  id: number;
  laneIdx: number;
  waypointIdx: number;
  x: number;
  y: number;
  speed: number;
  sprite: Phaser.GameObjects.Image;
  wakeTimer: number;
  intercepted: boolean;
}

interface DebrisJam {
  id: number;
  zoneId: string;
  x: number;
  y: number;
  health: number; // 0..100
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
}

interface SedimentPlume {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  remaining: number;
  gfx: Phaser.GameObjects.Graphics;
}

interface HoppingToad {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  targetZoneId: string;
  progress: number;
  sprite: Phaser.GameObjects.Image;
}

interface MigratoryBird {
  x: number;
  y: number;
  angle: number;
  orbitRadius: number;
  targetX: number;
  targetY: number;
  sprite: Phaser.GameObjects.Image;
}

interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  lineWidth: number;
}

interface ZoneVisuals {
  baseGlow: Phaser.GameObjects.Graphics;
  stationSprite?: Phaser.GameObjects.Image;
  crewSprite?: Phaser.GameObjects.Image;
  refugeSprite?: Phaser.GameObjects.Image;
  invasiveSprite?: Phaser.GameObjects.Image;
  statusText: Phaser.GameObjects.Text;
  labelText: Phaser.GameObjects.Text;
}

export interface SceneHooks {
  ui: WetlandUI;
  onRecordUpdate: (score: number, shift: number) => void;
  getBestScore: () => number;
}

export class WetlandScene extends Phaser.Scene {
  private hooks!: SceneHooks;

  // Core simulation state
  private screen: ScreenState = 'title';
  private paused = false;
  private score = 0;
  private grants = 120;
  private biodiversity = 86;
  private shift = 1;
  private shiftTimeLeft = SHIFT_DURATION_S;
  private patchesCleared = 0;
  private totalPatchesClearedRun = 0;
  private activeTool: ToolType = 'patrol';
  private upgrades: UpgradeLevels = { gates: 0, crew: 0, research: 0, boots: 0 };

  // World entities
  private zones: Map<string, ZoneState> = new Map();
  private zoneVisuals: Map<string, ZoneVisuals> = new Map();
  private boats: TouristBoat[] = [];
  private debrisJams: DebrisJam[] = [];
  private sedimentPlumes: SedimentPlume[] = [];
  private hoppingToads: HoppingToad[] = [];
  private migratoryBirds: MigratoryBird[] = [];
  private ripples: RippleEffect[] = [];

  // Warden player
  private wardenX = 520;
  private wardenY = 420;
  private wardenAngle = 0;
  private wardenTarget: { x: number; y: number } | null = null;
  private wardenSprite!: Phaser.GameObjects.Image;
  private wardenRing!: Phaser.GameObjects.Graphics;
  private wardenWakeTimer = 0;

  // Visual layers
  private waterTile!: Phaser.GameObjects.TileSprite;
  private pathwayGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;
  private emergencyGfx!: Phaser.GameObjects.Graphics;
  private rippleGfx!: Phaser.GameObjects.Graphics;

  // Timers & Emergency
  private activeEmergency: ActiveEmergency | null = null;
  private nextEmergencyIn = 18;
  private emergencyCountThisShift = 0;
  private nextBoatIn = 6;
  private nextInvasiveSpawnIn = 4.5;
  private nextDebrisIn = 15;
  private nextSedimentIn = 19;
  private nextId = 1;
  private simClock = 0;
  private hudSyncTimer = 0;
  private rainOffset = 0;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'WetlandScene' });
  }

  setHooks(hooks: SceneHooks): void {
    this.hooks = hooks;
  }

  preload(): void {
    this.load.image('water_tile', 'assets/backgrounds/water_tile.png');
    this.load.image('marsh_tile', 'assets/backgrounds/marsh_tile.png');
    this.load.image('warden', 'assets/sprites/warden.png');
    this.load.image('boat_station', 'assets/sprites/boat_station.png');
    this.load.image('removal_crew', 'assets/sprites/removal_crew.png');
    this.load.image('native_refuge', 'assets/sprites/native_refuge.png');
    this.load.image('invasive_mussels', 'assets/sprites/invasive_mussels.png');
    this.load.image('invasive_kudzu', 'assets/sprites/invasive_kudzu.png');
    this.load.image('invasive_toad', 'assets/sprites/invasive_toad.png');
    this.load.image('tourist_boat', 'assets/sprites/tourist_boat.png');
    this.load.image('debris_jam', 'assets/sprites/debris_jam.png');
    this.load.image('migratory_bird', 'assets/sprites/migratory_bird.png');
  }

  create(): void {
    // Reset arrays/maps for clean scene restarts
    this.zones.clear();
    this.zoneVisuals.clear();
    this.boats = [];
    this.debrisJams = [];
    this.sedimentPlumes = [];
    this.hoppingToads = [];
    this.migratoryBirds = [];
    this.ripples = [];
    this.activeEmergency = null;
    this.simClock = 0;
    this.wardenWakeTimer = 0;
    this.hudSyncTimer = 0;
    this.rainOffset = 0;

    // 1. Seamless animated Great Lakes water layer (oversized to fill wide/tall viewports edge-to-edge)
    this.waterTile = this.add.tileSprite(
      WORLD_WIDTH / 2,
      WORLD_HEIGHT / 2,
      WORLD_WIDTH + 1400,
      WORLD_HEIGHT + 900,
      'water_tile'
    );
    this.waterTile.setDepth(0);

    // 2. Bake textured marshland islands with sandy shorelines onto a reusable canvas texture
    this.bakeMarshIslandsTexture();
    const marshLayer = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'marsh_islands_layer');
    marshLayer.setDepth(2);

    // 3. Ecological pathways & subtle dock piers
    this.pathwayGfx = this.add.graphics().setDepth(4);
    this.drawPathwaysAndDocks();

    // 4. Dynamic overlays (purple invasive glows, station scan radii, placement highlights)
    this.overlayGfx = this.add.graphics().setDepth(6);
    this.rippleGfx = this.add.graphics().setDepth(14);
    this.emergencyGfx = this.add.graphics().setDepth(24);

    // 5. Initialize ecological zones & visuals
    this.initZones();

    // 6. Conservation Warden sprite
    this.wardenRing = this.add.graphics().setDepth(16);
    this.wardenSprite = this.add.image(this.wardenX, this.wardenY, 'warden');
    this.wardenSprite.setScale(0.28);
    this.wardenSprite.setDepth(18);

    // 7. Input bindings
    this.setupInput();

    // 8. Responsive camera layout
    this.updateLayout();
    this.resizeHandler = () => this.updateLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    // Seed decorative starter state behind title screen
    this.seedDemoState();
    this.hooks?.ui.setScreen(this.screen);
    this.syncHud();
  }

  private bakeMarshIslandsTexture(): void {
    if (this.textures.exists('marsh_islands_layer')) return;
    const canvasTex = this.textures.createCanvas('marsh_islands_layer', WORLD_WIDTH, WORLD_HEIGHT);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    const marshImg = this.textures.get('marsh_tile').getSourceImage() as HTMLImageElement;
    const pattern = ctx.createPattern(marshImg, 'repeat');

    const traceSmoothPoly = (pts: { x: number; y: number }[]) => {
      ctx.beginPath();
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const curr = pts[i];
        const next = pts[(i + 1) % n];
        const midX = (curr.x + next.x) / 2;
        const midY = (curr.y + next.y) / 2;
        if (i === 0) {
          const prev = pts[n - 1];
          ctx.moveTo((prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
        }
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
      }
      ctx.closePath();
    };

    for (const island of MARSH_ISLANDS) {
      // Soft shallow turquoise halo in water
      ctx.save();
      traceSmoothPoly(island.points);
      ctx.lineWidth = 34;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(116, 224, 212, 0.34)';
      ctx.stroke();

      // Warm sandy shoreline bank
      ctx.lineWidth = 18;
      ctx.strokeStyle = '#d4be8a';
      ctx.stroke();

      // Dark organic ink shoreline contour
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#2d4d3a';
      ctx.stroke();

      // Textured lush marsh fill
      ctx.clip();
      if (pattern) {
        ctx.save();
        ctx.scale(0.38, 0.38);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, WORLD_WIDTH / 0.38, WORLD_HEIGHT / 0.38);
        ctx.restore();
      } else {
        ctx.fillStyle = '#3d8b59';
        ctx.fill();
      }

      // Subtle inner sunlit edge highlight
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(148, 226, 138, 0.32)';
      ctx.stroke();
      ctx.restore();
    }

    canvasTex.refresh();
  }

  private drawPathwaysAndDocks(): void {
    const g = this.pathwayGfx;
    g.clear();

    // Draw subtle ecological corridors between connected zones
    const drawn = new Set<string>();
    for (const z of ZONE_DEFS) {
      for (const nId of z.neighbors) {
        const key = z.id < nId ? `${z.id}-${nId}` : `${nId}-${z.id}`;
        if (drawn.has(key)) continue;
        drawn.add(key);
        const nb = ZONE_DEFS.find((d) => d.id === nId);
        if (!nb) continue;
        g.lineStyle(3, 0xe8f6ec, 0.22);
        g.beginPath();
        g.moveTo(z.x, z.y);
        g.lineTo(nb.x, nb.y);
        g.strokePath();
      }
    }

    // Draw wooden checkpoint dock piers at each 'dock' zone
    for (const z of ZONE_DEFS) {
      if (z.terrain === 'dock') {
        g.fillStyle(0x8d633c, 0.92);
        g.fillRoundedRect(z.x - 36, z.y - 28, 72, 56, 8);
        g.lineStyle(3, 0x4b311a, 0.95);
        g.strokeRoundedRect(z.x - 36, z.y - 28, 72, 56, 8);
        // Plank lines
        g.lineStyle(1.5, 0x5f3e21, 0.65);
        for (let px = z.x - 24; px <= z.x + 24; px += 12) {
          g.beginPath();
          g.moveTo(px, z.y - 26);
          g.lineTo(px, z.y + 26);
          g.strokePath();
        }
      }
    }
  }

  private initZones(): void {
    for (const def of ZONE_DEFS) {
      const state: ZoneState = {
        def,
        invasiveType: null,
        population: 0,
        nativeHealth: def.initialRefuge ? 100 : 80,
        hasStation: false,
        hasCrew: false,
        hasRefuge: Boolean(def.initialRefuge),
        birdRushTarget: false,
        birdRushTimer: 0,
        spreadCooldown: 4,
      };
      this.zones.set(def.id, state);

      const baseGlow = this.add.graphics().setDepth(7);

      const labelText = this.add
        .text(def.x, def.y + def.radius + 8, def.name, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: '#eef8f0',
          stroke: '#0d2626',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(15);

      const statusText = this.add
        .text(def.x, def.y - def.radius - 10, '', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: '#ffe57f',
          stroke: '#1c0c29',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(21);

      const vis: ZoneVisuals = { baseGlow, statusText, labelText };
      if (state.hasRefuge) {
        vis.refugeSprite = this.add
          .image(def.x, def.y, 'native_refuge')
          .setScale(0.32)
          .setDepth(8);
      }
      this.zoneVisuals.set(def.id, vis);
    }
  }

  private seedDemoState(): void {
    // Show a lively wetland preview on the title screen
    this.infectZone('dock_nw', 'mussels', 38);
    this.infectZone('shore_s', 'kudzu', 42);
    this.infectZone('water_c', 'mussels', 28);
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      };

      this.input.keyboard.on('keydown-ONE', () => this.selectTool('patrol'));
      this.input.keyboard.on('keydown-TWO', () => this.selectTool('station'));
      this.input.keyboard.on('keydown-THREE', () => this.selectTool('crew'));
      this.input.keyboard.on('keydown-FOUR', () => this.selectTool('refuge'));
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      wetlandAudio.unlockAndStartBgm();
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.handleMapClick(worldPt.x, worldPt.y);
    });
  }

  private updateLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const cam = this.cameras.main;
    if (!cam) return;

    // Reserve breathing room for top HUD and bottom tool dock
    const usableH = Math.max(220, h - 110);
    const usableW = Math.max(320, w - 16);
    const zoom = Math.min(usableW / WORLD_WIDTH, usableH / WORLD_HEIGHT);
    cam.setZoom(Math.max(0.32, zoom));
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 4);
  }

  // ---- Public API called by UI & window.game ----

  startNewGame(): void {
    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.grants = 120;
    this.biodiversity = 88;
    this.shift = 1;
    this.shiftTimeLeft = SHIFT_DURATION_S;
    this.patchesCleared = 0;
    this.totalPatchesClearedRun = 0;
    this.activeTool = 'patrol';
    this.upgrades = { gates: 0, crew: 0, research: 0, boots: 0 };
    this.wardenX = 520;
    this.wardenY = 420;
    this.wardenTarget = null;
    this.activeEmergency = null;
    this.emergencyCountThisShift = 0;
    this.nextEmergencyIn = 15;
    this.nextBoatIn = 5;
    this.nextInvasiveSpawnIn = 4;
    this.nextDebrisIn = 14;
    this.nextSedimentIn = 18;

    this.clearDynamicEntities();
    this.resetZonesForNewRun();

    // Start Shift 1 with two manageable starter invasive patches so action starts immediately
    this.infectZone('dock_nw', 'mussels', 30);
    this.infectZone('shore_s', 'kudzu', 28);

    this.hooks?.ui.setScreen('playing');
    this.syncHud();
  }

  startNextShift(): void {
    this.shift += 1;
    this.screen = 'playing';
    this.paused = false;
    this.shiftTimeLeft = SHIFT_DURATION_S;
    this.patchesCleared = 0;
    this.activeEmergency = null;
    this.emergencyCountThisShift = 0;
    this.nextEmergencyIn = Math.max(10, 15 - this.shift * 1.2);
    this.nextBoatIn = Math.max(3.5, 6 - this.shift * 0.5);
    this.nextInvasiveSpawnIn = Math.max(3.2, 5.2 - this.shift * 0.4);
    this.nextDebrisIn = 12;
    this.nextSedimentIn = 14;

    // Clear leftover boats/birds/plumes between shifts while keeping player's deployed stations/crews/refuges!
    for (const b of this.boats) b.sprite.destroy();
    this.boats = [];
    for (const bird of this.migratoryBirds) bird.sprite.destroy();
    this.migratoryBirds = [];
    for (const p of this.sedimentPlumes) p.gfx.destroy();
    this.sedimentPlumes = [];
    for (const z of this.zones.values()) {
      z.birdRushTarget = false;
      z.birdRushTimer = 0;
    }

    // Spawn 2 initial threats for the new shift
    const starterCount = Math.min(3, 1 + Math.floor(this.shift / 2));
    for (let i = 0; i < starterCount; i++) {
      this.spawnRandomInvasive();
    }

    this.hooks?.ui.setScreen('playing');
    this.syncHud();
  }

  selectTool(tool: ToolType): void {
    this.activeTool = tool;
    this.syncHud();
  }

  buyUpgrade(key: keyof UpgradeLevels): void {
    const cfg = UPGRADE_CONFIGS.find((c) => c.key === key);
    if (!cfg) return;
    const lvl = this.upgrades[key];
    if (lvl >= cfg.maxLevel) return;
    const cost = cfg.baseCost + lvl * cfg.costStep;
    if (this.grants < cost) return;

    this.grants -= cost;
    this.upgrades[key] = lvl + 1;
    this.hooks?.ui.renderUpgradeShop({
      completedShift: this.shift,
      grants: this.grants,
      biodiversity: this.biodiversity,
      patchesCleared: this.patchesCleared,
      upgrades: this.upgrades,
    });
  }

  setPaused(p: boolean): void {
    this.paused = p;
  }

  getStateSnapshot(): GameStateSnapshot {
    let invasiveCount = 0;
    for (const z of this.zones.values()) {
      if (z.invasiveType && z.population > 0) invasiveCount++;
    }
    return {
      screen: this.screen,
      score: Math.floor(this.score),
      lives: Math.max(0, Math.ceil(this.biodiversity / 20)),
      biodiversity: Math.round(this.biodiversity),
      grants: Math.floor(this.grants),
      shift: this.shift,
      shiftTimeLeft: Math.max(0, Math.round(this.shiftTimeLeft)),
      patchesCleared: this.totalPatchesClearedRun,
      invasiveCount,
      activeTool: this.activeTool,
      activeEmergency: this.activeEmergency?.type ?? null,
      player: { x: Math.round(this.wardenX), y: Math.round(this.wardenY) },
    };
  }

  sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  // ---- Internal Setup & Reset ----

  private clearDynamicEntities(): void {
    for (const b of this.boats) b.sprite.destroy();
    this.boats = [];
    for (const d of this.debrisJams) {
      d.sprite.destroy();
      d.ring.destroy();
    }
    this.debrisJams = [];
    for (const p of this.sedimentPlumes) p.gfx.destroy();
    this.sedimentPlumes = [];
    for (const t of this.hoppingToads) t.sprite.destroy();
    this.hoppingToads = [];
    for (const bird of this.migratoryBirds) bird.sprite.destroy();
    this.migratoryBirds = [];
    this.ripples = [];
  }

  private resetZonesForNewRun(): void {
    for (const [id, z] of this.zones.entries()) {
      z.invasiveType = null;
      z.population = 0;
      z.nativeHealth = z.def.initialRefuge ? 100 : 80;
      z.hasStation = false;
      z.hasCrew = false;
      z.hasRefuge = Boolean(z.def.initialRefuge);
      z.birdRushTarget = false;
      z.birdRushTimer = 0;
      z.spreadCooldown = 4;

      const vis = this.zoneVisuals.get(id)!;
      vis.stationSprite?.destroy();
      vis.stationSprite = undefined;
      vis.crewSprite?.destroy();
      vis.crewSprite = undefined;
      vis.invasiveSprite?.destroy();
      vis.invasiveSprite = undefined;
      vis.refugeSprite?.destroy();
      vis.refugeSprite = undefined;
      if (z.hasRefuge) {
        vis.refugeSprite = this.add
          .image(z.def.x, z.def.y, 'native_refuge')
          .setScale(0.32)
          .setDepth(8);
      }
      vis.statusText.setText('');
    }
  }

  // ---- Map Click & Placement Logic ----

  private handleMapClick(wx: number, wy: number): void {
    const clampedX = Phaser.Math.Clamp(wx, 45, WORLD_WIDTH - 45);
    const clampedY = Phaser.Math.Clamp(wy, 45, WORLD_HEIGHT - 45);

    // Check if clicking a speeding tourist boat directly in patrol mode
    if (this.activeTool === 'patrol') {
      for (const boat of this.boats) {
        if (!boat.intercepted && Phaser.Math.Distance.Between(clampedX, clampedY, boat.x, boat.y) < 58) {
          if (Phaser.Math.Distance.Between(this.wardenX, this.wardenY, boat.x, boat.y) < 190) {
            this.interceptBoat(boat, 'WARDEN INTERCEPT!');
          } else {
            this.wardenTarget = { x: boat.x, y: boat.y };
          }
          return;
        }
      }
    }

    // Find closest zone within click radius
    let clickedZone: ZoneState | null = null;
    let bestDist = 72;
    for (const z of this.zones.values()) {
      const d = Phaser.Math.Distance.Between(clampedX, clampedY, z.def.x, z.def.y);
      if (d < bestDist) {
        bestDist = d;
        clickedZone = z;
      }
    }

    if (this.activeTool !== 'patrol' && clickedZone) {
      if (this.tryDeployTool(clickedZone, this.activeTool)) {
        // Auto-return to patrol mode after placing for smooth flow
        this.activeTool = 'patrol';
        this.syncHud();
        return;
      }
    }

    // Otherwise move warden to clicked location (and if clicking a zone/debris nearby, immediately interact!)
    this.wardenTarget = { x: clampedX, y: clampedY };

    if (clickedZone && Phaser.Math.Distance.Between(this.wardenX, this.wardenY, clickedZone.def.x, clickedZone.def.y) < 130) {
      this.performManualClearPulse(clickedZone);
    }
  }

  private tryDeployTool(zone: ZoneState, tool: ToolType): boolean {
    const cost = TOOL_COSTS[tool];
    if (this.grants < cost) {
      this.spawnFloatingText(zone.def.x, zone.def.y - 24, 'Need More Grants!', '#ff8080');
      return false;
    }

    const vis = this.zoneVisuals.get(zone.def.id)!;

    if (tool === 'station') {
      if (zone.def.terrain !== 'dock') {
        this.spawnFloatingText(zone.def.x, zone.def.y - 24, 'Deploy at Docks Only!', '#ffd166');
        return false;
      }
      if (zone.hasStation) {
        this.spawnFloatingText(zone.def.x, zone.def.y - 24, 'Station Already Built', '#ffd166');
        return false;
      }
      this.grants -= cost;
      zone.hasStation = true;
      vis.stationSprite = this.add
        .image(zone.def.x, zone.def.y, 'boat_station')
        .setScale(0.32)
        .setDepth(10);
      wetlandAudio.playSfx('deploy_station');
      this.spawnRipple(zone.def.x, zone.def.y, 95, 0x34c3c9);
      this.spawnFloatingText(zone.def.x, zone.def.y - 34, 'HULL STATION ONLINE!', '#6df0ff');
      this.score += 35;
      return true;
    }

    if (tool === 'crew') {
      if (zone.hasCrew) {
        this.spawnFloatingText(zone.def.x, zone.def.y - 24, 'Crew Already Here', '#ffd166');
        return false;
      }
      this.grants -= cost;
      zone.hasCrew = true;
      vis.crewSprite = this.add
        .image(zone.def.x + 18, zone.def.y + 12, 'removal_crew')
        .setScale(0.26)
        .setDepth(10);
      wetlandAudio.playSfx('deploy_station');
      this.spawnRipple(zone.def.x, zone.def.y, 85, 0x76e88c);
      this.spawnFloatingText(zone.def.x, zone.def.y - 34, 'REMOVAL CREW DEPLOYED!', '#8ef5a8');
      this.score += 35;
      return true;
    }

    if (tool === 'refuge') {
      if (zone.def.terrain === 'water' || zone.def.terrain === 'dock') {
        this.spawnFloatingText(zone.def.x, zone.def.y - 24, 'Restore Marsh / Shore Only!', '#ffd166');
        return false;
      }
      if (zone.population > 15) {
        this.spawnFloatingText(zone.def.x, zone.def.y - 24, 'Clear Invasives First!', '#e68aff');
        return false;
      }
      if (zone.hasRefuge && zone.nativeHealth >= 98) {
        this.spawnFloatingText(zone.def.x, zone.def.y - 24, 'Refuge Already Thriving!', '#8ef5a8');
        return false;
      }
      this.grants -= cost;
      zone.hasRefuge = true;
      zone.nativeHealth = 100;
      zone.invasiveType = null;
      zone.population = 0;
      vis.invasiveSprite?.destroy();
      vis.invasiveSprite = undefined;
      if (!vis.refugeSprite) {
        vis.refugeSprite = this.add
          .image(zone.def.x, zone.def.y, 'native_refuge')
          .setScale(0.34)
          .setDepth(8);
      }
      wetlandAudio.playSfx('water_ripple');
      wetlandAudio.playSfx('ranger_cheer', { volume: 0.65 });
      this.spawnSproutBurst(zone.def.x, zone.def.y);
      this.spawnRipple(zone.def.x, zone.def.y, 115, 0x44d67c);
      this.spawnRipple(zone.def.x, zone.def.y, 85, 0x4fc3f7);
      this.spawnFloatingText(zone.def.x, zone.def.y - 36, 'NATIVE REFUGE RESTORED! +BIO', '#6ef09c');
      this.score += 60;
      return true;
    }

    return false;
  }

  // ---- Main Phaser Update Loop ----

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    if (!this.waterTile) return;
    this.simClock += dt;

    // Gently scroll Great Lakes water ripples even on title screen
    this.waterTile.tilePositionX += dt * 14;
    this.waterTile.tilePositionY += dt * 5;

    if (this.screen === 'title') {
      this.updateRipples(dt);
      this.renderWorldOverlays();
      return;
    }

    if (this.screen !== 'playing' || this.paused) {
      this.updateRipples(dt);
      return;
    }

    // 1. Shift timer
    this.shiftTimeLeft -= dt;
    if (this.shiftTimeLeft <= 0) {
      this.completeShift();
      return;
    }

    // 2. Update warden movement & manual interactions
    this.updateWarden(dt);

    // 3. Update ecological J-curve growth, spreads, crews & stations
    this.updateZones(dt);

    // 4. Update environmental emergencies
    this.updateEmergencies(dt);

    // 5. Update patrol hazards (boats, debris jams, sediment plumes, hopping toads)
    this.updateBoats(dt);
    this.updateDebrisJams(dt);
    this.updateSedimentPlumes(dt);
    this.updateHoppingToads(dt);
    this.updateMigratoryBirds(dt);

    // 6. Periodic invasive outbreak spawning
    this.nextInvasiveSpawnIn -= dt;
    if (this.nextInvasiveSpawnIn <= 0) {
      this.spawnRandomInvasive();
      this.nextInvasiveSpawnIn = Math.max(5.5, 11.5 - this.shift * 1.15);
    }

    // 7. Recompute Biodiversity Index & passive conservation stipend
    this.recomputeBiodiversity(dt);
    this.grants += dt * (2.2 + this.shift * 0.25);

    if (this.biodiversity <= 0.5) {
      this.triggerGameOver();
      return;
    }

    // 8. Visual FX & HUD sync
    this.updateRipples(dt);
    this.renderWorldOverlays();
    this.renderEmergencyFX(dt);

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.syncHud();
    }
  }

  private updateWarden(dt: number): void {
    let vx = 0;
    let vy = 0;

    if (this.cursors?.left.isDown || this.wasd?.A.isDown) vx -= 1;
    if (this.cursors?.right.isDown || this.wasd?.D.isDown) vx += 1;
    if (this.cursors?.up.isDown || this.wasd?.W.isDown) vy -= 1;
    if (this.cursors?.down.isDown || this.wasd?.S.isDown) vy += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads) {
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[0]) > 0.2) vx += pad.axes[0];
        if (Math.abs(pad.axes[1]) > 0.2) vy += pad.axes[1];
      }
    }

    if (vx !== 0 || vy !== 0) {
      this.wardenTarget = null;
    } else if (this.wardenTarget) {
      const dx = this.wardenTarget.x - this.wardenX;
      const dy = this.wardenTarget.y - this.wardenY;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        vx = dx / dist;
        vy = dy / dist;
      } else {
        this.wardenTarget = null;
      }
    }

    // Check murky sediment plume slowdown
    let speedMult = 1 + this.upgrades.boots * 0.18;
    const inSediment = this.sedimentPlumes.some(
      (p) => Phaser.Math.Distance.Between(this.wardenX, this.wardenY, p.x, p.y) < p.radius
    );
    if (inSediment) {
      const penalty = Math.max(0.15, 0.45 - this.upgrades.boots * 0.1);
      speedMult *= 1 - penalty;
    }

    const baseSpeed = 255;
    const mag = Math.hypot(vx, vy);
    if (mag > 0.01) {
      const nx = vx / Math.max(1, mag);
      const ny = vy / Math.max(1, mag);
      this.wardenX = Phaser.Math.Clamp(this.wardenX + nx * baseSpeed * speedMult * dt, 36, WORLD_WIDTH - 36);
      this.wardenY = Phaser.Math.Clamp(this.wardenY + ny * baseSpeed * speedMult * dt, 36, WORLD_HEIGHT - 36);
      this.wardenAngle = Math.atan2(ny, nx) + Math.PI / 2;

      this.wardenWakeTimer += dt;
      if (this.wardenWakeTimer >= 0.22) {
        this.wardenWakeTimer = 0;
        this.spawnRipple(this.wardenX, this.wardenY, 24, 0xb8f2ff, 1.5);
      }
    }

    this.wardenSprite.setPosition(this.wardenX, this.wardenY);
    this.wardenSprite.setRotation(this.wardenAngle);

    // Auto-interact with nearby invasive patches, debris jams, and speeding tourist boats
    const clearPower = (42 + this.upgrades.crew * 15) * dt;
    const actionKeyHeld = this.wasd?.SPACE.isDown || this.wasd?.E.isDown;
    const bonusMult = actionKeyHeld ? 1.35 : 1.0;

    for (const z of this.zones.values()) {
      const dist = Phaser.Math.Distance.Between(this.wardenX, this.wardenY, z.def.x, z.def.y);
      if (dist < z.def.radius + 42) {
        if (z.invasiveType && z.population > 0) {
          this.reduceInvasivePopulation(z, clearPower * bonusMult, true);
        }
      }
    }

    for (const jam of this.debrisJams) {
      const dist = Phaser.Math.Distance.Between(this.wardenX, this.wardenY, jam.x, jam.y);
      if (dist < 85) {
        jam.health -= (58 + this.upgrades.crew * 14) * bonusMult * dt;
      }
    }

    for (const boat of this.boats) {
      if (!boat.intercepted && Phaser.Math.Distance.Between(this.wardenX, this.wardenY, boat.x, boat.y) < 88) {
        this.interceptBoat(boat, 'WARDEN INTERCEPT!');
      }
    }

    // Draw warden patrol aura ring
    this.wardenRing.clear();
    this.wardenRing.lineStyle(2.5, inSediment ? 0xd4a359 : 0x6df0b0, 0.72);
    this.wardenRing.strokeCircle(this.wardenX, this.wardenY, 34);
    if (this.wardenTarget) {
      this.wardenRing.lineStyle(2, 0xf6c953, 0.55);
      this.wardenRing.strokeCircle(this.wardenTarget.x, this.wardenTarget.y, 12);
    }
  }

  private performManualClearPulse(zone: ZoneState): void {
    if (zone.invasiveType && zone.population > 0) {
      const burst = 14 + this.upgrades.crew * 5;
      this.reduceInvasivePopulation(zone, burst, true);
      this.spawnRipple(zone.def.x, zone.def.y, 48, 0x6ef09c, 2.5);
    }
  }

  private updateZones(dt: number): void {
    const floodMult = this.activeEmergency?.type === 'flood' ? 2.15 : 1.0;
    const algalBlinded = this.activeEmergency?.type === 'algal';
    const researchMult = Math.max(0.45, 1 - this.upgrades.research * 0.18);
    const shiftGrowthMult = 1 + (this.shift - 1) * 0.14;

    for (const z of this.zones.values()) {
      const vis = this.zoneVisuals.get(z.def.id)!;
      const blockedByDebris = this.debrisJams.some((j) => j.zoneId === z.def.id);

      // 1. Exponential J-curve growth when invasive is present
      if (z.invasiveType && z.population > 0) {
        const refugeResist = z.hasRefuge ? 0.62 : 1.0;
        const speciesRate =
          z.invasiveType === 'mussels' ? 0.088 : z.invasiveType === 'kudzu' ? 0.078 : 0.072;

        // Exponential J-curve: small patches grow slowly, large patches surge dramatically!
        const jFactor = 1 + z.population / 36;
        const growth =
          Math.max(1.4, z.population * speciesRate * jFactor) *
          floodMult *
          researchMult *
          refugeResist *
          shiftGrowthMult *
          dt;

        z.population = Math.min(100, z.population + growth);

        // Invasive crowds out native biodiversity
        z.nativeHealth = Math.max(0, z.nativeHealth - (z.population / 100) * 6.5 * dt);

        // Spread to adjacent zones once population surges past threshold
        if (z.population >= 62) {
          z.spreadCooldown -= dt * floodMult;
          if (z.spreadCooldown <= 0) {
            z.spreadCooldown = Math.max(3.5, 6.5 - this.shift * 0.5);
            this.spreadFromZone(z);
          }
        }

        // Update invasive sprite scale smoothly with J-curve population
        if (vis.invasiveSprite) {
          const s = 0.16 + (z.population / 100) * 0.28;
          vis.invasiveSprite.setScale(s);
          if (z.invasiveType === 'toad') {
            vis.invasiveSprite.y = z.def.y + Math.sin(this.simClock * 7 + z.def.x) * 4;
          }
        }
        vis.statusText.setText(`${Math.round(z.population)}%`);
        vis.statusText.setColor(z.population >= 65 ? '#ff79c6' : '#f6d55c');
      } else {
        // Recover native health slowly when clear (faster with a Native Refuge)
        const regen = z.hasRefuge ? 5.5 : 1.6;
        z.nativeHealth = Math.min(100, z.nativeHealth + regen * dt);
        vis.statusText.setText(z.birdRushTarget ? 'PROTECT!' : '');
        if (z.birdRushTarget) vis.statusText.setColor('#6ef09c');
      }

      // 2. Physical Removal Crew automated clearing (works on own zone + adjacent patches)
      if (z.hasCrew) {
        const crewPower = (16 + this.upgrades.crew * 6.5) * dt;
        if (z.invasiveType && z.population > 0) {
          this.reduceInvasivePopulation(z, crewPower, false);
        } else {
          for (const nbId of z.def.neighbors) {
            const nb = this.zones.get(nbId);
            if (nb && nb.invasiveType && nb.population > 0) {
              this.reduceInvasivePopulation(nb, crewPower * 0.65, false);
              break;
            }
          }
        }
      }

      // 3. Boat-Hull Inspection Station (scrubs mussels at dock & intercepts boats unless blinded by Algal Bloom or blocked by Debris)
      if (z.hasStation && !algalBlinded && !blockedByDebris) {
        const scanRadius = 155 * (1 + this.upgrades.gates * 0.25);
        if (z.invasiveType === 'mussels' && z.population > 0) {
          this.reduceInvasivePopulation(z, (22 + this.upgrades.gates * 8) * dt, false);
        }
        for (const boat of this.boats) {
          if (!boat.intercepted && Phaser.Math.Distance.Between(z.def.x, z.def.y, boat.x, boat.y) <= scanRadius) {
            this.interceptBoat(boat, 'HULL GATE INSPECTED!');
          }
        }
      }

      // 4. Migratory Bird Rush target timer
      if (z.birdRushTarget) {
        if (z.invasiveType && z.population > 20) {
          // Being invaded during bird rush pauses bonus progress
        } else {
          z.birdRushTimer -= dt;
          if (z.birdRushTimer <= 0) {
            z.birdRushTarget = false;
            this.grants += 80;
            this.score += 150;
            this.biodiversity = Math.min(100, this.biodiversity + 9);
            wetlandAudio.playSfx('ranger_cheer');
            wetlandAudio.playSfx('upgrade_fanfare', { volume: 0.6 });
            this.spawnSproutBurst(z.def.x, z.def.y);
            this.spawnRipple(z.def.x, z.def.y, 130, 0x6ef09c);
            this.spawnFloatingText(z.def.x, z.def.y - 40, 'BIRD RUSH SAVED! +80 GRANTS', '#6ef09c');
          }
        }
      }
    }
  }

  private reduceInvasivePopulation(zone: ZoneState, amount: number, byWarden: boolean): void {
    if (!zone.invasiveType || zone.population <= 0) return;
    zone.population = Math.max(0, zone.population - amount);

    if (zone.population <= 0) {
      zone.invasiveType = null;
      const vis = this.zoneVisuals.get(zone.def.id)!;
      vis.invasiveSprite?.destroy();
      vis.invasiveSprite = undefined;

      this.patchesCleared += 1;
      this.totalPatchesClearedRun += 1;
      const reward = byWarden ? 24 : 16;
      this.grants += reward;
      this.score += byWarden ? 45 : 30;
      zone.nativeHealth = Math.min(100, zone.nativeHealth + 18);

      // Vibrant green sprout flash + gentle blue water ripple + chimes & ranger cheer
      this.spawnSproutBurst(zone.def.x, zone.def.y);
      this.spawnRipple(zone.def.x, zone.def.y, 95, 0x44d67c, 3.5);
      this.spawnRipple(zone.def.x, zone.def.y, 72, 0x4fc3f7, 2.5);
      wetlandAudio.playSfx('clear_chime');
      if (this.patchesCleared % 3 === 0) {
        wetlandAudio.playSfx('ranger_cheer', { volume: 0.62 });
      } else {
        wetlandAudio.playSfx('water_ripple', { volume: 0.55 });
      }
      this.spawnFloatingText(zone.def.x, zone.def.y - 28, `CLEARED! +${reward}G`, '#6ef09c');
    }
  }

  private infectZone(zoneId: string, type: InvasiveType, initialPop: number): void {
    const z = this.zones.get(zoneId);
    if (!z) return;
    if (z.invasiveType) {
      z.population = Math.min(100, z.population + initialPop * 0.5);
      return;
    }
    z.invasiveType = type;
    z.population = Math.min(100, initialPop);
    const spriteKey =
      type === 'mussels' ? 'invasive_mussels' : type === 'kudzu' ? 'invasive_kudzu' : 'invasive_toad';
    const vis = this.zoneVisuals.get(zoneId)!;
    vis.invasiveSprite?.destroy();
    vis.invasiveSprite = this.add
      .image(z.def.x, z.def.y, spriteKey)
      .setScale(0.2)
      .setDepth(11);
  }

  private spreadFromZone(source: ZoneState): void {
    if (!source.invasiveType) return;
    const candidates = source.def.neighbors
      .map((id) => this.zones.get(id))
      .filter((n): n is ZoneState => Boolean(n && !n.invasiveType));

    if (candidates.length === 0) return;

    // Filter by species ecological niche preference when possible
    let preferred = candidates;
    if (source.invasiveType === 'mussels') {
      const waterPref = candidates.filter((c) => c.def.terrain === 'water' || c.def.terrain === 'dock');
      if (waterPref.length > 0) preferred = waterPref;
    } else if (source.invasiveType === 'kudzu') {
      const landPref = candidates.filter((c) => c.def.terrain === 'marsh' || c.def.terrain === 'shore');
      if (landPref.length > 0) preferred = landPref;
    }

    const target = preferred[Math.floor(Math.random() * preferred.length)];
    if (source.invasiveType === 'toad') {
      // Launch a visible hopping cane toad toward the target zone!
      const sprite = this.add.image(source.def.x, source.def.y, 'invasive_toad').setScale(0.22).setDepth(17);
      this.hoppingToads.push({
        x: source.def.x,
        y: source.def.y,
        startX: source.def.x,
        startY: source.def.y,
        targetX: target.def.x,
        targetY: target.def.y,
        targetZoneId: target.def.id,
        progress: 0,
        sprite,
      });
    } else {
      this.infectZone(target.def.id, source.invasiveType, 22);
      this.spawnRipple(target.def.x, target.def.y, 68, 0xb855e8, 2.5);
    }
  }

  private spawnRandomInvasive(): void {
    const clearZones = Array.from(this.zones.values()).filter((z) => !z.invasiveType);
    if (clearZones.length === 0) return;

    // Bias spawns toward docks/waterways/shorelines first
    const borderZones = clearZones.filter((z) => z.def.terrain !== 'marsh');
    const pool = borderZones.length > 0 ? borderZones : clearZones;
    const pick = pool[Math.floor(Math.random() * pool.length)];

    let species: InvasiveType = 'kudzu';
    if (pick.def.terrain === 'dock' || pick.def.terrain === 'water') {
      species = 'mussels';
    } else if (pick.def.terrain === 'shore') {
      species = Math.random() < 0.55 ? 'toad' : 'kudzu';
    } else {
      species = Math.random() < 0.7 ? 'kudzu' : 'toad';
    }

    // Active inspection stations at docks block random mussel colonization
    if (
      species === 'mussels' &&
      pick.hasStation &&
      this.activeEmergency?.type !== 'algal' &&
      !this.debrisJams.some((j) => j.zoneId === pick.def.id)
    ) {
      this.spawnRipple(pick.def.x, pick.def.y, 70, 0x34c3c9);
      this.spawnFloatingText(pick.def.x, pick.def.y - 24, 'MUSSELS BLOCKED!', '#6df0ff');
      return;
    }

    this.infectZone(pick.def.id, species, 24 + this.shift * 2);
    this.spawnRipple(pick.def.x, pick.def.y, 62, 0xb855e8, 2.5);
  }

  // ---- Environmental Emergencies ----

  private updateEmergencies(dt: number): void {
    if (this.activeEmergency) {
      this.activeEmergency.remaining -= dt;
      if (this.activeEmergency.remaining <= 0) {
        if (this.activeEmergency.type === 'birds') {
          for (const bird of this.migratoryBirds) bird.sprite.destroy();
          this.migratoryBirds = [];
          for (const z of this.zones.values()) {
            z.birdRushTarget = false;
            z.birdRushTimer = 0;
          }
        }
        this.activeEmergency = null;
        this.nextEmergencyIn = 17;
      }
      return;
    }

    if (this.emergencyCountThisShift >= 2) return;
    this.nextEmergencyIn -= dt;
    if (this.nextEmergencyIn <= 0 && this.shiftTimeLeft > 12) {
      this.triggerRandomEmergency();
    }
  }

  private triggerRandomEmergency(): void {
    this.emergencyCountThisShift += 1;
    const types: EmergencyType[] = ['flood', 'algal', 'birds'];
    const pick = types[(this.shift + this.emergencyCountThisShift - 1) % types.length];

    wetlandAudio.playSfx('emergency_alert');

    if (pick === 'flood') {
      this.activeEmergency = {
        type: 'flood',
        title: 'SUDDEN SPRING FLOOD!',
        desc: 'High water surges! All invasive species spread 2× faster across waterways.',
        remaining: 11,
        duration: 11,
      };
    } else if (pick === 'algal') {
      this.activeEmergency = {
        type: 'algal',
        title: 'ALGAL BLOOM CRISIS!',
        desc: 'Dense algae blinds Boat-Hull Inspection Stations — manual patrol required!',
        remaining: 10,
        duration: 10,
      };
    } else {
      this.activeEmergency = {
        type: 'birds',
        title: 'MIGRATORY BIRD RUSH!',
        desc: 'Keep highlighted Native Refuges clear of invasives for +80 Grants & +Bio!',
        remaining: 12,
        duration: 12,
      };
      // Pick 1–2 marsh refuge zones for birds to flock toward
      const refuges = Array.from(this.zones.values()).filter((z) => z.def.terrain === 'marsh');
      const target = refuges[Math.floor(Math.random() * refuges.length)];
      if (target) {
        target.birdRushTarget = true;
        target.birdRushTimer = 8.5;
        for (let i = 0; i < 3; i++) {
          const angle = (i * Math.PI * 2) / 3;
          const sprite = this.add
            .image(target.def.x + Math.cos(angle) * 75, target.def.y + Math.sin(angle) * 75, 'migratory_bird')
            .setScale(0.24)
            .setDepth(22);
          this.migratoryBirds.push({
            x: sprite.x,
            y: sprite.y,
            angle,
            orbitRadius: 68 + i * 12,
            targetX: target.def.x,
            targetY: target.def.y,
            sprite,
          });
        }
      }
    }
    this.syncHud();
  }

  // ---- Patrol Hazards ----

  private updateBoats(dt: number): void {
    this.nextBoatIn -= dt;
    if (this.nextBoatIn <= 0 && this.boats.length < 3) {
      const laneIdx = Math.floor(Math.random() * BOAT_LANES.length);
      const lane = BOAT_LANES[laneIdx];
      const start = lane.waypoints[0];
      const sprite = this.add.image(start.x, start.y, 'tourist_boat').setScale(0.26).setDepth(16);
      this.boats.push({
        id: this.nextId++,
        laneIdx,
        waypointIdx: 1,
        x: start.x,
        y: start.y,
        speed: 96 + this.shift * 9,
        sprite,
        wakeTimer: 0,
        intercepted: false,
      });
      this.nextBoatIn = Math.max(5.5, 10.5 - this.shift * 0.9);
    }

    for (let i = this.boats.length - 1; i >= 0; i--) {
      const boat = this.boats[i];
      if (boat.intercepted) {
        boat.sprite.destroy();
        this.boats.splice(i, 1);
        continue;
      }

      const lane = BOAT_LANES[boat.laneIdx];
      const wp = lane.waypoints[boat.waypointIdx];
      const dx = wp.x - boat.x;
      const dy = wp.y - boat.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 12) {
        boat.waypointIdx += 1;
        if (boat.waypointIdx >= lane.waypoints.length) {
          // Boat slipped past uninspected -> dumps Zebra Mussels!
          this.infectZone(lane.targetWaterZoneId, 'mussels', 36);
          this.spawnFloatingText(boat.x, boat.y - 24, 'MUSSELS DUMPED!', '#e68aff');
          boat.sprite.destroy();
          this.boats.splice(i, 1);
          continue;
        }
      } else {
        boat.x += (dx / dist) * boat.speed * dt;
        boat.y += (dy / dist) * boat.speed * dt;
        boat.sprite.setPosition(boat.x, boat.y);
        boat.sprite.setRotation(Math.atan2(dy, dx) + Math.PI / 2);

        boat.wakeTimer += dt;
        if (boat.wakeTimer >= 0.25) {
          boat.wakeTimer = 0;
          this.spawnRipple(boat.x, boat.y, 26, 0xffffff, 1.5);
        }
      }
    }
  }

  private interceptBoat(boat: TouristBoat, label: string): void {
    if (boat.intercepted) return;
    boat.intercepted = true;
    this.grants += 25;
    this.score += 55;
    wetlandAudio.playSfx('boat_whistle');
    this.spawnRipple(boat.x, boat.y, 75, 0x34c3c9, 3);
    this.spawnFloatingText(boat.x, boat.y - 24, `${label} +25G`, '#6df0ff');
  }

  private updateDebrisJams(dt: number): void {
    this.nextDebrisIn -= dt;
    if (this.nextDebrisIn <= 0 && this.debrisJams.length < 2) {
      const waterZones = Array.from(this.zones.values()).filter(
        (z) => (z.def.terrain === 'water' || z.def.terrain === 'dock') && !this.debrisJams.some((j) => j.zoneId === z.def.id)
      );
      if (waterZones.length > 0) {
        const z = waterZones[Math.floor(Math.random() * waterZones.length)];
        const x = z.def.x + (Math.random() * 24 - 12);
        const y = z.def.y + (Math.random() * 24 - 12);
        const sprite = this.add.image(x, y, 'debris_jam').setScale(0.28).setDepth(13);
        const ring = this.add.graphics().setDepth(13);
        this.debrisJams.push({
          id: this.nextId++,
          zoneId: z.def.id,
          x,
          y,
          health: 100,
          sprite,
          ring,
        });
        this.spawnFloatingText(x, y - 28, 'DEBRIS JAM!', '#ffd166');
      }
      this.nextDebrisIn = Math.max(13, 21 - this.shift * 1.4);
    }

    for (let i = this.debrisJams.length - 1; i >= 0; i--) {
      const jam = this.debrisJams[i];
      jam.sprite.setRotation(Math.sin(this.simClock * 2 + jam.id) * 0.08);
      jam.ring.clear();
      if (jam.health < 100) {
        jam.ring.lineStyle(4, 0xf6c953, 0.9);
        jam.ring.beginPath();
        jam.ring.arc(jam.x, jam.y, 38, -Math.PI / 2, -Math.PI / 2 + (jam.health / 100) * Math.PI * 2);
        jam.ring.strokePath();
      }

      if (jam.health <= 0) {
        this.grants += 20;
        this.score += 40;
        wetlandAudio.playSfx('debris_clear');
        this.spawnRipple(jam.x, jam.y, 80, 0x4fc3f7, 3);
        this.spawnFloatingText(jam.x, jam.y - 24, 'DEBRIS CLEARED! +20G', '#8ef5a8');
        jam.sprite.destroy();
        jam.ring.destroy();
        this.debrisJams.splice(i, 1);
      }
    }
  }

  private updateSedimentPlumes(dt: number): void {
    this.nextSedimentIn -= dt;
    if (this.nextSedimentIn <= 0 && this.sedimentPlumes.length < 2) {
      const startY = 160 + Math.random() * 540;
      const gfx = this.add.graphics().setDepth(12);
      this.sedimentPlumes.push({
        id: this.nextId++,
        x: 160,
        y: startY,
        vx: 26 + Math.random() * 14,
        vy: Math.random() * 14 - 7,
        radius: 78,
        remaining: 15,
        gfx,
      });
      this.nextSedimentIn = Math.max(14, 22 - this.shift * 1.2);
    }

    for (let i = this.sedimentPlumes.length - 1; i >= 0; i--) {
      const p = this.sedimentPlumes[i];
      p.x += p.vx * dt;
      p.y = Phaser.Math.Clamp(p.y + p.vy * dt, 90, WORLD_HEIGHT - 90);
      p.remaining -= dt;

      const alpha = Math.min(0.46, p.remaining * 0.14);
      p.gfx.clear();
      p.gfx.fillStyle(0x7c5b32, alpha);
      p.gfx.fillCircle(p.x, p.y, p.radius);
      p.gfx.fillStyle(0x9b7540, alpha * 0.75);
      p.gfx.fillCircle(p.x + 18, p.y - 10, p.radius * 0.65);

      if (p.remaining <= 0 || p.x > WORLD_WIDTH + 80) {
        p.gfx.destroy();
        this.sedimentPlumes.splice(i, 1);
      }
    }
  }

  private updateHoppingToads(dt: number): void {
    for (let i = this.hoppingToads.length - 1; i >= 0; i--) {
      const t = this.hoppingToads[i];
      t.progress += dt * 0.65;
      if (t.progress >= 1) {
        this.infectZone(t.targetZoneId, 'toad', 24);
        this.spawnRipple(t.targetX, t.targetY, 55, 0xb855e8, 2);
        t.sprite.destroy();
        this.hoppingToads.splice(i, 1);
        continue;
      }
      t.x = Phaser.Math.Linear(t.startX, t.targetX, t.progress);
      t.y = Phaser.Math.Linear(t.startY, t.targetY, t.progress);
      const hopArc = Math.abs(Math.sin(t.progress * Math.PI * 3)) * 18;
      t.sprite.setPosition(t.x, t.y - hopArc);
      t.sprite.setScale(0.2 + hopArc * 0.004);
      t.sprite.setRotation(Math.atan2(t.targetY - t.startY, t.targetX - t.startX) + Math.PI / 2);
    }
  }

  private updateMigratoryBirds(dt: number): void {
    for (const bird of this.migratoryBirds) {
      bird.angle += dt * 1.4;
      const nx = bird.targetX + Math.cos(bird.angle) * bird.orbitRadius;
      const ny = bird.targetY + Math.sin(bird.angle) * bird.orbitRadius;
      bird.sprite.setPosition(nx, ny);
      bird.sprite.setRotation(bird.angle + Math.PI);
      bird.sprite.setScale(0.24 + Math.sin(this.simClock * 6 + bird.angle) * 0.025);
    }
  }

  private recomputeBiodiversity(dt: number): void {
    let totalNative = 0;
    let totalInvasive = 0;
    let refugeCount = 0;
    for (const z of this.zones.values()) {
      totalNative += z.nativeHealth;
      totalInvasive += z.population;
      if (z.hasRefuge && z.population < 25) refugeCount += 1;
    }
    const n = this.zones.size;
    const avgNative = totalNative / n;
    const avgInvasive = totalInvasive / n;
    const targetBio = Phaser.Math.Clamp(avgNative - avgInvasive * 0.85 + refugeCount * 2.2, 0, 100);
    this.biodiversity = Phaser.Math.Linear(this.biodiversity, targetBio, Math.min(1, dt * 1.4));
  }

  // ---- Visual Overlays & FX ----

  private renderWorldOverlays(): void {
    const g = this.overlayGfx;
    g.clear();

    const algalBlinded = this.activeEmergency?.type === 'algal';
    const pulse = 0.5 + 0.5 * Math.sin(this.simClock * 5);

    for (const z of this.zones.values()) {
      const vis = this.zoneVisuals.get(z.def.id)!;
      vis.baseGlow.clear();

      // Vibrant green native refuge aura
      if (z.hasRefuge && (!z.invasiveType || z.population < 35)) {
        vis.baseGlow.fillStyle(0x44d67c, 0.22 + pulse * 0.08);
        vis.baseGlow.fillCircle(z.def.x, z.def.y, z.def.radius * 0.96);
        vis.baseGlow.lineStyle(2.5, 0x6ef09c, 0.72);
        vis.baseGlow.strokeCircle(z.def.x, z.def.y, z.def.radius * 0.96);
      }

      // Spreading purple invasive J-curve overlay
      if (z.invasiveType && z.population > 0) {
        const r = z.def.radius * (0.45 + (z.population / 100) * 0.88);
        vis.baseGlow.fillStyle(0x9b2de0, 0.24 + (z.population / 100) * 0.34);
        vis.baseGlow.fillCircle(z.def.x, z.def.y, r);
        vis.baseGlow.lineStyle(3, 0xd875ff, 0.85);
        vis.baseGlow.strokeCircle(z.def.x, z.def.y, r);
      }

      // Inspection station radar radius
      if (z.hasStation) {
        const scanRadius = 155 * (1 + this.upgrades.gates * 0.25);
        if (algalBlinded) {
          g.fillStyle(0x98cc3b, 0.22);
          g.fillCircle(z.def.x, z.def.y, 58);
          g.lineStyle(2.5, 0xc7f25a, 0.75);
          g.strokeCircle(z.def.x, z.def.y, 58);
        } else {
          g.lineStyle(2, 0x4de6ee, 0.36);
          g.strokeCircle(z.def.x, z.def.y, scanRadius);
        }
      }

      // Migratory bird rush target highlight
      if (z.birdRushTarget) {
        g.lineStyle(4, 0x6ef09c, 0.55 + pulse * 0.45);
        g.strokeCircle(z.def.x, z.def.y, z.def.radius + 14 + pulse * 6);
      }

      // Tool placement guide highlights
      if (this.screen === 'playing' && this.activeTool !== 'patrol') {
        const valid =
          (this.activeTool === 'station' && z.def.terrain === 'dock' && !z.hasStation) ||
          (this.activeTool === 'crew' && !z.hasCrew) ||
          (this.activeTool === 'refuge' &&
            (z.def.terrain === 'marsh' || z.def.terrain === 'shore') &&
            z.population <= 15 &&
            (!z.hasRefuge || z.nativeHealth < 98));

        if (valid) {
          g.lineStyle(3.5, 0xf6c953, 0.55 + pulse * 0.45);
          g.strokeCircle(z.def.x, z.def.y, z.def.radius + 4);
        }
      }
    }
  }

  private renderEmergencyFX(dt: number): void {
    const g = this.emergencyGfx;
    g.clear();
    if (!this.activeEmergency) return;

    if (this.activeEmergency.type === 'flood') {
      this.rainOffset = (this.rainOffset + dt * 360) % 140;
      g.lineStyle(2, 0x8be2ff, 0.35);
      for (let x = -140; x < WORLD_WIDTH + 140; x += 95) {
        for (let y = -140; y < WORLD_HEIGHT + 140; y += 110) {
          const rx = x + this.rainOffset;
          const ry = y + this.rainOffset * 0.55;
          g.beginPath();
          g.moveTo(rx, ry);
          g.lineTo(rx + 28, ry + 14);
          g.strokePath();
        }
      }
    } else if (this.activeEmergency.type === 'algal') {
      g.fillStyle(0x88c425, 0.12);
      g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    }
  }

  private spawnRipple(x: number, y: number, maxRadius: number, color: number, lineWidth = 3): void {
    this.ripples.push({ x, y, radius: 10, maxRadius, color, alpha: 0.9, lineWidth });
  }

  private updateRipples(dt: number): void {
    const g = this.rippleGfx;
    g.clear();
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += (r.maxRadius - r.radius + 45) * dt * 2.4;
      r.alpha -= dt * 1.45;
      if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }
      g.lineStyle(r.lineWidth, r.color, r.alpha);
      g.strokeCircle(r.x, r.y, r.radius);
    }
  }

  private spawnSproutBurst(x: number, y: number): void {
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI * 2) / 8 + Math.random() * 0.3;
      const dot = this.add.circle(x, y, 5, i % 2 === 0 ? 0x6ef09c : 0xf6e66d).setDepth(23);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * (36 + Math.random() * 24),
        y: y + Math.sin(angle) * (36 + Math.random() * 24),
        alpha: 0,
        scale: 0.3,
        duration: 480,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color,
        stroke: '#0c2020',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(25);

    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  // ---- Shift Complete / End States ----

  private completeShift(): void {
    const shiftBonus = Math.round(45 + this.biodiversity * 0.75);
    this.grants += shiftBonus;
    this.score += Math.round(120 + this.biodiversity * 2);
    this.hooks?.onRecordUpdate(this.score, this.shift);

    wetlandAudio.playSfx('upgrade_fanfare');

    if (this.shift >= TOTAL_SHIFTS) {
      this.screen = 'victory';
      this.hooks?.ui.showEndScreen({
        victory: true,
        score: this.score,
        biodiversity: this.biodiversity,
        bestScore: Math.max(this.score, this.hooks.getBestScore()),
        shift: this.shift,
      });
      return;
    }

    this.screen = 'upgrades';
    this.hooks?.ui.setScreen('upgrades');
    this.hooks?.ui.renderUpgradeShop({
      completedShift: this.shift,
      grants: this.grants,
      biodiversity: this.biodiversity,
      patchesCleared: this.patchesCleared,
      upgrades: this.upgrades,
    });
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.hooks?.onRecordUpdate(this.score, this.shift);
    wetlandAudio.playSfx('emergency_alert');
    this.hooks?.ui.showEndScreen({
      victory: false,
      score: this.score,
      biodiversity: 0,
      bestScore: Math.max(this.score, this.hooks.getBestScore()),
      shift: this.shift,
    });
  }

  private syncHud(): void {
    this.hooks?.ui.updateHud({
      biodiversity: this.biodiversity,
      grants: this.grants,
      score: this.score,
      shift: this.shift,
      totalShifts: TOTAL_SHIFTS,
      timeLeft: this.shiftTimeLeft,
      activeTool: this.activeTool,
      emergency: this.activeEmergency,
    });
  }
}

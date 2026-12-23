import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  INITIAL_ORGANELLES,
  EXTRA_EVOLUTION_SLOTS,
  ORGANELLE_BASE_SCALE,
  ORGANELLE_COLORS,
  ORGANELLE_SPRITE_KEY,
  getShiftGoal,
  buildUpgradeChoices,
  UpgradeFlags,
} from '../config';
import {
  CellUIState,
  MoteEntity,
  OrganelleEntity,
  OrganelleType,
  PacketEntity,
  PacketKind,
  ScreenState,
  UpgradeOption,
  WasteEntity,
} from '../types';
import { CellAudio } from '../audio';

interface OrganelleVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  ringGfx: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  statusText: Phaser.GameObjects.Text;
  pwrBg: Phaser.GameObjects.Rectangle;
  pwrText: Phaser.GameObjects.Text;
}

interface WasteVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  aura: Phaser.GameObjects.Arc;
  hpGfx: Phaser.GameObjects.Graphics;
}

interface MoteVisual {
  container: Phaser.GameObjects.Container;
  outer: Phaser.GameObjects.Arc;
  inner: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
}

interface ParticleSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: number;
}

export class CellScene extends Phaser.Scene {
  public readonly eventsBus = new EventEmitter();
  private audio!: CellAudio;

  // Game State
  public screen: ScreenState = 'title';
  public score = 0;
  public bestScore = 0;
  public atp = 65;
  public glucose = 55;
  public oxygen = 55;
  public health = 100;
  public toxins = 0;
  public shift = 1;
  public exportedInShift = 0;
  public shiftQuota = 4;
  public totalExported = 0;
  public glycogenCooldown = 0;
  public readonly glycogenMaxCooldown = 18;
  public paused = false;
  public gameOverReason = '';
  public upgrades: UpgradeOption[] = [];

  // Upgrade flags & modifiers
  private flags: UpgradeFlags = {
    autoMrnaToEr: false,
    autoErToGolgi: false,
    autoLysosome: false,
    hasMito2: false,
    hasEr2: false,
    hasLyso2: false,
    overclockCount: 0,
    golgiCapacityLevel: 0,
  };
  private processSpeedMult = 1.0;
  private mitoOutputMult = 1.0;
  private heatWasteMult = 1.0;
  private packetSpeedMult = 1.0;

  // Entities
  private organelles: OrganelleEntity[] = [];
  private packets: PacketEntity[] = [];
  private wastes: WasteEntity[] = [];
  private motes: MoteEntity[] = [];
  private sparks: ParticleSpark[] = [];
  private nextId = 1;

  // Timers
  private elapsed = 0;
  private moteSpawnTimer = 1.8;
  private passiveWasteTimer = 11;
  private alarmCooldown = 0;
  private alertText = '';
  private alertType: 'danger' | 'info' | '' = '';
  private alertTimer = 0;
  private tipText =
    'Route: Nucleus (mRNA) → Rough ER (Protein) → Golgi (Vesicle) → Membrane. Click Mitochondria for ATP!';
  private uiEmitAccum = 0;

  // Interaction state
  private selectedOrgId: string | null = null;
  private dragSourceId: string | null = null;
  private pointerWorld = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 };

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private laneGfx!: Phaser.GameObjects.Graphics;
  private packetGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private tetherGfx!: Phaser.GameObjects.Graphics;
  private orgVisuals = new Map<string, OrganelleVisual>();
  private wasteVisuals = new Map<number, WasteVisual>();
  private moteVisuals = new Map<number, MoteVisual>();

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private sceneReady = false;
  private pendingStart = false;

  constructor() {
    super({ key: 'CellScene' });
  }

  public bindAudio(audio: CellAudio, bestScore: number): void {
    this.audio = audio;
    this.bestScore = bestScore;
  }

  public preload(): void {
    this.load.image('cytoplasm_bg', 'assets/backgrounds/cytoplasm_bg.png');
    this.load.image('org_nucleus', 'assets/sprites/nucleus.png');
    this.load.image('org_rough_er', 'assets/sprites/rough_er.png');
    this.load.image('org_golgi', 'assets/sprites/golgi.png');
    this.load.image('org_mitochondrion', 'assets/sprites/mitochondrion.png');
    this.load.image('org_lysosome', 'assets/sprites/lysosome.png');
    this.load.image('org_export_port', 'assets/sprites/export_port.png');
    this.load.image('waste_sludge', 'assets/sprites/waste_sludge.png');
  }

  public create(): void {
    this.sceneReady = true;
    this.resetInternalState('title');

    // Background image centered at world center
    this.bgImage = this.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 'cytoplasm_bg');
    this.bgImage.setDepth(0);

    // Graphics layers
    this.laneGfx = this.add.graphics().setDepth(5);
    this.packetGfx = this.add.graphics().setDepth(24);
    this.fxGfx = this.add.graphics().setDepth(32);
    this.tetherGfx = this.add.graphics().setDepth(35);

    this.spawnInitialOrganelles();
    // Seed a few ambient drifting motes right away so title screen looks alive
    for (let i = 0; i < 4; i++) {
      this.spawnMote(true);
    }

    this.setupPointerInput();

    this.layoutViewport(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      this.sceneReady = false;
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.eventsBus.emit('ready');
    if (this.pendingStart) {
      this.pendingStart = false;
      this.startGame();
    } else {
      this.emitUIState();
    }
  }

  private resetInternalState(targetScreen: ScreenState): void {
    this.screen = targetScreen;
    this.score = 0;
    this.atp = 65;
    this.glucose = 55;
    this.oxygen = 55;
    this.health = 100;
    this.toxins = 0;
    this.shift = 1;
    this.exportedInShift = 0;
    this.shiftQuota = getShiftGoal(1).proteinQuota;
    this.totalExported = 0;
    this.glycogenCooldown = 0;
    this.paused = false;
    this.gameOverReason = '';
    this.upgrades = [];

    this.flags = {
      autoMrnaToEr: false,
      autoErToGolgi: false,
      autoLysosome: false,
      hasMito2: false,
      hasEr2: false,
      hasLyso2: false,
      overclockCount: 0,
      golgiCapacityLevel: 0,
    };
    this.processSpeedMult = 1.0;
    this.mitoOutputMult = 1.0;
    this.heatWasteMult = 1.0;
    this.packetSpeedMult = 1.0;

    this.elapsed = 0;
    this.moteSpawnTimer = 2.0;
    this.passiveWasteTimer = 10.0;
    this.alarmCooldown = 0;
    this.alertText = '';
    this.alertType = '';
    this.alertTimer = 0;
    this.selectedOrgId = null;
    this.dragSourceId = null;

    this.organelles = [];
    this.packets = [];
    this.wastes = [];
    this.motes = [];
    this.sparks = [];
    this.nextId = 1;

    this.orgVisuals.forEach((v) => v.container.destroy());
    this.orgVisuals.clear();
    this.wasteVisuals.forEach((v) => v.container.destroy());
    this.wasteVisuals.clear();
    this.moteVisuals.forEach((v) => v.container.destroy());
    this.moteVisuals.clear();
  }

  public startGame(): void {
    if (!this.sceneReady) {
      this.pendingStart = true;
      return;
    }
    this.audio?.unlockAndStartBgm();
    this.audio?.play('click');
    if (this.screen === 'gameover') {
      this.restartGame();
      return;
    }
    this.screen = 'playing';
    this.paused = false;
    // Give Nucleus 1 ready mRNA immediately so player can route right away!
    const nuc = this.organelles.find((o) => o.type === 'nucleus');
    if (nuc && nuc.outputCount === 0) nuc.outputCount = 1;
    this.showAlert('SHIFT 1 STARTED — Route mRNA from Nucleus → Rough ER → Golgi!', 'info', 4.5);
    this.emitUIState();
  }

  public restartGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('click');
    this.resetInternalState('playing');
    this.spawnInitialOrganelles();
    const nuc = this.organelles.find((o) => o.type === 'nucleus');
    if (nuc) nuc.outputCount = 1;
    for (let i = 0; i < 3; i++) this.spawnMote(true);
    this.showAlert('SHIFT 1 STARTED — Route mRNA from Nucleus → Rough ER → Golgi!', 'info', 4.5);
    this.emitUIState();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    this.emitUIState();
  }

  public triggerGlycogenReserve(): void {
    if (this.screen !== 'playing' || this.paused || this.glycogenCooldown > 0) return;
    this.glycogenCooldown = this.glycogenMaxCooldown;
    this.atp = Math.min(200, this.atp + 45);
    this.glucose = Math.min(120, this.glucose + 18);
    this.audio?.play('atp', { volume: 0.9, rate: 1.05 });
    this.spawnSparks(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 0xffd84d, 26, 170);
    this.spawnPopup(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 - 20, '+45 ATP  +18 GLUCOSE', '#ffe072');
    this.showAlert('GLYCOGEN RESERVE ACTIVATED!', 'info', 2.4);
    this.emitUIState();
  }

  public selectUpgrade(index: number): void {
    if (this.screen !== 'upgrade') return;
    const upg = this.upgrades[index];
    if (!upg || this.atp < upg.atpCost) return;

    this.atp -= upg.atpCost;
    this.audio?.play('upgrade', { volume: 0.85 });

    switch (upg.id) {
      case 'overclock_ribosomes':
        this.flags.overclockCount += 1;
        this.processSpeedMult *= 1.35;
        this.heatWasteMult *= 1.25;
        break;
      case 'overclock_cristae':
        this.flags.overclockCount += 1;
        this.mitoOutputMult *= 1.4;
        this.heatWasteMult *= 1.22;
        break;
      case 'pathway_mrna_er':
        this.flags.autoMrnaToEr = true;
        break;
      case 'pathway_er_golgi':
        this.flags.autoErToGolgi = true;
        break;
      case 'pathway_auto_lyso':
        this.flags.autoLysosome = true;
        break;
      case 'pathway_rapid_flow':
        this.packetSpeedMult *= 1.4;
        break;
      case 'evolve_mito2':
        this.flags.hasMito2 = true;
        this.addOrganelle(EXTRA_EVOLUTION_SLOTS.mito_2);
        break;
      case 'evolve_er2':
        this.flags.hasEr2 = true;
        this.addOrganelle(EXTRA_EVOLUTION_SLOTS.rough_er_2);
        break;
      case 'evolve_lyso2':
        this.flags.hasLyso2 = true;
        this.addOrganelle(EXTRA_EVOLUTION_SLOTS.lyso_2);
        break;
      case 'evolve_membrane_boost':
        this.health = Math.min(100, this.health + 35);
        this.clearAllWaste();
        this.flags.golgiCapacityLevel += 1;
        this.organelles
          .filter((o) => o.type === 'golgi')
          .forEach((g) => {
            g.maxInput += 2;
            g.maxOutput += 2;
          });
        break;
    }

    // Advance to next shift
    this.shift += 1;
    this.exportedInShift = 0;
    this.shiftQuota = getShiftGoal(this.shift).proteinQuota;
    this.screen = 'playing';
    this.upgrades = [];
    this.glucose = Math.min(120, this.glucose + 20);
    this.oxygen = Math.min(120, this.oxygen + 20);
    this.health = Math.min(100, this.health + 15);

    this.showAlert(`SHIFT ${this.shift} — Export ${this.shiftQuota} Proteins!`, 'info', 4.0);
    this.emitUIState();
  }

  private clearAllWaste(): void {
    this.wastes.forEach((w) => {
      this.spawnSparks(w.x, w.y, 0x8dff6b, 12, 90);
      this.wasteVisuals.get(w.id)?.container.destroy();
      this.wasteVisuals.delete(w.id);
    });
    this.wastes = [];
    this.toxins = 0;
  }

  private layoutViewport(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam || width <= 0 || height <= 0) return;

    cam.setViewport(0, 0, width, height);

    // Reserve gentle breathing room for top/bottom HUD bars while keeping organelles large
    const hudReserveY = height < 500 ? 0.09 : 0.095;
    const availW = width * 0.98;
    const availH = height * (1 - hudReserveY * 2);
    const zoom = Math.min(availW / WORLD_WIDTH, availH / WORLD_HEIGHT);

    cam.setZoom(zoom);
    cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);

    // Scale background to always cover the entire viewport cleanly with zero dark letterbox bars
    if (this.bgImage) {
      const visibleW = width / zoom;
      const visibleH = height / zoom;
      const bgScale = Math.max(visibleW / this.bgImage.width, visibleH / this.bgImage.height) * 1.03;
      this.bgImage.setScale(bgScale);
      this.bgImage.setPosition(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    }
  }

  private spawnInitialOrganelles(): void {
    for (const def of INITIAL_ORGANELLES) {
      this.addOrganelle(def);
    }
  }

  private addOrganelle(def: {
    id: string;
    type: OrganelleType;
    label: string;
    x: number;
    y: number;
    processDuration: number;
    maxInput: number;
    maxOutput: number;
  }): void {
    const org: OrganelleEntity = {
      id: def.id,
      type: def.type,
      label: def.label,
      x: def.x,
      y: def.y,
      baseScale: ORGANELLE_BASE_SCALE[def.type],
      color: ORGANELLE_COLORS[def.type],
      powered: true,
      inputCount: 0,
      maxInput: def.maxInput,
      outputCount: def.type === 'lysosome' ? 2 : 0,
      maxOutput: def.maxOutput,
      progress: 0,
      processDuration: def.processDuration,
      heat: 0,
      jammed: false,
      sludged: false,
      pulsePhase: Math.random() * Math.PI * 2,
      flashTimer: 0,
      autoCoolTimer: 0,
    };
    this.organelles.push(org);

    const container = this.add.container(org.x, org.y).setDepth(14);
    const glow = this.add.circle(0, 0, 68, org.color, 0.14);
    const ringGfx = this.add.graphics();
    const sprite = this.add.image(0, 0, ORGANELLE_SPRITE_KEY[org.type]);
    sprite.setScale(org.baseScale);

    const labelText = this.add
      .text(0, -78, org.label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#ebfdff',
        stroke: '#031d26',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const statusText = this.add
      .text(0, 68, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#ffe68c',
        stroke: '#031d26',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    // Power Rationing Switch (not needed on Export Port)
    const pwrBg = this.add.rectangle(0, 90, 62, 22, 0x0a4452, 0.92).setStrokeStyle(1.5, 0x5eeeff, 0.8);
    const pwrText = this.add
      .text(0, 90, 'PWR ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: '#7dffb2',
      })
      .setOrigin(0.5);

    if (org.type === 'export_port') {
      pwrBg.setVisible(false);
      pwrText.setVisible(false);
    } else {
      pwrBg.setInteractive({ useHandCursor: true });
      pwrBg.on('pointerdown', (pointer: Phaser.Input.Pointer, _lx: number, _ly: number, evt: Phaser.Types.Input.EventData) => {
        evt.stopPropagation();
        if (this.screen !== 'playing' || this.paused) return;
        org.powered = !org.powered;
        this.audio?.play('click', { rate: org.powered ? 1.15 : 0.85 });
        this.spawnPopup(org.x, org.y + 62, org.powered ? 'POWERED ON' : 'POWER RATIONED', org.powered ? '#7dffb2' : '#9ac4cc');
        this.dragSourceId = null;
      });
    }

    // Main organelle hit area
    const hitZone = this.add.circle(0, 0, 66, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      this.audio?.unlockAndStartBgm();
      this.pointerWorld.x = pointer.worldX;
      this.pointerWorld.y = pointer.worldY;
      this.onOrganellePointerDown(org);
    });

    container.add([glow, ringGfx, sprite, labelText, statusText, pwrBg, pwrText, hitZone]);
    this.orgVisuals.set(org.id, {
      container,
      sprite,
      glow,
      ringGfx,
      labelText,
      statusText,
      pwrBg,
      pwrText,
    });
  }

  private setupPointerInput(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerWorld.x = pointer.worldX;
      this.pointerWorld.y = pointer.worldY;

      // Hover-collect drifting motes on desktop for juicy feel
      if (this.screen === 'playing' && !this.paused && !this.dragSourceId) {
        for (let i = this.motes.length - 1; i >= 0; i--) {
          const m = this.motes[i];
          const dx = pointer.worldX - m.x;
          const dy = pointer.worldY - m.y;
          if (dx * dx + dy * dy < 34 * 34) {
            this.collectMote(m.id);
          }
        }
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) {
        this.dragSourceId = null;
        return;
      }
      if (!this.dragSourceId) return;

      const src = this.organelles.find((o) => o.id === this.dragSourceId);
      this.dragSourceId = null;
      if (!src) return;

      const wx = pointer.worldX;
      const wy = pointer.worldY;

      // Check if released over another organelle
      const targetOrg = this.findOrganelleAt(wx, wy, 78);
      if (targetOrg && targetOrg.id !== src.id) {
        if (this.tryRoute(src, targetOrg)) {
          this.selectedOrgId = null;
          return;
        }
      }

      // Check if released over a waste clump (from Lysosome)
      if (src.type === 'lysosome') {
        const targetWaste = this.findWasteAt(wx, wy, 68);
        if (targetWaste) {
          this.dispatchEnzymeToWaste(src, targetWaste, 2);
          this.selectedOrgId = null;
          return;
        }
      }
    });
  }

  private onOrganellePointerDown(org: OrganelleEntity): void {
    // 1. If jammed/overheated, tapping vents steam immediately!
    if (org.jammed) {
      org.jammed = false;
      org.heat = Math.max(0, org.heat - 55);
      org.flashTimer = 0.25;
      this.audio?.play('steam');
      this.spawnSparks(org.x, org.y - 10, 0xe8fcff, 18, 120);
      this.spawnPopup(org.x, org.y - 45, 'STEAM VENTED!', '#b7f9ff');
      this.selectedOrgId = null;
      return;
    }

    // 2. If another organelle was previously selected for click-then-click routing, attempt route!
    if (this.selectedOrgId && this.selectedOrgId !== org.id) {
      const prev = this.organelles.find((o) => o.id === this.selectedOrgId);
      if (prev && this.tryRoute(prev, org)) {
        this.selectedOrgId = null;
        return;
      }
    }

    // 3. Direct click actions per organelle type
    if (org.type === 'mitochondrion') {
      if (!org.powered) {
        org.powered = true;
        this.audio?.play('click');
        return;
      }
      if (this.glucose >= 4 && this.oxygen >= 4) {
        this.glucose -= 4;
        this.oxygen -= 4;
        const gain = Math.round(12 * this.mitoOutputMult);
        this.atp = Math.min(200, this.atp + gain);
        org.heat = Math.min(100, org.heat + 10 * this.heatWasteMult);
        org.flashTimer = 0.2;
        this.audio?.play('atp');
        this.spawnSparks(org.x, org.y, 0xffd24c, 12, 115);
        this.spawnPopup(org.x, org.y - 42, `+${gain} ATP`, '#ffe072');
      } else {
        this.audio?.play('alarm', { volume: 0.45 });
        this.spawnPopup(org.x, org.y - 42, 'NEED GLUCOSE / O₂!', '#ff9b70');
      }
      this.selectedOrgId = null;
      return;
    }

    if (org.type === 'nucleus') {
      this.dragSourceId = org.id;
      this.selectedOrgId = org.id;
      if (org.outputCount < org.maxOutput) {
        org.progress += 0.45;
        org.heat = Math.min(100, org.heat + 4 * this.heatWasteMult);
        org.flashTimer = 0.16;
        if (org.progress >= 1) {
          org.progress -= 1;
          org.outputCount = Math.min(org.maxOutput, org.outputCount + 1);
          this.audio?.play('mrna', { rate: 1.15 });
          this.spawnPopup(org.x, org.y - 45, '+1 mRNA READY', '#e88cff');
        } else {
          this.audio?.play('click', { rate: 1.25 });
        }
      } else {
        // Quick auto-route if full and player taps again
        const er = this.findBestTarget('rough_er');
        if (er) this.tryRoute(org, er);
      }
      this.tipText = 'Drag or click Rough ER to send mRNA blueprints for protein synthesis!';
      return;
    }

    if (org.type === 'rough_er') {
      this.dragSourceId = org.id;
      this.selectedOrgId = org.id;
      if (org.outputCount > 0) {
        this.tipText = 'Drag or click Golgi Apparatus to send raw proteins for packaging!';
      } else {
        this.tipText = 'Rough ER needs mRNA from the Nucleus + 10 ATP to build proteins.';
      }
      this.audio?.play('click');
      return;
    }

    if (org.type === 'golgi') {
      this.dragSourceId = org.id;
      this.selectedOrgId = org.id;
      if (org.outputCount > 0) {
        const port = this.organelles.find((o) => o.type === 'export_port');
        if (port) {
          this.tryRoute(org, port);
          this.selectedOrgId = null;
          return;
        }
      }
      this.audio?.play('click');
      return;
    }

    if (org.type === 'lysosome') {
      this.dragSourceId = org.id;
      this.selectedOrgId = org.id;
      if (this.wastes.length > 0 && org.outputCount > 0) {
        // Quick tap dispatches enzyme to nearest waste
        const nearest = this.findNearestWaste(org.x, org.y);
        if (nearest) {
          this.dispatchEnzymeToWaste(org, nearest, 1);
          this.selectedOrgId = null;
          return;
        }
      }
      this.audio?.play('click');
      this.tipText = 'Drag Lysosome to waste sludge—or tap waste directly to scrub it!';
      return;
    }
  }

  private tryRoute(src: OrganelleEntity, dst: OrganelleEntity): boolean {
    if (src.type === 'nucleus' && dst.type === 'rough_er') {
      if (src.outputCount <= 0) {
        this.spawnPopup(src.x, src.y - 40, 'NO mRNA YET', '#d99bff');
        return false;
      }
      if (dst.inputCount >= dst.maxInput) {
        this.spawnPopup(dst.x, dst.y - 40, 'ER QUEUE FULL', '#8ff3ff');
        return false;
      }
      src.outputCount -= 1;
      this.spawnPacket('mrna', src.x, src.y, dst.x, dst.y, 0xe86bff, dst.id);
      this.audio?.play('mrna');
      return true;
    }

    if (src.type === 'rough_er' && dst.type === 'golgi') {
      if (src.outputCount <= 0) {
        this.spawnPopup(src.x, src.y - 40, 'NO PROTEIN YET', '#8ff3ff');
        return false;
      }
      if (dst.inputCount >= dst.maxInput) {
        this.spawnPopup(dst.x, dst.y - 40, 'GOLGI FULL', '#ffca7a');
        return false;
      }
      src.outputCount -= 1;
      this.spawnPacket('protein', src.x, src.y, dst.x, dst.y, 0x3ef0ff, dst.id);
      this.audio?.play('vesicle', { rate: 1.15 });
      return true;
    }

    if (src.type === 'golgi' && dst.type === 'export_port') {
      if (src.outputCount <= 0) return false;
      src.outputCount -= 1;
      this.spawnPacket('vesicle', src.x, src.y, dst.x, dst.y, 0xffbe42, dst.id);
      this.audio?.play('vesicle');
      return true;
    }

    return false;
  }

  private dispatchEnzymeToWaste(lyso: OrganelleEntity, waste: WasteEntity, power: number): void {
    if (lyso.outputCount <= 0) {
      this.spawnPopup(lyso.x, lyso.y - 40, 'RECHARGING ENZYMES', '#9eff8a');
      return;
    }
    lyso.outputCount -= 1;
    lyso.flashTimer = 0.2;
    this.spawnPacket('enzyme', lyso.x, lyso.y, waste.x, waste.y, 0x72ff59, undefined, waste.id, power);
    this.audio?.play('scrub');
  }

  private spawnPacket(
    kind: PacketKind,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: number,
    targetOrganelleId?: string,
    targetWasteId?: number,
    speedBoost = 1
  ): void {
    const midX = (fromX + toX) * 0.5;
    const midY = (fromY + toY) * 0.5 - 38;
    const baseSpeed = kind === 'enzyme' ? 1.55 : kind === 'vesicle' ? 1.15 : 1.25;
    this.packets.push({
      id: this.nextId++,
      kind,
      fromX,
      fromY,
      toX,
      toY,
      targetOrganelleId,
      targetWasteId,
      t: 0,
      speed: baseSpeed * this.packetSpeedMult * (speedBoost > 1 ? 1.2 : 1),
      color,
      ctrlX: midX,
      ctrlY: midY,
    });
  }

  private findOrganelleAt(x: number, y: number, radius: number): OrganelleEntity | undefined {
    const r2 = radius * radius;
    return this.organelles.find((o) => {
      const dx = o.x - x;
      const dy = o.y - y;
      return dx * dx + dy * dy <= r2;
    });
  }

  private findWasteAt(x: number, y: number, radius: number): WasteEntity | undefined {
    const r2 = radius * radius;
    return this.wastes.find((w) => {
      const dx = w.x - x;
      const dy = w.y - y;
      return dx * dx + dy * dy <= r2;
    });
  }

  private findNearestWaste(x: number, y: number): WasteEntity | undefined {
    let best: WasteEntity | undefined;
    let bestD = Infinity;
    for (const w of this.wastes) {
      const d = (w.x - x) ** 2 + (w.y - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = w;
      }
    }
    return best;
  }

  private findBestTarget(type: OrganelleType): OrganelleEntity | undefined {
    const candidates = this.organelles.filter(
      (o) => o.type === type && o.powered && !o.jammed && o.inputCount < o.maxInput
    );
    if (candidates.length === 0) return undefined;
    candidates.sort((a, b) => a.inputCount - b.inputCount);
    return candidates[0];
  }

  private spawnWasteNear(x: number, y: number): void {
    if (this.wastes.length >= 9) return;
    const angle = Math.random() * Math.PI * 2;
    const dist = 82 + Math.random() * 48;
    const wx = Phaser.Math.Clamp(x + Math.cos(angle) * dist, 150, WORLD_WIDTH - 180);
    const wy = Phaser.Math.Clamp(y + Math.sin(angle) * dist, 140, WORLD_HEIGHT - 120);

    const maxHp = this.shift >= 3 ? 2 : 1;
    const waste: WasteEntity = {
      id: this.nextId++,
      x: wx,
      y: wy,
      hp: maxHp,
      maxHp,
      radius: 40,
      age: 0,
      scale: 0.25,
    };
    this.wastes.push(waste);

    const container = this.add.container(wx, wy).setDepth(18);
    const aura = this.add.circle(0, 0, 46, 0x9b30ff, 0.22);
    const sprite = this.add.image(0, 0, 'waste_sludge').setScale(waste.scale);
    const hpGfx = this.add.graphics();

    const hit = this.add.circle(0, 0, 48, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.paused) return;
      this.audio?.unlockAndStartBgm();
      this.scrubWasteDirect(waste.id);
    });

    container.add([aura, sprite, hpGfx, hit]);
    this.wasteVisuals.set(waste.id, { container, sprite, aura, hpGfx });
  }

  private scrubWasteDirect(wasteId: number): void {
    const waste = this.wastes.find((w) => w.id === wasteId);
    if (!waste) return;

    // Dispatch from nearest powered lysosome if available, else direct scrub
    const lysos = this.organelles.filter((o) => o.type === 'lysosome' && o.powered && !o.jammed);
    const readyLyso = lysos.find((l) => l.outputCount > 0);
    if (readyLyso) {
      this.dispatchEnzymeToWaste(readyLyso, waste, 1);
    } else {
      // Emergency manual scrub
      this.damageWaste(waste.id, 1);
      this.audio?.play('scrub', { rate: 1.1 });
    }
  }

  private damageWaste(wasteId: number, amount: number): void {
    const idx = this.wastes.findIndex((w) => w.id === wasteId);
    if (idx === -1) return;
    const w = this.wastes[idx];
    w.hp -= amount;
    this.spawnSparks(w.x, w.y, 0x7dff66, 12, 100);

    if (w.hp <= 0) {
      this.wastes.splice(idx, 1);
      this.wasteVisuals.get(w.id)?.container.destroy();
      this.wasteVisuals.delete(w.id);
      this.score += 20;
      this.toxins = Math.max(0, this.toxins - 8);
      this.spawnPopup(w.x, w.y - 24, 'CLEANSED! +20', '#96ff7a');
    } else {
      this.spawnPopup(w.x, w.y - 24, 'DIGESTING...', '#b2ff96');
    }
  }

  private spawnMote(initial = false): void {
    if (this.motes.length >= 6) return;
    const kind: 'glucose' | 'oxygen' = Math.random() < 0.5 ? 'glucose' : 'oxygen';
    const x = initial ? 180 + Math.random() * (WORLD_WIDTH - 360) : 130 + Math.random() * (WORLD_WIDTH - 260);
    const y = initial ? 150 + Math.random() * (WORLD_HEIGHT - 300) : 130 + Math.random() * (WORLD_HEIGHT - 260);
    const angle = Math.random() * Math.PI * 2;
    const speed = 18 + Math.random() * 20;

    const mote: MoteEntity = {
      id: this.nextId++,
      kind,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 11,
      maxLife: 11,
      phase: Math.random() * Math.PI * 2,
    };
    this.motes.push(mote);

    const color = kind === 'glucose' ? 0xffa838 : 0x4ee8ff;
    const container = this.add.container(x, y).setDepth(22);
    const outer = this.add.circle(0, 0, 18, color, 0.28).setStrokeStyle(2, color, 0.9);
    const inner = this.add.circle(0, 0, 8, 0xffffff, 0.9);
    const label = this.add
      .text(0, 24, kind === 'glucose' ? 'GLU' : 'O₂', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: kind === 'glucose' ? '#ffd085' : '#a8f4ff',
        stroke: '#031d26',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const hit = this.add.circle(0, 0, 28, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.paused) return;
      this.audio?.unlockAndStartBgm();
      this.collectMote(mote.id);
    });

    container.add([outer, inner, label, hit]);
    this.moteVisuals.set(mote.id, { container, outer, inner, label });
  }

  private collectMote(moteId: number): void {
    const idx = this.motes.findIndex((m) => m.id === moteId);
    if (idx === -1) return;
    const m = this.motes[idx];
    this.motes.splice(idx, 1);
    this.moteVisuals.get(m.id)?.container.destroy();
    this.moteVisuals.delete(m.id);

    if (m.kind === 'glucose') {
      this.glucose = Math.min(120, this.glucose + 16);
      this.atp = Math.min(200, this.atp + 4);
      this.spawnSparks(m.x, m.y, 0xffa838, 10, 95);
      this.spawnPopup(m.x, m.y - 16, '+16 GLUCOSE', '#ffcc70');
    } else {
      this.oxygen = Math.min(120, this.oxygen + 16);
      this.atp = Math.min(200, this.atp + 4);
      this.spawnSparks(m.x, m.y, 0x4ee8ff, 10, 95);
      this.spawnPopup(m.x, m.y - 16, '+16 O₂', '#8cf2ff');
    }
    this.score += 10;
    this.audio?.play('mote');
  }

  private spawnSparks(x: number, y: number, color: number, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.35 + Math.random() * 0.75);
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        radius: 2.5 + Math.random() * 3.5,
        color,
      });
    }
  }

  private spawnPopup(x: number, y: number, text: string, color: string): void {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color,
        stroke: '#031c24',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(40);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 900,
      ease: 'Cubic.Out',
      onComplete: () => txt.destroy(),
    });
  }

  private showAlert(text: string, type: 'danger' | 'info', duration: number): void {
    this.alertText = text;
    this.alertType = type;
    this.alertTimer = duration;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    if (this.alertTimer > 0) {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) {
        this.alertText = '';
        this.alertType = '';
      }
    }

    if (this.alarmCooldown > 0) this.alarmCooldown -= dt;

    // Even on title screen, animate gentle cytoplasm life
    if (this.screen === 'playing' && !this.paused) {
      this.updateGameplay(dt);
    } else if (this.screen === 'title') {
      this.updateMotes(dt);
    }

    this.updateSparks(dt);
    this.renderDynamicLayers();

    this.uiEmitAccum += dt;
    if (this.uiEmitAccum >= 0.08) {
      this.uiEmitAccum = 0;
      this.emitUIState();
    }
  }

  private updateGameplay(dt: number): void {
    const goal = getShiftGoal(this.shift);

    // Cooldowns & gentle ambient glucose/O2 inflow
    if (this.glycogenCooldown > 0) {
      this.glycogenCooldown = Math.max(0, this.glycogenCooldown - dt);
    }
    this.glucose = Math.min(120, this.glucose + 1.15 * dt);
    this.oxygen = Math.min(120, this.oxygen + 1.25 * dt);

    // Spawn cytoplasm motes
    this.moteSpawnTimer -= dt;
    if (this.moteSpawnTimer <= 0) {
      this.moteSpawnTimer = goal.moteInterval;
      this.spawnMote(false);
    }
    this.updateMotes(dt);

    // Passive metabolic waste over time
    this.passiveWasteTimer -= dt * goal.wasteRateMultiplier;
    if (this.passiveWasteTimer <= 0) {
      this.passiveWasteTimer = 11.5;
      const workingOrgs = this.organelles.filter((o) => o.type !== 'export_port' && o.type !== 'lysosome');
      if (workingOrgs.length > 0) {
        const pick = workingOrgs[Math.floor(Math.random() * workingOrgs.length)];
        this.spawnWasteNear(pick.x, pick.y);
      }
    }

    // Update waste sludge & compute toxins
    let totalWasteWeight = 0;
    for (const w of this.wastes) {
      w.age += dt;
      totalWasteWeight += 1 + Math.min(0.8, w.age * 0.03);
    }
    const targetToxins = Math.min(100, totalWasteWeight * 14);
    this.toxins += (targetToxins - this.toxins) * Math.min(1, dt * 1.4);

    if (this.toxins >= 48) {
      this.health = Math.max(0, this.health - (this.toxins - 42) * 0.14 * dt);
      if (this.alarmCooldown <= 0) {
        this.alarmCooldown = 5.5;
        this.audio?.play('alarm', { volume: 0.5 });
        this.showAlert('TOXIN SURGE — Scrub waste with Lysosomes!', 'danger', 3.2);
      }
    } else if (this.toxins < 20 && this.health < 100) {
      this.health = Math.min(100, this.health + 1.4 * dt);
    }

    // Update each organelle
    for (const org of this.organelles) {
      org.pulsePhase += dt * (org.powered ? 2.6 : 0.7);
      if (org.flashTimer > 0) org.flashTimer -= dt;

      // Check if sludged by nearby waste
      org.sludged = this.wastes.some((w) => {
        const dx = w.x - org.x;
        const dy = w.y - org.y;
        return dx * dx + dy * dy < 145 * 145;
      });

      // Cooling when powered off or idle
      if (!org.powered) {
        org.heat = Math.max(0, org.heat - 22 * dt);
        if (org.jammed && org.heat < 25) org.jammed = false;
        continue;
      }

      if (org.jammed) {
        // Emit occasional steam puff
        if (Math.random() < dt * 4) {
          this.spawnSparks(org.x + (Math.random() - 0.5) * 30, org.y - 25, 0xe8fcff, 1, 35);
        }
        continue;
      }

      const sludgeFactor = org.sludged ? 0.55 : 1.0;

      if (org.type === 'nucleus') {
        if (org.outputCount < org.maxOutput) {
          org.progress += (dt / org.processDuration) * sludgeFactor;
          org.heat = Math.max(0, org.heat - 3 * dt);
          if (org.progress >= 1) {
            org.progress = 0;
            org.outputCount += 1;
            org.flashTimer = 0.2;
          }
        }
        // Specialized Pathway auto-route mRNA → Rough ER
        if (this.flags.autoMrnaToEr && org.outputCount > 0) {
          const er = this.findBestTarget('rough_er');
          if (er) this.tryRoute(org, er);
        }
      } else if (org.type === 'rough_er') {
        if (org.inputCount > 0 && org.outputCount < org.maxOutput) {
          if (this.atp >= 2) {
            const step = (dt / org.processDuration) * this.processSpeedMult * sludgeFactor;
            org.progress += step;
            this.atp = Math.max(0, this.atp - 2.6 * dt);
            org.heat = Math.min(100, org.heat + 6.5 * this.heatWasteMult * dt);
            if (org.progress >= 1) {
              org.progress = 0;
              org.inputCount -= 1;
              org.outputCount += 1;
              org.flashTimer = 0.25;
              this.spawnSparks(org.x, org.y, 0x3ef0ff, 7, 75);
              if (Math.random() < 0.34 * this.heatWasteMult) {
                this.spawnWasteNear(org.x, org.y);
              }
            }
          }
        } else {
          org.heat = Math.max(0, org.heat - 7 * dt);
        }

        if (this.flags.autoErToGolgi && org.outputCount > 0) {
          const golgi = this.findBestTarget('golgi');
          if (golgi) this.tryRoute(org, golgi);
        }
      } else if (org.type === 'golgi') {
        if (org.inputCount > 0 && org.outputCount < org.maxOutput) {
          if (this.atp >= 2) {
            const step = (dt / org.processDuration) * this.processSpeedMult * sludgeFactor;
            org.progress += step;
            this.atp = Math.max(0, this.atp - 2.5 * dt);
            org.heat = Math.min(100, org.heat + 6.0 * this.heatWasteMult * dt);
            if (org.progress >= 1) {
              org.progress = 0;
              org.inputCount -= 1;
              org.outputCount += 1;
              org.flashTimer = 0.25;
              this.spawnSparks(org.x, org.y, 0xffbe42, 8, 85);
              // Automatically launch packaged vesicle to Cell Membrane Export Port!
              const port = this.organelles.find((o) => o.type === 'export_port');
              if (port) {
                this.tryRoute(org, port);
              }
            }
          }
        } else {
          org.heat = Math.max(0, org.heat - 7 * dt);
        }
      } else if (org.type === 'mitochondrion') {
        if (this.glucose >= 4 && this.oxygen >= 4 && this.atp < 195) {
          org.progress += (dt / org.processDuration) * sludgeFactor;
          org.heat = Math.min(100, org.heat + 5.2 * this.heatWasteMult * dt);
          if (org.progress >= 1) {
            org.progress = 0;
            this.glucose = Math.max(0, this.glucose - 4);
            this.oxygen = Math.max(0, this.oxygen - 4);
            const gain = Math.round(14 * this.mitoOutputMult);
            this.atp = Math.min(200, this.atp + gain);
            org.flashTimer = 0.22;
            this.spawnSparks(org.x, org.y, 0xffd24c, 8, 80);
            if (Math.random() < 0.22 * this.heatWasteMult) {
              this.spawnWasteNear(org.x, org.y);
            }
          }
        } else {
          org.heat = Math.max(0, org.heat - 8 * dt);
        }
      } else if (org.type === 'lysosome') {
        if (org.outputCount < org.maxOutput) {
          org.progress += (dt / org.processDuration) * sludgeFactor;
          if (org.progress >= 1) {
            org.progress = 0;
            org.outputCount += 1;
          }
        }
        org.heat = Math.max(0, org.heat - 8 * dt);
        if (this.flags.autoLysosome && org.outputCount > 0 && this.wastes.length > 0) {
          const w = this.findNearestWaste(org.x, org.y);
          if (w) this.dispatchEnzymeToWaste(org, w, 1);
        }
      }

      // Check overheat jam
      if (org.heat >= 100 && !org.jammed) {
        org.jammed = true;
        this.audio?.play('steam', { volume: 0.75 });
        this.showAlert(`${org.label} OVERHEATED — Tap to vent steam!`, 'danger', 3.0);
      }
    }

    // Update flying resource packets
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const p = this.packets[i];
      p.t += p.speed * dt;
      if (p.t >= 1) {
        this.onPacketArrived(p);
        this.packets.splice(i, 1);
      }
    }

    // Check Game Over
    if (this.health <= 0) {
      this.health = 0;
      this.screen = 'gameover';
      this.gameOverReason = 'Toxic cellular waste overwhelmed the organelles and stalled homeostasis.';
      if (this.score > this.bestScore) {
        this.bestScore = Math.floor(this.score);
        this.eventsBus.emit('bestScore', this.bestScore);
      }
      this.audio?.play('alarm', { volume: 0.8 });
      this.emitUIState();
    }
  }

  private onPacketArrived(p: PacketEntity): void {
    if (p.kind === 'mrna' && p.targetOrganelleId) {
      const dst = this.organelles.find((o) => o.id === p.targetOrganelleId);
      if (dst) {
        dst.inputCount = Math.min(dst.maxInput, dst.inputCount + 1);
        dst.flashTimer = 0.2;
        this.spawnSparks(dst.x, dst.y, 0xe86bff, 8, 70);
      }
    } else if (p.kind === 'protein' && p.targetOrganelleId) {
      const dst = this.organelles.find((o) => o.id === p.targetOrganelleId);
      if (dst) {
        dst.inputCount = Math.min(dst.maxInput, dst.inputCount + 1);
        dst.flashTimer = 0.2;
        this.spawnSparks(dst.x, dst.y, 0x3ef0ff, 8, 70);
      }
    } else if (p.kind === 'vesicle' && p.targetOrganelleId) {
      const dst = this.organelles.find((o) => o.id === p.targetOrganelleId);
      const px = dst ? dst.x : p.toX;
      const py = dst ? dst.y : p.toY;
      this.exportedInShift += 1;
      this.totalExported += 1;
      this.score += 100 + this.shift * 25;
      this.health = Math.min(100, this.health + 4);
      this.audio?.play('vesicle', { volume: 0.85, rate: 1.05 });
      this.spawnSparks(px, py, 0xffd24c, 18, 130);
      this.spawnPopup(px - 20, py - 45, `EXPORTED! +${100 + this.shift * 25}`, '#ffe072');
      this.cameras.main.shake(90, 0.003);

      // Check Shift Quota Complete!
      if (this.exportedInShift >= this.shiftQuota) {
        this.onShiftComplete();
      }
    } else if (p.kind === 'enzyme' && p.targetWasteId !== undefined) {
      this.damageWaste(p.targetWasteId, 1);
    }
  }

  private onShiftComplete(): void {
    this.score += 150 * this.shift;
    if (this.score > this.bestScore) {
      this.bestScore = Math.floor(this.score);
      this.eventsBus.emit('bestScore', this.bestScore);
    }
    this.upgrades = buildUpgradeChoices(this.flags);
    this.screen = 'upgrade';
    this.selectedOrgId = null;
    this.dragSourceId = null;
    this.audio?.play('upgrade', { volume: 0.9 });
    this.emitUIState();
  }

  private updateMotes(dt: number): void {
    for (let i = this.motes.length - 1; i >= 0; i--) {
      const m = this.motes[i];
      m.phase += dt * 3;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.x < 110 || m.x > WORLD_WIDTH - 110) m.vx *= -1;
      if (m.y < 120 || m.y > WORLD_HEIGHT - 110) m.vy *= -1;
      m.life -= dt;

      const vis = this.moteVisuals.get(m.id);
      if (vis) {
        vis.container.setPosition(m.x, m.y + Math.sin(m.phase) * 5);
        const alpha = m.life < 1.5 ? Math.max(0.15, m.life / 1.5) : 1;
        vis.container.setAlpha(alpha);
      }

      if (m.life <= 0) {
        this.motes.splice(i, 1);
        vis?.container.destroy();
        this.moteVisuals.delete(m.id);
      }
    }
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }

  private renderDynamicLayers(): void {
    // 1. Cytoskeleton transport lanes
    this.laneGfx.clear();
    const nuc = this.organelles.find((o) => o.type === 'nucleus');
    const ers = this.organelles.filter((o) => o.type === 'rough_er');
    const golgi = this.organelles.find((o) => o.type === 'golgi');
    const port = this.organelles.find((o) => o.type === 'export_port');

    if (nuc) {
      for (const er of ers) {
        this.drawLane(nuc.x, nuc.y, er.x, er.y, 0xd94dff, this.flags.autoMrnaToEr);
      }
    }
    if (golgi) {
      for (const er of ers) {
        this.drawLane(er.x, er.y, golgi.x, golgi.y, 0x2be6ff, this.flags.autoErToGolgi);
      }
      if (port) {
        this.drawLane(golgi.x, golgi.y, port.x, port.y, 0xffaa3b, true);
      }
    }

    // 2. Organelle rings, queue pips, pulse & heat states
    for (const org of this.organelles) {
      const vis = this.orgVisuals.get(org.id);
      if (!vis) continue;

      const breath = 1 + Math.sin(org.pulsePhase) * (org.powered ? 0.032 : 0.008);
      vis.sprite.setScale(org.baseScale * breath);

      if (!org.powered) {
        vis.sprite.setAlpha(0.45);
        vis.glow.setAlpha(0.05);
      } else if (org.flashTimer > 0) {
        vis.sprite.setAlpha(1);
        vis.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        vis.glow.setAlpha(0.32);
      } else {
        vis.sprite.setAlpha(1);
        vis.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        vis.glow.setAlpha(org.sludged ? 0.25 : 0.14);
      }
      vis.glow.setFillStyle(org.jammed ? 0xff4040 : org.sludged ? 0x9b30ff : org.color, vis.glow.alpha);

      // Power button styling
      if (org.type !== 'export_port') {
        vis.pwrBg.setFillStyle(org.powered ? 0x0a4452 : 0x3b1f2b, 0.92);
        vis.pwrBg.setStrokeStyle(1.5, org.powered ? 0x5eeeff : 0xff6e8a, 0.85);
        vis.pwrText.setText(org.powered ? 'PWR ON' : 'OFF');
        vis.pwrText.setColor(org.powered ? '#7dffb2' : '#ff8ea6');
      }

      // Diegetic progress & heat rings
      const g = vis.ringGfx;
      g.clear();

      const isSelected = this.selectedOrgId === org.id || this.dragSourceId === org.id;
      if (isSelected) {
        g.lineStyle(3.5, 0xffffff, 0.9);
        g.strokeCircle(0, 0, 72);
      }

      // Highlight valid drop targets while dragging/selected
      const activeSrcId = this.dragSourceId || this.selectedOrgId;
      if (activeSrcId && activeSrcId !== org.id) {
        const src = this.organelles.find((o) => o.id === activeSrcId);
        if (src && this.isValidRoutePair(src.type, org.type)) {
          const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 8);
          g.lineStyle(4, 0x7dffea, pulse);
          g.strokeCircle(0, 0, 75);
        }
      }

      // Base subtle track
      g.lineStyle(4, 0x03222d, 0.75);
      g.strokeCircle(0, 0, 64);

      // Work progress arc
      if (org.progress > 0.01) {
        g.lineStyle(4.5, org.color, 0.95);
        g.beginPath();
        g.arc(0, 0, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * org.progress, false);
        g.strokePath();
      }

      // Heat gauge arc (outer red-orange)
      if (org.heat > 25) {
        const heatRatio = Math.min(1, org.heat / 100);
        g.lineStyle(3.5, org.jammed ? 0xff2b55 : 0xff8c38, 0.9);
        g.beginPath();
        g.arc(0, 0, 58, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * heatRatio, false);
        g.strokePath();
      }

      // Input queue pips (left) & Output ready pips (right)
      for (let i = 0; i < org.inputCount; i++) {
        const a = Math.PI - 0.55 + i * 0.34;
        g.fillStyle(org.type === 'rough_er' ? 0xe86bff : 0x3ef0ff, 1);
        g.fillCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6);
        g.lineStyle(1.5, 0x031d26, 1);
        g.strokeCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6);
      }
      for (let i = 0; i < org.outputCount; i++) {
        const a = -0.55 + i * 0.34;
        const pipColor =
          org.type === 'nucleus'
            ? 0xe86bff
            : org.type === 'rough_er'
              ? 0x3ef0ff
              : org.type === 'golgi'
                ? 0xffbe42
                : 0x72ff59;
        g.fillStyle(pipColor, 1);
        g.fillCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6.5);
        g.lineStyle(1.5, 0x031d26, 1);
        g.strokeCircle(Math.cos(a) * 64, Math.sin(a) * 64, 6.5);
      }

      // Concise diegetic status line
      if (org.jammed) {
        vis.statusText.setText('OVERHEATED! TAP');
        vis.statusText.setColor('#ff7a92');
      } else if (!org.powered) {
        vis.statusText.setText('COOLING...');
        vis.statusText.setColor('#8bb8c2');
      } else if (org.sludged) {
        vis.statusText.setText('SLUDGED (-45%)');
        vis.statusText.setColor('#d88cff');
      } else if (org.type === 'nucleus') {
        vis.statusText.setText(`mRNA: ${org.outputCount}/${org.maxOutput}`);
        vis.statusText.setColor('#f0a8ff');
      } else if (org.type === 'rough_er') {
        vis.statusText.setText(`IN:${org.inputCount}  PRO:${org.outputCount}`);
        vis.statusText.setColor('#8ff3ff');
      } else if (org.type === 'golgi') {
        vis.statusText.setText(`PKG:${org.inputCount}  VES:${org.outputCount}`);
        vis.statusText.setColor('#ffd080');
      } else if (org.type === 'mitochondrion') {
        vis.statusText.setText('TAP FOR +ATP');
        vis.statusText.setColor('#ffe072');
      } else if (org.type === 'lysosome') {
        vis.statusText.setText(`ENZYMES: ${org.outputCount}/${org.maxOutput}`);
        vis.statusText.setColor('#a6ff94');
      } else {
        vis.statusText.setText(`${this.exportedInShift}/${this.shiftQuota} SENT`);
        vis.statusText.setColor('#8cf7e8');
      }
    }

    // 3. Waste visuals
    for (const w of this.wastes) {
      const vis = this.wasteVisuals.get(w.id);
      if (!vis) continue;
      const wobble = 1 + Math.sin(this.elapsed * 4 + w.id) * 0.05;
      vis.sprite.setScale(w.scale * wobble);
      vis.aura.setScale(0.95 + Math.sin(this.elapsed * 3.5 + w.id) * 0.12);
      vis.hpGfx.clear();
      if (w.maxHp > 1) {
        for (let i = 0; i < w.maxHp; i++) {
          vis.hpGfx.fillStyle(i < w.hp ? 0xd966ff : 0x22102c, 1);
          vis.hpGfx.fillCircle(-8 + i * 16, 36, 4.5);
        }
      }
    }

    // 4. Flying packets
    this.packetGfx.clear();
    for (const p of this.packets) {
      const u = 1 - p.t;
      const x = u * u * p.fromX + 2 * u * p.t * p.ctrlX + p.t * p.t * p.toX;
      const y = u * u * p.fromY + 2 * u * p.t * p.ctrlY + p.t * p.t * p.toY;

      this.packetGfx.fillStyle(p.color, 0.32);
      this.packetGfx.fillCircle(x, y, p.kind === 'vesicle' ? 16 : 12);
      this.packetGfx.fillStyle(p.color, 1);
      this.packetGfx.fillCircle(x, y, p.kind === 'vesicle' ? 9 : 6.5);
      this.packetGfx.fillStyle(0xffffff, 0.9);
      this.packetGfx.fillCircle(x - 2, y - 2, 3);
    }

    // 5. Sparks
    this.fxGfx.clear();
    for (const s of this.sparks) {
      const a = Math.max(0, s.life / s.maxLife);
      this.fxGfx.fillStyle(s.color, a);
      this.fxGfx.fillCircle(s.x, s.y, s.radius * (0.4 + 0.6 * a));
    }

    // 6. Drag tether beam
    this.tetherGfx.clear();
    if (this.dragSourceId) {
      const src = this.organelles.find((o) => o.id === this.dragSourceId);
      if (src) {
        this.tetherGfx.lineStyle(5, src.color, 0.4);
        this.tetherGfx.lineBetween(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
        this.tetherGfx.lineStyle(2.5, 0xffffff, 0.9);
        this.tetherGfx.lineBetween(src.x, src.y, this.pointerWorld.x, this.pointerWorld.y);
        this.tetherGfx.fillStyle(src.color, 0.85);
        this.tetherGfx.fillCircle(this.pointerWorld.x, this.pointerWorld.y, 8);
      }
    }
  }

  private drawLane(x1: number, y1: number, x2: number, y2: number, color: number, automated: boolean): void {
    this.laneGfx.lineStyle(automated ? 6 : 4, color, automated ? 0.48 : 0.3);
    this.laneGfx.lineBetween(x1, y1, x2, y2);

    // Flowing directional pulse beads
    const speed = automated ? 0.65 : 0.35;
    for (let k = 0; k < 2; k++) {
      const t = (this.elapsed * speed + k * 0.5) % 1;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      this.laneGfx.fillStyle(color, automated ? 0.92 : 0.65);
      this.laneGfx.fillCircle(px, py, automated ? 5 : 3.5);
    }
  }

  private isValidRoutePair(src: OrganelleType, dst: OrganelleType): boolean {
    return (
      (src === 'nucleus' && dst === 'rough_er') ||
      (src === 'rough_er' && dst === 'golgi') ||
      (src === 'golgi' && dst === 'export_port')
    );
  }

  public getUIState(): CellUIState {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      atp: this.atp,
      glucose: this.glucose,
      oxygen: this.oxygen,
      health: this.health,
      toxins: this.toxins,
      shift: this.shift,
      exportedInShift: this.exportedInShift,
      shiftQuota: this.shiftQuota,
      totalExported: this.totalExported,
      glycogenCooldown: this.glycogenCooldown,
      glycogenMaxCooldown: this.glycogenMaxCooldown,
      alertText: this.alertText,
      alertType: this.alertType,
      tipText: this.tipText,
      paused: this.paused,
      muted: this.audio ? this.audio.isMuted() : false,
      upgrades: this.upgrades,
      gameOverReason: this.gameOverReason,
    };
  }

  private emitUIState(): void {
    this.eventsBus.emit('state', this.getUIState());
  }

  public getWasteCount(): number {
    return this.wastes.length;
  }

  public getOrganelleCount(): number {
    return this.organelles.length;
  }
}

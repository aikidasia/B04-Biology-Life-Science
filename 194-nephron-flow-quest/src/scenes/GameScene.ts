import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { WAVES } from '../config/waves';
import { platformStorage } from '../platform';
import { NephronPath, WORLD_H, WORLD_W } from '../systems/NephronPath';
import type {
  GameScreen,
  GameStateSnapshot,
  MoleculeKind,
  PowerupKind,
  PumpState,
  SaveRecord,
} from '../types';
import { HudOverlay } from '../ui/HudOverlay';

interface MoleculeEntity {
  id: number;
  kind: MoleculeKind;
  t: number;
  lateralOffset: number;
  speedScale: number;
  sprite: Phaser.GameObjects.Image;
  reclaiming: boolean;
  reclaimTarget?: Phaser.Math.Vector2;
  dragged: boolean;
  reclaimedByManual: boolean;
  powerupPickup?: PowerupKind;
  wobblePhase: number;
}

interface PumpEntity {
  id: number;
  label: string;
  t: number;
  minT: number;
  maxT: number;
  side: number;
  state: PumpState;
  damageTimer: number;
  sprite: Phaser.GameObjects.Image;
  hitZone: Phaser.GameObjects.Zone;
  statusText: Phaser.GameObjects.Text;
  dragging: boolean;
  dragMoved: boolean;
  beamPulse: number;
}

interface ValveEntity {
  id: number;
  t: number;
  leaking: boolean;
  leakTimer: number;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
}

interface AquaporinEntity {
  t: number;
  sprite: Phaser.GameObjects.Image;
}

export class GameScene extends Phaser.Scene {
  private path!: NephronPath;
  private audio!: AudioManager;
  private hud!: HudOverlay;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;

  private bgImage!: Phaser.GameObjects.Image;
  private staticPipeGfx!: Phaser.GameObjects.Graphics;
  private dynamicFlowGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private glomerulusSprite!: Phaser.GameObjects.Image;
  private excretionLabel!: Phaser.GameObjects.Text;
  private zoneLabels: Phaser.GameObjects.Text[] = [];

  private pumps: PumpEntity[] = [];
  private valves: ValveEntity[] = [];
  private aquaporins: AquaporinEntity[] = [];
  private molecules: MoleculeEntity[] = [];
  private nextMolId = 1;

  // Game State
  private screen: GameScreen = 'title';
  private paused = false;
  private simTime = 0;
  private score = 0;
  private hydration = 86;
  private purity = 100;
  private adh = 100;
  private adhActiveTimer = 0;
  private nutrientsReclaimed = 0;
  private waterReclaimed = 0;
  private ureaExcreted = 0;
  private combo = 0;
  private comboTimer = 0;

  private waveIndex = 0;
  private waveElapsed = 0;
  private spawnTimer = 0;
  private powerupSpawnTimer = 11;
  private isHeatwave = false;
  private heatwaveTimer = 0;
  private isToxicSurge = false;
  private toxicSurgeTimer = 0;
  private narrowAmount = 0;
  private triggeredHeatwaves = new Set<number>();
  private triggeredSurges = new Set<number>();
  private failReason = '';
  private cueTimer = 0;

  // Power-ups
  private charges: Record<PowerupKind, number> = {
    turbo: 1,
    magnet: 1,
    autoinjector: 1,
  };
  private activeTimers: Record<PowerupKind, number> = {
    turbo: 0,
    magnet: 0,
    autoinjector: 0,
  };

  // Dragging state
  private draggedMolecule: MoleculeEntity | null = null;
  private draggedPump: PumpEntity | null = null;

  // Persistence
  private saveRecord: SaveRecord = {
    schemaVersion: 1,
    highScore: 0,
    bestWave: 1,
    muted: false,
  };
  private unsubscribeAutoSave?: () => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('GameScene');
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.simTime = 0;
    this.pumps = [];
    this.valves = [];
    this.aquaporins = [];
    this.molecules = [];
    this.zoneLabels = [];
    this.draggedMolecule = null;
    this.draggedPump = null;
  }

  public create(): void {
    this.path = new NephronPath();
    this.audio = new AudioManager(this, this.saveRecord.muted);

    // Load saved records asynchronously without blocking startup
    platformStorage.loadRecords().then((rec) => {
      this.saveRecord = rec;
      this.audio.setMuted(rec.muted);
    });
    this.unsubscribeAutoSave = platformStorage.registerAutoSave(() => this.saveRecord);

    // 1. Background image (world-space, scaled to cover)
    this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, 'nephron_bg').setDepth(0);

    // 2. Piping graphics layers
    this.staticPipeGfx = this.add.graphics().setDepth(5);
    this.path.drawStaticPiping(this.staticPipeGfx);

    this.dynamicFlowGfx = this.add.graphics().setDepth(8);
    this.fxGfx = this.add.graphics().setDepth(28);

    // 3. Glomerulus entrance on the left (seamlessly joins Bowman's capsule to proximal tubule)
    this.glomerulusSprite = this.add
      .image(134, 278, 'glomerulus')
      .setDisplaySize(192, 192)
      .setDepth(18);

    // Biological diagram anatomical labels (subtle, clean, never overlapping pipes)
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Varela Round, sans-serif',
      fontSize: '12px',
      color: '#bfe8ec',
      stroke: '#0b1d28',
      strokeThickness: 3,
    };
    this.zoneLabels.push(
      this.add.text(132, 382, 'GLOMERULUS\n(Filtration)', { ...labelStyle, align: 'center', color: '#ffb5a0' }).setOrigin(0.5).setDepth(14),
      this.add.text(285, 114, 'CORAL BLOODSTREAM', { ...labelStyle, color: '#ff9682' }).setOrigin(0.5).setDepth(14),
      this.add.text(392, 548, 'LOOP OF HENLE', labelStyle).setOrigin(0.5).setDepth(14),
      this.add.text(1010, 198, 'COLLECTING DUCT', { ...labelStyle, color: '#7bf1e6' }).setOrigin(0.5).setDepth(14)
    );
    this.excretionLabel = this.add
      .text(1092, 594, 'EXCRETION →', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '14px',
        color: '#e879c8',
        stroke: '#160c1a',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(14);

    // 4. Create Reabsorption Pumps
    this.createPumps();

    // 5. Create Aquaporin Water Channels along the Collecting Duct
    this.createAquaporins();

    // 6. Create Leaky Valve stations (hidden/sealed until Toxic Surge)
    this.createValves();

    // 7. Create HUD Overlay on a dedicated unzoomed UI camera
    this.hud = new HudOverlay(this, {
      onStart: () => this.startGame(),
      onRestart: () => this.startGame(),
      onToggleMute: () => {
        const m = this.audio.toggleMute();
        this.saveRecord.muted = m;
        platformStorage.saveRecords(this.saveRecord);
      },
      onTriggerAdh: () => this.triggerAdh(),
      onUsePowerup: (kind) => this.usePowerup(kind),
    });

    const hudRoot = this.hud.getRoot();
    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.uiCamera.setScroll(0, 0).setZoom(1);
    this.cameras.main.ignore(hudRoot);
    for (const child of this.children.list) {
      if (child !== hudRoot) {
        this.uiCamera.ignore(child);
      }
    }

    // 8. Input bindings (Mouse, Touch, Keyboard, Gamepad)
    this.setupInputs();

    // 9. Responsive Camera & HUD layout
    this.applyLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Pre-populate ambient molecules so the title screen is alive!
    this.seedAmbientMolecules();

    // Expose deterministic window.game handle
    this.registerWindowHandle();

    // Clean up on shutdown
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
      }
      this.audio.destroy();
    });
  }

  private createPumps(): void {
    for (const spec of this.path.pumpSpecs) {
      const sample = this.path.sampleTubule(spec.baseT);
      const px = sample.x + sample.nx * spec.side * 34;
      const py = sample.y + sample.ny * spec.side * 34;
      const angle = Math.atan2(sample.ny * spec.side, sample.nx * spec.side);

      const sprite = this.add
        .image(px, py, 'pumps', 0)
        .setDisplaySize(76, 76)
        .setRotation(angle)
        .setDepth(22);

      const hitZone = this.add
        .zone(px, py, 86, 86)
        .setInteractive({ useHandCursor: true })
        .setDepth(25);

      const statusText = this.add
        .text(px, py + (spec.side < 0 ? -42 : 42), 'ON', {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '12px',
          color: '#ffd166',
          stroke: '#161b26',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(26);

      const pump: PumpEntity = {
        id: spec.id,
        label: spec.label,
        t: spec.baseT,
        minT: spec.minT,
        maxT: spec.maxT,
        side: spec.side,
        state: 'active',
        damageTimer: 0,
        sprite,
        hitZone,
        statusText,
        dragging: false,
        dragMoved: false,
        beamPulse: 0,
      };

      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
        if (this.screen !== 'playing') return;
        ev.stopPropagation();
        this.audio.unlockAndStartBgm();
        pump.dragging = true;
        pump.dragMoved = false;
        this.draggedPump = pump;
        void pointer;
      });

      this.pumps.push(pump);
    }
  }

  private createAquaporins(): void {
    for (const t of this.path.aquaporinTs) {
      const s = this.path.sampleTubule(t);
      // Place straddling the right wall of the collecting duct facing the capillary
      const ax = s.x + 26;
      const ay = s.y;
      const sprite = this.add
        .image(ax, ay, 'aquaporins', 0)
        .setDisplaySize(90, 90)
        .setRotation(Math.PI / 2)
        .setDepth(21)
        .setInteractive({ useHandCursor: true });

      sprite.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        if (this.screen !== 'playing') return;
        ev.stopPropagation();
        this.audio.unlockAndStartBgm();
        this.triggerAdh();
      });

      this.aquaporins.push({ t, sprite });
    }
  }

  private createValves(): void {
    this.path.valveTs.forEach((t, idx) => {
      const s = this.path.sampleTubule(t);
      const ring = this.add
        .circle(s.x, s.y, 40, 0xe879c8, 0.22)
        .setStrokeStyle(3, 0xe879c8, 0.95)
        .setDepth(18)
        .setVisible(false);

      const sprite = this.add
        .image(s.x, s.y, 'hazards', 2)
        .setDisplaySize(96, 96)
        .setDepth(20)
        .setVisible(false)
        .setInteractive({ useHandCursor: true });

      const valve: ValveEntity = {
        id: idx,
        t,
        leaking: false,
        leakTimer: 0,
        sprite,
        ring,
      };

      sprite.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        if (this.screen !== 'playing' || !valve.leaking) return;
        ev.stopPropagation();
        this.audio.unlockAndStartBgm();
        this.sealValve(valve);
      });

      this.valves.push(valve);
    });
  }

  private setupInputs(): void {
    // Global pointer move/up for dragging pumps or molecules
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

      if (this.draggedPump) {
        const p = this.draggedPump;
        const newT = this.path.projectToTubuleT(wp.x, wp.y, p.minT, p.maxT);
        if (Math.abs(newT - p.t) > 0.008) {
          p.dragMoved = true;
          p.t = newT;
          this.syncPumpTransform(p);
        }
      } else if (this.draggedMolecule) {
        const m = this.draggedMolecule;
        m.sprite.setPosition(wp.x, wp.y);
      }
    });

    this.input.on('pointerup', () => {
      if (this.draggedPump) {
        const p = this.draggedPump;
        if (!p.dragMoved) {
          this.handlePumpTap(p);
        }
        p.dragging = false;
        this.draggedPump = null;
      }
      if (this.draggedMolecule) {
        const m = this.draggedMolecule;
        m.dragged = false;
        this.finishMoleculeDrag(m);
        this.draggedMolecule = null;
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.audio.unlockAndStartBgm();
      if (this.screen === 'title' || this.screen === 'gameover' || this.screen === 'victory') {
        this.startGame();
      } else if (this.screen === 'playing') {
        this.triggerAdh();
      }
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing') {
        this.startGame();
      }
    });
    this.input.keyboard?.on('keydown-ONE', () => this.usePowerup('turbo'));
    this.input.keyboard?.on('keydown-TWO', () => this.usePowerup('magnet'));
    this.input.keyboard?.on('keydown-THREE', () => this.usePowerup('autoinjector'));
    this.input.keyboard?.on('keydown-M', () => {
      const m = this.audio.toggleMute();
      this.saveRecord.muted = m;
      platformStorage.saveRecords(this.saveRecord);
    });
  }

  private applyLayout(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;

    // Fit 1280x720 world cleanly inside any landscape or narrow viewport with HUD headroom
    const zoomX = width / WORLD_W;
    const zoomY = height / WORLD_H;
    const zoom = Math.min(zoomX, zoomY);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);

    // Scale background to cover full visible viewport behind camera
    const visibleW = width / zoom;
    const visibleH = height / zoom;
    const bgScale = Math.max(visibleW / 2048, visibleH / 1024);
    this.bgImage.setScale(bgScale);

    this.hud.layout(width, height);
  }

  private syncPumpTransform(p: PumpEntity): void {
    const s = this.path.sampleTubule(p.t);
    const px = s.x + s.nx * p.side * 34;
    const py = s.y + s.ny * p.side * 34;
    const angle = Math.atan2(s.ny * p.side, s.nx * p.side);
    p.sprite.setPosition(px, py).setRotation(angle);
    p.hitZone.setPosition(px, py);
    p.statusText.setPosition(px, py + (p.side < 0 ? -42 : 42));
  }

  private handlePumpTap(p: PumpEntity): void {
    if (p.state === 'damaged') {
      // Instant repair!
      p.state = 'active';
      p.damageTimer = 0;
      p.sprite.setFrame(0);
      p.statusText.setText('ON').setColor('#ffd166');
      this.audio.play('sfx_valve_seal', 0.65);
      this.spawnFloatingText(p.sprite.x, p.sprite.y - 26, 'REPAIRED!', '#7bf1e6');
      return;
    }

    if (p.state === 'active') {
      p.state = 'shielded';
      p.sprite.setFrame(1);
      p.statusText.setText('SHIELD').setColor('#7bf1e6');
      this.audio.play('sfx_pump_toggle', 0.55);
    } else {
      p.state = 'active';
      p.sprite.setFrame(0);
      p.statusText.setText('ON').setColor('#ffd166');
      this.audio.play('sfx_pump_toggle', 0.55);
    }
  }

  private sealValve(valve: ValveEntity): void {
    valve.leaking = false;
    valve.leakTimer = 0;
    valve.sprite.setFrame(2);
    valve.ring.setVisible(false);
    this.score += 60;
    this.audio.play('sfx_valve_seal', 0.7);
    this.spawnFloatingText(valve.sprite.x, valve.sprite.y - 30, 'VALVE SEALED +60', '#7bf1e6');
    this.time.delayedCall(1200, () => {
      if (!valve.leaking) {
        valve.sprite.setVisible(false);
      }
    });
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('sfx_ui_click', 0.55);

    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.hydration = 86;
    this.purity = 100;
    this.adh = 100;
    this.adhActiveTimer = 0;
    this.nutrientsReclaimed = 0;
    this.waterReclaimed = 0;
    this.ureaExcreted = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.waveIndex = 0;
    this.waveElapsed = 0;
    this.spawnTimer = 0.25;
    this.powerupSpawnTimer = 12;
    this.isHeatwave = false;
    this.heatwaveTimer = 0;
    this.isToxicSurge = false;
    this.toxicSurgeTimer = 0;
    this.narrowAmount = 0;
    this.triggeredHeatwaves.clear();
    this.triggeredSurges.clear();
    this.failReason = '';
    this.cueTimer = 9;

    this.charges = { turbo: 1, magnet: 1, autoinjector: 1 };
    this.activeTimers = { turbo: 0, magnet: 0, autoinjector: 0 };

    // Reset pumps
    for (let i = 0; i < this.pumps.length; i++) {
      const p = this.pumps[i];
      p.t = this.path.pumpSpecs[i].baseT;
      p.state = 'active';
      p.damageTimer = 0;
      p.sprite.setFrame(0);
      p.statusText.setText('ON').setColor('#ffd166');
      this.syncPumpTransform(p);
    }

    // Reset valves
    for (const v of this.valves) {
      v.leaking = false;
      v.leakTimer = 0;
      v.sprite.setVisible(false);
      v.ring.setVisible(false);
    }

    // Clear existing molecules and seed a couple fresh ones
    this.clearMolecules();
    this.spawnMolecule('glucose', 0.04);
    this.spawnMolecule('water', 0.12);

    const w = WAVES[0];
    this.hud.showBanner(`WAVE 1: ${w.name.toUpperCase()} (${w.tempC}°C)`, 0x12394a, 0x7bf1e6, 2.8);
    this.hud.showCue(true, 'Pumps auto-reclaim Gold Nutrients • Tap ADH for Water • Tap Pumps to shield Acid!');
  }

  private clearMolecules(): void {
    for (const m of this.molecules) {
      m.sprite.destroy();
    }
    this.molecules = [];
    this.draggedMolecule = null;
  }

  private seedAmbientMolecules(): void {
    const kinds: MoleculeKind[] = ['glucose', 'water', 'urea', 'amino', 'water', 'glucose', 'urea'];
    kinds.forEach((k, i) => {
      this.spawnMolecule(k, 0.08 + i * 0.13);
    });
  }

  private spawnMolecule(kind: MoleculeKind, startT = 0.01, powerupPickup?: PowerupKind): void {
    const s = this.path.sampleTubule(startT);
    const lateral = Phaser.Math.FloatBetween(-7, 7);
    const mx = s.x + s.nx * lateral;
    const my = s.y + s.ny * lateral;

    let sprite: Phaser.GameObjects.Image;
    if (powerupPickup) {
      const pFrame = powerupPickup === 'turbo' ? 0 : powerupPickup === 'magnet' ? 1 : 2;
      sprite = this.add.image(mx, my, 'powerups', pFrame).setDisplaySize(72, 72).setDepth(24);
    } else if (kind === 'acid') {
      sprite = this.add.image(mx, my, 'hazards', 0).setDisplaySize(72, 72).setDepth(23);
    } else {
      const frame = kind === 'glucose' ? 0 : kind === 'amino' ? 1 : kind === 'water' ? 2 : 3;
      sprite = this.add.image(mx, my, 'molecules', frame).setDisplaySize(64, 64).setDepth(22);
    }

    if (this.uiCamera) {
      this.uiCamera.ignore(sprite);
    }

    const mol: MoleculeEntity = {
      id: this.nextMolId++,
      kind,
      t: startT,
      lateralOffset: lateral,
      speedScale: Phaser.Math.FloatBetween(0.92, 1.08),
      sprite,
      reclaiming: false,
      dragged: false,
      reclaimedByManual: false,
      powerupPickup,
      wobblePhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
    };

    // Direct tap/drag interaction on molecules & pickups!
    sprite.setInteractive({ useHandCursor: true });
    sprite.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      if (this.screen !== 'playing' || mol.reclaiming) return;
      ev.stopPropagation();
      this.audio.unlockAndStartBgm();

      if (mol.powerupPickup) {
        this.collectPowerupOrb(mol);
        return;
      }

      if (mol.kind === 'glucose' || mol.kind === 'amino') {
        // Immediate tap-reclaim OR drag-reclaim! Start dragging; if released quickly, still reclaims!
        mol.dragged = true;
        this.draggedMolecule = mol;
      } else if (mol.kind === 'water' && mol.t >= this.path.collectingDuctStartT - 0.05) {
        // Tapping water in collecting duct triggers ADH if available
        this.triggerAdh();
      } else if (mol.kind === 'urea') {
        mol.dragged = true;
        this.draggedMolecule = mol;
      }
    });

    this.molecules.push(mol);
  }

  private finishMoleculeDrag(mol: MoleculeEntity): void {
    if (mol.reclaiming || !mol.sprite.active) return;
    if (mol.kind === 'glucose' || mol.kind === 'amino') {
      // Tap or drag reclaims the golden nutrient directly into the coral bloodstream!
      this.beginReclaim(mol, true);
    } else if (mol.kind === 'urea') {
      // Check if player accidentally dragged urea onto the bloodstream capillary
      const cap = this.path.nearestCapillaryPoint(mol.sprite.x, mol.sprite.y);
      const distCap = Phaser.Math.Distance.Between(mol.sprite.x, mol.sprite.y, cap.x, cap.y);
      if (distCap < 44) {
        this.purity = Math.max(0, this.purity - 8);
        this.audio.play('sfx_urea_leak', 0.65);
        this.spawnFloatingText(mol.sprite.x, mol.sprite.y - 20, 'UREA IN BLOOD -8%', '#e879c8');
        this.destroyMolecule(mol);
      } else {
        // Snap back to tubule
        const s = this.path.sampleTubule(mol.t);
        mol.sprite.setPosition(s.x, s.y);
      }
    }
  }

  private collectPowerupOrb(mol: MoleculeEntity): void {
    const kind = mol.powerupPickup!;
    this.charges[kind] = Math.min(3, this.charges[kind] + 1);
    this.audio.play('sfx_powerup', 0.65);
    const names: Record<PowerupKind, string> = {
      turbo: '+1 TURBO VALVE',
      magnet: '+1 ION MAGNET',
      autoinjector: '+1 AUTO-ADH',
    };
    this.spawnFloatingText(mol.sprite.x, mol.sprite.y - 24, names[kind], '#ffd166');
    this.destroyMolecule(mol);
  }

  public triggerAdh(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();

    if (this.adh < 18 && this.activeTimers.autoinjector <= 0) {
      this.audio.play('sfx_ui_click', 0.3);
      return;
    }

    if (this.activeTimers.autoinjector <= 0) {
      this.adh = Math.max(0, this.adh - 22);
    }
    this.adhActiveTimer = Math.max(this.adhActiveTimer, 4.2);
    this.audio.play('sfx_adh', 0.65);
    this.spawnFloatingText(1070, 355, 'ADH AQUAPORINS OPEN!', '#7bf1e6');
  }

  public usePowerup(kind: PowerupKind): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    if (this.charges[kind] <= 0 || this.activeTimers[kind] > 0) return;

    this.charges[kind]--;
    this.audio.play('sfx_powerup', 0.72);

    if (kind === 'turbo') {
      this.activeTimers.turbo = 6.0;
      this.narrowAmount = 0;
      this.hud.showBanner('TURBO VALVES ACTIVE! FLOW BOOSTED & DUCTS CLEARED!', 0x3b1f18, 0xffd166, 2.4);
    } else if (kind === 'magnet') {
      this.activeTimers.magnet = 6.0;
      this.hud.showBanner('ION MAGNET ACTIVE! RECLAIMING ALL NUTRIENTS!', 0x163848, 0xffd166, 2.4);
    } else if (kind === 'autoinjector') {
      this.activeTimers.autoinjector = 10.0;
      this.adh = 100;
      this.adhActiveTimer = 10.0;
      this.hud.showBanner('ADH AUTO-INJECTOR ACTIVE! WATER CHANNELS LOCKED OPEN!', 0x104a52, 0x7bf1e6, 2.4);
    }
  }

  private beginReclaim(mol: MoleculeEntity, manual: boolean): void {
    if (mol.reclaiming) return;
    mol.reclaiming = true;
    mol.reclaimedByManual = manual;
    mol.reclaimTarget = this.path.nearestCapillaryPoint(mol.sprite.x, mol.sprite.y);
    mol.sprite.disableInteractive();
  }

  private completeReclaim(mol: MoleculeEntity): void {
    if (mol.kind === 'glucose' || mol.kind === 'amino') {
      this.nutrientsReclaimed++;
      this.combo++;
      this.comboTimer = 3.2;
      const basePts = mol.kind === 'glucose' ? 25 : 30;
      const bonus = (mol.reclaimedByManual ? 15 : 0) + Math.min(25, this.combo * 3);
      const pts = basePts + bonus;
      this.score += pts;
      // Reclaiming glucose/amino fuels cellular ATP -> recharges ADH!
      this.adh = Math.min(100, this.adh + 4.5);
      this.audio.play('sfx_reclaim', 0.55);
      this.spawnFloatingText(
        mol.sprite.x,
        mol.sprite.y - 16,
        mol.reclaimedByManual ? `+${pts} MANUAL!` : `+${pts}`,
        '#ffd166'
      );
    } else if (mol.kind === 'water') {
      this.waterReclaimed++;
      this.hydration = Math.min(100, this.hydration + 5.2);
      this.score += 20;
      this.audio.play('sfx_water', 0.6);
      this.spawnFloatingText(mol.sprite.x, mol.sprite.y - 16, '+5% H₂O', '#7bf1e6');
    }
    this.destroyMolecule(mol);
  }

  private destroyMolecule(mol: MoleculeEntity): void {
    if (this.draggedMolecule === mol) {
      this.draggedMolecule = null;
    }
    mol.sprite.destroy();
    const idx = this.molecules.indexOf(mol);
    if (idx !== -1) {
      this.molecules.splice(idx, 1);
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '15px',
        color,
        stroke: '#0d1c26',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(45);

    if (this.uiCamera) {
      this.uiCamera.ignore(t);
    }

    this.tweens.add({
      targets: t,
      y: y - 34,
      alpha: 0,
      duration: 780,
      ease: 'Cubic.Out',
      onComplete: () => t.destroy(),
    });
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed && this.screen === 'playing' && this.adhActiveTimer <= 0.1) {
        this.triggerAdh();
      }
      if (pad.buttons[9]?.pressed && this.screen !== 'playing') {
        this.startGame();
      }
    }
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    this.pollGamepad();

    // Gentle glomerulus filtration pulse
    const glomPulse = 1 + 0.035 * Math.sin(this.simTime * (this.activeTimers.turbo > 0 ? 11 : 5));
    this.glomerulusSprite.setScale((192 / 512) * glomPulse);

    const flowMult = this.activeTimers.turbo > 0 ? 1.85 : 1.0;
    const adhOpen = this.adhActiveTimer > 0 || this.activeTimers.autoinjector > 0;

    // Update dynamic pipe flow visuals
    this.path.drawDynamicFlow(this.dynamicFlowGfx, this.simTime, flowMult, this.narrowAmount, adhOpen);
    this.fxGfx.clear();

    // Sync aquaporin open/closed sprite frames
    for (const aq of this.aquaporins) {
      aq.sprite.setFrame(adhOpen ? 1 : 0);
    }

    if (this.screen === 'playing') {
      this.updatePlaying(dt, flowMult, adhOpen);
    } else {
      // Ambient live background animation on title/gameover/victory
      this.updateAmbient(dt);
    }

    // Update HUD
    const wCfg = WAVES[Math.min(this.waveIndex, WAVES.length - 1)];
    this.hud.update(
      {
        screen: this.screen,
        hydration: this.hydration,
        purity: this.purity,
        adh: this.adh,
        adhActive: adhOpen,
        score: this.score,
        highScore: this.saveRecord.highScore,
        nutrientsReclaimed: this.nutrientsReclaimed,
        waterReclaimed: this.waterReclaimed,
        wave: wCfg.wave,
        maxWaves: WAVES.length,
        waveName: wCfg.name,
        tempC: wCfg.tempC,
        waveProgress: this.waveElapsed / wCfg.durationSec,
        isHeatwave: this.isHeatwave,
        isToxicSurge: this.isToxicSurge,
        muted: this.audio.isMuted(),
        charges: this.charges,
        activeTimers: this.activeTimers,
        failReason: this.failReason,
      },
      dt
    );
  }

  private updateAmbient(dt: number): void {
    for (let i = this.molecules.length - 1; i >= 0; i--) {
      const m = this.molecules[i];
      m.t += 0.05 * dt * m.speedScale;
      if (m.t >= 1) {
        m.t = 0.01;
      }
      const s = this.path.sampleTubule(m.t);
      const wob = Math.sin(this.simTime * 3 + m.wobblePhase) * 4;
      m.sprite.setPosition(s.x + s.nx * (m.lateralOffset + wob), s.y + s.ny * (m.lateralOffset + wob));
    }
  }

  private updatePlaying(dt: number, flowMult: number, adhOpen: boolean): void {
    const wCfg = WAVES[Math.min(this.waveIndex, WAVES.length - 1)];
    this.waveElapsed += dt;

    // Tutorial cue fade
    if (this.cueTimer > 0) {
      this.cueTimer -= dt;
      if (this.cueTimer <= 0) {
        this.hud.showCue(false);
      }
    }

    // Combo decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    // Power-up timers
    for (const k of ['turbo', 'magnet', 'autoinjector'] as PowerupKind[]) {
      if (this.activeTimers[k] > 0) {
        this.activeTimers[k] = Math.max(0, this.activeTimers[k] - dt);
      }
    }

    // ADH regeneration & active timer
    if (this.activeTimers.autoinjector > 0) {
      this.adh = 100;
      this.adhActiveTimer = Math.max(this.adhActiveTimer, 0.5);
    } else {
      if (this.adhActiveTimer > 0) {
        this.adhActiveTimer = Math.max(0, this.adhActiveTimer - dt);
      } else {
        this.adh = Math.min(100, this.adh + 7.5 * dt);
      }
    }

    // Check scheduled Dehydration Heatwaves
    for (const sec of wCfg.heatwaveAtSec) {
      if (this.waveElapsed >= sec && !this.triggeredHeatwaves.has(sec)) {
        this.triggeredHeatwaves.add(sec);
        this.isHeatwave = true;
        this.heatwaveTimer = 9.0;
        this.audio.play('sfx_surge_alarm', 0.55);
        this.hud.showBanner('DESERT HEATWAVE! INJECT ADH TO SAVE WATER!', 0x4d1e17, 0xffd166, 3.2);
      }
    }
    if (this.heatwaveTimer > 0) {
      this.heatwaveTimer -= dt;
      if (this.heatwaveTimer <= 0) {
        this.isHeatwave = false;
      }
    }

    // Check scheduled Toxic Chemical Surges
    for (const sec of wCfg.surgeAtSec) {
      if (this.waveElapsed >= sec && !this.triggeredSurges.has(sec)) {
        this.triggeredSurges.add(sec);
        this.isToxicSurge = true;
        this.toxicSurgeTimer = 10.5;
        this.audio.play('sfx_surge_alarm', 0.65);
        this.hud.showBanner('TOXIC CHEMICAL SURGE! SEAL VALVES & SHIELD ACID!', 0x3b122c, 0xe879c8, 3.4);
        this.activateLeakyValves(wCfg.leakyValveCount);
      }
    }
    if (this.toxicSurgeTimer > 0) {
      this.toxicSurgeTimer -= dt;
      if (wCfg.narrowingEnabled && this.activeTimers.turbo <= 0) {
        this.narrowAmount = Math.min(1, this.narrowAmount + dt * 0.9);
      } else {
        this.narrowAmount = Math.max(0, this.narrowAmount - dt * 1.8);
      }
      if (this.toxicSurgeTimer <= 0) {
        this.isToxicSurge = false;
      }
    } else {
      this.narrowAmount = Math.max(0, this.narrowAmount - dt * 1.2);
    }

    // Desert dehydration drain
    const drain = wCfg.dehydrationDrainPerSec + (this.isHeatwave ? wCfg.heatwaveDrainBonus : 0);
    this.hydration = Math.max(0, this.hydration - drain * dt);

    // Spawn molecules from high-pressure Glomerulus
    const effectiveInterval = wCfg.spawnIntervalSec * (this.isToxicSurge ? 0.72 : 1.0);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = effectiveInterval;
      this.spawnMolecule(this.pickMoleculeKind(wCfg));
    }

    // Occasional floating power-up orb
    this.powerupSpawnTimer -= dt;
    if (this.powerupSpawnTimer <= 0) {
      this.powerupSpawnTimer = Phaser.Math.FloatBetween(13, 18);
      const kinds: PowerupKind[] = ['turbo', 'magnet', 'autoinjector'];
      const pick = kinds[Math.floor(Math.random() * kinds.length)];
      this.spawnMolecule('glucose', 0.01, pick);
    }

    // Update Leaky Valves
    for (const v of this.valves) {
      if (!v.leaking) continue;
      v.ring.setScale(1 + 0.14 * Math.sin(this.simTime * 10));
      v.leakTimer -= dt;
      if (v.leakTimer <= 0) {
        v.leakTimer = 1.65;
        this.purity = Math.max(0, this.purity - 4.5);
        this.audio.play('sfx_urea_leak', 0.5);
        this.spawnFloatingText(v.sprite.x, v.sprite.y - 26, 'VALVE LEAK -4.5%', '#e879c8');
      }
    }

    // Update Pumps (auto-recover after 4.5s if not manually tapped)
    for (const p of this.pumps) {
      if (p.beamPulse > 0) p.beamPulse = Math.max(0, p.beamPulse - dt * 2.5);
      if (p.state === 'damaged') {
        p.damageTimer -= dt;
        if (p.damageTimer <= 0) {
          p.state = 'active';
          p.sprite.setFrame(0);
          p.statusText.setText('ON').setColor('#ffd166');
        }
      }
    }

    // Update Molecules & Pump/Aquaporin Interactions
    for (let i = this.molecules.length - 1; i >= 0; i--) {
      const m = this.molecules[i];

      if (m.reclaiming && m.reclaimTarget) {
        const dx = m.reclaimTarget.x - m.sprite.x;
        const dy = m.reclaimTarget.y - m.sprite.y;
        const dist = Math.hypot(dx, dy);
        const step = 420 * dt;
        if (dist <= step + 6) {
          this.completeReclaim(m);
        } else {
          m.sprite.x += (dx / dist) * step;
          m.sprite.y += (dy / dist) * step;
          m.sprite.setScale(Math.max(0.04, m.sprite.scaleX * (1 - 0.8 * dt)));
          // Glowing trail line
          this.fxGfx.lineStyle(3, m.kind === 'water' ? 0x7bf1e6 : 0xffd166, 0.75);
          this.fxGfx.lineBetween(m.sprite.x, m.sprite.y, m.reclaimTarget.x, m.reclaimTarget.y);
        }
        continue;
      }

      if (m.dragged) continue;

      // Narrowing duct slows flow in Loop of Henle unless Turbo is active
      let localSlow = 1.0;
      if (
        this.narrowAmount > 0.2 &&
        m.t >= this.path.narrowZoneStartT &&
        m.t <= this.path.narrowZoneEndT
      ) {
        localSlow = 1 - 0.52 * this.narrowAmount;
      }

      m.t += wCfg.baseSpeed * flowMult * localSlow * m.speedScale * dt;
      const s = this.path.sampleTubule(m.t);
      const wob = Math.sin(this.simTime * 4 + m.wobblePhase) * 4;
      m.sprite.setPosition(s.x + s.nx * (m.lateralOffset + wob), s.y + s.ny * (m.lateralOffset + wob));

      // Ion Magnet power-up pulls all Glucose & Amino Acids automatically!
      if (
        this.activeTimers.magnet > 0 &&
        !m.powerupPickup &&
        (m.kind === 'glucose' || m.kind === 'amino') &&
        m.t > 0.08
      ) {
        this.beginReclaim(m, false);
        continue;
      }

      // Check Reabsorption Pumps
      if (!m.powerupPickup) {
        for (const p of this.pumps) {
          if (Math.abs(m.t - p.t) < 0.036) {
            if (m.kind === 'acid' && p.state === 'active') {
              // Acid damages active pump!
              p.state = 'damaged';
              p.damageTimer = 4.5;
              p.sprite.setFrame(2);
              p.statusText.setText('TAP FIX!').setColor('#a3ff57');
              this.audio.play('sfx_acid_hit', 0.7);
              this.spawnFloatingText(p.sprite.x, p.sprite.y - 28, 'ACID CLOG!', '#a3ff57');
              this.destroyMolecule(m);
              break;
            } else if (m.kind === 'acid' && p.state === 'shielded') {
              // Shielded pump deflects acid cleanly!
              this.score += 15;
              this.spawnFloatingText(p.sprite.x, p.sprite.y - 26, 'BLOCKED +15', '#7bf1e6');
              this.destroyMolecule(m);
              break;
            } else if ((m.kind === 'glucose' || m.kind === 'amino') && p.state === 'active') {
              // Active pump pulls nutrient into bloodstream!
              p.beamPulse = 1.0;
              this.beginReclaim(m, false);
              break;
            }
          }
        }
        if (!m.sprite.active || m.reclaiming) continue;
      }

      // Check Collecting Duct Aquaporin water reclamation when ADH is active
      if (adhOpen && m.kind === 'water' && !m.powerupPickup && m.t >= this.path.collectingDuctStartT) {
        for (const aq of this.aquaporins) {
          if (Math.abs(m.t - aq.t) < 0.035) {
            this.beginReclaim(m, false);
            break;
          }
        }
        if (m.reclaiming) continue;
      }

      // Reached Excretion Port (t >= 1)
      if (m.t >= 1) {
        if (m.kind === 'urea') {
          this.ureaExcreted++;
          this.score += 15;
          this.purity = Math.min(100, this.purity + 1.2);
        } else if (m.kind === 'water') {
          // Unreclaimed water is lost in urine
          this.hydration = Math.max(0, this.hydration - 1.5);
        } else if ((m.kind === 'glucose' || m.kind === 'amino') && !m.powerupPickup) {
          // Missed vital nutrient resets combo
          this.combo = 0;
        }
        this.destroyMolecule(m);
      }
    }

    // Draw subtle active suction beams from active pumps & Ion Magnet glow
    for (const p of this.pumps) {
      if (p.state === 'active') {
        const s = this.path.sampleTubule(p.t);
        const alpha = 0.16 + p.beamPulse * 0.45;
        this.fxGfx.lineStyle(p.beamPulse > 0 ? 7 : 4, 0xffd166, alpha);
        this.fxGfx.lineBetween(p.sprite.x, p.sprite.y, s.x, s.y);
      }
    }
    if (adhOpen) {
      for (const aq of this.aquaporins) {
        const cap = this.path.nearestCapillaryPoint(aq.sprite.x, aq.sprite.y);
        this.fxGfx.lineStyle(5, 0x7bf1e6, 0.4 + 0.25 * Math.sin(this.simTime * 10));
        this.fxGfx.lineBetween(aq.sprite.x, aq.sprite.y, cap.x, cap.y);
      }
    }

    // Check Loss Conditions
    if (this.hydration <= 0) {
      this.endRun('gameover', 'SEVERE DEHYDRATION');
      return;
    }
    if (this.purity <= 0) {
      this.endRun('gameover', 'UREA TOXICITY OVERFLOW');
      return;
    }

    // Check Wave Progression / Victory
    if (this.waveElapsed >= wCfg.durationSec) {
      this.audio.play('sfx_wave_clear', 0.72);
      if (this.waveIndex + 1 >= WAVES.length) {
        this.endRun('victory', '');
      } else {
        this.waveIndex++;
        this.waveElapsed = 0;
        this.triggeredHeatwaves.clear();
        this.triggeredSurges.clear();
        this.isHeatwave = false;
        this.isToxicSurge = false;
        this.score += 150;
        this.hydration = Math.min(100, this.hydration + 10);
        this.purity = Math.min(100, this.purity + 10);
        // Grant +1 random power-up charge on wave clear
        const kinds: PowerupKind[] = ['turbo', 'magnet', 'autoinjector'];
        const bonus = kinds[this.waveIndex % kinds.length];
        this.charges[bonus] = Math.min(3, this.charges[bonus] + 1);

        const nextW = WAVES[this.waveIndex];
        this.hud.showBanner(
          `WAVE ${nextW.wave}: ${nextW.name.toUpperCase()} (${nextW.tempC}°C)`,
          0x12394a,
          0xffd166,
          3.2
        );
        this.persistRecords();
      }
    }
  }

  private activateLeakyValves(count: number): void {
    const limit = Math.min(count, this.valves.length);
    for (let i = 0; i < limit; i++) {
      const v = this.valves[i];
      if (!v.leaking) {
        v.leaking = true;
        v.leakTimer = 1.6;
        v.sprite.setFrame(1).setVisible(true);
        v.ring.setVisible(true);
      }
    }
  }

  private pickMoleculeKind(wCfg: (typeof WAVES)[number]): MoleculeKind {
    const w = wCfg.weights;
    const acidW = this.isToxicSurge ? w.acid * 2.1 + 8 : w.acid;
    const ureaW = this.isToxicSurge ? w.urea * 1.45 : w.urea;
    const waterW = this.isHeatwave ? w.water * 1.4 : w.water;
    const total = w.glucose + w.amino + waterW + ureaW + acidW;
    let r = Math.random() * total;
    if ((r -= w.glucose) < 0) return 'glucose';
    if ((r -= w.amino) < 0) return 'amino';
    if ((r -= waterW) < 0) return 'water';
    if ((r -= ureaW) < 0) return 'urea';
    return 'acid';
  }

  private endRun(outcome: 'gameover' | 'victory', reason: string): void {
    this.screen = outcome;
    this.failReason = reason;
    this.persistRecords();
  }

  private persistRecords(): void {
    this.saveRecord.highScore = Math.max(this.saveRecord.highScore, this.score);
    this.saveRecord.bestWave = Math.max(this.saveRecord.bestWave, this.waveIndex + 1);
    platformStorage.saveRecords(this.saveRecord);
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const activePumps = this.pumps.filter((p) => p.state === 'active').length;
    const leadPump = this.pumps[0];
    return {
      screen: this.screen,
      score: this.score,
      lives: this.hydration > 0 && this.purity > 0 ? 1 : 0,
      hydration: Math.round(this.hydration * 10) / 10,
      purity: Math.round(this.purity * 10) / 10,
      adh: Math.round(this.adh * 10) / 10,
      nutrientsReclaimed: this.nutrientsReclaimed,
      waterReclaimed: this.waterReclaimed,
      ureaExcreted: this.ureaExcreted,
      wave: this.waveIndex + 1,
      maxWaves: WAVES.length,
      isHeatwave: this.isHeatwave,
      isToxicSurge: this.isToxicSurge,
      player: {
        x: Math.round(leadPump ? leadPump.sprite.x : 300),
        y: Math.round(leadPump ? leadPump.sprite.y : 250),
        activePumps,
        adhOpen: this.adhActiveTimer > 0 || this.activeTimers.autoinjector > 0,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.buildStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startGame: () => self.startGame(),
      restartGame: () => self.startGame(),
    };
  }
}

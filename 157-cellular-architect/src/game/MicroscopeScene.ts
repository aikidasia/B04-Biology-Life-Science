import Phaser from 'phaser';
import {
  HABITATS,
  HABITAT_ORDER,
  MUTATIONS,
  ORGANELLE_MAP,
  computeCellStats,
  createDefaultModifiers,
  getSkinById,
} from '../data/biology';
import type { SoundEngine } from '../audio/soundEngine';
import type { OverlayUI } from '../ui/OverlayUI';
import type {
  CellStats,
  GamePhase,
  HabitatId,
  OrganelleId,
  PlacedOrganelle,
  RunModifiers,
} from '../types';

interface ResourceNode {
  sprite: Phaser.GameObjects.Image;
  kind: 'energy' | 'water';
  vx: number;
  vy: number;
  value: number;
  pulsePhase: number;
  life: number;
}

interface PathogenNode {
  sprite: Phaser.GameObjects.Image;
  kind: 'phage' | 'amoeba' | 'bacterium';
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackCd: number;
  knockVx: number;
  knockVy: number;
  wobble: number;
}

interface ThermalFlare {
  x: number;
  y: number;
  radius: number;
  age: number;
  warmup: number;
  duration: number;
  active: boolean;
}

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const SLOT_OFFSETS: Array<{ x: number; y: number }> = [
  { x: 0, y: 0 },
  { x: -46, y: -26 },
  { x: 46, y: -24 },
  { x: -44, y: 30 },
  { x: 44, y: 28 },
  { x: 0, y: -50 },
  { x: 0, y: 50 },
  { x: -64, y: 2 },
  { x: 64, y: 2 },
];

export class MicroscopeScene extends Phaser.Scene {
  public phase: GamePhase = 'title';
  public habitatId: HabitatId = 'meadow';
  public round = 1;
  public score = 0;
  public bestScore = 0;
  public modifiers: RunModifiers = createDefaultModifiers();
  public placed: PlacedOrganelle[] = [];

  // Survival vitals
  public energy = 100;
  public water = 100;
  public hp = 100;
  public stats: CellStats = computeCellStats('meadow', [], this.modifiers);
  public timer = 45;
  public abilityCooldown = 0;
  public abilityMaxCooldown = 4.5;
  public dashTimer = 0;

  // Player cell world position
  public cellX = 640;
  public cellY = 360;
  public cellVx = 0;
  public cellVy = 0;
  public cellAngle = 0;

  private ui!: OverlayUI;
  private sfx!: SoundEngine;
  private onSaveBest!: (best: number, round: number, skinId: string) => void;

  // Display layers
  private bgTile!: Phaser.GameObjects.TileSprite;
  private reticleGfx!: Phaser.GameObjects.Graphics;
  private hazardGfx!: Phaser.GameObjects.Graphics;
  private cellEnvelopeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private organelleSprites: Map<string, Phaser.GameObjects.Image> = new Map();

  // Simulation entities
  private resources: ResourceNode[] = [];
  private pathogens: PathogenNode[] = [];
  private flares: ThermalFlare[] = [];
  private shockwaves: Array<{ x: number; y: number; r: number; maxR: number; color: number; alpha: number }> = [];
  private beams: Array<{ x1: number; y1: number; x2: number; y2: number; color: number; life: number }> = [];
  private popups: FloatingText[] = [];

  // Timers & feedback
  private elapsed = 0;
  private resourceSpawnTimer = 0;
  private pathogenSpawnTimer = 0;
  private shiftState: { active: boolean; remaining: number; count: number; banner: string | null } = {
    active: false,
    remaining: 0,
    count: 0,
    banner: null,
  };
  private wiggleTimer = 0;
  private glowDimTimer = 0;
  private engulfRippleTimer = 0;
  private isPaused = false;
  private simAccumulator = 0;

  // Input state
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key; SPACE: Phaser.Input.Keyboard.Key };
  private pointerDown = false;
  private pointerX = 0;
  private pointerY = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private dragOverHandler?: (e: DragEvent) => void;
  private dropHandler?: (e: DragEvent) => void;

  constructor() {
    super({ key: 'MicroscopeScene' });
  }

  public attachServices(
    ui: OverlayUI,
    sfx: SoundEngine,
    bestScore: number,
    skinId: string,
    onSaveBest: (best: number, round: number, skinId: string) => void
  ): void {
    this.ui = ui;
    this.sfx = sfx;
    this.bestScore = bestScore;
    this.modifiers.skinId = skinId;
    this.onSaveBest = onSaveBest;
  }

  public preload(): void {
    this.load.image('bg_meadow', 'assets/backgrounds/bg_meadow.png');
    this.load.image('bg_bloodstream', 'assets/backgrounds/bg_bloodstream.png');
    this.load.image('bg_vent', 'assets/backgrounds/bg_vent.png');

    this.load.image('org_chloroplast', 'assets/sprites/org_chloroplast.png');
    this.load.image('org_nucleus', 'assets/sprites/org_nucleus.png');
    this.load.image('org_mitochondrion', 'assets/sprites/org_mitochondrion.png');
    this.load.image('org_vacuole', 'assets/sprites/org_vacuole.png');
    this.load.image('org_lysosome', 'assets/sprites/org_lysosome.png');
    this.load.image('org_nucleoid', 'assets/sprites/org_nucleoid.png');
    this.load.image('org_ribosome', 'assets/sprites/org_ribosome.png');
    this.load.image('org_chemo_vent', 'assets/sprites/org_chemo_vent.png');

    this.load.image('enemy_phage', 'assets/sprites/enemy_phage.png');
    this.load.image('enemy_amoeba', 'assets/sprites/enemy_amoeba.png');
    this.load.image('enemy_bacterium', 'assets/sprites/enemy_bacterium.png');

    this.load.image('item_nutrient', 'assets/sprites/item_nutrient.png');
    this.load.image('item_water', 'assets/sprites/item_water.png');
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.cellX = w * 0.5;
    this.cellY = h * 0.5;

    this.bgTile = this.add.tileSprite(0, 0, w, h, HABITATS[this.habitatId].bgKey).setOrigin(0, 0).setDepth(0);
    this.bgTile.setTint(0xb8dce0);

    this.reticleGfx = this.add.graphics().setDepth(2);
    this.hazardGfx = this.add.graphics().setDepth(4);
    this.cellEnvelopeGfx = this.add.graphics().setDepth(8);
    this.fxGfx = this.add.graphics().setDepth(25);

    this.setupInputs();
    this.bindCanvasDrop();
    this.drawReticle(w, h);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      const nw = gameSize.width;
      const nh = gameSize.height;
      if (this.bgTile) this.bgTile.setSize(nw, nh);
      if (this.phase === 'title' || this.phase === 'build') {
        this.cellX = nw * 0.5;
        this.cellY = nh * (this.phase === 'build' ? 0.44 : 0.5);
      } else {
        this.cellX = Phaser.Math.Clamp(this.cellX, 90, nw - 90);
        this.cellY = Phaser.Math.Clamp(this.cellY, 90, nh - 90);
      }
      this.drawReticle(nw, nh);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.dragOverHandler) window.removeEventListener('dragover', this.dragOverHandler);
      if (this.dropHandler) window.removeEventListener('drop', this.dropHandler);
    });

    // Populate showcase cell for Title screen
    this.loadDefaultBuildForHabitat(this.habitatId);
    this.enterTitle();
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
      this.wasd.SPACE.on('down', () => {
        if (this.phase === 'playing') this.triggerAbility();
      });
    }

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.sfx.unlockAndStartBgm();
      this.pointerDown = true;
      this.pointerX = p.x;
      this.pointerY = p.y;

      if (this.phase === 'build') {
        this.handleBuildCanvasClick(p.x, p.y);
      } else if (this.phase === 'playing') {
        this.handleSurvivalPointerTap(p.x, p.y);
      }
    });

    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      this.pointerX = p.x;
      this.pointerY = p.y;
      if (this.phase === 'playing' && HABITATS[this.habitatId].cellType === 'plant') {
        this.attractResourcesNear(p.x, p.y, 110);
      }
    });

    this.input.on('pointerup', () => {
      this.pointerDown = false;
    });
  }

  private bindCanvasDrop(): void {
    this.dragOverHandler = (e: DragEvent) => {
      if (this.phase === 'build') {
        e.preventDefault();
      }
    };
    this.dropHandler = (e: DragEvent) => {
      if (this.phase !== 'build') return;
      e.preventDefault();
      const orgId = e.dataTransfer?.getData('text/plain') as OrganelleId | undefined;
      if (!orgId || !ORGANELLE_MAP[orgId]) return;
      const rect = this.game.canvas.getBoundingClientRect();
      const dropX = e.clientX - rect.left;
      const dropY = e.clientY - rect.top;
      this.tryAddOrganelle(orgId, dropX - this.cellX, dropY - this.cellY);
    };
    window.addEventListener('dragover', this.dragOverHandler);
    window.addEventListener('drop', this.dropHandler);
  }

  // ==================== PUBLIC STATE TRANSITIONS ====================

  public enterTitle(): void {
    this.clearSurvivalEntities();
    this.phase = 'title';
    this.cellX = this.scale.width * 0.5;
    this.cellY = this.scale.height * 0.5;
    this.ui.setBestScore(this.bestScore);
    this.ui.setPhase('title');
  }

  public previewHabitat(habId: HabitatId): void {
    this.habitatId = habId;
    if (this.bgTile) this.bgTile.setTexture(HABITATS[habId].bgKey);
    this.loadDefaultBuildForHabitat(habId);
  }

  public startNewRun(startHabitat: HabitatId): void {
    this.sfx.unlockAndStartBgm();
    this.round = 1;
    this.score = 0;
    this.modifiers = createDefaultModifiers(this.modifiers.skinId);
    this.enterBuildPhase(startHabitat);
  }

  public enterBuildPhase(habId: HabitatId): void {
    this.clearSurvivalEntities();
    this.habitatId = habId;
    this.phase = 'build';
    if (this.bgTile) this.bgTile.setTexture(HABITATS[habId].bgKey);
    this.cellX = this.scale.width * 0.5;
    this.cellY = this.scale.height * 0.44;
    this.cellVx = 0;
    this.cellVy = 0;
    this.wiggleTimer = 0;
    this.glowDimTimer = 0;

    this.loadDefaultBuildForHabitat(habId);
    this.ui.setPhase('build');
    this.refreshBuildUI();
  }

  public getMaxSlots(): number {
    return 5 + Math.min(3, this.round - 1) + this.modifiers.extraSlots;
  }

  private loadDefaultBuildForHabitat(habId: HabitatId): void {
    this.clearOrganelleSprites();
    this.placed = [];
    const defaults = HABITATS[habId].defaultOrganelles;
    defaults.forEach((id, idx) => {
      const slot = SLOT_OFFSETS[idx] ?? { x: 0, y: 0 };
      this.placed.push({
        uid: `${id}_${idx}_${Date.now()}`,
        id,
        offsetX: slot.x,
        offsetY: slot.y,
      });
    });
    this.rebuildOrganelleSprites();
  }

  public tryAddOrganelle(id: OrganelleId, customOffsetX?: number, customOffsetY?: number): boolean {
    if (this.phase !== 'build') return false;
    const hab = HABITATS[this.habitatId];
    const def = ORGANELLE_MAP[id];
    if (!def || !def.allowedCellTypes.includes(hab.cellType)) {
      this.sfx.playLocked();
      return false;
    }

    const maxSlots = this.getMaxSlots();
    if (this.placed.length >= maxSlots) {
      this.sfx.playLocked();
      this.spawnPopup(this.cellX, this.cellY - 95, 'Max Slots Reached', '#ffbe4f');
      return false;
    }

    const existingCount = this.placed.filter((p) => p.id === id).length;
    if (existingCount >= def.maxCount) {
      this.sfx.playLocked();
      this.spawnPopup(this.cellX, this.cellY - 95, `Max ${def.maxCount} ${def.name}`, '#ffbe4f');
      return false;
    }

    let ox = 0;
    let oy = 0;
    if (customOffsetX !== undefined && customOffsetY !== undefined) {
      const dist = Math.hypot(customOffsetX, customOffsetY);
      const clampedDist = Math.min(dist, 68);
      const ang = Math.atan2(customOffsetY, customOffsetX);
      ox = Math.cos(ang) * clampedDist;
      oy = Math.sin(ang) * clampedDist;
    } else {
      // Pick first unoccupied slot offset
      const used = this.placed.filter((p) => !ORGANELLE_MAP[p.id].isEnvelope);
      const slot = SLOT_OFFSETS[used.length % SLOT_OFFSETS.length];
      ox = slot.x;
      oy = slot.y;
    }

    this.placed.push({
      uid: `${id}_${Math.random().toString(36).slice(2, 8)}`,
      id,
      offsetX: ox,
      offsetY: oy,
    });

    this.sfx.playSnap();
    this.rebuildOrganelleSprites();
    this.refreshBuildUI();
    this.spawnPopup(this.cellX + ox, this.cellY + oy - 24, `+${def.name}`, def.color);
    return true;
  }

  private handleBuildCanvasClick(px: number, py: number): void {
    // Check if player clicked an existing placed cytoplasmic organelle to remove it
    for (let i = this.placed.length - 1; i >= 0; i--) {
      const p = this.placed[i];
      const def = ORGANELLE_MAP[p.id];
      if (def.isEnvelope) continue;
      const sx = this.cellX + p.offsetX;
      const sy = this.cellY + p.offsetY;
      if (Math.hypot(px - sx, py - sy) < 28) {
        this.placed.splice(i, 1);
        this.sfx.playRemove();
        this.rebuildOrganelleSprites();
        this.refreshBuildUI();
        this.spawnPopup(sx, sy - 16, `Removed ${def.name}`, '#ff9eb0');
        return;
      }
    }
  }

  private refreshBuildUI(): void {
    this.stats = computeCellStats(this.habitatId, this.placed, this.modifiers);
    this.ui.renderBuildPhase(this.habitatId, this.round, this.placed, this.getMaxSlots(), this.modifiers);
  }

  public launchSurvival(): void {
    this.sfx.unlockAndStartBgm();
    this.clearSurvivalEntities();
    this.phase = 'playing';
    this.stats = computeCellStats(this.habitatId, this.placed, this.modifiers);
    this.energy = this.stats.maxEnergy;
    this.water = this.stats.maxWater;
    this.hp = this.stats.maxHp;
    this.timer = 45;
    this.abilityCooldown = 0;
    this.dashTimer = 0;
    this.resourceSpawnTimer = 0.6;
    this.pathogenSpawnTimer = 2.0;
    this.shiftState = { active: false, remaining: 0, count: 0, banner: null };
    this.cellX = this.scale.width * 0.5;
    this.cellY = this.scale.height * 0.5;
    this.cellVx = 0;
    this.cellVy = 0;

    this.ui.setPhase('playing');
    this.sfx.playPulse();

    // Spawn initial resources so the field immediately feels alive
    for (let i = 0; i < 4; i++) {
      this.spawnResource(i % 2 === 0 ? 'energy' : 'water');
    }
    this.pushHudSnapshot();
  }

  public triggerAbility(): void {
    if (this.phase !== 'playing' || this.abilityCooldown > 0) return;
    const hab = HABITATS[this.habitatId];
    this.sfx.playPulse();

    if (hab.cellType === 'plant') {
      // Turgor Pulse: shockwave repels pathogens + pulls nearby sunlight/water + restores small water
      this.abilityMaxCooldown = 4.2;
      this.abilityCooldown = this.abilityMaxCooldown;
      const radius = 210 * this.modifiers.abilityPowerMult;
      this.shockwaves.push({ x: this.cellX, y: this.cellY, r: 40, maxR: radius, color: 0x34f5a8, alpha: 0.95 });
      this.repelAndDamagePathogens(radius, 35 * this.modifiers.abilityPowerMult, 340);
      this.attractResourcesNear(this.cellX, this.cellY, radius * 1.25);
      this.water = Math.min(this.stats.maxWater, this.water + 10);
      this.spawnPopup(this.cellX, this.cellY - 75, 'TURGOR PULSE!', '#34f5a8');
    } else if (hab.cellType === 'animal') {
      // Lysosome Burst: high damage digestive enzyme blast
      this.abilityMaxCooldown = 3.8;
      this.abilityCooldown = this.abilityMaxCooldown;
      const radius = 195 * this.modifiers.abilityPowerMult;
      this.shockwaves.push({ x: this.cellX, y: this.cellY, r: 35, maxR: radius, color: 0xff5eb8, alpha: 0.95 });
      this.repelAndDamagePathogens(radius, 55 * this.stats.lysosomePower, 290);
      this.spawnPopup(this.cellX, this.cellY - 75, 'LYSOSOME BURST!', '#ff5eb8');
    } else {
      // Flagellum Dash: burst speed + thermal shield
      this.abilityMaxCooldown = 3.0;
      this.abilityCooldown = this.abilityMaxCooldown;
      this.dashTimer = 0.55;
      const dashSpeed = 520 * this.modifiers.mobilityMult;
      const ang = Math.hypot(this.cellVx, this.cellVy) > 10 ? Math.atan2(this.cellVy, this.cellVx) : this.cellAngle;
      this.cellVx = Math.cos(ang) * dashSpeed;
      this.cellVy = Math.sin(ang) * dashSpeed;
      this.shockwaves.push({ x: this.cellX, y: this.cellY, r: 28, maxR: 135, color: 0x38e8ff, alpha: 0.9 });
      this.repelAndDamagePathogens(140, 30 * this.modifiers.abilityPowerMult, 300);
      this.spawnPopup(this.cellX, this.cellY - 70, 'FLAGELLUM DASH!', '#38e8ff');
    }
  }

  public confirmLabChoices(choice: { mutationId: string | null; cloneBonus: number; skinId: string | null }): void {
    if (choice.mutationId) {
      const mut = MUTATIONS.find((m) => m.id === choice.mutationId);
      if (mut) {
        mut.apply(this.modifiers);
        this.modifiers.mutations.push(mut.id);
      }
    }
    this.modifiers.cloneMultiplier = Number((this.modifiers.cloneMultiplier + choice.cloneBonus).toFixed(2));
    if (choice.skinId) {
      this.modifiers.skinId = choice.skinId;
    }

    this.round += 1;
    const nextIdx = (HABITAT_ORDER.indexOf(this.habitatId) + 1) % HABITAT_ORDER.length;
    const nextHab = HABITAT_ORDER[nextIdx];
    this.onSaveBest(this.bestScore, this.round, this.modifiers.skinId);
    this.enterBuildPhase(nextHab);
  }

  public retryCurrentRound(): void {
    this.enterBuildPhase(this.habitatId);
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  // ==================== MAIN UPDATE & DETERMINISTIC SIM ====================

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Gentle microscope fluid drift
    if (this.bgTile) {
      const driftX = this.habitatId === 'bloodstream' ? 32 : 8;
      const driftY = this.habitatId === 'vent' ? -18 : 5;
      this.bgTile.tilePositionX += driftX * dt;
      this.bgTile.tilePositionY += driftY * dt;
    }

    if (this.wiggleTimer > 0) this.wiggleTimer = Math.max(0, this.wiggleTimer - dt);
    if (this.glowDimTimer > 0) this.glowDimTimer = Math.max(0, this.glowDimTimer - dt);
    if (this.engulfRippleTimer > 0) this.engulfRippleTimer = Math.max(0, this.engulfRippleTimer - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);

    if (this.phase === 'playing') {
      this.updateSurvival(dt);
    }

    this.updateEffects(dt);
    this.renderCellAndOrganelles();
    this.renderHazardsAndFx();
  }

  private updateSurvival(dt: number): void {
    const hab = HABITATS[this.habitatId];

    // Countdown timer
    this.timer -= dt;
    if (this.abilityCooldown > 0) {
      this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
    }

    // Trigger Environmental Shifts at 31s and 15s remaining
    if (this.shiftState.count === 0 && this.timer <= 31) {
      this.triggerEnvironmentalShift(1);
    } else if (this.shiftState.count === 1 && this.timer <= 15) {
      this.triggerEnvironmentalShift(2);
    }

    if (this.shiftState.active) {
      this.shiftState.remaining -= dt;
      if (this.shiftState.remaining <= 0) {
        this.shiftState.active = false;
        this.shiftState.banner = null;
      }
    }

    // Movement for mobile cells (Animal & Prokaryote)
    if (hab.cellType !== 'plant') {
      this.updateCellMovement(dt);
    }

    // Passive metabolism, solar/chemo generation, water balance
    const baseEnergyDrain = (hab.cellType === 'plant' ? 4.4 : 5.2) + (this.round - 1) * 0.45;
    const baseWaterDrain = (this.habitatId === 'meadow' ? 4.6 : 3.2) * this.modifiers.waterDrainMult;
    const shiftWaterExtra = this.shiftState.active && this.habitatId === 'meadow' ? 5.2 * this.modifiers.waterDrainMult : 0;

    const passiveEnergyGain = (this.stats.solarRate + this.stats.chemoRate) * 0.55;
    this.energy = Phaser.Math.Clamp(this.energy + (passiveEnergyGain - baseEnergyDrain) * dt, 0, this.stats.maxEnergy);
    this.water = Phaser.Math.Clamp(
      this.water + (this.stats.waterRegen - baseWaterDrain - shiftWaterExtra) * dt,
      0,
      this.stats.maxWater
    );

    // Subtle passive hull repair from Nucleus / Nucleoid / Ribosomes
    if (this.energy > this.stats.maxEnergy * 0.25 && this.hp < this.stats.maxHp) {
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.repairRate * dt);
    }

    // Score ticks steadily with survival & cloning multiplier
    this.score += 12 * this.modifiers.cloneMultiplier * dt;

    // Spawn resources
    this.resourceSpawnTimer -= dt;
    if (this.resourceSpawnTimer <= 0 && this.resources.length < 10) {
      this.resourceSpawnTimer = 1.65;
      const kind = Math.random() < 0.62 ? 'energy' : 'water';
      this.spawnResource(kind);
    }

    // Spawn pathogens
    this.pathogenSpawnTimer -= dt;
    const maxEnemies = 4 + this.round * 2 + (this.shiftState.active && this.habitatId === 'bloodstream' ? 3 : 0);
    if (this.pathogenSpawnTimer <= 0 && this.pathogens.length < maxEnemies) {
      const rate = this.shiftState.active ? 1.55 : Math.max(1.4, 2.8 - this.round * 0.22);
      this.pathogenSpawnTimer = rate;
      this.spawnPathogen();
    }

    // Spawn thermal vent flares during Vent habitat
    if (this.habitatId === 'vent' && this.shiftState.active && Math.random() < dt * 0.9 && this.flares.length < 3) {
      this.spawnThermalFlare();
    }

    this.updateResources(dt);
    this.updatePathogens(dt);
    this.updateThermalFlares(dt);

    // Heartbeat & danger pulse calculation
    const eRatio = this.energy / this.stats.maxEnergy;
    const wRatio = this.water / this.stats.maxWater;
    const hRatio = this.hp / this.stats.maxHp;
    const lowest = Math.min(eRatio, wRatio, hRatio);
    const lowStress = lowest < 0.38 ? (0.38 - lowest) / 0.38 : 0;
    const shiftStress = this.shiftState.active ? 0.38 : 0;
    const stress = Math.min(1, Math.max(lowStress, shiftStress));
    this.sfx.updateHeartbeat(dt, stress);

    // Check loss conditions
    if (this.energy <= 0) {
      this.triggerGameOver('Energy Depleted', 'Add Chloroplasts, Mitochondria, or Chemo-Vents and harvest glowing motes before energy runs dry.');
      return;
    }
    if (this.water <= 0) {
      this.triggerGameOver('Osmotic Collapse', 'Equip a Central Vacuole or Water Vesicle and collect cyan water droplets during droughts.');
      return;
    }
    if (this.hp <= 0) {
      this.triggerGameOver('Membrane Breached', 'Reinforce your Cellulose Wall or Peptidoglycan Capsule and trigger your Pulse ability when pathogens swarm.');
      return;
    }

    // Check round victory
    if (this.timer <= 0) {
      this.completeRound();
      return;
    }

    this.pushHudSnapshot(stress);
  }

  private updateCellMovement(dt: number): void {
    let ax = 0;
    let ay = 0;

    if (this.cursors?.left.isDown || this.wasd?.A.isDown) ax -= 1;
    if (this.cursors?.right.isDown || this.wasd?.D.isDown) ax += 1;
    if (this.cursors?.up.isDown || this.wasd?.W.isDown) ay -= 1;
    if (this.cursors?.down.isDown || this.wasd?.S.isDown) ay += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads && pads[0]) {
      const gx = pads[0].axes[0] ?? 0;
      const gy = pads[0].axes[1] ?? 0;
      if (Math.abs(gx) > 0.2) ax += gx;
      if (Math.abs(gy) > 0.2) ay += gy;
      if (pads[0].buttons[0]?.pressed) this.triggerAbility();
    }

    // Touch / pointer drag steering
    if (this.pointerDown && Math.hypot(ax, ay) < 0.1) {
      const dx = this.pointerX - this.cellX;
      const dy = this.pointerY - this.cellY;
      const dist = Math.hypot(dx, dy);
      if (dist > 18) {
        ax = dx / dist;
        ay = dy / dist;
      }
    }

    const mag = Math.hypot(ax, ay);
    if (mag > 0.05) {
      ax /= mag;
      ay /= mag;
      const speed = Math.max(130, this.stats.mobility);
      this.cellVx += (ax * speed - this.cellVx) * Math.min(1, dt * 7);
      this.cellVy += (ay * speed - this.cellVy) * Math.min(1, dt * 7);
      this.cellAngle = Math.atan2(this.cellVy, this.cellVx);
    } else if (this.dashTimer <= 0) {
      this.cellVx *= Math.pow(0.08, dt);
      this.cellVy *= Math.pow(0.08, dt);
    }

    this.cellX += this.cellVx * dt;
    this.cellY += this.cellVy * dt;

    const pad = 74;
    this.cellX = Phaser.Math.Clamp(this.cellX, pad, this.scale.width - pad);
    this.cellY = Phaser.Math.Clamp(this.cellY, pad + 36, this.scale.height - pad);
  }

  private handleSurvivalPointerTap(px: number, py: number): void {
    const hab = HABITATS[this.habitatId];
    if (hab.cellType === 'plant') {
      this.attractResourcesNear(px, py, 145);
      // Tapping directly on the plant cell triggers Turgor Pulse if ready
      if (Math.hypot(px - this.cellX, py - this.cellY) < 88) {
        this.triggerAbility();
      }
    }
  }

  private attractResourcesNear(px: number, py: number, radius: number): void {
    for (const r of this.resources) {
      const d = Math.hypot(r.sprite.x - px, r.sprite.y - py);
      if (d < radius) {
        const ang = Math.atan2(this.cellY - r.sprite.y, this.cellX - r.sprite.x);
        r.vx = Math.cos(ang) * 290;
        r.vy = Math.sin(ang) * 290;
        this.beams.push({
          x1: this.cellX,
          y1: this.cellY,
          x2: r.sprite.x,
          y2: r.sprite.y,
          color: r.kind === 'water' ? 0x38e8ff : 0x34f5a8,
          life: 0.14,
        });
      }
    }
  }

  private spawnResource(kind: 'energy' | 'water'): void {
    const w = this.scale.width;
    const h = this.scale.height;
    let x = Phaser.Math.Between(90, Math.max(120, w - 90));
    let y = Phaser.Math.Between(110, Math.max(140, h - 90));
    // Avoid spawning directly on top of the cell
    if (Math.hypot(x - this.cellX, y - this.cellY) < 130) {
      x = x < w * 0.5 ? Math.max(80, x - 140) : Math.min(w - 80, x + 140);
    }

    const key = kind === 'water' ? 'item_water' : 'item_nutrient';
    const sprite = this.add.image(x, y, key).setDepth(12).setScale(0.18);
    if (kind === 'energy' && this.habitatId === 'vent') {
      sprite.setTint(0xffbe4f);
    } else if (kind === 'energy' && this.habitatId === 'bloodstream') {
      sprite.setTint(0xff8ee0);
    }

    const ang = Math.random() * Math.PI * 2;
    this.resources.push({
      sprite,
      kind,
      vx: Math.cos(ang) * 24,
      vy: Math.sin(ang) * 24,
      value: kind === 'water' ? 22 : 20,
      pulsePhase: Math.random() * Math.PI * 2,
      life: 16,
    });
  }

  private updateResources(dt: number): void {
    const isPlant = HABITATS[this.habitatId].cellType === 'plant';
    const autoPullRadius = isPlant ? 155 + this.stats.solarRate * 12 : 98;
    const collectRadius = 74;

    for (let i = this.resources.length - 1; i >= 0; i--) {
      const r = this.resources[i];
      r.life -= dt;
      r.pulsePhase += dt * 4;
      const sc = 0.17 + Math.sin(r.pulsePhase) * 0.018;
      r.sprite.setScale(sc);
      r.sprite.rotation += dt * 0.8;

      const dx = this.cellX - r.sprite.x;
      const dy = this.cellY - r.sprite.y;
      const dist = Math.hypot(dx, dy);

      if (dist < autoPullRadius && dist > 1) {
        const pull = isPlant ? 195 : 240;
        r.vx += ((dx / dist) * pull - r.vx) * Math.min(1, dt * 5);
        r.vy += ((dy / dist) * pull - r.vy) * Math.min(1, dt * 5);
      }

      r.sprite.x += r.vx * dt;
      r.sprite.y += r.vy * dt;

      if (dist < collectRadius) {
        if (r.kind === 'energy') {
          const gain = r.value * this.stats.atpEfficiency;
          this.energy = Math.min(this.stats.maxEnergy, this.energy + gain);
          this.score += 35 * this.modifiers.cloneMultiplier;
          this.sfx.playHarvest();
          this.engulfRippleTimer = 0.25;
          this.spawnPopup(r.sprite.x, r.sprite.y - 12, `+${Math.round(gain)} Energy`, '#34f5a8');
        } else {
          const gain = r.value;
          this.water = Math.min(this.stats.maxWater, this.water + gain);
          this.score += 25 * this.modifiers.cloneMultiplier;
          this.sfx.playWater();
          this.engulfRippleTimer = 0.25;
          this.spawnPopup(r.sprite.x, r.sprite.y - 12, `+${Math.round(gain)} Water`, '#38e8ff');
        }
        r.sprite.destroy();
        this.resources.splice(i, 1);
        continue;
      }

      if (r.life <= 0) {
        r.sprite.destroy();
        this.resources.splice(i, 1);
      }
    }
  }

  private spawnPathogen(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const edge = Phaser.Math.Between(0, 3);
    let x = 0;
    let y = 0;
    if (edge === 0) { x = Phaser.Math.Between(0, w); y = -30; }
    else if (edge === 1) { x = w + 30; y = Phaser.Math.Between(0, h); }
    else if (edge === 2) { x = Phaser.Math.Between(0, w); y = h + 30; }
    else { x = -30; y = Phaser.Math.Between(0, h); }

    const roll = Math.random();
    const kind: 'phage' | 'amoeba' | 'bacterium' =
      roll < 0.42 ? 'phage' : roll < 0.72 ? 'bacterium' : 'amoeba';
    const key = kind === 'phage' ? 'enemy_phage' : kind === 'amoeba' ? 'enemy_amoeba' : 'enemy_bacterium';
    const sprite = this.add.image(x, y, key).setDepth(14).setScale(kind === 'amoeba' ? 0.24 : 0.2);

    const hpScale = 1 + (this.round - 1) * 0.22;
    this.pathogens.push({
      sprite,
      kind,
      hp: Math.round((kind === 'amoeba' ? 52 : 30) * hpScale),
      maxHp: Math.round((kind === 'amoeba' ? 52 : 30) * hpScale),
      speed: (kind === 'phage' ? 92 : kind === 'bacterium' ? 78 : 58) + this.round * 5,
      damage: (kind === 'amoeba' ? 14 : 9) + this.round * 1.5,
      attackCd: 0,
      knockVx: 0,
      knockVy: 0,
      wobble: Math.random() * Math.PI * 2,
    });
  }

  private updatePathogens(dt: number): void {
    const contactDist = 82;
    for (let i = this.pathogens.length - 1; i >= 0; i--) {
      const p = this.pathogens[i];
      p.wobble += dt * 5;
      if (p.attackCd > 0) p.attackCd -= dt;

      const dx = this.cellX - p.sprite.x;
      const dy = this.cellY - p.sprite.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      p.knockVx *= Math.pow(0.05, dt);
      p.knockVy *= Math.pow(0.05, dt);

      if (dist > contactDist - 6) {
        p.sprite.x += (nx * p.speed + p.knockVx) * dt;
        p.sprite.y += (ny * p.speed + p.knockVy) * dt;
      } else {
        p.sprite.x += p.knockVx * dt;
        p.sprite.y += p.knockVy * dt;
        if (p.attackCd <= 0) {
          p.attackCd = 1.05;
          if (this.dashTimer > 0) {
            // Flagellum dash rams pathogens away!
            p.knockVx = -nx * 320;
            p.knockVy = -ny * 320;
            p.hp -= 22;
          } else {
            this.applyCellDamage(p.damage);
            // Passive contact defense from Lysosomes / Rigid Cell Wall
            const counterDmg = this.stats.defense * 0.25 + (this.habitatId === 'bloodstream' ? this.stats.lysosomePower * 8 : 0);
            p.hp -= counterDmg;
            p.knockVx = -nx * 140;
            p.knockVy = -ny * 140;
          }
        }
      }

      p.sprite.rotation = Math.atan2(dy, dx) + Math.sin(p.wobble) * 0.16;

      if (p.hp <= 0) {
        this.sfx.playEnemyPop();
        this.score += 50 * this.modifiers.cloneMultiplier;
        this.shockwaves.push({ x: p.sprite.x, y: p.sprite.y, r: 8, maxR: 48, color: 0xff5eb8, alpha: 0.85 });
        this.spawnPopup(p.sprite.x, p.sprite.y - 12, `+${Math.round(50 * this.modifiers.cloneMultiplier)}`, '#ff9eb0');
        p.sprite.destroy();
        this.pathogens.splice(i, 1);
      }
    }
  }

  private repelAndDamagePathogens(radius: number, dmg: number, knock: number): void {
    for (const p of this.pathogens) {
      const dx = p.sprite.x - this.cellX;
      const dy = p.sprite.y - this.cellY;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist <= radius) {
        p.hp -= dmg;
        p.knockVx = (dx / dist) * knock;
        p.knockVy = (dy / dist) * knock;
        p.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        this.time.delayedCall(90, () => {
          if (p.sprite && p.sprite.active) {
            p.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
          }
        });
      }
    }
  }

  private spawnThermalFlare(): void {
    const x = Phaser.Math.Clamp(this.cellX + Phaser.Math.Between(-220, 220), 110, this.scale.width - 110);
    const y = Phaser.Math.Clamp(this.cellY + Phaser.Math.Between(-160, 160), 110, this.scale.height - 110);
    this.flares.push({
      x,
      y,
      radius: 95,
      age: 0,
      warmup: 1.35,
      duration: 2.2,
      active: false,
    });
  }

  private updateThermalFlares(dt: number): void {
    for (let i = this.flares.length - 1; i >= 0; i--) {
      const f = this.flares[i];
      f.age += dt;
      f.active = f.age >= f.warmup;
      if (f.active && this.dashTimer <= 0) {
        const dist = Math.hypot(this.cellX - f.x, this.cellY - f.y);
        if (dist < f.radius + 36) {
          this.applyCellDamage(16 * dt, true);
        }
      }
      if (f.age >= f.warmup + f.duration) {
        this.flares.splice(i, 1);
      }
    }
  }

  private applyCellDamage(rawDamage: number, continuous = false): void {
    const mitigation = Math.min(0.68, this.stats.defense / (this.stats.defense + 65));
    const finalDmg = Math.max(0.5, rawDamage * (1 - mitigation));
    this.hp = Math.max(0, this.hp - finalDmg);

    if (!continuous) {
      this.wiggleTimer = 0.36;
      this.glowDimTimer = 0.42;
      this.sfx.playDamage();
      this.spawnPopup(this.cellX, this.cellY - 68, `-${Math.round(finalDmg)}`, '#ff4b6e');
    } else if (this.wiggleTimer <= 0) {
      this.wiggleTimer = 0.2;
      this.glowDimTimer = 0.25;
    }
  }

  private triggerEnvironmentalShift(waveIndex: number): void {
    const hab = HABITATS[this.habitatId];
    this.shiftState.count = waveIndex;
    this.shiftState.active = true;
    this.shiftState.remaining = 8.5;
    this.shiftState.banner = `${hab.shiftName} — ${hab.shiftDesc}`;
    this.sfx.playPulse();
    if (this.habitatId === 'vent') {
      this.spawnThermalFlare();
    }
  }

  private completeRound(): void {
    this.clearSurvivalEntities();
    this.phase = 'lab';
    const roundBonus = Math.round(250 * this.round * this.modifiers.cloneMultiplier);
    this.score += roundBonus;
    if (this.score > this.bestScore) {
      this.bestScore = Math.floor(this.score);
    }
    this.onSaveBest(this.bestScore, this.round, this.modifiers.skinId);
    this.sfx.playVictory();

    const nextIdx = (HABITAT_ORDER.indexOf(this.habitatId) + 1) % HABITAT_ORDER.length;
    this.ui.setPhase('lab');
    this.ui.renderEvolutionLab(this.round, this.score, this.modifiers, HABITAT_ORDER[nextIdx]);
  }

  private triggerGameOver(reason: string, tip: string): void {
    this.clearSurvivalEntities();
    this.phase = 'gameover';
    if (this.score > this.bestScore) {
      this.bestScore = Math.floor(this.score);
      this.onSaveBest(this.bestScore, this.round, this.modifiers.skinId);
    }
    this.sfx.playGameOver();
    this.ui.setPhase('gameover');
    this.ui.renderGameOver(reason, tip, this.score, this.round, this.bestScore);
  }

  // ==================== VISUAL RENDERING ====================

  private drawReticle(w: number, h: number): void {
    const g = this.reticleGfx;
    g.clear();
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.46;

    // Subtle scientific grid
    g.lineStyle(1, 0x38e8ff, 0.05);
    const step = 64;
    for (let x = cx % step; x < w; x += step) {
      g.lineBetween(x, 0, x, h);
    }
    for (let y = cy % step; y < h; y += step) {
      g.lineBetween(0, y, w, y);
    }

    // Microscope eyepiece optical rings
    g.lineStyle(1.5, 0x34f5a8, 0.14);
    g.strokeCircle(cx, cy, maxR);
    g.lineStyle(1, 0x38e8ff, 0.09);
    g.strokeCircle(cx, cy, maxR * 0.68);
    g.strokeCircle(cx, cy, maxR * 0.34);

    // Subtle crosshair ticks
    g.lineStyle(1, 0x38e8ff, 0.12);
    g.lineBetween(cx - maxR - 12, cy, cx - maxR + 18, cy);
    g.lineBetween(cx + maxR - 18, cy, cx + maxR + 12, cy);
    g.lineBetween(cx, cy - maxR - 12, cx, cy - maxR + 18);
    g.lineBetween(cx, cy + maxR - 18, cx, cy + maxR + 12);
  }

  private rebuildOrganelleSprites(): void {
    this.clearOrganelleSprites();
    for (const item of this.placed) {
      const def = ORGANELLE_MAP[item.id];
      if (!def || !def.spriteKey) continue;
      const img = this.add.image(this.cellX + item.offsetX, this.cellY + item.offsetY, def.spriteKey);
      img.setDepth(11);
      const scale = item.id === 'central_vacuole' ? 0.24 : item.id === 'nucleus' ? 0.21 : 0.18;
      img.setScale(scale);
      this.organelleSprites.set(item.uid, img);
    }
  }

  private clearOrganelleSprites(): void {
    for (const img of this.organelleSprites.values()) {
      img.destroy();
    }
    this.organelleSprites.clear();
  }

  private renderCellAndOrganelles(): void {
    const g = this.cellEnvelopeGfx;
    g.clear();

    const hab = HABITATS[this.habitatId];
    const skin = getSkinById(this.modifiers.skinId);

    // Damage wiggle & dimming glow
    const wiggleX = this.wiggleTimer > 0 ? Math.sin(this.wiggleTimer * 52) * 10 * (this.wiggleTimer / 0.36) : 0;
    const wiggleY = this.wiggleTimer > 0 ? Math.cos(this.wiggleTimer * 44) * 6 * (this.wiggleTimer / 0.36) : 0;
    const dimFactor = this.glowDimTimer > 0 ? 0.42 : 1.0;
    const rippleScale = this.engulfRippleTimer > 0 ? 1 + Math.sin(this.engulfRippleTimer * 24) * 0.06 : 1;

    const cx = this.cellX + wiggleX;
    const cy = this.cellY + wiggleY;
    const baseR = (this.phase === 'build' ? 104 : 74) * rippleScale;

    const wallCount = this.placed.filter((p) => p.id === 'cell_wall').length;
    const flexCount = this.placed.filter((p) => p.id === 'flexible_membrane').length;
    const peptidoCount = this.placed.filter((p) => p.id === 'peptidoglycan').length;
    const flagellumCount = this.placed.filter((p) => p.id === 'flagellum').length;

    const memColor = skin.id === 'emerald_fluor' ? hab.primaryColor : skin.membraneTint;
    const glowColor = skin.glowTint;

    if (hab.cellType === 'plant') {
      // Hexagonal rigid plant cell cross-section
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI / 3) * i - Math.PI / 6;
        pts.push({ x: cx + Math.cos(ang) * baseR, y: cy + Math.sin(ang) * baseR });
      }
      // Outer luminescence
      g.fillStyle(memColor, 0.1 * dimFactor);
      this.drawRoundedPoly(g, cx, cy, baseR + 12, 6, -Math.PI / 6, true);
      // Cytoplasm fill
      g.fillStyle(skin.cytoplasmTint, 0.72 * dimFactor);
      this.drawRoundedPoly(g, cx, cy, baseR - 4, 6, -Math.PI / 6, true);
      // Rigid Cellulose Cell Wall rings
      g.lineStyle(wallCount > 0 ? 7 + wallCount * 2 : 3, memColor, 0.9 * dimFactor);
      this.drawRoundedPoly(g, cx, cy, baseR, 6, -Math.PI / 6, false);
      g.lineStyle(2, glowColor, 0.55 * dimFactor);
      this.drawRoundedPoly(g, cx, cy, baseR - 10, 6, -Math.PI / 6, false);
    } else if (hab.cellType === 'animal') {
      // Organic undulating flexible animal plasma membrane
      const verts = 28;
      const polyPts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < verts; i++) {
        const a = (i / verts) * Math.PI * 2;
        const wave =
          Math.sin(a * 4 + this.elapsed * 3.2) * (4 + flexCount * 1.5) +
          Math.cos(a * 3 - this.elapsed * 2.4) * 3;
        const r = baseR + wave;
        polyPts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      }
      g.fillStyle(memColor, 0.13 * dimFactor);
      g.fillCircle(cx, cy, baseR + 12);
      g.fillStyle(skin.cytoplasmTint, 0.72 * dimFactor);
      g.fillPoints(polyPts, true);
      g.lineStyle(3.5 + flexCount * 1.2, memColor, 0.92 * dimFactor);
      g.strokePoints(polyPts, true);
      g.lineStyle(1.5, glowColor, 0.5 * dimFactor);
      g.strokeCircle(cx, cy, baseR - 9);
    } else {
      // Prokaryote: Capsule + Peptidoglycan envelope + Animated Flagellum whip!
      const ang = this.phase === 'playing' ? this.cellAngle : 0;
      if (flagellumCount > 0) {
        const tailBaseX = cx - Math.cos(ang) * (baseR * 0.92);
        const tailBaseY = cy - Math.sin(ang) * (baseR * 0.92);
        const tailCount = Math.min(2, flagellumCount);
        for (let t = 0; t < tailCount; t++) {
          const offset = (t - (tailCount - 1) * 0.5) * 14;
          const drawWhip = (width: number, color: number, alpha: number) => {
            g.lineStyle(width, color, alpha * dimFactor);
            g.beginPath();
            for (let s = 0; s <= 14; s++) {
              const frac = s / 14;
              const len = frac * 94;
              const whip = Math.sin(this.elapsed * (this.dashTimer > 0 ? 28 : 13) - frac * 5.2 + t) * (14 * frac);
              const perpX = -Math.sin(ang);
              const perpY = Math.cos(ang);
              const px = tailBaseX - Math.cos(ang) * len + perpX * (whip + offset);
              const py = tailBaseY - Math.sin(ang) * len + perpY * (whip + offset);
              if (s === 0) g.moveTo(px, py);
              else g.lineTo(px, py);
            }
            g.strokePath();
          };
          drawWhip(8, 0x38e8ff, 0.25);
          drawWhip(3.8, 0x7efcff, 0.95);
        }
      }

      // Capsule body (elongated ellipse rotated along heading)
      const rx = baseR * 1.18;
      const ry = baseR * 0.78;
      const verts = 24;
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < verts; i++) {
        const a = (i / verts) * Math.PI * 2;
        const lx = Math.cos(a) * rx;
        const ly = Math.sin(a) * ry;
        pts.push(
          new Phaser.Math.Vector2(
            cx + lx * Math.cos(ang) - ly * Math.sin(ang),
            cy + lx * Math.sin(ang) + ly * Math.cos(ang)
          )
        );
      }
      g.fillStyle(memColor, 0.14 * dimFactor);
      g.fillCircle(cx, cy, baseR + 10);
      g.fillStyle(skin.cytoplasmTint, 0.75 * dimFactor);
      g.fillPoints(pts, true);
      g.lineStyle(peptidoCount > 0 ? 6 + peptidoCount * 2 : 3.5, memColor, 0.92 * dimFactor);
      g.strokePoints(pts, true);
      if (this.dashTimer > 0) {
        g.lineStyle(3, 0x38e8ff, 0.95);
        g.strokeCircle(cx, cy, baseR + 14);
      }
    }

    // Build Phase slot guides
    if (this.phase === 'build') {
      g.lineStyle(1, 0x38e8ff, 0.25);
      for (let i = 0; i < Math.min(this.getMaxSlots(), SLOT_OFFSETS.length); i++) {
        const sl = SLOT_OFFSETS[i];
        g.strokeCircle(cx + sl.x, cy + sl.y, 16);
      }
    }

    // Sync organelle sprites to cell position with gentle organic float
    const scaleFactor = this.phase === 'build' ? 1.15 : 0.86;
    let idx = 0;
    for (const item of this.placed) {
      const spr = this.organelleSprites.get(item.uid);
      if (!spr) continue;
      idx++;
      const bobX = Math.sin(this.elapsed * 2.1 + idx * 1.3) * 2.5;
      const bobY = Math.cos(this.elapsed * 1.9 + idx * 1.7) * 2.5;
      spr.setPosition(cx + item.offsetX * (this.phase === 'build' ? 1 : 0.72) + bobX, cy + item.offsetY * (this.phase === 'build' ? 1 : 0.72) + bobY);
      spr.setAlpha(dimFactor);
      const baseScale = item.id === 'central_vacuole' ? 0.22 : item.id === 'nucleus' ? 0.2 : 0.16;
      spr.setScale(baseScale * scaleFactor);
    }
  }

  private drawRoundedPoly(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    sides: number,
    rot: number,
    fill: boolean
  ): void {
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < sides; i++) {
      const a = rot + (i / sides) * Math.PI * 2;
      pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
    }
    if (fill) g.fillPoints(pts, true);
    else g.strokePoints(pts, true);
  }

  private updateEffects(dt: number): void {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.r += (s.maxR - s.r) * Math.min(1, dt * 8) + 90 * dt;
      s.alpha -= dt * 2.1;
      if (s.alpha <= 0 || s.r >= s.maxR) {
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.text.y += p.vy * dt;
      p.text.setAlpha(Math.max(0, p.life / p.maxLife));
      if (p.life <= 0) {
        p.text.destroy();
        this.popups.splice(i, 1);
      }
    }
  }

  private renderHazardsAndFx(): void {
    this.hazardGfx.clear();
    for (const f of this.flares) {
      if (!f.active) {
        const prog = f.age / f.warmup;
        this.hazardGfx.lineStyle(2, 0xffbe4f, 0.75);
        this.hazardGfx.strokeCircle(f.x, f.y, f.radius);
        this.hazardGfx.fillStyle(0xff6b2b, 0.16 * prog);
        this.hazardGfx.fillCircle(f.x, f.y, f.radius * prog);
      } else {
        const pulse = 0.35 + Math.sin(this.elapsed * 18) * 0.12;
        this.hazardGfx.fillStyle(0xff4518, pulse);
        this.hazardGfx.fillCircle(f.x, f.y, f.radius);
        this.hazardGfx.lineStyle(4, 0xffbe4f, 0.9);
        this.hazardGfx.strokeCircle(f.x, f.y, f.radius);
      }
    }

    this.fxGfx.clear();
    for (const s of this.shockwaves) {
      this.fxGfx.lineStyle(4, s.color, Math.max(0, s.alpha));
      this.fxGfx.strokeCircle(s.x, s.y, s.r);
    }
    for (const b of this.beams) {
      this.fxGfx.lineStyle(2.5, b.color, Math.min(1, b.life * 6));
      this.fxGfx.lineBetween(b.x1, b.y1, b.x2, b.y2);
    }
  }

  private spawnPopup(x: number, y: number, label: string, colorHex: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: colorHex,
        stroke: '#031015',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(30);
    this.popups.push({ text: txt, vy: -34, life: 0.85, maxLife: 0.85 });
  }

  private clearSurvivalEntities(): void {
    for (const r of this.resources) r.sprite.destroy();
    this.resources = [];
    for (const p of this.pathogens) p.sprite.destroy();
    this.pathogens = [];
    this.flares = [];
    this.shockwaves = [];
    this.beams = [];
    for (const pop of this.popups) pop.text.destroy();
    this.popups = [];
  }

  private pushHudSnapshot(stress = 0): void {
    const hab = HABITATS[this.habitatId];
    const dangerPulse = stress > 0.18 ? (0.28 + 0.52 * stress) * (0.55 + 0.45 * Math.sin(this.elapsed * (6 + stress * 10))) : 0;
    this.ui.updateSurvivalHud({
      energy: this.energy,
      maxEnergy: this.stats.maxEnergy,
      water: this.water,
      maxWater: this.stats.maxWater,
      hp: this.hp,
      maxHp: this.stats.maxHp,
      timer: this.timer,
      score: this.score,
      cloneMultiplier: this.modifiers.cloneMultiplier,
      abilityCooldown: this.abilityCooldown,
      abilityMaxCooldown: this.abilityMaxCooldown,
      abilityName: hab.abilityName,
      shiftBanner: this.shiftState.banner,
      shiftDanger: this.shiftState.active,
      dangerPulse: Math.max(0, Math.min(1, dangerPulse)),
    });
  }
}

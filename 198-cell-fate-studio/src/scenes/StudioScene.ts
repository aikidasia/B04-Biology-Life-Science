import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  GameStateSnapshot,
  GeneId,
  OrganProtocol,
  ReagentState,
  ScreenState,
  TelemetryEntry,
} from '../types';
import { ORGAN_PROTOCOLS } from '../data/protocols';
import { BiotechAudio } from '../audio/BiotechAudio';

interface LivingCell {
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  angle: number;
  orbitRadius: number;
  orbitSpeed: number;
  baseScale: number;
  phase: number;
  isTumor: boolean;
  apoptosisTimer: number;
}

interface SporeEntity {
  id: number;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  x: number;
  y: number;
  speed: number;
  wobblePhase: number;
  alive: boolean;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  lineWidth: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class StudioScene extends Phaser.Scene {
  public bus!: EventEmitter;
  public audio!: BiotechAudio;

  // Game state
  private screen: ScreenState = 'title';
  private score = 0;
  private stability = 100;
  private caseIndex = 0;
  private organsHealed = 0;
  private stageIndex = 0; // 0=PSC, 1=GermLayer, 2=Progenitor, 3=Mature
  private genes: Record<GeneId, boolean> = {
    OCT4: true,
    'NKX2-5': false,
    PDX1: false,
    PAX6: false,
  };
  private reagents: ReagentState[] = [];
  private selectedReagent: string | null = null;
  private endlessLoop = 0;

  // Timers & hazards
  private elapsed = 0;
  private sporeSpawnTimer = 9;
  private nextSporeId = 1;
  private spores: SporeEntity[] = [];
  private surgeTimer = 18;
  private powerSurgeActive = false;
  private powerSurgeRemaining = 0;
  private readonly powerSurgeDuration = 7.5;
  private paused = false;
  private telemetryId = 1;
  private telemetryEntries: TelemetryEntry[] = [];

  // Visual objects
  private bg!: Phaser.GameObjects.Image;
  private pathwayGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private dishSprite!: Phaser.GameObjects.Image;
  private dishHitZone!: Phaser.GameObjects.Arc;
  private dishPromptText!: Phaser.GameObjects.Text;
  private pipetteSprite!: Phaser.GameObjects.Image;
  private pipetteDropGlow!: Phaser.GameObjects.Arc;
  private cells: LivingCell[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private particles: FloatingParticle[] = [];

  // Layout metrics
  private centerX = 640;
  private centerY = 360;
  private dishRadius = 148;
  private dishScale = 0.62;
  private pointerX = 640;
  private pointerY = 360;
  private pipetteDipProgress = 0;
  private screenShakeTimer = 0;
  private cardiacBeatPhase = 0;

  // Resize listener ref for cleanup
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StudioScene' });
  }

  public init(data?: { bus?: EventEmitter; audio?: BiotechAudio }): void {
    if (data?.bus) this.bus = data.bus;
    if (data?.audio) this.audio = data.audio;
  }

  public preload(): void {
    this.load.image('lab_workbench', 'assets/backgrounds/lab_workbench.png');
    this.load.image('petri_dish', 'assets/sprites/petri_dish.png');
    this.load.image('cell_stem', 'assets/sprites/cell_stem.png');
    this.load.image('cell_cardiac', 'assets/sprites/cell_cardiac.png');
    this.load.image('cell_beta', 'assets/sprites/cell_beta.png');
    this.load.image('cell_neuron', 'assets/sprites/cell_neuron.png');
    this.load.image('cell_mutated', 'assets/sprites/cell_mutated.png');
    this.load.image('spore_hazard', 'assets/sprites/spore_hazard.png');
    this.load.image('pipette', 'assets/sprites/pipette.png');
  }

  public create(): void {
    this.resetInternalState();

    // Background workbench
    this.bg = this.add.image(0, 0, 'lab_workbench').setOrigin(0.5, 0.5).setDepth(0);

    // Branching cell-fate pathway graphics
    this.pathwayGfx = this.add.graphics().setDepth(2);

    // Central incubator petri dish
    this.dishSprite = this.add.image(0, 0, 'petri_dish').setOrigin(0.5, 0.5).setDepth(5);

    // Interactive circular hit zone on dish for pipetting
    this.dishHitZone = this.add
      .circle(0, 0, 140, 0x38e8ff, 0)
      .setDepth(15)
      .setInteractive({ useHandCursor: true });

    this.dishHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      if (this.screen === 'playing') {
        this.applyPipette();
      }
    });

    // Subtle in-dish cue text
    this.dishPromptText = this.add
      .text(0, 0, 'CLICK DISH TO PIPETTE', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#a6f6ff',
        stroke: '#04121f',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(18)
      .setAlpha(0);

    // FX overlay (shockwaves, synaptic arcs, insulin droplets, surge arcs)
    this.fxGfx = this.add.graphics().setDepth(20);

    // Floating precision micropipette
    this.pipetteDropGlow = this.add
      .circle(0, 0, 9, 0x38e8ff, 0.85)
      .setDepth(29)
      .setVisible(false);

    this.pipetteSprite = this.add
      .image(0, 0, 'pipette')
      .setOrigin(0.08, 0.92) // anchor right near the droplet tip (bottom-left of sprite)
      .setScale(0.42)
      .setDepth(30)
      .setVisible(false);

    // Pointer tracking for pipette
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
    });

    // Spawn initial live stem cells for the animated title backdrop
    this.loadCase(0, false);

    // Responsive layout
    this.updateLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.clearSpores();
      this.clearCells();
    });

    // Expose window.game debug/automation handle
    window.game = {
      state: this.getSnapshot(),
      sim: (seconds: number) => this.stepSimulation(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startNewGame: () => this.startNewGame(),
      toggleGene: (gene: GeneId) => this.toggleGene(gene),
      selectReagent: (id: string) => this.selectReagent(id),
      applyPipette: () => this.applyPipette(),
      calibrateSurge: () => this.calibrateSurge(),
    };

    this.bus.emit('scene:ready');
    this.emitHudSync();
  }

  private resetInternalState(): void {
    this.screen = 'title';
    this.score = 0;
    this.stability = 100;
    this.caseIndex = 0;
    this.organsHealed = 0;
    this.stageIndex = 0;
    this.endlessLoop = 0;
    this.paused = false;
    this.powerSurgeActive = false;
    this.powerSurgeRemaining = 0;
    this.telemetryId = 1;
    this.nextSporeId = 1;
    this.pointerX = this.scale.width * 0.5;
    this.pointerY = this.scale.height * 0.5;
    this.telemetryEntries = [];
    this.shockwaves = [];
    this.particles = [];
    this.clearSpores();
    this.clearCells();
  }

  private getCurrentProtocol(): OrganProtocol {
    return ORGAN_PROTOCOLS[this.caseIndex % ORGAN_PROTOCOLS.length];
  }

  public startNewGame(): void {
    this.audio.unlockAndStartBgm();
    this.score = 0;
    this.organsHealed = 0;
    this.endlessLoop = 0;
    this.telemetryEntries = [];
    this.screen = 'playing';
    this.loadCase(0, true);
    this.pushLog('Bio-incubator sterile. Identical pluripotent stem cells loaded.', 'info');
    this.emitHudSync();
  }

  public startNextOrgan(): void {
    this.audio.unlockAndStartBgm();
    this.caseIndex = (this.caseIndex + 1) % ORGAN_PROTOCOLS.length;
    if (this.caseIndex === 0) {
      this.endlessLoop++;
    }
    this.screen = 'playing';
    this.loadCase(this.caseIndex, true);
    this.pushLog(
      `New patient tissue request: ${this.getCurrentProtocol().tissueName}.`,
      'info'
    );
    this.emitHudSync();
  }

  private loadCase(index: number, resetStability: boolean): void {
    this.caseIndex = index % ORGAN_PROTOCOLS.length;
    this.stageIndex = 0;
    if (resetStability) {
      this.stability = 100;
    }
    this.genes = {
      OCT4: true,
      'NKX2-5': false,
      PDX1: false,
      PAX6: false,
    };
    const proto = this.getCurrentProtocol();
    this.reagents = proto.reagents.map((def) => ({
      def,
      freshness: 1,
      expired: false,
    }));
    this.selectedReagent = null;
    this.powerSurgeActive = false;
    this.powerSurgeRemaining = 0;
    // Gentle pacing on Case 1, escalating on Case 2 & 3
    const diffScale = Math.max(0.55, 1 - this.organsHealed * 0.14);
    this.sporeSpawnTimer = (this.caseIndex === 0 && this.endlessLoop === 0 ? 11 : 6.5) * diffScale;
    this.surgeTimer = (this.caseIndex === 0 && this.endlessLoop === 0 ? 22 : 14) * diffScale;

    this.clearSpores();
    this.spawnStemCellCulture();
    this.spawnShockwave(this.centerX, this.centerY, 0x38e8ff, this.dishRadius * 1.15);
    this.emitHudSync();
  }

  private clearCells(): void {
    for (const c of this.cells) {
      c.sprite.destroy();
      c.glow.destroy();
    }
    this.cells = [];
  }

  private clearSpores(): void {
    for (const s of this.spores) {
      s.sprite.destroy();
      s.ring.destroy();
    }
    this.spores = [];
  }

  private spawnStemCellCulture(): void {
    this.clearCells();
    const count = 7;
    for (let i = 0; i < count; i++) {
      const isCenter = i === 0;
      const angle = isCenter ? 0 : ((i - 1) / (count - 1)) * Math.PI * 2 + 0.3;
      const orbitRadius = isCenter ? 0.06 : 0.48 + (i % 2) * 0.12;
      const glow = this.add.circle(this.centerX, this.centerY, 26, 0x38e8ff, 0.22).setDepth(7);
      const sprite = this.add.image(this.centerX, this.centerY, 'cell_stem').setDepth(9);
      this.cells.push({
        sprite,
        glow,
        angle,
        orbitRadius,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.18 + i * 0.03),
        baseScale: isCenter ? 0.25 : 0.21 + (i % 3) * 0.018,
        phase: i * 1.1,
        isTumor: false,
        apoptosisTimer: 0,
      });
    }
    this.positionCells(0);
  }

  public toggleGene(gene: GeneId): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.genes[gene] = !this.genes[gene];
    this.audio.playGeneSwitch(this.genes[gene]);

    const stateStr = this.genes[gene] ? 'ON' : 'OFF';
    this.pushLog(`Gene switch ${gene} toggled ${stateStr}.`, 'info');

    // Visual feedback ripple on the dish
    const color = this.genes[gene] ? 0x38e8ff : 0x628ea8;
    this.spawnShockwave(this.centerX, this.centerY, color, this.dishRadius * 0.9, 2);
    this.emitHudSync();
  }

  public selectReagent(reagentId: string): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    const found = this.reagents.find((r) => r.def.id === reagentId);
    if (!found) return;

    this.selectedReagent = this.selectedReagent === reagentId ? null : reagentId;
    if (this.selectedReagent) {
      this.audio.playPipetteLoad();
      this.pipetteDropGlow.setFillStyle(found.def.colorHex, 0.9);
    }
    this.emitHudSync();
  }

  public resynthesizeReagents(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    let refreshed = 0;
    for (const r of this.reagents) {
      if (r.freshness < 0.95) {
        r.freshness = 1;
        r.expired = false;
        refreshed++;
      }
    }
    if (refreshed > 0) {
      this.audio.playResynth();
      this.pushLog('Reagent vials resynthesized to 100% potency.', 'good');
      this.emitHudSync();
    }
  }

  public applyPipette(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();

    if (!this.selectedReagent) {
      this.pushLog('Load a glowing growth-factor reagent from the dock first!', 'warn');
      this.audio.playWarning(false);
      return;
    }

    const reagentState = this.reagents.find((r) => r.def.id === this.selectedReagent);
    if (!reagentState) return;

    this.pipetteDipProgress = 1;
    this.audio.playPipetteDrop();

    // Burst chemical droplet particles at dish center
    this.spawnParticles(this.centerX, this.centerY, reagentState.def.colorHex, 18);

    // 1. Check expired reagent -> Cell Death (Apoptosis)
    if (reagentState.expired || reagentState.freshness <= 0.02) {
      this.triggerHazardPenalty(
        'CELL DEATH: Applied degraded reagent! Click RESYNTH first.',
        16,
        0xff3b5c,
        'apoptosis'
      );
      return;
    }

    const proto = this.getCurrentProtocol();
    const step = proto.steps[this.stageIndex];
    if (!step) return;

    // 2. Check OCT4 still ON -> Tumor Risk (Teratoma)
    if (this.genes.OCT4) {
      this.triggerHazardPenalty(
        'TUMOR RISK: OCT4 pluripotency lock is still ON! Switch OCT4 OFF.',
        18,
        0xff2e88,
        'tumor'
      );
      return;
    }

    // 3. Check wrong gene configuration -> Lineage Mutation
    const wrongGenes: string[] = [];
    (Object.keys(step.requiredGenes) as GeneId[]).forEach((g) => {
      if (this.genes[g] !== step.requiredGenes[g]) {
        wrongGenes.push(`${g} should be ${step.requiredGenes[g] ? 'ON' : 'OFF'}`);
      }
    });

    if (wrongGenes.length > 0) {
      this.triggerHazardPenalty(
        `LINEAGE MUTATION: ${wrongGenes[0]}.`,
        15,
        0xff6b35,
        'mutation'
      );
      return;
    }

    // 4. Check wrong chemical transcription reagent -> Lineage Mutation
    if (reagentState.def.id !== step.requiredReagent) {
      this.triggerHazardPenalty(
        `WRONG SIGNAL: Expected ${step.requiredReagent}, got ${reagentState.def.label}.`,
        14,
        0xff6b35,
        'mutation'
      );
      return;
    }

    // SUCCESS! Advance differentiation stage!
    this.stageIndex++;
    const bonus = Math.round(150 + reagentState.freshness * 100);
    this.score += bonus;
    this.stability = Math.min(100, this.stability + 8);
    this.selectedReagent = null;

    // Clear any tumor cells on successful stabilization
    this.cureTumors();

    // Big luminous shockwave across pathway
    this.audio.playPathwayShockwave();
    this.spawnShockwave(this.centerX, this.centerY, proto.accentHex, this.dishRadius * 2.4, 5);
    this.spawnShockwave(this.centerX, this.centerY, 0x34f5a8, this.dishRadius * 1.7, 3);
    this.spawnParticles(this.centerX, this.centerY, proto.accentHex, 28);

    this.pushLog(
      `Stage ${this.stageIndex}: ${step.stageName} achieved! (+${bonus} pts) ${step.biologyNote}`,
      'good'
    );

    // Update cell morphology visually
    this.applyStageMorphology();

    // Check if organ is fully differentiated (stage 3)
    if (this.stageIndex >= 3) {
      this.organsHealed++;
      const stabilityBonus = Math.round(this.stability * 5);
      this.score += stabilityBonus;
      this.audio.playOrganHealed();
      this.powerSurgeActive = false;
      this.clearSpores();

      if (this.organsHealed === ORGAN_PROTOCOLS.length && this.endlessLoop === 0) {
        this.screen = 'victory';
      } else {
        this.screen = 'case_complete';
      }
      this.pushLog(
        `ORGAN HEALED: ${proto.tissueName} ready for transplant! (+${stabilityBonus} stability bonus)`,
        'good'
      );
    }

    this.emitHudSync();
  }

  private applyStageMorphology(): void {
    const proto = this.getCurrentProtocol();
    for (const c of this.cells) {
      if (c.isTumor) continue;
      if (this.stageIndex === 1) {
        c.sprite.setTexture('cell_stem');
        c.sprite.setTint(proto.accentHex);
        c.glow.setFillStyle(proto.accentHex, 0.28);
      } else if (this.stageIndex === 2) {
        c.sprite.setTexture(proto.matureTexture);
        c.sprite.clearTint();
        c.sprite.setAlpha(0.85);
        c.glow.setFillStyle(proto.accentHex, 0.34);
      } else if (this.stageIndex >= 3) {
        c.sprite.setTexture(proto.matureTexture);
        c.sprite.clearTint();
        c.sprite.setAlpha(1);
        c.glow.setFillStyle(proto.accentHex, 0.45);
      }
    }
  }

  private triggerHazardPenalty(
    message: string,
    damage: number,
    color: number,
    kind: 'tumor' | 'mutation' | 'apoptosis'
  ): void {
    this.stability = Math.max(0, this.stability - damage);
    this.screenShakeTimer = 0.28;
    this.audio.playWarning(true);
    this.spawnShockwave(this.centerX, this.centerY, color, this.dishRadius * 1.45, 4);
    this.pushLog(`${message} (-${damage}% stability)`, 'danger');

    if (kind === 'tumor') {
      // Morph one non-tumor cell into an uncontrolled tumor cluster
      const target = this.cells.find((c) => !c.isTumor);
      if (target) {
        target.isTumor = true;
        target.sprite.setTexture('cell_mutated').clearTint();
        target.glow.setFillStyle(0xff2e88, 0.45);
      }
    } else if (kind === 'apoptosis') {
      for (const c of this.cells) {
        c.apoptosisTimer = 0.7;
      }
    }

    this.checkCultureFailure();
    this.emitHudSync();
  }

  private cureTumors(): void {
    const proto = this.getCurrentProtocol();
    for (const c of this.cells) {
      if (c.isTumor) {
        c.isTumor = false;
        c.sprite.setTexture(this.stageIndex >= 2 ? proto.matureTexture : 'cell_stem');
      }
    }
  }

  private checkCultureFailure(): void {
    if (this.stability <= 0 && this.screen === 'playing') {
      this.stability = 0;
      this.screen = 'gameover';
      this.powerSurgeActive = false;
      this.audio.playWarning(true);
      this.pushLog('CULTURE LOST: Stability depleted to 0%.', 'danger');
    }
  }

  private spawnSpore(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const edge = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;
    if (edge === 0) {
      x = Phaser.Math.Between(120, w - 120);
      y = 74;
    } else if (edge === 1) {
      x = w - 60;
      y = Phaser.Math.Between(100, h - 120);
    } else if (edge === 2) {
      x = Phaser.Math.Between(120, w - 120);
      y = h - 96;
    } else {
      x = 60;
      y = Phaser.Math.Between(100, h - 120);
    }

    const ring = this.add.circle(x, y, 28, 0xff2e88, 0.16).setDepth(16);
    ring.setStrokeStyle(2, 0x9bff3b, 0.75);

    const sprite = this.add
      .image(x, y, 'spore_hazard')
      .setScale(0.22)
      .setDepth(17)
      .setInteractive({ useHandCursor: true });

    const id = this.nextSporeId++;
    const spore: SporeEntity = {
      id,
      sprite,
      ring,
      x,
      y,
      speed: 36 + this.organsHealed * 7,
      wobblePhase: Math.random() * Math.PI * 2,
      alive: true,
    };

    sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      this.sterilizeSpore(spore);
    });

    this.spores.push(spore);
    this.pushLog('Contamination spore detected! Click spore to UV-sterilize.', 'warn');
    this.emitHudSync();
  }

  private sterilizeSpore(spore: SporeEntity): void {
    if (!spore.alive || this.screen !== 'playing') return;
    spore.alive = false;
    this.audio.playSporeZap();
    this.spawnShockwave(spore.x, spore.y, 0x38e8ff, 56, 3);
    this.spawnParticles(spore.x, spore.y, 0x34f5a8, 14);
    spore.sprite.destroy();
    spore.ring.destroy();
    this.spores = this.spores.filter((s) => s.id !== spore.id);

    this.score += 50;
    this.stability = Math.min(100, this.stability + 2);
    this.pushLog('Spore sterilized via UV pulse (+50 pts).', 'good');
    this.emitHudSync();
  }

  public calibrateSurge(): void {
    if (!this.powerSurgeActive || this.screen !== 'playing') return;
    this.powerSurgeActive = false;
    this.powerSurgeRemaining = 0;
    this.score += 75;
    this.stability = Math.min(100, this.stability + 3);
    this.audio.playCalibrateSuccess();
    this.spawnShockwave(this.centerX, this.centerY, 0x34f5a8, this.dishRadius * 1.5, 3);
    this.pushLog('Incubator voltage calibrated! (+75 pts)', 'good');
    this.emitHudSync();
  }

  private spawnShockwave(
    x: number,
    y: number,
    color: number,
    maxRadius: number,
    lineWidth = 3
  ): void {
    this.shockwaves.push({
      x,
      y,
      radius: 16,
      maxRadius,
      color,
      alpha: 0.95,
      lineWidth,
    });
  }

  private spawnParticles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  private pushLog(text: string, kind: TelemetryEntry['kind']): void {
    this.telemetryEntries.unshift({
      id: this.telemetryId++,
      text,
      kind,
    });
    if (this.telemetryEntries.length > 18) {
      this.telemetryEntries.length = 18;
    }
  }

  private updateLayout(width: number, height: number): void {
    this.centerX = width * 0.5;
    this.centerY = height * 0.51;

    // Cover background cleanly
    if (this.bg) {
      const texW = 2048;
      const texH = 1024;
      const scale = Math.max(width / texW, height / texH);
      this.bg.setPosition(width * 0.5, height * 0.5).setScale(scale);
    }

    // Scale petri dish to fit comfortably between left genome panel and bottom dock
    const minDim = Math.min(width * 0.42, height * 0.52);
    this.dishRadius = Phaser.Math.Clamp(minDim * 0.46, 86, 152);
    this.dishScale = (this.dishRadius * 2.18) / 512;

    if (this.dishSprite) {
      this.dishSprite.setPosition(this.centerX, this.centerY).setScale(this.dishScale);
    }
    if (this.dishHitZone) {
      this.dishHitZone.setPosition(this.centerX, this.centerY).setRadius(this.dishRadius);
    }
    if (this.dishPromptText) {
      this.dishPromptText.setPosition(this.centerX, this.centerY + this.dishRadius + 18);
    }
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;
    this.cardiacBeatPhase += dt * 7.4; // ~72 BPM double-beat rhythm

    if (this.screenShakeTimer > 0) {
      this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
      const mag = this.screenShakeTimer * 18;
      this.cameras.main.setScroll(
        (Math.random() - 0.5) * mag,
        (Math.random() - 0.5) * mag
      );
    } else {
      this.cameras.main.setScroll(0, 0);
    }

    // Active gameplay timers
    if (this.screen === 'playing') {
      const diffMult = 1 + this.organsHealed * 0.14;

      // 1. Timed Reagent Degradation
      let reagentChanged = false;
      for (const r of this.reagents) {
        if (!r.expired) {
          r.freshness = Math.max(0, r.freshness - r.def.decayRate * diffMult * dt);
          if (r.freshness <= 0) {
            r.expired = true;
            reagentChanged = true;
            this.pushLog(`${r.def.label} degraded! Click RESYNTH [R].`, 'warn');
          }
        }
      }

      // 2. Contamination Spore Spawner & Movement
      this.sporeSpawnTimer -= dt;
      if (this.sporeSpawnTimer <= 0 && this.spores.length < 3) {
        this.spawnSpore();
        this.sporeSpawnTimer = Math.max(4.8, (10.5 - this.organsHealed * 1.1));
      }

      for (let i = this.spores.length - 1; i >= 0; i--) {
        const s = this.spores[i];
        if (!s.alive) continue;
        const dx = this.centerX - s.x;
        const dy = this.centerY - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= this.dishRadius * 0.85) {
          // Spore contaminated the dish!
          s.alive = false;
          s.sprite.destroy();
          s.ring.destroy();
          this.spores.splice(i, 1);
          this.triggerHazardPenalty(
            'CONTAMINATION: Spore breached sterile dish!',
            12,
            0x9bff3b,
            'apoptosis'
          );
          continue;
        }
        const nx = dx / Math.max(1, dist);
        const ny = dy / Math.max(1, dist);
        s.wobblePhase += dt * 4;
        const wobble = Math.sin(s.wobblePhase) * 14 * dt;
        s.x += nx * s.speed * dt - ny * wobble;
        s.y += ny * s.speed * dt + nx * wobble;
        s.sprite.setPosition(s.x, s.y).setRotation(s.wobblePhase * 0.4);
        s.ring.setPosition(s.x, s.y).setScale(1 + Math.sin(s.wobblePhase * 1.5) * 0.12);
      }

      // 3. Power Surge Events
      if (!this.powerSurgeActive) {
        this.surgeTimer -= dt;
        if (this.surgeTimer <= 0) {
          this.powerSurgeActive = true;
          this.powerSurgeRemaining = this.powerSurgeDuration;
          this.surgeTimer = Math.max(13, 21 - this.organsHealed * 2);
          this.audio.playPowerSurge();
          this.pushLog('POWER SURGE: Press SPACE or click CALIBRATE!', 'warn');
          this.emitHudSync();
        }
      } else {
        this.powerSurgeRemaining -= dt;
        if (this.powerSurgeRemaining <= 0) {
          this.powerSurgeActive = false;
          this.triggerHazardPenalty(
            'POWER SURGE FAILURE: Incubator temperature spiked!',
            14,
            0xffbe3b,
            'apoptosis'
          );
        }
      }

      if (reagentChanged) {
        this.emitHudSync();
      }
    }

    // Update pipette visual
    if (this.screen === 'playing' && this.selectedReagent) {
      this.pipetteSprite.setVisible(true);
      this.pipetteDropGlow.setVisible(true);
      if (this.pipetteDipProgress > 0) {
        this.pipetteDipProgress = Math.max(0, this.pipetteDipProgress - dt * 5);
      }
      const dipOffset = Math.sin(this.pipetteDipProgress * Math.PI) * 14;
      this.pipetteSprite.setPosition(this.pointerX + 4, this.pointerY - 4 + dipOffset);
      this.pipetteDropGlow.setPosition(this.pointerX + 2, this.pointerY + dipOffset);
      this.dishPromptText.setAlpha(0.75 + Math.sin(this.elapsed * 5) * 0.25);
    } else {
      this.pipetteSprite.setVisible(false);
      this.pipetteDropGlow.setVisible(false);
      this.dishPromptText.setAlpha(0);
    }

    // Update living cells
    this.positionCells(dt);

    // Draw luminous branching cell-fate pathway map
    this.drawPathwayMap();

    // Update & draw FX (shockwaves, particles, synaptic arcs, surge sparks)
    this.updateAndDrawFx(dt);

    // Sync fast-changing telemetry bars (reagents, surge, snapshot)
    this.bus.emit('hud:tick', {
      reagents: this.reagents,
      powerSurgeActive: this.powerSurgeActive,
      powerSurgeFraction: this.powerSurgeActive
        ? Math.max(0, this.powerSurgeRemaining / this.powerSurgeDuration)
        : 0,
    });

    if (window.game) {
      window.game.state = this.getSnapshot();
    }
  }

  private positionCells(dt: number): void {
    const proto = this.getCurrentProtocol();
    // Heartbeat double-pulse for mature cardiac muscle
    const beat =
      proto.id === 'heart' && this.stageIndex >= 2
        ? 1 +
          Math.max(0, Math.sin(this.cardiacBeatPhase)) * 0.14 +
          Math.max(0, Math.sin(this.cardiacBeatPhase * 2 - 0.6)) * 0.08
        : 1;

    const dishScaleFactor = this.dishRadius / 145;

    for (const c of this.cells) {
      c.angle += c.orbitSpeed * dt;
      c.phase += dt * 2.2;
      if (c.apoptosisTimer > 0) {
        c.apoptosisTimer = Math.max(0, c.apoptosisTimer - dt);
      }

      const r = c.orbitRadius * this.dishRadius * 0.84;
      const cx = this.centerX + Math.cos(c.angle) * r;
      const cy = this.centerY + Math.sin(c.angle) * r;

      let pulse = 1 + Math.sin(c.phase) * 0.05;
      if (c.isTumor) {
        pulse = 1.15 + Math.sin(c.phase * 4.5) * 0.14;
      } else if (proto.id === 'heart' && this.stageIndex >= 2) {
        pulse = beat;
      }

      const shrink = c.apoptosisTimer > 0 ? 0.72 : 1;
      const finalScale = c.baseScale * dishScaleFactor * pulse * shrink;

      c.sprite.setPosition(cx, cy).setScale(finalScale);
      if (proto.id === 'heart' && this.stageIndex >= 2 && !c.isTumor) {
        c.sprite.setRotation(c.angle + Math.PI * 0.25);
      } else {
        c.sprite.setRotation(Math.sin(c.phase * 0.5) * 0.25);
      }

      if (c.apoptosisTimer > 0) {
        c.sprite.setTint(0x555566);
      } else if (!c.isTumor && this.stageIndex === 1) {
        c.sprite.setTint(proto.accentHex);
      } else if (!c.isTumor && this.stageIndex !== 1) {
        c.sprite.clearTint();
      }

      c.glow.setPosition(cx, cy).setScale(finalScale * 4.2);

      // Ambient insulin granule emission for mature Beta Cells
      if (proto.id === 'pancreas' && this.stageIndex >= 3 && Math.random() < dt * 2.5) {
        this.particles.push({
          x: cx,
          y: cy,
          vx: (Math.random() - 0.5) * 26,
          vy: (Math.random() - 0.5) * 26,
          life: 0.65,
          maxLife: 0.65,
          color: 0xffd166,
          size: 3,
        });
      }
    }
  }

  private drawPathwayMap(): void {
    const g = this.pathwayGfx;
    g.clear();

    const proto = this.getCurrentProtocol();
    const branches = [
      { id: 'heart', angle: -Math.PI * 0.75, color: 0xff5b77 },
      { id: 'pancreas', angle: -Math.PI * 0.25, color: 0xffbe3b },
      { id: 'retina', angle: Math.PI * 0.25, color: 0x38e8ff },
    ];

    // Draw 3 glowing branching cell-fate pathways radiating from the incubator
    for (const b of branches) {
      const isTarget = b.id === proto.id;
      const baseAlpha = isTarget ? 0.65 : 0.16;
      const r0 = this.dishRadius * 1.04;
      const r1 = this.dishRadius * 1.42;
      const r2 = this.dishRadius * 1.82;
      const r3 = this.dishRadius * 2.15;

      const pts = [r0, r1, r2, r3].map((r, idx) => {
        const bend = idx >= 2 ? (b.angle < 0 ? -0.08 : 0.08) : 0;
        return {
          x: this.centerX + Math.cos(b.angle + bend) * r,
          y: this.centerY + Math.sin(b.angle + bend) * r,
        };
      });

      for (let seg = 0; seg < 3; seg++) {
        const lit = isTarget && this.stageIndex > seg;
        const alpha = lit ? 0.95 : baseAlpha;
        const width = lit ? 4.5 : 2;
        g.lineStyle(width, b.color, alpha);
        g.beginPath();
        g.moveTo(pts[seg].x, pts[seg].y);
        g.lineTo(pts[seg + 1].x, pts[seg + 1].y);
        g.strokePath();

        // Node circle
        const nodeRadius = lit ? 7 : 5;
        g.fillStyle(lit ? 0xffffff : b.color, alpha);
        g.fillCircle(pts[seg + 1].x, pts[seg + 1].y, nodeRadius);
        if (lit) {
          g.lineStyle(2, b.color, 0.7);
          g.strokeCircle(
            pts[seg + 1].x,
            pts[seg + 1].y,
            nodeRadius + 4 + Math.sin(this.elapsed * 5 + seg) * 2
          );
        }
      }
    }

    // Subtle pulsing outer incubator target ring
    const ringAlpha = 0.25 + Math.sin(this.elapsed * 3) * 0.12;
    g.lineStyle(2, proto.accentHex, ringAlpha);
    g.strokeCircle(this.centerX, this.centerY, this.dishRadius * 1.08);
  }

  private updateAndDrawFx(dt: number): void {
    const g = this.fxGfx;
    g.clear();

    // 1. Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 6.5) + dt * 90;
      sw.alpha -= dt * 1.45;
      if (sw.alpha <= 0) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      g.lineStyle(sw.lineWidth, sw.color, sw.alpha);
      g.strokeCircle(sw.x, sw.y, sw.radius);
    }

    // 2. Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      const a = Math.max(0, p.life / p.maxLife);
      g.fillStyle(p.color, a);
      g.fillCircle(p.x, p.y, p.size * a);
    }

    // 3. Synaptic dendritic lightning arcs for mature Retinal Neurons
    const proto = this.getCurrentProtocol();
    if (proto.id === 'retina' && this.stageIndex >= 2 && this.cells.length >= 2) {
      const pulse = 0.35 + Math.sin(this.elapsed * 8) * 0.25;
      g.lineStyle(2, 0x38e8ff, pulse);
      for (let i = 0; i < this.cells.length - 1; i++) {
        const a = this.cells[i].sprite;
        const b = this.cells[i + 1].sprite;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo((a.x + b.x) * 0.5 + Math.sin(this.elapsed * 12 + i) * 6, (a.y + b.y) * 0.5);
        g.lineTo(b.x, b.y);
        g.strokePath();
      }
    }

    // 4. Power surge amber voltage arcs around dish
    if (this.powerSurgeActive) {
      g.lineStyle(3, 0xffbe3b, 0.55 + Math.sin(this.elapsed * 24) * 0.35);
      g.strokeCircle(
        this.centerX,
        this.centerY,
        this.dishRadius * (1.03 + Math.sin(this.elapsed * 18) * 0.03)
      );
    }
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.ceil(this.stability / 25),
      stability: Math.round(this.stability),
      caseIndex: this.caseIndex,
      totalCases: ORGAN_PROTOCOLS.length,
      organsHealed: this.organsHealed,
      organId: this.getCurrentProtocol().id,
      stageIndex: this.stageIndex,
      genes: { ...this.genes },
      selectedReagent: this.selectedReagent,
      activeSpores: this.spores.length,
      powerSurgeActive: this.powerSurgeActive,
      player: {
        x: Math.round(this.pointerX),
        y: Math.round(this.pointerY),
        loadedReagent: this.selectedReagent,
      },
    };
  }

  private emitHudSync(): void {
    const snap = this.getSnapshot();
    if (window.game) {
      window.game.state = snap;
    }
    this.bus.emit('hud:sync', {
      snapshot: snap,
      protocol: this.getCurrentProtocol(),
      reagents: this.reagents,
      telemetry: this.telemetryEntries,
    });
  }
}

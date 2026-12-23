import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager } from '../audio';
import {
  CENTURY_END_YEAR,
  DISRUPTION_INFO,
  ERAS,
  MILESTONES,
  MORPHS,
  SECONDS_PER_YEAR,
  START_YEAR,
  getCrossProbabilities,
  getEraForYear,
  getTargetSootForYear,
} from '../data';
import type {
  ActiveDisruption,
  ClimateLogEntry,
  DisruptionType,
  HistoryPoint,
  MorphType,
  ScreenState,
  SimSnapshot,
} from '../types';

interface PatchEntity {
  id: number;
  kind: 'lichen' | 'soot' | 'fern';
  rx: number; // normalized 0..1 across playfield
  ry: number;
  baseScale: number;
  radius: number;
  sprite: Phaser.GameObjects.Image;
  activeStrength: number; // 0..1
}

interface MothEntity {
  id: number;
  morph: MorphType;
  rx: number; // normalized 0.06..0.94
  ry: number; // normalized 0.14..0.86
  rotation: number;
  age: number;
  flutterPhase: number;
  wanderTimer: number;
  contrast: number; // 0 (invisible) .. 1 (highly exposed)
  targetedByBirdId: number | null;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Image;
  isDragging: boolean;
}

interface BirdEntity {
  id: number;
  kind: 'thrush' | 'owl';
  targetMothId: number | null;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  exitX: number;
  exitY: number;
  phase: 'telegraph' | 'dive' | 'exit';
  elapsed: number;
  telegraphDur: number;
  diveDur: number;
  exitDur: number;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

interface FloatingNotice {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: Phaser.GameObjects.Text;
}

export interface CanopySceneEvents {
  snapshot: (snap: SimSnapshot) => void;
  toast: (payload: { title: string; detail: string; kind: ClimateLogEntry['kind'] }) => void;
  milestone: (id: string) => void;
}

export class CanopyScene extends Phaser.Scene {
  public readonly bus = new EventEmitter<CanopySceneEvents>();
  private audio!: AudioManager;

  // Visual layers
  private barkPale!: Phaser.GameObjects.TileSprite;
  private barkSoot!: Phaser.GameObjects.TileSprite;
  private canopyOverlay!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;

  // Entities
  private patches: PatchEntity[] = [];
  private moths: MothEntity[] = [];
  private birds: BirdEntity[] = [];
  private notices: FloatingNotice[] = [];
  private weatherParticles: WeatherParticle[] = [];
  private nextEntityId = 1;

  // Dragging state
  private draggedMoth: MothEntity | null = null;
  private dragStartContrast = 0;

  // Simulation state
  private screen: ScreenState = 'title';
  private year = START_YEAR;
  private yearFrac = 0;
  private currentEraId = ERAS[0].id;
  private sootLevel = ERAS[0].startSoot;
  private speed = 1;
  private score = 0;
  private researchPoints = 25;
  private rescues = 0;
  private predations = 0;
  private crosses = 0;
  private centuryCompleted = false;

  private breedCooldown = 0;
  private readonly breedMaxCooldown = 8.0;
  private birdTimer = 2.8;
  private reproduceTimer = 4.5;
  private disruptionTimer = 34;
  private historyLastYear = START_YEAR - 1;
  private snapshotTimer = 0;
  private sunDrift = 0;

  private unlockedMutants = new Set<MorphType>();
  private unlockedMilestones = new Set<string>();
  private dominoesActive = new Set<string>();
  private activeDisruption: ActiveDisruption | null = null;
  private history: HistoryPoint[] = [];
  private logs: ClimateLogEntry[] = [];

  private boundResizeHandler?: () => void;

  constructor() {
    super({ key: 'CanopyScene' });
  }

  public attachAudio(audio: AudioManager): void {
    this.audio = audio;
  }

  public preload(): void {
    this.load.image('bark_pale', 'assets/backgrounds/bark_pale.png');
    this.load.image('bark_soot', 'assets/backgrounds/bark_soot.png');
    this.load.image('moth_typica', 'assets/sprites/moth_typica.png');
    this.load.image('moth_carbonaria', 'assets/sprites/moth_carbonaria.png');
    this.load.image('moth_mutant_lichen', 'assets/sprites/moth_mutant_lichen.png');
    this.load.image('moth_mutant_ember', 'assets/sprites/moth_mutant_ember.png');
    this.load.image('moth_mutant_frost', 'assets/sprites/moth_mutant_frost.png');
    this.load.image('bird_predator', 'assets/sprites/bird_predator.png');
    this.load.image('owl_predator', 'assets/sprites/owl_predator.png');
    this.load.image('lichen_patch', 'assets/sprites/lichen_patch.png');
    this.load.image('soot_patch', 'assets/sprites/soot_patch.png');
    this.load.image('flora_fern', 'assets/sprites/flora_fern.png');
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.barkPale = this.add.tileSprite(0, 0, w, h, 'bark_pale').setOrigin(0, 0).setDepth(0);
    this.barkSoot = this.add
      .tileSprite(0, 0, w, h, 'bark_soot')
      .setOrigin(0, 0)
      .setDepth(1)
      .setAlpha(this.sootLevel);

    this.ensureRingTexture();
    this.canopyOverlay = this.add.graphics().setDepth(32);
    this.weatherGfx = this.add.graphics().setDepth(36);

    this.initWeatherParticles();
    this.setupInput();
    this.resetSimulation('title');

    this.boundResizeHandler = () => this.handleResize();
    this.scale.on('resize', this.boundResizeHandler);
    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
    });
  }

  private handleResize(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (this.barkPale) {
      this.barkPale.setSize(w, h);
    }
    if (this.barkSoot) {
      this.barkSoot.setSize(w, h);
    }
    this.syncPatchPositions();
    this.syncMothPositions();
  }

  private getPlayBounds(): { left: number; right: number; top: number; bottom: number; w: number; h: number } {
    const w = this.scale.width;
    const h = this.scale.height;
    const padX = Math.max(40, Math.min(80, w * 0.06));
    const padTop = Math.max(76, h * 0.12);
    const padBottom = Math.max(92, h * 0.16);
    return {
      left: padX,
      right: Math.max(padX + 100, w - padX),
      top: padTop,
      bottom: Math.max(padTop + 100, h - padBottom),
      w,
      h,
    };
  }

  private normToWorld(rx: number, ry: number): { x: number; y: number } {
    const b = this.getPlayBounds();
    return {
      x: b.left + rx * (b.right - b.left),
      y: b.top + ry * (b.bottom - b.top),
    };
  }

  private worldToNorm(x: number, y: number): { rx: number; ry: number } {
    const b = this.getPlayBounds();
    const rx = Phaser.Math.Clamp((x - b.left) / Math.max(1, b.right - b.left), 0.02, 0.98);
    const ry = Phaser.Math.Clamp((y - b.top) / Math.max(1, b.bottom - b.top), 0.02, 0.98);
    return { rx, ry };
  }

  private ensureRingTexture(): void {
    if (this.textures.exists('ring_tex')) return;
    const size = 96;
    const canvasTex = this.textures.createCanvas('ring_tex', size, size);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2);
    ctx.stroke();
    canvasTex.refresh();
  }

  private getMothDisplayScale(): number {
    const minDim = Math.min(this.scale.width, this.scale.height);
    // Crisp ~52-66px moths on desktop, slightly smaller on compact phones
    return Phaser.Math.Clamp(minDim / 2600, 0.17, 0.27);
  }

  public resetSimulation(initialScreen: ScreenState = 'playing'): void {
    // Destroy old entities
    for (const m of this.moths) {
      m.sprite.destroy();
      m.shadow.destroy();
      m.ring.destroy();
    }
    for (const p of this.patches) {
      p.sprite.destroy();
    }
    for (const b of this.birds) {
      b.sprite.destroy();
      b.shadow.destroy();
    }
    for (const n of this.notices) {
      n.text.destroy();
    }

    this.moths = [];
    this.patches = [];
    this.birds = [];
    this.notices = [];
    this.draggedMoth = null;

    this.screen = initialScreen;
    this.year = START_YEAR;
    this.yearFrac = 0;
    this.currentEraId = ERAS[0].id;
    this.sootLevel = ERAS[0].startSoot;
    this.speed = 1;
    this.score = 0;
    this.researchPoints = 25;
    this.rescues = 0;
    this.predations = 0;
    this.crosses = 0;
    this.centuryCompleted = false;
    this.breedCooldown = 0;
    this.birdTimer = 2.6;
    this.reproduceTimer = 4.2;
    this.disruptionTimer = 30;
    this.historyLastYear = START_YEAR - 1;
    this.unlockedMutants.clear();
    this.dominoesActive.clear();
    this.activeDisruption = null;
    this.history = [];
    this.logs = [
      {
        year: START_YEAR,
        title: 'Field Survey Opened (1850)',
        detail: 'Silver birch bark is lush with pale lichen. Light typica moths dominate the canopy.',
        kind: 'era',
      },
    ];

    this.createMicroHabitats();

    // Seed initial 22 moths: 19 typica (~86%), 3 carbonaria (~14%)
    for (let i = 0; i < 19; i++) {
      this.spawnMoth('typica');
    }
    for (let i = 0; i < 3; i++) {
      this.spawnMoth('carbonaria');
    }

    this.updateAllMothContrasts();
    this.recordHistoryPoint();
    this.emitSnapshot();
  }

  public startGame(): void {
    this.audio?.unlock();
    if (this.screen === 'title') {
      this.screen = 'playing';
      this.speed = 1;
      this.audio?.playSfx('click', 0.45);
      this.emitSnapshot();
    } else if (this.screen === 'gameover' || this.screen === 'victory') {
      this.resetSimulation('playing');
    }
  }

  public continueEndless(): void {
    if (this.screen === 'victory') {
      this.screen = 'playing';
      this.speed = 1;
      this.emitSnapshot();
    }
  }

  public setSpeed(newSpeed: number): void {
    this.speed = Math.max(0, Math.min(4, newSpeed));
    this.emitSnapshot();
  }

  public getSpeed(): number {
    return this.speed;
  }

  public getScreen(): ScreenState {
    return this.screen;
  }

  private createMicroHabitats(): void {
    // 6 Lichen patches (pale refuges)
    const lichenCoords = [
      [0.16, 0.24],
      [0.42, 0.18],
      [0.74, 0.28],
      [0.24, 0.72],
      [0.58, 0.64],
      [0.84, 0.76],
    ];
    for (const [rx, ry] of lichenCoords) {
      const pos = this.normToWorld(rx, ry);
      const baseScale = 0.55 + Math.random() * 0.25;
      const sprite = this.add
        .image(pos.x, pos.y, 'lichen_patch')
        .setDepth(4)
        .setAngle(Math.random() * 360)
        .setScale(baseScale);
      this.patches.push({
        id: this.nextEntityId++,
        kind: 'lichen',
        rx,
        ry,
        baseScale,
        radius: 68 * baseScale,
        sprite,
        activeStrength: 0.9,
      });
    }

    // 6 Soot hollows (dark refuges that grow with industrial soot)
    const sootCoords = [
      [0.30, 0.42],
      [0.64, 0.36],
      [0.14, 0.56],
      [0.48, 0.78],
      [0.78, 0.54],
      [0.52, 0.30],
    ];
    for (const [rx, ry] of sootCoords) {
      const pos = this.normToWorld(rx, ry);
      const baseScale = 0.52 + Math.random() * 0.24;
      const sprite = this.add
        .image(pos.x, pos.y, 'soot_patch')
        .setDepth(5)
        .setAngle(Math.random() * 360)
        .setScale(baseScale)
        .setAlpha(0.18);
      this.patches.push({
        id: this.nextEntityId++,
        kind: 'soot',
        rx,
        ry,
        baseScale,
        radius: 66 * baseScale,
        sprite,
        activeStrength: 0.18,
      });
    }

    // 3 Epiphytic Fern clusters (Ecosystem Domino unlocked at 1868)
    const fernCoords = [
      [0.22, 0.44],
      [0.68, 0.68],
      [0.46, 0.48],
    ];
    for (const [rx, ry] of fernCoords) {
      const pos = this.normToWorld(rx, ry);
      const baseScale = 0.54;
      const sprite = this.add
        .image(pos.x, pos.y, 'flora_fern')
        .setDepth(6)
        .setAngle(-20 + Math.random() * 40)
        .setScale(0.01)
        .setAlpha(0);
      this.patches.push({
        id: this.nextEntityId++,
        kind: 'fern',
        rx,
        ry,
        baseScale,
        radius: 64 * baseScale,
        sprite,
        activeStrength: 0,
      });
    }
  }

  private syncPatchPositions(): void {
    const scaleFactor = Phaser.Math.Clamp(Math.min(this.scale.width, this.scale.height) / 720, 0.65, 1.15);
    for (const p of this.patches) {
      const pos = this.normToWorld(p.rx, p.ry);
      p.sprite.setPosition(pos.x, pos.y);
      const s = p.baseScale * scaleFactor * (0.45 + 0.55 * p.activeStrength);
      p.sprite.setScale(Math.max(0.01, s));
      p.radius = 84 * s;
    }
  }

  private syncMothPositions(): void {
    const baseScale = this.getMothDisplayScale();
    for (const m of this.moths) {
      if (m.isDragging) continue;
      const pos = this.normToWorld(m.rx, m.ry);
      m.sprite.setPosition(pos.x, pos.y);
      m.shadow.setPosition(pos.x + 3, pos.y + 5);
      m.ring.setPosition(pos.x, pos.y);
      m.sprite.setScale(baseScale);
      m.shadow.setScale(baseScale * 1.02);
    }
  }

  private spawnMoth(morph: MorphType, rx?: number, ry?: number): MothEntity {
    const info = MORPHS[morph];
    const nRx = rx ?? 0.08 + Math.random() * 0.84;
    const nRy = ry ?? 0.08 + Math.random() * 0.84;
    const pos = this.normToWorld(nRx, nRy);
    const scale = this.getMothDisplayScale();
    const rot = -0.7 + Math.random() * 1.4;

    const ring = this.add
      .image(pos.x, pos.y, 'ring_tex')
      .setDepth(9)
      .setScale(0.62)
      .setAlpha(0);

    const shadow = this.add
      .image(pos.x + 3, pos.y + 5, info.textureKey)
      .setDepth(10)
      .setScale(scale * 1.02)
      .setRotation(rot)
      .setTint(0x000000)
      .setAlpha(0.28);

    const sprite = this.add
      .image(pos.x, pos.y, info.textureKey)
      .setDepth(12)
      .setScale(scale)
      .setRotation(rot);

    const moth: MothEntity = {
      id: this.nextEntityId++,
      morph,
      rx: nRx,
      ry: nRy,
      rotation: rot,
      age: 0,
      flutterPhase: Math.random() * Math.PI * 2,
      wanderTimer: 4 + Math.random() * 8,
      contrast: 0.2,
      targetedByBirdId: null,
      sprite,
      shadow,
      ring,
      isDragging: false,
    };
    this.moths.push(moth);
    return moth;
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlock();
      if (this.screen !== 'playing') return;

      // Find nearest moth within comfortable touch radius (44px)
      let best: MothEntity | null = null;
      let bestDist = 48;
      for (const m of this.moths) {
        const d = Phaser.Math.Distance.Between(pointer.x, pointer.y, m.sprite.x, m.sprite.y);
        if (d < bestDist) {
          bestDist = d;
          best = m;
        }
      }

      if (best) {
        this.draggedMoth = best;
        best.isDragging = true;
        this.dragStartContrast = best.contrast;
        best.sprite.setDepth(28);
        best.shadow.setDepth(26);
        const s = this.getMothDisplayScale() * 1.24;
        best.sprite.setScale(s);
        this.audio?.playSfx('flutter', 0.45);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggedMoth) return;
      this.draggedMoth.sprite.setPosition(pointer.x, pointer.y);
      this.draggedMoth.shadow.setPosition(pointer.x + 9, pointer.y + 13);
      const norm = this.worldToNorm(pointer.x, pointer.y);
      this.draggedMoth.rx = norm.rx;
      this.draggedMoth.ry = norm.ry;
      this.draggedMoth.contrast = this.computeMothContrast(this.draggedMoth);
    });

    const releaseDrag = () => {
      if (!this.draggedMoth) return;
      const m = this.draggedMoth;
      this.draggedMoth = null;
      m.isDragging = false;
      m.sprite.setDepth(12);
      m.shadow.setDepth(10);
      const pos = this.normToWorld(m.rx, m.ry);
      m.sprite.setPosition(pos.x, pos.y);
      m.shadow.setPosition(pos.x + 3, pos.y + 5);
      const scale = this.getMothDisplayScale();
      m.sprite.setScale(scale);
      m.shadow.setScale(scale * 1.02);

      const newContrast = this.computeMothContrast(m);
      m.contrast = newContrast;

      // Check if rescued from active bird target!
      let rescuedFromBird = false;
      if (m.targetedByBirdId !== null) {
        const bird = this.birds.find((b) => b.id === m.targetedByBirdId);
        if (bird && bird.phase === 'telegraph') {
          bird.targetMothId = null;
          m.targetedByBirdId = null;
          rescuedFromBird = true;
        }
      }

      if (rescuedFromBird) {
        this.rescues++;
        this.score += 45;
        this.researchPoints += 8;
        this.spawnFloatingNotice(pos.x, pos.y - 24, 'Saved! +45', '#9de8a8');
        this.audio?.playSfx('chime', 0.35);
        this.unlockMilestone('first_rescue');
      } else if (this.dragStartContrast - newContrast >= 0.16) {
        this.rescues++;
        this.score += 20;
        this.researchPoints += 4;
        this.spawnFloatingNotice(pos.x, pos.y - 24, 'Camouflaged! +20', '#d8f0c0');
        this.audio?.playSfx('flutter', 0.35);
        this.unlockMilestone('first_rescue');
      }
      this.emitSnapshot();
    };

    this.input.on('pointerup', releaseDrag);
    this.input.on('pointerupoutside', releaseDrag);
  }

  private getEffectiveSoot(): number {
    let s = this.sootLevel;
    if (this.activeDisruption?.type === 'wildfire_smoke') {
      s = Math.min(1, s + 0.22);
    } else if (this.activeDisruption?.type === 'frost') {
      s = Math.max(0, s - 0.22);
    }
    return s;
  }

  private computeLocalBarkTone(x: number, y: number): {
    tone: number;
    onLichen: boolean;
    onSoot: boolean;
    onFern: boolean;
  } {
    let tone = this.getEffectiveSoot();
    let onLichen = false;
    let onSoot = false;
    let onFern = false;

    for (const p of this.patches) {
      if (p.activeStrength < 0.2) continue;
      const dist = Phaser.Math.Distance.Between(x, y, p.sprite.x, p.sprite.y);
      if (dist < p.radius) {
        const weight = (1 - dist / p.radius) * p.activeStrength;
        if (p.kind === 'lichen') {
          tone = Phaser.Math.Linear(tone, 0.08, Math.min(0.88, weight * 1.1));
          if (weight > 0.25) onLichen = true;
        } else if (p.kind === 'soot') {
          tone = Phaser.Math.Linear(tone, 0.96, Math.min(0.88, weight * 1.1));
          if (weight > 0.25) onSoot = true;
        } else if (p.kind === 'fern') {
          if (weight > 0.2) onFern = true;
        }
      }
    }

    return { tone, onLichen, onSoot, onFern };
  }

  private computeMothContrast(m: MothEntity): number {
    const info = MORPHS[m.morph];
    const local = this.computeLocalBarkTone(m.sprite.x, m.sprite.y);
    let contrast = Math.abs(info.baseTone - local.tone);

    // Specialized flora shelter bonus
    if (local.onFern) {
      contrast *= 0.45;
    }

    // Mutant special adaptations
    if (m.morph === 'mutant_lichen' && (local.onLichen || local.onFern)) {
      contrast *= 0.25;
    }
    if (m.morph === 'mutant_ember' && (local.onSoot || this.activeDisruption?.type === 'wildfire_smoke')) {
      contrast *= 0.32;
    }
    if (m.morph === 'mutant_frost' && this.activeDisruption?.type === 'frost') {
      contrast *= 0.22;
    }

    return Phaser.Math.Clamp(contrast, 0.03, 1);
  }

  private updateAllMothContrasts(): void {
    for (const m of this.moths) {
      m.contrast = this.computeMothContrast(m);
    }
  }

  public crossMoths(parentA: MorphType, parentB: MorphType): boolean {
    if (this.screen !== 'playing' || this.breedCooldown > 0) return false;
    if (MORPHS[parentA].isMutant && !this.unlockedMutants.has(parentA)) return false;
    if (MORPHS[parentB].isMutant && !this.unlockedMutants.has(parentB)) return false;

    const probs = getCrossProbabilities(parentA, parentB);
    const offspringCount = 3;
    for (let i = 0; i < offspringCount; i++) {
      if (this.moths.length >= 44) {
        // Replace oldest non-dragged moth to keep canopy crisp
        const idx = this.moths.findIndex((m) => !m.isDragging && m.targetedByBirdId === null);
        if (idx >= 0) {
          this.removeMothAt(idx);
        }
      }
      const roll = Math.random() * 100;
      let acc = 0;
      let chosen: MorphType = probs[0].morph;
      for (const p of probs) {
        acc += p.pct;
        if (roll <= acc) {
          chosen = p.morph;
          break;
        }
      }
      const m = this.spawnMoth(
        chosen,
        0.25 + Math.random() * 0.5,
        0.25 + Math.random() * 0.5
      );
      this.spawnFloatingNotice(
        m.sprite.x,
        m.sprite.y - 18,
        `+ ${MORPHS[chosen].name.split(' ')[0]}`,
        MORPHS[chosen].colorHex
      );
    }

    this.breedCooldown = this.breedMaxCooldown;
    this.crosses++;
    this.score += 30;
    this.audio?.playSfx('breed', 0.5);
    this.unlockMilestone('first_cross');
    this.updateAllMothContrasts();
    this.emitSnapshot();
    return true;
  }

  public unlockMutant(morph: MorphType): boolean {
    const info = MORPHS[morph];
    if (!info.isMutant || this.unlockedMutants.has(morph)) return false;
    if (this.researchPoints < info.unlockCost) return false;

    this.researchPoints -= info.unlockCost;
    this.unlockedMutants.add(morph);
    this.score += 80;
    this.audio?.playSfx('chime', 0.55);

    // Immediately release 2 mutant moths into the canopy
    for (let i = 0; i < 2; i++) {
      const m = this.spawnMoth(morph);
      this.spawnFloatingNotice(m.sprite.x, m.sprite.y - 20, `${info.name}!`, info.colorHex);
    }

    this.addLog(
      Math.floor(this.year),
      `Mutation Unlocked: ${info.name}`,
      info.traitSummary,
      'milestone'
    );
    this.unlockMilestone('mutant_unlocked');
    this.updateAllMothContrasts();
    this.emitSnapshot();
    return true;
  }

  public spliceMutant(morph: MorphType): boolean {
    if (!this.unlockedMutants.has(morph) || this.researchPoints < 15) return false;
    this.researchPoints -= 15;
    for (let i = 0; i < 2; i++) {
      if (this.moths.length < 44) {
        const m = this.spawnMoth(morph);
        this.spawnFloatingNotice(m.sprite.x, m.sprite.y - 18, `Spliced!`, MORPHS[morph].colorHex);
      }
    }
    this.audio?.playSfx('breed', 0.45);
    this.emitSnapshot();
    return true;
  }

  private unlockMilestone(id: string): void {
    if (this.unlockedMilestones.has(id)) return;
    const def = MILESTONES.find((m) => m.id === id);
    if (!def) return;
    this.unlockedMilestones.add(id);
    this.researchPoints += def.rewardResearch;
    this.score += 100;
    this.audio?.playSfx('chime', 0.5);
    this.addLog(
      Math.floor(this.year),
      `Milestone: ${def.title}`,
      `${def.description} (+${def.rewardResearch} Research)`,
      'milestone'
    );
    this.bus.emit('milestone', id);
  }

  private addLog(
    year: number,
    title: string,
    detail: string,
    kind: ClimateLogEntry['kind']
  ): void {
    this.logs.unshift({ year, title, detail, kind });
    if (this.logs.length > 40) {
      this.logs.pop();
    }
    this.bus.emit('toast', { title, detail, kind });
  }

  private removeMothAt(index: number): void {
    const m = this.moths[index];
    if (!m) return;
    if (this.draggedMoth === m) {
      this.draggedMoth = null;
    }
    m.sprite.destroy();
    m.shadow.destroy();
    this.moths.splice(index, 1);
  }

  private spawnFloatingNotice(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color,
        stroke: '#14110e',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(38);
    this.notices.push({
      x,
      y,
      vy: -26,
      life: 0,
      maxLife: 1.35,
      text,
    });
  }

  public update(_time: number, delta: number): void {
    const rawDt = Math.min(0.05, delta / 1000);
    // Gentle background canopy animation even on title screen
    this.sunDrift += rawDt * 0.35;
    this.renderCanopyLighting();

    if (this.screen === 'title') {
      this.animateMothFlutter(rawDt);
      return;
    }

    if (this.screen !== 'playing' || this.speed === 0) {
      this.renderIndicators();
      return;
    }

    this.stepSimulation(rawDt * this.speed);
  }

  /**
   * Deterministic simulation step used both by real-time update() and window.game.sim(seconds).
   */
  public stepSimulation(simDt: number): void {
    if (this.screen !== 'playing' || simDt <= 0) return;

    // Sub-step large sim jumps so birds, reproduction, and era events stay accurate
    const maxStep = 0.25;
    let remaining = simDt;
    while (remaining > 0) {
      const dt = Math.min(maxStep, remaining);
      remaining -= dt;
      this.stepCore(dt);
      if (this.screen !== 'playing') break;
    }

    this.renderIndicators();
    this.renderWeather(simDt);
    this.emitSnapshot();
  }

  private stepCore(dt: number): void {
    // 1. Advance Year & Era
    this.yearFrac += dt / SECONDS_PER_YEAR;
    const prevIntYear = Math.floor(this.year);
    this.year = START_YEAR + this.yearFrac;
    const currIntYear = Math.floor(this.year);

    if (currIntYear > prevIntYear) {
      // Passive research & survival score each year
      this.score += Math.max(5, Math.round(this.moths.length * 0.8));
      this.researchPoints += 3;
      this.recordHistoryPoint();
      this.checkEraAndDominoEvents(currIntYear);
    }

    // Smoothly shift soot level toward historical target
    const targetSoot = getTargetSootForYear(this.year);
    this.sootLevel = Phaser.Math.Linear(this.sootLevel, targetSoot, Math.min(1, dt * 0.65));

    const effSoot = this.getEffectiveSoot();
    this.barkSoot.setAlpha(Phaser.Math.Clamp(effSoot, 0, 1));

    // Update micro-habitat patch visibility & scale
    const acidActive = this.activeDisruption?.type === 'acid_rain';
    const fernActive = this.dominoesActive.has('ferns');
    const lichenBoost = this.dominoesActive.has('lichen_resurgence') ? 0.18 : 0;

    for (const p of this.patches) {
      if (p.kind === 'lichen') {
        let target = Phaser.Math.Clamp(1.05 - this.sootLevel * 1.12 + lichenBoost, 0.08, 0.96);
        if (acidActive) target *= 0.42;
        p.activeStrength = Phaser.Math.Linear(p.activeStrength, target, Math.min(1, dt * 1.2));
        p.sprite.setAlpha(p.activeStrength);
      } else if (p.kind === 'soot') {
        const target = Phaser.Math.Clamp(this.sootLevel * 1.05, 0.12, 0.95);
        p.activeStrength = Phaser.Math.Linear(p.activeStrength, target, Math.min(1, dt * 1.2));
        p.sprite.setAlpha(p.activeStrength * 0.88);
      } else if (p.kind === 'fern') {
        const target = fernActive ? Phaser.Math.Clamp(0.85 - this.sootLevel * 0.35, 0.32, 0.92) : 0;
        p.activeStrength = Phaser.Math.Linear(p.activeStrength, target, Math.min(1, dt * 0.9));
        p.sprite.setAlpha(p.activeStrength);
      }
    }
    this.syncPatchPositions();

    // 2. Cooldowns & Disruptions
    if (this.breedCooldown > 0) {
      this.breedCooldown = Math.max(0, this.breedCooldown - dt);
    }

    if (this.activeDisruption) {
      this.activeDisruption.remainingSec -= dt;
      if (this.activeDisruption.remainingSec <= 0) {
        const ended = this.activeDisruption.name;
        this.activeDisruption = null;
        this.addLog(
          Math.floor(this.year),
          `${ended} Subsided`,
          'Canopy conditions stabilize after the disruption.',
          'disruption'
        );
        this.unlockMilestone('survive_disruption');
      }
    } else {
      this.disruptionTimer -= dt;
      if (this.disruptionTimer <= 0 && this.year >= 1862) {
        this.triggerRandomDisruption();
        this.disruptionTimer = 42 + Math.random() * 16;
      }
    }

    // 3. Moths flutter, wander & update contrast
    this.animateMothFlutter(dt);
    for (const m of this.moths) {
      m.age += dt;
      if (!m.isDragging && m.targetedByBirdId === null) {
        m.wanderTimer -= dt;
        if (m.wanderTimer <= 0) {
          m.wanderTimer = 6 + Math.random() * 9;
          m.rx = Phaser.Math.Clamp(m.rx + (Math.random() - 0.5) * 0.14, 0.05, 0.95);
          m.ry = Phaser.Math.Clamp(m.ry + (Math.random() - 0.5) * 0.14, 0.05, 0.95);
          m.rotation = -0.65 + Math.random() * 1.3;
          const pos = this.normToWorld(m.rx, m.ry);
          m.sprite.setPosition(pos.x, pos.y).setRotation(m.rotation);
          m.shadow.setPosition(pos.x + 3, pos.y + 5).setRotation(m.rotation);
        }
      }
      m.contrast = this.computeMothContrast(m);
    }

    // 4. Predatory Birds
    this.birdTimer -= dt;
    if (this.birdTimer <= 0 && this.moths.length > 0 && this.birds.length < 2) {
      this.spawnPredatorBird();
      const owlBonus = this.dominoesActive.has('owl') ? 0.72 : 1.0;
      this.birdTimer = (2.6 + Math.random() * 1.6) * owlBonus;
    }
    this.updateBirds(dt);

    // 5. Natural Reproduction (Mendelian directional inheritance)
    this.reproduceTimer -= dt;
    if (this.reproduceTimer <= 0 && this.moths.length > 0) {
      const frostSlow = this.activeDisruption?.type === 'frost' ? 1.55 : 1.0;
      this.reproduceTimer = (3.1 + Math.random() * 1.4) * frostSlow;
      this.runNaturalReproduction();
    }

    // 6. Floating notices
    for (let i = this.notices.length - 1; i >= 0; i--) {
      const n = this.notices[i];
      n.life += dt;
      n.y += n.vy * dt;
      n.text.setPosition(n.x, n.y);
      n.text.setAlpha(Math.max(0, 1 - n.life / n.maxLife));
      if (n.life >= n.maxLife) {
        n.text.destroy();
        this.notices.splice(i, 1);
      }
    }

    // 7. Milestone & Win/Loss Checks
    this.checkDynamicMilestones();

    if (this.moths.length === 0) {
      this.screen = 'gameover';
      this.speed = 0;
      this.audio?.playSfx('disruption', 0.6);
      this.emitSnapshot();
      return;
    }

    if (!this.centuryCompleted && this.year >= CENTURY_END_YEAR) {
      this.centuryCompleted = true;
      this.unlockMilestone('century_guardian');
      this.screen = 'victory';
      this.speed = 0;
      this.emitSnapshot();
      return;
    }

    this.snapshotTimer += dt;
    if (this.snapshotTimer >= 0.25) {
      this.snapshotTimer = 0;
      this.emitSnapshot();
    }
  }

  private animateMothFlutter(dt: number): void {
    const baseScale = this.getMothDisplayScale();
    for (const m of this.moths) {
      m.flutterPhase += dt * (m.isDragging ? 18 : 2.6);
      if (!m.isDragging) {
        const breath = 1 + Math.sin(m.flutterPhase) * 0.032;
        m.sprite.setScale(baseScale * breath, baseScale);
      }
    }
  }

  private checkEraAndDominoEvents(intYear: number): void {
    const era = getEraForYear(intYear);
    if (era.id !== this.currentEraId) {
      this.currentEraId = era.id;
      this.addLog(intYear, `New Era: ${era.name}`, era.summary, 'era');
      this.audio?.playSfx('chime', 0.4);
    }

    if (intYear >= 1868 && !this.dominoesActive.has('ferns')) {
      this.dominoesActive.add('ferns');
      this.addLog(
        intYear,
        'Ecosystem Domino: Epiphytic Ferns',
        'Woodland polypody ferns sprout along birch trunks, creating sheltered camouflage pockets.',
        'domino'
      );
      this.audio?.playSfx('chime', 0.42);
    }

    if (intYear >= 1905 && !this.dominoesActive.has('owl')) {
      this.dominoesActive.add('owl');
      this.addLog(
        intYear,
        'Ecosystem Domino: Tawny Owl',
        'A secondary nocturnal predator glides into the canopy, intensifying visual selection.',
        'domino'
      );
      this.audio?.playSfx('swoop', 0.55);
    }

    if (intYear >= 1962 && !this.dominoesActive.has('lichen_resurgence')) {
      this.dominoesActive.add('lichen_resurgence');
      this.addLog(
        intYear,
        'Ecosystem Domino: Lichen Resurgence',
        'Cleaner air sparks rapid recolonization of pale foliose lichen across the trunks.',
        'domino'
      );
      this.audio?.playSfx('chime', 0.45);
    }
  }

  private triggerRandomDisruption(): void {
    const types: DisruptionType[] = ['acid_rain', 'wildfire_smoke', 'frost'];
    // Weight by era so acid rain/wildfire appear during smog, frost anytime
    let chosen: DisruptionType;
    if (this.sootLevel > 0.55) {
      chosen = Math.random() < 0.5 ? 'acid_rain' : 'wildfire_smoke';
    } else {
      chosen = types[Math.floor(Math.random() * types.length)];
    }
    const info = DISRUPTION_INFO[chosen];
    this.activeDisruption = {
      type: chosen,
      name: info.name,
      description: info.description,
      remainingSec: info.durationSec,
      durationSec: info.durationSec,
    };
    this.audio?.playSfx('disruption', 0.55);
    this.addLog(Math.floor(this.year), `Disruption: ${info.name}`, info.description, 'disruption');
  }

  private spawnPredatorBird(): void {
    // Pick target moth weighted strongly by contrast^3 (directional selection!)
    const candidates = this.moths.filter((m) => !m.isDragging && m.targetedByBirdId === null);
    if (candidates.length === 0) return;

    let totalWeight = 0;
    const weights = candidates.map((m) => {
      const w = Math.pow(m.contrast + 0.06, 3.2);
      totalWeight += w;
      return w;
    });

    let roll = Math.random() * totalWeight;
    let target = candidates[0];
    for (let i = 0; i < candidates.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        target = candidates[i];
        break;
      }
    }

    const useOwl = this.dominoesActive.has('owl') && Math.random() < 0.38;
    const kind: 'thrush' | 'owl' = useOwl ? 'owl' : 'thrush';
    const w = this.scale.width;
    const h = this.scale.height;

    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -110 : w + 110;
    const startY = Math.random() * h * 0.45;
    const exitX = fromLeft ? w + 140 : -140;
    const exitY = -120;

    const id = this.nextEntityId++;
    target.targetedByBirdId = id;

    const shadow = this.add
      .ellipse(startX, startY, kind === 'owl' ? 110 : 76, 46, 0x090806, 0.32)
      .setDepth(22);

    const sprite = this.add
      .image(startX, startY, kind === 'owl' ? 'owl_predator' : 'bird_predator')
      .setDepth(25)
      .setScale(kind === 'owl' ? 0.56 : 0.48)
      .setAlpha(0);

    const angle = Phaser.Math.Angle.Between(startX, startY, target.sprite.x, target.sprite.y) + Math.PI / 2;
    sprite.setRotation(angle);

    this.birds.push({
      id,
      kind,
      targetMothId: target.id,
      startX,
      startY,
      targetX: target.sprite.x,
      targetY: target.sprite.y,
      exitX,
      exitY,
      phase: 'telegraph',
      elapsed: 0,
      telegraphDur: kind === 'owl' ? 1.15 : 1.05,
      diveDur: 0.48,
      exitDur: 0.65,
      sprite,
      shadow,
    });
  }

  private updateBirds(dt: number): void {
    for (let i = this.birds.length - 1; i >= 0; i--) {
      const b = this.birds[i];
      b.elapsed += dt;

      const targetMoth =
        b.targetMothId !== null
          ? this.moths.find((m) => m.id === b.targetMothId) ?? null
          : null;

      if (targetMoth && b.phase === 'telegraph') {
        b.targetX = targetMoth.sprite.x;
        b.targetY = targetMoth.sprite.y;
      }

      if (b.phase === 'telegraph') {
        const t = Math.min(1, b.elapsed / b.telegraphDur);
        // Glide shadow partway across canopy as a clear warning
        const sx = Phaser.Math.Linear(b.startX, b.targetX, t * 0.45);
        const sy = Phaser.Math.Linear(b.startY, b.targetY, t * 0.45);
        b.shadow.setPosition(sx, sy).setAlpha(0.15 + t * 0.25);

        if (b.elapsed >= b.telegraphDur) {
          b.phase = 'dive';
          b.elapsed = 0;
          b.sprite.setAlpha(1);
          this.audio?.playSfx('swoop', 0.42);
        }
      } else if (b.phase === 'dive') {
        const t = Math.min(1, b.elapsed / b.diveDur);
        const ease = t * t * (3 - 2 * t);
        const cx = Phaser.Math.Linear(b.startX, b.targetX, ease);
        const cy = Phaser.Math.Linear(b.startY, b.targetY, ease);
        b.sprite.setPosition(cx, cy);
        b.shadow.setPosition(cx + 16 * (1 - ease), cy + 20 * (1 - ease));
        const diveScale = (b.kind === 'owl' ? 0.56 : 0.48) * (1.28 - 0.34 * ease);
        b.sprite.setScale(diveScale);

        if (b.elapsed >= b.diveDur) {
          // Strike!
          if (targetMoth && !targetMoth.isDragging) {
            const idx = this.moths.indexOf(targetMoth);
            if (idx >= 0) {
              this.spawnFloatingNotice(
                targetMoth.sprite.x,
                targetMoth.sprite.y - 12,
                'Snatched',
                '#f08e7a'
              );
              this.removeMothAt(idx);
              this.predations++;
              this.audio?.playSfx('snatch', 0.45);
            }
          }
          b.phase = 'exit';
          b.elapsed = 0;
          const exitAngle =
            Phaser.Math.Angle.Between(b.targetX, b.targetY, b.exitX, b.exitY) + Math.PI / 2;
          b.sprite.setRotation(exitAngle);
        }
      } else if (b.phase === 'exit') {
        const t = Math.min(1, b.elapsed / b.exitDur);
        const cx = Phaser.Math.Linear(b.targetX, b.exitX, t);
        const cy = Phaser.Math.Linear(b.targetY, b.exitY, t);
        b.sprite.setPosition(cx, cy).setAlpha(1 - t * 0.7);
        b.shadow.setPosition(cx + 22 * t, cy + 26 * t).setAlpha(0.32 * (1 - t));
        if (b.elapsed >= b.exitDur) {
          b.sprite.destroy();
          b.shadow.destroy();
          this.birds.splice(i, 1);
        }
      }
    }
  }

  private runNaturalReproduction(): void {
    const cap = 36;
    if (this.moths.length >= cap) return;

    // Pick 2 surviving parents (favoring well-camouflaged adults)
    const pool = this.moths;
    const pickParent = (): MothEntity => {
      const a = pool[Math.floor(Math.random() * pool.length)];
      const b = pool[Math.floor(Math.random() * pool.length)];
      return a.contrast <= b.contrast ? a : b;
    };

    const p1 = pickParent();
    const p2 = pickParent();
    const probs = getCrossProbabilities(p1.morph, p2.morph);

    const roll = Math.random() * 100;
    let acc = 0;
    let childMorph: MorphType = probs[0].morph;
    for (const p of probs) {
      acc += p.pct;
      if (roll <= acc) {
        childMorph = p.morph;
        break;
      }
    }

    // Small spontaneous mutation/migration keeps both classic alleles alive in the gene pool
    const typicaCount = this.moths.filter((m) => m.morph === 'typica').length;
    const carbCount = this.moths.filter((m) => m.morph === 'carbonaria').length;
    if (this.year >= 1952 && this.sootLevel < 0.68 && typicaCount < 4 && Math.random() < 0.22) {
      childMorph = 'typica';
    } else if (this.year >= 1875 && this.sootLevel > 0.35 && carbCount < 3 && Math.random() < 0.16) {
      childMorph = 'carbonaria';
    } else if (Math.random() < 0.06) {
      childMorph = Math.random() < 0.5 ? 'typica' : 'carbonaria';
    }

    const offspring = this.moths.length < 12 ? 2 : 1;
    for (let i = 0; i < offspring && this.moths.length < cap; i++) {
      this.spawnMoth(
        childMorph,
        Phaser.Math.Clamp(p1.rx + (Math.random() - 0.5) * 0.16, 0.06, 0.94),
        Phaser.Math.Clamp(p1.ry + (Math.random() - 0.5) * 0.16, 0.06, 0.94)
      );
    }
  }

  private checkDynamicMilestones(): void {
    const stats = this.getCountsAndAlleles();
    if (stats.alleleDarkPct >= 60) {
      this.unlockMilestone('melanic_shift');
    }
    if (this.year >= 1955 && stats.alleleLightPct >= 55) {
      this.unlockMilestone('clean_air_reversal');
    }
  }

  private getCountsAndAlleles(): {
    counts: Record<MorphType, number>;
    alleleLightPct: number;
    alleleDarkPct: number;
    alleleMutantPct: number;
  } {
    const counts: Record<MorphType, number> = {
      typica: 0,
      carbonaria: 0,
      mutant_lichen: 0,
      mutant_ember: 0,
      mutant_frost: 0,
    };
    for (const m of this.moths) {
      counts[m.morph]++;
    }
    const total = Math.max(1, this.moths.length);
    const light = Math.round((counts.typica / total) * 100);
    const dark = Math.round((counts.carbonaria / total) * 100);
    const mut = Math.max(0, 100 - light - dark);
    return {
      counts,
      alleleLightPct: light,
      alleleDarkPct: dark,
      alleleMutantPct: mut,
    };
  }

  private recordHistoryPoint(): void {
    const intYear = Math.floor(this.year);
    if (intYear <= this.historyLastYear) return;
    this.historyLastYear = intYear;
    const stats = this.getCountsAndAlleles();
    this.history.push({
      year: intYear,
      typicaPct: stats.alleleLightPct,
      carbonariaPct: stats.alleleDarkPct,
      mutantPct: stats.alleleMutantPct,
      sootLevel: Math.round(this.sootLevel * 100),
      total: this.moths.length,
    });
    if (this.history.length > 160) {
      this.history.shift();
    }
  }

  private renderIndicators(): void {
    const show = this.screen === 'playing';
    for (const m of this.moths) {
      m.ring.setPosition(m.sprite.x, m.sprite.y);
      if (!show) {
        m.ring.setAlpha(0);
        continue;
      }
      if (m.isDragging) {
        const matchColor = m.contrast < 0.3 ? 0x8be28b : m.contrast < 0.55 ? 0xf2d16b : 0xf27961;
        m.ring.setDepth(27).setTint(matchColor).setScale(0.74).setAlpha(0.92);
      } else if (m.targetedByBirdId !== null) {
        const pulse = 0.62 + Math.sin(this.sunDrift * 24) * 0.1;
        m.ring.setDepth(14).setTint(0xff6b57).setScale(pulse).setAlpha(0.92);
      } else if (m.contrast > 0.58) {
        const alpha = 0.28 + (m.contrast - 0.58) * 0.6;
        m.ring.setDepth(9).setTint(0xf2c96b).setScale(0.56).setAlpha(alpha);
      } else {
        m.ring.setAlpha(0);
      }
    }
  }

  private renderCanopyLighting(): void {
    this.canopyOverlay.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    // Dappled soft canopy shadow & warm sunlight shafts
    const soot = this.getEffectiveSoot();
    const sunAlpha = Phaser.Math.Clamp(0.09 - soot * 0.06, 0.02, 0.09);
    const swayX = Math.sin(this.sunDrift) * 32;
    const swayY = Math.cos(this.sunDrift * 0.7) * 18;

    this.canopyOverlay.fillStyle(0xfef7dc, sunAlpha);
    this.canopyOverlay.fillEllipse(w * 0.28 + swayX, h * 0.32 + swayY, w * 0.34, h * 0.36);
    this.canopyOverlay.fillEllipse(w * 0.74 - swayX * 0.8, h * 0.62 - swayY, w * 0.30, h * 0.34);

    // Subtle edge vignette so the trunk feels rounded and atmospheric
    this.canopyOverlay.fillStyle(0x0b0a08, 0.16 + soot * 0.12);
    this.canopyOverlay.fillRect(0, 0, Math.max(18, w * 0.03), h);
    this.canopyOverlay.fillRect(w - Math.max(18, w * 0.03), 0, Math.max(18, w * 0.03), h);
  }

  private initWeatherParticles(): void {
    this.weatherParticles = [];
    for (let i = 0; i < 42; i++) {
      this.weatherParticles.push({
        x: Math.random(),
        y: Math.random(),
        vx: -0.06 - Math.random() * 0.08,
        vy: 0.25 + Math.random() * 0.35,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.35 + Math.random() * 0.45,
      });
    }
  }

  private renderWeather(dt: number): void {
    this.weatherGfx.clear();
    if (!this.activeDisruption) return;

    const w = this.scale.width;
    const h = this.scale.height;
    const type = this.activeDisruption.type;

    if (type === 'acid_rain') {
      this.weatherGfx.fillStyle(0x3a5258, 0.14);
      this.weatherGfx.fillRect(0, 0, w, h);
      this.weatherGfx.lineStyle(1.5, 0xa8d8d0, 0.45);
      for (const p of this.weatherParticles) {
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt * 2.2) % 1;
        const px = p.x * w;
        const py = p.y * h;
        this.weatherGfx.beginPath();
        this.weatherGfx.moveTo(px, py);
        this.weatherGfx.lineTo(px - 8, py + 22);
        this.weatherGfx.strokePath();
      }
    } else if (type === 'wildfire_smoke') {
      this.weatherGfx.fillStyle(0x4a2914, 0.2);
      this.weatherGfx.fillRect(0, 0, w, h);
      for (const p of this.weatherParticles) {
        p.x = (p.x + p.vx * dt * 1.4 + 1) % 1;
        p.y = (p.y - p.vy * dt * 0.6 + 1) % 1;
        this.weatherGfx.fillStyle(0xf29f4b, p.alpha * 0.75);
        this.weatherGfx.fillCircle(p.x * w, p.y * h, p.size);
      }
    } else if (type === 'frost') {
      this.weatherGfx.fillStyle(0xc8e4f5, 0.16);
      this.weatherGfx.fillRect(0, 0, w, h);
      for (const p of this.weatherParticles) {
        p.x = (p.x + Math.sin(this.sunDrift + p.y * 10) * 0.02 * dt + 1) % 1;
        p.y = (p.y + p.vy * dt * 0.45) % 1;
        this.weatherGfx.fillStyle(0xe8f6ff, p.alpha * 0.8);
        this.weatherGfx.fillCircle(p.x * w, p.y * h, p.size + 0.5);
      }
    }
  }

  public getSnapshot(): SimSnapshot {
    const stats = this.getCountsAndAlleles();
    const lichenAvg =
      this.patches
        .filter((p) => p.kind === 'lichen')
        .reduce((acc, p) => acc + p.activeStrength, 0) / 6;

    return {
      screen: this.screen,
      year: Math.floor(this.year),
      eraName: getEraForYear(this.year).name,
      sootLevel: Math.round(this.sootLevel * 100),
      lichenCoverage: Math.round(lichenAvg * 100),
      speed: this.speed,
      score: this.score,
      researchPoints: this.researchPoints,
      lives: this.moths.length,
      totalMoths: this.moths.length,
      counts: stats.counts,
      alleleLightPct: stats.alleleLightPct,
      alleleDarkPct: stats.alleleDarkPct,
      alleleMutantPct: stats.alleleMutantPct,
      breedCooldown: this.breedCooldown,
      breedMaxCooldown: this.breedMaxCooldown,
      unlockedMutants: Array.from(this.unlockedMutants),
      unlockedMilestones: Array.from(this.unlockedMilestones),
      activeDisruption: this.activeDisruption ? { ...this.activeDisruption } : null,
      dominoesActive: Array.from(this.dominoesActive),
      history: this.history,
      logs: this.logs,
      rescues: this.rescues,
      predations: this.predations,
      crosses: this.crosses,
      centuryCompleted: this.centuryCompleted,
    };
  }

  private emitSnapshot(): void {
    this.bus.emit('snapshot', this.getSnapshot());
  }
}

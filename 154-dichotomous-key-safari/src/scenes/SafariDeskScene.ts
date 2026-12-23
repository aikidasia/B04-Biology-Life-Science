import Phaser from 'phaser';
import { DICHOTOMOUS_TREE, SPECIMENS, SPECIMEN_BY_ID } from '../data/taxonomy';
import type {
  ExpeditionSummary,
  GameScreen,
  GameStateSnapshot,
  Specimen,
} from '../types';
import type { SafariAudio } from '../audio';
import type { FieldJournalUI } from '../ui/FieldJournalUI';

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radius: number;
  color: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface RainRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface FogWisp {
  x: number;
  y: number;
  rx: number;
  ry: number;
  speed: number;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface WatercolorBloom {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
}

const EXPEDITION_DEADLINE_SEC = 180;
const BASE_TURN_GRACE_SEC = 16;
const RUSHED_TURN_GRACE_SEC = 11;
const REPUTATION_START = 100;
const REPUTATION_PENALTY = 15;
const PANIC_DRAIN_INTERVAL_SEC = 3;

export class SafariDeskScene extends Phaser.Scene {
  private audio!: SafariAudio;
  private ui!: FieldJournalUI;
  private onHighScoreUpdate!: (score: number) => void;

  // Game progression state
  private screen: GameScreen = 'title';
  private paused = false;
  private score = 0;
  private highScore = 0;
  private reputation = REPUTATION_START;
  private deadlineRemaining = EXPEDITION_DEADLINE_SEC;
  private turnGraceRemaining = BASE_TURN_GRACE_SEC;
  private currentMaxGrace = BASE_TURN_GRACE_SEC;
  private panicDrainAccum = 0;
  private inPanic = false;
  private streak = 0;
  private totalAnswers = 0;
  private correctAnswers = 0;

  private queue: string[] = [];
  private catalogedIds: string[] = [];
  private quarantinedSet = new Set<string>();
  private currentSpecimen: Specimen | null = null;
  private currentNodeId = 'root';
  private stepIndex = 0;
  private crumbs: string[] = [];
  private plateCounter = 1;
  private transitionLock = false;
  private transitionTimer = 0;
  private pendingNextAction: (() => void) | null = null;
  private rushNextEntry = false;

  // Layout metrics (computed in layoutScene)
  private plateX = 320;
  private plateY = 360;
  private plateScale = 0.65;
  private lensRadius = 78;
  private lensX = 320;
  private lensY = 360;
  private targetLensX = 320;
  private targetLensY = 360;
  private pointerActive = false;
  private lastHotspotLabel: string | null = null;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private glowGfx!: Phaser.GameObjects.Graphics;
  private watercolorGfx!: Phaser.GameObjects.Graphics;
  private specimenSprite!: Phaser.GameObjects.Image;
  private lensCanvasTex!: Phaser.Textures.CanvasTexture;
  private lensCanvasImg!: Phaser.GameObjects.Image;
  private lensGlassGfx!: Phaser.GameObjects.Graphics;
  private magnifierFrame!: Phaser.GameObjects.Image;
  private glintGfx!: Phaser.GameObjects.Graphics;
  private stampSprite!: Phaser.GameObjects.Image;
  private quarantineGfx!: Phaser.GameObjects.Graphics;
  private hotspotGfx!: Phaser.GameObjects.Graphics;
  private atmosphereGfx!: Phaser.GameObjects.Graphics;
  private sparksGfx!: Phaser.GameObjects.Graphics;
  private hotspotText!: Phaser.GameObjects.Text;

  // Atmospheric & celebration pools
  private fireflies: Firefly[] = [];
  private rainDrops: RainDrop[] = [];
  private rainRipples: RainRipple[] = [];
  private fogWisps: FogWisp[] = [];
  private sparks: Spark[] = [];
  private blooms: WatercolorBloom[] = [];
  private glintProgress = -1;
  private elapsedSec = 0;
  private gamepadPrevButtons = [false, false, false, false];

  private boundResizeHandler?: () => void;
  private boundKeyHandler?: (e: KeyboardEvent) => void;

  constructor() {
    super('SafariDeskScene');
  }

  public configure(
    audio: SafariAudio,
    ui: FieldJournalUI,
    initialHighScore: number,
    onHighScoreUpdate: (score: number) => void,
  ): void {
    this.audio = audio;
    this.ui = ui;
    this.highScore = initialHighScore;
    this.onHighScoreUpdate = onHighScoreUpdate;
  }

  public preload(): void {
    this.load.image('camp_desk', 'assets/backgrounds/camp_desk.png');
    this.load.image('magnifier_frame', 'assets/sprites/magnifier_frame.png');
    this.load.image('museum_stamp', 'assets/sprites/museum_stamp.png');
    for (const s of SPECIMENS) {
      this.load.image(s.textureKey, s.assetPath);
    }
  }

  public create(): void {
    // Reset per-run flags
    this.transitionLock = false;
    this.pendingNextAction = null;
    this.sparks = [];
    this.blooms = [];
    this.glintProgress = -1;

    // 1. Camp desk background
    this.bgImage = this.add.image(0, 0, 'camp_desk').setDepth(0);

    // 2. Watercolor celebration wash layer (on parchment behind specimen)
    this.watercolorGfx = this.add.graphics().setDepth(2);

    // 3. Bioluminescent aura glow behind specimen
    this.glowGfx = this.add.graphics().setDepth(3);

    // 4. Specimen sprite (normal 1x view on parchment)
    this.specimenSprite = this.add
      .image(0, 0, SPECIMENS[0].textureKey)
      .setDepth(5)
      .setVisible(true);

    // 5. Crisp circular optical magnifying lens backed by a reusable CanvasTexture
    if (this.textures.exists('optical_lens_canvas')) {
      this.lensCanvasTex = this.textures.get('optical_lens_canvas') as Phaser.Textures.CanvasTexture;
    } else {
      this.lensCanvasTex = this.textures.createCanvas('optical_lens_canvas', 256, 256)!;
    }
    this.lensCanvasImg = this.add
      .image(0, 0, 'optical_lens_canvas')
      .setDepth(8);

    // 6. Lens interior glass tint, fog rim, reticles & subtle glint
    this.lensGlassGfx = this.add.graphics().setDepth(9);

    // 7. Brass magnifying glass frame sprite (origin centered on bezel hole: 0.3115, 0.285)
    this.magnifierFrame = this.add
      .image(0, 0, 'magnifier_frame')
      .setOrigin(0.3115, 0.285)
      .setDepth(10);

    // 8. Prismatic lens flare sweep overlay
    this.glintGfx = this.add.graphics().setDepth(11);

    // 9. Museum catalog stamp seal
    this.stampSprite = this.add
      .image(0, 0, 'museum_stamp')
      .setDepth(12)
      .setAlpha(0)
      .setScale(0.5);

    // 10. Quarantine red-ink flash overlay
    this.quarantineGfx = this.add.graphics().setDepth(13);

    // 11. Trait hotspot reticle & diegetic sepia label
    this.hotspotGfx = this.add.graphics().setDepth(14);
    this.hotspotText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f8eed6',
        backgroundColor: '#241911',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(15)
      .setVisible(false);

    // 12. Golden sparks & atmospheric layer (rain, jungle fog, fireflies)
    this.sparksGfx = this.add.graphics().setDepth(16);
    this.atmosphereGfx = this.add.graphics().setDepth(17);

    // Initialize atmospheric particles
    this.initAtmosphere();

    // Layout for current viewport & listen for resize
    this.layoutScene();
    this.boundResizeHandler = () => this.layoutScene();
    this.scale.on('resize', this.boundResizeHandler);

    // Pointer input for moving/dragging magnifying glass
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' && this.screen !== 'title') return;
      this.pointerActive = true;
      this.setLensTargetClamped(p.x, p.y);
    });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.pointerActive = true;
      this.setLensTargetClamped(p.x, p.y);
    });

    // Keyboard shortcuts
    this.boundKeyHandler = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'm') {
        const muted = this.audio.toggleMute();
        this.ui.setMutedLabel(muted);
        return;
      }
      if (this.screen === 'title' && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        this.startNewExpedition();
        return;
      }
      if (this.screen === 'gameover' && (k === 'enter' || k === ' ')) {
        e.preventDefault();
        this.startNewExpedition();
        return;
      }
      if (this.screen === 'playing' && !this.transitionLock) {
        if (k === 'y' || k === 'arrowleft') {
          this.answerGate(true);
        } else if (k === 'n' || k === 'arrowright') {
          this.answerGate(false);
        }
      }
    };
    window.addEventListener('keydown', this.boundKeyHandler);

    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
      if (this.boundKeyHandler) {
        window.removeEventListener('keydown', this.boundKeyHandler);
      }
    });

    // Show a preview specimen on the live desk behind the Title screen
    this.currentSpecimen = SPECIMENS[0];
    this.applySpecimenTexture(this.currentSpecimen);
    this.ui.showTitle();
  }

  private initAtmosphere(): void {
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;

    this.fireflies = [];
    for (let i = 0; i < 18; i++) {
      this.fireflies.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 24,
        vy: (Math.random() - 0.5) * 18,
        phase: Math.random() * Math.PI * 2,
        radius: 2 + Math.random() * 2.4,
        color: i % 3 === 0 ? 0x5ef2d6 : 0xe5f06c,
      });
    }

    this.rainDrops = [];
    for (let i = 0; i < 34; i++) {
      this.rainDrops.push({
        x: Math.random() * w,
        y: Math.random() * h,
        len: 14 + Math.random() * 18,
        speed: 380 + Math.random() * 220,
        alpha: 0.14 + Math.random() * 0.18,
      });
    }

    this.fogWisps = [];
    for (let i = 0; i < 7; i++) {
      this.fogWisps.push({
        x: Math.random() * w,
        y: (i / 7) * h,
        rx: 150 + Math.random() * 140,
        ry: 45 + Math.random() * 45,
        speed: 10 + Math.random() * 14,
        alpha: 0.045 + Math.random() * 0.04,
      });
    }
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (!this.bgImage || w <= 0 || h <= 0) return;

    // Cover full viewport with camp_desk.png
    const scaleX = w / this.bgImage.width;
    const scaleY = h / this.bgImage.height;
    const coverScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(coverScale);

    const isPortrait = h > w && w < 720;
    if (isPortrait) {
      this.plateX = w * 0.5;
      this.plateY = h * 0.27;
      const minDim = Math.min(w * 0.72, h * 0.34);
      this.plateScale = minDim / 512;
      this.lensRadius = Math.max(46, Math.min(72, minDim * 0.34));
    } else {
      // Left page of open parchment journal spread (centered clear of left botanical border)
      this.plateX = w * 0.295;
      this.plateY = h * 0.49;
      const availW = w * 0.34;
      const availH = h * 0.56;
      const targetSize = Math.min(availW, availH, 360);
      this.plateScale = Math.max(0.32, targetSize / 512);
      this.lensRadius = Math.max(50, Math.min(84, targetSize * 0.24));
    }

    this.specimenSprite.setPosition(this.plateX, this.plateY).setScale(this.plateScale);
    this.lensCanvasImg.setDisplaySize(this.lensRadius * 2, this.lensRadius * 2);

    // Magnifier frame bezel inner radius is ~108 px in 512px source texture
    const frameScale = this.lensRadius / 106;
    this.magnifierFrame.setScale(frameScale);

    if (!this.pointerActive) {
      this.lensX = this.plateX + this.lensRadius * 0.35;
      this.lensY = this.plateY - this.lensRadius * 0.25;
      this.targetLensX = this.lensX;
      this.targetLensY = this.lensY;
    } else {
      this.setLensTargetClamped(this.targetLensX, this.targetLensY);
    }

    this.updateLensVisuals();
  }

  private setLensTargetClamped(x: number, y: number): void {
    const reach = 256 * this.plateScale + 42;
    this.targetLensX = Phaser.Math.Clamp(x, this.plateX - reach, this.plateX + reach);
    this.targetLensY = Phaser.Math.Clamp(y, this.plateY - reach, this.plateY + reach);
  }

  // ==================== EXPEDITION LIFECYCLE ====================

  public startNewExpedition(): void {
    void this.audio.unlockAndStart();
    this.audio.playPageFlip();

    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.reputation = REPUTATION_START;
    this.deadlineRemaining = EXPEDITION_DEADLINE_SEC;
    this.turnGraceRemaining = BASE_TURN_GRACE_SEC;
    this.currentMaxGrace = BASE_TURN_GRACE_SEC;
    this.panicDrainAccum = 0;
    this.inPanic = false;
    this.streak = 0;
    this.totalAnswers = 0;
    this.correctAnswers = 0;
    this.catalogedIds = [];
    this.quarantinedSet.clear();
    this.plateCounter = 1;
    this.transitionLock = false;
    this.pendingNextAction = null;
    this.rushNextEntry = false;
    this.sparks = [];
    this.blooms = [];
    this.glintProgress = -1;

    // Shuffled expedition queue ensuring a variety of beetles, leaves, and fish early
    const beetles = SPECIMENS.filter((s) => s.category === 'beetle').map((s) => s.id);
    const leaves = SPECIMENS.filter((s) => s.category === 'leaf').map((s) => s.id);
    const fish = SPECIMENS.filter((s) => s.category === 'fish').map((s) => s.id);
    Phaser.Utils.Array.Shuffle(beetles);
    Phaser.Utils.Array.Shuffle(leaves);
    Phaser.Utils.Array.Shuffle(fish);
    this.queue = [];
    for (let i = 0; i < 4; i++) {
      this.queue.push(beetles[i], leaves[i], fish[i]);
    }

    this.ui.showPlaying();
    this.loadNextSpecimen();
  }

  private loadNextSpecimen(): void {
    this.transitionLock = false;
    this.pendingNextAction = null;
    this.ui.clearFeedback();
    this.ui.setButtonsEnabled(true);
    this.stampSprite.setAlpha(0);
    this.quarantineGfx.clear();

    if (this.queue.length === 0) {
      this.finishExpedition(true, 'Every specimen in the jungle camp has been accurately archived!');
      return;
    }

    const nextId = this.queue.shift()!;
    const spec = SPECIMEN_BY_ID[nextId];
    this.currentSpecimen = spec;
    this.currentNodeId = 'root';
    this.stepIndex = 0;
    this.crumbs = [];

    const isReinspection = this.quarantinedSet.has(spec.id);
    this.currentMaxGrace = this.rushNextEntry ? RUSHED_TURN_GRACE_SEC : BASE_TURN_GRACE_SEC;
    this.turnGraceRemaining = this.currentMaxGrace;
    this.rushNextEntry = false;
    this.inPanic = false;
    this.panicDrainAccum = 0;

    this.applySpecimenTexture(spec);

    // Subtle paper slide-in tween
    this.specimenSprite.setAlpha(0).setPosition(this.plateX - 36, this.plateY);
    this.tweens.add({
      targets: this.specimenSprite,
      x: this.plateX,
      alpha: 1,
      duration: 280,
      ease: 'Cubic.Out',
    });

    const node = DICHOTOMOUS_TREE[this.currentNodeId];
    this.ui.renderNode(node, this.plateCounter, this.crumbs, isReinspection);
    this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
  }

  private applySpecimenTexture(spec: Specimen): void {
    this.specimenSprite.setTexture(spec.textureKey).setScale(this.plateScale);
    this.updateLensVisuals();
  }

  // ==================== BINARY GATE LOGIC ====================

  public getExpectedAnswer(): boolean | null {
    if (this.screen !== 'playing' || !this.currentSpecimen) return null;
    if (this.stepIndex >= this.currentSpecimen.path.length) return null;
    return this.currentSpecimen.path[this.stepIndex];
  }

  public answerGate(choice: boolean): void {
    if (this.screen !== 'playing' || this.transitionLock || !this.currentSpecimen) return;

    void this.audio.unlockAndStart();
    const node = DICHOTOMOUS_TREE[this.currentNodeId];
    const expected = this.currentSpecimen.path[this.stepIndex];
    this.totalAnswers++;

    if (choice === expected) {
      this.correctAnswers++;
      // Reset turn pace on every valid gate step so active players avoid panic
      this.turnGraceRemaining = this.currentMaxGrace;
      this.inPanic = false;
      this.panicDrainAccum = 0;

      this.crumbs.push(choice ? node.yesCrumb : node.noCrumb);
      const nextTarget = choice ? node.yesNext : node.noNext;

      if (nextTarget.startsWith('species:')) {
        this.handleSpecimenCataloged(this.currentSpecimen);
      } else {
        this.audio.playGateStep();
        this.currentNodeId = nextTarget;
        this.stepIndex++;
        const nextNode = DICHOTOMOUS_TREE[this.currentNodeId];
        this.ui.renderNode(
          nextNode,
          this.plateCounter,
          this.crumbs,
          this.quarantinedSet.has(this.currentSpecimen.id),
        );
        this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
      }
    } else {
      this.handleWrongTraitChoice(expected ? node.yesLabel : node.noLabel);
    }
  }

  private handleSpecimenCataloged(spec: Specimen): void {
    this.transitionLock = true;
    this.ui.setButtonsEnabled(false);

    this.quarantinedSet.delete(spec.id);
    if (!this.catalogedIds.includes(spec.id)) {
      this.catalogedIds.push(spec.id);
    }
    this.streak++;
    const rarityBonus = spec.tag === 'RARE' ? 40 : spec.tag === 'VENOMOUS' ? 30 : 15;
    const speedBonus = Math.round(this.turnGraceRemaining * 2);
    const streakBonus = Math.min(50, (this.streak - 1) * 10);
    const gained = 100 + rarityBonus + speedBonus + streakBonus;
    this.score += gained;
    this.reputation = Math.min(100, this.reputation + 5);

    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.onHighScoreUpdate(this.highScore);
    }

    // Play audio + 3 celebratory visual effects
    this.audio.playCatalogCelebration();
    this.triggerMuseumStamp();
    this.triggerMagnifierGlint();
    this.triggerWatercolorWash(spec.glowColor);

    this.ui.showCatalogedBanner(spec, gained);
    this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);

    this.plateCounter++;
    this.transitionTimer = 1.65;
    this.pendingNextAction = () => {
      this.audio.playPageFlip();
      this.loadNextSpecimen();
    };
  }

  private handleWrongTraitChoice(expectedLabel: string): void {
    if (!this.currentSpecimen) return;
    this.transitionLock = true;
    this.ui.setButtonsEnabled(false);

    this.audio.playWrongChoice();
    this.streak = 0;

    // Setback 1: Reputation penalty + rush next entry
    this.reputation = Math.max(0, this.reputation - REPUTATION_PENALTY);
    this.rushNextEntry = true;

    // Setback 2: Specimen Quarantine -> sent back to field tents for re-inspection
    const specId = this.currentSpecimen.id;
    this.quarantinedSet.add(specId);
    const insertIdx = Math.min(2, this.queue.length);
    this.queue.splice(insertIdx, 0, specId);

    // Visual quarantine shake & red ink flash
    this.cameras.main.shake(180, 0.006);
    this.drawQuarantineFlash();

    this.tweens.add({
      targets: this.specimenSprite,
      x: this.plateX - 64,
      alpha: 0.2,
      duration: 420,
      ease: 'Quad.In',
    });

    this.ui.showQuarantineBanner(expectedLabel, REPUTATION_PENALTY);
    this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);

    if (this.reputation <= 0) {
      this.transitionTimer = 1.1;
      this.pendingNextAction = () =>
        this.finishExpedition(
          false,
          'Research funding was depleted after repeated specimen mislabeling.',
        );
      return;
    }

    this.transitionTimer = 1.45;
    this.pendingNextAction = () => {
      this.audio.playPageFlip();
      this.loadNextSpecimen();
    };
  }

  private finishExpedition(victory: boolean, reason: string): void {
    this.screen = 'gameover';
    this.transitionLock = false;
    this.pendingNextAction = null;

    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.onHighScoreUpdate(this.highScore);
    }

    const accuracyPct =
      this.totalAnswers > 0 ? Math.round((this.correctAnswers / this.totalAnswers) * 100) : 100;

    const summary: ExpeditionSummary = {
      victory,
      reason,
      score: this.score,
      highScore: this.highScore,
      catalogedIds: [...this.catalogedIds],
      totalSpecies: SPECIMENS.length,
      reputation: Math.round(this.reputation),
      accuracyPct,
    };
    this.ui.showSummary(summary);
  }

  // ==================== CELEBRATORY & SETBACK VFX ====================

  private triggerMuseumStamp(): void {
    const sx = this.plateX + 82 * this.plateScale + 18;
    const sy = this.plateY + 95 * this.plateScale + 14;
    const finalScale = Math.max(0.24, this.plateScale * 0.44);

    this.stampSprite
      .setPosition(sx, sy)
      .setRotation(-0.18)
      .setAlpha(0.95)
      .setScale(finalScale * 1.85);

    this.tweens.add({
      targets: this.stampSprite,
      scale: finalScale,
      duration: 180,
      ease: 'Back.Out',
      onComplete: () => {
        this.cameras.main.shake(110, 0.004);
        // Burst golden ink sparks around the museum stamp
        for (let i = 0; i < 26; i++) {
          const ang = (Math.PI * 2 * i) / 26 + (Math.random() - 0.5) * 0.25;
          const spd = 75 + Math.random() * 145;
          this.sparks.push({
            x: sx,
            y: sy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.35,
            color: i % 2 === 0 ? 0xf7d56b : 0x56f0b8,
            size: 2 + Math.random() * 3,
          });
        }
      },
    });
  }

  private triggerMagnifierGlint(): void {
    this.glintProgress = 0;
  }

  private triggerWatercolorWash(accentColor: number): void {
    const palette = [accentColor, 0x38b889, 0x4ea8de, 0xe8b04b, 0xd6689b];
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
      const dist = 35 + Math.random() * 85;
      this.blooms.push({
        x: this.plateX + Math.cos(ang) * dist,
        y: this.plateY + Math.sin(ang) * dist,
        r: 12,
        maxR: 65 + Math.random() * 75,
        color: palette[i % palette.length],
        alpha: 0.26,
        life: 0,
        maxLife: 1.45 + Math.random() * 0.3,
      });
    }
  }

  private drawQuarantineFlash(): void {
    this.quarantineGfx.clear();
    const r = 135 * this.plateScale + 24;
    this.quarantineGfx.lineStyle(5, 0xa82525, 0.78);
    this.quarantineGfx.strokeCircle(this.plateX, this.plateY, r);
    this.quarantineGfx.lineStyle(4, 0xa82525, 0.65);
    this.quarantineGfx.beginPath();
    this.quarantineGfx.moveTo(this.plateX - r * 0.55, this.plateY - r * 0.55);
    this.quarantineGfx.lineTo(this.plateX + r * 0.55, this.plateY + r * 0.55);
    this.quarantineGfx.moveTo(this.plateX + r * 0.55, this.plateY - r * 0.55);
    this.quarantineGfx.lineTo(this.plateX - r * 0.55, this.plateY + r * 0.55);
    this.quarantineGfx.strokePath();
  }

  // ==================== UPDATE & DETERMINISTIC SIM ====================

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedSec += dt;

    // Poll hardware gamepad if connected
    this.pollGamepad(dt);

    // Smoothly move magnifying lens (gentle figure-eight drift when idle)
    if (!this.pointerActive) {
      const orbit = 55 * this.plateScale;
      this.targetLensX = this.plateX + Math.cos(this.elapsedSec * 0.7) * orbit;
      this.targetLensY = this.plateY + Math.sin(this.elapsedSec * 1.1) * (orbit * 0.65);
    }
    const lerp = Math.min(1, dt * 14);
    this.lensX += (this.targetLensX - this.lensX) * lerp;
    this.lensY += (this.targetLensY - this.lensY) * lerp;

    // Playing timers & Setback 3 (Time Trial Panic)
    if (this.screen === 'playing') {
      if (this.transitionLock) {
        this.transitionTimer -= dt;
        if (this.transitionTimer <= 0 && this.pendingNextAction) {
          const fn = this.pendingNextAction;
          this.pendingNextAction = null;
          fn();
        }
      } else {
        this.deadlineRemaining = Math.max(0, this.deadlineRemaining - dt);
        if (this.deadlineRemaining <= 0) {
          this.finishExpedition(
            false,
            'The museum courier departed before all specimens could be classified.',
          );
          return;
        }

        if (this.turnGraceRemaining > 0) {
          this.turnGraceRemaining = Math.max(0, this.turnGraceRemaining - dt);
        } else {
          // Enter Time Trial Panic: drain Research Points every 3 seconds
          this.inPanic = true;
          this.panicDrainAccum += dt;
          if (this.panicDrainAccum >= PANIC_DRAIN_INTERVAL_SEC) {
            this.panicDrainAccum -= PANIC_DRAIN_INTERVAL_SEC;
            this.score = Math.max(0, this.score - 2);
            this.audio.playPanicTick();
          }
        }
        this.ui.updateHud(this.getStateSnapshot(), this.currentMaxGrace);
      }
    }

    this.updateLensVisuals();
    this.updateHotspots();
    this.updateAtmosphereAndVfx(dt);
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const ax = Math.abs(pad.axes[0] || 0) > 0.18 ? pad.axes[0] : 0;
    const ay = Math.abs(pad.axes[1] || 0) > 0.18 ? pad.axes[1] : 0;
    if (ax !== 0 || ay !== 0) {
      this.pointerActive = true;
      this.setLensTargetClamped(this.targetLensX + ax * 260 * dt, this.targetLensY + ay * 260 * dt);
    }

    const aDown = Boolean(pad.buttons[0]?.pressed);
    const bDown = Boolean(pad.buttons[1]?.pressed);
    const startDown = Boolean(pad.buttons[9]?.pressed);

    if (this.screen === 'playing' && !this.transitionLock) {
      if (aDown && !this.gamepadPrevButtons[0]) this.answerGate(true);
      if (bDown && !this.gamepadPrevButtons[1]) this.answerGate(false);
    } else if ((aDown && !this.gamepadPrevButtons[0]) || (startDown && !this.gamepadPrevButtons[2])) {
      this.startNewExpedition();
    }

    this.gamepadPrevButtons[0] = aDown;
    this.gamepadPrevButtons[1] = bDown;
    this.gamepadPrevButtons[2] = startDown;
  }

  private updateLensVisuals(): void {
    const zoomFactor = 2.25;
    const texSize = 256;
    const half = texSize / 2;

    this.lensCanvasImg.setPosition(this.lensX, this.lensY);
    this.magnifierFrame.setPosition(this.lensX, this.lensY);

    const ctx = this.lensCanvasTex.context;
    ctx.clearRect(0, 0, texSize, texSize);
    ctx.save();

    // Circular optical lens clip
    ctx.beginPath();
    ctx.arc(half, half, half - 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Subtle warm illuminated parchment lens base so magnified details pop crisply
    ctx.fillStyle = '#f5ead2';
    ctx.fillRect(0, 0, texSize, texSize);

    // Draw magnified specimen image aligned to (lensX, lensY)
    if (this.currentSpecimen && this.specimenSprite.alpha > 0.02) {
      const tex = this.textures.get(this.currentSpecimen.textureKey);
      const srcImg = tex?.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
      if (srcImg && (srcImg as HTMLImageElement).width > 0) {
        const imgW = (srcImg as HTMLImageElement).width;
        const imgH = (srcImg as HTMLImageElement).height;
        const pxPerWorld = half / Math.max(1, this.lensRadius);
        const drawW = imgW * this.plateScale * zoomFactor * pxPerWorld;
        const drawH = imgH * this.plateScale * zoomFactor * pxPerWorld;
        const dx = (this.specimenSprite.x - this.lensX) * zoomFactor * pxPerWorld;
        const dy = (this.specimenSprite.y - this.lensY) * zoomFactor * pxPerWorld;

        ctx.globalAlpha = this.specimenSprite.alpha;
        ctx.drawImage(srcImg, half + dx - drawW / 2, half + dy - drawH / 2, drawW, drawH);
        ctx.globalAlpha = 1;
      }
    }

    // Soft jungle fog radial mist condensing around the outer glass edge
    const fogPulse = 0.24 + Math.sin(this.elapsedSec * 1.4) * 0.06;
    const fogGrad = ctx.createRadialGradient(half, half, half * 0.56, half, half, half);
    fogGrad.addColorStop(0, 'rgba(220, 245, 236, 0)');
    fogGrad.addColorStop(0.76, `rgba(210, 238, 228, ${fogPulse * 0.35})`);
    fogGrad.addColorStop(1, `rgba(195, 230, 220, ${fogPulse})`);
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 0, texSize, texSize);

    ctx.restore();
    this.lensCanvasTex.refresh();

    // Delicate specular glass reflection arc & fine naturalist reticle ticks
    this.lensGlassGfx.clear();
    this.lensGlassGfx.lineStyle(2.5, 0xffffff, 0.42);
    this.lensGlassGfx.beginPath();
    this.lensGlassGfx.arc(
      this.lensX,
      this.lensY,
      this.lensRadius * 0.78,
      Phaser.Math.DegToRad(210),
      Phaser.Math.DegToRad(262),
    );
    this.lensGlassGfx.strokePath();

    this.lensGlassGfx.lineStyle(1, 0x3b2a1c, 0.26);
    this.lensGlassGfx.lineBetween(this.lensX - 10, this.lensY, this.lensX + 10, this.lensY);
    this.lensGlassGfx.lineBetween(this.lensX, this.lensY - 10, this.lensX, this.lensY + 10);
  }

  private updateHotspots(): void {
    this.hotspotGfx.clear();
    if (!this.currentSpecimen || this.screen !== 'playing' || this.transitionLock) {
      this.hotspotText.setVisible(false);
      return;
    }

    const specDim = 512 * this.plateScale;
    let activeLabel: string | null = null;
    let activeX = 0;
    let activeY = 0;

    for (const h of this.currentSpecimen.hotspots) {
      const hx = this.plateX + h.nx * specDim;
      const hy = this.plateY + h.ny * specDim;
      const dist = Phaser.Math.Distance.Between(this.lensX, this.lensY, hx, hy);

      // Subtle glowing brass pin dot on specimen
      const pulse = 0.35 + 0.25 * Math.sin(this.elapsedSec * 3.2 + hx);
      this.hotspotGfx.fillStyle(this.currentSpecimen.glowColor, pulse);
      this.hotspotGfx.fillCircle(hx, hy, 4.5);

      if (dist <= this.lensRadius * 0.65 && !activeLabel) {
        activeLabel = h.label;
        activeX = hx;
        activeY = hy;
        this.hotspotGfx.lineStyle(2, 0xf7d56b, 0.9);
        this.hotspotGfx.strokeCircle(hx, hy, 11);
      }
    }

    if (activeLabel) {
      if (activeLabel !== this.lastHotspotLabel) {
        this.audio.playLensFocus();
        this.lastHotspotLabel = activeLabel;
        this.ui.setLensHotspotHint(activeLabel);
      }
      this.hotspotText
        .setText(activeLabel)
        .setPosition(
          Phaser.Math.Clamp(activeX, 110, this.scale.width * 0.48),
          Math.max(76, activeY - 18),
        )
        .setVisible(true);
    } else {
      if (this.lastHotspotLabel !== null) {
        this.lastHotspotLabel = null;
        this.ui.setLensHotspotHint(null);
      }
      this.hotspotText.setVisible(false);
    }
  }

  private updateAtmosphereAndVfx(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Specimen bioluminescent dusk aura
    this.glowGfx.clear();
    if (this.currentSpecimen) {
      const pulse = 0.14 + Math.sin(this.elapsedSec * 2.2) * 0.05;
      const glowR = 145 * this.plateScale + 28;
      this.glowGfx.fillStyle(this.currentSpecimen.glowColor, pulse * 0.55);
      this.glowGfx.fillCircle(this.plateX, this.plateY, glowR);
      this.glowGfx.fillStyle(this.currentSpecimen.glowColor, pulse);
      this.glowGfx.fillCircle(this.plateX, this.plateY, glowR * 0.62);
    }

    // 2. Watercolor blooms (celebration)
    this.watercolorGfx.clear();
    for (let i = this.blooms.length - 1; i >= 0; i--) {
      const b = this.blooms[i];
      b.life += dt;
      const p = b.life / b.maxLife;
      if (p >= 1) {
        this.blooms.splice(i, 1);
        continue;
      }
      const easeOut = 1 - Math.pow(1 - p, 3);
      const rad = b.r + (b.maxR - b.r) * easeOut;
      const a = b.alpha * (1 - p * 0.75);
      this.watercolorGfx.fillStyle(b.color, a);
      this.watercolorGfx.fillCircle(b.x, b.y, rad);
      this.watercolorGfx.lineStyle(2, b.color, a * 1.4);
      this.watercolorGfx.strokeCircle(b.x, b.y, rad * 0.92);
    }

    // 3. Magnifier glint sweep (celebration)
    this.glintGfx.clear();
    if (this.glintProgress >= 0) {
      this.glintProgress += dt * 1.85;
      if (this.glintProgress > 1) {
        this.glintProgress = -1;
      } else {
        const sweepX = this.plateX - 180 + this.glintProgress * 360;
        const alpha = Math.sin(this.glintProgress * Math.PI) * 0.75;
        this.glintGfx.lineStyle(18, 0xfff8dc, alpha * 0.45);
        this.glintGfx.lineBetween(sweepX - 55, this.plateY + 130, sweepX + 55, this.plateY - 130);
        this.glintGfx.lineStyle(5, 0xffffff, alpha * 0.9);
        this.glintGfx.lineBetween(sweepX - 55, this.plateY + 130, sweepX + 55, this.plateY - 130);
      }
    }

    // 4. Golden sparks (celebration)
    this.sparksGfx.clear();
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.95;
      s.vy *= 0.95;
      const a = 1 - s.life / s.maxLife;
      this.sparksGfx.fillStyle(s.color, a);
      this.sparksGfx.fillCircle(s.x, s.y, s.size * a + 0.8);
    }

    // 5. Monsoon downpour, Jungle fog wisps, and Bioluminescent Dusk fireflies
    this.atmosphereGfx.clear();

    // Rolling jungle fog wisps along edges
    for (const f of this.fogWisps) {
      f.x += f.speed * dt;
      if (f.x - f.rx > w) f.x = -f.rx;
      this.atmosphereGfx.fillStyle(0xd8efe6, f.alpha);
      this.atmosphereGfx.fillEllipse(f.x, f.y, f.rx * 2, f.ry * 2);
    }

    // Monsoon rain streaks (subtly concentrated near edges & tent roof perimeter)
    for (const r of this.rainDrops) {
      r.x -= r.speed * 0.22 * dt;
      r.y += r.speed * dt;
      if (r.y > h + 20 || r.x < -20) {
        r.x = Math.random() * (w + 120);
        r.y = -20 - Math.random() * 60;
        // Occasionally spawn a ripple along the outer teak desk border
        if (Math.random() < 0.28 && this.rainRipples.length < 14) {
          const edgeX = Math.random() < 0.5 ? Math.random() * w * 0.12 : w - Math.random() * w * 0.12;
          this.rainRipples.push({
            x: edgeX,
            y: Math.random() * h,
            r: 2,
            maxR: 16 + Math.random() * 14,
            alpha: 0.35,
          });
        }
      }
      this.atmosphereGfx.lineStyle(1.2, 0xc7e8f0, r.alpha);
      this.atmosphereGfx.lineBetween(r.x, r.y, r.x + r.len * 0.22, r.y - r.len);
    }

    // Expanding rain ripples at camp edges
    for (let i = this.rainRipples.length - 1; i >= 0; i--) {
      const rp = this.rainRipples[i];
      rp.r += 28 * dt;
      rp.alpha -= 0.45 * dt;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) {
        this.rainRipples.splice(i, 1);
        continue;
      }
      this.atmosphereGfx.lineStyle(1.2, 0xbfe7f0, rp.alpha);
      this.atmosphereGfx.strokeCircle(rp.x, rp.y, rp.r);
    }

    // Bioluminescent dusk fireflies
    for (const ff of this.fireflies) {
      ff.phase += dt * 2.3;
      ff.x += (ff.vx + Math.sin(ff.phase) * 14) * dt;
      ff.y += (ff.vy + Math.cos(ff.phase * 0.8) * 10) * dt;
      if (ff.x < -10) ff.x = w + 10;
      if (ff.x > w + 10) ff.x = -10;
      if (ff.y < -10) ff.y = h + 10;
      if (ff.y > h + 10) ff.y = -10;

      const glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(ff.phase * 1.4));
      this.atmosphereGfx.fillStyle(ff.color, glow * 0.22);
      this.atmosphereGfx.fillCircle(ff.x, ff.y, ff.radius * 4.2);
      this.atmosphereGfx.fillStyle(ff.color, glow * 0.85);
      this.atmosphereGfx.fillCircle(ff.x, ff.y, ff.radius);
    }
  }

  // ==================== STATE SNAPSHOT & HANDLE ====================

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, Math.ceil(this.reputation / REPUTATION_PENALTY)),
      reputation: Math.round(this.reputation),
      catalogedCount: this.catalogedIds.length,
      totalSpecies: SPECIMENS.length,
      quarantinedCount: this.quarantinedSet.size,
      deadlineRemaining: Number(this.deadlineRemaining.toFixed(2)),
      turnGraceRemaining: Number(this.turnGraceRemaining.toFixed(2)),
      inPanic: this.inPanic,
      streak: this.streak,
      currentSpecimenId: this.currentSpecimen?.id ?? null,
      currentNodeId: this.currentNodeId,
      highScore: this.highScore,
      player: { x: Math.round(this.lensX), y: Math.round(this.lensY) },
    };
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }
}

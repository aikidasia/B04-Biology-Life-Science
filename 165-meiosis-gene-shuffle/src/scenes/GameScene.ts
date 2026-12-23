import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { labAudio } from '../audio';
import {
  SPECIES_MILESTONES,
  createEmptyDaughterCells,
  createHomologousPairs,
  evaluateGametes,
  performCrossingOver,
  repairMeiosisIError,
  repairMeiosisIIError,
  scrambleLocusByRadiation,
  separatePairMeiosisI,
  splitChromatidMeiosisII,
} from '../genetics';
import {
  PALETTE,
  drawCellMembrane,
  drawDashedLine,
  drawDuplicatedChromosome,
  drawSingleChromatid,
  drawSpindleFiber,
} from '../renderer';
import type {
  CosmicRayHazard,
  DaughterCell,
  EvaluationSummary,
  GameStateSnapshot,
  HomologousPair,
  MeiosisPhase,
  PowerUpType,
  SaveData,
  ScreenMode,
} from '../types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  conservationPoints: 0,
  unlockedSpeciesIds: [],
  bestRound: 1,
  totalGametesProduced: 0,
};

interface InteractiveHotspot {
  id: string;
  kind: 'crossover' | 'flip' | 'splitM1' | 'splitM2';
  x: number;
  y: number;
  w: number;
  h: number;
  pairIndex: number;
  locusIndex?: number;
  cellIndex?: number;
  chromIndex?: number;
  isCleanNow?: boolean;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  size: number;
  life: number;
  maxLife: number;
}

interface StageLayout {
  w: number;
  h: number;
  compact: boolean;
  portrait: boolean;
  topH: number;
  botH: number;
  cx: number;
  cy: number;
  playW: number;
  playH: number;
  scale: number;
}

export class GameScene extends Phaser.Scene {
  // Persistent save & run state
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private unsubscribeAutoSave: (() => void) | null = null;

  private screen: ScreenMode = 'title';
  private phase: MeiosisPhase = 'prophase1';
  private round = 1;
  private score = 0;
  private viability = 100;
  private energy = 100;
  private maxEnergy = 100;
  private heat = 37.0;
  private timeRemaining = 75;
  private maxTime = 75;
  private combo = 1;
  private comboTimer = 0;
  private rushTimer = 0;
  private enzymeTimer = 0;
  private repairShieldActive = false;
  private nondisjunctionCount = 0;
  private crossoversDone = 0;
  private powerUps: Record<PowerUpType, number> = { enzyme: 2, repair: 2, beacon: 2 };
  private isPaused = false;
  private helpVisible = false;
  private isCoarsePointer = false;

  // Genetics models
  private pairs: HomologousPair[] = [];
  private daughterCells: [DaughterCell, DaughterCell] = createEmptyDaughterCells();
  private lastEvaluation: EvaluationSummary | null = null;

  // Hazards (Radiation Drift)
  private cosmicRays: CosmicRayHazard[] = [];
  private nextRayId = 1;
  private raySpawnTimer = 3.5;

  // Layout & Graphics layers
  private layout: StageLayout = {
    w: 1280,
    h: 720,
    compact: false,
    portrait: false,
    topH: 64,
    botH: 76,
    cx: 640,
    cy: 360,
    playW: 1200,
    playH: 560,
    scale: 1,
  };

  private bgImage!: Phaser.GameObjects.Image;
  private fieldGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private centrosomes: Phaser.GameObjects.Image[] = [];

  // Dynamic pooled text labels for loci & in-world badges
  private worldLabelPool: Phaser.GameObjects.Text[] = [];
  private worldLabelCount = 0;

  // Interactive hotspots rebuilt each frame/layout
  private hotspots: InteractiveHotspot[] = [];
  private hoveredHotspotId: string | null = null;
  private draggingHotspot: InteractiveHotspot | null = null;
  private dragStartX = 0;
  private dragStartY = 0;

  // Particles & floating combat/bio text
  private particles: BurstParticle[] = [];
  private floatingLabels: FloatingLabel[] = [];
  private animClock = 0;

  // Title background ambient chromosomes
  private titlePairs: HomologousPair[] = [];

  // UI Containers
  private hudContainer!: Phaser.GameObjects.Container;
  private titleContainer!: Phaser.GameObjects.Container;
  private alertContainer!: Phaser.GameObjects.Container;
  private evaluationContainer!: Phaser.GameObjects.Container;
  private gameOverContainer!: Phaser.GameObjects.Container;
  private helpContainer!: Phaser.GameObjects.Container;

  // HUD dynamic elements
  private hudBgGfx!: Phaser.GameObjects.Graphics;
  private hudRoundText!: Phaser.GameObjects.Text;
  private hudPhaseTexts: Phaser.GameObjects.Text[] = [];
  private hudViabilityText!: Phaser.GameObjects.Text;
  private hudHeatText!: Phaser.GameObjects.Text;
  private hudEnergyText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudComboText!: Phaser.GameObjects.Text;
  private hudPromptText!: Phaser.GameObjects.Text;
  private hudMuteBtnText!: Phaser.GameObjects.Text;
  private hudNextBtnContainer!: Phaser.GameObjects.Container;
  private hudNextBtnBg!: Phaser.GameObjects.Graphics;
  private hudNextBtnText!: Phaser.GameObjects.Text;
  private powerUpButtons: Array<{
    type: PowerUpType;
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    countText: Phaser.GameObjects.Text;
    labelText: Phaser.GameObjects.Text;
    icon: Phaser.GameObjects.Image;
  }> = [];

  // Alert banner state
  private alertText!: Phaser.GameObjects.Text;
  private alertSubText!: Phaser.GameObjects.Text;
  private alertBg!: Phaser.GameObjects.Graphics;
  private alertTimer = 0;

  // Bound resize handler ref for clean shutdown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private gamepadCooldown = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('microscope_bg', 'assets/backgrounds/microscope_bg.png');
    this.load.image('centrosome', 'assets/sprites/centrosome.png');
    this.load.image('cosmic_ray', 'assets/sprites/cosmic_ray.png');
    this.load.image('powerup_enzyme', 'assets/sprites/powerup_enzyme.png');
    this.load.image('powerup_repair', 'assets/sprites/powerup_repair.png');
    this.load.image('powerup_beacon', 'assets/sprites/powerup_beacon.png');
    this.load.spritesheet('species_badges', 'assets/sprites/species_badges_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Reset singleton scene state cleanly
    this.screen = 'title';
    this.phase = 'prophase1';
    this.round = 1;
    this.score = 0;
    this.viability = 100;
    this.energy = 100;
    this.heat = 37.0;
    this.combo = 1;
    this.comboTimer = 0;
    this.rushTimer = 0;
    this.enzymeTimer = 0;
    this.repairShieldActive = false;
    this.nondisjunctionCount = 0;
    this.crossoversDone = 0;
    this.isPaused = false;
    this.helpVisible = false;
    this.particles = [];
    this.floatingLabels = [];
    this.cosmicRays = [];
    this.worldLabelPool = [];
    this.worldLabelCount = 0;
    this.hotspots = [];
    this.centrosomes = [];
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(pointer: coarse)').matches);

    this.computeLayout(this.scale.width, this.scale.height);

    // Background fluorescence microscope stage
    this.bgImage = this.add.image(this.layout.cx, this.layout.cy, 'microscope_bg');
    this.bgImage.setDepth(0);

    // Main vector graphics layers
    this.fieldGfx = this.add.graphics().setDepth(10);
    this.fxGfx = this.add.graphics().setDepth(40);

    // Centrosome sprites (up to 4 for Meiosis II)
    for (let i = 0; i < 4; i++) {
      const c = this.add.image(0, 0, 'centrosome').setDepth(15).setVisible(false);
      this.centrosomes.push(c);
    }

    // Live animated chromosomes for title screen backdrop
    this.titlePairs = createHomologousPairs(2, 1);
    performCrossingOver(this.titlePairs[0], 1, 0);
    performCrossingOver(this.titlePairs[1], 2, 0.99);

    // Build HUD, Title, Alert, Evaluation, GameOver, Help layers
    this.buildHud();
    this.buildAlertBanner();
    this.buildTitleOverlay();
    this.buildHelpModal();
    this.evaluationContainer = this.add.container(0, 0).setDepth(120).setVisible(false);
    this.gameOverContainer = this.add.container(0, 0).setDepth(130).setVisible(false);

    // Input handlers
    this.setupInput();

    // Load persisted conservation progress
    void this.hydrateSave();

    // Responsive layout pass
    this.applyLayout();

    // Subscribe to Phaser Scale resize and clean up on shutdown
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Expose deterministic window.game handle
    this.registerWindowHandle();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<SaveData>('meiosis_save_v1', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.saveData = {
          ...DEFAULT_SAVE,
          ...loaded,
          highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
          conservationPoints: Number.isFinite(loaded.conservationPoints)
            ? loaded.conservationPoints
            : 0,
          bestRound: Number.isFinite(loaded.bestRound) ? loaded.bestRound : 1,
          totalGametesProduced: Number.isFinite(loaded.totalGametesProduced)
            ? loaded.totalGametesProduced
            : 0,
          unlockedSpeciesIds: Array.isArray(loaded.unlockedSpeciesIds)
            ? loaded.unlockedSpeciesIds
            : [],
        };
      }
    } catch {
      // Ignore storage errors in restricted environments
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        meiosis_save_v1: {
          ...this.saveData,
          highScore: Math.max(this.saveData.highScore, this.score),
          bestRound: Math.max(this.saveData.bestRound, this.round),
        },
      }),
      { intervalMs: 12000 }
    );

    if (this.screen === 'title') {
      this.rebuildTitleContent();
    }
  }

  private persistProgress(): void {
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.bestRound = Math.max(this.saveData.bestRound, this.round);
    void saveState('meiosis_save_v1', this.saveData);
  }

  private computeLayout(w: number, h: number): void {
    const safeW = Math.max(320, w);
    const safeH = Math.max(320, h);
    const portrait = safeH > safeW * 1.05;
    const compact = safeW < 900 || safeH < 480;
    const topH = safeH < 440 ? 52 : portrait ? 78 : 64;
    const botH = safeH < 440 ? 60 : portrait ? 92 : 76;
    const playW = safeW - 24;
    const playH = Math.max(180, safeH - topH - botH - 12);
    const scale = Phaser.Math.Clamp(Math.min(playW / 780, playH / 440), 0.48, 1.2);

    this.layout = {
      w: safeW,
      h: safeH,
      compact,
      portrait,
      topH,
      botH,
      cx: safeW / 2,
      cy: topH + playH / 2 + 6,
      playW,
      playH,
      scale,
    };
  }

  private applyLayout(): void {
    const { w, h, cx, cy } = this.layout;

    // Cover-scale microscope background cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    this.layoutHud();
    this.layoutAlertBanner();
    this.rebuildTitleContent();
    this.rebuildHelpContent();

    if (this.evaluationContainer.visible && this.lastEvaluation) {
      this.showEvaluationOverlay(this.lastEvaluation);
    }
    if (this.gameOverContainer.visible) {
      this.showGameOverOverlay();
    }

    // Keep playfield centered
    void cx;
    void cy;
  }

  // ---------------------------------------------------------------------------
  // HUD Construction & Layout
  // ---------------------------------------------------------------------------

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(80).setVisible(false);
    this.hudBgGfx = this.add.graphics();
    this.hudContainer.add(this.hudBgGfx);

    const fontTitle = "'Chakra Petch', sans-serif";
    const fontMono = "'Space Mono', monospace";

    this.hudRoundText = this.add.text(0, 0, 'SPECIMEN #1', {
      fontFamily: fontTitle,
      fontSize: '15px',
      fontStyle: 'bold',
      color: PALETTE.textCyan,
    });
    this.hudContainer.add(this.hudRoundText);

    const phaseNames = ['1. PROPHASE I', '2. MEIOSIS I', '3. MEIOSIS II', '4. GAMETES'];
    this.hudPhaseTexts = phaseNames.map((label) => {
      const t = this.add.text(0, 0, label, {
        fontFamily: fontTitle,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#6C8BB2',
      });
      this.hudContainer.add(t);
      return t;
    });

    this.hudViabilityText = this.add.text(0, 0, 'VIABILITY 100%', {
      fontFamily: fontMono,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#28F5A8',
    });
    this.hudHeatText = this.add.text(0, 0, '37.0°C  75s', {
      fontFamily: fontMono,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#FFB830',
    });
    this.hudEnergyText = this.add.text(0, 0, 'ENERGY 100%', {
      fontFamily: fontMono,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#3CF4FF',
    });
    this.hudScoreText = this.add.text(0, 0, 'SCORE 0', {
      fontFamily: fontMono,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#E8F7FF',
    });
    this.hudComboText = this.add.text(0, 0, 'COMBO x1', {
      fontFamily: fontTitle,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#FFE066',
    });

    this.hudContainer.add([
      this.hudViabilityText,
      this.hudHeatText,
      this.hudEnergyText,
      this.hudScoreText,
      this.hudComboText,
    ]);

    // Mute & Help compact icon buttons in top-right
    this.hudMuteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: fontTitle,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#88B4D6',
        backgroundColor: '#101D47',
        padding: { x: 8, y: 5 },
      })
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', (p: Phaser.Input.Pointer) => {
        p.event?.stopPropagation();
        void labAudio.unlockAndStart();
        const muted = labAudio.toggleMute();
        this.hudMuteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
        this.hudMuteBtnText.setColor(muted ? '#FF6B8A' : '#88B4D6');
      });

    const helpBtn = this.add
      .text(0, 0, '?', {
        fontFamily: fontTitle,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#3CF4FF',
        backgroundColor: '#101D47',
        padding: { x: 10, y: 4 },
      })
      .setName('helpBtn')
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', (p: Phaser.Input.Pointer) => {
        p.event?.stopPropagation();
        labAudio.playClick();
        this.toggleHelp();
      });

    this.hudContainer.add([this.hudMuteBtnText, helpBtn]);

    // Bottom prompt text
    this.hudPromptText = this.add.text(0, 0, '', {
      fontFamily: fontTitle,
      fontSize: '14px',
      color: '#C7E7FF',
    });
    this.hudContainer.add(this.hudPromptText);

    // 3 Power-up buttons
    const defs: Array<{ type: PowerUpType; key: string; label: string; hotkey: string }> = [
      { type: 'enzyme', key: 'powerup_enzyme', label: 'ENZYME', hotkey: '1' },
      { type: 'repair', key: 'powerup_repair', label: 'REPAIR', hotkey: '2' },
      { type: 'beacon', key: 'powerup_beacon', label: 'SPLICE', hotkey: '3' },
    ];

    this.powerUpButtons = defs.map((def) => {
      const c = this.add.container(0, 0);
      const bg = this.add.graphics();
      const icon = this.add.image(0, 0, def.key).setDisplaySize(34, 34);
      const labelText = this.add
        .text(0, 0, def.label, {
          fontFamily: fontTitle,
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#D8F3FF',
        })
        .setOrigin(0, 0.5);
      const countText = this.add
        .text(0, 0, 'x2', {
          fontFamily: fontMono,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#FFE066',
        })
        .setOrigin(0, 0.5);
      c.add([bg, icon, labelText, countText]);
      c.setSize(116, 46);
      c.setInteractive({ useHandCursor: true });
      c.on('pointerdown', (p: Phaser.Input.Pointer) => {
        p.event?.stopPropagation();
        this.usePowerUp(def.type);
      });
      this.hudContainer.add(c);
      return { type: def.type, container: c, bg, countText, labelText, icon };
    });

    // Primary Phase CTA button (bottom-right)
    this.hudNextBtnContainer = this.add.container(0, 0);
    this.hudNextBtnBg = this.add.graphics();
    this.hudNextBtnText = this.add
      .text(0, 0, 'MEIOSIS I →', {
        fontFamily: fontTitle,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#071124',
      })
      .setOrigin(0.5);
    this.hudNextBtnContainer.add([this.hudNextBtnBg, this.hudNextBtnText]);
    this.hudNextBtnContainer.setSize(164, 46);
    this.hudNextBtnContainer.setInteractive({ useHandCursor: true });
    this.hudNextBtnContainer.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      this.advancePhase();
    });
    this.hudContainer.add(this.hudNextBtnContainer);
  }

  private layoutHud(): void {
    const { w, h, topH, botH, compact, portrait } = this.layout;
    const g = this.hudBgGfx;
    g.clear();

    // Top bar backing plate
    g.fillStyle(PALETTE.panelBg, 0.88);
    g.fillRect(0, 0, w, topH);
    g.lineStyle(1.5, PALETTE.panelBorder, 0.85);
    g.lineBetween(0, topH, w, topH);

    // Bottom dock backing plate
    const botY = h - botH;
    g.fillStyle(PALETTE.panelBg, 0.88);
    g.fillRect(0, botY, w, botH);
    g.lineStyle(1.5, PALETTE.panelBorder, 0.85);
    g.lineBetween(0, botY, w, botY);

    // Top-left safe inset (leave 16px margin; extra breathing room on small screens)
    const padX = compact ? 14 : 20;
    const row1Y = portrait ? 10 : 8;
    const row2Y = portrait ? 38 : topH - 22;

    this.hudRoundText.setPosition(padX, row1Y);

    // Phase stepper chips
    const phaseStepW = portrait ? (w - padX * 2) / 4 : compact ? 64 : 112;
    this.hudPhaseTexts.forEach((txt, idx) => {
      const shortLabels = ['PRO I', 'MEIO I', 'MEIO II', 'GAM'];
      const fullLabels = ['1. PROPHASE I', '2. MEIOSIS I', '3. MEIOSIS II', '4. GAMETES'];
      txt.setText(compact || portrait ? shortLabels[idx] : fullLabels[idx]);
      txt.setFontSize(compact || portrait ? '11px' : '12px');
      txt.setPosition(padX + idx * phaseStepW, row2Y);
    });

    // Telemetry gauges (center-right)
    const helpBtn = this.hudContainer.getByName('helpBtn') as Phaser.GameObjects.Text | null;
    const rightEdge = w - padX;
    if (helpBtn) {
      helpBtn.setPosition(rightEdge - helpBtn.width, row1Y);
    }
    const muteX = rightEdge - (helpBtn ? helpBtn.width + 8 : 0) - this.hudMuteBtnText.width;
    this.hudMuteBtnText.setPosition(muteX, row1Y);

    if (portrait) {
      this.hudScoreText.setPosition(w * 0.44, row1Y);
      this.hudComboText.setPosition(w * 0.44, row1Y + 16);
      this.hudViabilityText.setPosition(padX, topH - 18).setFontSize('11px');
      this.hudHeatText.setPosition(w * 0.37, topH - 18).setFontSize('11px');
      this.hudEnergyText.setPosition(w * 0.69, topH - 18).setFontSize('11px');
    } else {
      const statsCenterX = compact ? w * 0.56 : w * 0.52;
      this.hudViabilityText.setFontSize(compact ? '12px' : '13px');
      this.hudHeatText.setFontSize(compact ? '12px' : '13px');
      this.hudEnergyText.setFontSize(compact ? '12px' : '13px');
      this.hudScoreText.setFontSize(compact ? '13px' : '14px');

      this.hudViabilityText.setPosition(statsCenterX - (compact ? 148 : 185), row1Y + 2);
      this.hudHeatText.setPosition(statsCenterX - (compact ? 22 : 18), row1Y + 2);
      this.hudEnergyText.setPosition(statsCenterX + (compact ? 96 : 138), row1Y + 2);

      this.hudScoreText.setPosition(statsCenterX - (compact ? 148 : 185), row2Y);
      this.hudComboText.setPosition(statsCenterX - (compact ? 22 : 18), row2Y);
    }

    // Bottom Dock: Power-ups + Prompt + Next CTA
    const btnW = compact || portrait ? 92 : 114;
    const btnH = 44;
    const btnGap = compact || portrait ? 8 : 12;

    if (portrait) {
      // Prompt on top row of bottom dock, buttons on bottom row
      this.hudPromptText
        .setFontSize('12px')
        .setOrigin(0.5, 0)
        .setWordWrapWidth(w - padX * 2)
        .setPosition(w / 2, botY + 6);

      const startX = padX + btnW / 2;
      const pY = botY + botH - 28;
      this.powerUpButtons.forEach((btn, i) => {
        btn.container.setPosition(startX + i * (btnW + btnGap), pY);
        btn.container.setSize(btnW, btnH);
        btn.icon.setPosition(-btnW / 2 + 20, 0).setDisplaySize(28, 28);
        btn.labelText.setPosition(-btnW / 2 + 38, -7).setFontSize('10px');
        btn.countText.setPosition(-btnW / 2 + 38, 8).setFontSize('11px');
      });

      const ctaW = Math.max(96, w - padX * 2 - 3 * (btnW + btnGap));
      this.hudNextBtnContainer.setPosition(w - padX - ctaW / 2, pY);
      this.hudNextBtnContainer.setSize(ctaW, btnH);
      this.hudNextBtnText.setFontSize('12px');
    } else {
      const dockMidY = botY + botH / 2;
      const totalPowerW = 3 * btnW + 2 * btnGap;
      const ctaW = compact ? 128 : 164;
      const powerStartX = w - padX - ctaW - 14 - totalPowerW + btnW / 2;
      const promptMaxW = Math.max(120, powerStartX - btnW / 2 - padX - 14);

      this.hudPromptText
        .setFontSize(compact ? '12px' : '14px')
        .setOrigin(0, 0.5)
        .setWordWrapWidth(promptMaxW)
        .setPosition(padX, dockMidY);

      this.powerUpButtons.forEach((btn, i) => {
        btn.container.setPosition(powerStartX + i * (btnW + btnGap), dockMidY);
        btn.container.setSize(btnW, btnH);
        btn.icon.setPosition(-btnW / 2 + 22, 0).setDisplaySize(32, 32);
        btn.labelText.setPosition(-btnW / 2 + 42, -8).setFontSize(compact ? '10px' : '11px');
        btn.countText.setPosition(-btnW / 2 + 42, 8).setFontSize('12px');
      });

      this.hudNextBtnContainer.setPosition(w - padX - ctaW / 2, dockMidY);
      this.hudNextBtnContainer.setSize(ctaW, btnH);
      this.hudNextBtnText.setFontSize(compact ? '13px' : '15px');
    }

    this.refreshHudVisuals();
  }

  private refreshHudVisuals(): void {
    const phaseOrder: MeiosisPhase[] = ['prophase1', 'meiosis1', 'meiosis2', 'gametes'];
    const activeIdx = phaseOrder.indexOf(this.phase);

    this.hudRoundText.setText(
      `SPECIMEN #${this.round}  (${this.pairs.length}n→n)`
    );

    this.hudPhaseTexts.forEach((t, idx) => {
      if (idx === activeIdx) {
        t.setColor('#3CF4FF');
      } else if (idx < activeIdx) {
        t.setColor('#28F5A8');
      } else {
        t.setColor('#5C78A0');
      }
    });

    const viab = Math.max(0, Math.round(this.viability));
    this.hudViabilityText.setText(`VIAB ${viab}%`);
    this.hudViabilityText.setColor(
      viab >= 70 ? '#28F5A8' : viab >= 40 ? '#FFB830' : '#FF465A'
    );

    const tSec = Math.max(0, Math.ceil(this.timeRemaining));
    this.hudHeatText.setText(`${this.heat.toFixed(1)}°C  ${tSec}s`);
    this.hudHeatText.setColor(
      this.enzymeTimer > 0 ? '#28F5A8' : this.heat >= 40.5 ? '#FF465A' : '#FFB830'
    );

    const eng = Math.max(0, Math.round(this.energy));
    this.hudEnergyText.setText(`ENRG ${eng}%`);
    this.hudEnergyText.setColor(eng >= 45 ? '#3CF4FF' : '#FF6B8A');

    this.hudScoreText.setText(`SCORE ${this.score}`);
    if (this.rushTimer > 0) {
      this.hudComboText.setText(`RUSH x${this.combo}!`);
      this.hudComboText.setColor('#E4FF3D');
    } else {
      this.hudComboText.setText(`COMBO x${this.combo}`);
      this.hudComboText.setColor(this.combo >= 3 ? '#FFE066' : '#88B4D6');
    }

    // Power-up buttons
    this.powerUpButtons.forEach((btn) => {
      const count = this.powerUps[btn.type];
      const w = btn.container.width;
      const h = btn.container.height;
      const isActive =
        (btn.type === 'enzyme' && this.enzymeTimer > 0) ||
        (btn.type === 'repair' && this.repairShieldActive);

      btn.countText.setText(isActive ? 'ACTIVE' : `x${count}`);
      btn.countText.setColor(isActive ? '#28F5A8' : count > 0 ? '#FFE066' : '#5A6E8C');
      btn.icon.setAlpha(count > 0 || isActive ? 1 : 0.35);
      btn.labelText.setAlpha(count > 0 || isActive ? 1 : 0.45);

      btn.bg.clear();
      btn.bg.fillStyle(isActive ? 0x103a3f : 0x101c42, 0.95);
      btn.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      btn.bg.lineStyle(
        isActive ? 2 : 1.5,
        isActive ? PALETTE.emerald : count > 0 ? 0x2e6ba8 : 0x1c2b4a,
        0.95
      );
      btn.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    });

    // Primary CTA visibility & copy
    const ctaW = this.hudNextBtnContainer.width;
    const ctaH = this.hudNextBtnContainer.height;
    let ctaEnabled = false;
    let ctaLabel = 'MEIOSIS I →';

    if (this.phase === 'prophase1') {
      ctaEnabled = this.crossoversDone >= 1;
      ctaLabel = this.crossoversDone >= 1 ? 'MEIOSIS I →' : 'SWAP 1+ LOCI';
    } else if (this.phase === 'meiosis1') {
      const allSep = this.pairs.every((p) => p.separated);
      ctaEnabled = allSep;
      ctaLabel = allSep ? 'MEIOSIS II →' : 'SPLIT PAIRS';
    } else if (this.phase === 'meiosis2') {
      const allSplit = this.daughterCells.every((c) => c.chromosomes.every((ch) => ch.splitInM2));
      ctaEnabled = allSplit;
      ctaLabel = allSplit ? 'EVALUATE →' : 'SPLIT SISTERS';
    } else {
      ctaEnabled = true;
      ctaLabel = 'NEXT LAB →';
    }

    this.hudNextBtnText.setText(ctaLabel);
    this.hudNextBtnText.setColor(ctaEnabled ? '#071124' : '#6A83A8');
    this.hudNextBtnBg.clear();
    this.hudNextBtnBg.fillStyle(ctaEnabled ? PALETTE.maternal : 0x14224a, 0.95);
    this.hudNextBtnBg.fillRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 9);
    this.hudNextBtnBg.lineStyle(1.5, ctaEnabled ? 0xffffff : 0x28406e, 0.8);
    this.hudNextBtnBg.strokeRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 9);

    // Contextual action prompt (device-aware)
    const verb = this.isCoarsePointer ? 'Tap/drag' : 'Click/drag';
    if (this.phase === 'prophase1') {
      this.hudPromptText.setText(
        `${verb} glowing bridge bands to swap alleles (Crossing Over). Tap cosmic rays to zap!`
      );
    } else if (this.phase === 'meiosis1') {
      this.hudPromptText.setText(
        `FLIP pairs for Independent Assortment, then SPLIT on the green ring!`
      );
    } else if (this.phase === 'meiosis2') {
      this.hudPromptText.setText(
        `${verb} each chromosome's green ring to split sister chromatids into 4 haploid (n) gametes.`
      );
    } else {
      this.hudPromptText.setText('Four gametes sequenced! Review genetic uniqueness & ploidy.');
    }
  }

  // ---------------------------------------------------------------------------
  // Alert Banner (Nondisjunction / Mutation / Rush)
  // ---------------------------------------------------------------------------

  private buildAlertBanner(): void {
    this.alertContainer = this.add.container(0, 0).setDepth(95).setVisible(false);
    this.alertBg = this.add.graphics();
    this.alertText = this.add
      .text(0, -8, '', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(0.5);
    this.alertSubText = this.add
      .text(0, 12, '', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '12px',
        color: '#FFE6EC',
      })
      .setOrigin(0.5);
    this.alertContainer.add([this.alertBg, this.alertText, this.alertSubText]);
  }

  private layoutAlertBanner(): void {
    this.alertContainer.setPosition(this.layout.w / 2, this.layout.topH + 34);
  }

  private showBanner(title: string, subtitle: string, color: number, duration = 2.6): void {
    this.alertText.setText(title);
    this.alertSubText.setText(subtitle);
    const bw = Math.min(this.layout.w - 32, Math.max(320, Math.max(this.alertText.width, this.alertSubText.width) + 44));
    const bh = 52;
    this.alertBg.clear();
    this.alertBg.fillStyle(0x0b122b, 0.94);
    this.alertBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.alertBg.lineStyle(2, color, 0.95);
    this.alertBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.alertText.setColor(color === PALETTE.danger ? '#FF6B7D' : color === PALETTE.mutation ? '#E4FF3D' : '#3CF4FF');
    this.alertContainer.setVisible(true);
    this.alertTimer = duration;
  }

  // ---------------------------------------------------------------------------
  // Title Overlay (Rendered over live animated fluorescence chromosomes)
  // ---------------------------------------------------------------------------

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(100);
    this.rebuildTitleContent();
  }

  private rebuildTitleContent(): void {
    if (!this.titleContainer) return;
    this.titleContainer.removeAll(true);

    const { w, h, compact, portrait } = this.layout;
    const cx = w / 2;
    const cy = h / 2;

    // Subtle dark-indigo framing vignette plate so title text has razor-sharp contrast
    const cardW = Math.min(w - 32, portrait ? 360 : 620);
    const cardH = Math.min(h - 32, portrait ? 440 : 350);

    const panel = this.add.graphics();
    panel.fillStyle(0x070e26, 0.82);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    panel.lineStyle(2, PALETTE.maternal, 0.65);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    panel.lineStyle(1, PALETTE.paternal, 0.4);
    panel.strokeRoundedRect(cx - cardW / 2 + 5, cy - cardH / 2 + 5, cardW - 10, cardH - 10, 12);
    this.titleContainer.add(panel);

    const badge = this.add
      .text(cx, cy - cardH / 2 + 28, 'CONSERVATION GENETICS LAB  •  HS BIOLOGY', {
        fontFamily: "'Space Mono', monospace",
        fontSize: compact ? '11px' : '12px',
        fontStyle: 'bold',
        color: '#3CF4FF',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(cx, cy - cardH / 2 + 68, 'MEIOSIS GENE SHUFFLE', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait ? '28px' : compact ? '34px' : '42px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(0.5);
    title.setShadow(0, 0, '#22F0FF', 12, false, true);

    const subtitle = this.add
      .text(
        cx,
        cy - cardH / 2 + (portrait ? 118 : 112),
        'Cross over homologous chromosomes, assort pairs independently,\nand split sister chromatids into 4 unique haploid (n) gametes.',
        {
          fontFamily: "'Chakra Petch', sans-serif",
          fontSize: portrait ? '13px' : '15px',
          color: '#B8D8F4',
          align: 'center',
          wordWrap: { width: cardW - 44 },
        }
      )
      .setOrigin(0.5);

    // Mini visual legend: Maternal Cyan vs Paternal Magenta vs Mutation Gold
    const legendY = cy + (portrait ? 4 : -4);
    const legendText = this.add
      .text(
        cx,
        legendY,
        'CYAN: Maternal   •   MAGENTA: Paternal   •   GOLD: Rare Mutation',
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: portrait ? '10px' : '12px',
          fontStyle: 'bold',
          color: '#D8F3FF',
        }
      )
      .setOrigin(0.5);

    // Species reserve badges row
    const badgeRowY = cy + (portrait ? 66 : 48);
    const badgeSpacing = portrait ? 68 : 88;
    const startBX = cx - badgeSpacing * 1.5;
    SPECIES_MILESTONES.forEach((sp, i) => {
      const unlocked = this.saveData.unlockedSpeciesIds.includes(sp.id);
      const bx = startBX + i * badgeSpacing;
      const img = this.add
        .image(bx, badgeRowY, 'species_badges', sp.badgeFrame)
        .setDisplaySize(portrait ? 44 : 52, portrait ? 44 : 52)
        .setAlpha(unlocked ? 1 : 0.28);
      const lbl = this.add
        .text(bx, badgeRowY + (portrait ? 30 : 34), sp.name.split(' ')[0], {
          fontFamily: "'Chakra Petch', sans-serif",
          fontSize: '11px',
          color: unlocked ? '#3CF4FF' : '#587094',
        })
        .setOrigin(0.5);
      this.titleContainer.add([img, lbl]);
    });

    // Primary START LAB CTA button
    const btnY = cy + cardH / 2 - 46;
    const btnW = 220;
    const btnH = 50;
    const btn = this.add.container(cx, btnY);
    const btnGfx = this.add.graphics();
    btnGfx.fillStyle(PALETTE.maternal, 1);
    btnGfx.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
    btnGfx.lineStyle(2, 0xffffff, 0.85);
    btnGfx.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);

    const btnLabel = this.add
      .text(0, 0, 'START LAB', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#061124',
      })
      .setOrigin(0.5);

    btn.add([btnGfx, btnLabel]);
    btn.setSize(btnW, btnH);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      this.startNewRun();
    });

    const bestText = this.add
      .text(
        cx,
        btnY + 34,
        this.saveData.highScore > 0
          ? `BEST SCORE: ${this.saveData.highScore}  •  RESERVE: ${this.saveData.conservationPoints} CP`
          : 'TAP START LAB OR PRESS SPACE TO BEGIN',
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: '11px',
          color: '#7EA5C9',
        }
      )
      .setOrigin(0.5);

    this.titleContainer.add([badge, title, subtitle, legendText, btn, bestText]);
    this.titleContainer.setVisible(this.screen === 'title');
  }

  // ---------------------------------------------------------------------------
  // Help / Biology Reference Modal
  // ---------------------------------------------------------------------------

  private buildHelpModal(): void {
    this.helpContainer = this.add.container(0, 0).setDepth(140).setVisible(false);
    this.rebuildHelpContent();
  }

  private rebuildHelpContent(): void {
    if (!this.helpContainer) return;
    this.helpContainer.removeAll(true);
    const { w, h, portrait } = this.layout;
    const cx = w / 2;
    const cy = h / 2;
    const cardW = Math.min(w - 32, 560);
    const cardH = Math.min(h - 40, portrait ? 460 : 390);

    const dim = this.add
      .rectangle(cx, cy, w, h, 0x040712, 0.72)
      .setInteractive()
      .on('pointerdown', () => this.toggleHelp(false));

    const panel = this.add.graphics();
    panel.fillStyle(0x0b1434, 0.98);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
    panel.lineStyle(2, PALETTE.maternal, 0.85);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);

    const header = this.add
      .text(cx, cy - cardH / 2 + 28, 'MEIOSIS LAB PROTOCOL', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#3CF4FF',
      })
      .setOrigin(0.5);

    const bodyText = [
      '1. PROPHASE I (Crossing Over): Click/tap glowing bridges between',
      '   maternal (cyan) & paternal (magenta) inner chromatids to swap alleles.',
      '   Chain swaps for Combo Rush & rare gold Spontaneous Mutations!',
      '',
      '2. MEIOSIS I (Independent Assortment): Click FLIP to orient pairs,',
      '   then click/drag SPLIT while the target ring is GREEN. Mis-timed',
      '   splits cause Nondisjunction (Trisomy n+1 / Monosomy n-1).',
      '',
      '3. MEIOSIS II (Chromatid Split): Split sister chromatids cleanly',
      '   in both daughter cells to yield 4 unique haploid (n) gametes.',
      '',
      'HAZARDS: Rising Heat speeds spindles • Tap Cosmic Rays to zap',
      'TOOLS: [1] Enzyme Slow-Mo • [2] Repair Kit • [3] Gene Splice Beacon',
    ].join('\n');

    const body = this.add
      .text(cx - cardW / 2 + 22, cy - cardH / 2 + 58, bodyText, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait ? '12px' : '13px',
        color: '#D6ECFF',
        lineSpacing: 4,
        wordWrap: { width: cardW - 44 },
      })
      .setOrigin(0, 0);

    const closeBtn = this.add
      .text(cx, cy + cardH / 2 - 30, 'RESUME LAB', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#071124',
        backgroundColor: '#22F0FF',
        padding: { x: 22, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', (p: Phaser.Input.Pointer) => {
        p.event?.stopPropagation();
        labAudio.playClick();
        this.toggleHelp(false);
      });

    this.helpContainer.add([dim, panel, header, body, closeBtn]);
    this.helpContainer.setVisible(this.helpVisible);
  }

  private toggleHelp(force?: boolean): void {
    this.helpVisible = force !== undefined ? force : !this.helpVisible;
    this.helpContainer.setVisible(this.helpVisible);
  }

  // ---------------------------------------------------------------------------
  // Game Flow: Start, Rounds, Phases
  // ---------------------------------------------------------------------------

  public startNewRun(): void {
    void labAudio.unlockAndStart();
    labAudio.playClick();

    this.screen = 'playing';
    this.round = 1;
    this.score = 0;
    this.viability = 100;
    this.energy = 100;
    this.combo = 1;
    this.comboTimer = 0;
    this.rushTimer = 0;
    this.enzymeTimer = 0;
    this.repairShieldActive = false;
    this.nondisjunctionCount = 0;
    this.powerUps = { enzyme: 2, repair: 2, beacon: 2 };

    this.titleContainer.setVisible(false);
    this.gameOverContainer.setVisible(false);
    this.evaluationContainer.setVisible(false);
    this.hudContainer.setVisible(true);

    this.startRound(1);
  }

  private startRound(roundNum: number): void {
    this.round = roundNum;
    this.phase = 'prophase1';
    this.crossoversDone = 0;
    this.lastEvaluation = null;
    this.clearCosmicRays();

    // Scale complexity smoothly: Round 1 = 2 pairs, Round 2+ = 3 pairs
    const pairCount = roundNum === 1 ? 2 : 3;
    this.pairs = createHomologousPairs(pairCount, roundNum);
    this.daughterCells = createEmptyDaughterCells();

    // Thermal stress & timer scale gently per round
    this.heat = 37.0 + Math.min(2.2, (roundNum - 1) * 0.45);
    this.maxTime = Math.max(48, 78 - (roundNum - 1) * 4);
    this.timeRemaining = this.maxTime;
    this.energy = Math.min(this.maxEnergy, Math.max(this.energy, 75) + 25);
    this.raySpawnTimer = Math.max(2.0, 4.2 - roundNum * 0.35);

    // Refill 1 power-up each new round after round 1
    if (roundNum > 1) {
      this.powerUps.enzyme = Math.min(4, this.powerUps.enzyme + 1);
      this.powerUps.repair = Math.min(4, this.powerUps.repair + 1);
      this.powerUps.beacon = Math.min(4, this.powerUps.beacon + 1);
    }

    this.evaluationContainer.setVisible(false);
    this.gameOverContainer.setVisible(false);
    this.refreshHudVisuals();
    this.showBanner(
      `SPECIMEN #${roundNum} — PROPHASE I`,
      'Swap alleles between homologous pairs to build genetic diversity!',
      PALETTE.maternal,
      2.4
    );
  }

  public advancePhase(): void {
    if (this.screen !== 'playing') return;

    if (this.phase === 'prophase1') {
      if (this.crossoversDone < 1) {
        this.showBanner(
          'CROSSING OVER REQUIRED',
          'Swap at least 1 allele bridge before entering Meiosis I!',
          PALETTE.amber,
          2.0
        );
        labAudio.playError();
        return;
      }
      labAudio.playClick();
      this.phase = 'meiosis1';
      this.daughterCells = createEmptyDaughterCells();
      this.refreshHudVisuals();
      this.showBanner(
        'MEIOSIS I — METAPHASE & ANAPHASE I',
        'FLIP pairs to assort independently, then SPLIT on the green ring!',
        PALETTE.maternal,
        2.6
      );
    } else if (this.phase === 'meiosis1') {
      if (!this.pairs.every((p) => p.separated)) {
        this.showBanner(
          'SEPARATE ALL PAIRS',
          'Split every homologous pair before entering Meiosis II.',
          PALETTE.amber,
          1.8
        );
        return;
      }
      labAudio.playClick();
      this.phase = 'meiosis2';
      this.refreshHudVisuals();
      this.showBanner(
        'MEIOSIS II — SISTER CHROMATID SPLIT',
        'Split sister chromatids in both daughter cells to produce 4 haploid gametes!',
        PALETTE.emerald,
        2.6
      );
    } else if (this.phase === 'meiosis2') {
      const allSplit = this.daughterCells.every((c) => c.chromosomes.every((ch) => ch.splitInM2));
      if (!allSplit) {
        this.showBanner(
          'SPLIT ALL CHROMATIDS',
          'Finish splitting sister chromatids in both daughter cells.',
          PALETTE.amber,
          1.8
        );
        return;
      }
      this.enterGametesEvaluation();
    } else if (this.phase === 'gametes') {
      labAudio.playClick();
      this.startRound(this.round + 1);
    }
  }

  private enterGametesEvaluation(): void {
    this.phase = 'gametes';
    this.alertTimer = 0;
    this.alertContainer.setVisible(false);
    this.clearCosmicRays();

    const summary = evaluateGametes(
      this.daughterCells,
      this.pairs.length,
      this.saveData.conservationPoints,
      this.saveData.unlockedSpeciesIds,
      this.viability,
      this.combo
    );
    this.lastEvaluation = summary;

    this.score += summary.roundScore;
    this.saveData.conservationPoints += summary.conservationEarned;
    this.saveData.totalGametesProduced += summary.haploidCount;

    if (summary.newlyUnlockedSpecies) {
      this.saveData.unlockedSpeciesIds.push(summary.newlyUnlockedSpecies.id);
    }

    this.persistProgress();
    labAudio.playVictory();
    this.refreshHudVisuals();
    this.showEvaluationOverlay(summary);
  }

  private triggerGameOver(reason: string): void {
    if (this.screen === 'gameover') return;
    this.screen = 'gameover';
    this.alertTimer = 0;
    this.alertContainer.setVisible(false);
    this.clearCosmicRays();
    this.persistProgress();
    labAudio.playError();
    this.showGameOverOverlay(reason);
  }

  // ---------------------------------------------------------------------------
  // Core Mechanics Actions (Also exposed to window.game)
  // ---------------------------------------------------------------------------

  public triggerCrossover(pairIndex: number, locusIndex: number): boolean {
    if (this.screen !== 'playing' || this.phase !== 'prophase1') return false;
    const pair = this.pairs[pairIndex];
    if (!pair) return false;

    const mutChance = this.rushTimer > 0 ? 0.28 : 0.14;
    const outcome = performCrossingOver(pair, locusIndex, mutChance);
    if (!outcome.swapped) return false;

    this.crossoversDone += 1;
    this.combo = Math.min(4, this.combo + 1);
    this.comboTimer = 5.5;

    const rushMult = this.rushTimer > 0 ? 1.5 : 1.0;
    const pts = Math.round(outcome.diversityGain * this.combo * rushMult);
    this.score += pts;

    if (this.combo >= 3 && this.rushTimer <= 0) {
      this.rushTimer = 6.0;
      this.energy = Math.min(this.maxEnergy, this.energy + 12);
      this.showBanner(
        'GENE-SYNTHESIS RUSH!',
        'Combo x3+ active — 1.5x diversity score & boosted rare mutation rate!',
        PALETTE.mutation,
        2.5
      );
    }

    // Visual & Audio feedback
    const spot = this.hotspots.find(
      (h) => h.kind === 'crossover' && h.pairIndex === pairIndex && h.locusIndex === locusIndex
    );
    const fxX = spot ? spot.x : this.layout.cx;
    const fxY = spot ? spot.y : this.layout.cy;

    if (outcome.mutated) {
      labAudio.playMutation();
      this.spawnBurst(fxX, fxY, PALETTE.mutation, 22);
      this.spawnFloatingText(fxX, fxY - 14, `RARE MUTATION! +${pts}`, '#E4FF3D');
      this.showBanner(
        'SPONTANEOUS MUTATION!',
        `Beneficial rare allele sparked at ${outcome.locusLabel} locus!`,
        PALETTE.mutation,
        2.2
      );
    } else {
      labAudio.playCrossover(this.combo);
      this.spawnBurst(fxX, fxY, PALETTE.maternal, 10);
      this.spawnBurst(fxX, fxY, PALETTE.paternal, 10);
      this.spawnFloatingText(fxX, fxY - 12, `CROSSOVER +${pts}`, '#3CF4FF');
    }

    if (navigator.vibrate) navigator.vibrate(12);
    this.refreshHudVisuals();
    return true;
  }

  public flipPair(pairIndex: number): boolean {
    if (this.screen !== 'playing' || this.phase !== 'meiosis1') return false;
    const pair = this.pairs[pairIndex];
    if (!pair || pair.separated) return false;

    pair.flipped = !pair.flipped;
    labAudio.playFlip();
    this.score += 15;

    const spot = this.hotspots.find((h) => h.kind === 'flip' && h.pairIndex === pairIndex);
    if (spot) {
      this.spawnBurst(spot.x, spot.y, PALETTE.spindle, 8);
      this.spawnFloatingText(spot.x, spot.y - 14, 'ASSORTED!', '#FFE066');
    }
    this.refreshHudVisuals();
    return true;
  }

  public splitPairM1(pairIndex: number, forceClean?: boolean): boolean {
    if (this.screen !== 'playing' || this.phase !== 'meiosis1') return false;
    const pair = this.pairs[pairIndex];
    if (!pair || pair.separated) return false;

    const isAligned = forceClean !== undefined ? forceClean : this.isOscAligned(pair.oscPhase);
    let clean = isAligned;

    if (!clean && this.repairShieldActive) {
      clean = true;
      this.repairShieldActive = false;
      this.showBanner(
        'REPAIR SHIELD SAVED SPLIT!',
        'Cellular Repair Kit prevented Meiosis I nondisjunction!',
        PALETTE.emerald,
        2.0
      );
    }

    const { errorSide } = separatePairMeiosisI(pair, this.daughterCells, clean);
    const spot = this.hotspots.find((h) => h.kind === 'splitM1' && h.pairIndex === pairIndex);
    const fxX = spot ? spot.x : this.layout.cx;
    const fxY = spot ? spot.y : this.layout.cy;

    if (clean) {
      labAudio.playSplit();
      this.combo = Math.min(4, this.combo + 1);
      this.comboTimer = 5.5;
      const pts = 80 * this.combo;
      this.score += pts;
      this.spawnBurst(fxX, fxY, PALETTE.emerald, 18);
      this.spawnFloatingText(fxX, fxY - 12, `CLEAN SPLIT +${pts}`, '#28F5A8');
    } else {
      labAudio.playError();
      this.nondisjunctionCount += 1;
      this.combo = 1;
      this.viability = Math.max(0, this.viability - 22);
      this.energy = Math.max(0, this.energy - 18);
      this.cameras.main.shake(220, 0.008);
      this.spawnBurst(fxX, fxY, PALETTE.danger, 24);
      this.spawnFloatingText(fxX, fxY - 12, 'NONDISJUNCTION!', '#FF465A');
      this.showBanner(
        'NONDISJUNCTION ALERT — TRISOMY (n+1) / MONOSOMY (n-1)',
        `Both homologs pulled ${errorSide?.toUpperCase()}! Use REPAIR KIT [2] to fix!`,
        PALETTE.danger,
        3.2
      );
    }

    if (this.viability <= 0) {
      this.triggerGameOver('Cell viability dropped to 0% due to nondisjunction errors.');
      return true;
    }
    if (this.energy <= 0) {
      this.triggerGameOver('Cellular fatigue depleted all ATP energy reserves.');
      return true;
    }

    // Auto-advance to Meiosis II shortly after all pairs separated cleanly (or let player repair first)
    if (this.pairs.every((p) => p.separated) && !this.pairs.some((p) => p.m1Error)) {
      this.time.delayedCall(650, () => {
        if (this.screen === 'playing' && this.phase === 'meiosis1') {
          this.advancePhase();
        }
      });
    }

    this.refreshHudVisuals();
    return true;
  }

  public splitChromM2(cellIndex: number, chromIndex: number, forceClean?: boolean): boolean {
    if (this.screen !== 'playing' || this.phase !== 'meiosis2') return false;
    const cell = this.daughterCells[cellIndex];
    if (!cell) return false;
    const chrom = cell.chromosomes[chromIndex];
    if (!chrom || chrom.splitInM2) return false;

    const isAligned = forceClean !== undefined ? forceClean : this.isOscAligned(chrom.oscPhase);
    let clean = isAligned;

    if (!clean && this.repairShieldActive) {
      clean = true;
      this.repairShieldActive = false;
      this.showBanner(
        'REPAIR SHIELD SAVED SPLIT!',
        'Cellular Repair Kit prevented Meiosis II nondisjunction!',
        PALETTE.emerald,
        2.0
      );
    }

    const { error } = splitChromatidMeiosisII(cell, chromIndex, clean);
    const spot = this.hotspots.find(
      (h) => h.kind === 'splitM2' && h.cellIndex === cellIndex && h.chromIndex === chromIndex
    );
    const fxX = spot ? spot.x : this.layout.cx;
    const fxY = spot ? spot.y : this.layout.cy;

    if (!error) {
      labAudio.playSplit();
      this.combo = Math.min(4, this.combo + 1);
      this.comboTimer = 5.5;
      const pts = 70 * this.combo;
      this.score += pts;
      this.spawnBurst(fxX, fxY, PALETTE.emerald, 16);
      this.spawnFloatingText(fxX, fxY - 12, `HAPLOID SPLIT +${pts}`, '#28F5A8');
    } else {
      labAudio.playError();
      this.nondisjunctionCount += 1;
      this.combo = 1;
      this.viability = Math.max(0, this.viability - 20);
      this.energy = Math.max(0, this.energy - 16);
      this.cameras.main.shake(220, 0.008);
      this.spawnBurst(fxX, fxY, PALETTE.danger, 22);
      this.spawnFloatingText(fxX, fxY - 12, 'M2 NONDISJUNCTION!', '#FF465A');
      this.showBanner(
        'MEIOSIS II NONDISJUNCTION — ANEUPLOID GAMETES!',
        'Sister chromatids failed to separate! Use REPAIR KIT [2] before evaluation!',
        PALETTE.danger,
        3.2
      );
    }

    if (this.viability <= 0) {
      this.triggerGameOver('Cell viability dropped to 0% during Meiosis II.');
      return true;
    }
    if (this.energy <= 0) {
      this.triggerGameOver('Cellular fatigue depleted all ATP energy reserves.');
      return true;
    }

    const allSplit = this.daughterCells.every((c) => c.chromosomes.every((ch) => ch.splitInM2));
    const anyError = this.daughterCells.some((c) => c.chromosomes.some((ch) => ch.m2Error));
    if (allSplit && !anyError) {
      this.time.delayedCall(650, () => {
        if (this.screen === 'playing' && this.phase === 'meiosis2') {
          this.enterGametesEvaluation();
        }
      });
    }

    this.refreshHudVisuals();
    return true;
  }

  public usePowerUp(type: PowerUpType): boolean {
    if (this.screen !== 'playing' || this.phase === 'gametes') return false;
    if (this.powerUps[type] <= 0) {
      labAudio.playError();
      return false;
    }

    if (type === 'enzyme') {
      this.powerUps.enzyme -= 1;
      this.enzymeTimer = 6.5;
      labAudio.playPowerup();
      this.spawnBurst(this.layout.cx, this.layout.cy, PALETTE.emerald, 24);
      this.showBanner(
        'ENZYME BOOST ACTIVE (6.5s)',
        'Slowdown field stabilizes spindles, heat timer & cosmic rays!',
        PALETTE.emerald,
        2.4
      );
      this.refreshHudVisuals();
      return true;
    }

    if (type === 'repair') {
      // Fix an existing Meiosis I or II nondisjunction error immediately, OR activate shield for next split
      let fixed = false;
      if (this.phase === 'meiosis1') {
        fixed = repairMeiosisIError(this.pairs, this.daughterCells) !== null;
      } else if (this.phase === 'meiosis2') {
        fixed = repairMeiosisIIError(this.daughterCells);
      }

      this.powerUps.repair -= 1;
      labAudio.playPowerup();

      if (fixed) {
        this.viability = Math.min(100, this.viability + 20);
        this.energy = Math.min(this.maxEnergy, this.energy + 12);
        this.spawnBurst(this.layout.cx, this.layout.cy, PALETTE.maternal, 26);
        this.showBanner(
          'CELLULAR REPAIR COMPLETE!',
          'Trisomy/Monosomy corrected — +20% Viability restored!',
          PALETTE.emerald,
          2.4
        );
      } else {
        this.repairShieldActive = true;
        this.viability = Math.min(100, this.viability + 10);
        this.spawnBurst(this.layout.cx, this.layout.cy, PALETTE.maternal, 18);
        this.showBanner(
          'REPAIR SHIELD ARMED',
          'Next chromatid split is protected against nondisjunction (+10% Viab).',
          PALETTE.maternal,
          2.2
        );
      }
      this.refreshHudVisuals();
      return true;
    }

    if (type === 'beacon') {
      this.powerUps.beacon -= 1;
      labAudio.playPowerup();

      if (this.phase === 'prophase1') {
        // Pick the pair with fewest crossovers and an uncrossed locus
        const targetPairIdx = this.pairs.reduce(
          (best, p, i) => (p.crossovers < this.pairs[best].crossovers ? i : best),
          0
        );
        const pair = this.pairs[targetPairIdx];
        const locusIdx = pair.crossedLoci.findIndex((c) => !c);
        const finalLocus = locusIdx >= 0 ? locusIdx : Math.floor(Math.random() * 4);
        this.triggerCrossover(targetPairIdx, finalLocus);
        this.showBanner(
          'GENE SPLICE BEACON FIRED!',
          `Forced optimal chiasma recombination on ${pair.name}!`,
          PALETTE.paternal,
          2.2
        );
      } else if (this.phase === 'meiosis1') {
        const nextIdx = this.pairs.findIndex((p) => !p.separated);
        if (nextIdx >= 0) {
          this.splitPairM1(nextIdx, true);
        }
      } else if (this.phase === 'meiosis2') {
        for (let ci = 0; ci < this.daughterCells.length; ci++) {
          const idx = this.daughterCells[ci].chromosomes.findIndex((ch) => !ch.splitInM2);
          if (idx >= 0) {
            this.splitChromM2(ci, idx, true);
            break;
          }
        }
      }
      this.refreshHudVisuals();
      return true;
    }

    return false;
  }

  private isOscAligned(phaseRad: number): boolean {
    // Generous, readable clean alignment zone (sin(phase) >= -0.35 -> ~61% of cycle, 85% with Enzyme Boost)
    const threshold = this.enzymeTimer > 0 ? -0.75 : -0.32;
    return Math.sin(phaseRad) >= threshold;
  }

  // ---------------------------------------------------------------------------
  // Cosmic Ray Radiation Drift Hazard
  // ---------------------------------------------------------------------------

  private spawnCosmicRay(): void {
    const { w, h, topH, botH, cx, cy } = this.layout;
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -24 : w + 24;
    const startY = Phaser.Math.Between(topH + 40, h - botH - 40);
    const angle = Math.atan2(cy - startY + Phaser.Math.Between(-90, 90), cx - startX);
    const speed = 58 + this.round * 10;

    const sprite = this.add
      .image(startX, startY, 'cosmic_ray')
      .setDisplaySize(54 * this.layout.scale, 54 * this.layout.scale)
      .setDepth(55)
      .setInteractive({ useHandCursor: true });

    const ray: CosmicRayHazard = {
      id: this.nextRayId++,
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 26 * this.layout.scale,
      active: true,
      sprite,
    };

    sprite.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      this.neutralizeCosmicRay(ray);
    });

    this.cosmicRays.push(ray);
  }

  private neutralizeCosmicRay(ray: CosmicRayHazard): void {
    if (!ray.active) return;
    ray.active = false;
    labAudio.playRayClear();
    this.score += 35;
    this.spawnBurst(ray.x, ray.y, 0xb366ff, 14);
    this.spawnFloatingText(ray.x, ray.y - 10, 'RAY ZAPPED +35', '#D699FF');
    ray.sprite?.destroy();
    this.cosmicRays = this.cosmicRays.filter((r) => r.active);
    this.refreshHudVisuals();
  }

  private clearCosmicRays(): void {
    for (const r of this.cosmicRays) {
      r.sprite?.destroy();
    }
    this.cosmicRays = [];
  }

  // ---------------------------------------------------------------------------
  // Input (Mouse Click/Drag, Touch Tap/Drag, Keyboard, Hardware Gamepad)
  // ---------------------------------------------------------------------------

  private setupInput(): void {
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.helpVisible) return;
      const hit = this.findHotspotAt(p.x, p.y);
      this.hoveredHotspotId = hit ? hit.id : null;

      // Support drag-across crossing over in Prophase I and drag-to-split in Meiosis I/II
      if (p.isDown && this.draggingHotspot) {
        const dist = Math.hypot(p.x - this.dragStartX, p.y - this.dragStartY);
        if (dist > 22) {
          const spot = this.draggingHotspot;
          this.draggingHotspot = null;
          this.activateHotspot(spot);
        }
      }
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      void labAudio.unlockAndStart();
      if (this.screen === 'title') {
        this.startNewRun();
        return;
      }
      if (this.screen !== 'playing' || this.helpVisible) return;

      const hit = this.findHotspotAt(p.x, p.y);
      if (hit) {
        this.draggingHotspot = hit;
        this.dragStartX = p.x;
        this.dragStartY = p.y;
      }
    });

    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.helpVisible) {
        this.draggingHotspot = null;
        return;
      }
      if (this.draggingHotspot) {
        const spot = this.draggingHotspot;
        this.draggingHotspot = null;
        const stillNear = Math.hypot(p.x - spot.x, p.y - spot.y) < Math.max(spot.w, spot.h) * 1.1;
        if (stillNear) {
          this.activateHotspot(spot);
        }
      }
    });

    // Keyboard controls
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        void labAudio.unlockAndStart();
        if (this.screen === 'title') {
          this.startNewRun();
        } else if (this.screen === 'gameover') {
          this.startNewRun();
        } else if (this.helpVisible) {
          this.toggleHelp(false);
        } else if (this.phase === 'gametes') {
          this.advancePhase();
        } else if (this.phase === 'prophase1' && this.crossoversDone >= 1) {
          this.advancePhase();
        }
      } else if (ev.key === '1') {
        this.usePowerUp('enzyme');
      } else if (ev.key === '2') {
        this.usePowerUp('repair');
      } else if (ev.key === '3') {
        this.usePowerUp('beacon');
      } else if (ev.key === 'm' || ev.key === 'M') {
        const muted = labAudio.toggleMute();
        this.hudMuteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
      } else if (ev.key === 'h' || ev.key === 'H' || ev.key === '?') {
        if (this.screen === 'playing') this.toggleHelp();
      }
    });
  }

  private findHotspotAt(x: number, y: number): InteractiveHotspot | null {
    for (let i = this.hotspots.length - 1; i >= 0; i--) {
      const h = this.hotspots[i];
      if (Math.abs(x - h.x) <= h.w / 2 && Math.abs(y - h.y) <= h.h / 2) {
        return h;
      }
    }
    return null;
  }

  private activateHotspot(spot: InteractiveHotspot): void {
    if (spot.kind === 'crossover' && spot.locusIndex !== undefined) {
      this.triggerCrossover(spot.pairIndex, spot.locusIndex);
    } else if (spot.kind === 'flip') {
      this.flipPair(spot.pairIndex);
    } else if (spot.kind === 'splitM1') {
      this.splitPairM1(spot.pairIndex);
    } else if (
      spot.kind === 'splitM2' &&
      spot.cellIndex !== undefined &&
      spot.chromIndex !== undefined
    ) {
      this.splitChromM2(spot.cellIndex, spot.chromIndex);
    }
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed) {
        this.gamepadCooldown = 0.25;
        if (this.screen === 'title' || this.screen === 'gameover') {
          this.startNewRun();
        } else if (this.phase === 'prophase1') {
          const pIdx = this.crossoversDone % this.pairs.length;
          const lIdx = this.crossoversDone % 4;
          this.triggerCrossover(pIdx, lIdx);
        } else if (this.phase === 'meiosis1') {
          const next = this.pairs.findIndex((p) => !p.separated);
          if (next >= 0) this.splitPairM1(next);
          else this.advancePhase();
        } else if (this.phase === 'meiosis2') {
          let acted = false;
          for (let ci = 0; ci < this.daughterCells.length && !acted; ci++) {
            const idx = this.daughterCells[ci].chromosomes.findIndex((c) => !c.splitInM2);
            if (idx >= 0) {
              this.splitChromM2(ci, idx);
              acted = true;
            }
          }
          if (!acted) this.advancePhase();
        } else {
          this.advancePhase();
        }
        break;
      }
      if (pad.buttons[2]?.pressed && this.screen === 'playing') {
        this.gamepadCooldown = 0.3;
        this.usePowerUp('enzyme');
        break;
      }
      if (pad.buttons[3]?.pressed && this.screen === 'playing') {
        this.gamepadCooldown = 0.3;
        this.usePowerUp('repair');
        break;
      }
      if (pad.buttons[1]?.pressed && this.screen === 'playing') {
        this.gamepadCooldown = 0.3;
        this.advancePhase();
        break;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Main Simulation & Rendering Loop
  // ---------------------------------------------------------------------------

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.isPaused) return;
    this.animClock += dt;
    this.pollHardwareGamepad(dt);

    // Update banner timeout
    if (this.alertTimer > 0) {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) {
        this.alertContainer.setVisible(false);
      }
    }

    // Update particles & floating texts
    this.updateEffects(dt);

    if (this.screen === 'playing' && !this.helpVisible && this.phase !== 'gametes') {
      const slowMult = this.enzymeTimer > 0 ? 0.38 : 1.0;

      if (this.enzymeTimer > 0) {
        this.enzymeTimer = Math.max(0, this.enzymeTimer - dt);
      }
      if (this.rushTimer > 0) {
        this.rushTimer = Math.max(0, this.rushTimer - dt);
      }
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 1;
        }
      }

      // Thermal stress: incubation heat rises gently, speeding timer & spindles
      const heatRate = (0.045 + this.round * 0.012) * slowMult;
      this.heat = Math.min(42.5, this.heat + heatRate * dt);
      const thermalSpeedMult = 1 + Math.max(0, this.heat - 37.0) * 0.14;

      this.timeRemaining = Math.max(0, this.timeRemaining - dt * thermalSpeedMult * slowMult);
      if (this.timeRemaining <= 0) {
        this.triggerGameOver('Thermal stress overheated the incubation slide before meiosis completed.');
      }

      // Oscillate spindle timing phases
      for (const pair of this.pairs) {
        if (!pair.separated) {
          pair.oscPhase += dt * pair.oscSpeed * thermalSpeedMult * slowMult;
        }
      }
      for (const cell of this.daughterCells) {
        for (const chrom of cell.chromosomes) {
          if (!chrom.splitInM2) {
            chrom.oscPhase += dt * (1.7 + this.round * 0.15) * thermalSpeedMult * slowMult;
          }
        }
      }

      // Radiation Drift (Cosmic Rays) during Prophase I & Meiosis I
      if (this.phase === 'prophase1' || this.phase === 'meiosis1') {
        this.raySpawnTimer -= dt * slowMult;
        if (this.raySpawnTimer <= 0 && this.cosmicRays.length < 2 + Math.min(2, this.round)) {
          this.spawnCosmicRay();
          this.raySpawnTimer = Math.max(2.6, 5.2 - this.round * 0.45);
        }
      }

      for (const ray of this.cosmicRays) {
        if (!ray.active) continue;
        ray.x += ray.vx * dt * slowMult;
        ray.y += ray.vy * dt * slowMult;
        if (ray.sprite) {
          ray.sprite.setPosition(ray.x, ray.y);
          ray.sprite.rotation += dt * 2.2 * slowMult;
        }

        // Check collision with central cell zone
        const distToCenter = Math.hypot(ray.x - this.layout.cx, ray.y - this.layout.cy);
        if (distToCenter < 92 * this.layout.scale) {
          ray.active = false;
          ray.sprite?.destroy();
          this.handleCosmicRayImpact(ray.x, ray.y);
        } else if (
          ray.x < -80 ||
          ray.x > this.layout.w + 80 ||
          ray.y < -80 ||
          ray.y > this.layout.h + 80
        ) {
          ray.active = false;
          ray.sprite?.destroy();
        }
      }
      this.cosmicRays = this.cosmicRays.filter((r) => r.active);

      this.refreshHudVisuals();
    }

    // Render active fluorescence microscope scene
    this.renderMicroscopeStage();
  }

  private handleCosmicRayImpact(x: number, y: number): void {
    labAudio.playError();
    this.energy = Math.max(0, this.energy - 10);
    this.viability = Math.max(0, this.viability - 6);
    this.spawnBurst(x, y, 0xff7733, 18);

    if (this.phase === 'prophase1' && this.pairs.length > 0) {
      const targetPair = this.pairs[Math.floor(Math.random() * this.pairs.length)];
      const res = scrambleLocusByRadiation(targetPair);
      this.spawnFloatingText(x, y - 12, `SCRAMBLED ${res.trait}!`, '#FF944D');
      this.showBanner(
        'RADIATION DRIFT IMPACT!',
        `Cosmic ray scrambled ${res.trait} allele (-10% Energy). Tap rays to zap!`,
        PALETTE.amber,
        2.2
      );
    } else {
      this.spawnFloatingText(x, y - 12, 'RADIATION HIT -10% ENRG', '#FF944D');
    }

    if (this.energy <= 0) {
      this.triggerGameOver('Radiation drift & cellular fatigue drained all ATP reserves.');
    }
  }

  // ---------------------------------------------------------------------------
  // Stage Rendering per Phase
  // ---------------------------------------------------------------------------

  private resetWorldLabels(): void {
    for (let i = 0; i < this.worldLabelCount; i++) {
      this.worldLabelPool[i].setVisible(false);
    }
    this.worldLabelCount = 0;
  }

  private placeWorldLabel(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize = 12,
    bold = true,
    bg?: string
  ): Phaser.GameObjects.Text {
    let lbl: Phaser.GameObjects.Text;
    if (this.worldLabelCount < this.worldLabelPool.length) {
      lbl = this.worldLabelPool[this.worldLabelCount];
    } else {
      lbl = this.add
        .text(0, 0, '', {
          fontFamily: "'Space Mono', monospace",
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5)
        .setDepth(32);
      this.worldLabelPool.push(lbl);
    }
    this.worldLabelCount++;
    lbl
      .setPosition(x, y)
      .setText(text)
      .setColor(color)
      .setFontSize(`${fontSize}px`)
      .setFontStyle(bold ? 'bold' : 'normal')
      .setBackgroundColor(bg ?? '')
      .setPadding(bg ? { x: 6, y: 2 } : { x: 0, y: 0 })
      .setVisible(true);
    return lbl;
  }

  private renderMicroscopeStage(): void {
    const g = this.fieldGfx;
    g.clear();
    this.hotspots = [];
    this.resetWorldLabels();

    for (const c of this.centrosomes) {
      c.setVisible(false);
    }

    if (this.screen === 'title') {
      this.renderTitleBackdrop(g);
      return;
    }

    // Enzyme slowdown field aura
    if (this.enzymeTimer > 0) {
      const pulse = 0.12 + 0.05 * Math.sin(this.animClock * 5);
      g.fillStyle(PALETTE.emerald, pulse);
      g.fillCircle(this.layout.cx, this.layout.cy, Math.min(this.layout.playW, this.layout.playH) * 0.48);
      g.lineStyle(2.5, PALETTE.emerald, 0.55);
      g.strokeCircle(this.layout.cx, this.layout.cy, Math.min(this.layout.playW, this.layout.playH) * 0.48);
    }

    // Gene-Synthesis Rush golden perimeter pulse
    if (this.rushTimer > 0) {
      const pulse = 0.35 + 0.25 * Math.sin(this.animClock * 9);
      g.lineStyle(4, PALETTE.mutation, pulse);
      g.strokeRoundedRect(
        10,
        this.layout.topH + 6,
        this.layout.w - 20,
        this.layout.h - this.layout.topH - this.layout.botH - 12,
        14
      );
    }

    if (this.phase === 'prophase1') {
      this.renderProphase1(g);
    } else if (this.phase === 'meiosis1') {
      this.renderMeiosis1(g);
    } else if (this.phase === 'meiosis2') {
      this.renderMeiosis2(g);
    } else if (this.phase === 'gametes') {
      this.renderGametesStage(g);
    }

    this.renderEffects();
  }

  private renderTitleBackdrop(g: Phaser.GameObjects.Graphics): void {
    const { cx, cy, scale } = this.layout;
    drawCellMembrane(g, cx, cy, 310 * scale, 200 * scale, 0x2299ff, 0.55);

    const drift1 = Math.sin(this.animClock * 1.1) * 14 * scale;
    const drift2 = Math.cos(this.animClock * 0.9) * 14 * scale;

    if (this.titlePairs.length >= 2) {
      drawDuplicatedChromosome(
        g,
        this.titlePairs[0].maternal,
        cx - 190 * scale,
        cy + drift1,
        15 * scale,
        145 * scale,
        24 * scale
      );
      drawDuplicatedChromosome(
        g,
        this.titlePairs[0].paternal,
        cx - 120 * scale,
        cy - drift1,
        15 * scale,
        145 * scale,
        24 * scale
      );
      drawDuplicatedChromosome(
        g,
        this.titlePairs[1].maternal,
        cx + 120 * scale,
        cy + drift2,
        15 * scale,
        145 * scale,
        24 * scale
      );
      drawDuplicatedChromosome(
        g,
        this.titlePairs[1].paternal,
        cx + 190 * scale,
        cy - drift2,
        15 * scale,
        145 * scale,
        24 * scale
      );
    }
  }

  private renderProphase1(g: Phaser.GameObjects.Graphics): void {
    const { cx, cy, scale, playW, playH } = this.layout;
    const rx = Math.min(playW * 0.47, 370 * scale);
    const ry = Math.min(playH * 0.46, 205 * scale);

    drawCellMembrane(g, cx, cy, rx, ry, 0x2a8cff, 0.92);

    // Subtle nuclear envelope dashed ring
    g.lineStyle(1.5, 0x52c7ff, 0.3);
    g.strokeEllipse(cx, cy, rx * 1.72, ry * 1.66);

    const count = this.pairs.length;
    const pairSpan = Math.min(235 * scale, (rx * 1.65) / count);
    const startX = cx - ((count - 1) * pairSpan) / 2;
    const chromW = Math.max(10, 15 * scale);
    const chromH = Math.min(ry * 1.32, 196 * scale);
    const sisterGap = chromW * 1.55;
    const homologGap = chromW * 4.4;

    for (let i = 0; i < count; i++) {
      const pair = this.pairs[i];
      const px = startX + i * pairSpan;
      const py = cy + 6 * scale;

      // Pair header label
      this.placeWorldLabel(
        px,
        py - chromH / 2 - 22 * scale,
        `${pair.name.split(' ')[0]} ${pair.pairId + 1}`,
        '#9BD4FF',
        Math.max(11, Math.round(12 * scale))
      );

      const matX = px - homologGap * 0.5;
      const patX = px + homologGap * 0.5;

      // Determine hovered locus for highlight
      let hotLocus = -1;
      for (let li = 0; li < 4; li++) {
        if (this.hoveredHotspotId === `xo_${i}_${li}`) hotLocus = li;
      }

      const matPts = drawDuplicatedChromosome(
        g,
        pair.maternal,
        matX,
        py,
        chromW,
        chromH,
        sisterGap,
        hotLocus
      );
      const patPts = drawDuplicatedChromosome(
        g,
        pair.paternal,
        patX,
        py,
        chromW,
        chromH,
        sisterGap,
        hotLocus
      );

      // Draw interactive Crossing Over (Chiasma) bridges between inner chromatids
      for (let li = 0; li < 4; li++) {
        const leftPt = matPts.rightLoci[li];
        const rightPt = patPts.leftLoci[li];
        const midX = (leftPt.x + rightPt.x) / 2;
        const midY = (leftPt.y + rightPt.y) / 2;
        const spotId = `xo_${i}_${li}`;
        const isHovered = this.hoveredHotspotId === spotId;
        const crossed = pair.crossedLoci[li];

        const pulse = 0.55 + 0.35 * Math.sin(this.animClock * 4.2 + i + li * 0.9);
        const bridgeColor = crossed ? PALETTE.mutation : isHovered ? 0xffffff : PALETTE.emerald;

        // Glowing X chiasma arc between inner chromatids
        g.lineStyle(isHovered ? 3.2 : 2, bridgeColor, isHovered ? 0.95 : pulse);
        g.beginPath();
        g.moveTo(leftPt.x + chromW * 0.4, leftPt.y - 6 * scale);
        g.lineTo(rightPt.x - chromW * 0.4, rightPt.y + 6 * scale);
        g.moveTo(leftPt.x + chromW * 0.4, leftPt.y + 6 * scale);
        g.lineTo(rightPt.x - chromW * 0.4, rightPt.y - 6 * scale);
        g.strokePath();

        // Central clickable bridge node
        const nodeR = Math.max(9, (isHovered ? 13 : 10.5) * scale);
        g.fillStyle(crossed ? 0x2f3b10 : 0x0b2342, 0.95);
        g.fillCircle(midX, midY, nodeR);
        g.lineStyle(isHovered ? 2.4 : 1.6, bridgeColor, 0.95);
        g.strokeCircle(midX, midY, nodeR);

        // Allele letter inside the node
        const matAllele = pair.maternal.chromatids[1].alleles[li];
        this.placeWorldLabel(
          midX,
          midY,
          matAllele.label,
          matAllele.mutated ? '#E4FF3D' : '#FFFFFF',
          Math.max(10, Math.round(11 * scale))
        );

        this.hotspots.push({
          id: spotId,
          kind: 'crossover',
          x: midX,
          y: midY,
          w: Math.max(44, homologGap * 0.95),
          h: Math.max(38, (chromH / 4) * 0.95),
          pairIndex: i,
          locusIndex: li,
        });
      }
    }
  }

  private renderMeiosis1(g: Phaser.GameObjects.Graphics): void {
    const { cx, cy, scale, playW, playH } = this.layout;
    const rx = Math.min(playW * 0.46, 375 * scale);
    const ry = Math.min(playH * 0.45, 200 * scale);

    drawCellMembrane(g, cx, cy, rx, ry, 0x3898ff, 0.92);

    // Metaphase I Plate (vertical dashed equator)
    drawDashedLine(g, cx, cy - ry + 14, cx, cy + ry - 14, 0x4de6ff, 0.48, 8, 8);
    this.placeWorldLabel(cx, cy - ry - 14, 'METAPHASE I PLATE', '#6CDFFF', Math.max(10, Math.round(11 * scale)));

    // Left and Right Centrosomes (spindle poles)
    const leftPoleX = cx - rx + 34 * scale;
    const rightPoleX = cx + rx - 34 * scale;
    const poleSize = Math.max(40, 62 * scale);

    this.centrosomes[0].setPosition(leftPoleX, cy).setDisplaySize(poleSize, poleSize).setVisible(true);
    this.centrosomes[0].rotation = this.animClock * 0.35;
    this.centrosomes[1].setPosition(rightPoleX, cy).setDisplaySize(poleSize, poleSize).setVisible(true);
    this.centrosomes[1].rotation = -this.animClock * 0.35;

    const count = this.pairs.length;
    const rowStep = Math.min(115 * scale, (ry * 1.62) / count);
    const startY = cy - ((count - 1) * rowStep) / 2;
    const chromW = Math.max(9, 12 * scale);
    const chromH = Math.min(rowStep * 0.72, 78 * scale);
    const sisterGap = chromW * 1.45;

    for (let i = 0; i < count; i++) {
      const pair = this.pairs[i];
      const py = startY + i * rowStep;

      const leftChrom = pair.flipped ? pair.paternal : pair.maternal;
      const rightChrom = pair.flipped ? pair.maternal : pair.paternal;

      if (!pair.separated) {
        const osc = Math.sin(pair.oscPhase);
        const aligned = this.isOscAligned(pair.oscPhase);
        const wobbleX = (1 - Math.abs(osc)) * 8 * scale * Math.cos(pair.oscPhase);
        const pairOffset = 38 * scale;
        const lx = cx - pairOffset + wobbleX;
        const rxPos = cx + pairOffset + wobbleX;

        // Spindle fibers from poles to kinetochores
        drawSpindleFiber(g, leftPoleX, cy, lx, py, aligned ? PALETTE.emerald : PALETTE.amber, 0.65);
        drawSpindleFiber(g, rightPoleX, cy, rxPos, py, aligned ? PALETTE.emerald : PALETTE.amber, 0.65);

        drawDuplicatedChromosome(g, leftChrom, lx, py, chromW, chromH, sisterGap);
        drawDuplicatedChromosome(g, rightChrom, rxPos, py, chromW, chromH, sisterGap);

        // Central SPLIT target ring (pulsing green when aligned, red/amber when misaligned)
        const ringColor = aligned ? PALETTE.emerald : PALETTE.danger;
        const ringR = (17 + 4 * Math.abs(osc)) * scale;
        g.fillStyle(0x091734, 0.92);
        g.fillCircle(cx, py, 16 * scale);
        g.lineStyle(3, ringColor, 0.95);
        g.strokeCircle(cx, py, ringR);

        this.placeWorldLabel(
          cx,
          py,
          'SPLIT',
          aligned ? '#28F5A8' : '#FF5A6E',
          Math.max(9, Math.round(10 * scale))
        );

        this.hotspots.push({
          id: `split1_${i}`,
          kind: 'splitM1',
          x: cx,
          y: py,
          w: Math.max(54, 62 * scale),
          h: Math.max(46, 52 * scale),
          pairIndex: i,
          isCleanNow: aligned,
        });

        // FLIP button to the left-side of the pair (Independent Assortment)
        const flipX = cx - 112 * scale;
        const flipHovered = this.hoveredHotspotId === `flip_${i}`;
        g.fillStyle(flipHovered ? 0x1b376b : 0x0f2048, 0.94);
        g.fillRoundedRect(flipX - 30 * scale, py - 15 * scale, 60 * scale, 30 * scale, 8);
        g.lineStyle(1.6, PALETTE.spindle, flipHovered ? 1 : 0.78);
        g.strokeRoundedRect(flipX - 30 * scale, py - 15 * scale, 60 * scale, 30 * scale, 8);

        this.placeWorldLabel(
          flipX,
          py,
          '⇄ FLIP',
          '#FFE066',
          Math.max(10, Math.round(11 * scale))
        );

        this.hotspots.push({
          id: `flip_${i}`,
          kind: 'flip',
          x: flipX,
          y: py,
          w: Math.max(58, 66 * scale),
          h: Math.max(44, 44 * scale),
          pairIndex: i,
        });
      } else {
        // Separated homologs pulled toward opposite poles (or same pole on nondisjunction!)
        const leftDest = leftPoleX + 78 * scale;
        const rightDest = rightPoleX - 78 * scale;

        if (!pair.m1Error) {
          drawSpindleFiber(g, leftPoleX, cy, leftDest, py, PALETTE.emerald, 0.4);
          drawSpindleFiber(g, rightPoleX, cy, rightDest, py, PALETTE.emerald, 0.4);
          drawDuplicatedChromosome(g, leftChrom, leftDest, py, chromW, chromH, sisterGap);
          drawDuplicatedChromosome(g, rightChrom, rightDest, py, chromW, chromH, sisterGap);
        } else {
          const destX = pair.m1ErrorSide === 'left' ? leftDest : rightDest;
          const poleX = pair.m1ErrorSide === 'left' ? leftPoleX : rightPoleX;
          drawSpindleFiber(g, poleX, cy, destX, py, PALETTE.danger, 0.75);
          drawDuplicatedChromosome(g, leftChrom, destX - 18 * scale, py, chromW, chromH, sisterGap);
          drawDuplicatedChromosome(g, rightChrom, destX + 18 * scale, py, chromW, chromH, sisterGap);
          this.placeWorldLabel(
            destX,
            py - chromH * 0.6,
            'TRISOMY!',
            '#FF465A',
            Math.max(10, Math.round(11 * scale)),
            true,
            '#2B0A16'
          );
        }
      }
    }
  }

  private renderMeiosis2(g: Phaser.GameObjects.Graphics): void {
    const { cx, cy, scale, playW, playH } = this.layout;
    const cellRx = Math.min(playW * 0.225, 195 * scale);
    const cellRy = Math.min(playH * 0.45, 200 * scale);
    const cellOffsetX = Math.min(playW * 0.245, 210 * scale);
    const poleSize = Math.max(34, 48 * scale);

    for (let ci = 0; ci < 2; ci++) {
      const cell = this.daughterCells[ci];
      const cellX = ci === 0 ? cx - cellOffsetX : cx + cellOffsetX;
      const cellY = cy;

      const hasPloidyIssue = cell.chromosomes.length !== this.pairs.length;
      drawCellMembrane(
        g,
        cellX,
        cellY,
        cellRx,
        cellRy,
        hasPloidyIssue ? PALETTE.danger : 0x26e8b5,
        0.92
      );

      this.placeWorldLabel(
        cellX,
        cellY - cellRy - 14,
        `DAUGHTER CELL ${ci + 1} (${cell.chromosomes.length} chr)`,
        hasPloidyIssue ? '#FF6B7D' : '#28F5A8',
        Math.max(10, Math.round(11 * scale))
      );

      // Horizontal Metaphase II Plate
      drawDashedLine(g, cellX - cellRx + 16, cellY, cellX + cellRx - 16, cellY, 0x28f5a8, 0.42, 7, 7);

      // Top & Bottom Centrosomes for this daughter cell
      const topPoleY = cellY - cellRy + 28 * scale;
      const botPoleY = cellY + cellRy - 28 * scale;
      this.centrosomes[ci * 2].setPosition(cellX, topPoleY).setDisplaySize(poleSize, poleSize).setVisible(true);
      this.centrosomes[ci * 2].rotation = this.animClock * 0.4;
      this.centrosomes[ci * 2 + 1].setPosition(cellX, botPoleY).setDisplaySize(poleSize, poleSize).setVisible(true);
      this.centrosomes[ci * 2 + 1].rotation = -this.animClock * 0.4;

      const count = Math.max(1, cell.chromosomes.length);
      const colStep = Math.min(104 * scale, (cellRx * 1.55) / count);
      const startX = cellX - ((count - 1) * colStep) / 2;
      const chromW = Math.max(8, 10.5 * scale);
      const chromH = Math.min(colStep * 0.72, 68 * scale);
      const sisterGap = chromW * 1.65;

      for (let k = 0; k < cell.chromosomes.length; k++) {
        const chrom = cell.chromosomes[k];
        const kx = startX + k * colStep;

        if (!chrom.splitInM2) {
          const osc = Math.sin(chrom.oscPhase);
          const aligned = this.isOscAligned(chrom.oscPhase);
          const wobbleY = (1 - Math.abs(osc)) * 6 * scale * Math.cos(chrom.oscPhase);
          const ky = cellY + wobbleY;

          drawSpindleFiber(g, cellX, topPoleY, kx, ky - sisterGap * 0.5, aligned ? PALETTE.emerald : PALETTE.amber, 0.6);
          drawSpindleFiber(g, cellX, botPoleY, kx, ky + sisterGap * 0.5, aligned ? PALETTE.emerald : PALETTE.amber, 0.6);

          drawDuplicatedChromosome(g, chrom, kx, ky, chromW, chromH, sisterGap, -1, true);

          const ringColor = aligned ? PALETTE.emerald : PALETTE.danger;
          const ringR = (15 + 3.5 * Math.abs(osc)) * scale;
          g.fillStyle(0x091734, 0.9);
          g.fillCircle(kx, ky, 13 * scale);
          g.lineStyle(2.6, ringColor, 0.95);
          g.strokeCircle(kx, ky, ringR);

          this.placeWorldLabel(
            kx,
            ky,
            'SPLIT',
            aligned ? '#28F5A8' : '#FF5A6E',
            Math.max(8, Math.round(9 * scale))
          );

          this.hotspots.push({
            id: `split2_${ci}_${k}`,
            kind: 'splitM2',
            x: kx,
            y: ky,
            w: Math.max(48, 56 * scale),
            h: Math.max(46, 52 * scale),
            pairIndex: chrom.pairId,
            cellIndex: ci,
            chromIndex: k,
            isCleanNow: aligned,
          });
        } else {
          const topDestY = topPoleY + 48 * scale;
          const botDestY = botPoleY - 48 * scale;

          if (!chrom.m2Error) {
            drawSpindleFiber(g, cellX, topPoleY, kx, topDestY, PALETTE.emerald, 0.35);
            drawSpindleFiber(g, cellX, botPoleY, kx, botDestY, PALETTE.emerald, 0.35);
            drawSingleChromatid(g, chrom.chromatids[0], kx, topDestY, chromW, chromH, Math.PI / 2);
            drawSingleChromatid(g, chrom.chromatids[1], kx, botDestY, chromW, chromH, Math.PI / 2);
          } else {
            drawSpindleFiber(g, cellX, topPoleY, kx, topDestY, PALETTE.danger, 0.7);
            drawSingleChromatid(g, chrom.chromatids[0], kx, topDestY - 8 * scale, chromW, chromH, Math.PI / 2);
            drawSingleChromatid(g, chrom.chromatids[1], kx, topDestY + 8 * scale, chromW, chromH, Math.PI / 2);
            this.placeWorldLabel(kx, topDestY - 22 * scale, 'ERROR', '#FF465A', 10);
          }
        }
      }
    }
  }

  private renderGametesStage(g: Phaser.GameObjects.Graphics): void {
    // Subtle celebratory glow behind the evaluation overlay
    const { cx, cy, scale } = this.layout;
    drawCellMembrane(g, cx, cy, 320 * scale, 185 * scale, PALETTE.emerald, 0.35);
  }

  // ---------------------------------------------------------------------------
  // Gametes Evaluation Overlay & Game Over Overlay
  // ---------------------------------------------------------------------------

  private showEvaluationOverlay(summary: EvaluationSummary): void {
    this.evaluationContainer.removeAll(true);

    const { w, h, topH, botH, portrait, compact } = this.layout;
    const cx = w / 2;
    const availH = h - topH - botH - 16;
    const cy = topH + availH / 2 + 8;

    const cardW = Math.min(w - 24, portrait ? 364 : 740);
    const cardH = Math.min(availH, portrait ? 480 : 410);

    const panel = this.add.graphics();
    panel.fillStyle(0x09122e, 0.96);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
    panel.lineStyle(2, summary.perfectPloidy ? PALETTE.emerald : PALETTE.amber, 0.9);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
    this.evaluationContainer.add(panel);

    const titleStr =
      summary.perfectPloidy && summary.allUnique
        ? 'PERFECT HAPLOID DIVERSITY!'
        : summary.perfectPloidy
        ? '4 HAPLOID GAMETES PRODUCED'
        : 'GAMETES SEQUENCED (ANEUPLOIDY DETECTED)';

    const header = this.add
      .text(cx, cy - cardH / 2 + 24, titleStr, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait ? '16px' : '21px',
        fontStyle: 'bold',
        color: summary.perfectPloidy ? '#28F5A8' : '#FFB830',
      })
      .setOrigin(0.5);
    this.evaluationContainer.add(header);

    const sub = this.add
      .text(
        cx,
        cy - cardH / 2 + 48,
        `Haploid (n): ${summary.haploidCount}/4  •  Unique: ${summary.uniqueCount}/4  •  Recombinant: ${summary.recombinantCount}/4  •  +${summary.roundScore} PTS`,
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: portrait ? '10px' : '12px',
          color: '#C7E7FF',
        }
      )
      .setOrigin(0.5);
    this.evaluationContainer.add(sub);

    // Draw the 4 gamete cells with their actual chromatids!
    const chromGfx = this.add.graphics();
    this.evaluationContainer.add(chromGfx);

    const cols = portrait ? 2 : 4;
    const rows = portrait ? 2 : 1;
    const cellW = (cardW - 36) / cols;
    const cellH = portrait ? 124 : 172;
    const gridTop = cy - cardH / 2 + 70;

    summary.gametes.forEach((gamete, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const gx = cx - cardW / 2 + 18 + cellW * (col + 0.5);
      const gy = gridTop + cellH * (row + 0.5);
      const rx = Math.min(cellW * 0.44, 72);
      const ry = Math.min(cellH * 0.36, 56);

      const borderCol =
        gamete.ploidyStatus === 'haploid'
          ? gamete.isUnique
            ? PALETTE.emerald
            : PALETTE.maternal
          : PALETTE.danger;

      drawCellMembrane(chromGfx, gx, gy - 8, rx, ry, borderCol, 0.92);

      // Render each chromatid inside this gamete
      const cCount = Math.max(1, gamete.chromatids.length);
      const cStep = Math.min(26, (rx * 1.45) / cCount);
      const cStart = gx - ((cCount - 1) * cStep) / 2;
      gamete.chromatids.forEach((ch, ci) => {
        drawSingleChromatid(chromGfx, ch, cStart + ci * cStep, gy - 8, 9, ry * 1.28);
      });

      const statusLabel =
        gamete.ploidyStatus === 'haploid'
          ? `n=${gamete.chromatids.length} ${gamete.isUnique ? 'UNIQUE' : 'DUP'}`
          : gamete.ploidyStatus === 'trisomy'
          ? `n+1 TRISOMY`
          : `n-1 MONOSOMY`;

      const lbl = this.add
        .text(gx, gy + ry + 6, `${gamete.label}: ${statusLabel}`, {
          fontFamily: "'Space Mono', monospace",
          fontSize: portrait ? '9px' : '11px',
          fontStyle: 'bold',
          color: gamete.ploidyStatus === 'haploid' ? '#3CF4FF' : '#FF5A6E',
        })
        .setOrigin(0.5);
      this.evaluationContainer.add(lbl);
    });

    // Conservation Reserve Progress & Species Milestone section
    const reserveY = gridTop + cellH * rows + (portrait ? 26 : 36);
    const nextMilestone =
      SPECIES_MILESTONES.find((m) => !this.saveData.unlockedSpeciesIds.includes(m.id)) ??
      SPECIES_MILESTONES[SPECIES_MILESTONES.length - 1];

    const milestoneBanner = summary.newlyUnlockedSpecies
      ? `UNLOCKED: ${summary.newlyUnlockedSpecies.name.toUpperCase()} — ${summary.newlyUnlockedSpecies.trait}!`
      : `RESERVE: ${this.saveData.conservationPoints} CP  •  NEXT: ${nextMilestone.name} (${nextMilestone.threshold} CP)`;

    const resTxt = this.add
      .text(cx, reserveY, milestoneBanner, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: portrait || compact ? '12px' : '14px',
        fontStyle: 'bold',
        color: summary.newlyUnlockedSpecies ? '#E4FF3D' : '#FFE066',
      })
      .setOrigin(0.5);
    this.evaluationContainer.add(resTxt);

    if (summary.newlyUnlockedSpecies) {
      const spImg = this.add
        .image(cx - cardW / 2 + 44, reserveY + 28, 'species_badges', summary.newlyUnlockedSpecies.badgeFrame)
        .setDisplaySize(46, 46);
      const spDesc = this.add
        .text(cx - cardW / 2 + 78, reserveY + 28, summary.newlyUnlockedSpecies.description, {
          fontFamily: "'Chakra Petch', sans-serif",
          fontSize: '12px',
          color: '#D8F3FF',
        })
        .setOrigin(0, 0.5);
      this.evaluationContainer.add([spImg, spDesc]);
    }

    // Next Specimen CTA button
    const btnY = cy + cardH / 2 - 32;
    const btnW = 210;
    const btnH = 44;
    const nextBtn = this.add.container(cx, btnY);
    const nBg = this.add.graphics();
    nBg.fillStyle(PALETTE.emerald, 1);
    nBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 9);
    const nLbl = this.add
      .text(0, 0, `NEXT SPECIMEN (#${this.round + 1})`, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#061420',
      })
      .setOrigin(0.5);
    nextBtn.add([nBg, nLbl]);
    nextBtn.setSize(btnW, btnH).setInteractive({ useHandCursor: true });
    nextBtn.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      this.advancePhase();
    });
    this.evaluationContainer.add(nextBtn);

    this.evaluationContainer.setVisible(true);
  }

  private showGameOverOverlay(reason = 'Cell division halted.'): void {
    this.gameOverContainer.removeAll(true);
    const { w, h } = this.layout;
    const cx = w / 2;
    const cy = h / 2;
    const cardW = Math.min(w - 32, 480);
    const cardH = 290;

    const dim = this.add.rectangle(cx, cy, w, h, 0x040712, 0.72);
    const panel = this.add.graphics();
    panel.fillStyle(0x0b122e, 0.97);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
    panel.lineStyle(2, PALETTE.danger, 0.9);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);

    const header = this.add
      .text(cx, cy - cardH / 2 + 36, 'CELL CYCLE ARRESTED', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#FF5A6E',
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(cx, cy - 34, reason, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '14px',
        color: '#D6ECFF',
        align: 'center',
        wordWrap: { width: cardW - 44 },
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy + 26,
        `FINAL SCORE: ${this.score}   •   BEST: ${this.saveData.highScore}\nSPECIMENS REACHED: #${this.round}   •   RESERVE: ${this.saveData.conservationPoints} CP`,
        {
          fontFamily: "'Space Mono', monospace",
          fontSize: '12px',
          color: '#FFE066',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5);

    const retryBtn = this.add.container(cx, cy + cardH / 2 - 44);
    const rBg = this.add.graphics();
    rBg.fillStyle(PALETTE.maternal, 1);
    rBg.fillRoundedRect(-105, -23, 210, 46, 9);
    const rLbl = this.add
      .text(0, 0, 'RESTART LAB', {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#061124',
      })
      .setOrigin(0.5);
    retryBtn.add([rBg, rLbl]);
    retryBtn.setSize(210, 46).setInteractive({ useHandCursor: true });
    retryBtn.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      this.startNewRun();
    });

    this.gameOverContainer.add([dim, panel, header, desc, stats, retryBtn]);
    this.gameOverContainer.setVisible(true);
  }

  // ---------------------------------------------------------------------------
  // Particles & Floating Labels
  // ---------------------------------------------------------------------------

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 130;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        size: 2.5 + Math.random() * 3.5,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
    if (this.particles.length > 140) {
      this.particles.splice(0, this.particles.length - 140);
    }
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const t = this.add
      .text(x, y, msg, {
        fontFamily: "'Chakra Petch', sans-serif",
        fontSize: '14px',
        fontStyle: 'bold',
        color,
      })
      .setOrigin(0.5)
      .setDepth(90);
    t.setShadow(0, 2, '#040814', 4, false, true);
    this.floatingLabels.push({ text: t, vy: -34, life: 1.05, maxLife: 1.05 });
  }

  private updateEffects(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
      const f = this.floatingLabels[i];
      f.life -= dt;
      f.text.y += f.vy * dt;
      f.text.setAlpha(Math.max(0, f.life / f.maxLife));
      if (f.life <= 0) {
        f.text.destroy();
        this.floatingLabels.splice(i, 1);
      }
    }
  }

  private renderEffects(): void {
    const g = this.fxGfx;
    g.clear();
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * alpha);
    }
  }

  // ---------------------------------------------------------------------------
  // window.game Handle (Deterministic Inspection & Playtesting)
  // ---------------------------------------------------------------------------

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      phase: this.phase,
      round: this.round,
      score: this.score,
      highScore: Math.max(this.saveData.highScore, this.score),
      viability: Math.round(this.viability),
      energy: Math.round(this.energy),
      maxEnergy: this.maxEnergy,
      heat: Number(this.heat.toFixed(1)),
      timeRemaining: Number(this.timeRemaining.toFixed(1)),
      combo: this.combo,
      rushActive: this.rushTimer > 0,
      enzymeActive: this.enzymeTimer > 0,
      nondisjunctionCount: this.nondisjunctionCount,
      pairCount: this.pairs.length,
      crossoversDone: this.crossoversDone,
      conservationPoints: this.saveData.conservationPoints,
      unlockedSpecies: [...this.saveData.unlockedSpeciesIds],
      powerUps: { ...this.powerUps },
      lives: Math.max(0, Math.ceil(this.viability / 25)),
      player: { x: Math.round(this.layout.cx), y: Math.round(this.layout.cy) },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause(): void {
        self.isPaused = true;
      },
      resume(): void {
        self.isPaused = false;
      },
      startLab(): void {
        self.startNewRun();
      },
      advancePhase(): void {
        self.advancePhase();
      },
      usePowerUp(type: PowerUpType): boolean {
        return self.usePowerUp(type);
      },
      triggerCrossover(pairIndex: number, locusIndex: number): boolean {
        return self.triggerCrossover(pairIndex, locusIndex);
      },
      flipPair(pairIndex: number): boolean {
        return self.flipPair(pairIndex);
      },
      splitPairM1(pairIndex: number, forceClean?: boolean): boolean {
        return self.splitPairM1(pairIndex, forceClean);
      },
      splitChromM2(cellIndex: number, chromIndex: number, forceClean?: boolean): boolean {
        return self.splitChromM2(cellIndex, chromIndex, forceClean);
      },
    };
  }
}

import Phaser from 'phaser';
import { LabAudio } from '../audio';
import {
  ENERGY_COSTS,
  ENZYME_ORDER,
  ENZYME_SPECS,
  LEVELS,
  PH_MAX,
  PH_MIN,
  TEMP_MAX,
  TEMP_MIN,
  computeEnzymeKinetics,
} from '../config';
import { drawEnzymeIcon, drawEnzymePocket, drawLiveRateCurves, drawMolecule } from '../molecules';
import { SaveData, loadSaveData, persistSaveData } from '../platform';
import {
  EnzymeShape,
  FloatingTextData,
  GameStateSnapshot,
  LevelConfig,
  MoleculeData,
  ParticleData,
  ScreenMode,
  SlotData,
  ToolMode,
  WeatherEventData,
} from '../types';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  topBarH: number;
  deckH: number;
  vatRect: Rect;
  laneYs: number[];
  slotRadius: number;
  molRadius: number;
  paletteRect: Rect;
  dialsRect: Rect;
  graphRect: Rect;
  tempTrack: Rect;
  phTrack: Rect;
  coolBtn: Rect;
  boostBtn: Rect;
  shieldBtn: Rect;
  muteBtn: Rect;
  enzymeBtns: Record<EnzymeShape, Rect>;
}

export class GameScene extends Phaser.Scene {
  private audio!: LabAudio;
  private saveData: SaveData = { highScore: 0, unlockedLevel: 1, muted: false };

  // Core game state
  private screen: ScreenMode = 'title';
  private paused = false;
  private levelIndex = 0;
  private score = 0;
  private lives = 5;
  private maxLives = 5;
  private products = 0;
  private combo = 0;
  private maxCombo = 0;
  private comboDecayTimer = 0;
  private energy = 60;
  private maxEnergy = 100;
  private temp = 37;
  private ph = 7.0;
  private timeLeft = 80;
  private elapsedTime = 0;
  private avgRate = 0.85;

  private selectedShape: EnzymeShape = 'triangle';
  private tool: ToolMode = 'enzyme';
  private draggingSlider: 'temp' | 'ph' | null = null;
  private substrateBoostTimer = 0;
  private coolFlashTimer = 0;
  private spawnTimer = 0.8;
  private nextMolId = 1;
  private surgeCountdown = 25;

  private slots: SlotData[] = [];
  private molecules: MoleculeData[] = [];
  private particles: ParticleData[] = [];
  private floatingTexts: FloatingTextData[] = [];
  private weather: WeatherEventData = {
    active: false,
    kind: 'thermal_surge',
    label: '',
    timer: 0,
    duration: 10,
    tempDelta: 0,
    phDelta: 0,
    warningTimer: 0,
  };

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private uiGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;
  private spritePoolDebris: Phaser.GameObjects.Image[] = [];
  private spritePoolShield: Phaser.GameObjects.Image[] = [];
  private spritePoolInhib: Phaser.GameObjects.Image[] = [];
  private floatingInhibSprites = new Map<number, Phaser.GameObjects.Image>();

  // HUD Text objects
  private txtLevel!: Phaser.GameObjects.Text;
  private txtQuota!: Phaser.GameObjects.Text;
  private txtTimer!: Phaser.GameObjects.Text;
  private txtScore!: Phaser.GameObjects.Text;
  private txtLives!: Phaser.GameObjects.Text;
  private txtCombo!: Phaser.GameObjects.Text;
  private txtWeather!: Phaser.GameObjects.Text;
  private txtTip!: Phaser.GameObjects.Text;
  private txtTempLabel!: Phaser.GameObjects.Text;
  private txtPhLabel!: Phaser.GameObjects.Text;
  private txtTempVal!: Phaser.GameObjects.Text;
  private txtPhVal!: Phaser.GameObjects.Text;
  private txtEnergyVal!: Phaser.GameObjects.Text;
  private txtRateTitle!: Phaser.GameObjects.Text;
  private txtEaTitle!: Phaser.GameObjects.Text;
  private txtRatePct!: Phaser.GameObjects.Text;
  private txtCoolLabel!: Phaser.GameObjects.Text;
  private txtBoostLabel!: Phaser.GameObjects.Text;
  private txtShieldLabel!: Phaser.GameObjects.Text;
  private txtMuteLabel!: Phaser.GameObjects.Text;
  private txtEnzymeLabels: Record<EnzymeShape, Phaser.GameObjects.Text> = {} as Record<
    EnzymeShape,
    Phaser.GameObjects.Text
  >;

  // Overlay UI (Title / Level Clear / Game Over)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayTitle!: Phaser.GameObjects.Text;
  private overlaySub!: Phaser.GameObjects.Text;
  private overlayBody!: Phaser.GameObjects.Text;
  private overlayBtnBg!: Phaser.GameObjects.Graphics;
  private overlayBtnText!: Phaser.GameObjects.Text;
  private overlayBtnRect: Rect = { x: 0, y: 0, w: 220, h: 56 };
  private floatTextPool: Phaser.GameObjects.Text[] = [];

  private layout!: LayoutMetrics;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('vat_bg', 'assets/backgrounds/vat_lab_bg.png');
    this.load.image('debris_pile', 'assets/sprites/debris_pile.png');
    this.load.image('inhibitor_bot', 'assets/sprites/inhibitor_bot.png');
    this.load.image('shield_ring', 'assets/sprites/shield_ring.png');
  }

  public create(): void {
    this.audio = new LabAudio(false);
    this.floatingInhibSprites.clear();
    this.spritePoolDebris = [];
    this.spritePoolShield = [];
    this.spritePoolInhib = [];
    this.floatTextPool = [];

    // Background vat tank
    this.bgImage = this.add.image(0, 0, 'vat_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Main graphics layers
    this.worldGfx = this.add.graphics().setDepth(10);
    this.uiGfx = this.add.graphics().setDepth(40);
    this.overlayGfx = this.add.graphics().setDepth(90);

    this.createHudTexts();
    this.createOverlayUI();
    this.bindInputs();

    // Hydrate saved progress asynchronously
    void loadSaveData().then((saved) => {
      this.saveData = saved;
      this.audio.setMuted(saved.muted);
    });

    // Setup demo level behind title screen
    this.setupLevel(0, true);
    this.screen = 'title';
    this.computeLayout(this.scale.width, this.scale.height);
    this.refreshOverlayContent();

    // Responsive resize
    this.resizeHandler = (size: Phaser.Structs.Size) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.computeLayout(size.width, size.height);
      this.refreshOverlayContent();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.registerWindowHandle();
  }

  private createHudTexts(): void {
    const mk = (font: string, size: number, color: string, depth = 50) =>
      this.add
        .text(0, 0, '', {
          fontFamily: font,
          fontSize: `${size}px`,
          color,
          stroke: '#041a24',
          strokeThickness: 3,
        })
        .setDepth(depth);

    this.txtLevel = mk('LilitaOne, sans-serif', 20, '#e0f7ff').setOrigin(0, 0.5);
    this.txtQuota = mk('SpaceMono, monospace', 16, '#6ee7b7').setOrigin(0, 0.5);
    this.txtTimer = mk('SpaceMono, monospace', 19, '#fef08a').setOrigin(0.5, 0.5);
    this.txtScore = mk('SpaceMono, monospace', 16, '#ffffff').setOrigin(1, 0.5);
    this.txtLives = mk('VarelaRound, sans-serif', 18, '#fb7185').setOrigin(1, 0.5);
    this.txtCombo = mk('LilitaOne, sans-serif', 20, '#fde047').setOrigin(0.5, 0.5);
    this.txtWeather = mk('LilitaOne, sans-serif', 16, '#fecaca').setOrigin(0.5, 0.5);
    this.txtTip = mk('VarelaRound, sans-serif', 13, '#bae6fd', 45).setOrigin(0.5, 0.5);

    this.txtTempLabel = mk('SpaceMono, monospace', 11, '#fdba74').setOrigin(0.5, 0.5).setText('TEMP');
    this.txtPhLabel = mk('SpaceMono, monospace', 11, '#7dd3fc').setOrigin(0.5, 0.5).setText('pH');
    this.txtTempVal = mk('SpaceMono, monospace', 15, '#fdba74').setOrigin(1, 0.5);
    this.txtPhVal = mk('SpaceMono, monospace', 15, '#7dd3fc').setOrigin(1, 0.5);
    this.txtEnergyVal = mk('SpaceMono, monospace', 14, '#fde047').setOrigin(0, 0.5);
    this.txtRateTitle = mk('VarelaRound, sans-serif', 12, '#cbd5e1').setOrigin(0, 0.5);
    this.txtEaTitle = mk('VarelaRound, sans-serif', 12, '#cbd5e1').setOrigin(0, 0.5);
    this.txtRatePct = mk('SpaceMono, monospace', 13, '#6ee7b7').setOrigin(1, 0.5);

    this.txtCoolLabel = mk('LilitaOne, sans-serif', 15, '#e0f2fe').setOrigin(0.5, 0.5);
    this.txtBoostLabel = mk('LilitaOne, sans-serif', 15, '#fef3c7').setOrigin(0.5, 0.5);
    this.txtShieldLabel = mk('LilitaOne, sans-serif', 14, '#cffafe').setOrigin(0.5, 0.5);
    this.txtMuteLabel = mk('VarelaRound, sans-serif', 15, '#e2e8f0').setOrigin(0.5, 0.5);

    for (const shape of ENZYME_ORDER) {
      this.txtEnzymeLabels[shape] = mk('SpaceMono, monospace', 11, '#e2e8f0').setOrigin(0.5, 0.5);
    }

    // Pool of floating score/status popups
    for (let i = 0; i < 16; i++) {
      const t = this.add
        .text(0, 0, '', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '18px',
          color: '#ffffff',
          stroke: '#041a24',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(70)
        .setVisible(false);
      this.floatTextPool.push(t);
    }
  }

  private createOverlayUI(): void {
    this.overlayContainer = this.add.container(0, 0).setDepth(100);
    this.overlayTitle = this.add
      .text(0, 0, 'ENZYME LOCKSMITH', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '48px',
        color: '#fef08a',
        stroke: '#052230',
        strokeThickness: 8,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.overlaySub = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#7dd3fc',
        stroke: '#041a24',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.overlayBody = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#e2e8f0',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0.5);

    this.overlayBtnBg = this.add.graphics();
    this.overlayBtnText = this.add
      .text(0, 0, 'START LAB', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#042330',
      })
      .setOrigin(0.5, 0.5);

    this.overlayContainer.add([
      this.overlayTitle,
      this.overlaySub,
      this.overlayBody,
      this.overlayBtnBg,
      this.overlayBtnText,
    ]);
  }

  private bindInputs(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlock();
      this.handlePointerDown(pointer.x, pointer.y);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;
      this.handlePointerMove(pointer.x, pointer.y);
    });

    this.input.on('pointerup', () => {
      this.draggingSlider = null;
    });

    // Keyboard shortcuts for desktop players
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      this.audio.unlock();
      if (this.screen !== 'playing') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.handleOverlayAction();
        }
        return;
      }
      const lvl = this.getCurrentLevel();
      if (ev.key === '1' && lvl.shapes.includes('triangle')) this.selectEnzyme('triangle');
      else if (ev.key === '2' && lvl.shapes.includes('circle')) this.selectEnzyme('circle');
      else if (ev.key === '3' && lvl.shapes.includes('square')) this.selectEnzyme('square');
      else if (ev.key === '4' && lvl.shapes.includes('star')) this.selectEnzyme('star');
      else if (ev.key === 'q' || ev.key === 'Q' || ev.code === 'ArrowUp') this.adjustTemp(2);
      else if (ev.key === 'a' || ev.key === 'A' || ev.code === 'ArrowDown') this.adjustTemp(-2);
      else if (ev.key === 'w' || ev.key === 'W' || ev.code === 'ArrowRight') this.adjustPh(0.4);
      else if (ev.key === 's' || ev.key === 'S' || ev.code === 'ArrowLeft') this.adjustPh(-0.4);
      else if (ev.code === 'Space') this.triggerCoolFlush();
      else if (ev.key === 'e' || ev.key === 'E') this.toggleShieldTool();
      else if (ev.key === 'r' || ev.key === 'R') this.triggerSubstrateBoost();
      else if (ev.key === 'm' || ev.key === 'M') this.toggleMute();
    });
  }

  private getCurrentLevel(): LevelConfig {
    return LEVELS[Math.min(LEVELS.length - 1, Math.max(0, this.levelIndex))];
  }

  private setupLevel(index: number, isDemo = false): void {
    this.levelIndex = Math.min(LEVELS.length - 1, Math.max(0, index));
    const lvl = this.getCurrentLevel();

    this.products = 0;
    this.lives = this.maxLives;
    this.combo = 0;
    this.comboDecayTimer = 0;
    this.energy = 60;
    this.temp = lvl.startTemp;
    this.ph = lvl.startPh;
    this.timeLeft = lvl.timeLimit;
    this.substrateBoostTimer = 0;
    this.coolFlashTimer = 0;
    this.spawnTimer = 0.6;
    this.surgeCountdown = lvl.surgeInterval;
    this.selectedShape = lvl.shapes[0];
    this.tool = 'enzyme';

    this.weather = {
      active: false,
      kind: 'thermal_surge',
      label: '',
      timer: 0,
      duration: 9,
      tempDelta: 0,
      phDelta: 0,
      warningTimer: 0,
    };

    // Clear old molecules & floating inhibitor sprites
    this.molecules = [];
    this.particles = [];
    this.floatingTexts = [];
    for (const sp of this.floatingInhibSprites.values()) {
      sp.destroy();
    }
    this.floatingInhibSprites.clear();

    // Rebuild slots
    this.slots = [];
    let id = 0;
    for (let lane = 0; lane < lvl.lanes; lane++) {
      for (let col = 0; col < lvl.cols; col++) {
        // Pre-seed 1 starter enzyme per lane so catalysis begins right away!
        const preSeed = col === 0 || (isDemo && col === 1);
        const seedShape = lvl.shapes[(lane + col) % lvl.shapes.length];
        this.slots.push({
          id: id++,
          lane,
          col,
          x: 0,
          y: 0,
          shape: preSeed ? seedShape : null,
          status: preSeed ? 'active' : 'empty',
          stress: 0,
          shieldTimer: 0,
          clogged: false,
          clogHealth: 1,
          catalyzeFlash: 0,
          wobblePhase: Math.random() * Math.PI * 2,
          lastRate: 0.9,
          busyTimer: 0,
          sweatTimer: 0,
        });
      }
    }

    this.syncSlotSprites();
    if (this.layout) {
      this.computeLayout(this.scale.width, this.scale.height);
    }
  }

  private syncSlotSprites(): void {
    // Ensure we have debris, shield, and clogged-inhibitor sprites for every slot
    while (this.spritePoolDebris.length < this.slots.length) {
      this.spritePoolDebris.push(
        this.add.image(0, 0, 'debris_pile').setDepth(22).setVisible(false),
      );
    }
    while (this.spritePoolShield.length < this.slots.length) {
      this.spritePoolShield.push(
        this.add.image(0, 0, 'shield_ring').setDepth(28).setVisible(false),
      );
    }
    while (this.spritePoolInhib.length < this.slots.length) {
      this.spritePoolInhib.push(
        this.add.image(0, 0, 'inhibitor_bot').setDepth(26).setVisible(false),
      );
    }
    for (let i = this.slots.length; i < this.spritePoolDebris.length; i++) {
      this.spritePoolDebris[i].setVisible(false);
      this.spritePoolShield[i].setVisible(false);
      this.spritePoolInhib[i].setVisible(false);
    }
  }

  private computeLayout(w: number, h: number): void {
    const compact = h < 480 || w < 760;
    const topBarH = compact ? 42 : 54;
    const deckH = compact ? 118 : 156;
    const padX = compact ? 14 : 22;

    const vatTop = topBarH + (compact ? 6 : 12);
    const vatBottom = h - deckH - (compact ? 6 : 12);
    const vatRect: Rect = {
      x: padX,
      y: vatTop,
      w: Math.max(200, w - padX * 2),
      h: Math.max(120, vatBottom - vatTop),
    };

    const lvl = this.getCurrentLevel();
    const laneYs: number[] = [];
    for (let i = 0; i < lvl.lanes; i++) {
      const frac = (i + 0.5) / lvl.lanes;
      laneYs.push(vatRect.y + 18 + frac * (vatRect.h - 28));
    }

    const laneGap = vatRect.h / lvl.lanes;
    const slotRadius = Math.max(22, Math.min(compact ? 30 : 40, laneGap * 0.34, vatRect.w / (lvl.cols * 3.4)));
    const molRadius = Math.max(11, slotRadius * 0.43);

    // Position slots evenly across each lane
    const colStartX = vatRect.x + vatRect.w * 0.22;
    const colEndX = vatRect.x + vatRect.w * 0.84;
    for (const s of this.slots) {
      const t = lvl.cols === 1 ? 0.5 : s.col / (lvl.cols - 1);
      s.x = colStartX + t * (colEndX - colStartX);
      s.y = laneYs[s.lane] ?? vatRect.y + vatRect.h / 2;
    }

    // Bottom Control Deck split into 3 clean panels: Palette | Dials+Powers | Live Curves
    const deckY = h - deckH;
    const innerPad = compact ? 8 : 12;
    const deckW = w - padX * 2;
    const palW = Math.floor(deckW * (compact ? 0.32 : 0.31));
    const graphW = Math.floor(deckW * (compact ? 0.25 : 0.27));
    const dialsW = deckW - palW - graphW - innerPad * 2;

    const paletteRect: Rect = { x: padX, y: deckY + 4, w: palW, h: deckH - 10 };
    const dialsRect: Rect = { x: paletteRect.x + palW + innerPad, y: deckY + 4, w: dialsW, h: deckH - 10 };
    const graphRect: Rect = { x: dialsRect.x + dialsW + innerPad, y: deckY + 4, w: graphW, h: deckH - 10 };

    // Enzyme palette buttons (4 across top of paletteRect) + Shield button underneath
    const btnGap = compact ? 5 : 8;
    const eBtnW = (paletteRect.w - btnGap * 5) / 4;
    const eBtnH = compact ? 56 : 74;
    const enzymeBtns = {} as Record<EnzymeShape, Rect>;
    ENZYME_ORDER.forEach((shape, idx) => {
      enzymeBtns[shape] = {
        x: paletteRect.x + btnGap + idx * (eBtnW + btnGap),
        y: paletteRect.y + (compact ? 6 : 10),
        w: eBtnW,
        h: eBtnH,
      };
    });

    const shieldBtn: Rect = {
      x: paletteRect.x + btnGap,
      y: paletteRect.y + eBtnH + (compact ? 12 : 18),
      w: paletteRect.w - btnGap * 2,
      h: Math.max(32, paletteRect.h - eBtnH - (compact ? 18 : 28)),
    };

    // Temp & pH slider tracks inside dialsRect
    const trackX = dialsRect.x + (compact ? 48 : 60);
    const trackW = Math.max(80, dialsRect.w - (compact ? 116 : 142));
    const tempTrack: Rect = { x: trackX, y: dialsRect.y + (compact ? 14 : 20), w: trackW, h: compact ? 18 : 22 };
    const phTrack: Rect = { x: trackX, y: dialsRect.y + (compact ? 42 : 56), w: trackW, h: compact ? 18 : 22 };

    // Energy Action Buttons (Cool Flush & Substrate Boost) at bottom of dialsRect
    const actionY = dialsRect.y + (compact ? 70 : 94);
    const actionH = Math.max(34, dialsRect.h - (compact ? 76 : 104));
    const halfActW = (dialsRect.w - 22) / 2;
    const coolBtn: Rect = { x: dialsRect.x + 8, y: actionY, w: halfActW, h: actionH };
    const boostBtn: Rect = { x: dialsRect.x + 14 + halfActW, y: actionY, w: halfActW, h: actionH };

    // Mute button in top-right
    const muteBtn: Rect = {
      x: w - padX - (compact ? 36 : 42),
      y: Math.floor((topBarH - (compact ? 30 : 34)) / 2),
      w: compact ? 36 : 42,
      h: compact ? 30 : 34,
    };

    this.layout = {
      w,
      h,
      compact,
      topBarH,
      deckH,
      vatRect,
      laneYs,
      slotRadius,
      molRadius,
      paletteRect,
      dialsRect,
      graphRect,
      tempTrack,
      phTrack,
      coolBtn,
      boostBtn,
      shieldBtn,
      muteBtn,
      enzymeBtns,
    };

    // Scale background image to cover full viewport cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(w / 2, h / 2);
      const sx = w / this.bgImage.width;
      const sy = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(sx, sy));
    }

    // Position HUD texts
    const topMidY = topBarH / 2;
    const leftSafe = compact ? 52 : padX + 4;
    this.txtLevel.setPosition(leftSafe, topMidY - (compact ? 7 : 10)).setFontSize(compact ? 15 : 19);
    this.txtQuota.setPosition(leftSafe, topMidY + (compact ? 9 : 11)).setFontSize(compact ? 12 : 14);
    this.txtTimer.setPosition(w * 0.5, topMidY).setFontSize(compact ? 16 : 20);
    this.txtCombo.setPosition(w * 0.5, topBarH + (compact ? 16 : 20)).setFontSize(compact ? 16 : 21);
    this.txtWeather.setPosition(w * 0.5, vatRect.y + (compact ? 12 : 16)).setFontSize(compact ? 13 : 16);
    this.txtTip.setPosition(w * 0.5, vatRect.y + vatRect.h - 10).setFontSize(compact ? 11 : 13);

    const rightX = muteBtn.x - 12;
    this.txtLives.setPosition(rightX, topMidY - (compact ? 7 : 9)).setFontSize(compact ? 14 : 17);
    this.txtScore.setPosition(rightX, topMidY + (compact ? 9 : 10)).setFontSize(compact ? 12 : 14);

    this.txtTempLabel
      .setPosition(tempTrack.x - 26, tempTrack.y + tempTrack.h / 2)
      .setFontSize(compact ? 10 : 11);
    this.txtPhLabel
      .setPosition(phTrack.x - 26, phTrack.y + phTrack.h / 2)
      .setFontSize(compact ? 10 : 11);
    this.txtTempVal
      .setPosition(dialsRect.x + dialsRect.w - 8, tempTrack.y + tempTrack.h / 2)
      .setFontSize(compact ? 12 : 14);
    this.txtPhVal
      .setPosition(dialsRect.x + dialsRect.w - 8, phTrack.y + phTrack.h / 2)
      .setFontSize(compact ? 12 : 14);
    this.txtEnergyVal
      .setPosition(dialsRect.x + 8, actionY - (compact ? 8 : 11))
      .setFontSize(compact ? 11 : 13);

    this.txtCoolLabel.setPosition(coolBtn.x + coolBtn.w / 2, coolBtn.y + coolBtn.h / 2).setFontSize(compact ? 12 : 14);
    this.txtBoostLabel
      .setPosition(boostBtn.x + boostBtn.w / 2, boostBtn.y + boostBtn.h / 2)
      .setFontSize(compact ? 12 : 14);
    this.txtShieldLabel
      .setPosition(shieldBtn.x + shieldBtn.w / 2, shieldBtn.y + shieldBtn.h / 2)
      .setFontSize(compact ? 12 : 14);
    this.txtMuteLabel.setPosition(muteBtn.x + muteBtn.w / 2, muteBtn.y + muteBtn.h / 2);

    this.txtRateTitle.setPosition(graphRect.x + 10, graphRect.y + 12).setFontSize(compact ? 10 : 12);
    this.txtEaTitle.setPosition(graphRect.x + graphRect.w / 2 + 6, graphRect.y + 12).setFontSize(compact ? 10 : 12);
    this.txtRatePct.setPosition(graphRect.x + graphRect.w - 8, graphRect.y + 12).setFontSize(compact ? 10 : 12);

    for (const shape of ENZYME_ORDER) {
      const b = enzymeBtns[shape];
      this.txtEnzymeLabels[shape]
        .setPosition(b.x + b.w / 2, b.y + b.h - (compact ? 10 : 12))
        .setFontSize(compact ? 9 : 11);
    }

    // Center overlay modal
    const cardW = Math.min(w - 40, 560);
    const cardH = Math.min(h - 40, compact ? 290 : 370);
    const cx = w / 2;
    const cy = h / 2;
    this.overlayTitle.setPosition(cx, cy - cardH * 0.33).setFontSize(compact ? 32 : 44);
    this.overlaySub.setPosition(cx, cy - cardH * 0.18).setFontSize(compact ? 14 : 18);
    this.overlayBody
      .setPosition(cx, cy + cardH * 0.04)
      .setFontSize(compact ? 12 : 14)
      .setWordWrapWidth(cardW - 32);

    const btnW = compact ? 190 : 230;
    const btnH = compact ? 46 : 54;
    this.overlayBtnRect = { x: cx - btnW / 2, y: cy + cardH * 0.27, w: btnW, h: btnH };
    this.overlayBtnText
      .setPosition(cx, this.overlayBtnRect.y + btnH / 2)
      .setFontSize(compact ? 21 : 25);
  }

  private refreshOverlayContent(): void {
    const visible = this.screen !== 'playing';
    this.overlayContainer.setVisible(visible);
    this.overlayGfx.clear();

    if (!visible) return;

    const { w, h, compact } = this.layout;
    const cardW = Math.min(w - 40, 560);
    const cardH = Math.min(h - 40, compact ? 290 : 370);
    const cx = w / 2;
    const cy = h / 2;

    // Subtle dim backdrop so live animated vat stays visible behind!
    this.overlayGfx.fillStyle(0x03141d, 0.62);
    this.overlayGfx.fillRect(0, 0, w, h);

    // Diegetic lab console card
    this.overlayGfx.fillStyle(0x082a38, 0.94);
    this.overlayGfx.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
    this.overlayGfx.lineStyle(3.5, 0x38bdf8, 0.9);
    this.overlayGfx.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);

    // Inner glow accent
    this.overlayGfx.lineStyle(1.5, 0x7dd3fc, 0.35);
    this.overlayGfx.strokeRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 6, cardW - 12, cardH - 12, 15);

    const lvl = this.getCurrentLevel();
    if (this.screen === 'title') {
      this.overlayTitle.setText('ENZYME LOCKSMITH').setColor('#fef08a');
      this.overlaySub.setText('Catalytic Workshop Optimizer  •  HS Biology');
      this.overlayBody.setText(
        'Place matching puzzle-piece enzymes on the assembly line to lower Activation Energy!\n' +
          'Tune Temperature & pH dials into the optimal zone to prevent Denaturation.\n' +
          'Cool thermal surges, clear debris, and boost substrates to eject Inhibitors!',
      );
      this.overlayBtnText.setText('START LAB');
    } else if (this.screen === 'level_clear') {
      this.overlayTitle.setText(`LEVEL ${lvl.id} COMPLETE!`).setColor('#6ee7b7');
      this.overlaySub.setText(`${lvl.name}  •  Score: ${this.score}  •  Best Chain: x${this.maxCombo}`);
      const nextLvl = LEVELS[Math.min(LEVELS.length - 1, this.levelIndex + 1)];
      this.overlayBody.setText(`Next Challenge: Level ${nextLvl.id} — ${nextLvl.name}\n${nextLvl.tip}`);
      this.overlayBtnText.setText('NEXT LEVEL');
    } else if (this.screen === 'victory') {
      this.overlayTitle.setText('MASTER BIOCHEMIST!').setColor('#fde047');
      this.overlaySub.setText(`All 5 Labs Mastered  •  Final Score: ${this.score}`);
      this.overlayBody.setText(
        `High Score: ${Math.max(this.score, this.saveData.highScore)}  •  Max Catalytic Chain: x${this.maxCombo}\n` +
          'Your enzymes catalyzed every substrate at peak efficiency!',
      );
      this.overlayBtnText.setText('PLAY AGAIN');
    } else {
      this.overlayTitle.setText('REACTION HALTED').setColor('#fb7185');
      this.overlaySub.setText(
        this.lives <= 0 ? 'Too many enzymes denatured!' : 'Time ran out before hitting quota!',
      );
      this.overlayBody.setText(
        `Level ${lvl.id}: ${this.products}/${lvl.quota} Products  •  Score: ${this.score}\n` +
          'Tip: Watch the live Rate Curve & use Cool Flush during heat spikes!',
      );
      this.overlayBtnText.setText('RETRY LEVEL');
    }

    // Tactile glowing Start/Action button
    const b = this.overlayBtnRect;
    this.overlayBtnBg.clear();
    this.overlayBtnBg.fillStyle(0x041a24, 0.55);
    this.overlayBtnBg.fillRoundedRect(b.x, b.y + 4, b.w, b.h, 14);
    this.overlayBtnBg.fillStyle(0x34d399, 1);
    this.overlayBtnBg.fillRoundedRect(b.x, b.y, b.w, b.h, 14);
    this.overlayBtnBg.fillStyle(0xa7f3d0, 0.45);
    this.overlayBtnBg.fillRoundedRect(b.x + 6, b.y + 4, b.w - 12, b.h * 0.4, 8);
    this.overlayBtnBg.lineStyle(3, 0xecfdf5, 0.9);
    this.overlayBtnBg.strokeRoundedRect(b.x, b.y, b.w, b.h, 14);
  }

  private hitRect(x: number, y: number, r: Rect, pad = 0): boolean {
    return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
  }

  private handleOverlayAction(): void {
    this.audio.playClick();
    if (this.screen === 'title') {
      this.score = 0;
      this.maxCombo = 0;
      this.setupLevel(0, false);
      this.screen = 'playing';
      this.refreshOverlayContent();
    } else if (this.screen === 'level_clear') {
      this.setupLevel(this.levelIndex + 1, false);
      this.screen = 'playing';
      this.refreshOverlayContent();
    } else if (this.screen === 'victory') {
      this.score = 0;
      this.maxCombo = 0;
      this.setupLevel(0, false);
      this.screen = 'playing';
      this.refreshOverlayContent();
    } else if (this.screen === 'gameover') {
      this.setupLevel(this.levelIndex, false);
      this.screen = 'playing';
      this.refreshOverlayContent();
    }
  }

  private handlePointerDown(x: number, y: number): void {
    // Mute button always clickable
    if (this.hitRect(x, y, this.layout.muteBtn, 6)) {
      this.toggleMute();
      return;
    }

    if (this.screen !== 'playing') {
      // Allow tapping the Start/Retry button OR anywhere on the card
      this.handleOverlayAction();
      return;
    }

    // 1. Check Temp & pH sliders
    if (this.hitRect(x, y, this.layout.tempTrack, 12)) {
      this.draggingSlider = 'temp';
      this.setTempFromX(x);
      return;
    }
    if (this.hitRect(x, y, this.layout.phTrack, 12)) {
      this.draggingSlider = 'ph';
      this.setPhFromX(x);
      return;
    }

    // 2. Check Energy Action buttons
    if (this.hitRect(x, y, this.layout.coolBtn, 4)) {
      this.triggerCoolFlush();
      return;
    }
    if (this.hitRect(x, y, this.layout.boostBtn, 4)) {
      this.triggerSubstrateBoost();
      return;
    }
    if (this.hitRect(x, y, this.layout.shieldBtn, 4)) {
      this.toggleShieldTool();
      return;
    }

    // 3. Check Enzyme Palette buttons
    const lvl = this.getCurrentLevel();
    for (const shape of ENZYME_ORDER) {
      if (this.hitRect(x, y, this.layout.enzymeBtns[shape], 3)) {
        if (lvl.shapes.includes(shape)) {
          this.selectEnzyme(shape);
        } else {
          this.addFloatText(x, y - 16, 'Locked!', '#94a3b8', 14);
        }
        return;
      }
    }

    // 4. Check Vat Slots (place / swap enzyme, clear denatured debris, install shield, or nudge inhibitor)
    const hitR = this.layout.slotRadius * 1.38;
    for (const slot of this.slots) {
      const dx = x - slot.x;
      const dy = y - slot.y;
      if (dx * dx + dy * dy <= hitR * hitR) {
        this.handleSlotClick(slot);
        return;
      }
    }
  }

  private handlePointerMove(x: number, _y: number): void {
    if (this.screen !== 'playing') return;
    if (this.draggingSlider === 'temp') {
      this.setTempFromX(x);
    } else if (this.draggingSlider === 'ph') {
      this.setPhFromX(x);
    }
  }

  private setTempFromX(x: number): void {
    const t = this.layout.tempTrack;
    const norm = Math.max(0, Math.min(1, (x - t.x) / t.w));
    this.temp = Math.round(TEMP_MIN + norm * (TEMP_MAX - TEMP_MIN));
  }

  private setPhFromX(x: number): void {
    const p = this.layout.phTrack;
    const norm = Math.max(0, Math.min(1, (x - p.x) / p.w));
    this.ph = Math.round((PH_MIN + norm * (PH_MAX - PH_MIN)) * 10) / 10;
  }

  private adjustTemp(delta: number): void {
    this.temp = Math.max(TEMP_MIN, Math.min(TEMP_MAX, Math.round(this.temp + delta)));
  }

  private adjustPh(delta: number): void {
    this.ph = Math.max(PH_MIN, Math.min(PH_MAX, Math.round((this.ph + delta) * 10) / 10));
  }

  private selectEnzyme(shape: EnzymeShape): void {
    this.selectedShape = shape;
    this.tool = 'enzyme';
    this.audio.playClick();
  }

  private toggleShieldTool(): void {
    this.tool = this.tool === 'shield' ? 'enzyme' : 'shield';
    this.audio.playClick();
  }

  private toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.saveData.muted = muted;
    persistSaveData(this.saveData);
  }

  private handleSlotClick(slot: SlotData): void {
    // Clearing denatured debris is always 1-tap priority!
    if (slot.status === 'denatured') {
      slot.status = 'empty';
      slot.shape = null;
      slot.stress = 0;
      slot.clogged = false;
      this.audio.playDebrisClear();
      this.spawnBurst(slot.x, slot.y, 0xcbd5e1, 'debris', 10);
      this.addFloatText(slot.x, slot.y - 20, 'DEBRIS CLEARED!', '#a7f3d0', 15);
      return;
    }

    // Installing a Thermal Buffer Shield
    if (this.tool === 'shield') {
      if (slot.status !== 'active') {
        this.addFloatText(slot.x, slot.y - 20, 'Place enzyme first!', '#fde047', 14);
        return;
      }
      if (this.energy < ENERGY_COSTS.shield) {
        this.addFloatText(slot.x, slot.y - 20, `Need ${ENERGY_COSTS.shield}⚡`, '#fb7185', 14);
        return;
      }
      this.energy -= ENERGY_COSTS.shield;
      slot.shieldTimer = 15;
      slot.stress = Math.max(0, slot.stress - 0.3);
      this.tool = 'enzyme';
      this.audio.playShield();
      this.spawnBurst(slot.x, slot.y, 0x67e8f9, 'frost', 12);
      this.addFloatText(slot.x, slot.y - 24, 'THERMAL SHIELD!', '#67e8f9', 16);
      return;
    }

    // If clogged by a competitive inhibitor, tapping nudges it loose!
    if (slot.status === 'active' && slot.clogged) {
      slot.clogHealth -= 0.4;
      this.spawnBurst(slot.x - 12, slot.y, 0xc084fc, 'spark', 6);
      if (slot.clogHealth <= 0) {
        slot.clogged = false;
        slot.clogHealth = 1;
        this.audio.playInhibitorCleared();
        this.addFloatText(slot.x, slot.y - 22, 'INHIBITOR EJECTED!', '#c084fc', 15);
      } else {
        this.audio.playClick();
        this.addFloatText(slot.x, slot.y - 18, 'TAP / BOOST!', '#e9d5ff', 13);
      }
      return;
    }

    // Place or reconfigure active-site enzyme shape
    if (slot.status === 'empty' || slot.shape !== this.selectedShape) {
      slot.shape = this.selectedShape;
      slot.status = 'active';
      slot.stress = Math.min(slot.stress, 0.15);
      slot.clogged = false;
      slot.catalyzeFlash = 0.45;
      this.audio.playPlace();
      this.spawnBurst(slot.x, slot.y, ENZYME_SPECS[this.selectedShape].color, 'spark', 8);
      this.addFloatText(
        slot.x,
        slot.y - 24,
        `${ENZYME_SPECS[this.selectedShape].label}`,
        ENZYME_SPECS[this.selectedShape].hex,
        14,
      );
    }
  }

  public triggerCoolFlush(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.energy < ENERGY_COSTS.coolFlush) {
      this.addFloatText(
        this.layout.coolBtn.x + this.layout.coolBtn.w / 2,
        this.layout.coolBtn.y - 12,
        `Need ${ENERGY_COSTS.coolFlush}⚡`,
        '#fb7185',
        14,
      );
      return false;
    }
    this.energy -= ENERGY_COSTS.coolFlush;
    this.temp = Math.max(TEMP_MIN, Math.round(this.temp - 14));
    this.coolFlashTimer = 0.7;
    if (this.weather.active && this.weather.kind === 'thermal_surge') {
      this.weather.active = false;
      this.weather.timer = 0;
    }
    for (const s of this.slots) {
      if (s.status === 'active') {
        s.stress = Math.max(0, s.stress - 0.5);
        this.spawnBurst(s.x, s.y, 0x7dd3fc, 'frost', 7);
      }
    }
    this.audio.playCoolFlush();
    this.addFloatText(this.layout.w / 2, this.layout.vatRect.y + 42, 'COOLING FLUSH! -14°C', '#7dd3fc', 22);
    return true;
  }

  public triggerSubstrateBoost(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.energy < ENERGY_COSTS.substrateBoost) {
      this.addFloatText(
        this.layout.boostBtn.x + this.layout.boostBtn.w / 2,
        this.layout.boostBtn.y - 12,
        `Need ${ENERGY_COSTS.substrateBoost}⚡`,
        '#fb7185',
        14,
      );
      return false;
    }
    this.energy -= ENERGY_COSTS.substrateBoost;
    this.substrateBoostTimer = 6.5;

    // Outcompete all active-site competitive inhibitors!
    let cleared = 0;
    for (const s of this.slots) {
      if (s.status === 'active' && s.clogged) {
        s.clogged = false;
        s.clogHealth = 1;
        cleared++;
        this.spawnBurst(s.x, s.y, 0xc084fc, 'spark', 12);
      }
    }
    this.audio.playSubstrateBoost();
    this.addFloatText(
      this.layout.w / 2,
      this.layout.vatRect.y + 42,
      cleared > 0 ? `SUBSTRATE SURGE! ${cleared} INHIBITOR OUTCOMPETED!` : 'SUBSTRATE CONCENTRATION BOOST!',
      '#fde047',
      20,
    );
    return true;
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
    this.renderAll();
  }

  private stepSimulation(dt: number): void {
    this.elapsedTime += dt;
    const isPlaying = this.screen === 'playing';
    const isDemo = this.screen === 'title';

    if (this.coolFlashTimer > 0) this.coolFlashTimer = Math.max(0, this.coolFlashTimer - dt);
    if (this.substrateBoostTimer > 0) this.substrateBoostTimer = Math.max(0, this.substrateBoostTimer - dt);

    if (isPlaying) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      this.energy = Math.min(this.maxEnergy, this.energy + dt * 4.2);

      if (this.combo > 0) {
        this.comboDecayTimer -= dt;
        if (this.comboDecayTimer <= 0) {
          this.combo = 0;
        }
      }

      // Timed Weather Events (Thermal Surges & pH Drifts)
      this.updateWeather(dt);
    }

    // Spawn substrates / mutators / inhibitors
    if (isPlaying || isDemo) {
      this.spawnTimer -= dt * (this.substrateBoostTimer > 0 ? 1.85 : 1);
      if (this.spawnTimer <= 0) {
        const lvl = this.getCurrentLevel();
        this.spawnTimer = isDemo ? 1.9 : lvl.spawnInterval * (0.85 + Math.random() * 0.3);
        this.spawnMolecule(isDemo);
      }
    }

    // Update enzymes (kinetics, stress, denaturation, steam wisps)
    let rateSum = 0;
    let activeCount = 0;
    let maxStress = 0;

    for (const s of this.slots) {
      if (s.catalyzeFlash > 0) s.catalyzeFlash = Math.max(0, s.catalyzeFlash - dt * 2.4);
      if (s.busyTimer > 0) s.busyTimer = Math.max(0, s.busyTimer - dt);
      if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);

      if (s.status !== 'active' || !s.shape) continue;
      activeCount++;

      const kin = computeEnzymeKinetics(s.shape, this.temp, this.ph, s.shieldTimer > 0);
      s.lastRate = kin.rate * (this.substrateBoostTimer > 0 ? 1.25 : 1);
      rateSum += s.clogged ? s.lastRate * 0.15 : s.lastRate;

      if (isPlaying) {
        s.stress = Math.max(0, Math.min(1, s.stress + kin.stressRate * dt));
        maxStress = Math.max(maxStress, s.stress);

        // Emit rising steam wisps when heat/pH stressed
        if (s.stress > 0.28) {
          s.sweatTimer -= dt;
          if (s.sweatTimer <= 0) {
            s.sweatTimer = 0.25 - s.stress * 0.14;
            this.particles.push({
              x: s.x + (Math.random() - 0.5) * this.layout.slotRadius * 0.9,
              y: s.y - this.layout.slotRadius * 0.65,
              vx: (Math.random() - 0.5) * 14,
              vy: -28 - Math.random() * 24,
              life: 0.75,
              maxLife: 0.75,
              size: 5 + s.stress * 5,
              color: 0xf1f5f9,
              kind: 'steam',
            });
          }
        }

        // Permanent Denaturation when stress hits 1.0!
        if (s.stress >= 1.0) {
          s.status = 'denatured';
          s.shape = null;
          s.clogged = false;
          s.shieldTimer = 0;
          this.lives = Math.max(0, this.lives - 1);
          this.combo = 0;
          this.audio.playDenature();
          this.spawnBurst(s.x, s.y, 0xf87171, 'debris', 16);
          this.addFloatText(s.x, s.y - 26, 'DENATURED! TAP TO CLEAR', '#fb7185', 16);
        }
      }
    }

    this.avgRate = activeCount > 0 ? rateSum / activeCount : 0.2;

    // Update ambience & danger alarm soundscape
    this.audio.updateAmbience(dt, maxStress, isPlaying);

    // Update molecules flowing along assembly-line lanes
    this.updateMolecules(dt, isPlaying);

    // Ambient vat bubbles
    if (Math.random() < dt * 5) {
      const vr = this.layout.vatRect;
      this.particles.push({
        x: vr.x + Math.random() * vr.w,
        y: vr.y + vr.h - 6,
        vx: (Math.random() - 0.5) * 8,
        vy: -18 - Math.random() * 22,
        life: 1.8,
        maxLife: 1.8,
        size: 2.5 + Math.random() * 4,
        color: 0x7dd3fc,
        kind: 'bubble',
      });
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // Win / Loss checks
    if (isPlaying) {
      const lvl = this.getCurrentLevel();
      if (this.products >= lvl.quota) {
        this.handleLevelWin();
      } else if (this.lives <= 0 || this.timeLeft <= 0) {
        this.handleGameOver();
      }
    }
  }

  private updateWeather(dt: number): void {
    const lvl = this.getCurrentLevel();
    if (lvl.surgeInterval > 500) return;

    if (!this.weather.active) {
      this.surgeCountdown -= dt;
      if (this.surgeCountdown <= 0) {
        const roll = Math.random();
        if (roll < 0.62 || lvl.id === 2) {
          this.weather = {
            active: true,
            kind: 'thermal_surge',
            label: 'THERMAL SURGE! +HEAT',
            timer: 8.5,
            duration: 8.5,
            tempDelta: 2.9, // °C per second
            phDelta: 0,
            warningTimer: 0,
          };
        } else if (roll < 0.82) {
          this.weather = {
            active: true,
            kind: 'acid_drift',
            label: 'ACIDIC SPIKE! pH DROPPING',
            timer: 7.5,
            duration: 7.5,
            tempDelta: 0,
            phDelta: -0.45,
            warningTimer: 0,
          };
        } else {
          this.weather = {
            active: true,
            kind: 'alkaline_drift',
            label: 'ALKALINE SPIKE! pH RISING',
            timer: 7.5,
            duration: 7.5,
            tempDelta: 0,
            phDelta: 0.45,
            warningTimer: 0,
          };
        }
        this.surgeCountdown = lvl.surgeInterval;
        this.addFloatText(this.layout.w / 2, this.layout.vatRect.y + 38, this.weather.label, '#fca5a5', 20);
      }
    } else {
      this.weather.timer -= dt;
      if (this.weather.tempDelta !== 0) {
        this.temp = Math.min(TEMP_MAX, Math.max(TEMP_MIN, this.temp + this.weather.tempDelta * dt));
      }
      if (this.weather.phDelta !== 0) {
        this.ph = Math.min(PH_MAX, Math.max(PH_MIN, Math.round((this.ph + this.weather.phDelta * dt) * 100) / 100));
      }
      if (this.weather.timer <= 0) {
        this.weather.active = false;
      }
    }
  }

  private spawnMolecule(isDemo: boolean): void {
    const lvl = this.getCurrentLevel();
    const lane = Math.floor(Math.random() * lvl.lanes);
    const laneY = this.layout.laneYs[lane] ?? this.layout.vatRect.y + 80;
    const shape = lvl.shapes[Math.floor(Math.random() * lvl.shapes.length)];

    let kind: MoleculeData['kind'] = 'substrate';
    let nextShape = shape;

    if (!isDemo) {
      const r = Math.random();
      if (r < lvl.inhibitorChance && this.substrateBoostTimer <= 0) {
        kind = 'inhibitor';
      } else if (r < lvl.inhibitorChance + lvl.mutatorChance && lvl.shapes.length > 1) {
        kind = 'mutating';
        const others = lvl.shapes.filter((s) => s !== shape);
        nextShape = others[Math.floor(Math.random() * others.length)];
      }
    }

    const baseSpeed = (this.layout.vatRect.w / 10.5) * (0.92 + Math.random() * 0.16);
    const mol: MoleculeData = {
      id: this.nextMolId++,
      lane,
      x: this.layout.vatRect.x - 16,
      y: laneY,
      baseY: laneY,
      speed: baseSpeed,
      kind,
      shape,
      nextShape,
      mutateTimer: 3.1,
      mutateDuration: 3.1,
      phase: Math.random() * Math.PI * 2,
      scale: 1,
      catalyzingSlotId: null,
      alpha: 1,
    };
    this.molecules.push(mol);

    if (kind === 'inhibitor') {
      const sp = this.add.image(mol.x, mol.y, 'inhibitor_bot').setDepth(24);
      this.floatingInhibSprites.set(mol.id, sp);
    }
  }

  private updateMolecules(dt: number, isPlaying: boolean): void {
    const vr = this.layout.vatRect;
    const bindDist = this.layout.slotRadius * 0.92;

    for (let i = this.molecules.length - 1; i >= 0; i--) {
      const m = this.molecules[i];
      const speedMult = m.kind === 'product' ? 1.45 : this.substrateBoostTimer > 0 ? 1.35 : 1;
      m.x += m.speed * speedMult * dt;
      m.y = m.baseY + Math.sin(this.elapsedTime * 3.5 + m.phase) * 4;

      // Fast-mutating substrate shifts shape mid-lane!
      if (m.kind === 'mutating') {
        m.mutateTimer -= dt;
        if (m.mutateTimer <= 0) {
          m.shape = m.nextShape;
          m.kind = 'substrate';
          if (isPlaying) this.audio.playMutate();
          this.spawnBurst(m.x, m.y, ENZYME_SPECS[m.shape].color, 'spark', 7);
        }
      }

      // Check collision with active slots in same lane
      if (m.kind !== 'product') {
        for (const s of this.slots) {
          if (s.lane !== m.lane || s.status !== 'active' || !s.shape) continue;
          const dx = m.x - (s.x - this.layout.slotRadius * 0.25);
          if (Math.abs(dx) > bindDist) continue;

          if (m.kind === 'inhibitor') {
            if (!s.clogged) {
              s.clogged = true;
              s.clogHealth = 1;
              if (isPlaying) {
                this.audio.playInhibitorClog();
                this.addFloatText(s.x, s.y - 24, 'INHIBITED! BOOST!', '#c084fc', 15);
              }
              this.removeMoleculeAt(i);
              break;
            }
          } else if (m.shape === s.shape) {
            if (s.clogged) {
              // High substrate concentration during boost outcompetes inhibitor!
              if (this.substrateBoostTimer > 0) {
                s.clogged = false;
                s.clogHealth = 1;
                this.audio.playInhibitorCleared();
                this.addFloatText(s.x, s.y - 24, 'OUTCOMPETED!', '#fde047', 15);
              }
              continue;
            }
            if (s.busyTimer > 0) continue;

            // Successful Lock-and-Key Catalysis!
            const rate = Math.max(0.18, s.lastRate);
            s.busyTimer = Math.max(0.22, 0.72 / rate);
            s.catalyzeFlash = 1.0;

            m.kind = 'product';
            m.x = s.x + this.layout.slotRadius * 0.65;

            if (isPlaying) {
              this.products++;
              this.combo++;
              this.maxCombo = Math.max(this.maxCombo, this.combo);
              this.comboDecayTimer = 4.6;
              this.energy = Math.min(this.maxEnergy, this.energy + 9);

              const chainBonus = Math.min(4, 1 + Math.floor(this.combo / 3));
              const pts = Math.round(100 * rate * chainBonus);
              this.score += pts;

              this.audio.playCatalyze(this.combo);
              this.spawnBurst(s.x, s.y, 0x6ee7b7, 'spark', 10);
              this.addFloatText(
                s.x,
                s.y - 26,
                this.combo >= 3 ? `+${pts}  x${this.combo} CHAIN!` : `+${pts}`,
                this.combo >= 3 ? '#fde047' : '#6ee7b7',
                this.combo >= 3 ? 19 : 16,
              );
            }
            break;
          }
        }
      }

      // Remove offscreen molecules
      if (i < this.molecules.length && m.x > vr.x + vr.w + 36) {
        this.removeMoleculeAt(i);
      }
    }
  }

  private removeMoleculeAt(index: number): void {
    const m = this.molecules[index];
    if (m) {
      const sp = this.floatingInhibSprites.get(m.id);
      if (sp) {
        sp.destroy();
        this.floatingInhibSprites.delete(m.id);
      }
    }
    this.molecules.splice(index, 1);
  }

  private handleLevelWin(): void {
    this.audio.playLevelWin();
    const timeBonus = Math.round(this.timeLeft * 15);
    this.score += timeBonus;
    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
    }
    if (this.levelIndex + 2 > this.saveData.unlockedLevel) {
      this.saveData.unlockedLevel = Math.min(LEVELS.length, this.levelIndex + 2);
    }
    persistSaveData(this.saveData);

    this.screen = this.levelIndex >= LEVELS.length - 1 ? 'victory' : 'level_clear';
    this.refreshOverlayContent();
  }

  private handleGameOver(): void {
    this.audio.playGameOver();
    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
      persistSaveData(this.saveData);
    }
    this.screen = 'gameover';
    this.refreshOverlayContent();
  }

  private spawnBurst(x: number, y: number, color: number, kind: ParticleData['kind'], count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 35 + Math.random() * 80;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 3 + Math.random() * 4,
        color,
        kind,
      });
    }
  }

  private addFloatText(x: number, y: number, text: string, color: string, size = 16): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -36,
      text,
      color,
      life: 1.05,
      maxLife: 1.05,
      size,
    });
  }

  private renderAll(): void {
    const g = this.worldGfx;
    const u = this.uiGfx;
    g.clear();
    u.clear();

    const { vatRect, laneYs, slotRadius, molRadius, w, h, topBarH, compact } = this.layout;
    const lvl = this.getCurrentLevel();

    // 1. Reaction Vat Assembly-Line Conveyor Channels
    for (let i = 0; i < laneYs.length; i++) {
      const ly = laneYs[i];
      const chH = slotRadius * 1.15;
      g.fillStyle(0x041d28, 0.55);
      g.fillRoundedRect(vatRect.x + 8, ly - chH / 2, vatRect.w - 16, chH, chH / 2);
      g.lineStyle(2, 0x22d3ee, 0.25);
      g.strokeRoundedRect(vatRect.x + 8, ly - chH / 2, vatRect.w - 16, chH, chH / 2);

      // Animated directional flow chevrons
      const spacing = 54;
      const offset = (this.elapsedTime * (this.substrateBoostTimer > 0 ? 75 : 42)) % spacing;
      g.lineStyle(2, 0x38bdf8, 0.28);
      for (let cx = vatRect.x + 28 + offset; cx < vatRect.x + vatRect.w - 28; cx += spacing) {
        g.beginPath();
        g.moveTo(cx - 5, ly - 7);
        g.lineTo(cx + 3, ly);
        g.lineTo(cx - 5, ly + 7);
        g.strokePath();
      }
    }

    // 2. Slot Pads, Enzymes, Debris, Shields, and Clogged Inhibitors
    let maxStress = 0;
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      maxStress = Math.max(maxStress, s.stress);

      // Recessed socket pad
      g.fillStyle(0x062938, 0.85);
      g.fillCircle(s.x, s.y, slotRadius * 1.08);
      g.lineStyle(
        2.5,
        s.status === 'denatured' ? 0xf87171 : s.status === 'empty' ? 0x38bdf8 : 0x6ee7b7,
        s.status === 'empty' ? 0.55 : 0.35,
      );
      g.strokeCircle(s.x, s.y, slotRadius * 1.08);

      if (s.status === 'empty') {
        // Subtle '+' placement cue
        g.lineStyle(2.5, 0x7dd3fc, 0.45);
        g.lineBetween(s.x - 8, s.y, s.x + 8, s.y);
        g.lineBetween(s.x, s.y - 8, s.x, s.y + 8);
      } else if (s.status === 'active') {
        drawEnzymePocket(g, s, slotRadius, this.elapsedTime);
      }

      // Sync raster sprites for Debris, Thermal Shield, and Clogged Inhibitor
      const debrisSp = this.spritePoolDebris[i];
      if (debrisSp) {
        if (s.status === 'denatured') {
          debrisSp.setVisible(true).setPosition(s.x, s.y).setDisplaySize(slotRadius * 2.0, slotRadius * 2.0);
        } else {
          debrisSp.setVisible(false);
        }
      }

      const shieldSp = this.spritePoolShield[i];
      if (shieldSp) {
        if (s.status === 'active' && s.shieldTimer > 0) {
          const pulse = 1 + Math.sin(this.elapsedTime * 5) * 0.04;
          shieldSp
            .setVisible(true)
            .setPosition(s.x, s.y)
            .setDisplaySize(slotRadius * 2.45 * pulse, slotRadius * 2.45 * pulse)
            .setAlpha(s.shieldTimer < 3 ? 0.45 + 0.45 * Math.sin(this.elapsedTime * 14) : 0.9);
        } else {
          shieldSp.setVisible(false);
        }
      }

      const inhibSp = this.spritePoolInhib[i];
      if (inhibSp) {
        if (s.status === 'active' && s.clogged) {
          const jiggle = Math.sin(this.elapsedTime * 10 + s.id) * 2;
          inhibSp
            .setVisible(true)
            .setPosition(s.x - slotRadius * 0.52 + jiggle, s.y)
            .setDisplaySize(slotRadius * 1.05, slotRadius * 1.05);
        } else {
          inhibSp.setVisible(false);
        }
      }
    }

    // 3. Molecules flowing along lanes
    for (const m of this.molecules) {
      if (m.kind === 'inhibitor') {
        const sp = this.floatingInhibSprites.get(m.id);
        if (sp) {
          sp.setPosition(m.x, m.y).setDisplaySize(molRadius * 2.4, molRadius * 2.4);
        }
      } else {
        drawMolecule(g, m, molRadius, this.elapsedTime);
      }
    }

    // 4. Particles (steam wisps, frost, sparks, bubbles)
    for (const p of this.particles) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife));
      if (p.kind === 'steam') {
        g.fillStyle(0xf8fafc, a * 0.45);
        g.fillCircle(p.x, p.y, p.size * (1.3 - a * 0.4));
      } else if (p.kind === 'bubble') {
        g.lineStyle(1.4, p.color, a * 0.45);
        g.strokeCircle(p.x, p.y, p.size);
      } else {
        g.fillStyle(p.color, a);
        g.fillCircle(p.x, p.y, p.size * a);
      }
    }

    // 5. Pulsing Red Danger Border on Vat during Thermal Surge or High Stress
    if (this.screen === 'playing' && (maxStress > 0.35 || this.weather.active)) {
      const intensity = Math.max(maxStress, this.weather.active ? 0.65 : 0);
      const pulse = 0.45 + 0.55 * Math.sin(this.elapsedTime * (8 + intensity * 8));
      u.lineStyle(6, 0xef4444, intensity * pulse * 0.85);
      u.strokeRoundedRect(vatRect.x, vatRect.y, vatRect.w, vatRect.h, 14);
    }

    // Frosty blue flash during Cooling Flush
    if (this.coolFlashTimer > 0) {
      u.fillStyle(0x7dd3fc, this.coolFlashTimer * 0.25);
      u.fillRoundedRect(vatRect.x, vatRect.y, vatRect.w, vatRect.h, 14);
    }

    // 6. Top HUD Bar
    u.fillStyle(0x051f2b, 0.92);
    u.fillRect(0, 0, w, topBarH);
    u.lineStyle(2, 0x164e63, 0.85);
    u.lineBetween(0, topBarH, w, topBarH);

    // Mute button
    const mb = this.layout.muteBtn;
    u.fillStyle(0x0e384b, 0.95);
    u.fillRoundedRect(mb.x, mb.y, mb.w, mb.h, 8);
    u.lineStyle(1.5, 0x38bdf8, 0.6);
    u.strokeRoundedRect(mb.x, mb.y, mb.w, mb.h, 8);

    // 7. Bottom Control Deck Panels
    const { paletteRect, dialsRect, graphRect, tempTrack, phTrack, coolBtn, boostBtn, shieldBtn } = this.layout;
    for (const rect of [paletteRect, dialsRect, graphRect]) {
      u.fillStyle(0x051f2b, 0.92);
      u.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 12);
      u.lineStyle(2, 0x1e5c72, 0.85);
      u.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 12);
    }

    // Enzyme Palette Buttons
    for (const shape of ENZYME_ORDER) {
      const b = this.layout.enzymeBtns[shape];
      const unlocked = lvl.shapes.includes(shape);
      const selected = this.tool === 'enzyme' && this.selectedShape === shape;
      const spec = ENZYME_SPECS[shape];

      u.fillStyle(selected ? 0x0f4c5c : 0x082a38, unlocked ? 0.98 : 0.5);
      u.fillRoundedRect(b.x, b.y, b.w, b.h, 10);
      u.lineStyle(selected ? 3 : 1.5, selected ? 0xfef08a : spec.color, unlocked ? 0.95 : 0.35);
      u.strokeRoundedRect(b.x, b.y, b.w, b.h, 10);

      const iconR = Math.min(b.w * 0.3, (b.h - 22) * 0.42);
      drawEnzymeIcon(u, shape, b.x + b.w / 2, b.y + (b.h - 16) * 0.5, iconR, unlocked);

      this.txtEnzymeLabels[shape]
        .setText(unlocked ? `${spec.optTemp}° pH${spec.optPh}` : 'LOCKED')
        .setColor(unlocked ? '#e2e8f0' : '#64748b');
    }

    // Shield Toggle Button
    const shieldArmed = this.tool === 'shield';
    const canShield = this.energy >= ENERGY_COSTS.shield;
    u.fillStyle(shieldArmed ? 0x0891b2 : canShield ? 0x0c4a6e : 0x1e293b, 0.95);
    u.fillRoundedRect(shieldBtn.x, shieldBtn.y, shieldBtn.w, shieldBtn.h, 9);
    u.lineStyle(shieldArmed ? 2.5 : 1.5, shieldArmed ? 0xfef08a : 0x67e8f9, canShield ? 0.95 : 0.35);
    u.strokeRoundedRect(shieldBtn.x, shieldBtn.y, shieldBtn.w, shieldBtn.h, 9);

    // Temp Slider Track + Optimal Zone Highlight + Handle
    this.drawSlider(
      u,
      tempTrack,
      (this.temp - TEMP_MIN) / (TEMP_MAX - TEMP_MIN),
      (ENZYME_SPECS[this.selectedShape].optTemp - ENZYME_SPECS[this.selectedShape].tempTol * 0.78 - TEMP_MIN) /
        (TEMP_MAX - TEMP_MIN),
      (ENZYME_SPECS[this.selectedShape].optTemp + ENZYME_SPECS[this.selectedShape].tempTol * 0.78 - TEMP_MIN) /
        (TEMP_MAX - TEMP_MIN),
      0xfb923c,
      'TEMP',
    );

    // pH Slider Track + Optimal Zone Highlight + Handle
    this.drawSlider(
      u,
      phTrack,
      (this.ph - PH_MIN) / (PH_MAX - PH_MIN),
      (ENZYME_SPECS[this.selectedShape].optPh - ENZYME_SPECS[this.selectedShape].phTol * 0.92 - PH_MIN) /
        (PH_MAX - PH_MIN),
      (ENZYME_SPECS[this.selectedShape].optPh + ENZYME_SPECS[this.selectedShape].phTol * 0.92 - PH_MIN) /
        (PH_MAX - PH_MIN),
      0x38bdf8,
      'pH',
    );

    // Energy Bar
    const eBarX = dialsRect.x + (compact ? 84 : 106);
    const eBarY = coolBtn.y - (compact ? 12 : 16);
    const eBarW = Math.max(40, dialsRect.w - (compact ? 94 : 116));
    u.fillStyle(0x03151e, 0.9);
    u.fillRoundedRect(eBarX, eBarY, eBarW, 8, 4);
    u.fillStyle(0xfbbf24, 1);
    u.fillRoundedRect(eBarX, eBarY, eBarW * (this.energy / this.maxEnergy), 8, 4);

    // Cool Flush & Substrate Boost Buttons
    const canCool = this.energy >= ENERGY_COSTS.coolFlush;
    u.fillStyle(canCool ? 0x0284c7 : 0x1e293b, 0.95);
    u.fillRoundedRect(coolBtn.x, coolBtn.y, coolBtn.w, coolBtn.h, 9);
    u.lineStyle(2, 0x7dd3fc, canCool ? 0.95 : 0.3);
    u.strokeRoundedRect(coolBtn.x, coolBtn.y, coolBtn.w, coolBtn.h, 9);

    const canBoost = this.energy >= ENERGY_COSTS.substrateBoost;
    u.fillStyle(this.substrateBoostTimer > 0 ? 0xd97706 : canBoost ? 0x059669 : 0x1e293b, 0.95);
    u.fillRoundedRect(boostBtn.x, boostBtn.y, boostBtn.w, boostBtn.h, 9);
    u.lineStyle(2, 0xfde047, canBoost || this.substrateBoostTimer > 0 ? 0.95 : 0.3);
    u.strokeRoundedRect(boostBtn.x, boostBtn.y, boostBtn.w, boostBtn.h, 9);

    // Live Rate & Activation Energy Oscilloscope Curves
    const cloggedCount = this.slots.filter((s) => s.status === 'active' && s.clogged).length;
    drawLiveRateCurves(
      u,
      graphRect.x,
      graphRect.y,
      graphRect.w,
      graphRect.h,
      this.temp,
      this.ph,
      this.selectedShape,
      this.avgRate,
      cloggedCount,
    );

    // 8. Update HUD Text Strings
    this.txtLevel.setText(`LVL ${lvl.id}: ${lvl.name}`);
    this.txtQuota.setText(`PRODUCTS ${this.products}/${lvl.quota}`);
    const mins = Math.floor(this.timeLeft / 60);
    const secs = Math.floor(this.timeLeft % 60);
    this.txtTimer
      .setText(`${mins}:${secs < 10 ? '0' : ''}${secs}`)
      .setColor(this.timeLeft < 15 ? '#fb7185' : '#fef08a');
    this.txtScore.setText(`SCORE ${this.score}`);
    this.txtLives.setText('♥'.repeat(this.lives) + '♡'.repeat(Math.max(0, this.maxLives - this.lives)));

    this.txtCombo.setVisible(this.screen === 'playing' && this.combo >= 2).setText(`x${this.combo} CHAIN!`);
    this.txtWeather
      .setVisible(this.screen === 'playing' && this.weather.active)
      .setText(`⚠ ${this.weather.label} (${Math.ceil(this.weather.timer)}s)`);
    this.txtTip.setVisible(this.screen === 'playing').setText(lvl.tip);

    this.txtTempVal.setText(`${Math.round(this.temp)}°C`);
    this.txtPhVal.setText(`pH ${this.ph.toFixed(1)}`);
    this.txtEnergyVal.setText(`ATP ${Math.floor(this.energy)}⚡`);
    this.txtCoolLabel.setText(compact ? `COOL (${ENERGY_COSTS.coolFlush}⚡)` : `COOL FLUSH (${ENERGY_COSTS.coolFlush}⚡)`);
    this.txtBoostLabel.setText(
      this.substrateBoostTimer > 0
        ? `BOOST ${Math.ceil(this.substrateBoostTimer)}s`
        : compact
          ? `BOOST (${ENERGY_COSTS.substrateBoost}⚡)`
          : `SUBSTRATE BOOST (${ENERGY_COSTS.substrateBoost}⚡)`,
    );
    this.txtShieldLabel.setText(
      shieldArmed ? 'TAP ENZYME TO SHIELD' : `THERMAL SHIELD (${ENERGY_COSTS.shield}⚡)`,
    );
    this.txtMuteLabel.setText(this.audio.isMuted() ? '🔇' : '🔊');

    this.txtRateTitle.setText('RATE');
    this.txtEaTitle.setText('Ea BARRIER');
    this.txtRatePct.setText(`${Math.round(this.avgRate * 100)}%`);

    // 9. Update floating text pool
    for (let i = 0; i < this.floatTextPool.length; i++) {
      const obj = this.floatTextPool[i];
      const data = this.floatingTexts[i];
      if (data) {
        obj
          .setVisible(true)
          .setPosition(data.x, data.y)
          .setText(data.text)
          .setColor(data.color)
          .setFontSize(data.size)
          .setAlpha(Math.min(1, data.life / (data.maxLife * 0.45)));
      } else {
        obj.setVisible(false);
      }
    }
  }

  private drawSlider(
    g: Phaser.GameObjects.Graphics,
    track: Rect,
    normVal: number,
    optMin: number,
    optMax: number,
    accent: number,
    label: string,
  ): void {
    const cy = track.y + track.h / 2;

    // Label pill on left of track
    g.fillStyle(0x0b3446, 0.9);
    g.fillRoundedRect(track.x - 46, track.y + 1, 40, track.h - 2, 5);

    // Track base
    g.fillStyle(0x03151e, 0.95);
    g.fillRoundedRect(track.x, cy - 5, track.w, 10, 5);

    // Optimal green zone band for selected enzyme
    const cMin = Math.max(0, Math.min(1, optMin));
    const cMax = Math.max(0, Math.min(1, optMax));
    g.fillStyle(0x10b981, 0.55);
    g.fillRoundedRect(track.x + cMin * track.w, cy - 5, Math.max(6, (cMax - cMin) * track.w), 10, 4);

    // Danger red end cap for high temperature
    if (label === 'TEMP') {
      g.fillStyle(0xef4444, 0.45);
      g.fillRoundedRect(track.x + cMax * track.w, cy - 5, Math.max(4, (1 - cMax) * track.w), 10, 4);
    }

    // Thumb knob
    const kx = track.x + Math.max(0, Math.min(1, normVal)) * track.w;
    g.fillStyle(accent, 1);
    g.fillCircle(kx, cy, track.h * 0.52);
    g.lineStyle(2.5, 0xffffff, 0.95);
    g.strokeCircle(kx, cy, track.h * 0.52);
  }

  private getSnapshot(): GameStateSnapshot {
    const lvl = this.getCurrentLevel();
    return {
      screen: this.screen,
      level: lvl.id,
      score: this.score,
      highScore: Math.max(this.score, this.saveData.highScore),
      lives: this.lives,
      maxLives: this.maxLives,
      products: this.products,
      quota: lvl.quota,
      combo: this.combo,
      maxCombo: this.maxCombo,
      energy: Math.round(this.energy),
      maxEnergy: this.maxEnergy,
      temp: Math.round(this.temp * 10) / 10,
      ph: Math.round(this.ph * 10) / 10,
      timeLeft: Math.round(this.timeLeft * 10) / 10,
      avgRate: Math.round(this.avgRate * 100) / 100,
      activeEnzymes: this.slots.filter((s) => s.status === 'active').length,
      denaturedCount: this.slots.filter((s) => s.status === 'denatured').length,
      cloggedCount: this.slots.filter((s) => s.status === 'active' && s.clogged).length,
      substrateBoostTimer: Math.round(this.substrateBoostTimer * 10) / 10,
      weather: this.weather.active ? this.weather.kind : null,
      player: {
        selectedShape: this.selectedShape,
        tool: this.tool,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
        self.renderAll();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame(level?: number) {
        self.score = 0;
        self.maxCombo = 0;
        self.setupLevel(typeof level === 'number' ? level - 1 : 0, false);
        self.screen = 'playing';
        self.refreshOverlayContent();
        self.renderAll();
      },
      restart() {
        self.setupLevel(self.levelIndex, false);
        self.screen = 'playing';
        self.refreshOverlayContent();
        self.renderAll();
      },
      setTemp(temp: number) {
        self.temp = Math.max(TEMP_MIN, Math.min(TEMP_MAX, temp));
        self.renderAll();
      },
      setPh(ph: number) {
        self.ph = Math.max(PH_MIN, Math.min(PH_MAX, ph));
        self.renderAll();
      },
      triggerCoolFlush() {
        return self.triggerCoolFlush();
      },
      triggerSubstrateBoost() {
        return self.triggerSubstrateBoost();
      },
    };
  }
}

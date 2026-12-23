import Phaser from 'phaser';
import { sound } from '../audio';
import {
  BELT_ZONES,
  BIOLOGY_FACTS,
  PALETTE,
  STATIONS,
  STATION_ORDER,
  STOMACH_PH,
  SURGE_CONFIG,
  WAVES,
} from '../config';
import type {
  FoodStage,
  GameScreen,
  GameStateSnapshot,
  NutrientType,
  StationId,
} from '../types';

interface FoodEntity {
  id: number;
  nutrient: NutrientType;
  stage: FoodStage;
  t: number; // 0..1 along conveyor belt
  laneOffsetY: number;
  sprite: Phaser.GameObjects.Sprite;
  bubbleBg: Phaser.GameObjects.Graphics;
  bubbleText: Phaser.GameObjects.Text;
  enteredStomach: boolean;
  absorbed: boolean;
  waterReclaimed: boolean;
  clogged: boolean;
  flashTimer: number;
  baseScale: number;
  isDemo: boolean;
}

interface FloatingPopup {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface ParticleDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface ResidueGlob {
  t: number;
  offsetY: number;
  radius: number;
}

interface DockButtonUI {
  id: StationId;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  tankFill: Phaser.GameObjects.Rectangle;
  titleText: Phaser.GameObjects.Text;
  keyText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  width: number;
  height: number;
  pulseTimer: number;
}

export class GameScene extends Phaser.Scene {
  // Core state
  private screen: GameScreen = 'title';
  private score = 0;
  private lives = 5;
  private waveIndex = 0;
  private waveItemCursor = 0;
  private nextSpawnTimer = 1.0;
  private waveBannerTimer = 0;
  private combo = 0;
  private bestCombo = 0;
  private stomachPh = STOMACH_PH.start;
  private clogPercent = 0;
  private nutrientsAbsorbed = 0;
  private nutrientsTotalFinished = 0;
  private waterReclaimed = 0;
  private surgeTimeLeft = 0;
  private activeStation: StationId | null = null;
  private paused = false;
  private elapsedTime = 0;
  private nextFoodId = 1;
  private demoSpawnTimer = 0.6;
  private acidBubbleTimer = 0;
  private lastGamepadButtons: boolean[] = [];

  // Station tanks & cooldowns
  private stationTank: Record<StationId, number> = {
    mouth: 100,
    hcl: 100,
    pepsin: 100,
    liver: 100,
    pancreas: 100,
  };
  private stationRecoil: Record<StationId, number> = {
    mouth: 0,
    hcl: 0,
    pepsin: 0,
    liver: 0,
    pancreas: 0,
  };

  // Layout geometry (updated by layoutScene)
  private viewW = 1280;
  private viewH = 720;
  private beltLeft = 40;
  private beltRight = 1240;
  private beltY = 390;
  private beltH = 110;
  private isCompact = false;
  private isTouch = false;

  // World display objects
  private bgImage!: Phaser.GameObjects.Image;
  private beltTile!: Phaser.GameObjects.TileSprite;
  private zoneOverlayGfx!: Phaser.GameObjects.Graphics;
  private residueGfx!: Phaser.GameObjects.Graphics;
  private reticleGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private phGaugeGfx!: Phaser.GameObjects.Graphics;
  private phValueText!: Phaser.GameObjects.Text;
  private phAlertText!: Phaser.GameObjects.Text;

  private stationSprites: Partial<Record<StationId, Phaser.GameObjects.Image>> = {};
  private stationLabels: Phaser.GameObjects.Text[] = [];
  private colonSprite!: Phaser.GameObjects.Image;
  private colonLabel!: Phaser.GameObjects.Text;
  private villiLabel!: Phaser.GameObjects.Text;
  private villiSprites: Phaser.GameObjects.Sprite[] = [];
  private bonusVilliSprites: Phaser.GameObjects.Sprite[] = [];

  // Entities & VFX
  private foods: FoodEntity[] = [];
  private popups: FloatingPopup[] = [];
  private particles: ParticleDot[] = [];
  private residues: ResidueGlob[] = [];

  // HUD & Dock
  private hudBg!: Phaser.GameObjects.Graphics;
  private hudWaveText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudAbsorbText!: Phaser.GameObjects.Text;
  private hudComboText!: Phaser.GameObjects.Text;
  private hudClogText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private dockButtons: Partial<Record<StationId, DockButtonUI>> = {};

  // Banners & Overlays
  private waveBannerContainer!: Phaser.GameObjects.Container;
  private waveBannerBg!: Phaser.GameObjects.Graphics;
  private waveBannerTitle!: Phaser.GameObjects.Text;
  private waveBannerSub!: Phaser.GameObjects.Text;

  private titleOverlay!: Phaser.GameObjects.Container;
  private summaryOverlay!: Phaser.GameObjects.Container;

  // Resize listener reference for clean teardown
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.score = 0;
    this.lives = 5;
    this.waveIndex = 0;
    this.waveItemCursor = 0;
    this.nextSpawnTimer = 1.0;
    this.waveBannerTimer = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.stomachPh = STOMACH_PH.start;
    this.clogPercent = 0;
    this.nutrientsAbsorbed = 0;
    this.nutrientsTotalFinished = 0;
    this.waterReclaimed = 0;
    this.surgeTimeLeft = 0;
    this.activeStation = null;
    this.paused = false;
    this.elapsedTime = 0;
    this.foods = [];
    this.popups = [];
    this.particles = [];
    this.residues = [];
    this.villiSprites = [];
    this.bonusVilliSprites = [];
    this.stationSprites = {};
    this.stationLabels = [];
    this.dockButtons = {};
    this.isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    for (const id of STATION_ORDER) {
      this.stationTank[id] = 100;
      this.stationRecoil[id] = 0;
    }
  }

  public create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.bgDark);

    // 1. Background illustration
    this.bgImage = this.add.image(0, 0, 'bg_lab').setOrigin(0.5).setDepth(0);

    // 2. Conveyor belt TileSprite (seamless horizontal loop)
    this.beltTile = this.add.tileSprite(0, 0, 1024, 128, 'belt_tile').setOrigin(0.5).setDepth(5);

    // 3. Zone highlights, residue globs, lock-on reticles
    this.zoneOverlayGfx = this.add.graphics().setDepth(6);
    this.residueGfx = this.add.graphics().setDepth(7);

    // 4. Villi clusters (top and bottom of Small Intestine)
    for (let i = 0; i < 4; i++) {
      const sp = this.add.sprite(0, 0, 'villi_wave', 0).setDepth(i < 2 ? 4 : 18);
      sp.play('villi_sway');
      sp.anims.setProgress((i * 0.27) % 1);
      if (i < 2) sp.setFlipY(true); // top villi hang downward into lumen
      this.villiSprites.push(sp);
    }
    // Extra bonus villi fingers (sprout during Enzyme Surge!)
    for (let i = 0; i < 4; i++) {
      const sp = this.add.sprite(0, 0, 'villi_wave', 0).setDepth(i < 2 ? 4 : 19).setVisible(false);
      sp.play('villi_sway');
      sp.anims.setProgress(((i + 0.5) * 0.25) % 1);
      if (i < 2) sp.setFlipY(true);
      sp.setTint(0xffd166);
      this.bonusVilliSprites.push(sp);
    }

    // 5. Organ station props (interactive!)
    this.createStationProps();

    // 6. Reticles & spray particles
    this.reticleGfx = this.add.graphics().setDepth(22);
    this.particleGfx = this.add.graphics().setDepth(25);

    // 7. Stomach pH gauge
    this.phGaugeGfx = this.add.graphics().setDepth(20);
    this.phValueText = this.add.text(0, 0, 'pH 2.2', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '16px',
      color: '#fff6e8',
      stroke: '#3b1d2e',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(21);
    this.phAlertText = this.add.text(0, 0, 'PUMP HCl!', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '14px',
      color: '#fde047',
      stroke: '#3b1d2e',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(21).setVisible(false);

    // 8. Top HUD Bar & Bottom Control Dock
    this.createHud();
    this.createControlDock();
    this.createWaveBanner();
    this.createTitleOverlay();
    this.createSummaryOverlay();

    // 9. Input bindings (keyboard + first-gesture audio unlock)
    this.bindInputs();

    // 10. Initial responsive layout + resize listener
    this.layoutScene(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.clearAllFoods();
    });

    // Spawn 2 demo foods right away so the live title world looks alive
    this.spawnFood('starch', true, 0.16);
    this.spawnFood('protein', true, 0.52);

    // Register global handle for playtesting & debugging
    this.registerGameHandle();
  }

  private createStationProps(): void {
    const configs: Array<{ id: StationId; tex: string; label: string }> = [
      { id: 'mouth', tex: 'station_mouth', label: 'MOUTH' },
      { id: 'pepsin', tex: 'station_stomach', label: 'STOMACH' },
      { id: 'liver', tex: 'station_liver', label: 'LIVER / BILE' },
      { id: 'pancreas', tex: 'station_pancreas', label: 'PANCREAS' },
    ];

    for (const cfg of configs) {
      const img = this.add.image(0, 0, cfg.tex).setDepth(12).setInteractive({ useHandCursor: true });
      img.on('pointerdown', () => {
        sound.unlockAndStartBgm();
        if (this.screen !== 'playing') return;
        if (cfg.id === 'pepsin' && this.stomachPh > STOMACH_PH.optimalMax) {
          // Clicking stomach when alkaline pumps HCl!
          this.triggerStation('hcl');
        } else {
          this.triggerStation(cfg.id);
        }
      });
      this.stationSprites[cfg.id] = img;

      const txt = this.add.text(0, 0, cfg.label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#fff6e8',
        stroke: '#3b1d2e',
        strokeThickness: 4,
      }).setOrigin(0.5).setDepth(14);
      this.stationLabels.push(txt);
    }

    this.colonSprite = this.add.image(0, 0, 'colon_reclaimer').setDepth(12);
    this.colonLabel = this.add.text(0, 0, 'COLON H2O', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '14px',
      color: '#bae6fd',
      stroke: '#3b1d2e',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(14);

    this.villiLabel = this.add.text(0, 0, 'VILLI ABSORB', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '14px',
      color: '#fbcfe8',
      stroke: '#3b1d2e',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(14);
  }

  private createHud(): void {
    this.hudBg = this.add.graphics().setDepth(40);
    const baseStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#fff6e8',
      stroke: '#3b1d2e',
      strokeThickness: 4,
    };

    this.hudWaveText = this.add.text(0, 0, 'WAVE 1/3', { ...baseStyle, color: '#fde68a' }).setOrigin(0, 0.5).setDepth(41);
    this.hudScoreText = this.add.text(0, 0, 'SCORE 0', { ...baseStyle, color: '#ffffff' }).setOrigin(0, 0.5).setDepth(41);
    this.hudAbsorbText = this.add.text(0, 0, 'NUTRIENTS 0%', { ...baseStyle, color: '#86efac' }).setOrigin(0, 0.5).setDepth(41);
    this.hudComboText = this.add.text(0, 0, 'COMBO x0', { ...baseStyle, color: '#7dd3fc' }).setOrigin(0, 0.5).setDepth(41);
    this.hudClogText = this.add.text(0, 0, 'CLOG 0%', { ...baseStyle, color: '#fca5a5' }).setOrigin(0, 0.5).setDepth(41);

    // Mute toggle button
    this.muteBtnContainer = this.add.container(0, 0).setDepth(42);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add.text(0, 0, sound.isMuted() ? 'MUTE' : 'SFX', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '14px',
      color: '#fff6e8',
    }).setOrigin(0.5);
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtnContainer.setInteractive(new Phaser.Geom.Rectangle(-28, -22, 56, 44), Phaser.Geom.Rectangle.Contains);
    this.muteBtnContainer.on('pointerdown', () => {
      sound.unlockAndStartBgm();
      const muted = sound.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
      this.drawMuteButton();
    });
  }

  private drawMuteButton(): void {
    const muted = sound.isMuted();
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(muted ? 0x6b2c3e : 0x452035, 0.95);
    this.muteBtnBg.fillRoundedRect(-28, -20, 56, 40, 10);
    this.muteBtnBg.lineStyle(3, muted ? 0xf87171 : PALETTE.gold, 1);
    this.muteBtnBg.strokeRoundedRect(-28, -20, 56, 40, 10);
  }

  private createControlDock(): void {
    for (const id of STATION_ORDER) {
      const meta = STATIONS[id];
      const container = this.add.container(0, 0).setDepth(42);
      const bg = this.add.graphics();
      const tankFill = this.add.rectangle(0, 0, 100, 8, meta.color).setOrigin(0, 0.5);
      const titleText = this.add.text(0, 0, meta.label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#fff6e8',
        stroke: '#3b1d2e',
        strokeThickness: 4,
      }).setOrigin(0.5);
      const keyText = this.add.text(0, 0, `[${meta.hotkey}/${meta.hotkeyAlt}]`, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#fef08a',
      }).setOrigin(0.5);
      const subText = this.add.text(0, 0, meta.roleTip, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#f5d0fe',
      }).setOrigin(0.5);

      container.add([bg, tankFill, titleText, keyText, subText]);

      const btn: DockButtonUI = {
        id,
        container,
        bg,
        tankFill,
        titleText,
        keyText,
        subText,
        width: 150,
        height: 68,
        pulseTimer: 0,
      };
      this.dockButtons[id] = btn;
    }
  }

  private drawDockButton(btn: DockButtonUI, highlight = false): void {
    const meta = STATIONS[btn.id];
    const w = btn.width;
    const h = btn.height;
    const tankRatio = Phaser.Math.Clamp(this.stationTank[btn.id] / 100, 0, 1);

    btn.bg.clear();
    // Drop shadow
    btn.bg.fillStyle(PALETTE.inkPlum, 0.85);
    btn.bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 14);
    // Main pill body
    btn.bg.fillStyle(highlight ? meta.color : 0x4b2239, 0.96);
    btn.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    // Accent header strip
    btn.bg.fillStyle(meta.color, highlight ? 0.35 : 0.25);
    btn.bg.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.45, 10);
    // Outline
    btn.bg.lineStyle(3, highlight ? 0xffffff : meta.color, 1);
    btn.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    // Tank bar trough
    const barW = w - 20;
    const barY = h / 2 - 11;
    btn.bg.fillStyle(0x26101d, 0.9);
    btn.bg.fillRoundedRect(-barW / 2, barY - 4, barW, 8, 4);

    btn.tankFill.setPosition(-barW / 2, barY);
    btn.tankFill.setSize(Math.max(2, barW * tankRatio), 7);
    btn.tankFill.setFillStyle(tankRatio < 0.2 ? PALETTE.warnRed : meta.color);
  }

  private createWaveBanner(): void {
    this.waveBannerContainer = this.add.container(0, 0).setDepth(55).setVisible(false);
    this.waveBannerBg = this.add.graphics();
    this.waveBannerTitle = this.add.text(0, -10, 'WAVE 1: MORNING SNACK', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '26px',
      color: '#fde047',
      stroke: '#3b1d2e',
      strokeThickness: 5,
    }).setOrigin(0.5);
    this.waveBannerSub = this.add.text(0, 18, '', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '15px',
      color: '#fff6e8',
    }).setOrigin(0.5);
    this.waveBannerContainer.add([this.waveBannerBg, this.waveBannerTitle, this.waveBannerSub]);
  }

  private showWaveBanner(title: string, subtitle: string): void {
    this.waveBannerTitle.setText(title);
    this.waveBannerSub.setText(subtitle);
    const bw = Math.min(this.viewW - 40, Math.max(400, this.waveBannerSub.width + 56));
    this.waveBannerBg.clear();
    this.waveBannerBg.fillStyle(0x3b1d2e, 0.94);
    this.waveBannerBg.fillRoundedRect(-bw / 2, -36, bw, 72, 16);
    this.waveBannerBg.lineStyle(3, PALETTE.gold, 1);
    this.waveBannerBg.strokeRoundedRect(-bw / 2, -36, bw, 72, 16);
    const bannerY = this.isCompact ? 76 : 98;
    this.waveBannerContainer.setPosition(this.viewW / 2, bannerY);
    this.waveBannerContainer.setVisible(true).setAlpha(1);
    this.waveBannerTimer = 2.4;
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(70);
    this.rebuildTitleOverlay();
  }

  private rebuildTitleOverlay(): void {
    this.titleOverlay.removeAll(true);
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 460 || w < 720;

    // Subtle warm vignette scrim so live conveyor shines behind
    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x24101c, 0.56);
    this.titleOverlay.add(scrim);

    const cardW = Math.min(w - 32, compact ? 640 : 740);
    const cardH = Math.min(h - 24, compact ? 330 : 450);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x3b1d2e, 0.95);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
    card.lineStyle(5, PALETTE.gold, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
    this.titleOverlay.add(card);

    // Title
    const titleTxt = this.add.text(cx, cy - cardH / 2 + (compact ? 42 : 58), 'ENZYME EXPRESS', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: compact ? '38px' : '54px',
      color: '#ffd166',
      stroke: '#24101c',
      strokeThickness: 8,
    }).setOrigin(0.5);
    this.titleOverlay.add(titleTxt);

    const subTxt = this.add.text(cx, titleTxt.y + (compact ? 30 : 42), 'Digestive System Assembly Line', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '15px' : '20px',
      color: '#fde68a',
    }).setOrigin(0.5);
    this.titleOverlay.add(subTxt);

    // 4-step biology legend boxes
    const steps = [
      { color: PALETTE.mouthBlue, title: '1. MOUTH', body: 'Amylase breaks Starch' },
      { color: PALETTE.hclAmber, title: '2. STOMACH', body: 'HCl (pH~2) + Pepsin -> Protein' },
      { color: PALETTE.liverGreen, title: '3. LIVER', body: 'Bile emulsifies Fat globules' },
      { color: PALETTE.pancreasPurple, title: '4. PANCREAS', body: 'Finishes Fats & Proteins for Villi' },
    ];

    const stepGap = 10;
    const boxW = (cardW - 44 - stepGap * 3) / 4;
    const boxH = compact ? 74 : 96;
    const startX = cx - cardW / 2 + 22 + boxW / 2;
    const rowY = subTxt.y + (compact ? 60 : 84);

    steps.forEach((st, idx) => {
      const bx = startX + idx * (boxW + stepGap);
      const g = this.add.graphics();
      g.fillStyle(0x522840, 0.95);
      g.fillRoundedRect(bx - boxW / 2, rowY - boxH / 2, boxW, boxH, 12);
      g.lineStyle(3, st.color, 1);
      g.strokeRoundedRect(bx - boxW / 2, rowY - boxH / 2, boxW, boxH, 12);
      this.titleOverlay.add(g);

      const t1 = this.add.text(bx, rowY - boxH * 0.22, st.title, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '16px',
        color: '#ffffff',
      }).setOrigin(0.5);
      const t2 = this.add.text(bx, rowY + boxH * 0.16, st.body, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#f5d0fe',
        align: 'center',
        wordWrap: { width: boxW - 12 },
      }).setOrigin(0.5);
      this.titleOverlay.add([t1, t2]);
    });

    // Controls hint (device-aware)
    const ctrlCopy = this.isTouch
      ? 'Tap organ stations or dock buttons to spray enzymes!'
      : 'Click buttons or press 1-4 / Q-W-E-R to spray, SPACE to pump HCl acid!';
    const ctrlTxt = this.add.text(cx, rowY + boxH / 2 + (compact ? 22 : 34), ctrlCopy, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '13px' : '15px',
      color: '#bae6fd',
      align: 'center',
      wordWrap: { width: cardW - 40 },
    }).setOrigin(0.5);
    this.titleOverlay.add(ctrlTxt);

    // Big Start CTA button
    const btnW = compact ? 210 : 250;
    const btnH = compact ? 50 : 62;
    const btnY = cy + cardH / 2 - (compact ? 42 : 56);
    const btnContainer = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (over: boolean): void => {
      btnBg.clear();
      btnBg.fillStyle(0x1f0d18, 0.9);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
      btnBg.fillStyle(over ? 0x34d399 : 0x10b981, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      btnBg.lineStyle(4, 0xfff6e8, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    };
    drawBtn(false);
    const btnLabel = this.add.text(0, 0, 'START MEAL', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: compact ? '24px' : '30px',
      color: '#ffffff',
      stroke: '#164e3f',
      strokeThickness: 5,
    }).setOrigin(0.5);
    btnContainer.add([btnBg, btnLabel]);
    btnContainer.setInteractive(new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), Phaser.Geom.Rectangle.Contains);
    btnContainer.on('pointerover', () => drawBtn(true));
    btnContainer.on('pointerout', () => drawBtn(false));
    btnContainer.on('pointerdown', () => {
      sound.unlockAndStartBgm();
      sound.play('click');
      this.startMeal();
    });
    this.titleOverlay.add(btnContainer);

    this.titleOverlay.setVisible(this.screen === 'title');
  }

  private createSummaryOverlay(): void {
    this.summaryOverlay = this.add.container(0, 0).setDepth(75).setVisible(false);
  }

  private rebuildSummaryOverlay(): void {
    this.summaryOverlay.removeAll(true);
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 460 || w < 720;

    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x24101c, 0.68);
    this.summaryOverlay.add(scrim);

    const cardW = Math.min(w - 32, compact ? 600 : 680);
    const cardH = Math.min(h - 24, compact ? 320 : 420);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x3b1d2e, 0.96);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
    card.lineStyle(5, PALETTE.gold, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
    this.summaryOverlay.add(card);

    const absorbPct = this.getAbsorptionPercent();
    const grade = absorbPct >= 90 ? 'S' : absorbPct >= 75 ? 'A' : absorbPct >= 55 ? 'B' : 'C';
    const gradeColor = grade === 'S' ? '#fde047' : grade === 'A' ? '#4ade80' : grade === 'B' ? '#38bdf8' : '#fb923c';

    const header = this.add.text(cx, cy - cardH / 2 + (compact ? 38 : 52), 'MEAL DIGESTED!', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: compact ? '32px' : '44px',
      color: '#ffd166',
      stroke: '#24101c',
      strokeThickness: 7,
    }).setOrigin(0.5);
    this.summaryOverlay.add(header);

    const gradeBadge = this.add.text(cx + cardW / 2 - 58, cy - cardH / 2 + 52, `GRADE ${grade}`, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: compact ? '22px' : '28px',
      color: gradeColor,
      stroke: '#24101c',
      strokeThickness: 5,
    }).setOrigin(0.5);
    this.summaryOverlay.add(gradeBadge);

    // 4 Stat cards
    const stats = [
      { label: 'SCORE', value: `${this.score}`, color: PALETTE.gold },
      { label: 'ABSORBED', value: `${absorbPct}%`, color: PALETTE.goodGreen },
      { label: 'H2O SAVED', value: `${this.waterReclaimed}`, color: PALETTE.colonAqua },
      { label: 'BEST COMBO', value: `x${this.bestCombo}`, color: PALETTE.pancreasPurple },
    ];
    const gap = 12;
    const sw = (cardW - 48 - gap * 3) / 4;
    const sh = compact ? 74 : 92;
    const sx0 = cx - cardW / 2 + 24 + sw / 2;
    const sy = cy - (compact ? 18 : 16);

    stats.forEach((st, idx) => {
      const x = sx0 + idx * (sw + gap);
      const g = this.add.graphics();
      g.fillStyle(0x522840, 0.95);
      g.fillRoundedRect(x - sw / 2, sy - sh / 2, sw, sh, 12);
      g.lineStyle(3, st.color, 1);
      g.strokeRoundedRect(x - sw / 2, sy - sh / 2, sw, sh, 12);
      this.summaryOverlay.add(g);

      const l = this.add.text(x, sy - sh * 0.22, st.label, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#f5d0fe',
      }).setOrigin(0.5);
      const v = this.add.text(x, sy + sh * 0.16, st.value, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '22px' : '28px',
        color: '#ffffff',
      }).setOrigin(0.5);
      this.summaryOverlay.add([l, v]);
    });

    // Biology takeaway
    const fact = BIOLOGY_FACTS[Math.floor(this.score / 100) % BIOLOGY_FACTS.length];
    const factText = this.add.text(cx, sy + sh / 2 + (compact ? 26 : 42), `Lab Note: ${fact}`, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '13px' : '15px',
      color: '#fde68a',
      align: 'center',
      wordWrap: { width: cardW - 48 },
    }).setOrigin(0.5);
    this.summaryOverlay.add(factText);

    // Replay CTA
    const btnW = compact ? 210 : 240;
    const btnH = compact ? 48 : 58;
    const btnY = cy + cardH / 2 - (compact ? 38 : 52);
    const btnContainer = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (over: boolean): void => {
      btnBg.clear();
      btnBg.fillStyle(0x1f0d18, 0.9);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
      btnBg.fillStyle(over ? 0x38bdf8 : 0x0ea5e9, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      btnBg.lineStyle(4, 0xfff6e8, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    };
    drawBtn(false);
    const btnLabel = this.add.text(0, 0, 'PLAY AGAIN', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: compact ? '22px' : '28px',
      color: '#ffffff',
      stroke: '#0c4a6e',
      strokeThickness: 5,
    }).setOrigin(0.5);
    btnContainer.add([btnBg, btnLabel]);
    btnContainer.setInteractive(new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH), Phaser.Geom.Rectangle.Contains);
    btnContainer.on('pointerover', () => drawBtn(true));
    btnContainer.on('pointerout', () => drawBtn(false));
    btnContainer.on('pointerdown', () => {
      sound.unlockAndStartBgm();
      sound.play('click');
      this.startMeal();
    });
    this.summaryOverlay.add(btnContainer);

    this.summaryOverlay.setVisible(this.screen === 'gameover');
  }

  private bindInputs(): void {
    this.input.on('pointerdown', () => {
      sound.unlockAndStartBgm();
    });

    const kb = this.input.keyboard;
    if (!kb) return;

    const bind = (key: string, fn: () => void): void => {
      kb.on(`keydown-${key}`, () => {
        sound.unlockAndStartBgm();
        fn();
      });
    };

    bind('ONE', () => this.screen === 'playing' && this.triggerStation('mouth'));
    bind('Q', () => this.screen === 'playing' && this.triggerStation('mouth'));

    bind('SPACE', () => {
      if (this.screen === 'title' || this.screen === 'gameover') {
        sound.play('click');
        this.startMeal();
      } else {
        this.triggerStation('hcl');
      }
    });
    bind('A', () => this.screen === 'playing' && this.triggerStation('hcl'));
    bind('F', () => this.screen === 'playing' && this.triggerStation('hcl'));

    bind('TWO', () => this.screen === 'playing' && this.triggerStation('pepsin'));
    bind('W', () => this.screen === 'playing' && this.triggerStation('pepsin'));

    bind('THREE', () => this.screen === 'playing' && this.triggerStation('liver'));
    bind('E', () => this.screen === 'playing' && this.triggerStation('liver'));

    bind('FOUR', () => this.screen === 'playing' && this.triggerStation('pancreas'));
    bind('R', () => this.screen === 'playing' && this.triggerStation('pancreas'));

    bind('ENTER', () => {
      if (this.screen === 'title' || this.screen === 'gameover') {
        sound.play('click');
        this.startMeal();
      }
    });

    bind('M', () => {
      const muted = sound.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
      this.drawMuteButton();
    });
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = w;
    this.viewH = h;
    this.isCompact = h < 480 || w < 760;

    // Background cover fit
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Belt layout
    this.beltLeft = Math.round(w * 0.03);
    this.beltRight = Math.round(w * 0.97);
    const beltW = this.beltRight - this.beltLeft;
    this.beltY = Math.round(h * (this.isCompact ? 0.54 : 0.56));
    this.beltH = Phaser.Math.Clamp(Math.round(h * 0.165), 62, 122);

    this.beltTile.setPosition(w / 2, this.beltY);
    this.beltTile.setSize(beltW, this.beltH);
    const tileScale = this.beltH / 512;
    this.beltTile.setTileScale(tileScale, tileScale);

    // Organ stations above the belt
    const stationY = this.beltY - this.beltH * 0.98;
    const stationScale = Phaser.Math.Clamp((this.beltH * 1.15) / 256, 0.28, 0.54);
    const labelOffsetY = -(128 * stationScale) - (this.isCompact ? 10 : 14);

    const stationLayout: Array<{ id: StationId; t: number }> = [
      { id: 'mouth', t: STATIONS.mouth.beltT },
      { id: 'pepsin', t: 0.325 },
      { id: 'liver', t: STATIONS.liver.beltT },
      { id: 'pancreas', t: STATIONS.pancreas.beltT },
    ];

    stationLayout.forEach((sl, idx) => {
      const sx = this.beltTToX(sl.t);
      const sp = this.stationSprites[sl.id];
      if (sp) {
        sp.setPosition(sx, stationY).setScale(stationScale);
      }
      const lbl = this.stationLabels[idx];
      if (lbl) {
        lbl.setPosition(sx, stationY + labelOffsetY).setFontSize(this.isCompact ? '12px' : '14px');
      }
    });

    // Colon unit
    const colonX = this.beltTToX(0.925);
    this.colonSprite.setPosition(colonX, stationY).setScale(stationScale * 0.96);
    this.colonLabel.setPosition(colonX, stationY + labelOffsetY).setFontSize(this.isCompact ? '12px' : '14px');

    // Waving velvet villi along Small Intestine (top and bottom edge)
    const villiScale = Phaser.Math.Clamp((this.beltH * 1.18) / 512, 0.18, 0.36);
    const villiTs = [0.775, 0.835];
    for (let i = 0; i < 4; i++) {
      const sp = this.villiSprites[i];
      const vx = this.beltTToX(villiTs[i % 2]);
      const vy = i < 2
        ? this.beltY - this.beltH * 0.62
        : this.beltY + this.beltH * 0.62;
      sp.setPosition(vx, vy).setScale(villiScale);
    }
    const bonusTs = [0.748, 0.862];
    for (let i = 0; i < 4; i++) {
      const sp = this.bonusVilliSprites[i];
      const vx = this.beltTToX(bonusTs[i % 2]);
      const vy = i < 2
        ? this.beltY - this.beltH * 0.65
        : this.beltY + this.beltH * 0.65;
      sp.setPosition(vx, vy).setScale(villiScale * 0.96);
    }
    this.villiLabel.setPosition(this.beltTToX(0.805), stationY + labelOffsetY).setFontSize(this.isCompact ? '12px' : '14px');

    // Draw target zone markers on belt
    this.drawBeltZones();

    // Top HUD Bar (clear of top-left host menu on phones)
    const hudH = this.isCompact ? 38 : 48;
    const hudTop = this.isCompact ? 8 : 12;
    const hudLeft = this.isCompact ? 64 : 18;
    const hudRight = w - 76;
    const hudW = Math.max(240, hudRight - hudLeft);
    const hudMidY = hudTop + hudH / 2;

    this.hudBg.clear();
    this.hudBg.fillStyle(PALETTE.inkPlum, 0.90);
    this.hudBg.fillRoundedRect(hudLeft, hudTop, hudW, hudH, 14);
    this.hudBg.lineStyle(3, PALETTE.gold, 0.9);
    this.hudBg.strokeRoundedRect(hudLeft, hudTop, hudW, hudH, 14);

    const hudFontSize = this.isCompact ? '13px' : '17px';
    const slots = [
      this.hudWaveText,
      this.hudScoreText,
      this.hudAbsorbText,
      this.hudComboText,
      this.hudClogText,
    ];
    const slotW = (hudW - 24) / slots.length;
    slots.forEach((txt, i) => {
      txt.setFontSize(hudFontSize);
      txt.setPosition(hudLeft + 14 + i * slotW, hudMidY);
    });

    this.muteBtnContainer.setPosition(w - 40, hudMidY);
    this.drawMuteButton();

    // Bottom Control Dock (5 tactile buttons)
    const dockPadX = this.isCompact ? 12 : 24;
    const dockGap = this.isCompact ? 8 : 14;
    const dockW = w - dockPadX * 2;
    const btnW = Math.floor((dockW - dockGap * (STATION_ORDER.length - 1)) / STATION_ORDER.length);
    const btnH = this.isCompact ? 54 : 74;
    const dockY = h - btnH / 2 - (this.isCompact ? 10 : 16);

    STATION_ORDER.forEach((id, idx) => {
      const btn = this.dockButtons[id];
      if (!btn) return;
      btn.width = btnW;
      btn.height = btnH;
      const bx = dockPadX + btnW / 2 + idx * (btnW + dockGap);
      btn.container.setPosition(bx, dockY);

      btn.titleText.setFontSize(this.isCompact ? '14px' : '18px');
      btn.titleText.setPosition(0, this.isCompact ? -12 : -17);
      btn.keyText.setFontSize(this.isCompact ? '11px' : '12px');
      btn.keyText.setPosition(0, this.isCompact ? 5 : 4);
      btn.keyText.setVisible(!this.isTouch);
      btn.subText.setFontSize(this.isCompact ? '10px' : '11px');
      btn.subText.setPosition(0, this.isCompact ? 6 : 18);
      btn.subText.setVisible(!this.isCompact || this.isTouch);

      // Re-bind hit area to match updated button size
      btn.container.removeInteractive();
      btn.container.setInteractive(
        new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH),
        Phaser.Geom.Rectangle.Contains
      );
      btn.container.removeAllListeners('pointerdown');
      btn.container.on('pointerdown', () => {
        sound.unlockAndStartBgm();
        if (this.screen === 'playing') {
          this.triggerStation(id);
        }
      });

      this.drawDockButton(btn, false);
    });

    // Update Stomach pH gauge position
    this.drawStomachPhGauge();

    // Re-center overlays
    this.rebuildTitleOverlay();
    if (this.screen === 'gameover') {
      this.rebuildSummaryOverlay();
    }
  }

  private drawBeltZones(): void {
    this.zoneOverlayGfx.clear();
    const zoneSpecs: Array<{ minT: number; maxT: number; color: number }> = [
      { minT: STATIONS.mouth.hitMinT, maxT: STATIONS.mouth.hitMaxT, color: PALETTE.mouthBlue },
      { minT: STATIONS.pepsin.hitMinT, maxT: STATIONS.pepsin.hitMaxT, color: PALETTE.hclAmber },
      { minT: STATIONS.liver.hitMinT, maxT: STATIONS.liver.hitMaxT, color: PALETTE.liverGreen },
      { minT: STATIONS.pancreas.hitMinT, maxT: STATIONS.pancreas.hitMaxT, color: PALETTE.pancreasPurple },
      { minT: BELT_ZONES.villiStartT, maxT: BELT_ZONES.villiEndT, color: PALETTE.villiPink },
      { minT: BELT_ZONES.colonStartT, maxT: BELT_ZONES.colonEndT, color: PALETTE.colonAqua },
    ];

    for (const z of zoneSpecs) {
      const x1 = this.beltTToX(z.minT);
      const x2 = this.beltTToX(z.maxT);
      this.zoneOverlayGfx.fillStyle(z.color, 0.16);
      this.zoneOverlayGfx.fillRoundedRect(x1, this.beltY - this.beltH * 0.42, x2 - x1, this.beltH * 0.84, 10);
      this.zoneOverlayGfx.lineStyle(2, z.color, 0.55);
      this.zoneOverlayGfx.strokeRoundedRect(x1, this.beltY - this.beltH * 0.42, x2 - x1, this.beltH * 0.84, 10);
    }
  }

  private drawStomachPhGauge(): void {
    const sx = this.beltTToX(0.325);
    const gy = this.beltY + this.beltH * 0.72;
    const gw = this.isCompact ? 116 : 148;
    const gh = this.isCompact ? 14 : 18;
    const isAcidic = this.stomachPh <= STOMACH_PH.optimalMax;

    this.phGaugeGfx.clear();
    // Backing plate
    this.phGaugeGfx.fillStyle(PALETTE.inkPlum, 0.92);
    this.phGaugeGfx.fillRoundedRect(sx - gw / 2 - 8, gy - gh / 2 - 6, gw + 16, gh + 12, 10);
    this.phGaugeGfx.lineStyle(2, isAcidic ? PALETTE.goodGreen : PALETTE.warnRed, 1);
    this.phGaugeGfx.strokeRoundedRect(sx - gw / 2 - 8, gy - gh / 2 - 6, gw + 16, gh + 12, 10);

    // Optimal pH ~2 zone (left 30% of bar)
    const optFrac = (STOMACH_PH.optimalMax - STOMACH_PH.min) / (STOMACH_PH.max - STOMACH_PH.min);
    this.phGaugeGfx.fillStyle(PALETTE.hclAmber, 0.45);
    this.phGaugeGfx.fillRoundedRect(sx - gw / 2, gy - gh / 2, gw * optFrac, gh, 5);

    // Alkaline zone (right side)
    this.phGaugeGfx.fillStyle(0x64748b, 0.35);
    this.phGaugeGfx.fillRoundedRect(sx - gw / 2 + gw * optFrac, gy - gh / 2, gw * (1 - optFrac), gh, 5);

    // Current pH needle
    const phFrac = Phaser.Math.Clamp(
      (this.stomachPh - STOMACH_PH.min) / (STOMACH_PH.max - STOMACH_PH.min),
      0,
      1
    );
    const nx = sx - gw / 2 + gw * phFrac;
    this.phGaugeGfx.fillStyle(isAcidic ? 0x4ade80 : 0xf87171, 1);
    this.phGaugeGfx.fillRoundedRect(nx - 4, gy - gh / 2 - 3, 8, gh + 6, 3);

    this.phValueText.setPosition(sx, gy + gh / 2 + (this.isCompact ? 11 : 14));
    this.phValueText.setText(`pH ${this.stomachPh.toFixed(1)} ${isAcidic ? '(ACID OK)' : '(TOO HIGH)'}`);
    this.phValueText.setColor(isAcidic ? '#86efac' : '#fca5a5');
    this.phValueText.setFontSize(this.isCompact ? '12px' : '14px');

    this.phAlertText.setPosition(sx, this.beltY - this.beltH * 0.48);
    this.phAlertText.setVisible(this.screen === 'playing' && !isAcidic);
  }

  private beltTToX(t: number): number {
    return this.beltLeft + (this.beltRight - this.beltLeft) * t;
  }

  public startMeal(): void {
    this.screen = 'playing';
    this.score = 0;
    this.lives = 5;
    this.waveIndex = 0;
    this.waveItemCursor = 0;
    this.nextSpawnTimer = 0.8;
    this.combo = 0;
    this.bestCombo = 0;
    this.stomachPh = STOMACH_PH.start;
    this.clogPercent = 0;
    this.nutrientsAbsorbed = 0;
    this.nutrientsTotalFinished = 0;
    this.waterReclaimed = 0;
    this.surgeTimeLeft = 0;
    this.residues = [];
    for (const id of STATION_ORDER) {
      this.stationTank[id] = 100;
      this.stationRecoil[id] = 0;
    }

    this.clearAllFoods();
    this.titleOverlay.setVisible(false);
    this.summaryOverlay.setVisible(false);
    this.setBonusVilliVisible(false);

    const wave = WAVES[0];
    this.showWaveBanner(wave.title, wave.subtitle);
    this.updateHudTexts();
  }

  private clearAllFoods(): void {
    for (const f of this.foods) {
      f.sprite.destroy();
      f.bubbleBg.destroy();
      f.bubbleText.destroy();
    }
    this.foods = [];
  }

  private spawnFood(nutrient: NutrientType, isDemo = false, startT = 0.01): void {
    const texKey = nutrient === 'starch' ? 'food_starch' : nutrient === 'protein' ? 'food_protein' : 'food_fat';
    const baseBodyPx = nutrient === 'starch' ? 275 : 240;
    const targetPx = Phaser.Math.Clamp(this.beltH * 0.68, 44, 78);
    const baseScale = targetPx / baseBodyPx;

    const laneOffsetY = (Math.random() - 0.5) * (this.beltH * 0.16);
    const x = this.beltTToX(startT);
    const y = this.beltY + laneOffsetY;

    const sprite = this.add.sprite(x, y, texKey, 0).setScale(baseScale).setDepth(15);
    const bubbleBg = this.add.graphics().setDepth(19);
    const bubbleText = this.add.text(x, y - targetPx * 0.65, '', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: this.isCompact ? '11px' : '13px',
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(20);

    const entity: FoodEntity = {
      id: this.nextFoodId++,
      nutrient,
      stage: 'raw',
      t: startT,
      laneOffsetY,
      sprite,
      bubbleBg,
      bubbleText,
      enteredStomach: startT > 0.25,
      absorbed: false,
      waterReclaimed: false,
      clogged: false,
      flashTimer: 0,
      baseScale,
      isDemo,
    };

    this.updateFoodBubble(entity);
    this.foods.push(entity);
  }

  private getNeededStation(food: FoodEntity): StationId | null {
    if (food.stage === 'absorbable') return null;
    if (food.nutrient === 'starch') {
      if (food.t <= STATIONS.mouth.hitMaxT + 0.04) return 'mouth';
      return 'pancreas'; // Pancreatic amylase can salvage missed starch
    }
    if (food.nutrient === 'protein') {
      if (food.stage === 'raw') return 'pepsin';
      if (food.stage === 'partial') return 'pancreas';
    }
    if (food.nutrient === 'fat') {
      if (food.stage === 'raw') return 'liver';
      if (food.stage === 'partial') return 'pancreas';
    }
    return null;
  }

  private updateFoodBubble(food: FoodEntity): void {
    const needed = this.getNeededStation(food);
    let label = 'ABSORB!';
    let color = PALETTE.goodGreen;

    if (needed === 'mouth') {
      label = 'AMYLASE';
      color = PALETTE.mouthBlue;
    } else if (needed === 'pepsin') {
      label = this.stomachPh > STOMACH_PH.optimalMax ? 'HCl + PEPSIN' : 'PEPSIN';
      color = this.stomachPh > STOMACH_PH.optimalMax ? PALETTE.hclAmber : PALETTE.pepsinCoral;
    } else if (needed === 'liver') {
      label = 'BILE';
      color = PALETTE.liverGreen;
    } else if (needed === 'pancreas') {
      label = food.nutrient === 'fat' ? 'LIPASE' : 'PANCREAS';
      color = PALETTE.pancreasPurple;
    }

    food.bubbleText.setText(label);
    const padX = 12;
    const bw = Math.max(54, food.bubbleText.width + padX);
    const bh = this.isCompact ? 18 : 22;
    const bx = food.sprite.x;
    const by = food.sprite.y - this.beltH * 0.48;

    food.bubbleText.setPosition(bx, by);
    food.bubbleBg.clear();
    food.bubbleBg.fillStyle(PALETTE.inkPlum, 0.92);
    food.bubbleBg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 9);
    food.bubbleBg.lineStyle(2, color, 1);
    food.bubbleBg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 9);
    // Tiny speech pointer triangle
    food.bubbleBg.fillStyle(color, 1);
    food.bubbleBg.fillTriangle(bx - 4, by + bh / 2, bx + 4, by + bh / 2, bx, by + bh / 2 + 5);
  }

  public triggerStation(id: StationId): boolean {
    if (this.screen !== 'playing') return false;
    const meta = STATIONS[id];
    this.activeStation = id;

    // Check tank level
    if (this.stationTank[id] < meta.tankCost) {
      sound.play('mismatch', 0.9);
      this.spawnPopup(this.beltTToX(meta.beltT), this.beltY - this.beltH * 0.65, 'RECHARGING!', '#fca5a5');
      return false;
    }

    this.stationTank[id] = Math.max(0, this.stationTank[id] - meta.tankCost);
    this.stationRecoil[id] = 1.0;

    const btn = this.dockButtons[id];
    if (btn) {
      btn.pulseTimer = 0.22;
      this.drawDockButton(btn, true);
    }

    // Special case: Stomach HCl Acid pump
    if (id === 'hcl') {
      sound.play('hcl');
      this.stomachPh = Math.max(STOMACH_PH.min, this.stomachPh - STOMACH_PH.hclDrop);
      const sx = this.beltTToX(0.325);
      this.spawnSprayBurst(sx, this.beltY - this.beltH * 0.55, PALETTE.hclAmber, 16);
      this.spawnPopup(sx, this.beltY - this.beltH * 0.72, `HCl PUMPED! pH ${this.stomachPh.toFixed(1)}`, '#fde047');
      this.drawStomachPhGauge();
      if (navigator.vibrate) navigator.vibrate(12);
      return true;
    }

    // Enzyme spray VFX
    sound.play('spray');
    const sx = this.beltTToX(meta.beltT);
    this.spawnSprayBurst(sx, this.beltY - this.beltH * 0.45, meta.color, 14);

    // Find food items inside this station's hit window
    const candidates = this.foods.filter(
      (f) => !f.isDemo && !f.absorbed && f.t >= meta.hitMinT && f.t <= meta.hitMaxT
    );

    if (candidates.length === 0) {
      this.spawnPopup(sx, this.beltY - 24, 'MISS!', '#cbd5e1');
      return false;
    }

    // Prefer the food that actually needs this station
    let hitAnyValid = false;
    let mismatchReason = '';

    for (const food of candidates) {
      if (id === 'mouth') {
        if (food.nutrient === 'starch' && food.stage === 'raw') {
          food.stage = 'absorbable';
          food.sprite.setFrame(1);
          this.onEnzymeHit(food, 'STARCH -> GLUCOSE!', PALETTE.mouthBlue, 120);
          hitAnyValid = true;
          break;
        } else if (food.nutrient !== 'starch') {
          mismatchReason = 'AMYLASE = STARCH ONLY!';
        }
      } else if (id === 'pepsin') {
        if (food.nutrient === 'protein' && food.stage === 'raw') {
          if (this.stomachPh <= STOMACH_PH.optimalMax) {
            food.stage = 'partial';
            food.sprite.setFrame(1);
            this.onEnzymeHit(food, 'pH ~2 PEPSIN HIT!', PALETTE.pepsinCoral, 140);
            hitAnyValid = true;
            break;
          } else {
            mismatchReason = 'TOO ALKALINE! PUMP HCl!';
            this.flashFood(food, PALETTE.warnRed);
          }
        } else if (food.nutrient !== 'protein') {
          mismatchReason = 'PEPSIN = PROTEIN ONLY!';
        }
      } else if (id === 'liver') {
        if (food.nutrient === 'fat' && food.stage === 'raw') {
          food.stage = 'partial';
          food.sprite.setFrame(1);
          sound.play('emulsify');
          this.onEnzymeHit(food, 'FAT EMULSIFIED!', PALETTE.liverGreen, 140, false);
          hitAnyValid = true;
          break;
        } else if (food.nutrient !== 'fat') {
          mismatchReason = 'BILE = FATS ONLY!';
        }
      } else if (id === 'pancreas') {
        if (food.nutrient === 'fat' && food.stage === 'partial') {
          food.stage = 'absorbable';
          food.sprite.setFrame(2);
          this.onEnzymeHit(food, 'LIPASE DIGESTED!', PALETTE.pancreasPurple, 160);
          hitAnyValid = true;
          break;
        } else if (food.nutrient === 'fat' && food.stage === 'raw') {
          mismatchReason = 'NEEDS BILE FIRST!';
          this.flashFood(food, PALETTE.warnRed);
        } else if (food.nutrient === 'protein' && food.stage === 'partial') {
          food.stage = 'absorbable';
          food.sprite.setFrame(2);
          this.onEnzymeHit(food, 'AMINO ACIDS READY!', PALETTE.pancreasPurple, 150);
          hitAnyValid = true;
          break;
        } else if (food.nutrient === 'starch' && food.stage === 'raw') {
          food.stage = 'absorbable';
          food.sprite.setFrame(1);
          this.onEnzymeHit(food, 'PANCREATIC AMYLASE!', PALETTE.pancreasPurple, 90);
          hitAnyValid = true;
          break;
        } else if (food.nutrient === 'protein' && food.stage === 'raw') {
          mismatchReason = 'NEEDS STOMACH PEPSIN!';
          this.flashFood(food, PALETTE.warnRed);
        }
      }
    }

    if (!hitAnyValid) {
      sound.play('mismatch');
      this.combo = 0;
      const target = candidates[0];
      this.flashFood(target, PALETTE.warnRed);
      this.spawnPopup(
        target.sprite.x,
        target.sprite.y - 38,
        mismatchReason || 'WRONG ENZYME!',
        '#fca5a5'
      );
      this.updateHudTexts();
      return false;
    }

    return true;
  }

  private onEnzymeHit(
    food: FoodEntity,
    msg: string,
    color: number,
    basePoints: number,
    playHitSfx = true
  ): void {
    if (playHitSfx) sound.play('hit', 1 + Math.min(this.combo, 8) * 0.03);
    if (navigator.vibrate) navigator.vibrate(15);

    this.combo += 1;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;

    const mult = this.surgeTimeLeft > 0 ? SURGE_CONFIG.scoreMultiplier : 1;
    const pts = Math.round(basePoints * mult);
    this.score += pts;

    // Slight residue flush on clean hits
    this.clogPercent = Math.max(0, this.clogPercent - 3);

    this.flashFood(food, 0xffffff);
    this.spawnSprayBurst(food.sprite.x, food.sprite.y, color, 12);
    this.spawnPopup(food.sprite.x, food.sprite.y - 36, `${msg} +${pts}`, '#fef08a');
    this.updateFoodBubble(food);

    // Pop animation on food sprite
    this.tweens.add({
      targets: food.sprite,
      scaleX: food.baseScale * 1.24,
      scaleY: food.baseScale * 1.24,
      duration: 110,
      yoyo: true,
      ease: 'Back.Out',
    });

    // Trigger Enzyme Surge on combo milestone!
    if (this.combo > 0 && this.combo % SURGE_CONFIG.comboThreshold === 0) {
      this.activateEnzymeSurge();
    }

    this.updateHudTexts();
  }

  private activateEnzymeSurge(): void {
    this.surgeTimeLeft = SURGE_CONFIG.durationSec;
    sound.play('combo');
    // Instant refill of all sprayer tanks!
    for (const id of STATION_ORDER) {
      this.stationTank[id] = 100;
    }
    // Clear some clog residue!
    this.clogPercent = Math.max(0, this.clogPercent - 15);
    if (this.residues.length > 0) {
      this.residues.splice(0, Math.min(2, this.residues.length));
    }
    this.setBonusVilliVisible(true);
    this.showWaveBanner(
      'ENZYME SURGE! 2x SCORE',
      'Speed Boost + Extra Bonus Villi + Instant Tank Refill!'
    );
  }

  private setBonusVilliVisible(visible: boolean): void {
    for (const sp of this.bonusVilliSprites) {
      sp.setVisible(visible);
    }
  }

  private flashFood(food: FoodEntity, color: number): void {
    food.sprite.setTint(color).setTintMode(Phaser.TintModes.FILL);
    food.flashTimer = 0.16;
  }

  private spawnPopup(x: number, y: number, text: string, color: string): void {
    const safeX = Phaser.Math.Clamp(x, 110, Math.max(110, this.viewW - 110));
    const t = this.add.text(safeX, y, text, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: this.isCompact ? '14px' : '17px',
      color,
      stroke: '#2b1623',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(35);
    this.popups.push({ text: t, vy: -46, life: 0.95, maxLife: 0.95 });
  }

  private spawnSprayBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(40, 155);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Phaser.Math.FloatBetween(3, 6.5),
        color,
        alpha: 1,
        life: Phaser.Math.FloatBetween(0.28, 0.52),
        maxLife: 0.52,
      });
    }
  }

  private getEffectiveBeltSpeed(): number {
    const baseSpeed = this.screen === 'playing'
      ? (WAVES[this.waveIndex]?.beltSpeed ?? 0.09)
      : 0.065;
    const clogSlowdown = 1 - (this.clogPercent / 100) * 0.45;
    const surgeBoost = this.surgeTimeLeft > 0 ? SURGE_CONFIG.speedMultiplier : 1.0;
    return baseSpeed * clogSlowdown * surgeBoost;
  }

  private getAbsorptionPercent(): number {
    if (this.nutrientsTotalFinished === 0) return 0;
    return Math.round((this.nutrientsAbsorbed / this.nutrientsTotalFinished) * 100);
  }

  private updateHudTexts(): void {
    const waveNum = Math.min(this.waveIndex + 1, WAVES.length);
    this.hudWaveText.setText(`WAVE ${waveNum}/${WAVES.length}`);
    this.hudScoreText.setText(`SCORE ${this.score}`);
    this.hudAbsorbText.setText(`NUTRIENTS ${this.getAbsorptionPercent()}%`);
    if (this.surgeTimeLeft > 0) {
      this.hudComboText.setText(`SURGE ${this.surgeTimeLeft.toFixed(1)}s!`);
      this.hudComboText.setColor('#fde047');
    } else {
      this.hudComboText.setText(`COMBO x${this.combo}`);
      this.hudComboText.setColor(this.combo >= 3 ? '#fde047' : '#7dd3fc');
    }
    this.hudClogText.setText(`CLOG ${Math.round(this.clogPercent)}%`);
    this.hudClogText.setColor(this.clogPercent >= 40 ? '#f87171' : '#fca5a5');
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;
    this.pollHardwareGamepad();

    // Scroll conveyor belt smoothly
    const beltSpeed = this.getEffectiveBeltSpeed();
    const pxSpeed = beltSpeed * (this.beltRight - this.beltLeft);
    this.beltTile.tilePositionX -= (pxSpeed * dt) / this.beltTile.tileScaleX;

    // Ambient bubbling amber acid particles on Stomach vat
    this.acidBubbleTimer -= dt;
    if (this.acidBubbleTimer <= 0) {
      this.acidBubbleTimer = this.stomachPh <= STOMACH_PH.optimalMax ? 0.24 : 0.6;
      const sx = this.beltTToX(0.325) + Phaser.Math.FloatBetween(-22, 22);
      const sy = this.beltY - this.beltH * 0.96 + Phaser.Math.FloatBetween(-12, 12);
      this.particles.push({
        x: sx,
        y: sy,
        vx: Phaser.Math.FloatBetween(-10, 10),
        vy: Phaser.Math.FloatBetween(-42, -22),
        radius: Phaser.Math.FloatBetween(3, 5.5),
        color: this.stomachPh <= STOMACH_PH.optimalMax ? PALETTE.hclAmber : 0x94a3b8,
        alpha: 0.9,
        life: 0.55,
        maxLife: 0.55,
      });
    }

    // Title demo mode spawns
    if (this.screen === 'title') {
      this.demoSpawnTimer -= dt;
      if (this.demoSpawnTimer <= 0 && this.foods.length < 4) {
        const types: NutrientType[] = ['starch', 'protein', 'fat'];
        this.spawnFood(types[this.nextFoodId % 3], true, 0.01);
        this.demoSpawnTimer = 2.8;
      }
    }

    // Active gameplay timers & progression
    if (this.screen === 'playing') {
      // Stomach pH gradually drifts upward toward neutral
      const wave = WAVES[this.waveIndex];
      if (wave) {
        this.stomachPh = Math.min(STOMACH_PH.max, this.stomachPh + wave.phDriftRate * dt);
      }
      this.drawStomachPhGauge();

      // Recharge sprayer tanks
      for (const id of STATION_ORDER) {
        const meta = STATIONS[id];
        const boost = this.surgeTimeLeft > 0 ? 2.2 : 1.0;
        this.stationTank[id] = Math.min(100, this.stationTank[id] + meta.tankRechargePerSec * boost * dt);
        this.stationRecoil[id] = Math.max(0, this.stationRecoil[id] - dt * 5);

        const btn = this.dockButtons[id];
        if (btn) {
          if (btn.pulseTimer > 0) btn.pulseTimer = Math.max(0, btn.pulseTimer - dt);
          const urgentHcl = id === 'hcl' && this.stomachPh > STOMACH_PH.optimalMax && Math.sin(this.elapsedTime * 10) > 0;
          this.drawDockButton(btn, btn.pulseTimer > 0 || urgentHcl);
        }
      }

      // Station sprite recoil squash-stretch
      const stationScale = Phaser.Math.Clamp((this.beltH * 1.15) / 256, 0.28, 0.54);
      (['mouth', 'pepsin', 'liver', 'pancreas'] as StationId[]).forEach((id) => {
        const sp = this.stationSprites[id];
        if (!sp) return;
        const r = Math.max(this.stationRecoil[id], id === 'pepsin' ? this.stationRecoil.hcl : 0);
        sp.setScale(stationScale * (1 + r * 0.14), stationScale * (1 - r * 0.12));
      });

      // Surge timer
      if (this.surgeTimeLeft > 0) {
        this.surgeTimeLeft = Math.max(0, this.surgeTimeLeft - dt);
        if (this.surgeTimeLeft === 0) {
          this.setBonusVilliVisible(false);
        }
      }

      // Wave banner fade
      if (this.waveBannerTimer > 0) {
        this.waveBannerTimer -= dt;
        if (this.waveBannerTimer <= 0.4) {
          this.waveBannerContainer.setAlpha(Math.max(0, this.waveBannerTimer / 0.4));
        }
        if (this.waveBannerTimer <= 0) {
          this.waveBannerContainer.setVisible(false);
        }
      }

      // Spawn next item in current wave
      if (wave && this.waveItemCursor < wave.items.length) {
        this.nextSpawnTimer -= dt;
        if (this.nextSpawnTimer <= 0) {
          const spec = wave.items[this.waveItemCursor];
          this.spawnFood(spec.nutrient, false, 0.01);
          this.waveItemCursor += 1;
          this.nextSpawnTimer = this.waveItemCursor < wave.items.length
            ? wave.items[this.waveItemCursor].delay
            : 2.0;
        }
      } else if (wave && this.foods.filter((f) => !f.isDemo).length === 0) {
        // Advance wave or finish meal
        if (this.waveIndex + 1 < WAVES.length) {
          this.waveIndex += 1;
          this.waveItemCursor = 0;
          const nextWave = WAVES[this.waveIndex];
          this.nextSpawnTimer = nextWave.items[0].delay;
          sound.play('combo', 1.05);
          this.showWaveBanner(nextWave.title, nextWave.subtitle);
        } else {
          this.finishMeal();
        }
      }

      this.updateHudTexts();
    }

    // Move foods & handle Villi / Colon zones
    this.updateFoods(dt, beltSpeed);
    this.drawResidues();
    this.drawLockOnReticles();
    this.updatePopups(dt);
    this.updateParticles(dt);
  }

  private updateFoods(dt: number, beltSpeed: number): void {
    for (let i = this.foods.length - 1; i >= 0; i--) {
      const f = this.foods[i];
      f.t += beltSpeed * dt;
      const x = this.beltTToX(f.t);
      const y = this.beltY + f.laneOffsetY;
      f.sprite.setPosition(x, y);

      if (f.flashTimer > 0) {
        f.flashTimer -= dt;
        if (f.flashTimer <= 0) {
          f.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }

      // Entering stomach slightly buffers/raises stomach pH
      if (!f.isDemo && !f.enteredStomach && f.t >= STATIONS.pepsin.hitMinT) {
        f.enteredStomach = true;
        this.stomachPh = Math.min(STOMACH_PH.max, this.stomachPh + STOMACH_PH.foodBufferRise);
      }

      // Demo items automatically transform as they pass zones for eye candy on Title!
      if (f.isDemo) {
        if (f.nutrient === 'starch' && f.stage === 'raw' && f.t > 0.16) {
          f.stage = 'absorbable';
          f.sprite.setFrame(1);
        } else if (f.nutrient === 'protein' && f.stage === 'raw' && f.t > 0.34) {
          f.stage = 'partial';
          f.sprite.setFrame(1);
        } else if (f.nutrient === 'protein' && f.stage === 'partial' && f.t > 0.67) {
          f.stage = 'absorbable';
          f.sprite.setFrame(2);
        } else if (f.nutrient === 'fat' && f.stage === 'raw' && f.t > 0.51) {
          f.stage = 'partial';
          f.sprite.setFrame(1);
        } else if (f.nutrient === 'fat' && f.stage === 'partial' && f.t > 0.67) {
          f.stage = 'absorbable';
          f.sprite.setFrame(2);
        }
      }

      // Villi absorption zone (Small Intestine)
      if (!f.isDemo && !f.absorbed && f.t >= 0.80) {
        if (f.stage === 'absorbable') {
          f.absorbed = true;
          this.nutrientsAbsorbed += 1;
          this.nutrientsTotalFinished += 1;
          const villiMult = this.surgeTimeLeft > 0 ? SURGE_CONFIG.villiBonusMultiplier : 1.0;
          const pts = Math.round(150 * villiMult);
          this.score += pts;
          sound.play('absorb');
          this.spawnSprayBurst(x, y, PALETTE.villiPink, 14);
          this.spawnPopup(x, y - 34, `VILLI ABSORBED! +${pts}`, '#86efac');
          // Shrink into clean light fiber trace heading to colon for water reclamation
          f.sprite.setAlpha(0.45).setScale(f.baseScale * 0.55);
          f.bubbleBg.clear();
          f.bubbleText.setVisible(false);
        } else if (!f.clogged && f.t >= 0.82) {
          // Missed digestion! Sticky residue + reduced absorption
          f.clogged = true;
          this.nutrientsTotalFinished += 1;
          this.combo = 0;
          this.clogPercent = Math.min(85, this.clogPercent + 16);
          if (this.residues.length < 10) {
            this.residues.push({
              t: Phaser.Math.FloatBetween(0.75, 0.94),
              offsetY: Phaser.Math.FloatBetween(-this.beltH * 0.28, this.beltH * 0.28),
              radius: Phaser.Math.FloatBetween(8, 15),
            });
          }
          sound.play('mismatch', 0.8);
          this.flashFood(f, PALETTE.warnRed);
          this.spawnPopup(x, y - 34, 'UNDIGESTED! COLON CLOG!', '#f87171');
        }
      }

      // Colon water reclamation zone
      if (!f.isDemo && !f.waterReclaimed && f.t >= 0.92) {
        f.waterReclaimed = true;
        if (f.absorbed) {
          this.waterReclaimed += 1;
          this.score += 50;
          sound.play('water');
          this.spawnSprayBurst(x, y - 16, PALETTE.colonAqua, 10);
          this.spawnPopup(x, y - 28, 'H2O RECLAIMED! +50', '#67e8f9');
        }
      }

      if (!f.absorbed) {
        this.updateFoodBubble(f);
      }

      // Exit conveyor
      if (f.t >= 1.02) {
        f.sprite.destroy();
        f.bubbleBg.destroy();
        f.bubbleText.destroy();
        this.foods.splice(i, 1);
      }
    }
  }

  private drawResidues(): void {
    this.residueGfx.clear();
    if (this.clogPercent <= 0 || this.residues.length === 0) return;
    for (const r of this.residues) {
      const rx = this.beltTToX(r.t);
      const ry = this.beltY + r.offsetY;
      this.residueGfx.fillStyle(PALETTE.residueBrown, 0.72);
      this.residueGfx.fillCircle(rx, ry, r.radius);
      this.residueGfx.fillStyle(0xb45309, 0.55);
      this.residueGfx.fillCircle(rx - r.radius * 0.25, ry - r.radius * 0.25, r.radius * 0.45);
    }
  }

  private drawLockOnReticles(): void {
    this.reticleGfx.clear();
    if (this.screen !== 'playing') return;

    const pulse = 1 + Math.sin(this.elapsedTime * 12) * 0.08;
    const half = Math.round(this.beltH * 0.38 * pulse);
    const arm = 10;

    for (const f of this.foods) {
      if (f.isDemo || f.absorbed) continue;
      const needed = this.getNeededStation(f);
      if (!needed) continue;
      const meta = STATIONS[needed];
      if (f.t < meta.hitMinT || f.t > meta.hitMaxT) continue;

      const cx = f.sprite.x;
      const cy = f.sprite.y;
      const col = needed === 'pepsin' && this.stomachPh > STOMACH_PH.optimalMax
        ? PALETTE.hclAmber
        : meta.color;

      this.reticleGfx.lineStyle(3, col, 0.95);
      // 4 mechanical lock-on corner brackets
      this.reticleGfx.beginPath();
      // Top-left
      this.reticleGfx.moveTo(cx - half, cy - half + arm);
      this.reticleGfx.lineTo(cx - half, cy - half);
      this.reticleGfx.lineTo(cx - half + arm, cy - half);
      // Top-right
      this.reticleGfx.moveTo(cx + half - arm, cy - half);
      this.reticleGfx.lineTo(cx + half, cy - half);
      this.reticleGfx.lineTo(cx + half, cy - half + arm);
      // Bottom-right
      this.reticleGfx.moveTo(cx + half, cy + half - arm);
      this.reticleGfx.lineTo(cx + half, cy + half);
      this.reticleGfx.lineTo(cx + half - arm, cy + half);
      // Bottom-left
      this.reticleGfx.moveTo(cx - half + arm, cy + half);
      this.reticleGfx.lineTo(cx - half, cy + half);
      this.reticleGfx.lineTo(cx - half, cy + half - arm);
      this.reticleGfx.strokePath();
    }
  }

  private updatePopups(dt: number): void {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.text.y += p.vy * dt;
      p.text.setAlpha(Phaser.Math.Clamp(p.life / (p.maxLife * 0.45), 0, 1));
      if (p.life <= 0) {
        p.text.destroy();
        this.popups.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number): void {
    this.particleGfx.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      const a = Phaser.Math.Clamp(p.life / p.maxLife, 0, 1) * p.alpha;
      this.particleGfx.fillStyle(p.color, a);
      this.particleGfx.fillCircle(p.x, p.y, p.radius);
    }
  }

  private finishMeal(): void {
    this.screen = 'gameover';
    sound.play('combo', 1.1);
    this.rebuildSummaryOverlay();
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number): boolean => Boolean(pressed[idx] && !this.lastGamepadButtons[idx]);

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (justPressed(0) || justPressed(9)) {
        sound.unlockAndStartBgm();
        this.startMeal();
      }
    } else if (this.screen === 'playing') {
      if (justPressed(2)) this.triggerStation('mouth');    // X
      if (justPressed(4) || justPressed(5)) this.triggerStation('hcl'); // LB/RB
      if (justPressed(0)) this.triggerStation('pepsin');   // A
      if (justPressed(1)) this.triggerStation('liver');    // B
      if (justPressed(3)) this.triggerStation('pancreas'); // Y
    }
    this.lastGamepadButtons = pressed;
  }

  private getSnapshot(): GameStateSnapshot {
    const totalItems = WAVES.reduce((acc, w) => acc + w.items.length, 0);
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      wave: this.waveIndex + 1,
      totalWaves: WAVES.length,
      combo: this.combo,
      bestCombo: this.bestCombo,
      stomachPh: Number(this.stomachPh.toFixed(2)),
      clogPercent: Math.round(this.clogPercent),
      absorptionPercent: this.getAbsorptionPercent(),
      waterReclaimed: this.waterReclaimed,
      surgeActive: this.surgeTimeLeft > 0,
      surgeTimeLeft: Number(this.surgeTimeLeft.toFixed(2)),
      muted: sound.isMuted(),
      itemsProcessed: this.nutrientsTotalFinished,
      totalItems,
      player: {
        x: this.activeStation ? Math.round(this.beltTToX(STATIONS[this.activeStation].beltT)) : Math.round(this.viewW / 2),
        y: Math.round(this.beltY),
        activeStation: this.activeStation,
      },
    };
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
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
      startMeal(): void {
        self.startMeal();
      },
      triggerStation(id: StationId): boolean {
        return self.triggerStation(id);
      },
    };
  }
}

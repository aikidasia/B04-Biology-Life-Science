import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GardenAudio } from '../audio';
import { EcosystemSim } from '../ecosystem';
import {
  EVENT_LABELS,
  FIBER_DATA,
  type FiberType,
  GRID_COLS,
  GRID_ROWS,
  type SimEventFeedback,
  SPECIES_DATA,
} from '../types';

interface CellVisual {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  size: number;
}

interface TrayFiberButton {
  fiber: FiberType;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  costText: Phaser.GameObjects.Text;
  width: number;
  height: number;
}

interface ActionButton {
  id: 'biofilm' | 'vitamin';
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  title: Phaser.GameObjects.Text;
  sub: Phaser.GameObjects.Text;
  width: number;
  height: number;
}

interface ParticleMote {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const SAVE_KEY = 'microbial_gut_garden_v1';

export class GardenScene extends Phaser.Scene {
  public sim!: EcosystemSim;
  public audio!: GardenAudio;

  private bgImage!: Phaser.GameObjects.Image;
  private shieldAura!: Phaser.GameObjects.Graphics;
  private gridFrame!: Phaser.GameObjects.Graphics;
  private tilesLayer!: Phaser.GameObjects.Graphics;
  private biofilmLayer!: Phaser.GameObjects.Graphics;
  private levelDotsLayer!: Phaser.GameObjects.Graphics;
  private hoverHighlight!: Phaser.GameObjects.Graphics;
  private antibioticOverlay!: Phaser.GameObjects.Rectangle;
  private bloomFlash!: Phaser.GameObjects.Rectangle;

  private cellVisuals: CellVisual[] = [];
  private particles: ParticleMote[] = [];

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private meterTexts: Record<string, Phaser.GameObjects.Text> = {};
  private meterBars!: Phaser.GameObjects.Graphics;
  private eventPillBg!: Phaser.GameObjects.Graphics;
  private eventTitleText!: Phaser.GameObjects.Text;
  private eventSubText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private bloomText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBg!: Phaser.GameObjects.Graphics;
  private muteLabel!: Phaser.GameObjects.Text;

  // Bottom Tray
  private trayContainer!: Phaser.GameObjects.Container;
  private trayBg!: Phaser.GameObjects.Graphics;
  private energyLabel!: Phaser.GameObjects.Text;
  private energyBarGfx!: Phaser.GameObjects.Graphics;
  private fiberButtons: TrayFiberButton[] = [];
  private actionButtons: ActionButton[] = [];

  // Drag ghost
  private dragGhost!: Phaser.GameObjects.Image;
  private draggingFiber: FiberType | null = null;
  private hoveredCell: { col: number; row: number } | null = null;
  private gridInputUnlockTime = 0;

  // Overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private gameOverContainer!: Phaser.GameObjects.Container;
  private gameOverStatsText!: Phaser.GameObjects.Text;

  // Layout geometry
  private gridOriginX = 0;
  private gridOriginY = 0;
  private cellSize = 80;
  private cellGap = 10;
  private viewW = 1280;
  private viewH = 720;
  private isCompact = false;
  private isPaused = false;

  // Gamepad polling
  private gpCooldown = 0;
  private prevGpButtons: boolean[] = [];

  // Resize listener reference for clean shutdown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GardenScene' });
  }

  public preload(): void {
    this.load.image('gut_bg', 'assets/backgrounds/gut_garden_bg.png');
    this.load.image('microbe_bifido', 'assets/sprites/microbe_bifido.png');
    this.load.image('microbe_lacto', 'assets/sprites/microbe_lacto.png');
    this.load.image('microbe_butyro', 'assets/sprites/microbe_butyro.png');
    this.load.image('microbe_akkermansia', 'assets/sprites/microbe_akkermansia.png');
    this.load.image('microbe_pathogen', 'assets/sprites/microbe_pathogen.png');
    this.load.image('spore_pod', 'assets/sprites/spore_pod.png');
    this.load.spritesheet('fiber_bubbles', 'assets/sprites/fiber_bubbles_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.sim = new EcosystemSim();
    this.audio = new GardenAudio();
    this.cellVisuals = [];
    this.fiberButtons = [];
    this.actionButtons = [];
    this.particles = [];
    this.draggingFiber = null;
    this.hoveredCell = null;
    this.gridInputUnlockTime = 0;
    this.isPaused = false;
    this.gpCooldown = 0;
    this.prevGpButtons = [];

    // Load saved best score asynchronously
    loadState<{ bestScore: number }>(SAVE_KEY, { bestScore: 0 }).then((saved) => {
      if (saved && typeof saved.bestScore === 'number') {
        this.sim.bestScore = Math.max(this.sim.bestScore, saved.bestScore);
      }
    });

    // Background
    this.bgImage = this.add.image(0, 0, 'gut_bg').setOrigin(0.5).setDepth(0);

    // Shield Aura & Grid Frame & Shared Cell Layers
    this.shieldAura = this.add.graphics().setDepth(2);
    this.gridFrame = this.add.graphics().setDepth(3);
    this.tilesLayer = this.add.graphics().setDepth(4);

    // Create 7x5 Cell Sprites
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const sprite = this.add.image(0, 0, 'microbe_bifido').setVisible(false).setDepth(6);
        this.cellVisuals.push({
          sprite,
          x: 0,
          y: 0,
          size: 80,
        });
      }
    }

    this.biofilmLayer = this.add.graphics().setDepth(7);
    this.levelDotsLayer = this.add.graphics().setDepth(8);
    this.hoverHighlight = this.add.graphics().setDepth(9);

    // Screen effect overlays
    this.antibioticOverlay = this.add
      .rectangle(0, 0, 1280, 720, 0xf2994a, 0)
      .setOrigin(0, 0)
      .setDepth(14);
    this.bloomFlash = this.add
      .rectangle(0, 0, 1280, 720, 0xfff3b0, 0)
      .setOrigin(0, 0)
      .setDepth(15);

    // Build HUD, Bottom Tray, Drag Ghost, and Overlays
    this.buildTopHud();
    this.buildBottomTray();

    this.dragGhost = this.add
      .image(0, 0, 'fiber_bubbles', 0)
      .setVisible(false)
      .setDepth(35)
      .setAlpha(0.92);

    this.buildTitleOverlay();
    this.buildGameOverOverlay();

    // Pointer & Keyboard Input
    this.setupInput();

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
    });

    // Expose window.game handle
    this.registerGameHandle();
    this.syncVisuals();
  }

  private registerGameHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        return scene.sim.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.sim.step(dt);
          scene.consumeFeedback(true);
        }
        scene.syncVisuals();
      },
      pause() {
        scene.isPaused = true;
      },
      resume() {
        scene.isPaused = false;
      },
      startGame() {
        scene.startGameplay();
      },
      restartGame() {
        scene.startGameplay();
      },
      feedTile(col: number, row: number, fiber?: FiberType) {
        const ok = scene.sim.feedTile(col, row, fiber);
        scene.consumeFeedback(false);
        scene.syncVisuals();
        return ok;
      },
      triggerBiofilm() {
        const ok = scene.sim.triggerBiofilm();
        scene.consumeFeedback(false);
        scene.syncVisuals();
        return ok;
      },
      triggerVitaminPulse() {
        const ok = scene.sim.triggerVitaminPulse();
        scene.consumeFeedback(false);
        scene.syncVisuals();
        return ok;
      },
    };
  }

  private buildTopHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(20);
    this.hudBg = this.add.graphics();
    this.meterBars = this.add.graphics();
    this.eventPillBg = this.add.graphics();

    const makeText = (txt: string, size = 14, color = '#4a2535', font = 'VarelaRound') =>
      this.add.text(0, 0, txt, {
        fontFamily: font,
        fontSize: `${size}px`,
        color,
        stroke: '#fff7ee',
        strokeThickness: 2,
      });

    this.meterTexts.diversity = makeText('Diversity 45%', 13, '#2c6e60', 'LilitaOne');
    this.meterTexts.shield = makeText('Shield 35%', 13, '#336699', 'LilitaOne');
    this.meterTexts.vitamins = makeText('Vitamins 30%', 13, '#9c6615', 'LilitaOne');
    this.meterTexts.vitality = makeText('Vitality 100%', 13, '#a6365a', 'LilitaOne');

    this.eventTitleText = this.add
      .text(0, 0, 'Cozy Mutualism', {
        fontFamily: 'LilitaOne',
        fontSize: '16px',
        color: '#ffffff',
        stroke: '#4a2535',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.eventSubText = this.add
      .text(0, 0, 'Feed diverse fibers', {
        fontFamily: 'VarelaRound',
        fontSize: '12px',
        color: '#fff8ef',
      })
      .setOrigin(0.5, 0.5);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'LilitaOne',
        fontSize: '18px',
        color: '#4a2535',
        stroke: '#fff7ee',
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5);

    this.bloomText = this.add
      .text(0, 0, 'BLOOM 0%', {
        fontFamily: 'VarelaRound',
        fontSize: '12px',
        color: '#8f4770',
      })
      .setOrigin(1, 0.5);

    // Mute button
    this.muteBtn = this.add.container(0, 0);
    this.muteBg = this.add.graphics();
    this.muteLabel = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'LilitaOne',
        fontSize: '13px',
        color: '#4a2535',
      })
      .setOrigin(0.5);
    this.muteBtn.add([this.muteBg, this.muteLabel]);
    this.muteBtn.setSize(44, 44);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.audio.initAndUnlock();
      const muted = this.audio.toggleMute();
      this.muteLabel.setText(muted ? 'OFF' : 'SFX');
      this.drawMuteButton();
    });

    this.hudContainer.add([
      this.hudBg,
      this.meterBars,
      this.meterTexts.diversity,
      this.meterTexts.shield,
      this.meterTexts.vitamins,
      this.meterTexts.vitality,
      this.eventPillBg,
      this.eventTitleText,
      this.eventSubText,
      this.scoreText,
      this.bloomText,
      this.muteBtn,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private drawMuteButton(): void {
    this.muteBg.clear();
    const muted = this.audio.isMuted();
    this.muteBg.fillStyle(muted ? 0xe0c8c0 : 0xfff5e8, 0.96);
    this.muteBg.lineStyle(2.5, 0x5c3445, 1);
    this.muteBg.fillRoundedRect(-22, -20, 44, 40, 12);
    this.muteBg.strokeRoundedRect(-22, -20, 44, 40, 12);
  }

  private buildBottomTray(): void {
    this.trayContainer = this.add.container(0, 0).setDepth(21);
    this.trayBg = this.add.graphics();
    this.energyBarGfx = this.add.graphics();
    this.energyLabel = this.add
      .text(0, 0, 'ENERGY 72', {
        fontFamily: 'LilitaOne',
        fontSize: '14px',
        color: '#2c6e60',
      })
      .setOrigin(0.5, 0.5);

    this.trayContainer.add([this.trayBg, this.energyBarGfx, this.energyLabel]);

    const fibers: FiberType[] = ['inulin', 'pectin', 'starch'];
    for (const fiber of fibers) {
      const info = FIBER_DATA[fiber];
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const icon = this.add.image(0, 0, 'fiber_bubbles', info.frameIndex);
      const label = this.add
        .text(0, 0, info.shortName, {
          fontFamily: 'LilitaOne',
          fontSize: '14px',
          color: '#4a2535',
        })
        .setOrigin(0.5, 0.5);
      const costText = this.add
        .text(0, 0, `${info.cost} E`, {
          fontFamily: 'VarelaRound',
          fontSize: '11px',
          color: '#6e4555',
        })
        .setOrigin(0.5, 0.5);

      container.add([bg, icon, label, costText]);
      const btnObj: TrayFiberButton = {
        fiber,
        container,
        bg,
        icon,
        label,
        costText,
        width: 112,
        height: 64,
      };
      this.fiberButtons.push(btnObj);
      this.trayContainer.add(container);

      container.setSize(112, 64);
      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.sim.screen !== 'playing') return;
        this.audio.initAndUnlock();
        this.sim.selectedFiber = fiber;
        this.audio.play('ui_click', { volume: 0.45 });
        this.draggingFiber = fiber;
        this.dragGhost.setFrame(info.frameIndex);
        this.dragGhost.setPosition(pointer.x, pointer.y);
        this.dragGhost.setVisible(true);
        this.syncVisuals();
      });
    }

    const actions: Array<{ id: 'biofilm' | 'vitamin'; title: string; sub: string }> = [
      { id: 'biofilm', title: 'Biofilm', sub: '20 E' },
      { id: 'vitamin', title: 'Pulse!', sub: '50% Vit' },
    ];

    for (const act of actions) {
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const title = this.add
        .text(0, -8, act.title, {
          fontFamily: 'LilitaOne',
          fontSize: '15px',
          color: '#ffffff',
          stroke: '#4a2535',
          strokeThickness: 2.5,
        })
        .setOrigin(0.5);
      const sub = this.add
        .text(0, 12, act.sub, {
          fontFamily: 'VarelaRound',
          fontSize: '12px',
          color: '#fff8ef',
        })
        .setOrigin(0.5);

      container.add([bg, title, sub]);
      const btnObj: ActionButton = {
        id: act.id,
        container,
        bg,
        title,
        sub,
        width: 108,
        height: 60,
      };
      this.actionButtons.push(btnObj);
      this.trayContainer.add(container);

      container.setSize(108, 60);
      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        if (this.sim.screen !== 'playing') return;
        this.audio.initAndUnlock();
        if (act.id === 'biofilm') {
          this.sim.triggerBiofilm();
        } else {
          this.sim.triggerVitaminPulse();
        }
        this.consumeFeedback(false);
        this.syncVisuals();
      });
    }

    this.trayContainer.setScrollFactor(0, 0, true);
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(40);
    this.rebuildTitleOverlay(this.scale.width, this.scale.height);
  }

  private rebuildTitleOverlay(w: number, h: number): void {
    this.titleContainer.removeAll(true);
    const compact = h < 480 || w < 700;

    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x3b1a29, 0.36);
    scrim.setInteractive();
    this.titleContainer.add(scrim);

    const cardW = Math.min(w - 36, compact ? 540 : 620);
    const cardH = Math.min(h - 32, compact ? 310 : 410);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfff7ee, 0.96);
    card.lineStyle(5, 0x5c3445, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 28);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 28);
    card.lineStyle(2, 0xf2b59b, 0.9);
    card.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 22);
    this.titleContainer.add(card);

    const titleY = cy - cardH / 2 + (compact ? 38 : 54);
    const title = this.add
      .text(cx, titleY, 'MICROBIAL GUT GARDEN', {
        fontFamily: 'LilitaOne',
        fontSize: `${compact ? 30 : 42}px`,
        color: '#4a2535',
        stroke: '#ffdcb8',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.titleContainer.add(title);

    const subtitle = this.add
      .text(
        cx,
        titleY + (compact ? 30 : 42),
        'Feed diverse prebiotic fibers to grow a thriving microbiome!',
        {
          fontFamily: 'VarelaRound',
          fontSize: `${compact ? 14 : 17}px`,
          color: '#6e3f52',
          align: 'center',
          wordWrap: { width: cardW - 48 },
        }
      )
      .setOrigin(0.5);
    this.titleContainer.add(subtitle);

    // 3-column fiber -> microbe visual guide
    const rowY = cy + (compact ? -14 : 4);
    const colSpacing = cardW / 3.3;
    const pairs: Array<{ frame: number; sprite: string; label: string }> = [
      { frame: 0, sprite: 'microbe_bifido', label: 'Inulin → Bifido' },
      { frame: 1, sprite: 'microbe_lacto', label: 'Pectin → Lacto' },
      { frame: 2, sprite: 'microbe_butyro', label: 'Starch → Butyro' },
    ];
    pairs.forEach((p, i) => {
      const px = cx + (i - 1) * colSpacing;
      const pill = this.add.graphics();
      pill.fillStyle(0xfee9d7, 0.95);
      pill.lineStyle(2, 0xe2b298, 1);
      const pw = colSpacing - 16;
      const ph = compact ? 74 : 98;
      pill.fillRoundedRect(px - pw / 2, rowY - ph / 2, pw, ph, 16);
      pill.strokeRoundedRect(px - pw / 2, rowY - ph / 2, pw, ph, 16);
      this.titleContainer.add(pill);

      const iconSize = compact ? 34 : 46;
      const bubble = this.add
        .image(px - iconSize * 0.55, rowY - (compact ? 10 : 12), 'fiber_bubbles', p.frame)
        .setDisplaySize(iconSize, iconSize);
      const microbe = this.add
        .image(px + iconSize * 0.55, rowY - (compact ? 10 : 12), p.sprite);
      const scale = iconSize / Math.max(microbe.width, microbe.height);
      microbe.setScale(scale);

      const lbl = this.add
        .text(px, rowY + (compact ? 20 : 28), p.label, {
          fontFamily: 'LilitaOne',
          fontSize: `${compact ? 12 : 14}px`,
          color: '#4a2535',
        })
        .setOrigin(0.5);
      this.titleContainer.add([bubble, microbe, lbl]);
    });

    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    const tipCopy = isCoarse
      ? 'Drag or tap fibers onto tiles • Use Biofilm before Antibiotics!'
      : 'Drag or click fibers onto tiles • Use Biofilm before Antibiotics!';
    const tip = this.add
      .text(cx, rowY + (compact ? 54 : 74), tipCopy, {
        fontFamily: 'VarelaRound',
        fontSize: `${compact ? 12 : 14}px`,
        color: '#7a4b5d',
        align: 'center',
        wordWrap: { width: cardW - 44 },
      })
      .setOrigin(0.5);
    this.titleContainer.add(tip);

    // Start CTA Button
    const btnW = compact ? 220 : 260;
    const btnH = compact ? 48 : 56;
    const btnY = cy + cardH / 2 - (compact ? 38 : 48);
    const startBtn = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? 0x45bfa5 : 0x56cfb8, 1);
      btnBg.lineStyle(3.5, 0x4a2535, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
    };
    drawBtn(false);
    const btnTxt = this.add
      .text(0, 0, 'START GARDEN', {
        fontFamily: 'LilitaOne',
        fontSize: `${compact ? 22 : 26}px`,
        color: '#ffffff',
        stroke: '#335952',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    startBtn.add([btnBg, btnTxt]);
    startBtn.setSize(btnW, btnH);
    startBtn.setInteractive({ useHandCursor: true });
    startBtn.on('pointerover', () => drawBtn(true));
    startBtn.on('pointerout', () => drawBtn(false));
    startBtn.on('pointerdown', () => this.startGameplay());

    this.titleContainer.add(startBtn);
    this.titleContainer.setVisible(this.sim.screen === 'title');
  }

  private buildGameOverOverlay(): void {
    this.gameOverContainer = this.add.container(0, 0).setDepth(42);
    this.rebuildGameOverOverlay(this.scale.width, this.scale.height);
  }

  private rebuildGameOverOverlay(w: number, h: number): void {
    this.gameOverContainer.removeAll(true);
    const compact = h < 480 || w < 700;
    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x3b1a29, 0.5);
    scrim.setInteractive();
    this.gameOverContainer.add(scrim);

    const cardW = Math.min(w - 40, compact ? 440 : 490);
    const cardH = Math.min(h - 36, compact ? 270 : 330);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0xfff7ee, 0.97);
    card.lineStyle(5, 0x5c3445, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
    this.gameOverContainer.add(card);

    const heading = this.add
      .text(cx, cy - cardH / 2 + (compact ? 38 : 48), 'GARDEN NEEDS CARE', {
        fontFamily: 'LilitaOne',
        fontSize: `${compact ? 28 : 34}px`,
        color: '#a6365a',
        stroke: '#ffe3d1',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.gameOverContainer.add(heading);

    this.gameOverStatsText = this.add
      .text(cx, cy - 4, '', {
        fontFamily: 'VarelaRound',
        fontSize: `${compact ? 15 : 18}px`,
        color: '#4a2535',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);
    this.gameOverContainer.add(this.gameOverStatsText);

    const btnW = 220;
    const btnH = 50;
    const btnY = cy + cardH / 2 - (compact ? 40 : 48);
    const retryBtn = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xf48c5b, 1);
    btnBg.lineStyle(3.5, 0x4a2535, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    const btnTxt = this.add
      .text(0, 0, 'PLANT AGAIN', {
        fontFamily: 'LilitaOne',
        fontSize: '22px',
        color: '#ffffff',
        stroke: '#5c3445',
        strokeThickness: 3.5,
      })
      .setOrigin(0.5);
    retryBtn.add([btnBg, btnTxt]);
    retryBtn.setSize(btnW, btnH);
    retryBtn.setInteractive({ useHandCursor: true });
    retryBtn.on('pointerdown', () => this.startGameplay());
    this.gameOverContainer.add(retryBtn);

    this.gameOverContainer.setVisible(this.sim.screen === 'gameover');
  }

  public startGameplay(): void {
    this.audio.initAndUnlock();
    this.audio.play('microbe_grow', { volume: 0.7 });
    this.sim.reset('playing');
    this.gridInputUnlockTime = this.time.now + 180;
    this.titleContainer.setVisible(false);
    this.gameOverContainer.setVisible(false);
    this.syncVisuals();
  }

  private setupInput(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingFiber) {
        this.dragGhost.setPosition(pointer.x, pointer.y);
      }
      this.hoveredCell = this.screenToGrid(pointer.x, pointer.y);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      const cell = this.screenToGrid(pointer.x, pointer.y);
      if (this.draggingFiber) {
        const droppedFiber = this.draggingFiber;
        this.draggingFiber = null;
        this.dragGhost.setVisible(false);
        if (cell) {
          this.sim.feedTile(cell.col, cell.row, droppedFiber);
          this.consumeFeedback(false);
          this.syncVisuals();
        }
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.sim.screen !== 'playing') return;
      if (this.time.now < this.gridInputUnlockTime) return;
      if (this.draggingFiber) return;
      const cell = this.screenToGrid(pointer.x, pointer.y);
      if (cell) {
        this.audio.initAndUnlock();
        this.sim.feedTile(cell.col, cell.row, this.sim.selectedFiber);
        this.consumeFeedback(false);
        this.syncVisuals();
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.sim.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.startGameplay();
        return;
      }
      if (this.sim.screen === 'gameover' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.startGameplay();
        return;
      }
      if (this.sim.screen !== 'playing') return;

      if (ev.key === '1') this.sim.selectedFiber = 'inulin';
      else if (ev.key === '2') this.sim.selectedFiber = 'pectin';
      else if (ev.key === '3') this.sim.selectedFiber = 'starch';
      else if (ev.code === 'KeyB' || ev.code === 'KeyQ') {
        this.sim.triggerBiofilm();
        this.consumeFeedback(false);
      } else if (ev.code === 'KeyV' || ev.code === 'KeyE') {
        this.sim.triggerVitaminPulse();
        this.consumeFeedback(false);
      } else if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
        this.sim.cursorCol = Math.max(0, this.sim.cursorCol - 1);
      } else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') {
        this.sim.cursorCol = Math.min(GRID_COLS - 1, this.sim.cursorCol + 1);
      } else if (ev.code === 'ArrowUp' || ev.code === 'KeyW') {
        this.sim.cursorRow = Math.max(0, this.sim.cursorRow - 1);
      } else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') {
        this.sim.cursorRow = Math.min(GRID_ROWS - 1, this.sim.cursorRow + 1);
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        this.sim.feedTile(this.sim.cursorCol, this.sim.cursorRow, this.sim.selectedFiber);
        this.consumeFeedback(false);
      }
      this.syncVisuals();
    });
  }

  private screenToGrid(x: number, y: number): { col: number; row: number } | null {
    const step = this.cellSize + this.cellGap;
    const col = Math.floor((x - this.gridOriginX) / step);
    const row = Math.floor((y - this.gridOriginY) / step);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    const localX = x - (this.gridOriginX + col * step);
    const localY = y - (this.gridOriginY + row * step);
    if (localX > this.cellSize || localY > this.cellSize) return null;
    return { col, row };
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(300, h);
    this.isCompact = this.viewH < 500 || this.viewW < 760;

    // Cover background
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);

    // Full-screen effect overlays
    this.antibioticOverlay.setSize(this.viewW, this.viewH);
    this.bloomFlash.setSize(this.viewW, this.viewH);

    // Top HUD dimensions
    const topSafe = 10;
    const leftSafe = this.isCompact ? 54 : 16; // clear host Play menu on phones
    const rightSafe = 16;
    const hudH = this.isCompact ? 54 : 70;
    const hudW = this.viewW - leftSafe - rightSafe;

    this.hudContainer.setPosition(leftSafe, topSafe);
    this.hudBg.clear();
    this.hudBg.fillStyle(0xfff7ee, 0.9);
    this.hudBg.lineStyle(3, 0x5c3445, 0.95);
    this.hudBg.fillRoundedRect(0, 0, hudW, hudH, 18);
    this.hudBg.strokeRoundedRect(0, 0, hudW, hudH, 18);

    // Meters on left side of top HUD (up to ~46% width)
    const metersAreaW = Math.min(440, hudW * 0.45);
    const meterColW = metersAreaW / 2;
    const fontSize = this.isCompact ? 11 : 13;
    this.meterTexts.diversity.setFontSize(fontSize).setPosition(14, this.isCompact ? 5 : 8);
    this.meterTexts.shield.setFontSize(fontSize).setPosition(14 + meterColW, this.isCompact ? 5 : 8);
    this.meterTexts.vitamins.setFontSize(fontSize).setPosition(14, this.isCompact ? 29 : 38);
    this.meterTexts.vitality.setFontSize(fontSize).setPosition(14 + meterColW, this.isCompact ? 29 : 38);

    // Event pill in center-right
    const eventCenterX = metersAreaW + (hudW - metersAreaW - (this.isCompact ? 148 : 195)) * 0.52;
    this.eventTitleText
      .setFontSize(this.isCompact ? 13 : 16)
      .setPosition(eventCenterX, this.isCompact ? 19 : 24);
    this.eventSubText
      .setFontSize(this.isCompact ? 10 : 12)
      .setPosition(eventCenterX, this.isCompact ? 37 : 46);
    this.eventSubText.setVisible(hudW > 560);

    // Score + Mute on right
    this.muteBtn.setPosition(hudW - 30, hudH / 2);
    this.drawMuteButton();
    this.scoreText
      .setFontSize(this.isCompact ? 15 : 19)
      .setPosition(hudW - 62, this.isCompact ? 18 : 23);
    this.bloomText
      .setFontSize(this.isCompact ? 11 : 13)
      .setPosition(hudW - 62, this.isCompact ? 38 : 47);

    // Bottom Tray
    const trayH = this.isCompact ? 68 : 86;
    const trayW = Math.min(this.viewW - 24, 760);
    const trayX = (this.viewW - trayW) / 2;
    const trayY = this.viewH - trayH - 10;
    this.trayContainer.setPosition(trayX, trayY);

    this.trayBg.clear();
    this.trayBg.fillStyle(0xfff7ee, 0.92);
    this.trayBg.lineStyle(3, 0x5c3445, 0.95);
    this.trayBg.fillRoundedRect(0, 0, trayW, trayH, 20);
    this.trayBg.strokeRoundedRect(0, 0, trayW, trayH, 20);

    // Lay out Energy gauge + 3 Fiber buttons + 2 Action buttons inside tray
    const innerPad = 10;
    const energyW = this.isCompact ? 76 : 98;
    const gap = this.isCompact ? 6 : 10;
    const remainingW = trayW - innerPad * 2 - energyW - gap * 5;
    const btnW = Math.floor(remainingW / 5);
    const btnH = trayH - 14;

    this.energyLabel
      .setFontSize(this.isCompact ? 12 : 14)
      .setPosition(innerPad + energyW / 2, trayH * 0.34);

    let cursorX = innerPad + energyW + gap;
    for (const fb of this.fiberButtons) {
      fb.width = btnW;
      fb.height = btnH;
      fb.container.setPosition(cursorX + btnW / 2, trayH / 2);
      fb.container.setSize(btnW, btnH);
      const iconSz = Math.min(btnH - 16, btnW * 0.42);
      fb.icon.setDisplaySize(iconSz, iconSz).setPosition(-btnW * 0.25, 0);
      fb.label
        .setFontSize(this.isCompact ? 12 : 15)
        .setPosition(btnW * 0.16, -9);
      fb.costText
        .setFontSize(this.isCompact ? 10 : 12)
        .setPosition(btnW * 0.16, 11);
      cursorX += btnW + gap;
    }

    for (const ab of this.actionButtons) {
      ab.width = btnW;
      ab.height = btnH;
      ab.container.setPosition(cursorX + btnW / 2, trayH / 2);
      ab.container.setSize(btnW, btnH);
      ab.title.setFontSize(this.isCompact ? 13 : 15).setPosition(0, -9);
      ab.sub.setFontSize(this.isCompact ? 10 : 12).setPosition(0, 11);
      cursorX += btnW + gap;
    }

    // Center 7x5 Grid between HUD and Tray
    const playTop = topSafe + hudH + 14;
    const playBottom = trayY - 14;
    const availH = Math.max(140, playBottom - playTop);
    const availW = Math.max(240, this.viewW - 44);

    this.cellGap = this.isCompact ? 6 : 10;
    const maxCellW = Math.floor((availW - this.cellGap * (GRID_COLS - 1)) / GRID_COLS);
    const maxCellH = Math.floor((availH - this.cellGap * (GRID_ROWS - 1)) / GRID_ROWS);
    this.cellSize = Math.max(36, Math.min(92, maxCellW, maxCellH));

    const totalGridW = GRID_COLS * this.cellSize + (GRID_COLS - 1) * this.cellGap;
    const totalGridH = GRID_ROWS * this.cellSize + (GRID_ROWS - 1) * this.cellGap;
    this.gridOriginX = Math.floor((this.viewW - totalGridW) / 2);
    this.gridOriginY = Math.floor(playTop + (availH - totalGridH) / 2);

    // Draw garden bed frame
    this.gridFrame.clear();
    this.gridFrame.fillStyle(0xffe7d6, 0.48);
    this.gridFrame.lineStyle(3.5, 0x8a4f61, 0.55);
    this.gridFrame.fillRoundedRect(
      this.gridOriginX - 14,
      this.gridOriginY - 14,
      totalGridW + 28,
      totalGridH + 28,
      26
    );
    this.gridFrame.strokeRoundedRect(
      this.gridOriginX - 14,
      this.gridOriginY - 14,
      totalGridW + 28,
      totalGridH + 28,
      26
    );

    // Position all cells and draw shared tilesLayer
    this.tilesLayer.clear();
    this.tilesLayer.fillStyle(0xfff5eb, 0.72);
    this.tilesLayer.lineStyle(2, 0xd49a89, 0.75);
    const tileRadius = Math.max(10, this.cellSize * 0.22);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cv = this.cellVisuals[r * GRID_COLS + c];
        const x = this.gridOriginX + c * (this.cellSize + this.cellGap) + this.cellSize / 2;
        const y = this.gridOriginY + r * (this.cellSize + this.cellGap) + this.cellSize / 2;
        cv.x = x;
        cv.y = y;
        cv.size = this.cellSize;
        cv.sprite.setPosition(x, y);

        this.tilesLayer.fillRoundedRect(
          x - this.cellSize / 2,
          y - this.cellSize / 2,
          this.cellSize,
          this.cellSize,
          tileRadius
        );
        this.tilesLayer.strokeRoundedRect(
          x - this.cellSize / 2,
          y - this.cellSize / 2,
          this.cellSize,
          this.cellSize,
          tileRadius
        );
      }
    }

    this.dragGhost.setDisplaySize(this.cellSize * 0.75, this.cellSize * 0.75);

    // Rebuild overlays so they fit cleanly on resize
    this.rebuildTitleOverlay(this.viewW, this.viewH);
    this.rebuildGameOverOverlay(this.viewW, this.viewH);
    this.syncVisuals();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    if (!this.isPaused) {
      this.sim.step(dt);
      this.consumeFeedback(false);
    }

    this.pollGamepad(dt);
    this.updateParticles(dt);
    this.syncVisuals();
  }

  private pollGamepad(dt: number): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    if (this.gpCooldown > 0) this.gpCooldown -= dt;
    const pressed = (idx: number) => Boolean(gp.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevGpButtons[idx];

    if (this.sim.screen !== 'playing') {
      if (justPressed(0) || justPressed(9)) {
        this.startGameplay();
      }
    } else {
      const ax = gp.axes[0] ?? 0;
      const ay = gp.axes[1] ?? 0;
      if (this.gpCooldown <= 0) {
        if (ax < -0.5 || pressed(14)) {
          this.sim.cursorCol = Math.max(0, this.sim.cursorCol - 1);
          this.gpCooldown = 0.16;
        } else if (ax > 0.5 || pressed(15)) {
          this.sim.cursorCol = Math.min(GRID_COLS - 1, this.sim.cursorCol + 1);
          this.gpCooldown = 0.16;
        } else if (ay < -0.5 || pressed(12)) {
          this.sim.cursorRow = Math.max(0, this.sim.cursorRow - 1);
          this.gpCooldown = 0.16;
        } else if (ay > 0.5 || pressed(13)) {
          this.sim.cursorRow = Math.min(GRID_ROWS - 1, this.sim.cursorRow + 1);
          this.gpCooldown = 0.16;
        }
      }
      const order: FiberType[] = ['inulin', 'pectin', 'starch'];
      if (justPressed(4)) {
        const idx = (order.indexOf(this.sim.selectedFiber) + 2) % 3;
        this.sim.selectedFiber = order[idx];
      } else if (justPressed(5)) {
        const idx = (order.indexOf(this.sim.selectedFiber) + 1) % 3;
        this.sim.selectedFiber = order[idx];
      } else if (justPressed(0)) {
        this.sim.feedTile(this.sim.cursorCol, this.sim.cursorRow, this.sim.selectedFiber);
        this.consumeFeedback(false);
      } else if (justPressed(2)) {
        this.sim.triggerBiofilm();
        this.consumeFeedback(false);
      } else if (justPressed(3)) {
        this.sim.triggerVitaminPulse();
        this.consumeFeedback(false);
      }
    }

    this.prevGpButtons = gp.buttons.map((b) => b.pressed);
  }

  private consumeFeedback(silent: boolean): void {
    const items = this.sim.drainFeedback();
    for (const fb of items) {
      if (silent) continue;
      this.handleFeedback(fb);
    }
  }

  private handleFeedback(fb: SimEventFeedback): void {
    const pos =
      fb.col !== undefined && fb.row !== undefined
        ? this.cellVisuals[fb.row * GRID_COLS + fb.col]
        : { x: this.viewW / 2, y: this.viewH / 2 };

    if (fb.type === 'feed') {
      this.audio.play('bubble_pop');
      this.spawnBurst(pos.x, pos.y, 0x5fd3bc, 7);
    } else if (fb.type === 'grow' || fb.type === 'traveler_arrive') {
      this.audio.play('microbe_grow');
      this.spawnBurst(pos.x, pos.y, 0xf7c948, 12);
    } else if (fb.type === 'crowd_out' || fb.type === 'shield_zap') {
      this.audio.play('pathogen_zap');
      this.spawnBurst(pos.x, pos.y, 0x5fd3bc, 12);
    } else if (fb.type === 'biofilm') {
      this.audio.play('shield_pulse');
      this.spawnRingWave(this.viewW / 2, this.viewH / 2, 0x5fd3bc);
    } else if (fb.type === 'vitamin_pulse') {
      this.audio.play('shield_pulse', { rate: 1.15 });
      this.spawnRingWave(this.viewW / 2, this.viewH / 2, 0xf7c948);
    } else if (fb.type === 'bloom') {
      this.audio.play('bloom_fanfare');
      this.triggerBloomCelebration();
    } else if (fb.type === 'antibiotic_warn') {
      this.audio.play('antibiotic_warn');
    } else if (fb.type === 'antibiotic_hit') {
      this.audio.play('spore_rest');
      this.tweens.add({
        targets: this.antibioticOverlay,
        alpha: { from: 0.42, to: 0 },
        duration: 750,
        ease: 'Quad.easeOut',
      });
    } else if (fb.type === 'spore_wake') {
      this.audio.play('microbe_grow', { rate: 1.12 });
      this.spawnBurst(pos.x, pos.y, 0xf7c948, 8);
    } else if (fb.type === 'spore_enter') {
      this.spawnBurst(pos.x, pos.y, 0xe6a82e, 5);
    } else if (fb.type === 'pollen_boost') {
      this.spawnBurst(pos.x, pos.y, 0xf7d768, 6);
    }

    if (fb.text) {
      this.spawnFloatingText(pos.x, pos.y - 12, fb.text, fb.color ?? '#4a2535');
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'LilitaOne',
        fontSize: this.isCompact ? '14px' : '17px',
        color,
        stroke: '#fff7ee',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(30);

    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: { from: 1, to: 0 },
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 35 + Math.random() * 65;
      const dot = this.add.circle(x, y, 3 + Math.random() * 3, color, 0.9).setDepth(26);
      this.particles.push({
        gfx: dot,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 15,
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85,
      });
    }
  }

  private spawnRingWave(x: number, y: number, color: number): void {
    const ring = this.add.circle(x, y, 24).setStrokeStyle(6, color, 0.9).setDepth(25);
    this.tweens.add({
      targets: ring,
      scale: { from: 1, to: 18 },
      alpha: { from: 0.9, to: 0 },
      duration: 720,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private triggerBloomCelebration(): void {
    this.tweens.add({
      targets: this.bloomFlash,
      alpha: { from: 0.5, to: 0 },
      duration: 900,
      ease: 'Sine.easeOut',
    });
    this.spawnRingWave(this.viewW / 2, this.viewH / 2, 0xf7c948);
    this.spawnRingWave(this.viewW / 2, this.viewH / 2, 0x5fd3bc);
    for (let i = 0; i < 24; i++) {
      const rx = this.gridOriginX + Math.random() * (GRID_COLS * (this.cellSize + this.cellGap));
      const ry = this.gridOriginY + Math.random() * (GRID_ROWS * (this.cellSize + this.cellGap));
      const palette = [0x5fd3bc, 0xf7c948, 0xe66a9e, 0xb185e8];
      this.spawnBurst(rx, ry, palette[i % palette.length], 2);
    }
  }

  private updateParticles(dt: number): void {
    // Ambient pollen flurry motes during pollen/festival events
    if (
      this.sim.screen === 'playing' &&
      (this.sim.event === 'pollen' || this.sim.event === 'festival') &&
      this.particles.length < 36 &&
      Math.random() < dt * 8
    ) {
      const color = this.sim.event === 'pollen' ? 0xf7d768 : 0x5fd3bc;
      const dot = this.add
        .circle(Math.random() * this.viewW, -10, 3 + Math.random() * 2.5, color, 0.85)
        .setDepth(18);
      this.particles.push({
        gfx: dot,
        vx: -18 + Math.random() * 36,
        vy: 38 + Math.random() * 34,
        life: 3.5,
        maxLife: 3.5,
      });
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        p.gfx.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.setAlpha(Math.min(1, p.life / p.maxLife));
    }
  }

  private syncVisuals(): void {
    const t = this.sim.elapsed;

    // 1. Immune Defense Shield aura ring around the garden
    this.shieldAura.clear();
    if (this.sim.shield >= 45) {
      const totalGridW = GRID_COLS * this.cellSize + (GRID_COLS - 1) * this.cellGap;
      const totalGridH = GRID_ROWS * this.cellSize + (GRID_ROWS - 1) * this.cellGap;
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
      const strength = (this.sim.shield - 40) / 60;
      const alpha = 0.22 + strength * 0.45 + pulse * 0.15;
      this.shieldAura.lineStyle(5 + pulse * 3, 0x5fd3bc, alpha);
      this.shieldAura.strokeRoundedRect(
        this.gridOriginX - 20,
        this.gridOriginY - 20,
        totalGridW + 40,
        totalGridH + 40,
        32
      );
    }

    // Antibiotic warning gentle amber tint
    if (this.sim.event === 'antibiotic' && this.sim.eventPhase === 'warning') {
      const warnPulse = 0.08 + 0.08 * Math.sin(t * 7);
      this.antibioticOverlay.setAlpha(warnPulse);
    } else if (this.antibioticOverlay.alpha > 0.01 && !this.tweens.isTweening(this.antibioticOverlay)) {
      this.antibioticOverlay.setAlpha(0);
    }

    // 2. Sync all 35 grid cells using shared biofilmLayer and levelDotsLayer
    this.biofilmLayer.clear();
    this.levelDotsLayer.clear();

    for (let i = 0; i < this.sim.cells.length; i++) {
      const cell = this.sim.cells[i];
      const cv = this.cellVisuals[i];

      if (cell.isSpore) {
        cv.sprite.setVisible(true);
        if (cv.sprite.texture.key !== 'spore_pod') {
          cv.sprite.setTexture('spore_pod').setOrigin(0.5, 0.5);
        }
        const baseScale = (cv.size * 0.68) / 256;
        const bob = 1 + 0.05 * Math.sin(t * 3 + i);
        cv.sprite.setScale(baseScale * bob, baseScale / bob);
        cv.sprite.setPosition(cv.x, cv.y);
        cv.sprite.setAngle(0);

        // Amber spore halo
        this.biofilmLayer.lineStyle(2.5, 0xf2b94b, 0.75);
        this.biofilmLayer.strokeCircle(cv.x, cv.y, cv.size * 0.36);
        continue;
      }

      if (!cell.species) {
        cv.sprite.setVisible(false);
        continue;
      }

      const spInfo = SPECIES_DATA[cell.species];
      cv.sprite.setVisible(true);
      if (cv.sprite.texture.key !== spInfo.textureKey) {
        cv.sprite.setTexture(spInfo.textureKey).setOrigin(0.5, 0.5);
      }

      const levelMult = cell.species === 'pathogen' ? 0.78 : 0.64 + cell.level * 0.11;
      const maxDim = Math.max(cv.sprite.width, cv.sprite.height) || 256;
      const baseScale = (cv.size * levelMult) / maxDim;
      const wobblePhase = t * (cell.species === 'pathogen' ? 6.2 : 3.2) + i * 0.7;
      const squashX = 1 + 0.05 * Math.sin(wobblePhase);
      const squashY = 1 - 0.04 * Math.sin(wobblePhase);
      cv.sprite.setScale(baseScale * squashX, baseScale * squashY);
      cv.sprite.setPosition(cv.x, cv.y + Math.sin(wobblePhase * 0.8) * 2.5);
      cv.sprite.setAngle(
        cell.species === 'pathogen'
          ? Math.sin(wobblePhase) * 6
          : Math.sin(wobblePhase * 0.5) * 3.5
      );

      // Biofilm protective translucent ring
      if (cell.biofilm > 5) {
        const bAlpha = Math.min(0.85, 0.25 + (cell.biofilm / 100) * 0.6);
        this.biofilmLayer.fillStyle(0x7ef2dc, bAlpha * 0.22);
        this.biofilmLayer.lineStyle(3, 0x4ad6bd, bAlpha);
        this.biofilmLayer.fillCircle(cv.x, cv.y, cv.size * 0.42);
        this.biofilmLayer.strokeCircle(cv.x, cv.y, cv.size * 0.42);
      }

      // Level stars/dots for beneficial colonies
      if (cell.species !== 'pathogen' && cell.level > 0) {
        const dotY = cv.y + cv.size * 0.36;
        for (let lv = 0; lv < cell.level; lv++) {
          const offset = (lv - (cell.level - 1) / 2) * 10;
          this.levelDotsLayer.fillStyle(0xf7c948, 1);
          this.levelDotsLayer.lineStyle(1.5, 0x5c3445, 1);
          this.levelDotsLayer.fillCircle(cv.x + offset, dotY, 3.6);
          this.levelDotsLayer.strokeCircle(cv.x + offset, dotY, 3.6);
        }
      }
    }

    // 3. Hover / cursor highlight
    this.hoverHighlight.clear();
    if (this.sim.screen === 'playing') {
      const target = this.hoveredCell ?? { col: this.sim.cursorCol, row: this.sim.cursorRow };
      const cv = this.cellVisuals[target.row * GRID_COLS + target.col];
      if (cv) {
        const fColor = FIBER_DATA[this.draggingFiber ?? this.sim.selectedFiber].color;
        this.hoverHighlight.lineStyle(3.5, fColor, 0.95);
        this.hoverHighlight.strokeRoundedRect(
          cv.x - cv.size / 2,
          cv.y - cv.size / 2,
          cv.size,
          cv.size,
          Math.max(10, cv.size * 0.22)
        );
      }
    }

    // 4. Update Top HUD meters & bars
    const leftSafe = this.isCompact ? 54 : 16;
    const hudW = this.viewW - leftSafe - 16;
    const metersAreaW = Math.min(440, hudW * 0.45);
    const meterColW = metersAreaW / 2;
    const barW = Math.max(48, meterColW - 22);
    const barH = this.isCompact ? 6 : 8;

    this.meterTexts.diversity.setText(`Diversity ${this.sim.diversity}%`);
    this.meterTexts.shield.setText(`Shield ${Math.round(this.sim.shield)}%`);
    this.meterTexts.vitamins.setText(`Vitamins ${Math.round(this.sim.vitamins)}%`);
    this.meterTexts.vitality.setText(`Vitality ${Math.round(this.sim.vitality)}%`);

    this.meterBars.clear();
    const drawMeter = (x: number, y: number, pct: number, color: number) => {
      this.meterBars.fillStyle(0xe8d2c5, 1);
      this.meterBars.fillRoundedRect(x, y, barW, barH, 4);
      const fillW = Math.max(0, Math.min(1, pct / 100)) * barW;
      if (fillW > 1) {
        this.meterBars.fillStyle(color, 1);
        this.meterBars.fillRoundedRect(x, y, fillW, barH, 4);
      }
    };
    const row1BarY = this.isCompact ? 20 : 26;
    const row2BarY = this.isCompact ? 44 : 56;
    drawMeter(14, row1BarY, this.sim.diversity, 0x45bfa5);
    drawMeter(14 + meterColW, row1BarY, this.sim.shield, 0x56a0d3);
    drawMeter(14, row2BarY, this.sim.vitamins, 0xf2b94b);
    drawMeter(14 + meterColW, row2BarY, this.sim.vitality, 0xe05c7d);

    // Event Pill
    const evMeta = EVENT_LABELS[this.sim.event];
    const pillColor = Phaser.Display.Color.HexStringToColor(evMeta.color).color;
    const eventCenterX = metersAreaW + (hudW - metersAreaW - (this.isCompact ? 148 : 195)) * 0.52;
    const pillW = Math.max(120, Math.min(275, hudW - metersAreaW - (this.isCompact ? 168 : 220)));
    const pillH = this.isCompact ? 42 : 52;
    this.eventPillBg.clear();
    this.eventPillBg.fillStyle(pillColor, 0.94);
    this.eventPillBg.lineStyle(2.5, 0x4a2535, 0.9);
    this.eventPillBg.fillRoundedRect(
      eventCenterX - pillW / 2,
      (this.isCompact ? 54 : 70) / 2 - pillH / 2,
      pillW,
      pillH,
      14
    );
    this.eventPillBg.strokeRoundedRect(
      eventCenterX - pillW / 2,
      (this.isCompact ? 54 : 70) / 2 - pillH / 2,
      pillW,
      pillH,
      14
    );
    const timerSec = Math.ceil(this.sim.eventTimer);
    this.eventTitleText.setText(`${evMeta.title} ${timerSec}s`);
    this.eventSubText.setText(
      this.sim.event === 'antibiotic' && this.sim.eventPhase === 'warning'
        ? 'TAP BIOFILM NOW!'
        : evMeta.subtitle
    );

    this.scoreText.setText(`SCORE ${Math.floor(this.sim.score)}`);
    this.bloomText.setText(
      this.sim.bloomTier > 0
        ? `BLOOM ${this.sim.bloomTier} (${Math.round(this.sim.bloomProgress)}%)`
        : `BLOOM ${Math.round(this.sim.bloomProgress)}%`
    );

    // 5. Update Bottom Tray
    const trayH = this.isCompact ? 68 : 86;
    const energyW = this.isCompact ? 76 : 98;
    this.energyLabel.setText(`ENERGY ${Math.round(this.sim.energy)}`);
    this.energyBarGfx.clear();
    const eBarW = energyW - 10;
    this.energyBarGfx.fillStyle(0xe8d2c5, 1);
    this.energyBarGfx.fillRoundedRect(15, trayH * 0.56, eBarW, 12, 6);
    this.energyBarGfx.fillStyle(0x45bfa5, 1);
    this.energyBarGfx.fillRoundedRect(
      15,
      trayH * 0.56,
      Math.max(0, Math.min(1, this.sim.energy / 100)) * eBarW,
      12,
      6
    );

    for (const fb of this.fiberButtons) {
      const selected = this.sim.selectedFiber === fb.fiber;
      const cost = this.sim.getFiberCost(fb.fiber);
      const canAfford = this.sim.energy >= cost;
      fb.costText.setText(this.sim.event === 'festival' ? `${cost} E ★` : `${cost} E`);

      fb.bg.clear();
      fb.bg.fillStyle(selected ? 0xffe3c8 : 0xfffaf4, canAfford ? 1 : 0.6);
      fb.bg.lineStyle(selected ? 3.5 : 2, selected ? FIBER_DATA[fb.fiber].color : 0xcfa494, 1);
      fb.bg.fillRoundedRect(-fb.width / 2, -fb.height / 2, fb.width, fb.height, 14);
      fb.bg.strokeRoundedRect(-fb.width / 2, -fb.height / 2, fb.width, fb.height, 14);
    }

    for (const ab of this.actionButtons) {
      ab.bg.clear();
      if (ab.id === 'biofilm') {
        const ready = this.sim.biofilmCooldown <= 0 && this.sim.energy >= 20;
        const urgent = this.sim.event === 'antibiotic' && this.sim.eventPhase === 'warning';
        const fill = !ready ? 0xb8a8a3 : urgent && Math.sin(t * 10) > 0 ? 0xf2994a : 0x45bfa5;
        ab.bg.fillStyle(fill, 1);
        ab.bg.lineStyle(2.5, 0x4a2535, 1);
        ab.bg.fillRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
        ab.bg.strokeRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
        ab.sub.setText(this.sim.biofilmCooldown > 0 ? `${Math.ceil(this.sim.biofilmCooldown)}s` : '20 E');
      } else {
        const ready = this.sim.vitamins >= 50;
        const fill = ready ? (Math.sin(t * 6) > 0 ? 0xf7c948 : 0xe8a838) : 0xb8a8a3;
        ab.bg.fillStyle(fill, 1);
        ab.bg.lineStyle(2.5, 0x4a2535, 1);
        ab.bg.fillRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
        ab.bg.strokeRoundedRect(-ab.width / 2, -ab.height / 2, ab.width, ab.height, 14);
        ab.sub.setText(ready ? 'READY!' : `${Math.round(this.sim.vitamins)}/50%`);
      }
    }

    // 6. Game Over transition check
    if (this.sim.screen === 'gameover' && !this.gameOverContainer.visible) {
      saveState(SAVE_KEY, { bestScore: this.sim.bestScore });
      this.gameOverStatsText.setText(
        `Score: ${Math.floor(this.sim.score)}   •   Best: ${this.sim.bestScore}\n` +
          `Garden Blooms: ${this.sim.bloomTier}   •   SCFA Produced: ${Math.floor(this.sim.scfaTotal)}\n\n` +
          `Tip: Feed all 3 fibers for high Diversity & deploy Biofilm!`
      );
      this.gameOverContainer.setVisible(true);
    }
  }
}

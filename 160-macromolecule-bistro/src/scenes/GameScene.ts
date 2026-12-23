import Phaser from 'phaser';
import { audio } from '../audio';
import { loadBestScore, saveBestScore } from '../platform';
import {
  CUSTOMER_TEXTURE,
  FUNNY_MISTAKE_QUIPS,
  HAPPY_QUIPS,
  MONOMER_LIST,
  MONOMER_META,
  isCompatibleMonomer,
  matchesMonomerCounts,
  pickNextRecipe,
} from '../recipes';
import type {
  ActiveOrder,
  MonomerType,
  RunSummary,
  ShiftEventType,
} from '../types';

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  hudH: number;
  railY: number;
  railH: number;
  trayY: number;
  trayH: number;
  workTop: number;
  workH: number;
  hydroRect: Phaser.Geom.Rectangle;
  matRect: Phaser.Geom.Rectangle;
  sideRect: Phaser.Geom.Rectangle;
}

interface RogueEntity {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  alive: boolean;
}

const SHIFT_DURATION_SEC = 120;
const MAX_LIVES = 3;

export class GameScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private layoutMetrics!: LayoutMetrics;

  // Containers
  private hudLayer!: Phaser.GameObjects.Container;
  private railLayer!: Phaser.GameObjects.Container;
  private workspaceLayer!: Phaser.GameObjects.Container;
  private matPiecesLayer!: Phaser.GameObjects.Container;
  private hydroPiecesLayer!: Phaser.GameObjects.Container;
  private trayLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private helpModalLayer!: Phaser.GameObjects.Container;

  // Dynamic HUD texts
  private scoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private eventBannerBg!: Phaser.GameObjects.Graphics;
  private eventBannerText!: Phaser.GameObjects.Text;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Workspace interactive buttons & graphics
  private matBgGfx!: Phaser.GameObjects.Graphics;
  private matStatusText!: Phaser.GameObjects.Text;
  private dehydrateBtn!: Phaser.GameObjects.Container;
  private dehydrateBtnBg!: Phaser.GameObjects.Graphics;
  private dehydrateBtnLabel!: Phaser.GameObjects.Text;
  private clearBtn!: Phaser.GameObjects.Container;
  private hydroBgGfx!: Phaser.GameObjects.Graphics;
  private hydroStatusText!: Phaser.GameObjects.Text;
  private hydroBtn!: Phaser.GameObjects.Container;
  private hydroBtnBg!: Phaser.GameObjects.Graphics;
  private hydroBtnLabel!: Phaser.GameObjects.Text;
  private serveBtn!: Phaser.GameObjects.Container;
  private serveBtnBg!: Phaser.GameObjects.Graphics;
  private serveBtnLabel!: Phaser.GameObjects.Text;
  private beakerSprite!: Phaser.GameObjects.Image;

  // Order ticket hit bounds for drag-drop serving
  private ticketRects: { orderUid: number; rect: Phaser.Geom.Rectangle }[] = [];

  // Gameplay State
  private score = 0;
  private bestScore = 0;
  private lives = MAX_LIVES;
  private combo = 0;
  private maxCombo = 0;
  private wave = 1;
  private timeRemaining = SHIFT_DURATION_SEC;
  private ordersServed = 0;
  private ordersMissed = 0;
  private dehydrations = 0;
  private hydrolyses = 0;
  private roguesCleared = 0;
  private nextOrderUid = 1;
  private orders: ActiveOrder[] = [];
  private orderSpawnCooldown = 1.5;

  // Assembly Mat State
  private matMonomers: MonomerType[] = [];
  private matBonded = false;

  // Hydrolysis Station State
  private hydroOrderUid: number | null = null;
  private hydroMonomers: MonomerType[] = [];
  private hydroSplit = false;

  // Shift Events
  private activeEvent: ShiftEventType = 'none';
  private eventTimer = 0;
  private nextEventCooldown = 20;
  private rogueSpawnTimer = 0;
  private rogues: RogueEntity[] = [];

  // Ambient timers
  private bubbleTimer = 1.2;
  private rushTickTimer = 0;
  private pulseClock = 0;
  private helpOpen = false;
  private ending = false;

  // Drag state
  private draggingMonomer: {
    type: MonomerType;
    sprite: Phaser.GameObjects.Image;
    startX: number;
    startY: number;
    moved: boolean;
  } | null = null;

  private draggingPolymer: {
    source: 'mat' | 'hydro';
    container: Phaser.GameObjects.Container;
  } | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    this.score = 0;
    this.lives = MAX_LIVES;
    this.combo = 0;
    this.maxCombo = 0;
    this.wave = 1;
    this.timeRemaining = SHIFT_DURATION_SEC;
    this.ordersServed = 0;
    this.ordersMissed = 0;
    this.dehydrations = 0;
    this.hydrolyses = 0;
    this.roguesCleared = 0;
    this.nextOrderUid = 1;
    this.orders = [];
    this.orderSpawnCooldown = 2.0;

    this.matMonomers = [];
    this.matBonded = false;

    this.hydroOrderUid = null;
    this.hydroMonomers = [];
    this.hydroSplit = false;

    this.activeEvent = 'none';
    this.eventTimer = 0;
    this.nextEventCooldown = 20;
    this.rogueSpawnTimer = 0;
    this.rogues = [];

    this.bubbleTimer = 1.0;
    this.rushTickTimer = 0;
    this.pulseClock = 0;
    this.helpOpen = false;
    this.ending = false;
    this.draggingMonomer = null;
    this.draggingPolymer = null;
    this.ticketRects = [];
  }

  create(): void {
    const { width, height } = this.scale;

    loadBestScore().then((b) => {
      this.bestScore = b;
    });

    this.bg = this.add.image(width / 2, height / 2, 'lab_counter').setOrigin(0.5);

    this.workspaceLayer = this.add.container(0, 0);
    this.matPiecesLayer = this.add.container(0, 0);
    this.hydroPiecesLayer = this.add.container(0, 0);
    this.railLayer = this.add.container(0, 0);
    this.trayLayer = this.add.container(0, 0);
    this.hudLayer = this.add.container(0, 0);
    this.fxLayer = this.add.container(0, 0);
    this.helpModalLayer = this.add.container(0, 0).setDepth(100);

    this.computeLayout(width, height);
    this.rebuildAllVisuals();

    // Seed initial 2 welcoming orders (1 carbohydrate dehydration + 1 lipid or protein)
    this.spawnOrder(false);
    this.spawnOrder(false);
    this.redrawOrderRail();
    this.syncHydrolysisStation();
    this.updateActionButtons();

    // Global pointer move / up for smooth drag-and-drop
    const onPointerMove = (pointer: Phaser.Input.Pointer) => {
      if (this.draggingMonomer) {
        const dx = pointer.x - this.draggingMonomer.startX;
        const dy = pointer.y - this.draggingMonomer.startY;
        if (dx * dx + dy * dy > 64) {
          this.draggingMonomer.moved = true;
        }
        this.draggingMonomer.sprite.setPosition(pointer.x, pointer.y);
      } else if (this.draggingPolymer) {
        this.draggingPolymer.container.setPosition(pointer.x, pointer.y);
      }
    };

    const onPointerUp = (pointer: Phaser.Input.Pointer) => {
      if (this.draggingMonomer) {
        const drag = this.draggingMonomer;
        this.draggingMonomer = null;
        const m = this.layoutMetrics;
        const droppedOnMat = m.matRect.contains(pointer.x, pointer.y);
        drag.sprite.destroy();
        // Either tapped the tray (barely moved) OR dragged onto the assembly mat
        if (!drag.moved || droppedOnMat) {
          this.tryAddMonomerToMat(drag.type, pointer.x, pointer.y);
        }
      } else if (this.draggingPolymer) {
        const drag = this.draggingPolymer;
        this.draggingPolymer = null;
        drag.container.destroy();
        this.handlePolymerDrop(drag.source, pointer.x, pointer.y);
      }
    };

    this.input.on('pointermove', onPointerMove);
    this.input.on('pointerup', onPointerUp);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.computeLayout(gameSize.width, gameSize.height);
      this.rebuildAllVisuals();
      this.redrawOrderRail();
      this.redrawMatPieces();
      this.redrawHydroPieces();
      this.updateActionButtons();
      if (this.helpOpen) this.drawHelpModal();
    };
    this.scale.on('resize', onResize);

    // Register deterministic debug/sim hooks
    if (window.game) {
      window.game.triggerEvent = (ev) => this.startShiftEvent(ev);
    }
    this.syncWindowState();

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.off('pointermove', onPointerMove);
      this.input.off('pointerup', onPointerUp);
      audio.setRushMode(false);
    });
  }

  private computeLayout(w: number, h: number): void {
    const compact = h < 480 || w < 780;
    const hudH = compact ? 42 : 52;
    const railH = compact ? 92 : 124;
    const trayH = compact ? 74 : 104;
    const padX = compact ? 10 : 18;
    const gap = compact ? 8 : 14;

    const railY = hudH + (compact ? 4 : 8);
    const workTop = railY + railH + (compact ? 6 : 10);
    const trayY = h - trayH - (compact ? 4 : 8);
    const workH = Math.max(120, trayY - workTop - (compact ? 6 : 10));

    const usableW = w - padX * 2 - gap * 2;
    const hydroW = Math.round(usableW * 0.27);
    const sideW = Math.round(usableW * 0.19);
    const matW = usableW - hydroW - sideW;

    const hydroRect = new Phaser.Geom.Rectangle(padX, workTop, hydroW, workH);
    const matRect = new Phaser.Geom.Rectangle(
      padX + hydroW + gap,
      workTop,
      matW,
      workH,
    );
    const sideRect = new Phaser.Geom.Rectangle(
      padX + hydroW + gap + matW + gap,
      workTop,
      sideW,
      workH,
    );

    this.layoutMetrics = {
      w,
      h,
      compact,
      hudH,
      railY,
      railH,
      trayY,
      trayH,
      workTop,
      workH,
      hydroRect,
      matRect,
      sideRect,
    };
  }

  private rebuildAllVisuals(): void {
    const m = this.layoutMetrics;
    const cover = Math.max(m.w / this.bg.width, m.h / this.bg.height);
    this.bg.setPosition(m.w / 2, m.h / 2).setScale(cover);

    this.buildHUD();
    this.buildWorkspace();
    this.buildMonomerTrays();
  }

  private buildHUD(): void {
    this.hudLayer.removeAll(true);
    const m = this.layoutMetrics;
    const compact = m.compact;

    // Top dark-navy culinary bar
    const bar = this.add.graphics();
    bar.fillStyle(0x1b2a3b, 0.96);
    bar.fillRect(0, 0, m.w, m.hudH);
    bar.fillStyle(0x2ec4b6, 1);
    bar.fillRect(0, m.hudH - 3, m.w, 3);
    this.hudLayer.add(bar);

    const midY = m.hudH / 2 - 1;
    // Leave safe top-left breathing room for mobile host menu
    const leftStart = compact ? 52 : 18;

    this.scoreText = this.add
      .text(leftStart, midY, `SCORE ${this.score}`, {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '16px' : '21px',
        color: '#fde047',
      })
      .setOrigin(0, 0.5);

    this.comboText = this.add
      .text(leftStart + (compact ? 116 : 158), midY, this.combo > 1 ? `x${this.combo}` : '', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '15px' : '19px',
        color: '#4ade80',
      })
      .setOrigin(0, 0.5);

    // Center Shift Event Banner (dedicated non-overlapping slot)
    this.eventBannerBg = this.add.graphics();
    this.eventBannerText = this.add
      .text(m.w * 0.5, midY, '', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '13px' : '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    // Right side: Lives + Timer + Help + Mute
    const btnSize = compact ? 34 : 38;
    const muteX = m.w - 14 - btnSize / 2;
    const helpX = muteX - btnSize - 8;

    const createHudIconBtn = (
      x: number,
      label: string,
      bgColor: number,
      onClick: () => void,
    ): Phaser.GameObjects.Text => {
      const c = this.add.container(x, midY);
      const hitRect = this.add
        .rectangle(0, 0, Math.max(44, btnSize), Math.max(44, btnSize), bgColor, 0)
        .setOrigin(0.5);
      const g = this.add.graphics();
      g.fillStyle(bgColor, 1);
      g.lineStyle(2, 0xffffff, 0.4);
      g.fillRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 9);
      g.strokeRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 9);
      const t = this.add
        .text(0, 0, label, {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '15px' : '18px',
          color: '#ffffff',
        })
        .setOrigin(0.5);
      c.add([hitRect, g, t]);
      c.setSize(Math.max(44, btnSize), Math.max(44, btnSize));
      c.setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => {
        audio.unlock();
        onClick();
      });
      this.hudLayer.add(c);
      return t;
    };

    this.muteBtnText = createHudIconBtn(
      muteX,
      audio.isMuted() ? 'OFF' : 'SFX',
      0x334155,
      () => {
        const muted = audio.toggleMute();
        this.muteBtnText.setText(muted ? 'OFF' : 'SFX');
      },
    );
    this.muteBtnText.setFontSize(compact ? 11 : 13);

    createHudIconBtn(helpX, '?', 0x0284c7, () => {
      audio.playClick();
      this.toggleHelpModal();
    });

    const timerX = helpX - btnSize / 2 - (compact ? 12 : 18);
    this.timerText = this.add
      .text(timerX, midY, this.formatTimer(), {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '15px' : '19px',
        color: '#f8fafc',
      })
      .setOrigin(1, 0.5);

    const livesX = timerX - (compact ? 94 : 126);
    this.livesText = this.add
      .text(livesX, midY, this.formatLives(), {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '15px' : '19px',
        color: '#fb7185',
      })
      .setOrigin(1, 0.5);

    this.hudLayer.add([
      this.scoreText,
      this.comboText,
      this.eventBannerBg,
      this.eventBannerText,
      this.timerText,
      this.livesText,
    ]);
    this.updateEventBannerVisual();
  }

  private buildWorkspace(): void {
    this.workspaceLayer.removeAll(true);
    const m = this.layoutMetrics;
    const compact = m.compact;

    // 1. LEFT: Hydrolysis Station (+H2O)
    this.hydroBgGfx = this.add.graphics();
    this.workspaceLayer.add(this.hydroBgGfx);

    const hydroTitle = this.add
      .text(
        m.hydroRect.centerX,
        m.hydroRect.y + (compact ? 14 : 18),
        'HYDROLYSIS (+H₂O)',
        {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '13px' : '16px',
          color: '#0369a1',
        },
      )
      .setOrigin(0.5);

    this.hydroStatusText = this.add
      .text(
        m.hydroRect.centerX,
        m.hydroRect.y + (compact ? 30 : 38),
        'Add water to split polymers',
        {
          fontFamily: 'VarelaRound',
          fontSize: compact ? '10px' : '12px',
          color: '#475569',
          align: 'center',
          wordWrap: { width: m.hydroRect.width - 16 },
        },
      )
      .setOrigin(0.5);

    const hBtnW = Math.min(m.hydroRect.width - 20, compact ? 146 : 184);
    const hBtnH = compact ? 36 : 44;
    this.hydroBtn = this.add.container(
      m.hydroRect.centerX,
      m.hydroRect.bottom - hBtnH / 2 - (compact ? 8 : 12),
    );
    this.hydroBtnBg = this.add.graphics();
    this.hydroBtnLabel = this.add
      .text(0, 0, 'HYDROLYZE +H₂O', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '13px' : '15px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.hydroBtn.add([this.hydroBtnBg, this.hydroBtnLabel]);
    this.hydroBtn.setSize(hBtnW, Math.max(44, hBtnH));
    this.hydroBtn.setInteractive({ useHandCursor: true });
    this.hydroBtn.on('pointerdown', () => {
      audio.unlock();
      this.performHydrolysis();
    });

    this.workspaceLayer.add([hydroTitle, this.hydroStatusText, this.hydroBtn]);

    // 2. CENTER: Dehydration Synthesis Assembly Mat
    this.matBgGfx = this.add.graphics();
    this.workspaceLayer.add(this.matBgGfx);

    const matTitle = this.add
      .text(
        m.matRect.centerX,
        m.matRect.y + (compact ? 14 : 18),
        'DEHYDRATION SYNTHESIS MAT',
        {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '14px' : '18px',
          color: '#1b2a3b',
        },
      )
      .setOrigin(0.5);

    this.matStatusText = this.add
      .text(
        m.matRect.centerX,
        m.matRect.y + (compact ? 30 : 38),
        'Drag or tap monomers below to assemble',
        {
          fontFamily: 'VarelaRound',
          fontSize: compact ? '11px' : '13px',
          color: '#475569',
        },
      )
      .setOrigin(0.5);

    // Dehydrate (-H2O) button + Clear button at bottom of assembly mat
    const dBtnH = compact ? 38 : 46;
    const dBtnW = Math.min(m.matRect.width * 0.56, compact ? 185 : 230);
    const cBtnW = compact ? 74 : 92;
    const btnY = m.matRect.bottom - dBtnH / 2 - (compact ? 8 : 12);

    this.dehydrateBtn = this.add.container(
      m.matRect.centerX - cBtnW / 2 - 6,
      btnY,
    );
    this.dehydrateBtnBg = this.add.graphics();
    this.dehydrateBtnLabel = this.add
      .text(0, 0, 'DEHYDRATE (-H₂O)', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '14px' : '17px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.dehydrateBtn.add([this.dehydrateBtnBg, this.dehydrateBtnLabel]);
    this.dehydrateBtn.setSize(dBtnW, Math.max(44, dBtnH));
    this.dehydrateBtn.setInteractive({ useHandCursor: true });
    this.dehydrateBtn.on('pointerdown', () => {
      audio.unlock();
      this.performDehydration();
    });

    this.clearBtn = this.add.container(
      this.dehydrateBtn.x + dBtnW / 2 + 10 + cBtnW / 2,
      btnY,
    );
    const clearBg = this.add.graphics();
    clearBg.fillStyle(0xe2e8f0, 1);
    clearBg.lineStyle(2.5, 0x475569, 1);
    clearBg.fillRoundedRect(-cBtnW / 2, -dBtnH / 2, cBtnW, dBtnH, 12);
    clearBg.strokeRoundedRect(-cBtnW / 2, -dBtnH / 2, cBtnW, dBtnH, 12);
    const clearLbl = this.add
      .text(0, 0, 'CLEAR', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '13px' : '15px',
        color: '#334155',
      })
      .setOrigin(0.5);
    this.clearBtn.add([clearBg, clearLbl]);
    this.clearBtn.setSize(cBtnW, Math.max(44, dBtnH));
    this.clearBtn.setInteractive({ useHandCursor: true });
    this.clearBtn.on('pointerdown', () => {
      audio.unlock();
      if (this.matMonomers.length > 0) {
        audio.playClick();
        this.clearMat();
      }
    });

    this.workspaceLayer.add([
      matTitle,
      this.matStatusText,
      this.dehydrateBtn,
      this.clearBtn,
    ]);

    // 3. RIGHT: Bubbling Beaker + Quick Serve Bell
    const sideBg = this.add.graphics();
    sideBg.fillStyle(0xffffff, 0.72);
    sideBg.lineStyle(3, 0x94a3b8, 0.9);
    sideBg.fillRoundedRect(
      m.sideRect.x,
      m.sideRect.y,
      m.sideRect.width,
      m.sideRect.height,
      16,
    );
    sideBg.strokeRoundedRect(
      m.sideRect.x,
      m.sideRect.y,
      m.sideRect.width,
      m.sideRect.height,
      16,
    );
    this.workspaceLayer.add(sideBg);

    const beakerSize = Math.min(m.sideRect.width * 0.58, m.sideRect.height * 0.42, 92);
    this.beakerSprite = this.add
      .image(
        m.sideRect.centerX,
        m.sideRect.y + beakerSize * 0.62 + (compact ? 6 : 12),
        'beaker_prop',
      )
      .setDisplaySize(beakerSize, beakerSize);
    this.workspaceLayer.add(this.beakerSprite);

    // Quick Serve Button
    const sBtnW = Math.min(m.sideRect.width - 18, compact ? 116 : 148);
    const sBtnH = compact ? 42 : 52;
    this.serveBtn = this.add.container(
      m.sideRect.centerX,
      m.sideRect.bottom - sBtnH / 2 - (compact ? 10 : 14),
    );
    this.serveBtnBg = this.add.graphics();
    this.serveBtnLabel = this.add
      .text(0, 0, 'SERVE!', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '16px' : '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.serveBtn.add([this.serveBtnBg, this.serveBtnLabel]);
    this.serveBtn.setSize(sBtnW, Math.max(44, sBtnH));
    this.serveBtn.setInteractive({ useHandCursor: true });
    this.serveBtn.on('pointerdown', () => {
      audio.unlock();
      this.tryQuickServe();
    });
    this.workspaceLayer.add(this.serveBtn);

    this.drawStationFrames();
  }

  private drawStationFrames(): void {
    const m = this.layoutMetrics;

    // Hydrolysis station frame
    this.hydroBgGfx.clear();
    const hydroActive = this.hydroOrderUid !== null;
    this.hydroBgGfx.fillStyle(hydroActive ? 0xe0f2fe : 0xf8fafc, 0.9);
    this.hydroBgGfx.lineStyle(
      hydroActive ? 4 : 3,
      hydroActive ? 0x0284c7 : 0x94a3b8,
      1,
    );
    this.hydroBgGfx.fillRoundedRect(
      m.hydroRect.x,
      m.hydroRect.y,
      m.hydroRect.width,
      m.hydroRect.height,
      16,
    );
    this.hydroBgGfx.strokeRoundedRect(
      m.hydroRect.x,
      m.hydroRect.y,
      m.hydroRect.width,
      m.hydroRect.height,
      16,
    );

    // Dehydration Synthesis Mat frame
    this.matBgGfx.clear();
    const isCatalyst = this.activeEvent === 'enzyme_catalyst';
    this.matBgGfx.fillStyle(
      isCatalyst ? 0xfefce8 : this.matBonded ? 0xecfdf5 : 0xffffff,
      0.92,
    );
    this.matBgGfx.lineStyle(
      isCatalyst || this.matBonded ? 4.5 : 3.5,
      isCatalyst ? 0xeab308 : this.matBonded ? 0x16a34a : 0x1b2a3b,
      1,
    );
    this.matBgGfx.fillRoundedRect(
      m.matRect.x,
      m.matRect.y,
      m.matRect.width,
      m.matRect.height,
      18,
    );
    this.matBgGfx.strokeRoundedRect(
      m.matRect.x,
      m.matRect.y,
      m.matRect.width,
      m.matRect.height,
      18,
    );

    // Subtle geometric blueprint grid inside mat
    this.matBgGfx.lineStyle(1, 0xcbd5e1, 0.55);
    const gridStep = m.compact ? 24 : 32;
    const innerTop = m.matRect.y + (m.compact ? 42 : 52);
    const innerBottom = m.matRect.bottom - (m.compact ? 52 : 66);
    for (let gx = m.matRect.x + gridStep; gx < m.matRect.right - 8; gx += gridStep) {
      this.matBgGfx.lineBetween(gx, innerTop, gx, innerBottom);
    }
    for (let gy = innerTop + gridStep; gy < innerBottom; gy += gridStep) {
      this.matBgGfx.lineBetween(m.matRect.x + 10, gy, m.matRect.right - 10, gy);
    }
  }

  private buildMonomerTrays(): void {
    this.trayLayer.removeAll(true);
    const m = this.layoutMetrics;
    const compact = m.compact;
    const count = MONOMER_LIST.length;
    const padX = compact ? 10 : 18;
    const gap = compact ? 8 : 12;
    const trayW = (m.w - padX * 2 - gap * (count - 1)) / count;

    MONOMER_LIST.forEach((meta, idx) => {
      const tx = padX + idx * (trayW + gap) + trayW / 2;
      const ty = m.trayY + m.trayH / 2;
      const isNucRush =
        this.activeEvent === 'nucleotide_rush' && meta.type === 'nucleotide';

      const container = this.add.container(tx, ty);
      const bg = this.add.graphics();
      bg.fillStyle(0x162436, 0.16);
      bg.fillRoundedRect(-trayW / 2 + 2, -m.trayH / 2 + 4, trayW, m.trayH, 14);
      bg.fillStyle(isNucRush ? 0xf3e8ff : 0xfffdf7, 0.97);
      bg.lineStyle(isNucRush ? 4 : 3, isNucRush ? 0x9333ea : meta.color, 1);
      bg.fillRoundedRect(-trayW / 2, -m.trayH / 2, trayW, m.trayH, 14);
      bg.strokeRoundedRect(-trayW / 2, -m.trayH / 2, trayW, m.trayH, 14);

      const iconMax = compact ? 32 : 46;
      const icon = this.add.image(0, compact ? -13 : -17, meta.textureKey);
      this.fitImage(icon, iconMax * (meta.type === 'fatty_acid' || meta.type === 'nucleotide' ? 1.55 : 1), iconMax);

      const lbl = this.add
        .text(0, compact ? 13 : 17, meta.shortLabel, {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '13px' : '16px',
          color: '#1b2a3b',
        })
        .setOrigin(0.5);

      const sub = this.add
        .text(0, compact ? 26 : 35, isNucRush ? '★ RUSH 1.5× ★' : meta.subLabel, {
          fontFamily: 'VarelaRound',
          fontSize: compact ? '9px' : '11px',
          color: isNucRush ? '#7e22ce' : '#64748b',
        })
        .setOrigin(0.5);

      container.add([bg, icon, lbl, sub]);
      container.setSize(trayW, m.trayH);
      container.setInteractive({ useHandCursor: true });

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        audio.unlock();
        audio.playPickup();
        const ghost = this.add.image(pointer.x, pointer.y, meta.textureKey);
        this.fitImage(ghost, compact ? 52 : 68, compact ? 42 : 54);
        ghost.setDepth(80).setAlpha(0.92);
        this.draggingMonomer = {
          type: meta.type,
          sprite: ghost,
          startX: pointer.x,
          startY: pointer.y,
          moved: false,
        };
      });

      this.trayLayer.add(container);
    });
  }

  private fitImage(
    img: Phaser.GameObjects.Image,
    maxW: number,
    maxH: number,
  ): void {
    const scale = Math.min(maxW / img.width, maxH / img.height);
    img.setScale(scale);
  }

  // --- ORDER MANAGEMENT ---

  private spawnOrder(forceNucleotide: boolean): void {
    if (this.orders.length >= 3) return;
    const hasHydro = this.orders.some((o) => o.recipe.reaction === 'hydrolysis');
    const recipe = pickNextRecipe(
      this.wave,
      forceNucleotide || this.activeEvent === 'nucleotide_rush',
      hasHydro,
    );
    const waveSpeedFactor = Math.max(0.76, 1 - (this.wave - 1) * 0.05);
    const maxPatience = Math.round(recipe.patienceSec * waveSpeedFactor);

    const order: ActiveOrder = {
      uid: this.nextOrderUid++,
      recipe,
      patience: maxPatience,
      maxPatience,
      bonusMultiplier:
        this.activeEvent === 'nucleotide_rush' &&
        recipe.macroType === 'nucleic_acid'
          ? 1.5
          : 1.0,
      hydrolysisSplitDone: false,
    };
    this.orders.push(order);
    this.syncHydrolysisStation();
    this.redrawOrderRail();
  }

  private syncHydrolysisStation(): void {
    // If current hydro order is gone, clear station
    if (
      this.hydroOrderUid !== null &&
      !this.orders.some((o) => o.uid === this.hydroOrderUid)
    ) {
      this.hydroOrderUid = null;
      this.hydroMonomers = [];
      this.hydroSplit = false;
    }

    // If station is empty, load the first pending hydrolysis order
    if (this.hydroOrderUid === null) {
      const hydroOrder = this.orders.find(
        (o) => o.recipe.reaction === 'hydrolysis',
      );
      if (hydroOrder) {
        this.hydroOrderUid = hydroOrder.uid;
        this.hydroMonomers = [...hydroOrder.recipe.requiredMonomers];
        this.hydroSplit = hydroOrder.hydrolysisSplitDone;
      }
    }

    this.drawStationFrames();
    this.redrawHydroPieces();
    this.updateActionButtons();
  }

  private findMatchingOrderForMat(): ActiveOrder | null {
    if (!this.matBonded || this.matMonomers.length < 2) return null;
    for (const o of this.orders) {
      if (
        o.recipe.reaction === 'dehydration' &&
        matchesMonomerCounts(this.matMonomers, o.recipe.requiredMonomers)
      ) {
        return o;
      }
    }
    return null;
  }

  private findMatchingOrderForHydro(): ActiveOrder | null {
    if (this.hydroOrderUid === null || !this.hydroSplit) return null;
    return this.orders.find((o) => o.uid === this.hydroOrderUid) ?? null;
  }

  private redrawOrderRail(): void {
    this.railLayer.removeAll(true);
    this.ticketRects = [];

    const m = this.layoutMetrics;
    const compact = m.compact;
    const maxSlots = 3;
    const padX = compact ? 10 : 18;
    const gap = compact ? 8 : 14;
    const cardW = (m.w - padX * 2 - gap * (maxSlots - 1)) / maxSlots;
    const cardH = m.railH;

    const matMatch = this.findMatchingOrderForMat();
    const hydroMatch = this.findMatchingOrderForHydro();

    this.orders.forEach((order, idx) => {
      const rx = padX + idx * (cardW + gap);
      const ry = m.railY;
      const rect = new Phaser.Geom.Rectangle(rx, ry, cardW, cardH);
      this.ticketRects.push({ orderUid: order.uid, rect });

      const isReady =
        (matMatch && matMatch.uid === order.uid) ||
        (hydroMatch && hydroMatch.uid === order.uid);
      const pct = Phaser.Math.Clamp(order.patience / order.maxPatience, 0, 1);
      const isUrgent = pct < 0.28;

      const card = this.add.container(rx + cardW / 2, ry + cardH / 2);
      const g = this.add.graphics();

      // Drop shadow
      g.fillStyle(0x162436, 0.16);
      g.fillRoundedRect(-cardW / 2 + 2, -cardH / 2 + 4, cardW, cardH, 14);

      // Card body
      g.fillStyle(isReady ? 0xecfdf5 : isUrgent ? 0xfff1f2 : 0xfffdf7, 0.98);
      g.lineStyle(
        isReady ? 4 : 3,
        isReady ? 0x16a34a : isUrgent ? 0xef4444 : order.recipe.accentColor,
        1,
      );
      g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
      g.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);

      // Left customer portrait circle
      const pSize = compact ? 46 : 62;
      const px = -cardW / 2 + pSize / 2 + (compact ? 8 : 12);
      const py = -4;
      g.fillStyle(0xf1f5f9, 1);
      g.lineStyle(2, order.recipe.accentColor, 1);
      g.fillCircle(px, py, pSize / 2);
      g.strokeCircle(px, py, pSize / 2);

      const portrait = this.add
        .image(px, py, CUSTOMER_TEXTURE[order.recipe.customer])
        .setDisplaySize(pSize - 6, pSize - 6);

      // Right text & mini-recipe icons
      const textLeft = px + pSize / 2 + (compact ? 8 : 12);

      const title = this.add
        .text(textLeft, -cardH / 2 + (compact ? 11 : 14), order.recipe.title, {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '14px' : '18px',
          color: '#1b2a3b',
        })
        .setOrigin(0, 0);

      // Reaction pill tag top-right
      const isHydro = order.recipe.reaction === 'hydrolysis';
      const tagText = isReady
        ? 'TAP TO SERVE!'
        : isHydro
          ? '+H₂O SPLIT'
          : order.bonusMultiplier > 1
            ? '★ 1.5× ★'
            : '-H₂O BUILD';
      const tagColor = isReady
        ? '#15803d'
        : isHydro
          ? '#0369a1'
          : order.bonusMultiplier > 1
            ? '#7e22ce'
            : '#b45309';

      const tag = this.add
        .text(cardW / 2 - 10, -cardH / 2 + (compact ? 12 : 15), tagText, {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '10px' : '12px',
          color: tagColor,
        })
        .setOrigin(1, 0);

      const sub = this.add
        .text(
          textLeft,
          -cardH / 2 + (compact ? 27 : 36),
          `${order.recipe.customerName} • ${order.recipe.shortLabel}`,
          {
            fontFamily: 'VarelaRound',
            fontSize: compact ? '10px' : '12px',
            color: '#475569',
          },
        )
        .setOrigin(0, 0);

      card.add([g, portrait, title, tag, sub]);

      // Mini-recipe monomer icons row
      const iconRowY = compact ? 14 : 20;
      const req = order.recipe.requiredMonomers;
      const iconStep = compact ? 22 : 28;
      req.forEach((mType, mi) => {
        const ix = textLeft + 10 + mi * iconStep;
        const icon = this.add.image(ix, iconRowY, MONOMER_META[mType].textureKey);
        this.fitImage(icon, compact ? 20 : 26, compact ? 18 : 24);
        card.add(icon);
      });

      // Patience bar along bottom of ticket
      const barPad = 10;
      const barW = cardW - barPad * 2;
      const barH = compact ? 6 : 8;
      const barY = cardH / 2 - barH - 6;
      g.fillStyle(0xe2e8f0, 1);
      g.fillRoundedRect(-barW / 2, barY, barW, barH, 4);
      const barColor = pct > 0.5 ? 0x22c55e : pct > 0.25 ? 0xf59e0b : 0xef4444;
      g.fillStyle(barColor, 1);
      g.fillRoundedRect(-barW / 2, barY, Math.max(6, barW * pct), barH, 4);

      card.setSize(cardW, cardH);
      card.setInteractive({ useHandCursor: true });
      card.on('pointerdown', () => {
        audio.unlock();
        this.tryServeOrderByUid(order.uid);
      });

      this.railLayer.add(card);
    });
  }

  // --- ASSEMBLY MAT & DEHYDRATION SYNTHESIS ---

  private tryAddMonomerToMat(
    type: MonomerType,
    dropX: number,
    dropY: number,
  ): void {
    // If mat already holds a completed bonded polymer, tell player to serve or clear first
    if (this.matBonded) {
      this.spawnFizzEffect(
        this.layoutMetrics.matRect.centerX,
        this.layoutMetrics.matRect.centerY,
        'Polymer bonded! Serve or Clear first.',
      );
      return;
    }

    const check = isCompatibleMonomer(this.matMonomers, type);
    if (!check.ok) {
      audio.playFizzError();
      this.score = Math.max(0, this.score - 10);
      this.updateHudTexts();
      this.spawnFizzEffect(
        this.layoutMetrics.matRect.centerX,
        this.layoutMetrics.matRect.centerY,
        check.reason ?? 'Incompatible monomer!',
      );
      return;
    }

    this.matMonomers.push(type);
    audio.playSnap(this.matMonomers.length);
    this.redrawMatPieces();
    this.spawnFloatingText(dropX, dropY - 10, '+1', MONOMER_META[type].hex, 16);

    // Enzyme Catalyst event: auto-dehydrate when matching an active order!
    if (
      this.activeEvent === 'enzyme_catalyst' &&
      this.canDehydrate() &&
      this.orders.some(
        (o) =>
          o.recipe.reaction === 'dehydration' &&
          matchesMonomerCounts(this.matMonomers, o.recipe.requiredMonomers),
      )
    ) {
      this.performDehydration(true);
      return;
    }

    this.updateActionButtons();
    this.redrawOrderRail();
    this.syncWindowState();
  }

  private canDehydrate(): boolean {
    if (this.matBonded || this.matMonomers.length < 2) return false;
    const firstMacro = MONOMER_META[this.matMonomers[0]].macroType;
    if (firstMacro === 'lipid') {
      const hasGlyc = this.matMonomers.includes('glycerol');
      const hasFA = this.matMonomers.includes('fatty_acid');
      return hasGlyc && hasFA;
    }
    return true;
  }

  private performDehydration(isCatalystAuto = false): void {
    if (!this.canDehydrate()) return;
    this.matBonded = true;
    this.dehydrations++;
    audio.playDehydrate();

    const m = this.layoutMetrics;
    const waterCount = Math.max(1, this.matMonomers.length - 1);
    for (let i = 0; i < waterCount; i++) {
      const wx =
        m.matRect.centerX + (i - (waterCount - 1) / 2) * (m.compact ? 38 : 54);
      const wy = m.matRect.centerY - 8;
      this.spawnWaterDropletAnim(wx, wy, '-H₂O', true);
    }

    if (isCatalystAuto) {
      this.spawnFloatingText(
        m.matRect.centerX,
        m.matRect.y + 52,
        'ENZYME CATALYST! AUTO-BONDED!',
        '#ca8a04',
        m.compact ? 14 : 18,
      );
    }

    this.drawStationFrames();
    this.redrawMatPieces();
    this.updateActionButtons();
    this.redrawOrderRail();
    this.syncWindowState();
  }

  private clearMat(): void {
    this.matMonomers = [];
    this.matBonded = false;
    this.drawStationFrames();
    this.redrawMatPieces();
    this.updateActionButtons();
    this.redrawOrderRail();
    this.syncWindowState();
  }

  private redrawMatPieces(): void {
    this.matPiecesLayer.removeAll(true);
    const m = this.layoutMetrics;
    const compact = m.compact;

    if (this.matMonomers.length === 0) {
      this.matStatusText.setText(
        this.activeEvent === 'enzyme_catalyst'
          ? '⚡ ENZYME ACTIVE: Matching chains auto-bond!'
          : 'Drag or tap monomers below to assemble',
      );
      return;
    }

    const cx = m.matRect.centerX;
    const cy = m.matRect.centerY - (compact ? 6 : 8);
    const firstMacro = MONOMER_META[this.matMonomers[0]].macroType;

    const cluster = this.add.container(cx, cy);
    const bondGfx = this.add.graphics();
    cluster.add(bondGfx);

    if (firstMacro === 'lipid') {
      // Glycerol vertical bar on left + up to 3 fatty acid tails on right
      const glycIdx = this.matMonomers.indexOf('glycerol');
      const faCount = this.matMonomers.filter((t) => t === 'fatty_acid').length;
      const gH = compact ? 76 : 112;
      const gW = gH * 0.5;
      const faW = compact ? 88 : 126;
      const faH = faW * 0.25;

      const offsetX = glycIdx >= 0 && faCount > 0 ? -faW * 0.34 : 0;
      if (glycIdx >= 0) {
        const gImg = this.add.image(offsetX, 0, 'monomer_glycerol');
        this.fitImage(gImg, gW, gH);
        cluster.add(gImg);
      }

      const rowOffsets = [-gH * 0.3, 0, gH * 0.3];
      for (let i = 0; i < faCount; i++) {
        const fy = rowOffsets[i];
        const fx = offsetX + gW * 0.45 + faW * 0.48;
        if (glycIdx >= 0) {
          bondGfx.lineStyle(
            this.matBonded ? 6 : 3,
            this.matBonded ? 0x0ea5a4 : 0x94a3b8,
            this.matBonded ? 1 : 0.85,
          );
          bondGfx.lineBetween(offsetX + gW * 0.25, fy, fx - faW * 0.4, fy);
        }
        const fImg = this.add.image(fx, fy, 'monomer_fatty_acid');
        this.fitImage(fImg, faW, faH * 1.15);
        cluster.add(fImg);
      }
    } else {
      // Linear chain: Carbohydrate (hexagons), Protein (amino puzzle blocks + ribbon), Nucleic Acid (nucleotides)
      const n = this.matMonomers.length;
      const isWide = firstMacro === 'nucleic_acid';
      const maxSpan = m.matRect.width - (compact ? 40 : 64);
      const step = Math.min(
        compact ? (isWide ? 62 : 52) : isWide ? 94 : 74,
        maxSpan / Math.max(1, n),
      );
      const pieceW = isWide ? step * 0.96 : step * 0.88;
      const pieceH = compact ? 46 : 64;

      // Covalent bond connectors behind pieces
      for (let i = 0; i < n - 1; i++) {
        const x1 = (i - (n - 1) / 2) * step;
        const x2 = (i + 1 - (n - 1) / 2) * step;
        bondGfx.lineStyle(
          this.matBonded ? 7 : 3.5,
          this.matBonded ? MONOMER_META[this.matMonomers[0]].color : 0x94a3b8,
          this.matBonded ? 1 : 0.75,
        );
        bondGfx.lineBetween(x1, 0, x2, 0);
      }

      // If protein is bonded, draw a sleek geometric ribbon wave across the chain
      if (firstMacro === 'protein' && this.matBonded) {
        bondGfx.lineStyle(5, 0x16a34a, 0.85);
        const startX = (-(n - 1) / 2) * step;
        const endX = ((n - 1) / 2) * step;
        const curve = new Phaser.Curves.Spline([
          startX,
          -18,
          (startX + endX) * 0.5,
          20,
          endX,
          -18,
        ]);
        curve.draw(bondGfx, 24);
      }

      this.matMonomers.forEach((mType, i) => {
        const px = (i - (n - 1) / 2) * step;
        const img = this.add.image(px, 0, MONOMER_META[mType].textureKey);
        this.fitImage(img, pieceW, pieceH);
        cluster.add(img);
      });
    }

    // Make bonded polymer draggable directly up to customer tickets!
    if (this.matBonded) {
      const hitW = m.matRect.width * 0.78;
      const hitH = m.matRect.height * 0.52;
      cluster.setSize(hitW, hitH);
      cluster.setInteractive({ useHandCursor: true });
      cluster.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        audio.unlock();
        audio.playPickup();
        const ghost = this.add.container(pointer.x, pointer.y).setDepth(85);
        const badge = this.add.image(
          0,
          0,
          MONOMER_META[this.matMonomers[0]].textureKey,
        );
        this.fitImage(badge, 62, 54);
        const lbl = this.add
          .text(0, 30, 'DROP ON ORDER', {
            fontFamily: 'LilitaOne',
            fontSize: '12px',
            color: '#15803d',
            backgroundColor: '#ecfdf5',
            padding: { x: 6, y: 2 },
          })
          .setOrigin(0.5);
        ghost.add([badge, lbl]);
        this.draggingPolymer = { source: 'mat', container: ghost };
      });
    }

    this.matPiecesLayer.add(cluster);

    // Update helpful biology status line
    if (this.matBonded) {
      this.matStatusText.setText(
        'Polymer ready! Tap glowing order ticket, SERVE, or drag up!',
      );
    } else if (this.canDehydrate()) {
      this.matStatusText.setText(
        `Unbonded (${this.matMonomers.length}) — Press DEHYDRATE (-H₂O) to form covalent bonds!`,
      );
    } else {
      this.matStatusText.setText(
        firstMacro === 'lipid'
          ? 'Lipids need 1 Glycerol + Fatty Acid tails!'
          : 'Add at least 2 compatible monomers to dehydrate',
      );
    }
  }

  // --- HYDROLYSIS STATION (+H2O) ---

  private performHydrolysis(): void {
    if (this.hydroOrderUid === null || this.hydroSplit) return;
    this.hydroSplit = true;
    this.hydrolyses++;

    const order = this.orders.find((o) => o.uid === this.hydroOrderUid);
    if (order) {
      order.hydrolysisSplitDone = true;
    }

    audio.playHydrolyze();
    const m = this.layoutMetrics;
    this.spawnWaterDropletAnim(
      m.hydroRect.centerX,
      m.hydroRect.centerY - 12,
      '+H₂O SPLIT!',
      false,
    );

    this.redrawHydroPieces();
    this.updateActionButtons();
    this.redrawOrderRail();
    this.syncWindowState();
  }

  private redrawHydroPieces(): void {
    this.hydroPiecesLayer.removeAll(true);
    const m = this.layoutMetrics;
    const compact = m.compact;

    if (this.hydroOrderUid === null || this.hydroMonomers.length === 0) {
      this.hydroStatusText.setText('Waiting for a +H₂O breakdown order');
      return;
    }

    const cx = m.hydroRect.centerX;
    const cy = m.hydroRect.centerY - (compact ? 2 : 4);
    const n = this.hydroMonomers.length;
    const spread = this.hydroSplit ? (compact ? 42 : 58) : compact ? 30 : 42;
    const pieceSize = compact ? 32 : 44;

    const gfx = this.add.graphics();
    this.hydroPiecesLayer.add(gfx);

    if (!this.hydroSplit) {
      // Bonded polymer waiting to be split
      gfx.lineStyle(5, 0x0284c7, 0.9);
      const leftX = cx + (-(n - 1) / 2) * spread;
      const rightX = cx + ((n - 1) / 2) * spread;
      gfx.lineBetween(leftX, cy, rightX, cy);
      this.hydroStatusText.setText('Pre-made polymer! Tap +H₂O to split!');
    } else {
      this.hydroStatusText.setText('Split into free monomers! Tap order or SERVE!');
    }

    this.hydroMonomers.forEach((mType, i) => {
      const px = cx + (i - (n - 1) / 2) * spread;
      const py = cy + (this.hydroSplit ? (i % 2 === 0 ? -6 : 6) : 0);
      const img = this.add.image(px, py, MONOMER_META[mType].textureKey);
      this.fitImage(img, pieceSize, pieceSize);
      this.hydroPiecesLayer.add(img);
    });
  }

  // --- SERVING & SCORING ---

  private handlePolymerDrop(
    source: 'mat' | 'hydro',
    dropX: number,
    dropY: number,
  ): void {
    // Check if dropped on any order ticket
    for (const t of this.ticketRects) {
      if (t.rect.contains(dropX, dropY)) {
        this.tryServeOrderByUid(t.orderUid, source);
        return;
      }
    }
    // Check if mat polymer dropped on Hydrolysis station to split/recycle
    if (
      source === 'mat' &&
      this.layoutMetrics.hydroRect.contains(dropX, dropY) &&
      this.matBonded
    ) {
      this.matBonded = false;
      this.hydrolyses++;
      audio.playHydrolyze();
      this.spawnWaterDropletAnim(
        this.layoutMetrics.hydroRect.centerX,
        this.layoutMetrics.hydroRect.centerY,
        '+H₂O UNBONDED!',
        false,
      );
      this.drawStationFrames();
      this.redrawMatPieces();
      this.updateActionButtons();
      this.redrawOrderRail();
    }
  }

  private tryQuickServe(): void {
    const matMatch = this.findMatchingOrderForMat();
    if (matMatch) {
      this.completeOrder(matMatch, 'mat');
      return;
    }
    const hydroMatch = this.findMatchingOrderForHydro();
    if (hydroMatch) {
      this.completeOrder(hydroMatch, 'hydro');
      return;
    }
    audio.playFizzError();
    this.spawnFloatingText(
      this.layoutMetrics.sideRect.centerX,
      this.layoutMetrics.sideRect.centerY,
      'No matching ready dish!',
      '#dc2626',
      14,
    );
  }

  private tryServeOrderByUid(
    orderUid: number,
    preferredSource?: 'mat' | 'hydro',
  ): void {
    const order = this.orders.find((o) => o.uid === orderUid);
    if (!order) return;

    // Check Hydrolysis match
    if (
      order.recipe.reaction === 'hydrolysis' &&
      preferredSource !== 'mat' &&
      this.hydroOrderUid === order.uid &&
      this.hydroSplit
    ) {
      this.completeOrder(order, 'hydro');
      return;
    }

    // Check Dehydration match
    if (
      order.recipe.reaction === 'dehydration' &&
      preferredSource !== 'hydro' &&
      this.matBonded &&
      matchesMonomerCounts(this.matMonomers, order.recipe.requiredMonomers)
    ) {
      this.completeOrder(order, 'mat');
      return;
    }

    // Wrong dish served -> funny customer reaction + chemical fizz!
    audio.playFizzError();
    this.combo = 0;
    const quips = FUNNY_MISTAKE_QUIPS[order.recipe.customer];
    const quip = quips[Math.floor(Math.random() * quips.length)];
    const rectInfo = this.ticketRects.find((t) => t.orderUid === order.uid);
    const fxX = rectInfo ? rectInfo.rect.centerX : this.layoutMetrics.w / 2;
    const fxY = rectInfo ? rectInfo.rect.bottom + 8 : this.layoutMetrics.railY + 90;
    this.spawnFizzEffect(fxX, fxY, `"${quip}"`);

    if (preferredSource === 'mat' && this.matBonded) {
      this.clearMat();
    }
    this.updateHudTexts();
  }

  private completeOrder(order: ActiveOrder, source: 'mat' | 'hydro'): void {
    const rectInfo = this.ticketRects.find((t) => t.orderUid === order.uid);
    const fxX = rectInfo ? rectInfo.rect.centerX : this.layoutMetrics.w / 2;
    const fxY = rectInfo ? rectInfo.rect.centerY : this.layoutMetrics.railY + 50;

    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.ordersServed++;

    const speedRatio = order.patience / order.maxPatience;
    const tip = Math.round(speedRatio * 45);
    const comboMult = 1 + Math.min(this.combo - 1, 5) * 0.2;
    const gained = Math.round(
      (order.recipe.basePoints + tip) * comboMult * order.bonusMultiplier,
    );
    this.score += gained;

    // Escalate wave every 4 orders served
    this.wave = Math.min(5, 1 + Math.floor(this.ordersServed / 4));

    audio.playServe(this.combo);
    const quips = HAPPY_QUIPS[order.recipe.customer];
    const quip = quips[Math.floor(Math.random() * quips.length)];
    this.spawnFloatingText(fxX, fxY - 10, `+${gained}`, '#16a34a', 24);
    this.spawnFloatingText(fxX, fxY + 18, `"${quip}"`, '#0f766e', 14);
    this.spawnConfettiBurst(fxX, fxY, order.recipe.accentColor);

    // Remove served order
    this.orders = this.orders.filter((o) => o.uid !== order.uid);

    if (source === 'mat') {
      this.matMonomers = [];
      this.matBonded = false;
    } else {
      this.hydroOrderUid = null;
      this.hydroMonomers = [];
      this.hydroSplit = false;
    }

    // Keep orders flowing smoothly
    if (this.orders.length === 0) {
      this.orderSpawnCooldown = 0.6;
    } else {
      this.orderSpawnCooldown = Math.min(this.orderSpawnCooldown, 2.5);
    }

    this.drawStationFrames();
    this.redrawMatPieces();
    this.syncHydrolysisStation();
    this.redrawOrderRail();
    this.updateActionButtons();
    this.updateHudTexts();
    this.syncWindowState();
  }

  // --- SHIFT EVENTS ---

  private startShiftEvent(type: ShiftEventType): void {
    this.activeEvent = type;
    if (type === 'nucleotide_rush') {
      this.eventTimer = 14;
      audio.playEventFanfare(false);
      this.spawnOrder(true);
    } else if (type === 'enzyme_catalyst') {
      this.eventTimer = 12;
      audio.playEventFanfare(false);
    } else if (type === 'rogue_molecules') {
      this.eventTimer = 12;
      this.rogueSpawnTimer = 0.6;
      audio.playEventFanfare(true);
    } else {
      this.eventTimer = 0;
    }

    this.buildMonomerTrays();
    this.drawStationFrames();
    this.updateEventBannerVisual();
    this.syncWindowState();
  }

  private spawnRogueMolecule(): void {
    const m = this.layoutMetrics;
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -30 : m.w + 30;
    const startY = Phaser.Math.Between(
      Math.round(m.workTop + 26),
      Math.round(m.workTop + m.workH - 26),
    );
    const targetX = m.matRect.centerX;
    const targetY = m.matRect.centerY;
    const angle = Math.atan2(targetY - startY, targetX - startX);
    const speed = m.compact ? 85 : 115;

    const sp = this.add.image(startX, startY, 'rogue_molecule').setDepth(65);
    const size = m.compact ? 48 : 62;
    sp.setDisplaySize(size, size);
    sp.setInteractive({ useHandCursor: true });

    const rogue: RogueEntity = {
      sprite: sp,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rotSpeed: (fromLeft ? 1 : -1) * 3.2,
      alive: true,
    };

    sp.on('pointerdown', () => {
      if (!rogue.alive) return;
      rogue.alive = false;
      audio.unlock();
      audio.playRogueZap();
      this.roguesCleared++;
      this.score += 25;
      this.updateHudTexts();
      this.spawnConfettiBurst(sp.x, sp.y, 0xe11d48);
      this.spawnFloatingText(sp.x, sp.y - 12, 'ZAPPED! +25', '#e11d48', 16);
      sp.destroy();
    });

    this.rogues.push(rogue);
  }

  private updateEventBannerVisual(): void {
    if (!this.eventBannerBg || !this.eventBannerText) return;
    const m = this.layoutMetrics;
    this.eventBannerBg.clear();
    if (this.activeEvent === 'none') {
      this.eventBannerText.setText('');
      return;
    }

    let label = '';
    let bgColor = 0x7e22ce;
    if (this.activeEvent === 'nucleotide_rush') {
      label = `⚡ NUCLEOTIDE RUSH 1.5× (${Math.ceil(this.eventTimer)}s)`;
      bgColor = 0x9333ea;
    } else if (this.activeEvent === 'enzyme_catalyst') {
      label = `✨ ENZYME CATALYST AUTO-BOND (${Math.ceil(this.eventTimer)}s)`;
      bgColor = 0xca8a04;
    } else if (this.activeEvent === 'rogue_molecules') {
      label = `⚠ TAP ROGUE RADICALS! (${Math.ceil(this.eventTimer)}s)`;
      bgColor = 0xe11d48;
    }

    this.eventBannerText.setText(label);
    const bw = Math.min(m.w * 0.44, this.eventBannerText.width + 24);
    const bh = m.compact ? 26 : 30;
    this.eventBannerBg.fillStyle(bgColor, 1);
    this.eventBannerBg.fillRoundedRect(
      m.w * 0.5 - bw / 2,
      m.hudH / 2 - bh / 2 - 1,
      bw,
      bh,
      13,
    );
  }

  // --- BUTTON STATES & HUD ---

  private updateActionButtons(): void {
    const m = this.layoutMetrics;
    const compact = m.compact;

    // 1. Dehydrate button
    const canDeh = this.canDehydrate();
    const dBtnW = Math.min(m.matRect.width * 0.56, compact ? 185 : 230);
    const dBtnH = compact ? 38 : 46;
    this.dehydrateBtnBg.clear();
    this.dehydrateBtnBg.fillStyle(canDeh ? 0x16a34a : 0x94a3b8, 1);
    this.dehydrateBtnBg.lineStyle(3, 0x1b2a3b, canDeh ? 1 : 0.45);
    this.dehydrateBtnBg.fillRoundedRect(-dBtnW / 2, -dBtnH / 2, dBtnW, dBtnH, 12);
    this.dehydrateBtnBg.strokeRoundedRect(-dBtnW / 2, -dBtnH / 2, dBtnW, dBtnH, 12);
    this.dehydrateBtnLabel.setText(
      this.matBonded ? 'BONDED ✓' : 'DEHYDRATE (-H₂O)',
    );
    this.dehydrateBtn.setAlpha(canDeh ? 1 : 0.65);

    // 2. Hydrolyze button
    const canHyd = this.hydroOrderUid !== null && !this.hydroSplit;
    const hBtnW = Math.min(m.hydroRect.width - 20, compact ? 146 : 184);
    const hBtnH = compact ? 36 : 44;
    this.hydroBtnBg.clear();
    this.hydroBtnBg.fillStyle(
      canHyd ? 0x0284c7 : this.hydroSplit ? 0x16a34a : 0x94a3b8,
      1,
    );
    this.hydroBtnBg.lineStyle(3, 0x1b2a3b, canHyd || this.hydroSplit ? 1 : 0.4);
    this.hydroBtnBg.fillRoundedRect(-hBtnW / 2, -hBtnH / 2, hBtnW, hBtnH, 12);
    this.hydroBtnBg.strokeRoundedRect(-hBtnW / 2, -hBtnH / 2, hBtnW, hBtnH, 12);
    this.hydroBtnLabel.setText(
      this.hydroSplit ? 'SPLIT READY ✓' : 'HYDROLYZE +H₂O',
    );
    this.hydroBtn.setAlpha(canHyd || this.hydroSplit ? 1 : 0.6);

    // 3. Quick Serve button
    const canServe =
      this.findMatchingOrderForMat() !== null ||
      this.findMatchingOrderForHydro() !== null;
    const sBtnW = Math.min(m.sideRect.width - 18, compact ? 116 : 148);
    const sBtnH = compact ? 42 : 52;
    this.serveBtnBg.clear();
    this.serveBtnBg.fillStyle(canServe ? 0xf59e0b : 0x94a3b8, 1);
    this.serveBtnBg.lineStyle(3, 0x1b2a3b, canServe ? 1 : 0.4);
    this.serveBtnBg.fillRoundedRect(-sBtnW / 2, -sBtnH / 2, sBtnW, sBtnH, 14);
    this.serveBtnBg.strokeRoundedRect(-sBtnW / 2, -sBtnH / 2, sBtnW, sBtnH, 14);
    this.serveBtnLabel.setText(canServe ? 'SERVE!' : 'WAIT...');
    this.serveBtn.setAlpha(canServe ? 1 : 0.62);
  }

  private updateHudTexts(): void {
    if (!this.scoreText) return;
    this.scoreText.setText(`SCORE ${this.score}`);
    this.comboText.setText(this.combo > 1 ? `x${this.combo}` : '');
    this.timerText.setText(this.formatTimer());
    this.livesText.setText(this.formatLives());
  }

  private formatTimer(): string {
    const secs = Math.max(0, Math.ceil(this.timeRemaining));
    const min = Math.floor(secs / 60);
    const rem = secs % 60;
    return `W${this.wave} • ${min}:${rem < 10 ? '0' : ''}${rem}`;
  }

  private formatLives(): string {
    let s = '';
    for (let i = 0; i < MAX_LIVES; i++) {
      s += i < this.lives ? '♥' : '♡';
    }
    return s;
  }

  // --- VISUAL JUICE / PARTICLES ---

  private spawnWaterDropletAnim(
    x: number,
    y: number,
    label: string,
    floatUp: boolean,
  ): void {
    const drop = this.add
      .image(x, floatUp ? y : y - 34, 'water_droplet')
      .setDisplaySize(32, 32)
      .setDepth(90);
    this.fxLayer.add(drop);

    this.tweens.add({
      targets: drop,
      y: floatUp ? y - 62 : y + 8,
      scaleX: 1.25,
      scaleY: 1.25,
      alpha: 0,
      duration: 680,
      ease: 'Cubic.easeOut',
      onComplete: () => drop.destroy(),
    });

    this.spawnFloatingText(x, y - 16, label, '#0284c7', 16);
  }

  private spawnFizzEffect(x: number, y: number, message: string): void {
    this.cameras.main.shake(150, 0.005);
    const colors = [0x9333ea, 0xf97316, 0xef4444, 0xfde047];
    for (let i = 0; i < 12; i++) {
      const c = this.add.circle(
        x + Phaser.Math.Between(-18, 18),
        y + Phaser.Math.Between(-12, 12),
        Phaser.Math.Between(4, 9),
        colors[i % colors.length],
        0.9,
      );
      this.fxLayer.add(c);
      this.tweens.add({
        targets: c,
        x: c.x + Phaser.Math.Between(-48, 48),
        y: c.y + Phaser.Math.Between(-44, 18),
        alpha: 0,
        scale: 0.2,
        duration: 520,
        ease: 'Quad.easeOut',
        onComplete: () => c.destroy(),
      });
    }
    this.spawnFloatingText(x, y - 14, message, '#dc2626', 14);
  }

  private spawnConfettiBurst(x: number, y: number, color: number): void {
    const palette = [color, 0xfde047, 0x22c55e, 0x38bdf8];
    for (let i = 0; i < 14; i++) {
      const r = this.add.rectangle(
        x,
        y,
        8,
        8,
        palette[i % palette.length],
      );
      this.fxLayer.add(r);
      const ang = (Math.PI * 2 * i) / 14;
      const dist = Phaser.Math.Between(36, 78);
      this.tweens.add({
        targets: r,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        rotation: Phaser.Math.FloatBetween(-4, 4),
        alpha: 0,
        duration: 600,
        ease: 'Cubic.easeOut',
        onComplete: () => r.destroy(),
      });
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    msg: string,
    color: string,
    fontSize: number,
  ): void {
    const t = this.add
      .text(x, y, msg, {
        fontFamily: 'LilitaOne',
        fontSize: `${fontSize}px`,
        color,
        stroke: '#ffffff',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(95);
    this.fxLayer.add(t);
    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  // --- QUICK HELP MODAL ---

  private toggleHelpModal(): void {
    this.helpOpen = !this.helpOpen;
    if (this.helpOpen) {
      this.drawHelpModal();
    } else {
      this.helpModalLayer.removeAll(true);
    }
  }

  private drawHelpModal(): void {
    this.helpModalLayer.removeAll(true);
    const m = this.layoutMetrics;
    const compact = m.compact;
    const overlay = this.add
      .rectangle(m.w / 2, m.h / 2, m.w, m.h, 0x0f172a, 0.55)
      .setInteractive();
    overlay.on('pointerdown', () => this.toggleHelpModal());

    const cw = Math.min(m.w - 40, 560);
    const ch = Math.min(m.h - 40, compact ? 300 : 360);
    const panel = this.add.graphics();
    panel.fillStyle(0xfffdf7, 0.98);
    panel.lineStyle(4, 0x1b2a3b, 1);
    panel.fillRoundedRect(m.w / 2 - cw / 2, m.h / 2 - ch / 2, cw, ch, 20);
    panel.strokeRoundedRect(m.w / 2 - cw / 2, m.h / 2 - ch / 2, cw, ch, 20);

    const title = this.add
      .text(m.w / 2, m.h / 2 - ch / 2 + 28, 'BIOLOGY LAB QUICK GUIDE', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '20px' : '24px',
        color: '#1b2a3b',
      })
      .setOrigin(0.5);

    const bodyLines = [
      '• Carbohydrates (Starch): 3–4× Glucose hexagons → Fast Energy',
      '• Lipids (Triglyceride): 1 Glycerol + 2–3 Fatty Acids → Long-Term Storage',
      '• Proteins (Polypeptide): 3–4× Amino Acids → Muscle & Enzymes',
      '• Nucleic Acids (DNA/RNA): 3–4× Nucleotides → Genetic Blueprint',
      '• Dehydration Synthesis (-H₂O): Removes water to bond monomers!',
      '• Hydrolysis (+H₂O): Adds water to split polymers into monomers!',
    ].join('\n');

    const body = this.add
      .text(m.w / 2 - cw / 2 + 24, m.h / 2 - ch / 2 + 64, bodyLines, {
        fontFamily: 'VarelaRound',
        fontSize: compact ? '12px' : '15px',
        color: '#334155',
        lineSpacing: compact ? 6 : 10,
        wordWrap: { width: cw - 48 },
      })
      .setOrigin(0, 0);

    const closeTxt = this.add
      .text(m.w / 2, m.h / 2 + ch / 2 - 24, 'TAP ANYWHERE TO RESUME', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '14px' : '16px',
        color: '#0284c7',
      })
      .setOrigin(0.5);

    this.helpModalLayer.add([overlay, panel, title, body, closeTxt]);
  }

  // --- SIMULATION STEP & UPDATE ---

  public stepSimulation(dt: number): void {
    if (this.ending || this.helpOpen) return;

    this.pulseClock += dt;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);

    // Ambient bubbling beaker particles
    this.bubbleTimer -= dt;
    if (this.bubbleTimer <= 0) {
      this.bubbleTimer = Phaser.Math.FloatBetween(1.1, 2.2);
      if (this.beakerSprite && this.beakerSprite.active) {
        const bx = this.beakerSprite.x + Phaser.Math.Between(-14, 14);
        const by = this.beakerSprite.y + Phaser.Math.Between(-8, 6);
        const bub = this.add.circle(
          bx,
          by,
          Phaser.Math.Between(3, 6),
          0x67e8f9,
          0.85,
        );
        this.fxLayer.add(bub);
        this.tweens.add({
          targets: bub,
          y: by - 34,
          alpha: 0,
          scale: 1.4,
          duration: 750,
          onComplete: () => bub.destroy(),
        });
        if (Math.random() < 0.35) audio.playBubble();
      }
    }

    // Order spawning
    this.orderSpawnCooldown -= dt;
    if (this.orders.length < 3 && this.orderSpawnCooldown <= 0) {
      this.spawnOrder(false);
      this.orderSpawnCooldown = Math.max(4.5, 9.5 - this.wave * 0.9);
    }

    // Tick order patience
    let anyUrgent = false;
    const expired: ActiveOrder[] = [];
    for (const order of this.orders) {
      order.patience -= dt;
      if (order.patience / order.maxPatience < 0.25) anyUrgent = true;
      if (order.patience <= 0) {
        expired.push(order);
      }
    }

    if (expired.length > 0) {
      for (const exp of expired) {
        this.orders = this.orders.filter((o) => o.uid !== exp.uid);
        this.ordersMissed++;
        this.lives = Math.max(0, this.lives - 1);
        this.combo = 0;
        audio.playFizzError();
        this.spawnFizzEffect(
          this.layoutMetrics.w / 2,
          this.layoutMetrics.railY + 60,
          `${exp.recipe.customerName} left hungry!`,
        );
      }
      this.syncHydrolysisStation();
      if (this.lives <= 0) {
        this.finishShift('kitchen_overload');
        return;
      }
    }

    // Rush audio intensity
    const rushActive = anyUrgent || this.activeEvent === 'rogue_molecules';
    audio.setRushMode(rushActive);
    if (anyUrgent) {
      this.rushTickTimer -= dt;
      if (this.rushTickTimer <= 0) {
        this.rushTickTimer = 1.1;
        audio.playRushTick();
      }
    }

    // Shift Events scheduler
    if (this.activeEvent !== 'none') {
      this.eventTimer -= dt;
      if (this.activeEvent === 'rogue_molecules') {
        this.rogueSpawnTimer -= dt;
        if (this.rogueSpawnTimer <= 0) {
          this.rogueSpawnTimer = 2.6;
          this.spawnRogueMolecule();
        }
      }
      if (this.eventTimer <= 0) {
        this.activeEvent = 'none';
        this.nextEventCooldown = 19;
        this.buildMonomerTrays();
        this.drawStationFrames();
      }
      this.updateEventBannerVisual();
    } else {
      this.nextEventCooldown -= dt;
      if (this.nextEventCooldown <= 0 && this.timeRemaining > 14) {
        const events: ShiftEventType[] = [
          'nucleotide_rush',
          'enzyme_catalyst',
          'rogue_molecules',
        ];
        const chosen = events[Math.floor(Math.random() * events.length)];
        this.startShiftEvent(chosen);
      }
    }

    // Update Rogue Molecules
    const matCenter = {
      x: this.layoutMetrics.matRect.centerX,
      y: this.layoutMetrics.matRect.centerY,
    };
    for (const r of this.rogues) {
      if (!r.alive || !r.sprite.active) continue;
      r.sprite.x += r.vx * dt;
      r.sprite.y += r.vy * dt;
      r.sprite.rotation += r.rotSpeed * dt;

      const dist = Phaser.Math.Distance.Between(
        r.sprite.x,
        r.sprite.y,
        matCenter.x,
        matCenter.y,
      );
      if (dist < 48) {
        r.alive = false;
        audio.playFizzError();
        if (this.matMonomers.length > 0 && !this.matBonded) {
          this.matMonomers.pop();
          this.redrawMatPieces();
          this.updateActionButtons();
        }
        this.spawnFizzEffect(
          matCenter.x,
          matCenter.y,
          'ROGUE RADICAL HIT MAT!',
        );
        r.sprite.destroy();
      }
    }
    this.rogues = this.rogues.filter((r) => r.alive);

    // Subtle button pulse when ready
    if (this.canDehydrate()) {
      const s = 1 + Math.sin(this.pulseClock * 6) * 0.035;
      this.dehydrateBtn.setScale(s);
    } else {
      this.dehydrateBtn.setScale(1);
    }

    // Refresh ticket patience bars & HUD
    this.redrawOrderRail();
    this.updateHudTexts();

    if (this.timeRemaining <= 0) {
      this.finishShift('shift_complete');
      return;
    }

    this.syncWindowState();
  }

  private finishShift(reason: 'shift_complete' | 'kitchen_overload'): void {
    if (this.ending) return;
    this.ending = true;
    audio.setRushMode(false);

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveBestScore(this.bestScore);
    }

    const summary: RunSummary = {
      score: this.score,
      bestScore: this.bestScore,
      ordersServed: this.ordersServed,
      ordersMissed: this.ordersMissed,
      maxCombo: this.maxCombo,
      dehydrations: this.dehydrations,
      hydrolyses: this.hydrolyses,
      roguesCleared: this.roguesCleared,
      waveReached: this.wave,
      reason,
    };

    this.scene.start('GameOverScene', summary);
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state = {
      screen: 'playing',
      score: this.score,
      lives: this.lives,
      combo: this.combo,
      wave: this.wave,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      activeEvent: this.activeEvent,
      activeOrderCount: this.orders.length,
      matMonomerCount: this.matMonomers.length,
      matBonded: this.matBonded,
      player: {
        x: Math.round(this.layoutMetrics?.matRect.centerX ?? 0),
        y: Math.round(this.layoutMetrics?.matRect.centerY ?? 0),
      },
    };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}

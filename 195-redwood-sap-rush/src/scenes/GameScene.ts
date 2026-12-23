import Phaser from 'phaser';
import { BotanicalAudio } from '../audio';
import { loadHighScore, saveHighScore } from '../platform';
import { SEASONS, VascularSimulation } from '../simulation';
import {
  DropletEntity,
  EmbolismBubble,
  PestEntity,
  SimEvent,
  SoilMineral,
} from '../types';

interface LayoutMetrics {
  w: number;
  h: number;
  isPortrait: boolean;
  isCompact: boolean;
  trunkX: number;
  trunkW: number;
  trunkTop: number;
  trunkBottom: number;
  trunkH: number;
  xylemX: number;
  phloemX: number;
  pipeW: number;
  guardX: number;
  guardY: number;
  guardSize: number;
  soilTop: number;
}

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  life: number;
  maxLife: number;
}

export class GameScene extends Phaser.Scene {
  private sim!: VascularSimulation;
  private audio!: BotanicalAudio;
  private layout!: LayoutMetrics;
  private paused = false;
  private isTouchDevice = false;

  // World display objects
  private bgImage!: Phaser.GameObjects.Image;
  private seasonTintRect!: Phaser.GameObjects.Rectangle;
  private soilBgGfx!: Phaser.GameObjects.Graphics;
  private trunkTile!: Phaser.GameObjects.TileSprite;
  private pipesGfx!: Phaser.GameObjects.Graphics;
  private rootsImage!: Phaser.GameObjects.Image;
  private canopyImage!: Phaser.GameObjects.Image;
  private guardGlowGfx!: Phaser.GameObjects.Graphics;
  private guardSprite!: Phaser.GameObjects.Sprite;
  private guardLabel!: Phaser.GameObjects.Text;
  private heightTicksContainer!: Phaser.GameObjects.Container;
  private heightMarkerGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Dynamic entity sprite pools keyed by entity ID
  private dropletSprites = new Map<number, Phaser.GameObjects.Image>();
  private pestSprites = new Map<number, Phaser.GameObjects.Image>();
  private mineralSprites = new Map<number, Phaser.GameObjects.Image>();
  private floatingTexts: FloatingText[] = [];
  private sparks: SparkParticle[] = [];

  // HUD objects
  private hudGfx!: Phaser.GameObjects.Graphics;
  private hudTexts: Record<string, Phaser.GameObjects.Text> = {};
  private stomataBtnZone!: Phaser.GameObjects.Zone;
  private muteBtnZone!: Phaser.GameObjects.Zone;
  private weatherBannerBg!: Phaser.GameObjects.Graphics;
  private weatherBannerText!: Phaser.GameObjects.Text;

  // Overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private endContainer!: Phaser.GameObjects.Container;
  private endTitleText!: Phaser.GameObjects.Text;
  private endStatsText!: Phaser.GameObjects.Text;
  private endContinueBtn!: Phaser.GameObjects.Container;

  // Input state
  private prevGamepadButtons: boolean[] = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyUp?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyDown?: Phaser.Input.Keyboard.Key;
  private keyE?: Phaser.Input.Keyboard.Key;
  private keyRight?: Phaser.Input.Keyboard.Key;
  private keyQ?: Phaser.Input.Keyboard.Key;
  private keyLeft?: Phaser.Input.Keyboard.Key;
  private keyM?: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    this.paused = false;
    this.dropletSprites.clear();
    this.pestSprites.clear();
    this.mineralSprites.clear();
    this.floatingTexts = [];
    this.sparks = [];
    this.prevGamepadButtons = [];
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)')?.matches === true;
  }

  create(): void {
    this.sim = new VascularSimulation(0);
    this.audio = new BotanicalAudio(this);

    void loadHighScore().then((hs) => {
      if (hs > this.sim.state.highScore) {
        this.sim.state.highScore = hs;
      }
    });

    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // 1. Background & atmosphere
    this.bgImage = this.add.image(0, 0, 'forest_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.seasonTintRect = this.add
      .rectangle(0, 0, this.layout.w, this.layout.h, 0xd9f5d2, 0.08)
      .setOrigin(0, 0)
      .setDepth(1);

    // 2. Soil cross-section backdrop & roots
    this.soilBgGfx = this.add.graphics().setDepth(2);
    this.rootsImage = this.add.image(0, 0, 'redwood_roots').setOrigin(0.5, 0.08).setDepth(4);

    // 3. Giant Redwood Trunk Cross-Section
    this.trunkTile = this.add
      .tileSprite(0, 0, 220, 420, 'trunk_bark')
      .setOrigin(0.5, 0)
      .setDepth(3);

    // 4. Xylem & Phloem Channels + Height Scale
    this.pipesGfx = this.add.graphics().setDepth(5);
    this.heightTicksContainer = this.add.container(0, 0).setDepth(10);
    this.heightMarkerGfx = this.add.graphics().setDepth(11);

    // 5. Canopy & Interactive Guard Cells
    this.canopyImage = this.add.image(0, 0, 'redwood_canopy').setOrigin(0.5, 0.55).setDepth(9);
    this.guardGlowGfx = this.add.graphics().setDepth(10);
    this.guardSprite = this.add
      .sprite(0, 0, 'guard_cells', 0)
      .setOrigin(0.5, 0.5)
      .setDepth(11)
      .setInteractive({ useHandCursor: true });

    this.guardSprite.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.state.screen === 'playing') {
        const events = this.sim.toggleStomata();
        this.handleSimEvents(events);
        this.tweens.add({
          targets: this.guardSprite,
          scaleX: this.guardSprite.scaleX * 1.14,
          scaleY: this.guardSprite.scaleY * 1.14,
          duration: 95,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      }
    });

    this.guardLabel = this.add
      .text(0, 0, 'STOMATA OPEN', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#f8f5e6',
        stroke: '#1d2b18',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    // 6. VFX layer (pulse waves, embolism bubbles, bubble strain flickers, sparks)
    this.fxGfx = this.add.graphics().setDepth(16);

    // 7. HUD Layer
    this.hudGfx = this.add.graphics().setDepth(20);
    this.createHudElements();

    // 8. Weather Banner
    this.weatherBannerBg = this.add.graphics().setDepth(24);
    this.weatherBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff8e1',
        stroke: '#2b1d0e',
        strokeThickness: 3,
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);

    // 9. Title & End Overlays
    this.createTitleOverlay();
    this.createEndOverlay();

    // 10. Global Pointer Handler for Embolism Bubbles & General Audio Unlock
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.sim.state.screen === 'playing') {
        this.checkWorldTap(pointer.x, pointer.y);
      }
    });

    // 11. Keyboard Controls
    if (this.input.keyboard) {
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyUp = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyDown = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.keyRight = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
      this.keyQ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
      this.keyLeft = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
      this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
    }

    // 12. Responsive Resize Listener (cleaned up on shutdown)
    this.applyLayout();
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.audio.destroy();
    });

    // 13. Register window.game handle
    this.registerWindowHandle();
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const isPortrait = h > w * 1.05;
    const isCompact = w < 760;

    const topPad = isCompact ? 68 : 24;
    const bottomPad = isCompact ? 76 : 36;
    const usableH = Math.max(260, h - topPad - bottomPad);

    const canopySpace = Math.min(115, usableH * 0.18);
    const soilSpace = Math.min(110, usableH * 0.17);

    const trunkTop = topPad + canopySpace;
    const trunkBottom = h - bottomPad - soilSpace;
    const trunkH = Math.max(160, trunkBottom - trunkTop);
    const trunkW = isCompact
      ? Math.min(200, Math.max(138, w * 0.44))
      : Math.min(276, Math.max(200, w * 0.24));

    const trunkX = w * 0.5;
    const pipeW = Math.max(28, trunkW * 0.24);
    const xylemX = trunkX - trunkW * 0.21;
    const phloemX = trunkX + trunkW * 0.21;

    const guardSize = isCompact ? Math.min(78, canopySpace * 0.85) : Math.min(92, canopySpace * 0.88);
    const guardX = trunkX;
    const guardY = trunkTop - guardSize * 0.34;
    const soilTop = trunkBottom - 4;

    return {
      w,
      h,
      isPortrait,
      isCompact,
      trunkX,
      trunkW,
      trunkTop,
      trunkBottom,
      trunkH,
      xylemX,
      phloemX,
      pipeW,
      guardX,
      guardY,
      guardSize,
      soilTop,
    };
  }

  private createHudElements(): void {
    const mkText = (
      key: string,
      txt: string,
      size: number,
      color = '#f8f3e3',
      font = 'VarelaRound, sans-serif'
    ) => {
      const t = this.add
        .text(0, 0, txt, {
          fontFamily: font,
          fontSize: `${size}px`,
          color,
          stroke: '#1e160d',
          strokeThickness: 3,
        })
        .setDepth(22);
      this.hudTexts[key] = t;
      return t;
    };

    mkText('heightTitle', 'REDWOOD HEIGHT', 12, '#d8c9a8');
    mkText('heightVal', '12.0 / 100 m', 20, '#fff7dc', 'Spectral, Georgia, serif');
    mkText('seasonBadge', 'Spring Thaw', 14, '#eaffdf');
    mkText('hydrationLbl', 'Canopy Hydration', 13, '#bfe8ff');
    mkText('hydrationVal', '82%', 13, '#ffffff');
    mkText('tensionLbl', 'Xylem Tension', 13, '#ffd2a6');
    mkText('tensionVal', '30%', 13, '#ffffff');

    mkText('scoreTitle', 'STEWARD SCORE', 12, '#d8c9a8');
    mkText('scoreVal', '0', 22, '#ffe58a', 'Spectral, Georgia, serif');
    mkText('soilLbl', 'Soil Moisture', 13, '#9fe8d2');
    mkText('soilVal', '78%', 13, '#ffffff');
    mkText('sugarLbl', 'Sugar Reserves', 13, '#ffe394');
    mkText('sugarVal', '45%', 13, '#ffffff');
    mkText('heatLbl', 'Afternoon Heat', 13, '#ffb88c');
    mkText('heatVal', '38°', 13, '#ffffff');

    mkText('stomataBtnTxt', 'STOMATA: OPEN', 15, '#ffffff');
    mkText('muteBtnTxt', 'SFX ON', 13, '#f3ebd4');
    mkText('hintTxt', '', 13, '#efe6ce');
    mkText('xylemTag', 'XYLEM ▲', 12, '#a8dcff');
    mkText('phloemTag', 'PHLOEM ▼', 12, '#ffe18f');

    this.stomataBtnZone = this.add
      .zone(0, 0, 180, 48)
      .setOrigin(0.5, 0.5)
      .setDepth(23)
      .setInteractive({ useHandCursor: true });
    this.stomataBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.sim.state.screen === 'playing') {
        this.handleSimEvents(this.sim.toggleStomata());
      }
    });

    this.muteBtnZone = this.add
      .zone(0, 0, 74, 34)
      .setOrigin(0.5, 0.5)
      .setDepth(23)
      .setInteractive({ useHandCursor: true });
    this.muteBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.hudTexts.muteBtnTxt.setText(muted ? 'MUTED' : 'SFX ON');
    });
  }

  private createTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(40);

    const dim = this.add.rectangle(0, 0, 100, 100, 0x101a11, 0.52).setOrigin(0.5, 0.5);
    const card = this.add.graphics();
    const title = this.add
      .text(0, -112, 'REDWOOD SAP RUSH', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '36px',
        color: '#fff4d4',
        stroke: '#2c190b',
        strokeThickness: 6,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const subtitle = this.add
      .text(0, -68, 'Pump Water 100m Up · Feed the Growing Roots', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#cde8b5',
        stroke: '#1b2817',
        strokeThickness: 3,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const rules = this.add
      .text(
        0,
        6,
        '• Tap Guard Cells (or SPACE) to Open/Close Stomata\n' +
          '• Open pulls Sapphire Water up Xylem & makes Golden Sugar\n' +
          '• Close during Summer Heatwaves to prevent Embolism Bubbles\n' +
          '• Tap Invasive Pests on Phloem & Teal Minerals in Soil',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '14px',
          color: '#f5eed8',
          lineSpacing: 7,
          align: 'center',
        }
      )
      .setOrigin(0.5, 0.5);

    const btnGfx = this.add.graphics();
    const btnText = this.add
      .text(0, 106, 'BEGIN STEWARDSHIP', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        color: '#fff9e6',
        stroke: '#1b3818',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    const btnZone = this.add
      .zone(0, 106, 250, 56)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });

    btnZone.on('pointerdown', () => {
      this.startRun();
    });

    this.titleContainer.add([dim, card, title, subtitle, rules, btnGfx, btnText, btnZone]);
    this.titleContainer.setData('dim', dim);
    this.titleContainer.setData('card', card);
    this.titleContainer.setData('title', title);
    this.titleContainer.setData('subtitle', subtitle);
    this.titleContainer.setData('rules', rules);
    this.titleContainer.setData('btnGfx', btnGfx);
    this.titleContainer.setData('btnText', btnText);
    this.titleContainer.setData('btnZone', btnZone);
  }

  private createEndOverlay(): void {
    this.endContainer = this.add.container(0, 0).setDepth(45).setVisible(false);

    const dim = this.add.rectangle(0, 0, 100, 100, 0x0e170f, 0.68).setOrigin(0.5, 0.5);
    const card = this.add.graphics();

    this.endTitleText = this.add
      .text(0, -104, '100m GIANT REDWOOD!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '32px',
        color: '#ffe9a3',
        stroke: '#2a1808',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.endStatsText = this.add
      .text(0, -10, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#f7f1de',
        lineSpacing: 8,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const retryGfx = this.add.graphics();
    const retryTxt = this.add
      .text(0, 96, 'PLAY AGAIN', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        color: '#ffffff',
        stroke: '#1b3617',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    const retryZone = this.add
      .zone(0, 96, 210, 52)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });
    retryZone.on('pointerdown', () => {
      this.startRun();
    });

    // Optional Continue Endless button for Victory
    this.endContinueBtn = this.add.container(0, 154);
    const contGfx = this.add.graphics();
    contGfx.fillStyle(0x9a6b24, 1);
    contGfx.lineStyle(2, 0xffe49e, 0.9);
    contGfx.fillRoundedRect(-105, -22, 210, 44, 12);
    contGfx.strokeRoundedRect(-105, -22, 210, 44, 12);
    const contTxt = this.add
      .text(0, 0, 'ENDLESS STEWARD', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#fff6d6',
      })
      .setOrigin(0.5, 0.5);
    const contZone = this.add
      .zone(0, 0, 210, 44)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });
    contZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.sim.continueEndless();
      this.endContainer.setVisible(false);
    });
    this.endContinueBtn.add([contGfx, contTxt, contZone]);

    this.endContainer.add([
      dim,
      card,
      this.endTitleText,
      this.endStatsText,
      retryGfx,
      retryTxt,
      retryZone,
      this.endContinueBtn,
    ]);
    this.endContainer.setData('dim', dim);
    this.endContainer.setData('card', card);
    this.endContainer.setData('retryGfx', retryGfx);
  }

  private applyLayout(): void {
    const L = this.layout;

    // Cover background
    const bgScale = Math.max(L.w / 2048, L.h / 1024);
    this.bgImage.setPosition(L.w * 0.5, L.h * 0.5).setScale(bgScale);
    this.seasonTintRect.setSize(L.w, L.h);

    // Soil cross-section at bottom
    this.soilBgGfx.clear();
    const soilH = Math.max(80, L.h - L.soilTop);
    this.soilBgGfx.fillStyle(0x3a2415, 0.92);
    this.soilBgGfx.fillRect(0, L.soilTop, L.w, soilH);
    this.soilBgGfx.fillStyle(0x56361f, 0.85);
    this.soilBgGfx.fillRect(0, L.soilTop, L.w, 12);
    this.soilBgGfx.lineStyle(2, 0x7b5632, 0.8);
    this.soilBgGfx.lineBetween(0, L.soilTop, L.w, L.soilTop);

    // Roots image anchored at trunk bottom
    const rootsW = L.trunkW * 1.65;
    const rootsScale = rootsW / 512;
    this.rootsImage
      .setPosition(L.trunkX, L.trunkBottom - 8)
      .setScale(rootsScale);

    // Trunk vertical TileSprite
    this.trunkTile
      .setPosition(L.trunkX, L.trunkTop)
      .setSize(L.trunkW, L.trunkH);
    this.trunkTile.tileScaleX = L.trunkW / 1024;
    this.trunkTile.tileScaleY = L.trunkW / 1024;

    // Canopy crown
    const canopyW = L.trunkW * 1.95;
    const canopyScale = canopyW / 512;
    this.canopyImage
      .setPosition(L.trunkX, L.trunkTop - 4)
      .setScale(canopyScale);

    // Guard Cells
    const gScale = L.guardSize / 256;
    this.guardSprite.setPosition(L.guardX, L.guardY).setScale(gScale);
    this.guardLabel.setPosition(L.guardX, L.guardY + L.guardSize * 0.58);

    // Height Ticks along left bark edge
    this.heightTicksContainer.removeAll(true);
    const marks = [0, 25, 50, 75, 100];
    for (const m of marks) {
      const y = L.trunkBottom - (m / 100) * L.trunkH;
      const tickTxt = this.add
        .text(L.trunkX - L.trunkW * 0.5 - 6, y, `${m}m`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: L.isCompact ? '11px' : '12px',
          color: '#f5e8c8',
          stroke: '#1e150b',
          strokeThickness: 3,
        })
        .setOrigin(1, 0.5);
      this.heightTicksContainer.add(tickTxt);
    }

    // Channel Tags (cleanly below STOMATA label)
    this.hudTexts.xylemTag
      .setPosition(L.xylemX, L.trunkTop + 38)
      .setOrigin(0.5, 0.5);
    this.hudTexts.phloemTag
      .setPosition(L.phloemX, L.trunkTop + 38)
      .setOrigin(0.5, 0.5);

    // Layout Overlays
    this.layoutTitleOverlay();
    this.layoutEndOverlay();

    // Redraw static/HUD frame
    this.drawHud();
  }

  private layoutTitleOverlay(): void {
    const L = this.layout;
    this.titleContainer.setPosition(L.w * 0.5, L.h * 0.5);
    const dim = this.titleContainer.getData('dim') as Phaser.GameObjects.Rectangle;
    dim.setSize(L.w, L.h);

    const cardW = Math.min(480, L.w - 32);
    const cardH = L.isCompact ? 340 : 320;
    const card = this.titleContainer.getData('card') as Phaser.GameObjects.Graphics;
    card.clear();
    card.fillStyle(0x23170d, 0.92);
    card.lineStyle(3, 0xd8a855, 0.95);
    card.fillRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);
    card.strokeRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);

    const title = this.titleContainer.getData('title') as Phaser.GameObjects.Text;
    title.setFontSize(L.isCompact ? 28 : 36).setPosition(0, -cardH * 0.34);

    const subtitle = this.titleContainer.getData('subtitle') as Phaser.GameObjects.Text;
    subtitle.setFontSize(L.isCompact ? 13 : 15).setPosition(0, -cardH * 0.21);

    const rules = this.titleContainer.getData('rules') as Phaser.GameObjects.Text;
    rules
      .setFontSize(L.isCompact ? 12.5 : 14)
      .setWordWrapWidth(cardW - 36)
      .setPosition(0, 6);

    const btnY = cardH * 0.33;
    const btnW = Math.min(250, cardW - 44);
    const btnH = 54;
    const btnGfx = this.titleContainer.getData('btnGfx') as Phaser.GameObjects.Graphics;
    btnGfx.clear();
    btnGfx.fillStyle(0x3a7d44, 1);
    btnGfx.lineStyle(2.5, 0xffe49e, 1);
    btnGfx.fillRoundedRect(-btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);
    btnGfx.strokeRoundedRect(-btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);

    const btnText = this.titleContainer.getData('btnText') as Phaser.GameObjects.Text;
    btnText.setPosition(0, btnY);
    const btnZone = this.titleContainer.getData('btnZone') as Phaser.GameObjects.Zone;
    btnZone.setPosition(0, btnY).setSize(btnW, btnH);
  }

  private layoutEndOverlay(): void {
    const L = this.layout;
    this.endContainer.setPosition(L.w * 0.5, L.h * 0.5);
    const dim = this.endContainer.getData('dim') as Phaser.GameObjects.Rectangle;
    dim.setSize(L.w, L.h);

    const cardW = Math.min(430, L.w - 32);
    const cardH = 370;
    const card = this.endContainer.getData('card') as Phaser.GameObjects.Graphics;
    card.clear();
    card.fillStyle(0x23170d, 0.94);
    card.lineStyle(3, 0xd8a855, 0.95);
    card.fillRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);
    card.strokeRoundedRect(-cardW * 0.5, -cardH * 0.5, cardW, cardH, 18);

    const retryGfx = this.endContainer.getData('retryGfx') as Phaser.GameObjects.Graphics;
    retryGfx.clear();
    retryGfx.fillStyle(0x3a7d44, 1);
    retryGfx.lineStyle(2, 0xffe49e, 1);
    retryGfx.fillRoundedRect(-105, 70, 210, 52, 13);
    retryGfx.strokeRoundedRect(-105, 70, 210, 52, 13);
  }

  public startRun(): void {
    this.audio.unlockAndStartBgm();
    this.clearDynamicSprites();
    this.sim.startNewRun();
    this.titleContainer.setVisible(false);
    this.endContainer.setVisible(false);
    this.audio.play('guard_open', 0.45);
    this.audio.play('season_shift', 0.35);
    this.spawnFloatingText(this.layout.trunkX, this.layout.trunkTop + 60, 'Pump Water to 100m!', '#d9ffcb');
  }

  private clearDynamicSprites(): void {
    for (const s of this.dropletSprites.values()) s.destroy();
    this.dropletSprites.clear();
    for (const s of this.pestSprites.values()) s.destroy();
    this.pestSprites.clear();
    for (const s of this.mineralSprites.values()) s.destroy();
    this.mineralSprites.clear();
    for (const f of this.floatingTexts) f.text.destroy();
    this.floatingTexts = [];
    this.sparks = [];
  }

  private checkWorldTap(px: number, py: number): void {
    const L = this.layout;
    // Check Embolism Bubbles along xylem
    for (const b of this.sim.state.embolisms) {
      const bx = L.xylemX;
      const by = L.trunkBottom - b.yNorm * L.trunkH;
      if (Phaser.Math.Distance.Between(px, py, bx, by) < 38) {
        this.handleSimEvents(this.sim.tapEmbolism(b.id));
        return;
      }
    }
  }

  private handleSimEvents(events: SimEvent[]): void {
    const L = this.layout;
    for (const ev of events) {
      switch (ev.type) {
        case 'guard_toggle':
          this.audio.play(ev.value ? 'guard_open' : 'guard_close', 0.5);
          this.spawnSparks(
            L.guardX,
            L.guardY,
            ev.value ? 0x74d4ff : 0xc6e28a,
            8
          );
          break;
        case 'pulse_wave':
          this.audio.play('pulse_whoosh', 0.35);
          break;
        case 'sugar_delivered':
          this.audio.play('sugar_chime', 0.52);
          this.spawnSparks(L.phloemX, L.trunkBottom, 0xffd35c, 10);
          if (ev.label) {
            this.spawnFloatingText(L.phloemX, L.trunkBottom - 16, ev.label, '#ffe785');
          }
          break;
        case 'mineral_absorbed': {
          this.audio.play('mineral_pickup', 0.55);
          const mx = L.trunkX + (ev.xNorm ?? 0) * L.trunkW * 0.72;
          const my = L.soilTop + 18 + (ev.yNorm ?? 0.4) * Math.min(72, L.h - L.soilTop - 36);
          this.spawnSparks(mx, my, 0x52f2c8, 12);
          this.spawnFloatingText(mx, my - 12, ev.label ?? '+Mineral!', '#7dffe0');
          break;
        }
        case 'pest_blocked': {
          this.audio.play('pest_squish', 0.58);
          const py = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
          this.spawnSparks(L.phloemX + 26, py, 0xffb347, 12);
          this.spawnFloatingText(L.phloemX + 34, py - 14, ev.label ?? 'Blocked!', '#ffd87a');
          break;
        }
        case 'pest_hit': {
          this.audio.play('pest_squish', 0.38);
          const py = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
          this.spawnSparks(L.phloemX + 32, py, 0xffe0a3, 6);
          this.spawnFloatingText(L.phloemX + 32, py - 10, 'Crack!', '#fff2c2');
          break;
        }
        case 'bubble_warn':
          this.audio.play('bubble_warn', 0.32);
          break;
        case 'embolism_formed': {
          this.audio.play('embolism_pop', 0.6);
          const by = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
          this.spawnSparks(L.xylemX, by, 0xff8a65, 10);
          this.spawnFloatingText(L.xylemX, by - 16, 'Air Bubble!', '#ffad85');
          break;
        }
        case 'embolism_cleared': {
          this.audio.play('guard_open', 0.5);
          const by = L.trunkBottom - (ev.yNorm ?? 0.5) * L.trunkH;
          this.spawnSparks(L.xylemX, by, 0x6ecbff, 10);
          this.spawnFloatingText(L.xylemX, by - 12, ev.label ?? 'Cleared!', '#9ce3ff');
          break;
        }
        case 'season_change':
          this.audio.play('season_shift', 0.5);
          this.spawnFloatingText(L.trunkX, L.trunkTop + 50, ev.label ?? 'New Season', '#fff4bd');
          break;
        case 'gameover':
        case 'victory':
          void saveHighScore(this.sim.state.highScore);
          this.showEndOverlay(ev.type === 'victory');
          break;
        default:
          break;
      }
    }
  }

  private showEndOverlay(victory: boolean): void {
    const s = this.sim.state;
    this.endTitleText.setText(victory ? '100m GIANT REDWOOD!' : 'CANOPY WILTED');
    this.endTitleText.setColor(victory ? '#ffe899' : '#ffb096');
    this.endStatsText.setText(
      `Height Reached: ${s.heightMeters.toFixed(1)} m\n` +
        `Score: ${s.score}   ·   Best: ${s.highScore}\n` +
        `Sugars Delivered: ${s.sugarsDelivered}\n` +
        `Pests Blocked: ${s.pestsBlocked}   ·   Minerals: ${s.mineralsAbsorbed}`
    );
    this.endContinueBtn.setVisible(victory);
    this.endContainer.setVisible(true);
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color,
        stroke: '#1c140b',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(30);
    this.floatingTexts.push({ text: txt, vy: -34, life: 1.15, maxLife: 1.15 });
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 85;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 2.5 + Math.random() * 3.0,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  private pollKeyboardAndGamepad(): void {
    const s = this.sim.state;

    if (this.keyM && Phaser.Input.Keyboard.JustDown(this.keyM)) {
      const muted = this.audio.toggleMute();
      this.hudTexts.muteBtnTxt.setText(muted ? 'MUTED' : 'SFX ON');
    }

    if (s.screen === 'title' || s.screen === 'gameover' || s.screen === 'victory') {
      if (
        (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) ||
        (this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter))
      ) {
        this.startRun();
        return;
      }
    } else if (s.screen === 'playing') {
      if (
        (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) ||
        (this.keyW && Phaser.Input.Keyboard.JustDown(this.keyW)) ||
        (this.keyUp && Phaser.Input.Keyboard.JustDown(this.keyUp))
      ) {
        this.audio.unlockAndStartBgm();
        this.handleSimEvents(this.sim.toggleStomata());
      }
      if (
        (this.keyS && Phaser.Input.Keyboard.JustDown(this.keyS)) ||
        (this.keyDown && Phaser.Input.Keyboard.JustDown(this.keyDown))
      ) {
        this.audio.unlockAndStartBgm();
        this.handleSimEvents(this.sim.tapNearestMineral());
      }
      if (
        (this.keyE && Phaser.Input.Keyboard.JustDown(this.keyE)) ||
        (this.keyRight && Phaser.Input.Keyboard.JustDown(this.keyRight))
      ) {
        this.audio.unlockAndStartBgm();
        this.handleSimEvents(this.sim.tapNearestPest());
      }
      if (
        (this.keyQ && Phaser.Input.Keyboard.JustDown(this.keyQ)) ||
        (this.keyLeft && Phaser.Input.Keyboard.JustDown(this.keyLeft))
      ) {
        this.audio.unlockAndStartBgm();
        this.handleSimEvents(this.sim.tapNearestEmbolism());
      }
    }

    // Hardware Gamepad support
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (pad) {
      const btns = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx: number) => btns[idx] && !this.prevGamepadButtons[idx];
      if (s.screen !== 'playing' && (justPressed(0) || justPressed(9))) {
        this.startRun();
      } else if (s.screen === 'playing') {
        if (justPressed(0)) this.handleSimEvents(this.sim.toggleStomata());
        if (justPressed(1)) this.handleSimEvents(this.sim.tapNearestPest());
        if (justPressed(2)) this.handleSimEvents(this.sim.tapNearestMineral());
        if (justPressed(3)) this.handleSimEvents(this.sim.tapNearestEmbolism());
      }
      this.prevGamepadButtons = btns;
    }
  }

  update(_time: number, delta: number): void {
    this.pollKeyboardAndGamepad();

    if (!this.paused) {
      const dt = Math.min(delta / 1000, 0.05);
      const events = this.sim.step(dt);
      this.handleSimEvents(events);
      this.updateVisualEffects(dt);
    }

    this.renderWorld();
    this.drawHud();
  }

  private updateVisualEffects(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life -= dt;
      f.text.y += f.vy * dt;
      f.text.setAlpha(Math.max(0, f.life / f.maxLife));
      if (f.life <= 0) {
        f.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }
  }

  private renderWorld(): void {
    const s = this.sim.state;
    const L = this.layout;
    const seasonCfg = SEASONS[s.season];

    // Season & heatwave atmospheric tint
    if (s.weatherEvent === 'heatwave') {
      this.seasonTintRect.setFillStyle(0xff6b2b, 0.16 + Math.sin(s.time * 4) * 0.03);
    } else if (s.weatherEvent === 'frost') {
      this.seasonTintRect.setFillStyle(0x9bd6ff, 0.16);
    } else {
      this.seasonTintRect.setFillStyle(seasonCfg.tintHex, 0.09);
    }

    // Draw Xylem (left, sapphire) & Phloem (right, golden amber) tubes
    this.pipesGfx.clear();

    // Xylem channel housing
    const xLeft = L.xylemX - L.pipeW * 0.5;
    this.pipesGfx.fillStyle(0x0c2747, 0.86);
    this.pipesGfx.fillRoundedRect(xLeft, L.trunkTop, L.pipeW, L.trunkH, 10);
    // Luminous sapphire stream fill
    const xylemAlpha = 0.25 + s.xylemFlow * 0.5;
    this.pipesGfx.fillStyle(0x2890ff, xylemAlpha);
    this.pipesGfx.fillRoundedRect(xLeft + 4, L.trunkTop + 4, L.pipeW - 8, L.trunkH - 8, 7);
    this.pipesGfx.lineStyle(2.5, 0x7fd2ff, 0.78);
    this.pipesGfx.strokeRoundedRect(xLeft, L.trunkTop, L.pipeW, L.trunkH, 10);

    // Subtle upward flow chevrons in Xylem
    const chevronCount = 6;
    const xFlowOffset = (s.time * (0.25 + s.xylemFlow * 0.9)) % 1;
    this.pipesGfx.lineStyle(2, 0xb8ebff, 0.35 + s.xylemFlow * 0.35);
    for (let i = 0; i < chevronCount; i++) {
      const frac = ((i / chevronCount) + xFlowOffset) % 1;
      const cy = L.trunkBottom - frac * L.trunkH;
      this.pipesGfx.lineBetween(L.xylemX - 7, cy + 5, L.xylemX, cy - 3);
      this.pipesGfx.lineBetween(L.xylemX, cy - 3, L.xylemX + 7, cy + 5);
    }

    // Phloem channel housing
    const pLeft = L.phloemX - L.pipeW * 0.5;
    this.pipesGfx.fillStyle(0x422608, 0.86);
    this.pipesGfx.fillRoundedRect(pLeft, L.trunkTop, L.pipeW, L.trunkH, 10);
    // Luminous golden amber stream fill
    const phloemAlpha = 0.25 + s.phloemFlow * 0.52;
    this.pipesGfx.fillStyle(0xf5a922, phloemAlpha);
    this.pipesGfx.fillRoundedRect(pLeft + 4, L.trunkTop + 4, L.pipeW - 8, L.trunkH - 8, 7);
    this.pipesGfx.lineStyle(2.5, 0xffe082, 0.8);
    this.pipesGfx.strokeRoundedRect(pLeft, L.trunkTop, L.pipeW, L.trunkH, 10);

    // Sieve-plate horizontal bars in Phloem
    this.pipesGfx.lineStyle(1.5, 0xffe8a3, 0.32);
    for (let i = 1; i < 7; i++) {
      const sy = L.trunkTop + (L.trunkH * i) / 7;
      this.pipesGfx.lineBetween(pLeft + 5, sy, pLeft + L.pipeW - 5, sy);
    }

    // Live height marker on the left edge of trunk
    this.heightMarkerGfx.clear();
    const hFrac = Math.min(1, s.heightMeters / 100);
    const markerY = L.trunkBottom - hFrac * L.trunkH;
    const edgeX = L.trunkX - L.trunkW * 0.5;
    this.heightMarkerGfx.fillStyle(0x7eff9b, 1);
    this.heightMarkerGfx.fillTriangle(edgeX + 2, markerY, edgeX - 10, markerY - 6, edgeX - 10, markerY + 6);

    // Guard Cells visual state & transpiration glow
    this.guardSprite.setFrame(s.stomataOpen ? 0 : 1);
    this.guardLabel.setText(s.stomataOpen ? 'STOMATA OPEN' : 'STOMATA CLOSED');
    this.guardLabel.setColor(s.stomataOpen ? '#c8ffdc' : '#ffd8a8');

    this.guardGlowGfx.clear();
    const ringR = L.guardSize * 0.56;
    if (s.stomataOpen) {
      const pulse = 0.22 + Math.sin(s.time * 5) * 0.08;
      this.guardGlowGfx.fillStyle(0x75e8ff, pulse);
      this.guardGlowGfx.fillCircle(L.guardX, L.guardY, ringR + 6);
      this.guardGlowGfx.lineStyle(2.5, 0xa8f5ff, 0.85);
      this.guardGlowGfx.strokeCircle(L.guardX, L.guardY, ringR);
      // Rising transpiration mist beads above guard cells
      for (let i = 0; i < 4; i++) {
        const phase = (s.time * 0.9 + i * 0.25) % 1;
        const vy = L.guardY - ringR * 0.5 - phase * 34;
        const vx = L.guardX + Math.sin(s.time * 3 + i * 1.9) * 14;
        this.guardGlowGfx.fillStyle(0xc8f4ff, (1 - phase) * 0.75);
        this.guardGlowGfx.fillCircle(vx, vy, 3.5 * (1 - phase * 0.4));
      }
    } else {
      this.guardGlowGfx.fillStyle(0x2a1d10, 0.55);
      this.guardGlowGfx.fillCircle(L.guardX, L.guardY, ringR);
      this.guardGlowGfx.lineStyle(2.5, 0xf2ba66, 0.8);
      this.guardGlowGfx.strokeCircle(L.guardX, L.guardY, ringR);
    }

    // Sync Droplets (water, mineral_water, sugar)
    this.syncDroplets(s.droplets);

    // Sync Soil Minerals
    this.syncMinerals(s.minerals);

    // Sync Invasive Pests
    this.syncPests(s.pests);

    // Draw VFX: Pulse Waves, Bubble Strain Flickers, Embolisms, Sparks
    this.fxGfx.clear();

    // Vibrant pulse waves rippling through the trunk
    for (const p of s.pulses) {
      const py = L.trunkBottom - p.yNorm * L.trunkH;
      const color = p.color === 'sapphire' ? 0x5cc8ff : p.color === 'teal' ? 0x52ffd2 : 0xffd75e;
      const cx = p.color === 'gold' ? L.phloemX : L.xylemX;
      this.fxGfx.lineStyle(4, color, 0.75 * p.strength);
      this.fxGfx.strokeRoundedRect(cx - L.pipeW * 0.58, py - 10, L.pipeW * 1.16, 20, 9);
      this.fxGfx.fillStyle(color, 0.22 * p.strength);
      this.fxGfx.fillRoundedRect(cx - L.pipeW * 0.5, py - 8, L.pipeW, 16, 7);
    }

    // Bubble strain warning flickers in Xylem under high tension!
    if (s.strainWarning > 0.05) {
      const flicker = 0.45 + 0.55 * Math.abs(Math.sin(s.time * 18));
      this.fxGfx.lineStyle(3, 0xff6e40, s.strainWarning * flicker * 0.9);
      this.fxGfx.strokeRoundedRect(
        L.xylemX - L.pipeW * 0.54,
        L.trunkTop + 2,
        L.pipeW * 1.08,
        L.trunkH - 4,
        10
      );
      // Shimmering micro-cavitation arcs
      for (let i = 0; i < 5; i++) {
        const yOff = ((i * 0.19 + s.time * 0.7) % 0.88) + 0.06;
        const cy = L.trunkBottom - yOff * L.trunkH;
        const cx = L.xylemX + Math.sin(s.time * 24 + i * 3) * (L.pipeW * 0.28);
        this.fxGfx.fillStyle(0xfff0d1, s.strainWarning * flicker * 0.75);
        this.fxGfx.fillCircle(cx, cy, 3 + s.strainWarning * 3);
      }
    }

    // Embolism Air Bubbles blocking Xylem
    for (const b of s.embolisms) {
      this.drawEmbolismBubble(b);
    }

    // Sparks
    for (const sp of this.sparks) {
      const alpha = Math.max(0, sp.life / sp.maxLife);
      this.fxGfx.fillStyle(sp.color, alpha);
      this.fxGfx.fillCircle(sp.x, sp.y, sp.radius * alpha);
    }
  }

  private drawEmbolismBubble(b: EmbolismBubble): void {
    const L = this.layout;
    const bx = L.xylemX;
    const by = L.trunkBottom - b.yNorm * L.trunkH;
    const r = (12 + b.severity * 11) + Math.sin(b.phase) * 2;

    this.fxGfx.fillStyle(0xffefe0, 0.82);
    this.fxGfx.fillCircle(bx, by, r);
    this.fxGfx.lineStyle(3, 0xff5a36, 0.95);
    this.fxGfx.strokeCircle(bx, by, r);
    // Specular bubble highlight
    this.fxGfx.fillStyle(0xffffff, 0.9);
    this.fxGfx.fillCircle(bx - r * 0.32, by - r * 0.32, r * 0.24);
  }

  private syncDroplets(droplets: DropletEntity[]): void {
    const L = this.layout;
    const aliveIds = new Set<number>();

    for (const d of droplets) {
      aliveIds.add(d.id);
      let sp = this.dropletSprites.get(d.id);
      if (!sp) {
        const key = d.kind === 'sugar' ? 'sugar_drop' : 'water_droplet';
        sp = this.add.image(0, 0, key).setDepth(8);
        if (d.kind === 'mineral_water') {
          sp.setTint(0x64ffda);
        }
        this.dropletSprites.set(d.id, sp);
      }
      const baseX = d.kind === 'sugar' ? L.phloemX : L.xylemX;
      const x = baseX + d.lane * (L.pipeW * 0.28);
      const y = L.trunkBottom - d.yNorm * L.trunkH;
      const targetPx = Math.max(16, L.pipeW * 0.52) * d.size;
      sp.setPosition(x, y).setScale(targetPx / 256);
    }

    for (const [id, sp] of this.dropletSprites.entries()) {
      if (!aliveIds.has(id)) {
        sp.destroy();
        this.dropletSprites.delete(id);
      }
    }
  }

  private syncMinerals(minerals: SoilMineral[]): void {
    const L = this.layout;
    const aliveIds = new Set<number>();
    const soilH = Math.min(72, Math.max(36, L.h - L.soilTop - 32));

    for (const m of minerals) {
      aliveIds.add(m.id);
      let sp = this.mineralSprites.get(m.id);
      if (!sp) {
        sp = this.add
          .image(0, 0, 'mineral_crystal')
          .setDepth(13)
          .setInteractive({ useHandCursor: true });
        const mineralId = m.id;
        sp.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          pointer.event.stopPropagation();
          this.audio.unlockAndStartBgm();
          this.handleSimEvents(this.sim.tapMineral(mineralId));
        });
        this.mineralSprites.set(m.id, sp);
      }
      const x = L.trunkX + m.xNorm * Math.min(L.trunkW * 0.72, L.w * 0.36);
      const y = L.soilTop + 18 + m.yNorm * soilH;
      const pulse = 1 + Math.sin(m.pulsePhase) * 0.1;
      const pxSize = L.isCompact ? 42 : 48;
      sp.setPosition(x, y).setScale((pxSize / 256) * pulse);
      sp.setAlpha(Math.min(1, m.ttl * 1.2));
    }

    for (const [id, sp] of this.mineralSprites.entries()) {
      if (!aliveIds.has(id)) {
        sp.destroy();
        this.mineralSprites.delete(id);
      }
    }
  }

  private syncPests(pests: PestEntity[]): void {
    const L = this.layout;
    const aliveIds = new Set<number>();

    for (const p of pests) {
      aliveIds.add(p.id);
      let sp = this.pestSprites.get(p.id);
      if (!sp) {
        const key = p.kind === 'beetle' ? 'beetle_pest' : 'aphid_pest';
        sp = this.add
          .image(0, 0, key)
          .setDepth(14)
          .setInteractive({ useHandCursor: true });
        const pestId = p.id;
        sp.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          pointer.event.stopPropagation();
          this.audio.unlockAndStartBgm();
          this.handleSimEvents(this.sim.tapPest(pestId));
        });
        this.pestSprites.set(p.id, sp);
      }

      const latchX = L.phloemX + L.pipeW * 0.55;
      const startX = Math.min(L.w - 34, L.trunkX + L.trunkW * 0.5 + (L.isCompact ? 58 : 115));
      const x = Phaser.Math.Linear(latchX, startX, p.distance);
      const y = L.trunkBottom - p.yNorm * L.trunkH + Math.sin(p.wobblePhase) * 3;
      const pxW = p.kind === 'beetle' ? (L.isCompact ? 54 : 64) : (L.isCompact ? 46 : 54);
      sp.setPosition(x, y).setScale(pxW / 256);
      // Slight red warning tint when actively chewing phloem
      if (p.distance <= 0.05) {
        sp.setTint(0xffc099);
      } else {
        sp.clearTint();
      }
    }

    for (const [id, sp] of this.pestSprites.entries()) {
      if (!aliveIds.has(id)) {
        sp.destroy();
        this.pestSprites.delete(id);
      }
    }
  }

  private drawHud(): void {
    const L = this.layout;
    const s = this.sim.state;
    const t = this.hudTexts;
    const seasonCfg = SEASONS[s.season];

    this.hudGfx.clear();

    if (!L.isCompact) {
      // DESKTOP LAYOUT: Left & Right Botanical Cards
      const pad = 18;
      const cardW = Math.min(232, Math.max(185, L.w * 0.21));
      const leftH = 228;
      const rightH = 278;

      // Left Card
      this.drawCard(pad, pad, cardW, leftH);
      t.heightTitle.setVisible(true).setPosition(pad + 14, pad + 12).setOrigin(0, 0);
      t.heightVal
        .setVisible(true)
        .setText(`${s.heightMeters.toFixed(1)} / ${s.targetMeters} m`)
        .setPosition(pad + 14, pad + 28)
        .setOrigin(0, 0);
      this.drawMeter(pad + 14, pad + 58, cardW - 28, 10, s.heightMeters / s.targetMeters, 0x67e67b);

      // Season Pill
      this.hudGfx.fillStyle(Phaser.Display.Color.HexStringToColor(seasonCfg.badgeColor).color, 0.92);
      this.hudGfx.fillRoundedRect(pad + 14, pad + 78, cardW - 28, 26, 8);
      t.seasonBadge
        .setVisible(true)
        .setText(seasonCfg.name)
        .setPosition(pad + cardW * 0.5, pad + 91)
        .setOrigin(0.5, 0.5);

      // Hydration
      t.hydrationLbl.setVisible(true).setPosition(pad + 14, pad + 116).setOrigin(0, 0);
      t.hydrationVal
        .setVisible(true)
        .setText(`${Math.round(s.hydration)}%`)
        .setPosition(pad + cardW - 14, pad + 116)
        .setOrigin(1, 0);
      this.drawMeter(
        pad + 14,
        pad + 136,
        cardW - 28,
        12,
        s.hydration / 100,
        s.hydration < 30 ? 0xff5e4d : 0x3eb3ff
      );

      // Xylem Tension
      t.tensionLbl.setVisible(true).setPosition(pad + 14, pad + 162).setOrigin(0, 0);
      t.tensionVal
        .setVisible(true)
        .setText(`${Math.round(s.tension)}%`)
        .setPosition(pad + cardW - 14, pad + 162)
        .setOrigin(1, 0);
      const tensionCol = s.tension > 78 ? 0xff5238 : s.tension > 58 ? 0xffb74d : 0x6fd8ff;
      this.drawMeter(pad + 14, pad + 182, cardW - 28, 12, s.tension / 100, tensionCol);
      // Danger tick at 78%
      const dangerX = pad + 14 + (cardW - 28) * 0.78;
      this.hudGfx.lineStyle(2, 0xffef99, 0.95);
      this.hudGfx.lineBetween(dangerX, pad + 179, dangerX, pad + 197);

      // Right Card
      const rx = L.w - pad - cardW;
      this.drawCard(rx, pad, cardW, rightH);
      t.scoreTitle.setVisible(true).setPosition(rx + 14, pad + 12).setOrigin(0, 0);
      t.scoreVal
        .setVisible(true)
        .setText(`${s.score}`)
        .setPosition(rx + 14, pad + 28)
        .setOrigin(0, 0);

      // Mute button in top-right of Right Card
      const muteX = rx + cardW - 44;
      const muteY = pad + 30;
      this.hudGfx.fillStyle(0x3a2a1b, 0.95);
      this.hudGfx.lineStyle(1.5, 0xc9a363, 0.85);
      this.hudGfx.fillRoundedRect(muteX - 32, muteY - 14, 64, 28, 7);
      this.hudGfx.strokeRoundedRect(muteX - 32, muteY - 14, 64, 28, 7);
      t.muteBtnTxt.setVisible(true).setPosition(muteX, muteY).setOrigin(0.5, 0.5);
      this.muteBtnZone.setPosition(muteX, muteY).setSize(68, 32);

      // Soil Moisture
      t.soilLbl.setVisible(true).setPosition(rx + 14, pad + 68).setOrigin(0, 0);
      t.soilVal
        .setVisible(true)
        .setText(`${Math.round(s.soilMoisture)}%`)
        .setPosition(rx + cardW - 14, pad + 68)
        .setOrigin(1, 0);
      this.drawMeter(rx + 14, pad + 88, cardW - 28, 12, s.soilMoisture / 100, 0x3cd4a0);

      // Sugar Reserves
      t.sugarLbl.setVisible(true).setPosition(rx + 14, pad + 114).setOrigin(0, 0);
      t.sugarVal
        .setVisible(true)
        .setText(`${Math.round(s.sugarReserve)}%`)
        .setPosition(rx + cardW - 14, pad + 114)
        .setOrigin(1, 0);
      this.drawMeter(rx + 14, pad + 134, cardW - 28, 12, s.sugarReserve / 100, 0xffca3a);

      // Heat / Sun
      t.heatLbl.setVisible(true).setPosition(rx + 14, pad + 160).setOrigin(0, 0);
      t.heatVal
        .setVisible(true)
        .setText(`${Math.round(12 + s.heat * 0.3)}°C`)
        .setPosition(rx + cardW - 14, pad + 160)
        .setOrigin(1, 0);
      this.drawMeter(
        rx + 14,
        pad + 180,
        cardW - 28,
        12,
        s.heat / 100,
        s.heat > 72 ? 0xff4f2b : 0xffaa44
      );

      // Stomata Action Button inside Right Card
      const btnX = rx + cardW * 0.5;
      const btnY = pad + 234;
      const btnW = cardW - 28;
      const btnH = 44;
      this.hudGfx.fillStyle(s.stomataOpen ? 0x2e7d4a : 0x8f5623, 1);
      this.hudGfx.lineStyle(2, s.stomataOpen ? 0x9cf7be : 0xffd591, 0.95);
      this.hudGfx.fillRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
      this.hudGfx.strokeRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
      t.stomataBtnTxt
        .setVisible(true)
        .setText(s.stomataOpen ? 'STOMATA: OPEN' : 'STOMATA: CLOSED')
        .setPosition(btnX, btnY)
        .setOrigin(0.5, 0.5);
      this.stomataBtnZone.setPosition(btnX, btnY).setSize(btnW, btnH);

      // Bottom-left concise control hint
      t.hintTxt
        .setVisible(s.screen === 'playing')
        .setText(
          this.isTouchDevice
            ? 'Tap Guard Cells, Pests, Minerals & Bubbles'
            : 'SPACE: Guard Cells · Click Pests, Minerals & Bubbles'
        )
        .setPosition(pad, L.h - 14)
        .setOrigin(0, 1);
    } else {
      // COMPACT / PORTRAIT PHONE LAYOUT
      // Top bar clear of top-left host Play menu (starts at x = 58)
      const topX = 58;
      const topY = 10;
      const topW = L.w - topX - 10;
      const topH = 48;
      this.drawCard(topX, topY, topW, topH);

      t.heightTitle.setVisible(false);
      t.scoreTitle.setVisible(false);
      t.hintTxt.setVisible(false);

      t.heightVal
        .setVisible(true)
        .setFontSize(16)
        .setText(`${s.heightMeters.toFixed(0)}/${s.targetMeters}m`)
        .setPosition(topX + 10, topY + 14)
        .setOrigin(0, 0.5);

      t.seasonBadge
        .setVisible(true)
        .setFontSize(12)
        .setText(seasonCfg.name)
        .setPosition(topX + 10, topY + 34)
        .setOrigin(0, 0.5);

      t.scoreVal
        .setVisible(true)
        .setFontSize(16)
        .setText(`★ ${s.score}`)
        .setPosition(topX + topW - 76, topY + 24)
        .setOrigin(1, 0.5);

      // Mute button right side of top bar
      const muteX = topX + topW - 36;
      const muteY = topY + 24;
      this.hudGfx.fillStyle(0x3a2a1b, 0.95);
      this.hudGfx.lineStyle(1.5, 0xc9a363, 0.85);
      this.hudGfx.fillRoundedRect(muteX - 28, muteY - 14, 56, 28, 7);
      this.hudGfx.strokeRoundedRect(muteX - 28, muteY - 14, 56, 28, 7);
      t.muteBtnTxt.setVisible(true).setFontSize(11).setPosition(muteX, muteY).setOrigin(0.5, 0.5);
      this.muteBtnZone.setPosition(muteX, muteY).setSize(58, 34);

      // Compact flanking micro-cards on left & right of trunk
      const sideW = Math.max(76, Math.min(92, (L.w - L.trunkW) * 0.44));
      const sideY = L.trunkTop + 12;

      // Left compact card (Hydration + Tension)
      this.drawCard(8, sideY, sideW, 114);
      t.hydrationLbl.setVisible(true).setFontSize(11).setText('Hydrate').setPosition(14, sideY + 8).setOrigin(0, 0);
      t.hydrationVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.hydration)}%`).setPosition(8 + sideW - 6, sideY + 8).setOrigin(1, 0);
      this.drawMeter(14, sideY + 26, sideW - 12, 10, s.hydration / 100, s.hydration < 30 ? 0xff5e4d : 0x3eb3ff);

      t.tensionLbl.setVisible(true).setFontSize(11).setText('Tension').setPosition(14, sideY + 56).setOrigin(0, 0);
      t.tensionVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.tension)}%`).setPosition(8 + sideW - 6, sideY + 56).setOrigin(1, 0);
      this.drawMeter(14, sideY + 74, sideW - 12, 10, s.tension / 100, s.tension > 78 ? 0xff5238 : 0x6fd8ff);

      // Right compact card (Soil + Sugar + Heat)
      const rx = L.w - sideW - 8;
      this.drawCard(rx, sideY, sideW, 152);
      t.soilLbl.setVisible(true).setFontSize(11).setText('Soil').setPosition(rx + 6, sideY + 8).setOrigin(0, 0);
      t.soilVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.soilMoisture)}%`).setPosition(rx + sideW - 6, sideY + 8).setOrigin(1, 0);
      this.drawMeter(rx + 6, sideY + 26, sideW - 12, 10, s.soilMoisture / 100, 0x3cd4a0);

      t.sugarLbl.setVisible(true).setFontSize(11).setText('Sugar').setPosition(rx + 6, sideY + 54).setOrigin(0, 0);
      t.sugarVal.setVisible(true).setFontSize(11).setText(`${Math.round(s.sugarReserve)}%`).setPosition(rx + sideW - 6, sideY + 54).setOrigin(1, 0);
      this.drawMeter(rx + 6, sideY + 72, sideW - 12, 10, s.sugarReserve / 100, 0xffca3a);

      t.heatLbl.setVisible(true).setFontSize(11).setText('Heat').setPosition(rx + 6, sideY + 100).setOrigin(0, 0);
      t.heatVal.setVisible(true).setFontSize(11).setText(`${Math.round(12 + s.heat * 0.3)}°`).setPosition(rx + sideW - 6, sideY + 100).setOrigin(1, 0);
      this.drawMeter(rx + 6, sideY + 118, sideW - 12, 10, s.heat / 100, s.heat > 72 ? 0xff4f2b : 0xffaa44);

      // Bottom Thumb-Friendly Stomata Button (48px tall)
      const btnW = Math.min(260, L.w - 32);
      const btnH = 48;
      const btnX = L.w * 0.5;
      const btnY = L.h - 36;
      this.hudGfx.fillStyle(s.stomataOpen ? 0x2e7d4a : 0x8f5623, 0.96);
      this.hudGfx.lineStyle(2.5, s.stomataOpen ? 0x9cf7be : 0xffd591, 1);
      this.hudGfx.fillRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);
      this.hudGfx.strokeRoundedRect(btnX - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 14);
      t.stomataBtnTxt
        .setVisible(true)
        .setFontSize(15)
        .setText(s.stomataOpen ? 'STOMATA: OPEN (Tap to Close)' : 'STOMATA: CLOSED (Tap to Open)')
        .setPosition(btnX, btnY)
        .setOrigin(0.5, 0.5);
      this.stomataBtnZone.setPosition(btnX, btnY).setSize(btnW, btnH);
    }

    // Weather Alert Banner (centered, non-overlapping)
    this.weatherBannerBg.clear();
    if (s.screen === 'playing' && s.weatherBanner) {
      const by = L.isCompact ? L.trunkBottom - 26 : L.h - 34;
      this.weatherBannerText
        .setVisible(true)
        .setText(s.weatherBanner)
        .setPosition(L.w * 0.5, by);
      const bw = Math.min(L.w - 28, this.weatherBannerText.width + 28);
      const bh = 30;
      const bgCol =
        s.weatherEvent === 'heatwave'
          ? 0x8c2716
          : s.weatherEvent === 'frost'
            ? 0x2c4b75
            : 0x1e5c45;
      this.weatherBannerBg.fillStyle(bgCol, 0.92);
      this.weatherBannerBg.lineStyle(1.5, 0xffe6a3, 0.9);
      this.weatherBannerBg.fillRoundedRect(L.w * 0.5 - bw * 0.5, by - bh * 0.5, bw, bh, 10);
      this.weatherBannerBg.strokeRoundedRect(L.w * 0.5 - bw * 0.5, by - bh * 0.5, bw, bh, 10);
    } else {
      this.weatherBannerText.setVisible(false);
    }
  }

  private drawCard(x: number, y: number, w: number, h: number): void {
    this.hudGfx.fillStyle(0x20160d, 0.82);
    this.hudGfx.lineStyle(2, 0xc29855, 0.85);
    this.hudGfx.fillRoundedRect(x, y, w, h, 12);
    this.hudGfx.strokeRoundedRect(x, y, w, h, 12);
  }

  private drawMeter(
    x: number,
    y: number,
    w: number,
    h: number,
    frac: number,
    color: number
  ): void {
    const clamped = Math.max(0, Math.min(1, frac));
    this.hudGfx.fillStyle(0x120d08, 0.9);
    this.hudGfx.fillRoundedRect(x, y, w, h, h * 0.45);
    if (clamped > 0.01) {
      this.hudGfx.fillStyle(color, 1);
      this.hudGfx.fillRoundedRect(x + 1, y + 1, Math.max(4, (w - 2) * clamped), h - 2, h * 0.4);
    }
    this.hudGfx.lineStyle(1, 0x8f744c, 0.7);
    this.hudGfx.strokeRoundedRect(x, y, w, h, h * 0.45);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const s = self.sim.state;
        return {
          screen: s.screen,
          score: s.score,
          lives: s.lives,
          heightMeters: Number(s.heightMeters.toFixed(2)),
          hydration: Math.round(s.hydration),
          soilMoisture: Math.round(s.soilMoisture),
          tension: Math.round(s.tension),
          stomataOpen: s.stomataOpen,
          season: s.season,
          weatherEvent: s.weatherEvent,
          player: {
            x: Math.round(self.layout.guardX),
            y: Math.round(self.layout.guardY),
            stomataOpen: s.stomataOpen,
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          const evs = self.sim.step(dt);
          self.handleSimEvents(evs);
        }
        self.renderWorld();
        self.drawHud();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      toggleStomata() {
        self.handleSimEvents(self.sim.toggleStomata());
      },
      startGame() {
        self.startRun();
      },
    };
  }
}

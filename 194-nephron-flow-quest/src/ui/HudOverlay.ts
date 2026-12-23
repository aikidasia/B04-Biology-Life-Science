import Phaser from 'phaser';
import type { GameScreen, PowerupKind } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onTriggerAdh: () => void;
  onUsePowerup: (kind: PowerupKind) => void;
}

export interface HudUpdateData {
  screen: GameScreen;
  hydration: number;
  purity: number;
  adh: number;
  adhActive: boolean;
  score: number;
  highScore: number;
  nutrientsReclaimed: number;
  waterReclaimed: number;
  wave: number;
  maxWaves: number;
  waveName: string;
  tempC: number;
  waveProgress: number;
  isHeatwave: boolean;
  isToxicSurge: boolean;
  muted: boolean;
  charges: Record<PowerupKind, number>;
  activeTimers: Record<PowerupKind, number>;
  failReason?: string;
}

interface PowerupBtn {
  kind: PowerupKind;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  badge: Phaser.GameObjects.Text;
  activeBar: Phaser.GameObjects.Rectangle;
}

export class HudOverlay {
  private scene: Phaser.Scene;
  private cb: HudCallbacks;
  private root: Phaser.GameObjects.Container;

  // Top HUD
  private topGroup: Phaser.GameObjects.Container;
  private topPlate: Phaser.GameObjects.Rectangle;
  private hydLabel: Phaser.GameObjects.Text;
  private hydVal: Phaser.GameObjects.Text;
  private hydFill: Phaser.GameObjects.Rectangle;
  private hydBarBg: Phaser.GameObjects.Rectangle;

  private purLabel: Phaser.GameObjects.Text;
  private purVal: Phaser.GameObjects.Text;
  private purFill: Phaser.GameObjects.Rectangle;
  private purBarBg: Phaser.GameObjects.Rectangle;

  private nutIcon: Phaser.GameObjects.Image;
  private nutVal: Phaser.GameObjects.Text;
  private scoreVal: Phaser.GameObjects.Text;

  private waveVal: Phaser.GameObjects.Text;
  private waveBarBg: Phaser.GameObjects.Rectangle;
  private waveFill: Phaser.GameObjects.Rectangle;

  private muteBtn: Phaser.GameObjects.Container;
  private muteBg: Phaser.GameObjects.Rectangle;
  private muteTxt: Phaser.GameObjects.Text;

  // Alert Banner
  private bannerGroup: Phaser.GameObjects.Container;
  private bannerBg: Phaser.GameObjects.Rectangle;
  private bannerTxt: Phaser.GameObjects.Text;
  private bannerTimer = 0;

  // Tutorial Cue
  private cueGroup: Phaser.GameObjects.Container;
  private cueBg: Phaser.GameObjects.Rectangle;
  private cueTxt: Phaser.GameObjects.Text;

  // Bottom Action Dock
  private dockGroup: Phaser.GameObjects.Container;
  private powerupBtns: PowerupBtn[] = [];
  private adhBtn: Phaser.GameObjects.Container;
  private adhBg: Phaser.GameObjects.Rectangle;
  private adhBarBg: Phaser.GameObjects.Rectangle;
  private adhFill: Phaser.GameObjects.Rectangle;
  private adhLabel: Phaser.GameObjects.Text;
  private adhPct: Phaser.GameObjects.Text;

  // Title Overlay
  private titleGroup: Phaser.GameObjects.Container;
  private titleDim: Phaser.GameObjects.Rectangle;
  private titleCard: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Rectangle;

  // Summary Overlay (Game Over / Victory)
  private summaryGroup: Phaser.GameObjects.Container;
  private summaryDim: Phaser.GameObjects.Rectangle;
  private summaryCard: Phaser.GameObjects.Container;
  private summaryTitle!: Phaser.GameObjects.Text;
  private summarySub!: Phaser.GameObjects.Text;
  private summaryStats!: Phaser.GameObjects.Text;
  private restartBtnBg!: Phaser.GameObjects.Rectangle;

  private lastW = 1280;
  private lastH = 720;

  constructor(scene: Phaser.Scene, callbacks: HudCallbacks) {
    this.scene = scene;
    this.cb = callbacks;

    this.root = scene.add.container(0, 0).setDepth(100);

    // --- TOP HUD ---
    this.topGroup = scene.add.container(0, 0);
    this.topPlate = scene.add
      .rectangle(0, 0, 820, 56, 0x0f2230, 0.9)
      .setStrokeStyle(2, 0xf27a61, 0.85);

    this.hydLabel = scene.add.text(0, 0, 'HYDRATION', {
      fontFamily: 'Varela Round, sans-serif',
      fontSize: '11px',
      color: '#7bf1e6',
    });
    this.hydVal = scene.add.text(0, 0, '85%', {
      fontFamily: 'Lilita One, sans-serif',
      fontSize: '15px',
      color: '#ffffff',
    });
    this.hydBarBg = scene.add.rectangle(0, 0, 120, 10, 0x163847).setOrigin(0, 0.5);
    this.hydFill = scene.add.rectangle(0, 0, 100, 10, 0x2ec4b6).setOrigin(0, 0.5);

    this.purLabel = scene.add.text(0, 0, 'BLOOD PURITY', {
      fontFamily: 'Varela Round, sans-serif',
      fontSize: '11px',
      color: '#ff9e85',
    });
    this.purVal = scene.add.text(0, 0, '100%', {
      fontFamily: 'Lilita One, sans-serif',
      fontSize: '15px',
      color: '#ffffff',
    });
    this.purBarBg = scene.add.rectangle(0, 0, 120, 10, 0x3b1c26).setOrigin(0, 0.5);
    this.purFill = scene.add.rectangle(0, 0, 120, 10, 0xff785a).setOrigin(0, 0.5);

    this.nutIcon = scene.add.image(0, 0, 'molecules', 0).setDisplaySize(48, 48);
    this.nutVal = scene.add.text(0, 0, '0 RECLAIMED', {
      fontFamily: 'Varela Round, sans-serif',
      fontSize: '12px',
      color: '#ffd166',
    });
    this.scoreVal = scene.add.text(0, 0, 'SCORE 0', {
      fontFamily: 'Lilita One, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
    });

    this.waveVal = scene.add.text(0, 0, 'W1/5 • 32°C', {
      fontFamily: 'Lilita One, sans-serif',
      fontSize: '15px',
      color: '#ffe3a3',
    });
    this.waveBarBg = scene.add.rectangle(0, 0, 110, 8, 0x1a3545).setOrigin(0, 0.5);
    this.waveFill = scene.add.rectangle(0, 0, 10, 8, 0xffd166).setOrigin(0, 0.5);

    this.topGroup.add([
      this.topPlate,
      this.hydLabel,
      this.hydVal,
      this.hydBarBg,
      this.hydFill,
      this.purLabel,
      this.purVal,
      this.purBarBg,
      this.purFill,
      this.nutIcon,
      this.nutVal,
      this.scoreVal,
      this.waveVal,
      this.waveBarBg,
      this.waveFill,
    ]);

    // Mute button (always accessible top-right)
    this.muteBtn = scene.add.container(0, 0);
    this.muteBg = scene.add
      .rectangle(0, 0, 46, 46, 0x132b3c, 0.92)
      .setStrokeStyle(2, 0x7bf1e6, 0.75)
      .setInteractive({ useHandCursor: true });
    this.muteTxt = scene.add
      .text(0, 0, 'SFX', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '13px',
        color: '#7bf1e6',
      })
      .setOrigin(0.5);
    this.muteBtn.add([this.muteBg, this.muteTxt]);
    this.muteBg.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.cb.onToggleMute();
    });

    // --- ALERT BANNER ---
    this.bannerGroup = scene.add.container(0, 0).setVisible(false);
    this.bannerBg = scene.add
      .rectangle(0, 0, 440, 36, 0x3b1224, 0.94)
      .setStrokeStyle(2, 0xffd166, 0.95);
    this.bannerTxt = scene.add
      .text(0, 0, '', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '17px',
        color: '#fff6d6',
      })
      .setOrigin(0.5);
    this.bannerGroup.add([this.bannerBg, this.bannerTxt]);

    // --- TUTORIAL CUE ---
    this.cueGroup = scene.add.container(0, 0).setVisible(false);
    this.cueBg = scene.add
      .rectangle(0, 0, 520, 30, 0x102736, 0.85)
      .setStrokeStyle(1.5, 0x2ec4b6, 0.7);
    this.cueTxt = scene.add
      .text(0, 0, 'Tap/Drag pumps or gold nutrients • Tap ADH to reclaim water!', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '13px',
        color: '#e6f9f7',
      })
      .setOrigin(0.5);
    this.cueGroup.add([this.cueBg, this.cueTxt]);

    // --- BOTTOM ACTION DOCK ---
    this.dockGroup = scene.add.container(0, 0);
    const powerupDefs: { kind: PowerupKind; frame: number; title: string; key: string }[] = [
      { kind: 'turbo', frame: 0, title: 'TURBO', key: '1' },
      { kind: 'magnet', frame: 1, title: 'MAGNET', key: '2' },
      { kind: 'autoinjector', frame: 2, title: 'AUTO-ADH', key: '3' },
    ];

    for (const def of powerupDefs) {
      const c = scene.add.container(0, 0);
      const bg = scene.add
        .rectangle(0, 0, 126, 54, 0x132c3d, 0.92)
        .setStrokeStyle(2, 0xf27a61, 0.85)
        .setInteractive({ useHandCursor: true });
      const icon = scene.add.image(-38, 0, 'powerups', def.frame).setDisplaySize(66, 66);
      const label = scene.add
        .text(-14, -9, def.title, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '14px',
          color: '#fff3e2',
        })
        .setOrigin(0, 0.5);
      const badge = scene.add
        .text(-14, 10, `x1 [${def.key}]`, {
          fontFamily: 'Varela Round, sans-serif',
          fontSize: '12px',
          color: '#ffd166',
        })
        .setOrigin(0, 0.5);
      const activeBar = scene.add.rectangle(-60, 24, 0, 4, 0x7bf1e6).setOrigin(0, 0.5);
      c.add([bg, icon, label, badge, activeBar]);
      bg.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.cb.onUsePowerup(def.kind);
      });
      this.dockGroup.add(c);
      this.powerupBtns.push({ kind: def.kind, container: c, bg, icon, label, badge, activeBar });
    }

    // ADH Hormone Button
    this.adhBtn = scene.add.container(0, 0);
    this.adhBg = scene.add
      .rectangle(0, 0, 186, 56, 0x104c56, 0.96)
      .setStrokeStyle(2.5, 0x7bf1e6, 0.95)
      .setInteractive({ useHandCursor: true });
    this.adhLabel = scene.add
      .text(0, -11, 'INJECT ADH [SPACE]', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '15px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.adhBarBg = scene.add.rectangle(-76, 11, 116, 11, 0x0a2933).setOrigin(0, 0.5);
    this.adhFill = scene.add.rectangle(-76, 11, 116, 11, 0x4ef2e6).setOrigin(0, 0.5);
    this.adhPct = scene.add
      .text(46, 11, '100%', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '12px',
        color: '#b9fff8',
      })
      .setOrigin(0, 0.5);
    this.adhBtn.add([this.adhBg, this.adhLabel, this.adhBarBg, this.adhFill, this.adhPct]);
    this.adhBg.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.cb.onTriggerAdh();
    });
    this.dockGroup.add(this.adhBtn);

    // --- TITLE OVERLAY ---
    this.titleGroup = scene.add.container(0, 0);
    this.titleDim = scene.add.rectangle(0, 0, 1280, 720, 0x091620, 0.55).setInteractive();
    this.titleCard = this.buildTitleCard();
    this.titleGroup.add([this.titleDim, this.titleCard]);

    // --- SUMMARY OVERLAY ---
    this.summaryGroup = scene.add.container(0, 0).setVisible(false);
    this.summaryDim = scene.add.rectangle(0, 0, 1280, 720, 0x091620, 0.68).setInteractive();
    this.summaryCard = this.buildSummaryCard();
    this.summaryGroup.add([this.summaryDim, this.summaryCard]);

    this.root.add([
      this.topGroup,
      this.bannerGroup,
      this.cueGroup,
      this.dockGroup,
      this.muteBtn,
      this.titleGroup,
      this.summaryGroup,
    ]);
    this.root.setScrollFactor(0, 0, true);
  }

  private buildTitleCard(): Phaser.GameObjects.Container {
    const c = this.scene.add.container(0, 0);
    const panel = this.scene.add
      .rectangle(0, 0, 620, 355, 0x102433, 0.94)
      .setStrokeStyle(3, 0xf27a61, 0.95);
    const accent = this.scene.add.rectangle(0, -173, 560, 5, 0xffd166, 0.95);

    const badge = this.scene.add
      .text(0, -142, 'KIDNEY FILTRATION PLANT • DESERT HIKE', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '13px',
        color: '#7bf1e6',
      })
      .setOrigin(0.5);

    const title = this.scene.add
      .text(0, -104, 'NEPHRON FLOW QUEST', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '44px',
        color: '#ffd166',
        stroke: '#24141d',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const desc = this.scene.add
      .text(
        0,
        -56,
        'Reclaim vital nutrients & water during a hot desert hike while flushing toxic urea!',
        {
          fontFamily: 'Varela Round, sans-serif',
          fontSize: '14px',
          color: '#f7e7db',
          align: 'center',
          wordWrap: { width: 540 },
        }
      )
      .setOrigin(0.5);

    // 4-molecule visual legend
    const legendItems = [
      { frame: 0, name: 'Glucose', tip: 'Reclaim (Pump)', color: '#ffd166' },
      { frame: 1, name: 'Amino Acid', tip: 'Reclaim (Pump)', color: '#ffab66' },
      { frame: 2, name: 'Water H₂O', tip: 'Save via ADH', color: '#7bf1e6' },
      { frame: 3, name: 'Toxic Urea', tip: 'Flush Out!', color: '#e879c8' },
    ];
    const legendNodes: Phaser.GameObjects.GameObject[] = [];
    legendItems.forEach((item, idx) => {
      const lx = -210 + idx * 140;
      const ly = 16;
      const box = this.scene.add
        .rectangle(lx, ly, 128, 94, 0x163447, 0.92)
        .setStrokeStyle(1.5, 0x2ec4b6, 0.45);
      const img = this.scene.add.image(lx, ly - 24, 'molecules', item.frame).setDisplaySize(64, 64);
      const nm = this.scene.add
        .text(lx, ly + 17, item.name, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '14px',
          color: item.color,
        })
        .setOrigin(0.5);
      const tp = this.scene.add
        .text(lx, ly + 34, item.tip, {
          fontFamily: 'Varela Round, sans-serif',
          fontSize: '11px',
          color: '#d9eff2',
        })
        .setOrigin(0.5);
      legendNodes.push(box, img, nm, tp);
    });

    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;
    const ctrlLine = this.scene.add
      .text(
        0,
        82,
        isTouch
          ? 'Tap pumps to shield acid • Tap leaky valves to seal • Tap ADH for water'
          : 'Click/Drag pumps & nutrients • Click leaky valves to seal • SPACE for ADH',
        {
          fontFamily: 'Varela Round, sans-serif',
          fontSize: '12.5px',
          color: '#b7dce0',
        }
      )
      .setOrigin(0.5);

    this.startBtnBg = this.scene.add
      .rectangle(0, 134, 240, 52, 0xf27a61, 1)
      .setStrokeStyle(3, 0xffd166, 1)
      .setInteractive({ useHandCursor: true });
    const startTxt = this.scene.add
      .text(0, 134, 'START HIKE', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        stroke: '#3a161d',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.startBtnBg.on('pointerover', () => this.startBtnBg.setFillStyle(0xff8e72));
    this.startBtnBg.on('pointerout', () => this.startBtnBg.setFillStyle(0xf27a61));
    this.startBtnBg.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.cb.onStart();
    });

    c.add([panel, accent, badge, title, desc, ...legendNodes, ctrlLine, this.startBtnBg, startTxt]);
    return c;
  }

  private buildSummaryCard(): Phaser.GameObjects.Container {
    const c = this.scene.add.container(0, 0);
    const panel = this.scene.add
      .rectangle(0, 0, 520, 310, 0x102433, 0.96)
      .setStrokeStyle(3, 0x7bf1e6, 0.95);

    this.summaryTitle = this.scene.add
      .text(0, -108, 'HOMEOSTASIS RESTORED!', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '34px',
        color: '#ffd166',
        stroke: '#24141d',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.summarySub = this.scene.add
      .text(0, -68, 'All 5 Desert Hike waves completed!', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '15px',
        color: '#7bf1e6',
      })
      .setOrigin(0.5);

    this.summaryStats = this.scene.add
      .text(0, 8, '', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '16px',
        color: '#f5ece4',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    this.restartBtnBg = this.scene.add
      .rectangle(0, 108, 224, 50, 0x2ec4b6, 1)
      .setStrokeStyle(3, 0xffd166, 1)
      .setInteractive({ useHandCursor: true });
    const restartTxt = this.scene.add
      .text(0, 108, 'PLAY AGAIN', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '24px',
        color: '#0b2530',
      })
      .setOrigin(0.5);

    this.restartBtnBg.on('pointerover', () => this.restartBtnBg.setFillStyle(0x52dfd2));
    this.restartBtnBg.on('pointerout', () => this.restartBtnBg.setFillStyle(0x2ec4b6));
    this.restartBtnBg.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.cb.onRestart();
    });

    c.add([panel, this.summaryTitle, this.summarySub, this.summaryStats, this.restartBtnBg, restartTxt]);
    return c;
  }

  public getRoot(): Phaser.GameObjects.Container {
    return this.root;
  }

  public showBanner(message: string, colorHex = 0x3b1224, borderHex = 0xffd166, durationSec = 3.2): void {
    this.bannerTxt.setText(message);
    const w = Math.max(320, Math.min(this.lastW - 40, this.bannerTxt.width + 44));
    this.bannerBg.setSize(w, 34).setFillStyle(colorHex, 0.94).setStrokeStyle(2, borderHex, 0.95);
    this.bannerGroup.setVisible(true);
    this.bannerTimer = durationSec;
  }

  public showCue(visible: boolean, text?: string): void {
    if (text) {
      this.cueTxt.setText(text);
      const w = Math.min(this.lastW - 40, this.cueTxt.width + 32);
      this.cueBg.setSize(w, 28);
    }
    this.cueGroup.setVisible(visible);
  }

  public layout(width: number, height: number): void {
    this.lastW = width;
    this.lastH = height;

    const compact = width < 860 || height < 450;
    const hudScale = compact ? Math.min(1, (width - 96) / 760) : 1;

    // Top HUD centered, shifted slightly right on compact phones to clear host top-left Play menu
    const topPlateW = Math.min(width - (compact ? 116 : 124), 780);
    const topCenterX = compact ? width * 0.5 + 8 : width * 0.5 - 12;
    const topY = compact ? 30 : 38;

    this.topGroup.setPosition(topCenterX, topY);
    this.topGroup.setScale(hudScale);

    const plateW = Math.max(660, topPlateW / hudScale);
    this.topPlate.setSize(plateW, 54);

    // 4 clean columns inside topPlate
    const leftEdge = -plateW / 2 + 18;
    const colW = (plateW - 36) / 4;

    // Col 0: Hydration
    const c0 = leftEdge;
    this.hydLabel.setPosition(c0, -18);
    this.hydVal.setPosition(c0 + colW - 48, -20);
    this.hydBarBg.setPosition(c0, 8).setSize(colW - 18, 10);
    this.hydFill.setPosition(c0, 8);

    // Col 1: Purity
    const c1 = leftEdge + colW;
    this.purLabel.setPosition(c1, -18);
    this.purVal.setPosition(c1 + colW - 54, -20);
    this.purBarBg.setPosition(c1, 8).setSize(colW - 18, 10);
    this.purFill.setPosition(c1, 8);

    // Col 2: Nutrients & Score
    const c2 = leftEdge + colW * 2 + 6;
    this.nutIcon.setPosition(c2 + 12, 0);
    this.scoreVal.setPosition(c2 + 30, -18);
    this.nutVal.setPosition(c2 + 30, 3);

    // Col 3: Wave & Temp
    const c3 = leftEdge + colW * 3 + 4;
    this.waveVal.setPosition(c3, -18);
    this.waveBarBg.setPosition(c3, 8).setSize(colW - 18, 8);
    this.waveFill.setPosition(c3, 8);

    // Mute button top-right
    this.muteBtn.setPosition(width - 34, topY);
    this.muteBtn.setScale(compact ? 0.88 : 1);

    // Alert Banner below top bar
    this.bannerGroup.setPosition(width / 2, topY + (compact ? 42 : 50));
    this.bannerGroup.setScale(compact ? 0.85 : 1);

    // Micro-cue just above bottom dock
    this.cueGroup.setPosition(width / 2, height - (compact ? 74 : 92));
    this.cueGroup.setScale(compact ? 0.82 : 1);

    // Bottom Action Dock
    const dockScale = compact ? Math.min(0.88, (width - 28) / 620) : 1;
    this.dockGroup.setPosition(width / 2, height - (compact ? 34 : 42));
    this.dockGroup.setScale(dockScale);

    // Layout 3 powerups + ADH button horizontally in dock
    const totalDockW = 3 * 134 + 196;
    const startX = -totalDockW / 2;
    this.powerupBtns.forEach((btn, i) => {
      btn.container.setPosition(startX + 63 + i * 134, 0);
    });
    this.adhBtn.setPosition(startX + 3 * 134 + 98, 0);

    // Title & Summary Overlays
    this.titleDim.setPosition(width / 2, height / 2).setSize(width, height);
    const cardScale = Math.min(1, (width - 36) / 640, (height - 32) / 380);
    this.titleCard.setPosition(width / 2, height / 2).setScale(cardScale);

    this.summaryDim.setPosition(width / 2, height / 2).setSize(width, height);
    const sumScale = Math.min(1, (width - 36) / 540, (height - 32) / 340);
    this.summaryCard.setPosition(width / 2, height / 2).setScale(sumScale);
  }

  public update(data: HudUpdateData, dt: number): void {
    const isPlaying = data.screen === 'playing';
    this.topGroup.setVisible(isPlaying);
    this.dockGroup.setVisible(isPlaying);
    this.titleGroup.setVisible(data.screen === 'title');
    this.summaryGroup.setVisible(data.screen === 'gameover' || data.screen === 'victory');

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerGroup.setVisible(false);
      }
    }
    if (!isPlaying) {
      this.bannerGroup.setVisible(false);
      this.cueGroup.setVisible(false);
    }

    // Mute button appearance
    this.muteTxt.setText(data.muted ? 'OFF' : 'SFX');
    this.muteTxt.setColor(data.muted ? '#ff8b8b' : '#7bf1e6');
    this.muteBg.setStrokeStyle(2, data.muted ? 0xff785a : 0x7bf1e6, 0.8);

    // Top HUD meters
    const hydPct = Math.round(Phaser.Math.Clamp(data.hydration, 0, 100));
    this.hydVal.setText(`${hydPct}%`);
    this.hydFill.width = (this.hydBarBg.width * hydPct) / 100;
    this.hydFill.setFillStyle(hydPct < 30 ? 0xff5a5f : data.isHeatwave ? 0x52f2e8 : 0x2ec4b6);

    const purPct = Math.round(Phaser.Math.Clamp(data.purity, 0, 100));
    this.purVal.setText(`${purPct}%`);
    this.purFill.width = (this.purBarBg.width * purPct) / 100;
    this.purFill.setFillStyle(purPct < 35 ? 0xd946ef : 0xff785a);

    this.scoreVal.setText(`SCORE ${data.score}`);
    this.nutVal.setText(`${data.nutrientsReclaimed} RECLAIMED`);

    this.waveVal.setText(`W${data.wave}/${data.maxWaves} • ${data.tempC}°C`);
    this.waveFill.width = this.waveBarBg.width * Phaser.Math.Clamp(data.waveProgress, 0, 1);

    // Power-up buttons
    const keys: Record<PowerupKind, string> = { turbo: '1', magnet: '2', autoinjector: '3' };
    const maxDur: Record<PowerupKind, number> = { turbo: 6, magnet: 6, autoinjector: 10 };
    for (const btn of this.powerupBtns) {
      const charges = data.charges[btn.kind];
      const active = data.activeTimers[btn.kind];
      btn.badge.setText(active > 0 ? `${active.toFixed(1)}s ACTIVE` : `x${charges} [${keys[btn.kind]}]`);
      btn.badge.setColor(active > 0 ? '#7bf1e6' : charges > 0 ? '#ffd166' : '#7e99a6');
      btn.bg.setFillStyle(active > 0 ? 0x1a545e : charges > 0 ? 0x132c3d : 0x0d1d29, 0.94);
      btn.bg.setStrokeStyle(2, active > 0 ? 0x7bf1e6 : charges > 0 ? 0xf27a61 : 0x395161, 0.9);
      btn.icon.setAlpha(charges > 0 || active > 0 ? 1 : 0.45);
      btn.activeBar.width = active > 0 ? (120 * active) / maxDur[btn.kind] : 0;
    }

    // ADH button
    const adhPct = Math.round(Phaser.Math.Clamp(data.adh, 0, 100));
    this.adhPct.setText(`${adhPct}%`);
    this.adhFill.width = (this.adhBarBg.width * adhPct) / 100;
    if (data.adhActive) {
      this.adhLabel.setText('AQUAPORINS OPEN!');
      this.adhBg.setFillStyle(0x1b7c84, 0.98).setStrokeStyle(3, 0xffd166, 1);
    } else if (adhPct >= 18) {
      this.adhLabel.setText(data.isHeatwave ? 'TAP ADH NOW!' : 'INJECT ADH [SPACE]');
      this.adhBg.setFillStyle(data.isHeatwave ? 0x1d6870 : 0x104c56, 0.96).setStrokeStyle(2.5, 0x7bf1e6, 0.95);
    } else {
      this.adhLabel.setText('RECHARGING ADH...');
      this.adhBg.setFillStyle(0x142b38, 0.9).setStrokeStyle(2, 0x456978, 0.7);
    }

    // Summary screen content
    if (data.screen === 'victory') {
      this.summaryTitle.setText('HOMEOSTASIS RESTORED!').setColor('#ffd166');
      this.summarySub.setText(`Conquered all ${data.maxWaves} Desert Hike Waves!`);
    } else if (data.screen === 'gameover') {
      this.summaryTitle.setText(data.failReason || 'NEPHRON OVERLOAD').setColor('#ff785a');
      this.summarySub.setText(`Reached Wave ${data.wave} • ${data.waveName} (${data.tempC}°C)`);
    }

    if (data.screen === 'victory' || data.screen === 'gameover') {
      this.summaryStats.setText(
        `Final Score: ${data.score}   |   Best Score: ${data.highScore}\n` +
          `Nutrients Reclaimed: ${data.nutrientsReclaimed}   |   Water Saved: ${data.waterReclaimed}\n` +
          `Hydration: ${hydPct}%   |   Blood Purity: ${purPct}%`
      );
    }
  }
}

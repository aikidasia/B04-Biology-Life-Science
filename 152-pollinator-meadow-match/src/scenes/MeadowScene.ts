import Phaser from 'phaser';
import { AudioController } from '../audio';
import { hapticTap, isCoarsePointer, loadProgress, saveProgress } from '../platform';
import {
  DayPhase,
  FlowerRole,
  GALA_BLUEPRINTS,
  GameScreen,
  GameStateSnapshot,
  PestKind,
  POLLINATOR_SPECS,
  PollinatorKind,
  SavedProgress,
  ToolKind,
} from '../types';

interface FlowerEntity {
  id: number;
  slotIndex: number;
  nx: number; // normalized playfield X [0..1]
  ny: number; // normalized playfield Y [0..1]
  x: number;
  y: number;
  species: PollinatorKind;
  role: FlowerRole;
  container: Phaser.GameObjects.Container;
  halo: Phaser.GameObjects.Arc;
  sprite: Phaser.GameObjects.Image;
  rolePillBg: Phaser.GameObjects.Rectangle;
  rolePillText: Phaser.GameObjects.Text;
  glassPane: Phaser.GameObjects.Rectangle;
  glassGlint: Phaser.GameObjects.Line;
  glassTimer: number;
  chillMeter: number; // 0..100; at 100 bloom withers
  chillBarBg: Phaser.GameObjects.Rectangle;
  chillBarFill: Phaser.GameObjects.Rectangle;
  pestAttached: number | null;
  fruitTimer: number;
  isRareFruit: boolean;
  swayPhase: number;
  pollenPulse: number;
}

interface PollinatorEntity {
  id: number;
  kind: PollinatorKind;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  container: Phaser.GameObjects.Container;
  selectRing: Phaser.GameObjects.Arc;
  pollenAura: Phaser.GameObjects.Arc;
  sprite: Phaser.GameObjects.Image;
  pollenBadge: Phaser.GameObjects.Arc;
  carryingPollen: PollinatorKind | null;
  queue: number[]; // flower IDs queued to visit
  state: 'idle' | 'flying' | 'visiting';
  visitTimer: number;
  bobPhase: number;
  active: boolean;
}

interface PestEntity {
  id: number;
  kind: PestKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetFlowerId: number | null;
  sprite: Phaser.GameObjects.Image;
  slowTimer: number;
  confusedTimer: number;
  hp: number;
}

interface LadybugEntity {
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
  targetPestId: number | null;
  life: number;
}

interface ShrubEntity {
  slotIndex: number;
  nx: number;
  ny: number;
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
}

interface TrapEntity {
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  life: number;
}

interface FloatingMote {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  phase: number;
}

interface ToolButtonUI {
  tool: ToolKind;
  label: string;
  hotkey: string;
  bg: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Image | Phaser.GameObjects.Text;
  text: Phaser.GameObjects.Text;
  cdOverlay: Phaser.GameObjects.Rectangle;
  cdText: Phaser.GameObjects.Text;
}

const FLOWER_SLOTS: Array<{ nx: number; ny: number }> = [
  { nx: 0.19, ny: 0.27 },
  { nx: 0.39, ny: 0.24 },
  { nx: 0.61, ny: 0.24 },
  { nx: 0.81, ny: 0.27 },
  { nx: 0.25, ny: 0.54 },
  { nx: 0.50, ny: 0.49 },
  { nx: 0.75, ny: 0.54 },
  { nx: 0.36, ny: 0.78 },
  { nx: 0.64, ny: 0.78 },
];

const SHRUB_SLOTS: Array<{ nx: number; ny: number }> = [
  { nx: 0.06, ny: 0.28 },
  { nx: 0.06, ny: 0.55 },
  { nx: 0.06, ny: 0.79 },
  { nx: 0.94, ny: 0.28 },
  { nx: 0.94, ny: 0.55 },
  { nx: 0.94, ny: 0.79 },
];

const DAY_DURATION = 78; // seconds per full Day -> Dusk -> Night cycle

export class MeadowScene extends Phaser.Scene {
  private audio!: AudioController;
  private saved: SavedProgress = { bestScore: 0, totalRibbons: 0, highestDay: 1, muted: false };

  // World & layout
  private bgImage!: Phaser.GameObjects.Image;
  private lightingOverlay!: Phaser.GameObjects.Rectangle;
  private lanternGlowGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private dragPathGfx!: Phaser.GameObjects.Graphics;
  private shrubHintGfx!: Phaser.GameObjects.Graphics;
  private playRect = new Phaser.Geom.Rectangle(0, 0, 1280, 720);
  private spriteScale = 0.32;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private score = 0;
  private lives = 5;
  private day = 1;
  private dayClock = 0;
  private phase: DayPhase = 'day';
  private fruits = 0;
  private rareFruits = 0;
  private ribbons = 0;
  private dayFruits = 0;
  private dayRareFruits = 0;
  private dayGoal = 7;
  private combo = 0;
  private activeTool: ToolKind = 'guide';
  private unlockedBlueprints = new Set<string>();

  // Weather & nocturnal salvage
  private stormWarning = false;
  private stormActive = false;
  private stormTimer = 0;
  private stormCooldown = 26;
  private nocturnalCalledEarly = false;
  private rainDrops: Array<{ x: number; y: number; len: number; speed: number }> = [];

  // Entities
  private nextId = 1;
  private flowers: FlowerEntity[] = [];
  private pollinators: PollinatorEntity[] = [];
  private pests: PestEntity[] = [];
  private ladybugs: LadybugEntity[] = [];
  private shrubs: ShrubEntity[] = [];
  private traps: TrapEntity[] = [];
  private motes: FloatingMote[] = [];
  private pestSpawnTimer = 11;

  // Interaction
  private selectedPollinatorId: number | null = null;
  private draggingPollinatorId: number | null = null;
  private dragWaypoints: number[] = [];
  private pointerX = 640;
  private pointerY = 360;
  private toolCooldowns: Record<ToolKind, number> = {
    guide: 0,
    glass: 0,
    shrub: 0,
    ladybug: 0,
    trap: 0,
    smokehorn: 0,
  };

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private topLeftPlate!: Phaser.GameObjects.Rectangle;
  private phaseText!: Phaser.GameObjects.Text;
  private phaseBarBg!: Phaser.GameObjects.Rectangle;
  private phaseBarFill!: Phaser.GameObjects.Rectangle;
  private livesText!: Phaser.GameObjects.Text;
  private topRightPlate!: Phaser.GameObjects.Rectangle;
  private statsText!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Rectangle;
  private muteBtnText!: Phaser.GameObjects.Text;
  private bannerBg!: Phaser.GameObjects.Rectangle;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerTimer = 0;
  private lanternBtnContainer!: Phaser.GameObjects.Container;
  private lanternBtnBg!: Phaser.GameObjects.Rectangle;
  private lanternBtnText!: Phaser.GameObjects.Text;
  private dockBg!: Phaser.GameObjects.Rectangle;
  private toolButtons: ToolButtonUI[] = [];

  // Overlays
  private titleOverlay?: Phaser.GameObjects.Container;
  private modalOverlay?: Phaser.GameObjects.Container;

  // Resize handler reference
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  // Gamepad cursor
  private gamepadCursor?: Phaser.GameObjects.Arc;
  private gpX = 640;
  private gpY = 360;
  private gpButtonPrev = false;

  constructor() {
    super('MeadowScene');
  }

  public create(): void {
    this.resetAllState();

    this.audio = new AudioController(this, this.saved.muted);
    loadProgress().then((p) => {
      this.saved = p;
      this.audio.setMuted(p.muted);
      this.updateMuteLabel();
    });

    const { width, height } = this.scale;

    // 1. Background & atmosphere layers
    this.bgImage = this.add.image(width / 2, height / 2, 'bg_meadow').setDepth(0);
    this.lightingOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x0b1530, 0)
      .setDepth(40);
    this.lanternGlowGfx = this.add.graphics().setDepth(41);
    this.shrubHintGfx = this.add.graphics().setDepth(5);
    this.dragPathGfx = this.add.graphics().setDepth(35);
    this.weatherGfx = this.add.graphics().setDepth(45);

    // Ambient floating golden pollen motes
    for (let i = 0; i < 24; i++) {
      const m = this.add
        .image(Phaser.Math.Between(0, width), Phaser.Math.Between(0, height), 'pollen_mote')
        .setDepth(38)
        .setAlpha(Phaser.Math.FloatBetween(0.25, 0.7))
        .setScale(Phaser.Math.FloatBetween(0.45, 1.05));
      this.motes.push({
        sprite: m,
        vx: Phaser.Math.FloatBetween(-10, 14),
        vy: Phaser.Math.FloatBetween(-12, -3),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // Rain pool
    for (let i = 0; i < 65; i++) {
      this.rainDrops.push({
        x: Math.random() * width,
        y: Math.random() * height,
        len: 14 + Math.random() * 14,
        speed: 360 + Math.random() * 200,
      });
    }

    // 2. Build HUD & Title Screen
    this.buildHUD();
    this.updateLayout(width, height);
    this.populateLiveMeadow(true);
    this.buildTitleOverlay();

    // 3. Input & Keyboard
    this.bindInputs();

    // 4. Resize listener
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.audio?.destroy();
    });

    // 5. Expose window.game handle for deterministic testing
    window.game = {
      state: this.getStateSnapshot(),
      sim: (seconds: number) => this.simulateDeterministic(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => this.startNewRun(),
      setTool: (tool: ToolKind) => this.selectTool(tool),
    };
  }

  private resetAllState(): void {
    this.screen = 'title';
    this.paused = false;
    this.score = 0;
    this.lives = 5;
    this.day = 1;
    this.dayClock = 0;
    this.phase = 'day';
    this.fruits = 0;
    this.rareFruits = 0;
    this.ribbons = 0;
    this.dayFruits = 0;
    this.dayRareFruits = 0;
    this.dayGoal = 7;
    this.combo = 0;
    this.activeTool = 'guide';
    this.unlockedBlueprints.clear();
    this.stormWarning = false;
    this.stormActive = false;
    this.stormTimer = 0;
    this.stormCooldown = 26;
    this.nocturnalCalledEarly = false;
    this.nextId = 1;
    this.flowers = [];
    this.pollinators = [];
    this.pests = [];
    this.ladybugs = [];
    this.shrubs = [];
    this.traps = [];
    this.motes = [];
    this.rainDrops = [];
    this.pestSpawnTimer = 11;
    this.selectedPollinatorId = null;
    this.draggingPollinatorId = null;
    this.dragWaypoints = [];
    this.toolButtons = [];
    this.toolCooldowns = {
      guide: 0,
      glass: 0,
      shrub: 0,
      ladybug: 0,
      trap: 0,
      smokehorn: 0,
    };
  }

  private buildHUD(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(70);

    // Top-left plate: Day / Phase + Progress Bar + Vitality
    this.topLeftPlate = this.add
      .rectangle(0, 0, 290, 62, 0x203523, 0.88)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xd4b36a);
    this.phaseText = this.add.text(0, 0, 'Day 1 · Sunlit Day', {
      fontFamily: 'Spectral, serif',
      fontSize: '18px',
      color: '#fdf5dc',
    });
    this.phaseBarBg = this.add.rectangle(0, 0, 150, 8, 0x132015).setOrigin(0, 0.5);
    this.phaseBarFill = this.add.rectangle(0, 0, 20, 8, 0xf6c445).setOrigin(0, 0.5);
    this.livesText = this.add.text(0, 0, 'Vitality: 5/5', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#a7e8a1',
    });

    // Top-right plate: Fruits, Ribbons, Score, Mute
    this.topRightPlate = this.add
      .rectangle(0, 0, 310, 56, 0x203523, 0.88)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xd4b36a);
    this.statsText = this.add
      .text(0, 0, 'Fruit 0/7  ·  Ribbons 0  ·  0 pts', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#fdf5dc',
      })
      .setOrigin(1, 0.5);

    this.muteBtnBg = this.add
      .rectangle(0, 0, 44, 44, 0x2f4b33, 0.95)
      .setStrokeStyle(2, 0xd4b36a)
      .setInteractive({ useHandCursor: true });
    this.muteBtnText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#fdf5dc',
      })
      .setOrigin(0.5);
    this.muteBtnBg.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.saved.muted = muted;
      void saveProgress(this.saved);
      this.updateMuteLabel();
    });

    // Contextual tip / storm banner
    this.bannerBg = this.add
      .rectangle(0, 0, 460, 34, 0x243b28, 0.92)
      .setStrokeStyle(1.5, 0xf6c445)
      .setVisible(false);
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff7de',
      })
      .setOrigin(0.5)
      .setVisible(false);

    // Early Nocturnal Salvage Lantern button (shown during Dusk or Storm Warning)
    this.lanternBtnContainer = this.add.container(0, 0).setVisible(false);
    this.lanternBtnBg = this.add
      .rectangle(0, 0, 174, 42, 0x3b2f5c, 0.95)
      .setStrokeStyle(2, 0xf6d575)
      .setInteractive({ useHandCursor: true });
    this.lanternBtnText = this.add
      .text(0, 0, 'Call Night Moths', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff3c4',
      })
      .setOrigin(0.5);
    this.lanternBtnContainer.add([this.lanternBtnBg, this.lanternBtnText]);
    this.lanternBtnBg.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.callNocturnalEarly();
    });

    // Bottom Botanical Tool Dock
    this.dockBg = this.add
      .rectangle(0, 0, 560, 66, 0x223624, 0.92)
      .setStrokeStyle(2, 0xd4b36a);

    this.hudContainer.add([
      this.topLeftPlate,
      this.phaseText,
      this.phaseBarBg,
      this.phaseBarFill,
      this.livesText,
      this.topRightPlate,
      this.statsText,
      this.muteBtnBg,
      this.muteBtnText,
      this.bannerBg,
      this.bannerText,
      this.lanternBtnContainer,
      this.dockBg,
    ]);

    const toolDefs: Array<{ tool: ToolKind; label: string; hotkey: string; sprite?: string; glyph?: string }> = [
      { tool: 'guide', label: 'Guide', hotkey: '1', sprite: 'bee' },
      { tool: 'glass', label: 'Glass', hotkey: '2', glyph: '[]' },
      { tool: 'shrub', label: 'Shrub', hotkey: '3', sprite: 'shrub' },
      { tool: 'ladybug', label: 'Ladybug', hotkey: '4', sprite: 'ladybug' },
      { tool: 'trap', label: 'Trap', hotkey: '5', sprite: 'amber_trap' },
      { tool: 'smokehorn', label: 'Smoke', hotkey: '6', glyph: '~~' },
    ];

    for (const def of toolDefs) {
      const bg = this.add
        .rectangle(0, 0, 82, 52, 0x314e35, 0.95)
        .setStrokeStyle(2, 0x8ea987)
        .setInteractive({ useHandCursor: true });

      let icon: Phaser.GameObjects.Image | Phaser.GameObjects.Text;
      if (def.sprite) {
        icon = this.add.image(0, 0, def.sprite).setDisplaySize(28, 28);
      } else {
        icon = this.add
          .text(0, 0, def.glyph ?? '*', {
            fontFamily: 'Spectral, serif',
            fontSize: '18px',
            color: def.tool === 'glass' ? '#bfe8ff' : '#d8f5d6',
          })
          .setOrigin(0.5);
      }

      const text = this.add
        .text(0, 0, def.label, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#fdf5dc',
        })
        .setOrigin(0.5);

      const cdOverlay = this.add
        .rectangle(0, 0, 82, 52, 0x0e1910, 0.65)
        .setVisible(false);
      const cdText = this.add
        .text(0, 0, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '15px',
          color: '#ffe38a',
        })
        .setOrigin(0.5)
        .setVisible(false);

      bg.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        this.audio.unlockAndStartBgm();
        this.selectTool(def.tool);
      });

      this.hudContainer.add([bg, icon, text, cdOverlay, cdText]);
      this.toolButtons.push({
        tool: def.tool,
        label: def.label,
        hotkey: def.hotkey,
        bg,
        icon,
        text,
        cdOverlay,
        cdText,
      });
    }

    this.hudContainer.setScrollFactor(0, 0, true);
    this.hudContainer.setVisible(false);
    this.refreshToolButtons();
  }

  private buildTitleOverlay(): void {
    if (this.titleOverlay) {
      this.titleOverlay.destroy();
    }
    const { width, height } = this.scale;
    const compact = height < 480 || width < 680;

    const c = this.add.container(width / 2, height / 2).setDepth(90);

    const cardW = Math.min(620, width - 28);
    const cardH = compact ? Math.min(330, height - 24) : Math.min(440, height - 48);

    const backdrop = this.add.rectangle(0, 0, width, height, 0x102014, 0.42);
    const card = this.add
      .rectangle(0, 0, cardW, cardH, 0x213624, 0.94)
      .setStrokeStyle(3, 0xe4c16f);
    const innerBorder = this.add
      .rectangle(0, 0, cardW - 14, cardH - 14, 0x213624, 0)
      .setStrokeStyle(1, 0x7ea477, 0.65);

    const titleY = -cardH / 2 + (compact ? 38 : 54);
    const title = this.add
      .text(0, titleY, 'Pollinator Meadow Match', {
        fontFamily: 'Spectral, serif',
        fontSize: compact ? '28px' : '40px',
        color: '#fff3cf',
        stroke: '#162417',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(
        0,
        titleY + (compact ? 34 : 44),
        isCoarsePointer()
          ? 'Drag pollinators from ANTHER to STIGMA to grow Spring Gala fruit!'
          : 'Drag or tap pollinators from ANTHER to STIGMA to grow Spring Gala fruit!',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '13px' : '15px',
          color: '#cfe8c8',
          align: 'center',
          wordWrap: { width: cardW - 44 },
        }
      )
      .setOrigin(0.5);

    c.add([backdrop, card, innerBorder, title, sub]);

    // 4-pollinator visual botanical legend
    const legendItems: Array<{ kind: PollinatorKind; caption: string }> = [
      { kind: 'bee', caption: 'Day · Yellow Cup' },
      { kind: 'hummingbird', caption: 'Day · Red Tube' },
      { kind: 'moth', caption: 'Dusk/Night · Pale Star' },
      { kind: 'bat', caption: 'Night · Large Bell' },
    ];
    const rowY = compact ? 8 : 16;
    const colStep = (cardW - 48) / 4;
    legendItems.forEach((item, idx) => {
      const lx = -((cardW - 48) / 2) + colStep * (idx + 0.5);
      const spec = POLLINATOR_SPECS[item.kind];
      const pill = this.add
        .rectangle(lx, rowY, colStep - 10, compact ? 92 : 114, 0x2b452f, 0.9)
        .setStrokeStyle(1.5, spec.accentColor, 0.75);
      const pIcon = this.add
        .image(lx - 18, rowY - (compact ? 14 : 18), spec.spriteKey)
        .setDisplaySize(compact ? 36 : 46, compact ? 36 : 46);
      const fIcon = this.add
        .image(lx + 18, rowY - (compact ? 14 : 18), spec.flowerKey)
        .setDisplaySize(compact ? 36 : 46, compact ? 36 : 46);
      const nameTxt = this.add
        .text(lx, rowY + (compact ? 16 : 20), spec.label, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '13px',
          color: '#fff4d4',
        })
        .setOrigin(0.5);
      const capTxt = this.add
        .text(lx, rowY + (compact ? 33 : 39), item.caption, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '11px',
          color: '#bcd9b6',
        })
        .setOrigin(0.5);
      c.add([pill, pIcon, fIcon, nameTxt, capTxt]);
    });

    // Primary Start Button
    const btnY = cardH / 2 - (compact ? 44 : 62);
    const startBtn = this.add
      .rectangle(0, btnY, 236, compact ? 48 : 54, 0xe8b43c, 1)
      .setStrokeStyle(3, 0xfff3c4)
      .setInteractive({ useHandCursor: true });
    const startLabel = this.add
      .text(0, btnY, 'Start Gardening', {
        fontFamily: 'Spectral, serif',
        fontSize: compact ? '21px' : '24px',
        color: '#20321c',
      })
      .setOrigin(0.5);

    startBtn.on('pointerover', () => startBtn.setFillStyle(0xf5c851));
    startBtn.on('pointerout', () => startBtn.setFillStyle(0xe8b43c));
    startBtn.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.startNewRun();
    });

    // Also allow tapping anywhere on the backdrop to start on touch devices
    backdrop.setInteractive().on('pointerdown', () => {
      if (this.screen === 'title') {
        this.startNewRun();
      }
    });

    c.add([startBtn, startLabel]);
    this.titleOverlay = c;
  }

  private buildSummaryOrGameOverOverlay(isGameOver: boolean): void {
    if (this.modalOverlay) {
      this.modalOverlay.destroy();
    }
    const { width, height } = this.scale;
    const compact = height < 480 || width < 680;
    const cardW = Math.min(520, width - 28);
    const cardH = compact ? Math.min(320, height - 24) : Math.min(390, height - 48);

    const c = this.add.container(width / 2, height / 2).setDepth(95);
    const backdrop = this.add.rectangle(0, 0, width, height, 0x0b160e, 0.62).setInteractive();
    const card = this.add
      .rectangle(0, 0, cardW, cardH, 0x213624, 0.96)
      .setStrokeStyle(3, 0xe4c16f);

    const heading = isGameOver
      ? 'Orchard Resting for Tonight'
      : `Day ${this.day} Spring Bloom Gala!`;

    const title = this.add
      .text(0, -cardH / 2 + (compact ? 36 : 48), heading, {
        fontFamily: 'Spectral, serif',
        fontSize: compact ? '26px' : '32px',
        color: '#fff3cf',
      })
      .setOrigin(0.5);

    const summaryLines = isGameOver
      ? [
          `Total Fruits Grown: ${this.fruits}  (Rare Mutations: ${this.rareFruits})`,
          `Gala Ribbons Earned: ${this.ribbons}  ·  Score: ${this.score}`,
          `Best Score: ${Math.max(this.score, this.saved.bestScore)}`,
        ]
      : [
          `Day ${this.day} Harvest: ${this.dayFruits} Fruits  (${this.dayRareFruits} Rare Gala Mutations)`,
          `Total Gala Ribbons: ${this.ribbons}  ·  Score: ${this.score}`,
        ];

    const stats = this.add
      .text(0, -cardH / 2 + (compact ? 94 : 118), summaryLines.join('\n'), {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#d9efd3',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    c.add([backdrop, card, title, stats]);

    // Blueprint unlock showcase on day clear
    if (!isGameOver) {
      const nextBp = GALA_BLUEPRINTS[(this.day - 1) % GALA_BLUEPRINTS.length];
      this.unlockedBlueprints.add(nextBp.id);

      const bpBox = this.add
        .rectangle(0, compact ? 22 : 24, cardW - 44, compact ? 74 : 86, 0x2d4a31, 0.95)
        .setStrokeStyle(2, 0xf6c445);
      const bpTitle = this.add
        .text(0, compact ? 4 : 4, `Blueprint Unlocked: ${nextBp.name}`, {
          fontFamily: 'Spectral, serif',
          fontSize: compact ? '16px' : '18px',
          color: '#ffe58f',
        })
        .setOrigin(0.5);
      const bpDesc = this.add
        .text(0, compact ? 32 : 36, nextBp.description, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: '#e6f5e1',
          align: 'center',
          wordWrap: { width: cardW - 68 },
        })
        .setOrigin(0.5);
      c.add([bpBox, bpTitle, bpDesc]);
    }

    const btnY = cardH / 2 - (compact ? 42 : 52);
    const btn = this.add
      .rectangle(0, btnY, 224, compact ? 46 : 52, 0xe8b43c, 1)
      .setStrokeStyle(3, 0xfff3c4)
      .setInteractive({ useHandCursor: true });
    const btnText = this.add
      .text(0, btnY, isGameOver ? 'Play Again' : `Start Day ${this.day + 1}`, {
        fontFamily: 'Spectral, serif',
        fontSize: compact ? '20px' : '22px',
        color: '#20321c',
      })
      .setOrigin(0.5);

    btn.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      this.audio.play('sfx_click', 0.5);
      if (isGameOver) {
        this.startNewRun();
      } else {
        this.advanceToNextDay();
      }
    });

    c.add([btn, btnText]);
    this.modalOverlay = c;
  }

  public startNewRun(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('sfx_click', 0.55);
    hapticTap(15);

    if (this.titleOverlay) {
      this.titleOverlay.destroy();
      this.titleOverlay = undefined;
    }
    if (this.modalOverlay) {
      this.modalOverlay.destroy();
      this.modalOverlay = undefined;
    }

    this.screen = 'playing';
    this.paused = false;
    this.score = 0;
    this.lives = 5;
    this.day = 1;
    this.dayClock = 0;
    this.phase = 'day';
    this.fruits = 0;
    this.rareFruits = 0;
    this.ribbons = 0;
    this.dayFruits = 0;
    this.dayRareFruits = 0;
    this.dayGoal = 7;
    this.combo = 0;
    this.activeTool = 'guide';
    this.unlockedBlueprints.clear();
    this.stormWarning = false;
    this.stormActive = false;
    this.stormTimer = 0;
    this.stormCooldown = 24;
    this.nocturnalCalledEarly = false;
    this.pestSpawnTimer = 11;
    this.selectedPollinatorId = null;
    this.draggingPollinatorId = null;
    this.dragWaypoints = [];
    this.toolCooldowns = {
      guide: 0,
      glass: 0,
      shrub: 0,
      ladybug: 0,
      trap: 0,
      smokehorn: 0,
    };

    this.hudContainer.setVisible(true);
    this.populateLiveMeadow(false);
    this.refreshToolButtons();
    this.refreshHUD();
    this.showBanner('Guide a Bee or Hummingbird from ANTHER to STIGMA of its matching flower!', 5.5);
  }

  private advanceToNextDay(): void {
    if (this.modalOverlay) {
      this.modalOverlay.destroy();
      this.modalOverlay = undefined;
    }
    this.day += 1;
    this.dayClock = 0;
    this.phase = 'day';
    this.dayFruits = 0;
    this.dayRareFruits = 0;
    this.dayGoal = 7 + (this.day - 1) * 2;
    this.lives = Math.min(5, this.lives + 1);
    this.stormWarning = false;
    this.stormActive = false;
    this.stormTimer = 0;
    this.stormCooldown = Math.max(15, 24 - this.day * 2);
    this.nocturnalCalledEarly = false;
    this.pestSpawnTimer = Math.max(6, 11 - this.day);
    this.screen = 'playing';

    this.populateLiveMeadow(false);
    if (this.unlockedBlueprints.has('clover_border')) {
      this.plantShrubAtSlot(0, true);
      this.plantShrubAtSlot(3, true);
    }
    this.refreshHUD();
    this.showBanner(`Day ${this.day} begins! Grow ${this.dayGoal} fruits for the Spring Bloom Gala.`, 4.5);
  }

  private clearMeadowEntities(): void {
    for (const f of this.flowers) f.container.destroy();
    for (const p of this.pollinators) p.container.destroy();
    for (const pest of this.pests) pest.sprite.destroy();
    for (const lb of this.ladybugs) lb.sprite.destroy();
    for (const sh of this.shrubs) sh.sprite.destroy();
    for (const tr of this.traps) {
      tr.sprite.destroy();
      tr.glow.destroy();
    }
    this.flowers = [];
    this.pollinators = [];
    this.pests = [];
    this.ladybugs = [];
    this.shrubs = [];
    this.traps = [];
    this.selectedPollinatorId = null;
    this.draggingPollinatorId = null;
    this.dragWaypoints = [];
  }

  private populateLiveMeadow(isTitlePreview: boolean): void {
    this.clearMeadowEntities();

    // Create 8 daytime flower beds (balanced pairs of Anther & Stigma for Bee and Hummingbird)
    const initialSpecies: Array<{ species: PollinatorKind; role: FlowerRole }> = [
      { species: 'bee', role: 'anther' },
      { species: 'bee', role: 'stigma' },
      { species: 'hummingbird', role: 'anther' },
      { species: 'hummingbird', role: 'stigma' },
      { species: 'bee', role: 'anther' },
      { species: 'hummingbird', role: 'stigma' },
      { species: 'bee', role: 'stigma' },
      { species: 'hummingbird', role: 'anther' },
    ];

    initialSpecies.forEach((cfg, idx) => {
      const slot = FLOWER_SLOTS[idx];
      this.spawnFlower(idx, slot.nx, slot.ny, cfg.species, cfg.role);
    });

    // Spawn 2 Bees + 2 Hummingbirds (daytime) + 1 Moth + 1 Bat (resting until Dusk/Night)
    this.spawnPollinator('bee', 0.28, 0.38);
    this.spawnPollinator('bee', 0.68, 0.62);
    this.spawnPollinator('hummingbird', 0.52, 0.34);
    this.spawnPollinator('hummingbird', 0.34, 0.68);
    this.spawnPollinator('moth', 0.16, 0.48);
    this.spawnPollinator('bat', 0.84, 0.48);

    this.syncPollinatorPhaseVisibility(isTitlePreview);
  }

  private spawnFlower(
    slotIndex: number,
    nx: number,
    ny: number,
    species: PollinatorKind,
    role: FlowerRole
  ): FlowerEntity {
    const x = this.playRect.x + nx * this.playRect.width;
    const y = this.playRect.y + ny * this.playRect.height;
    const spec = POLLINATOR_SPECS[species];

    const container = this.add.container(x, y).setDepth(15);

    const haloColor = role === 'anther' ? 0xf6c445 : 0x73e2a7;
    const halo = this.add.circle(0, 0, 44, haloColor, 0.24).setStrokeStyle(2.5, haloColor, 0.85);
    const sprite = this.add.image(0, -4, spec.flowerKey).setScale(this.spriteScale);

    // Clear botanical anatomy tag
    const pillColor = role === 'anther' ? 0x6b470c : 0x165236;
    const rolePillBg = this.add
      .rectangle(0, 38, 66, 20, pillColor, 0.92)
      .setStrokeStyle(1.5, haloColor);
    const rolePillText = this.add
      .text(0, 38, role === 'anther' ? 'ANTHER' : 'STIGMA', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#fff8e2',
      })
      .setOrigin(0.5);

    // Rolling glass pane cover (hidden until activated)
    const glassPane = this.add
      .rectangle(0, -2, 86, 86, 0xbfe8ff, 0.32)
      .setStrokeStyle(2.5, 0xe8f8ff, 0.9)
      .setVisible(false);
    const glassGlint = this.add
      .line(0, 0, -28, -28, 20, 20, 0xffffff, 0.55)
      .setLineWidth(2)
      .setVisible(false);

    // Chill meter bar (shown when chilly wind affects an uncovered flower)
    const chillBarBg = this.add.rectangle(0, -46, 56, 7, 0x17242c, 0.85).setVisible(false);
    const chillBarFill = this.add
      .rectangle(-28, -46, 0, 5, 0x74c7ff, 1)
      .setOrigin(0, 0.5)
      .setVisible(false);

    container.add([halo, sprite, glassPane, glassGlint, rolePillBg, rolePillText, chillBarBg, chillBarFill]);

    const flower: FlowerEntity = {
      id: this.nextId++,
      slotIndex,
      nx,
      ny,
      x,
      y,
      species,
      role,
      container,
      halo,
      sprite,
      rolePillBg,
      rolePillText,
      glassPane,
      glassGlint,
      glassTimer: 0,
      chillMeter: 0,
      chillBarBg,
      chillBarFill,
      pestAttached: null,
      fruitTimer: 0,
      isRareFruit: false,
      swayPhase: Math.random() * Math.PI * 2,
      pollenPulse: Math.random() * Math.PI * 2,
    };

    this.flowers.push(flower);
    return flower;
  }

  private morphFlower(flower: FlowerEntity, species: PollinatorKind, role: FlowerRole): void {
    flower.species = species;
    flower.role = role;
    flower.isRareFruit = false;
    flower.fruitTimer = 0;
    flower.chillMeter = 0;
    flower.chillBarBg.setVisible(false);
    flower.chillBarFill.setVisible(false);

    const spec = POLLINATOR_SPECS[species];
    flower.sprite.setTexture(spec.flowerKey);
    flower.sprite.setScale(this.spriteScale * 0.2);
    this.tweens.add({
      targets: flower.sprite,
      scale: this.spriteScale,
      duration: 320,
      ease: 'Back.easeOut',
    });

    const haloColor = role === 'anther' ? 0xf6c445 : 0x73e2a7;
    const pillColor = role === 'anther' ? 0x6b470c : 0x165236;
    flower.halo.setFillStyle(haloColor, 0.24).setStrokeStyle(2.5, haloColor, 0.85);
    flower.rolePillBg.setFillStyle(pillColor, 0.92).setStrokeStyle(1.5, haloColor).setVisible(true);
    flower.rolePillText.setText(role === 'anther' ? 'ANTHER' : 'STIGMA').setVisible(true);
  }

  private spawnPollinator(kind: PollinatorKind, nx: number, ny: number): PollinatorEntity {
    const x = this.playRect.x + nx * this.playRect.width;
    const y = this.playRect.y + ny * this.playRect.height;
    const spec = POLLINATOR_SPECS[kind];

    const container = this.add.container(x, y).setDepth(30);
    const selectRing = this.add
      .circle(0, 0, 38, spec.accentColor, 0.16)
      .setStrokeStyle(3, 0xfff3a8, 1)
      .setVisible(false);
    const pollenAura = this.add
      .circle(0, 0, 32, 0xf6c445, 0.34)
      .setStrokeStyle(2, 0xffe97d, 0.95)
      .setVisible(false);
    const sprite = this.add.image(0, 0, spec.spriteKey).setScale(this.spriteScale * 0.92);
    const pollenBadge = this.add
      .circle(18, 16, 9, 0xffd53d, 1)
      .setStrokeStyle(2, 0x614008)
      .setVisible(false);

    container.add([selectRing, pollenAura, sprite, pollenBadge]);

    const p: PollinatorEntity = {
      id: this.nextId++,
      kind,
      x,
      y,
      homeX: x,
      homeY: y,
      container,
      selectRing,
      pollenAura,
      sprite,
      pollenBadge,
      carryingPollen: null,
      queue: [],
      state: 'idle',
      visitTimer: 0,
      bobPhase: Math.random() * Math.PI * 2,
      active: true,
    };
    this.pollinators.push(p);
    return p;
  }

  private syncPollinatorPhaseVisibility(isTitlePreview: boolean): void {
    for (const p of this.pollinators) {
      const spec = POLLINATOR_SPECS[p.kind];
      const allowedByPhase =
        spec.activePhases.includes(this.phase) ||
        (this.nocturnalCalledEarly && (p.kind === 'moth' || p.kind === 'bat'));
      p.active = isTitlePreview ? p.kind === 'bee' || p.kind === 'hummingbird' : allowedByPhase;
      p.container.setVisible(p.active);
      if (!p.active) {
        p.queue = [];
        p.state = 'idle';
        if (this.selectedPollinatorId === p.id) this.selectedPollinatorId = null;
      }
    }
  }

  private bindInputs(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      if (this.screen !== 'playing' || this.paused) return;
      this.audio.unlockAndStartBgm();
      this.handleWorldPointerDown(pointer.x, pointer.y);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
      if (this.screen !== 'playing' || this.paused) return;
      if (this.draggingPollinatorId !== null) {
        const hitFlower = this.findFlowerAt(pointer.x, pointer.y, 58);
        if (hitFlower && hitFlower.role !== 'fruiting') {
          const last = this.dragWaypoints[this.dragWaypoints.length - 1];
          if (last !== hitFlower.id && this.dragWaypoints.length < 3) {
            this.dragWaypoints.push(hitFlower.id);
            hapticTap(8);
          }
        }
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      if (this.draggingPollinatorId !== null) {
        const p = this.pollinators.find((e) => e.id === this.draggingPollinatorId);
        const endFlower = this.findFlowerAt(pointer.x, pointer.y, 62);
        if (endFlower && endFlower.role !== 'fruiting') {
          const last = this.dragWaypoints[this.dragWaypoints.length - 1];
          if (last !== endFlower.id) {
            this.dragWaypoints.push(endFlower.id);
          }
        }
        if (p && this.dragWaypoints.length > 0) {
          this.dispatchPollinator(p, [...this.dragWaypoints]);
        }
        this.draggingPollinatorId = null;
        this.dragWaypoints = [];
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.startNewRun();
        return;
      }
      if (this.screen !== 'playing') return;
      if (ev.key === '1') this.selectTool('guide');
      else if (ev.key === '2') this.selectTool('glass');
      else if (ev.key === '3') this.selectTool('shrub');
      else if (ev.key === '4') this.selectTool('ladybug');
      else if (ev.key === '5') this.selectTool('trap');
      else if (ev.key === '6') this.selectTool('smokehorn');
      else if (ev.key === 'm' || ev.key === 'M') {
        const muted = this.audio.toggleMute();
        this.saved.muted = muted;
        void saveProgress(this.saved);
        this.updateMuteLabel();
      } else if (ev.code === 'Space') {
        this.quickMatchDispatch();
      }
    });
  }

  private handleWorldPointerDown(x: number, y: number): void {
    // Ignore clicks in the HUD bars
    if (y < 76 || y > this.scale.height - 82) return;

    if (this.activeTool === 'glass') {
      const f = this.findFlowerAt(x, y, 70);
      if (f) {
        this.applyGlassPane(f);
      } else {
        this.showBanner('Tap any flower bed to roll a protective glass pane over it.', 2.2);
      }
      return;
    }

    if (this.activeTool === 'shrub') {
      this.tryPlantShrubNear(x, y);
      return;
    }

    if (this.activeTool === 'ladybug') {
      this.releaseLadybugs(x, y);
      return;
    }

    if (this.activeTool === 'trap') {
      this.placeAmberTrap(x, y);
      return;
    }

    if (this.activeTool === 'smokehorn') {
      this.blowSmokehorn(x, y);
      return;
    }

    // Default 'guide' tool: drag pollinator OR tap pollinator -> tap flower OR direct-tap flower
    const hitP = this.findPollinatorAt(x, y, 54);
    if (hitP) {
      this.selectedPollinatorId = hitP.id;
      this.draggingPollinatorId = hitP.id;
      this.dragWaypoints = [];
      this.audio.play('sfx_click', 0.35, 1.15);
      hapticTap(10);
      return;
    }

    const hitFlower = this.findFlowerAt(x, y, 62);
    if (hitFlower && hitFlower.role !== 'fruiting') {
      let chosen = this.pollinators.find((p) => p.active && p.id === this.selectedPollinatorId);
      if (!chosen) {
        // Smart auto-dispatch for effortless one-thumb mobile & quick desktop play
        chosen = this.pickBestPollinatorForFlower(hitFlower);
      }
      if (chosen) {
        this.dispatchPollinator(chosen, [hitFlower.id]);
      } else {
        const spec = POLLINATOR_SPECS[hitFlower.species];
        this.audio.play('sfx_nudge', 0.4);
        this.showBanner(`${spec.flowerName} attracts ${spec.label}s (${spec.activePhases.join('/')}).`, 3.2);
      }
    }
  }

  private pickBestPollinatorForFlower(flower: FlowerEntity): PollinatorEntity | undefined {
    const matching = this.pollinators.filter((p) => p.active && p.kind === flower.species);
    if (matching.length === 0) return undefined;

    if (flower.role === 'stigma') {
      const withPollen = matching.filter((p) => p.carryingPollen === flower.species);
      if (withPollen.length > 0) {
        return withPollen.sort(
          (a, b) => Phaser.Math.Distance.Between(a.x, a.y, flower.x, flower.y) - Phaser.Math.Distance.Between(b.x, b.y, flower.x, flower.y)
        )[0];
      }
    } else if (flower.role === 'anther') {
      const empty = matching.filter((p) => p.carryingPollen === null);
      if (empty.length > 0) {
        return empty.sort(
          (a, b) => Phaser.Math.Distance.Between(a.x, a.y, flower.x, flower.y) - Phaser.Math.Distance.Between(b.x, b.y, flower.x, flower.y)
        )[0];
      }
    }

    return matching.sort(
      (a, b) => Phaser.Math.Distance.Between(a.x, a.y, flower.x, flower.y) - Phaser.Math.Distance.Between(b.x, b.y, flower.x, flower.y)
    )[0];
  }

  private quickMatchDispatch(): void {
    // Helpful Spacebar shortcut: sends an idle active pollinator to a matching Anther -> Stigma pair
    const idleP = this.pollinators.find((p) => p.active && p.state === 'idle');
    if (!idleP) return;
    const stigma = this.flowers.find((f) => f.species === idleP.kind && f.role === 'stigma');
    const anther = this.flowers.find((f) => f.species === idleP.kind && f.role === 'anther');
    if (idleP.carryingPollen === idleP.kind && stigma) {
      this.dispatchPollinator(idleP, [stigma.id]);
    } else if (anther && stigma) {
      this.dispatchPollinator(idleP, [anther.id, stigma.id]);
    } else if (anther) {
      this.dispatchPollinator(idleP, [anther.id]);
    }
  }

  private dispatchPollinator(p: PollinatorEntity, flowerIds: number[]): void {
    p.queue = flowerIds;
    p.state = 'flying';
    this.selectedPollinatorId = p.id;
    this.audio.play('sfx_click', 0.35, 1.25);
  }

  public selectTool(tool: ToolKind): void {
    this.activeTool = tool;
    this.draggingPollinatorId = null;
    this.dragWaypoints = [];
    this.audio.play('sfx_click', 0.45);
    this.refreshToolButtons();

    const hints: Record<ToolKind, string> = {
      guide: 'Guide Tool: Drag pollinators from ANTHER to STIGMA, or tap matching flowers.',
      glass: 'Rolling Glass Pane: Tap a flower to shield it from chilly winds and rain.',
      shrub: 'Native Shrub: Tap a glowing perimeter spot on the left/right edge to slow storms.',
      ladybug: 'Beneficial Ladybugs: Tap anywhere in the meadow to release aphid-chasing ladybugs!',
      trap: 'Amber Nectar Trap: Place on the meadow to slow and catch crawling beetles.',
      smokehorn: 'Herbal Smokehorn: Tap near pests to blow a gentle puff that shoos them away.',
    };
    this.showBanner(hints[tool], 3.2);
  }

  private applyGlassPane(flower: FlowerEntity): void {
    if (this.toolCooldowns.glass > 0) return;
    const duration = this.unlockedBlueprints.has('warm_rails') ? 21 : 14;
    flower.glassTimer = duration;
    flower.glassPane.setVisible(true);
    flower.glassGlint.setVisible(true);
    flower.chillMeter = Math.max(0, flower.chillMeter - 35);
    this.toolCooldowns.glass = 2.0;
    this.audio.play('sfx_glass', 0.55);
    hapticTap(12);
    this.spawnFloatingText(flower.x, flower.y - 36, 'Glass Shield!', '#bfe8ff');
    this.activeTool = 'guide';
    this.refreshToolButtons();
  }

  private tryPlantShrubNear(x: number, y: number): void {
    if (this.toolCooldowns.shrub > 0) return;
    let bestIdx = -1;
    let bestDist = 110;
    SHRUB_SLOTS.forEach((slot, idx) => {
      if (this.shrubs.some((s) => s.slotIndex === idx)) return;
      const sx = this.playRect.x + slot.nx * this.playRect.width;
      const sy = this.playRect.y + slot.ny * this.playRect.height;
      const d = Phaser.Math.Distance.Between(x, y, sx, sy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });

    if (bestIdx === -1) {
      // Pick any open perimeter slot if user tapped near an edge
      bestIdx = SHRUB_SLOTS.findIndex((_, idx) => !this.shrubs.some((s) => s.slotIndex === idx));
    }

    if (bestIdx === -1) {
      this.showBanner('Perimeter hedgerow is full! Your windbreak is at max strength.', 2.5);
      return;
    }

    this.plantShrubAtSlot(bestIdx, false);
    this.toolCooldowns.shrub = 4.5;
    this.activeTool = 'guide';
    this.refreshToolButtons();
  }

  private plantShrubAtSlot(slotIndex: number, silent: boolean): void {
    if (this.shrubs.some((s) => s.slotIndex === slotIndex)) return;
    const slot = SHRUB_SLOTS[slotIndex];
    const x = this.playRect.x + slot.nx * this.playRect.width;
    const y = this.playRect.y + slot.ny * this.playRect.height;
    const sprite = this.add.image(x, y, 'shrub').setDepth(14).setScale(this.spriteScale * 0.95);
    this.shrubs.push({ slotIndex, nx: slot.nx, ny: slot.ny, x, y, sprite });
    if (!silent) {
      this.audio.play('sfx_fertilize', 0.4, 0.9);
      hapticTap(14);
      this.spawnFloatingText(x, y - 36, 'Windbreak +15%', '#a8f0a4');
    }
  }

  private releaseLadybugs(x: number, y: number): void {
    if (this.toolCooldowns.ladybug > 0) return;
    this.toolCooldowns.ladybug = 5.5;
    this.audio.play('sfx_ladybug', 0.6);
    hapticTap(12);

    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const lx = x + Math.cos(ang) * 24;
      const ly = y + Math.sin(ang) * 24;
      const sprite = this.add.image(lx, ly, 'ladybug').setDepth(32).setScale(this.spriteScale * 0.62);
      this.ladybugs.push({ x: lx, y: ly, sprite, targetPestId: null, life: 12 });
    }
    this.spawnFloatingText(x, y - 28, 'Ladybugs Away!', '#ff9b94');
    this.activeTool = 'guide';
    this.refreshToolButtons();
  }

  private placeAmberTrap(x: number, y: number): void {
    if (this.toolCooldowns.trap > 0) return;
    this.toolCooldowns.trap = 6.0;
    this.audio.play('sfx_pollen', 0.5, 0.8);
    hapticTap(12);

    const glow = this.add.circle(x, y, 42, 0xf6b53b, 0.22).setDepth(12);
    const sprite = this.add.image(x, y, 'amber_trap').setDepth(13).setScale(this.spriteScale * 0.78);
    this.traps.push({ x, y, sprite, glow, life: 22 });
    this.spawnFloatingText(x, y - 28, 'Amber Trap Set!', '#ffd875');
    this.activeTool = 'guide';
    this.refreshToolButtons();
  }

  private blowSmokehorn(x: number, y: number): void {
    if (this.toolCooldowns.smokehorn > 0) return;
    this.toolCooldowns.smokehorn = 4.5;
    this.audio.play('sfx_smoke', 0.65);
    hapticTap(15);

    // Visual herbal smoke puffs
    for (let i = 0; i < 10; i++) {
      const puff = this.add
        .image(x + Phaser.Math.Between(-20, 20), y + Phaser.Math.Between(-20, 20), 'smoke_puff')
        .setDepth(39)
        .setScale(0.7)
        .setAlpha(0.75);
      const ang = (i / 10) * Math.PI * 2;
      this.tweens.add({
        targets: puff,
        x: x + Math.cos(ang) * 95,
        y: y + Math.sin(ang) * 95,
        scale: 2.3,
        alpha: 0,
        duration: 750,
        onComplete: () => puff.destroy(),
      });
    }

    // Disorient and gently shoo away pests in radius
    let affected = 0;
    for (const pest of this.pests) {
      const d = Phaser.Math.Distance.Between(x, y, pest.x, pest.y);
      if (d < 155) {
        pest.confusedTimer = 4.5;
        if (pest.targetFlowerId !== null) {
          const fl = this.flowers.find((f) => f.id === pest.targetFlowerId);
          if (fl && fl.pestAttached === pest.id) fl.pestAttached = null;
          pest.targetFlowerId = null;
        }
        const awayAngle = Math.atan2(pest.y - y, pest.x - x);
        pest.vx = Math.cos(awayAngle) * 145;
        pest.vy = Math.sin(awayAngle) * 145;
        affected++;
      }
    }
    this.spawnFloatingText(x, y - 34, affected > 0 ? `Herbal Puff! (${affected} shooed)` : 'Herbal Mist!', '#d8f5d6');
    this.activeTool = 'guide';
    this.refreshToolButtons();
  }

  private callNocturnalEarly(): void {
    if (this.nocturnalCalledEarly) return;
    this.nocturnalCalledEarly = true;
    this.audio.play('sfx_bloom', 0.55, 1.05);
    hapticTap(18);
    this.lanternBtnContainer.setVisible(false);

    // Ensure night blooms exist so moths & bats can salvage right away
    this.ensureNocturnalBlooms();
    this.syncPollinatorPhaseVisibility(false);
    this.showBanner('Lanterns lit! Moths & Bats arrived early to salvage night blooms!', 4.2);
  }

  private ensureNocturnalBlooms(): void {
    const nightFlowers = this.flowers.filter((f) => (f.species === 'moth' || f.species === 'bat') && f.role !== 'fruiting');
    if (nightFlowers.length >= 4) return;

    const candidates = this.flowers.filter((f) => f.role !== 'fruiting' && f.species !== 'moth' && f.species !== 'bat');
    const targets: Array<{ species: PollinatorKind; role: FlowerRole }> = [
      { species: 'moth', role: 'anther' },
      { species: 'moth', role: 'stigma' },
      { species: 'bat', role: 'anther' },
      { species: 'bat', role: 'stigma' },
    ];
    for (let i = 0; i < Math.min(candidates.length, targets.length); i++) {
      this.morphFlower(candidates[i], targets[i].species, targets[i].role);
    }
  }

  private handleFlowerVisit(p: PollinatorEntity, f: FlowerEntity): void {
    if (f.role === 'fruiting') return;
    const pSpec = POLLINATOR_SPECS[p.kind];
    const fSpec = POLLINATOR_SPECS[f.species];

    // 1. Check species match (color vision & nectar depth)
    if (p.kind !== f.species) {
      this.audio.play('sfx_nudge', 0.45);
      this.combo = 0;
      this.spawnFloatingText(f.x, f.y - 40, 'Mismatch!', '#ffcf91');
      this.showBanner(fSpec.fact, 3.6);
      return;
    }

    // 2. Anther visit -> collect pollen
    if (f.role === 'anther') {
      p.carryingPollen = p.kind;
      p.pollenAura.setVisible(true);
      p.pollenBadge.setVisible(true);
      this.audio.play('sfx_pollen', 0.6);
      hapticTap(10);
      this.spawnPollenBurst(f.x, f.y, 0xffe169, 10);
      this.spawnFloatingText(f.x, f.y - 40, '+Pollen!', '#ffe57a');
      return;
    }

    // 3. Stigma visit -> must have pollen from matching Anther!
    if (f.role === 'stigma') {
      if (p.carryingPollen !== f.species) {
        this.audio.play('sfx_nudge', 0.45);
        this.spawnFloatingText(f.x, f.y - 40, 'Visit ANTHER first!', '#ffdf9e');
        this.showBanner(`Brush a ${pSpec.flowerName} ANTHER first to collect golden pollen!`, 3.5);
        return;
      }

      // Fertilization success!
      p.carryingPollen = null;
      p.pollenAura.setVisible(false);
      p.pollenBadge.setVisible(false);
      this.combo += 1;

      const rareChance = 0.24 + (this.unlockedBlueprints.has('golden_pollen') ? 0.15 : 0) + Math.min(0.15, this.combo * 0.03);
      const isRare = Math.random() < rareChance;

      f.role = 'fruiting';
      f.isRareFruit = isRare;
      f.fruitTimer = 3.2;
      f.chillMeter = 0;
      f.chillBarBg.setVisible(false);
      f.chillBarFill.setVisible(false);
      f.rolePillBg.setVisible(false);
      f.rolePillText.setVisible(false);
      f.halo.setFillStyle(isRare ? 0xffd1f2 : 0xffe07d, 0.32).setStrokeStyle(2.5, isRare ? 0xffb3e6 : 0xffd257, 0.9);
      f.sprite.setTexture(isRare ? 'fruit_rare' : 'fruit_orchard');
      f.sprite.setScale(this.spriteScale * 0.3);
      this.tweens.add({
        targets: f.sprite,
        scale: this.spriteScale * (isRare ? 1.08 : 0.98),
        duration: 420,
        ease: 'Back.easeOut',
      });

      this.fruits += 1;
      this.dayFruits += 1;
      const pts = (isRare ? 250 : 100) + Math.min(100, this.combo * 15);
      this.score += pts;

      if (isRare) {
        this.rareFruits += 1;
        this.dayRareFruits += 1;
        this.ribbons += 1;
        this.audio.play('sfx_bloom', 0.65);
        hapticTap(22);
        this.spawnPollenBurst(f.x, f.y, 0xffd6f6, 18);
        this.spawnFloatingText(f.x, f.y - 44, `Rare Gala Fruit! +1 Ribbon`, '#ffe6ff');
      } else {
        this.audio.play('sfx_fertilize', 0.6);
        hapticTap(14);
        this.spawnPollenBurst(f.x, f.y, 0xffe478, 12);
        this.spawnFloatingText(f.x, f.y - 42, `Fruit Grown! +${pts}`, '#fff3a8');
      }

      this.refreshHUD();

      // Check if day goal reached!
      if (this.dayFruits >= this.dayGoal && this.screen === 'playing') {
        this.completeCurrentDay();
      }
    }
  }

  private completeCurrentDay(): void {
    this.screen = 'summary';
    this.ribbons += 1;
    this.score += 300;
    this.audio.play('sfx_bloom', 0.7, 1.05);

    this.saved.bestScore = Math.max(this.saved.bestScore, this.score);
    this.saved.totalRibbons += this.dayRareFruits + 1;
    this.saved.highestDay = Math.max(this.saved.highestDay, this.day);
    void saveProgress(this.saved);

    this.refreshHUD();
    this.buildSummaryOrGameOverOverlay(false);
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.saved.bestScore = Math.max(this.saved.bestScore, this.score);
    void saveProgress(this.saved);
    this.refreshHUD();
    this.buildSummaryOrGameOverOverlay(true);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private simulateDeterministic(seconds: number): void {
    const step = 1 / 60;
    const count = Math.max(1, Math.round(seconds / step));
    for (let i = 0; i < count; i++) {
      this.stepSimulation(step);
    }
  }

  private stepSimulation(dt: number): void {
    // Always animate ambient motes & flower gentle sway even on Title screen
    this.updateAmbientMotes(dt);

    if (this.screen === 'title') {
      this.updateTitleAmbient(dt);
      this.syncWindowHandle();
      return;
    }

    if (this.screen !== 'playing' || this.paused) {
      this.syncWindowHandle();
      return;
    }

    // 1. Poll hardware gamepad if connected
    this.pollGamepad(dt);

    // 2. Day-to-Night clock & phase transitions
    this.dayClock += dt;
    const prevPhase = this.phase;
    const progress = this.dayClock / DAY_DURATION;
    if (progress < 0.48) this.phase = 'day';
    else if (progress < 0.7) this.phase = 'dusk';
    else this.phase = 'night';

    if (this.phase !== prevPhase) {
      this.onPhaseChanged(this.phase);
    }

    if (this.dayClock >= DAY_DURATION) {
      // Survived the full day-night cycle
      this.completeCurrentDay();
      this.syncWindowHandle();
      return;
    }

    // 3. Tool cooldowns & banner timer
    (Object.keys(this.toolCooldowns) as ToolKind[]).forEach((k) => {
      if (this.toolCooldowns[k] > 0) {
        this.toolCooldowns[k] = Math.max(0, this.toolCooldowns[k] - dt);
      }
    });
    this.refreshToolButtons();

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerBg.setVisible(false);
        this.bannerText.setVisible(false);
      }
    }

    // 4. Weather / Chilly Wind & Storm lifecycle
    this.updateWeather(dt);

    // 5. Flowers (fruiting respawn, glass pane timers, wind chill)
    this.updateFlowers(dt);

    // 6. Pollinators movement & visits
    this.updatePollinators(dt);

    // 7. Pests, Ladybugs, Amber Traps
    this.updatePestsAndHelpers(dt);

    // 8. Visual overlays (day/dusk/night tint, lanterns, drag path, shrub hints)
    this.renderAtmosphereAndGuides();

    this.refreshHUD();
    this.syncWindowHandle();
  }

  private onPhaseChanged(newPhase: DayPhase): void {
    if (newPhase === 'dusk') {
      this.ensureNocturnalBlooms();
      this.syncPollinatorPhaseVisibility(false);
      this.showBanner('Dusk falls! Pale Moonflowers open for Moths — watch for chilly breezes!', 4.2);
    } else if (newPhase === 'night') {
      this.lanternBtnContainer.setVisible(false);
      this.ensureNocturnalBlooms();
      this.syncPollinatorPhaseVisibility(false);
      this.showBanner('Night Lantern Walk! Guide Moths & Bats between pale night blossoms!', 4.2);
    }
  }

  private updateWeather(dt: number): void {
    const shrubFactor = Math.max(0.25, 1 - this.shrubs.length * 0.14);

    if (!this.stormWarning && !this.stormActive) {
      this.stormCooldown -= dt * shrubFactor;
      if (this.stormCooldown <= 0) {
        this.stormWarning = true;
        this.stormTimer = 6.0;
        this.audio.play('sfx_wind', 0.45);
        this.showBanner('Chilly wind front approaching! Pull Glass Panes or Call Night Moths early!', 4.5);
        if (!this.nocturnalCalledEarly && this.phase !== 'night') {
          this.lanternBtnContainer.setVisible(true);
        }
      }
    } else if (this.stormWarning) {
      this.stormTimer -= dt;
      if (this.stormTimer <= 0) {
        this.stormWarning = false;
        this.stormActive = true;
        this.stormTimer = 11.0 * shrubFactor;
        this.audio.play('sfx_wind', 0.65);
      }
    } else if (this.stormActive) {
      this.stormTimer -= dt;
      if (this.stormTimer <= 0) {
        this.stormActive = false;
        this.stormCooldown = Math.max(16, 26 - this.day * 2);
        this.showBanner('The spring shower passes — warm sunshine returns!', 3.0);
      }
    }
  }

  private updateFlowers(dt: number): void {
    const shrubFactor = Math.max(0.3, 1 - this.shrubs.length * 0.12);

    for (const f of this.flowers) {
      f.swayPhase += dt * (this.stormActive ? 7.5 : 2.2);
      f.pollenPulse += dt * 3.5;

      const swayAmt = this.stormActive && f.glassTimer <= 0 ? 0.12 : 0.03;
      f.sprite.setRotation(Math.sin(f.swayPhase) * swayAmt);

      if (f.role !== 'fruiting') {
        const pulseScale = 1 + Math.sin(f.pollenPulse) * 0.06;
        f.halo.setScale(pulseScale);
      }

      if (f.glassTimer > 0) {
        f.glassTimer = Math.max(0, f.glassTimer - dt);
        if (f.glassTimer <= 0) {
          f.glassPane.setVisible(false);
          f.glassGlint.setVisible(false);
        }
      }

      // Fruiting bloom -> re-blooms into a fresh flower matching current phase
      if (f.role === 'fruiting') {
        f.fruitTimer -= dt;
        if (f.fruitTimer <= 0) {
          const nextSpecies = this.pickBalancedSpeciesForPhase();
          const nextRole = this.pickBalancedRole(nextSpecies);
          this.morphFlower(f, nextSpecies, nextRole);
        }
        continue;
      }

      // Chill & pest damage on unprotected blooms
      let stressRate = 0;
      if (this.stormActive && f.glassTimer <= 0) {
        stressRate += 7.5 * shrubFactor;
      }
      if (f.pestAttached !== null) {
        stressRate += 8.5;
      }

      if (stressRate > 0) {
        f.chillMeter = Math.min(100, f.chillMeter + stressRate * dt);
        f.chillBarBg.setVisible(true);
        f.chillBarFill.setVisible(true);
        f.chillBarFill.width = (56 * f.chillMeter) / 100;
        f.chillBarFill.setFillStyle(f.pestAttached !== null ? 0xff7b6b : 0x74c7ff);

        if (f.chillMeter >= 100) {
          f.chillMeter = 0;
          f.chillBarBg.setVisible(false);
          f.chillBarFill.setVisible(false);
          this.lives = Math.max(0, this.lives - 1);
          this.combo = 0;
          this.audio.play('sfx_nudge', 0.6, 0.75);
          this.spawnFloatingText(f.x, f.y - 36, 'Bloom Withered!', '#ff8c82');
          if (this.lives <= 0) {
            this.triggerGameOver();
            return;
          }
          const nextSpecies = this.pickBalancedSpeciesForPhase();
          const nextRole = this.pickBalancedRole(nextSpecies);
          this.morphFlower(f, nextSpecies, nextRole);
        }
      } else if (f.chillMeter > 0) {
        f.chillMeter = Math.max(0, f.chillMeter - 14 * dt);
        f.chillBarFill.width = (56 * f.chillMeter) / 100;
        if (f.chillMeter <= 0) {
          f.chillBarBg.setVisible(false);
          f.chillBarFill.setVisible(false);
        }
      }
    }
  }

  private pickBalancedSpeciesForPhase(): PollinatorKind {
    let pool: PollinatorKind[];
    if (this.phase === 'day' && !this.nocturnalCalledEarly) {
      pool = ['bee', 'hummingbird'];
    } else if (this.phase === 'dusk' || this.nocturnalCalledEarly) {
      pool = ['bee', 'hummingbird', 'moth', 'bat'];
    } else {
      pool = ['moth', 'bat'];
    }

    // Prefer whichever species in pool currently has fewer blooms
    pool.sort((a, b) => {
      const ca = this.flowers.filter((f) => f.species === a && f.role !== 'fruiting').length;
      const cb = this.flowers.filter((f) => f.species === b && f.role !== 'fruiting').length;
      return ca - cb;
    });
    return pool[0];
  }

  private pickBalancedRole(species: PollinatorKind): FlowerRole {
    const anthers = this.flowers.filter((f) => f.species === species && f.role === 'anther').length;
    const stigmas = this.flowers.filter((f) => f.species === species && f.role === 'stigma').length;
    return anthers <= stigmas ? 'anther' : 'stigma';
  }

  private updatePollinators(dt: number): void {
    const lanternBoost =
      this.unlockedBlueprints.has('nectar_lantern') && (this.phase === 'dusk' || this.phase === 'night')
        ? 1.2
        : 1.0;

    for (const p of this.pollinators) {
      if (!p.active) continue;
      p.bobPhase += dt * 7.5;
      p.selectRing.setVisible(this.selectedPollinatorId === p.id);

      // Gentle hovering wing bob
      p.sprite.y = Math.sin(p.bobPhase) * 4.5;
      p.sprite.setScale(
        this.spriteScale * 0.92 * (1 + Math.sin(p.bobPhase * 2) * 0.03),
        this.spriteScale * 0.92 * (1 - Math.sin(p.bobPhase * 2) * 0.03)
      );

      if (p.state === 'visiting') {
        p.visitTimer -= dt;
        if (p.visitTimer <= 0) {
          p.state = p.queue.length > 0 ? 'flying' : 'idle';
        }
      } else if (p.state === 'flying' && p.queue.length > 0) {
        const target = this.flowers.find((f) => f.id === p.queue[0]);
        if (!target || target.role === 'fruiting') {
          p.queue.shift();
          if (p.queue.length === 0) p.state = 'idle';
        } else {
          const dx = target.x - p.x;
          const dy = target.y - p.y;
          const dist = Math.hypot(dx, dy);
          const speed = POLLINATOR_SPECS[p.kind].speed * lanternBoost;

          if (Math.abs(dx) > 4) {
            p.sprite.setFlipX(dx < 0);
          }

          if (dist < 18) {
            p.x = target.x;
            p.y = target.y;
            p.queue.shift();
            p.state = 'visiting';
            p.visitTimer = 0.25;
            this.handleFlowerVisit(p, target);
          } else {
            p.x += (dx / dist) * speed * dt;
            p.y += (dy / dist) * speed * dt;
          }
        }
      } else {
        // Gentle idle figure-eight hover around current resting spot
        p.x += Math.cos(p.bobPhase * 0.22) * 14 * dt;
        p.y += Math.sin(p.bobPhase * 0.34) * 10 * dt;
        p.x = Phaser.Math.Clamp(p.x, this.playRect.x + 36, this.playRect.right - 36);
        p.y = Phaser.Math.Clamp(p.y, this.playRect.y + 28, this.playRect.bottom - 28);
      }

      p.container.setPosition(p.x, p.y);
    }
  }

  private updatePestsAndHelpers(dt: number): void {
    // Spawn pests periodically
    this.pestSpawnTimer -= dt;
    if (this.pestSpawnTimer <= 0 && this.pests.length < 3 + Math.floor(this.day / 2)) {
      this.spawnPest();
      this.pestSpawnTimer = Math.max(7, 13 - this.day * 1.1);
    }

    // Update amber traps
    for (let i = this.traps.length - 1; i >= 0; i--) {
      const tr = this.traps[i];
      tr.life -= dt;
      tr.glow.setAlpha(0.18 + Math.sin(this.dayClock * 4 + i) * 0.08);
      if (tr.life <= 0) {
        tr.sprite.destroy();
        tr.glow.destroy();
        this.traps.splice(i, 1);
      }
    }

    // Update pests
    for (let i = this.pests.length - 1; i >= 0; i--) {
      const pest = this.pests[i];

      if (pest.confusedTimer > 0) {
        pest.confusedTimer -= dt;
        pest.x += pest.vx * dt;
        pest.y += pest.vy * dt;
        pest.sprite.setRotation(pest.sprite.rotation + 6 * dt);
        pest.sprite.setPosition(pest.x, pest.y);
        if (
          pest.confusedTimer <= 0 ||
          pest.x < -30 ||
          pest.x > this.scale.width + 30 ||
          pest.y < -30 ||
          pest.y > this.scale.height + 30
        ) {
          pest.sprite.destroy();
          this.pests.splice(i, 1);
        }
        continue;
      }

      // Check amber trap slow/catch for beetles
      let speedMult = 1.0;
      if (pest.kind === 'beetle') {
        for (const tr of this.traps) {
          if (Phaser.Math.Distance.Between(pest.x, pest.y, tr.x, tr.y) < 58) {
            speedMult = 0.22;
            pest.hp -= dt * 0.45;
            break;
          }
        }
      }

      if (pest.hp <= 0) {
        this.spawnFloatingText(pest.x, pest.y - 24, 'Trapped!', '#ffd875');
        this.score += 40;
        if (pest.targetFlowerId !== null) {
          const fl = this.flowers.find((f) => f.id === pest.targetFlowerId);
          if (fl && fl.pestAttached === pest.id) fl.pestAttached = null;
        }
        pest.sprite.destroy();
        this.pests.splice(i, 1);
        continue;
      }

      let target = this.flowers.find((f) => f.id === pest.targetFlowerId && f.role !== 'fruiting');
      if (!target) {
        target = this.flowers.find((f) => f.role !== 'fruiting' && f.pestAttached === null);
        pest.targetFlowerId = target ? target.id : null;
      }

      if (target) {
        const dx = target.x - pest.x;
        const dy = target.y - pest.y;
        const dist = Math.hypot(dx, dy);
        const baseSpeed = pest.kind === 'aphid' ? 68 : 48;
        if (Math.abs(dx) > 3) pest.sprite.setFlipX(dx < 0);

        if (dist < 22) {
          target.pestAttached = pest.id;
        } else {
          pest.x += (dx / dist) * baseSpeed * speedMult * dt;
          pest.y += (dy / dist) * baseSpeed * speedMult * dt;
        }
      }
      pest.sprite.setPosition(pest.x, pest.y);
    }

    // Update beneficial ladybugs
    for (let i = this.ladybugs.length - 1; i >= 0; i--) {
      const lb = this.ladybugs[i];
      lb.life -= dt;
      if (lb.life <= 0) {
        lb.sprite.destroy();
        this.ladybugs.splice(i, 1);
        continue;
      }

      // Prefer aphids first, then beetles
      let target = this.pests.find((p) => p.kind === 'aphid' && p.confusedTimer <= 0);
      if (!target) target = this.pests.find((p) => p.confusedTimer <= 0);

      if (target) {
        const dx = target.x - lb.x;
        const dy = target.y - lb.y;
        const dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > 3) lb.sprite.setFlipX(dx < 0);
        if (dist < 24) {
          target.confusedTimer = 2.0;
          const ang = Math.atan2(target.y - this.scale.height / 2, target.x - this.scale.width / 2);
          target.vx = Math.cos(ang) * 190;
          target.vy = Math.sin(ang) * 190;
          if (target.targetFlowerId !== null) {
            const fl = this.flowers.find((f) => f.id === target.targetFlowerId);
            if (fl && fl.pestAttached === target.id) fl.pestAttached = null;
          }
          this.score += 50;
          this.audio.play('sfx_ladybug', 0.45, 1.2);
          this.spawnFloatingText(target.x, target.y - 26, 'Pest Shooed! +50', '#ffada6');
        } else {
          lb.x += (dx / dist) * 175 * dt;
          lb.y += (dy / dist) * 175 * dt;
        }
      } else {
        lb.x += Math.cos(lb.life * 3 + i) * 55 * dt;
        lb.y += Math.sin(lb.life * 4 + i) * 45 * dt;
      }
      lb.sprite.setPosition(lb.x, lb.y);
    }
  }

  private spawnPest(): void {
    const kind: PestKind = Math.random() < 0.55 ? 'aphid' : 'beetle';
    const fromLeft = Math.random() < 0.5;
    const x = fromLeft ? this.playRect.x - 16 : this.playRect.right + 16;
    const y = Phaser.Math.FloatBetween(this.playRect.y + 40, this.playRect.bottom - 40);
    const sprite = this.add
      .image(x, y, kind)
      .setDepth(28)
      .setScale(this.spriteScale * (kind === 'aphid' ? 0.58 : 0.72));

    this.pests.push({
      id: this.nextId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      targetFlowerId: null,
      sprite,
      slowTimer: 0,
      confusedTimer: 0,
      hp: 1.0,
    });

    if (this.pests.length === 1) {
      this.showBanner(
        kind === 'aphid'
          ? 'An Aphid arrived! Release Ladybugs or use the Smokehorn!'
          : 'A Crawling Beetle approaches! Place an Amber Trap or use the Smokehorn!',
        3.5
      );
    }
  }

  private updateAmbientMotes(dt: number): void {
    const { width, height } = this.scale;
    for (const m of this.motes) {
      m.phase += dt * 1.8;
      const windPush = this.stormActive ? 130 : 0;
      m.sprite.x += (m.vx + windPush + Math.sin(m.phase) * 8) * dt;
      m.sprite.y += m.vy * dt;
      if (m.sprite.x > width + 20) m.sprite.x = -10;
      if (m.sprite.x < -20) m.sprite.x = width + 10;
      if (m.sprite.y < -20) m.sprite.y = height + 10;
    }
  }

  private updateTitleAmbient(dt: number): void {
    for (const f of this.flowers) {
      f.swayPhase += dt * 2.0;
      f.sprite.setRotation(Math.sin(f.swayPhase) * 0.03);
    }
    for (const p of this.pollinators) {
      if (!p.active) continue;
      p.bobPhase += dt * 4.5;
      p.x = p.homeX + Math.cos(p.bobPhase * 0.3) * 32;
      p.y = p.homeY + Math.sin(p.bobPhase * 0.45) * 18;
      p.sprite.setFlipX(Math.sin(p.bobPhase * 0.3) > 0);
      p.container.setPosition(p.x, p.y);
    }
  }

  private renderAtmosphereAndGuides(): void {
    // Day -> Dusk -> Night tint
    const p = this.dayClock / DAY_DURATION;
    if (p < 0.44) {
      this.lightingOverlay.setFillStyle(0x0b1530, 0);
    } else if (p < 0.68) {
      const t = (p - 0.44) / 0.24;
      this.lightingOverlay.setFillStyle(0x6b2f16, t * 0.22);
    } else {
      const t = Math.min(1, (p - 0.68) / 0.14);
      this.lightingOverlay.setFillStyle(0x0b1636, 0.22 + t * 0.24);
    }

    // Warm lantern halos during Dusk & Night
    this.lanternGlowGfx.clear();
    if (this.phase === 'dusk' || this.phase === 'night') {
      const alpha = this.phase === 'night' ? 0.18 : 0.1;
      for (const f of this.flowers) {
        if (f.species === 'moth' || f.species === 'bat') {
          this.lanternGlowGfx.fillStyle(0xfff1b5, alpha);
          this.lanternGlowGfx.fillCircle(f.x, f.y, 58);
        }
      }
    }

    // Perimeter shrub placement hints when Shrub tool is selected
    this.shrubHintGfx.clear();
    if (this.activeTool === 'shrub') {
      SHRUB_SLOTS.forEach((slot, idx) => {
        if (this.shrubs.some((s) => s.slotIndex === idx)) return;
        const sx = this.playRect.x + slot.nx * this.playRect.width;
        const sy = this.playRect.y + slot.ny * this.playRect.height;
        this.shrubHintGfx.lineStyle(2.5, 0xa8f0a4, 0.9);
        this.shrubHintGfx.fillStyle(0x69c770, 0.22);
        this.shrubHintGfx.fillCircle(sx, sy, 28);
        this.shrubHintGfx.strokeCircle(sx, sy, 28);
      });
    }

    // Drag-and-guide glowing flight path
    this.dragPathGfx.clear();
    if (this.draggingPollinatorId !== null) {
      const poly = this.pollinators.find((e) => e.id === this.draggingPollinatorId);
      if (poly) {
        this.dragPathGfx.lineStyle(4, 0xffe478, 0.9);
        let prevX = poly.x;
        let prevY = poly.y;
        for (const fid of this.dragWaypoints) {
          const fl = this.flowers.find((f) => f.id === fid);
          if (!fl) continue;
          this.dragPathGfx.lineBetween(prevX, prevY, fl.x, fl.y);
          this.dragPathGfx.fillStyle(0xffe478, 0.9);
          this.dragPathGfx.fillCircle(fl.x, fl.y, 8);
          prevX = fl.x;
          prevY = fl.y;
        }
        this.dragPathGfx.lineBetween(prevX, prevY, this.pointerX, this.pointerY);
      }
    }

    // Rain / wind streaks during storm
    this.weatherGfx.clear();
    if (this.stormActive || this.stormWarning) {
      const alpha = this.stormActive ? 0.62 : 0.25;
      const { width, height } = this.scale;
      this.weatherGfx.lineStyle(2, 0xc7e8ff, alpha);
      for (const r of this.rainDrops) {
        r.x += r.speed * 0.45 * 0.016;
        r.y += r.speed * 0.016;
        if (r.y > height) {
          r.y = -20;
          r.x = Math.random() * width;
        }
        if (r.x > width) r.x -= width;
        this.weatherGfx.lineBetween(r.x, r.y, r.x + r.len * 0.45, r.y + r.len);
      }
    }
  }

  private pollGamepad(dt: number): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads && pads[0];
    if (!gp) return;

    if (!this.gamepadCursor) {
      this.gamepadCursor = this.add.circle(this.gpX, this.gpY, 14, 0xffe478, 0.35).setStrokeStyle(2, 0xfff5c0).setDepth(85);
    }
    const ax = Math.abs(gp.axes[0] ?? 0) > 0.2 ? gp.axes[0] : 0;
    const ay = Math.abs(gp.axes[1] ?? 0) > 0.2 ? gp.axes[1] : 0;
    this.gpX = Phaser.Math.Clamp(this.gpX + ax * 420 * dt, 24, this.scale.width - 24);
    this.gpY = Phaser.Math.Clamp(this.gpY + ay * 420 * dt, 76, this.scale.height - 84);
    this.gamepadCursor.setPosition(this.gpX, this.gpY);

    const aPressed = Boolean(gp.buttons[0]?.pressed);
    if (aPressed && !this.gpButtonPrev) {
      this.handleWorldPointerDown(this.gpX, this.gpY);
    }
    this.gpButtonPrev = aPressed;
  }

  private spawnPollenBurst(x: number, y: number, tint: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const m = this.add.image(x, y, 'pollen_mote').setDepth(42).setTint(tint).setScale(0.95);
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 34 + Math.random() * 44;
      this.tweens.add({
        targets: m,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist - 14,
        alpha: 0,
        scale: 0.2,
        duration: 540,
        ease: 'Cubic.easeOut',
        onComplete: () => m.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const t = this.add
      .text(x, y, message, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color,
        stroke: '#152417',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(65);
    this.tweens.add({
      targets: t,
      y: y - 34,
      alpha: 0,
      duration: 1050,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private showBanner(msg: string, duration = 3.2): void {
    this.bannerText.setText(msg).setVisible(true);
    const w = Math.min(this.scale.width - 32, Math.max(300, this.bannerText.width + 32));
    this.bannerBg.setSize(w, 34).setVisible(true);
    this.bannerTimer = duration;
  }

  private refreshHUD(): void {
    const phaseLabel =
      this.phase === 'day' ? 'Sunlit Day' : this.phase === 'dusk' ? 'Golden Dusk' : 'Night Lanterns';
    this.phaseText.setText(`Day ${this.day} · ${phaseLabel}`);
    this.phaseBarFill.width = Math.max(4, 150 * Phaser.Math.Clamp(this.dayClock / DAY_DURATION, 0, 1));
    this.phaseBarFill.setFillStyle(
      this.phase === 'day' ? 0xf6c445 : this.phase === 'dusk' ? 0xf08c4b : 0xa3c9ff
    );
    this.livesText.setText(`Vitality: ${this.lives}/5`);
    this.livesText.setColor(this.lives <= 2 ? '#ff9b8f' : '#a7e8a1');
    this.statsText.setText(`Fruit ${this.dayFruits}/${this.dayGoal}  ·  Ribbons ${this.ribbons}  ·  ${this.score}`);
  }

  private refreshToolButtons(): void {
    for (const btn of this.toolButtons) {
      const selected = this.activeTool === btn.tool;
      btn.bg.setFillStyle(selected ? 0x4b7746 : 0x2c4730, 0.96);
      btn.bg.setStrokeStyle(selected ? 3 : 1.5, selected ? 0xffe478 : 0x8ea987);

      const cd = this.toolCooldowns[btn.tool];
      if (cd > 0.05) {
        btn.cdOverlay.setVisible(true);
        btn.cdText.setText(`${Math.ceil(cd)}s`).setVisible(true);
      } else {
        btn.cdOverlay.setVisible(false);
        btn.cdText.setVisible(false);
      }
    }
  }

  private updateMuteLabel(): void {
    if (!this.muteBtnText) return;
    this.muteBtnText.setText(this.audio?.muted ? 'OFF' : 'SFX');
    this.muteBtnText.setColor(this.audio?.muted ? '#ff9f94' : '#fdf5dc');
  }

  private findFlowerAt(x: number, y: number, radius: number): FlowerEntity | undefined {
    let best: FlowerEntity | undefined;
    let bestD = radius;
    for (const f of this.flowers) {
      const d = Phaser.Math.Distance.Between(x, y, f.x, f.y);
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    return best;
  }

  private findPollinatorAt(x: number, y: number, radius: number): PollinatorEntity | undefined {
    let best: PollinatorEntity | undefined;
    let bestD = radius;
    for (const p of this.pollinators) {
      if (!p.active) continue;
      const d = Phaser.Math.Distance.Between(x, y, p.x, p.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  private updateLayout(w: number, h: number): void {
    const compact = h < 480 || w < 700;
    const safeTop = compact ? 10 : 14;
    const safeLeft = compact ? 54 : 16; // clear of top-left host Play menu on phones
    const safeRight = compact ? 12 : 16;

    // Cover viewport with background image
    if (this.bgImage) {
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }
    if (this.lightingOverlay) {
      this.lightingOverlay.setPosition(w / 2, h / 2).setSize(w, h);
    }

    // Playfield rect stays clear of top HUD & bottom dock
    const topMargin = compact ? 66 : 82;
    const bottomMargin = compact ? 74 : 92;
    this.playRect.setTo(16, topMargin, Math.max(260, w - 32), Math.max(180, h - topMargin - bottomMargin));

    // Dynamic sprite scale based on viewport
    const refDim = Math.min(this.playRect.width / 10, this.playRect.height / 5.2);
    this.spriteScale = Phaser.Math.Clamp(refDim / 256, 0.2, 0.36);

    // Reposition existing flowers & shrubs proportionally
    for (const f of this.flowers) {
      f.x = this.playRect.x + f.nx * this.playRect.width;
      f.y = this.playRect.y + f.ny * this.playRect.height;
      f.container.setPosition(f.x, f.y);
      f.sprite.setScale(this.spriteScale);
    }
    for (const sh of this.shrubs) {
      sh.x = this.playRect.x + sh.nx * this.playRect.width;
      sh.y = this.playRect.y + sh.ny * this.playRect.height;
      sh.sprite.setPosition(sh.x, sh.y).setScale(this.spriteScale * 0.95);
    }

    // Top-left HUD plate
    const leftW = compact ? 228 : 276;
    const leftH = compact ? 52 : 60;
    this.topLeftPlate.setPosition(safeLeft, safeTop).setSize(leftW, leftH);
    this.phaseText
      .setPosition(safeLeft + 12, safeTop + (compact ? 6 : 8))
      .setFontSize(compact ? '15px' : '18px');
    this.phaseBarBg.setPosition(safeLeft + 12, safeTop + (compact ? 32 : 36));
    this.phaseBarFill.setPosition(safeLeft + 12, safeTop + (compact ? 32 : 36));
    this.livesText
      .setPosition(safeLeft + 12, safeTop + (compact ? 36 : 42))
      .setFontSize(compact ? '12px' : '13px');
    // Put vitality right beside the bar on compact screens
    if (compact) {
      this.phaseBarBg.setSize(108, 7);
      this.livesText.setPosition(safeLeft + 128, safeTop + 26);
    } else {
      this.phaseBarBg.setSize(150, 8);
      this.livesText.setPosition(safeLeft + 170, safeTop + 29);
    }

    // Top-right HUD plate + Mute button
    const muteSize = 44;
    const muteX = w - safeRight - muteSize / 2;
    const muteY = safeTop + leftH / 2;
    this.muteBtnBg.setPosition(muteX, muteY).setSize(muteSize, muteSize);
    this.muteBtnText.setPosition(muteX, muteY);

    const rightW = Math.max(170, compact ? Math.min(240, w - leftW - safeLeft - muteSize - 32) : 292);
    const rightLeftX = muteX - muteSize / 2 - 8 - rightW;
    this.topRightPlate.setPosition(rightLeftX, safeTop).setSize(rightW, leftH);
    this.statsText
      .setPosition(rightLeftX + rightW - 12, safeTop + leftH / 2)
      .setFontSize(compact ? '13px' : '15px');

    // Banner above bottom dock
    const dockH = compact ? 56 : 64;
    const dockY = h - dockH / 2 - (compact ? 8 : 12);
    this.bannerBg.setPosition(w / 2, dockY - dockH / 2 - 22);
    this.bannerText.setPosition(w / 2, dockY - dockH / 2 - 22);

    // Lantern early salvage button
    this.lanternBtnContainer.setPosition(w - safeRight - 94, topMargin + 24);

    // Bottom Tool Dock
    const btnW = compact ? Math.min(74, Math.floor((w - 36) / 6) - 6) : 84;
    const btnH = compact ? 46 : 52;
    const gap = compact ? 6 : 10;
    const totalDockW = this.toolButtons.length * btnW + (this.toolButtons.length - 1) * gap + 20;
    this.dockBg.setPosition(w / 2, dockY).setSize(totalDockW, dockH);

    const startX = w / 2 - ((this.toolButtons.length - 1) * (btnW + gap)) / 2;
    this.toolButtons.forEach((btn, idx) => {
      const bx = startX + idx * (btnW + gap);
      btn.bg.setPosition(bx, dockY).setSize(btnW, btnH);
      btn.icon.setPosition(bx, dockY - (compact ? 7 : 8));
      btn.text.setPosition(bx, dockY + (compact ? 14 : 15)).setFontSize(compact ? '11px' : '12px');
      btn.cdOverlay.setPosition(bx, dockY).setSize(btnW, btnH);
      btn.cdText.setPosition(bx, dockY);
    });

    // Rebuild overlays cleanly if visible during resize
    if (this.titleOverlay) {
      this.buildTitleOverlay();
    }
    if (this.modalOverlay && (this.screen === 'summary' || this.screen === 'gameover')) {
      this.buildSummaryOrGameOverOverlay(this.screen === 'gameover');
    }
  }

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      day: this.day,
      phase: this.phase,
      phaseProgress: Number((this.dayClock / DAY_DURATION).toFixed(3)),
      fruits: this.fruits,
      rareFruits: this.rareFruits,
      ribbons: this.ribbons,
      dayGoal: this.dayGoal,
      activeTool: this.activeTool,
      stormActive: this.stormActive,
      stormWarning: this.stormWarning,
      shrubCount: this.shrubs.length,
      pollinatorCount: this.pollinators.filter((p) => p.active).length,
      flowerCount: this.flowers.length,
      pestCount: this.pests.length,
      player: { x: Math.round(this.pointerX), y: Math.round(this.pointerY), activeTool: this.activeTool },
    };
  }

  private syncWindowHandle(): void {
    if (window.game) {
      window.game.state = this.getStateSnapshot();
    }
  }
}

import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  BLOOD_PROFILES,
  BLOOD_TYPES,
  checkTransfusion,
  crossSnapdragons,
  FLOWER_META,
  FLOWER_ORDERS,
  PATIENT_NAMES,
  pickRandomGenotype,
} from '../genetics';
import { loadBestScore, saveBestScore } from '../platform';
import {
  BloodType,
  DisasterType,
  DonorBagData,
  FlowerOrder,
  FlowerVariety,
  GameHandleState,
  PatientCase,
  StationId,
} from '../types';
import { UIController } from '../ui';

const FONT_FAMILY = '"Chakra Petch", sans-serif';

interface PatientCardView {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  highlight: Phaser.GameObjects.Graphics;
  portrait: Phaser.GameObjects.Image;
  nameText: Phaser.GameObjects.Text;
  traumaBadge: Phaser.GameObjects.Text;
  typeBadgeBg: Phaser.GameObjects.Graphics;
  typeText: Phaser.GameObjects.Text;
  genoText: Phaser.GameObjects.Text;
  agAbText: Phaser.GameObjects.Text;
  timerBarBg: Phaser.GameObjects.Graphics;
  timerBarFill: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
  cardW: number;
  cardH: number;
  data: PatientCase;
}

interface DonorBagView {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  ring: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  typeText: Phaser.GameObjects.Text;
  genoText: Phaser.GameObjects.Text;
  agText: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  data: DonorBagData;
  isDragging: boolean;
}

interface WeedView {
  id: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  pulse: Phaser.GameObjects.Arc;
  normX: number;
  normY: number;
}

export class LabScene extends Phaser.Scene {
  private audio!: AudioManager;
  private ui!: UIController;

  // Game State
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private station: StationId = 'blood_bank';
  private score = 0;
  private bestScore = 0;
  private trust = 20;
  private lives = 3;
  private wave = 1;
  private combo = 0;
  private transfusions = 0;
  private blooms = 0;
  private mutants = 0;
  private elapsedPlayTime = 0;

  // Disaster State
  private disaster: DisasterType = 'none';
  private disasterTimeLeft = 0;
  private nextDisasterTimer = 24;
  private disasterCycleIndex = 0;

  // Blood Bank Entities
  private nextEntityId = 1;
  private patients: (PatientCardView | null)[] = [null, null, null];
  private donorBags: DonorBagView[] = [];
  private selectedBagId: number | null = null;
  private patientSpawnTimer = 2.0;

  // Greenhouse Entities
  private parent1: FlowerVariety = 'red';
  private parent2: FlowerVariety = 'white';
  private unlockedPinkSeed = false;
  private geneSplicerArmed = false;
  private currentOrderIndex = 0;
  private currentOrder: FlowerOrder = FLOWER_ORDERS[0];
  private lastHarvested: FlowerVariety | null = null;
  private weeds: WeedView[] = [];

  // Visual Layers
  private labBg!: Phaser.GameObjects.Image;
  private greenhouseBg!: Phaser.GameObjects.Image;
  private bloodBankRoot!: Phaser.GameObjects.Container;
  private greenhouseRoot!: Phaser.GameObjects.Container;
  private hudRoot!: Phaser.GameObjects.Container;
  private disasterBannerRoot!: Phaser.GameObjects.Container;
  private fxRoot!: Phaser.GameObjects.Container;

  // HUD Elements
  private hudBarBg!: Phaser.GameObjects.Graphics;
  private tabBloodBtn!: Phaser.GameObjects.Container;
  private tabBloodBg!: Phaser.GameObjects.Graphics;
  private tabBloodLabel!: Phaser.GameObjects.Text;
  private tabGreenBtn!: Phaser.GameObjects.Container;
  private tabGreenBg!: Phaser.GameObjects.Graphics;
  private tabGreenLabel!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private trustText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private chartBtn!: Phaser.GameObjects.Container;
  private chartBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnLabel!: Phaser.GameObjects.Text;

  // Disaster Banner Elements
  private disasterBg!: Phaser.GameObjects.Graphics;
  private disasterText!: Phaser.GameObjects.Text;
  private ambulanceSprite!: Phaser.GameObjects.Image;
  private ambulanceX = -100;

  // Flashlight Blackout Overlay
  private flashlightImage!: Phaser.GameObjects.Image;
  private flashlightCanvasTex!: Phaser.Textures.CanvasTexture;
  private pointerX = 640;
  private pointerY = 360;
  private lastFlashDrawX = -999;
  private lastFlashDrawY = -999;

  // Greenhouse UI Containers (rebuilt on layout/state update)
  private ghOrderBg!: Phaser.GameObjects.Graphics;
  private ghOrderText!: Phaser.GameObjects.Text;
  private ghOrderSubText!: Phaser.GameObjects.Text;
  private ghParentPanel!: Phaser.GameObjects.Container;
  private ghBenchPanel!: Phaser.GameObjects.Container;
  private ghWeedRoot!: Phaser.GameObjects.Container;

  // Blood bank guidance prompt
  private counterHintText!: Phaser.GameObjects.Text;

  // Layout cache
  private viewW = 1280;
  private viewH = 720;
  private resizeHandler!: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.station = 'blood_bank';
    this.score = 0;
    this.trust = 20;
    this.lives = 3;
    this.wave = 1;
    this.combo = 0;
    this.transfusions = 0;
    this.blooms = 0;
    this.mutants = 0;
    this.elapsedPlayTime = 0;
    this.disaster = 'none';
    this.disasterTimeLeft = 0;
    this.nextDisasterTimer = 24;
    this.disasterCycleIndex = 0;
    this.patients = [null, null, null];
    this.donorBags = [];
    this.selectedBagId = null;
    this.patientSpawnTimer = 1.8;
    this.parent1 = 'red';
    this.parent2 = 'white';
    this.unlockedPinkSeed = false;
    this.geneSplicerArmed = false;
    this.currentOrderIndex = 0;
    this.currentOrder = FLOWER_ORDERS[0];
    this.lastHarvested = null;
    this.weeds = [];
  }

  public preload(): void {
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('greenhouse_bg', 'assets/backgrounds/greenhouse_bg.png');
    this.load.image('blood_bag', 'assets/sprites/blood_bag.png');
    this.load.image('rogue_weed', 'assets/sprites/rogue_weed.png');
    this.load.image('ambulance', 'assets/sprites/ambulance.png');

    this.load.spritesheet('patients_sheet', 'assets/sprites/patients_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('snapdragons_sheet', 'assets/sprites/snapdragons_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });

    this.load.audio('lab_bgm', 'assets/audio/lab_bgm.mp3');
    this.load.audio('sfx_pickup', 'assets/audio/sfx_pickup.wav');
    this.load.audio('sfx_drop', 'assets/audio/sfx_drop.wav');
    this.load.audio('sfx_transfuse', 'assets/audio/sfx_transfuse.wav');
    this.load.audio('sfx_clump', 'assets/audio/sfx_clump.wav');
    this.load.audio('sfx_bloom', 'assets/audio/sfx_bloom.wav');
    this.load.audio('sfx_weed', 'assets/audio/sfx_weed.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_siren', 'assets/audio/sfx_siren.wav');
  }

  public create(): void {
    this.viewW = this.scale.width || window.innerWidth || 1280;
    this.viewH = this.scale.height || window.innerHeight || 720;
    this.pointerX = this.viewW * 0.5;
    this.pointerY = this.viewH * 0.5;

    this.audio = new AudioManager(this);

    void loadBestScore().then((val) => {
      if (val > this.bestScore) this.bestScore = val;
    });

    // Backgrounds
    this.labBg = this.add.image(this.viewW * 0.5, this.viewH * 0.5, 'lab_bg').setDepth(0);
    this.greenhouseBg = this.add
      .image(this.viewW * 0.5, this.viewH * 0.5, 'greenhouse_bg')
      .setDepth(0)
      .setVisible(false);

    // Station containers
    this.bloodBankRoot = this.add.container(0, 0).setDepth(10);
    this.greenhouseRoot = this.add.container(0, 0).setDepth(10).setVisible(false);
    this.fxRoot = this.add.container(0, 0).setDepth(35);

    // Flashlight blackout overlay (above stations, below HUD)
    this.initFlashlightTexture();
    this.flashlightImage = this.add
      .image(0, 0, 'flashlight_mask')
      .setOrigin(0, 0)
      .setDepth(45)
      .setVisible(false);

    // Disaster Banner (depth 50)
    this.buildDisasterBanner();

    // Top HUD (depth 60)
    this.buildHud();

    // Blood Bank counter hint
    this.counterHintText = this.add
      .text(0, 0, 'Drag or tap a ruby donor bag, then tap a compatible patient', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#133a47',
        backgroundColor: 'rgba(244,252,250,0.88)',
        padding: { x: 12, y: 4 },
      })
      .setOrigin(0.5);
    this.bloodBankRoot.add(this.counterHintText);

    // Greenhouse sub-containers
    this.ghOrderBg = this.add.graphics();
    this.ghOrderText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#11323f',
      })
      .setOrigin(0.5, 0.5);
    this.ghOrderSubText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        color: '#2e5d6b',
      })
      .setOrigin(0.5, 0.5);
    this.ghParentPanel = this.add.container(0, 0);
    this.ghBenchPanel = this.add.container(0, 0);
    this.ghWeedRoot = this.add.container(0, 0);
    this.greenhouseRoot.add([
      this.ghOrderBg,
      this.ghOrderText,
      this.ghOrderSubText,
      this.ghParentPanel,
      this.ghBenchPanel,
      this.ghWeedRoot,
    ]);

    // Populate initial live scene behind the title overlay
    this.initDonorBags();
    this.spawnPatientInSlot(0, false);
    this.spawnPatientInSlot(1, false);
    this.rebuildGreenhouseUI();

    // Wire pointer tracking for flashlight + drag-and-drop
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
    });
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
    });

    // Keyboard shortcuts (Tab / 1 / 2 / C / M)
    this.input.keyboard?.on('keydown-ONE', () => {
      if (this.screen === 'playing') this.switchStation('blood_bank');
    });
    this.input.keyboard?.on('keydown-TWO', () => {
      if (this.screen === 'playing') this.switchStation('greenhouse');
    });
    this.input.keyboard?.on('keydown-TAB', (ev: KeyboardEvent) => {
      ev.preventDefault();
      if (this.screen === 'playing') {
        this.switchStation(this.station === 'blood_bank' ? 'greenhouse' : 'blood_bank');
      }
    });
    this.input.keyboard?.on('keydown-C', () => {
      if (this.screen === 'playing') {
        this.ui.setChartOpen(!this.ui.isChartOpen());
      }
    });
    this.input.keyboard?.on('keydown-M', () => {
      const muted = this.audio.toggleMute();
      this.muteBtnLabel.setText(muted ? 'SFX: OFF' : 'SFX: ON');
    });

    // Diegetic HTML UI Controller
    this.ui = new UIController({
      onStart: () => this.startShift(),
      onRestart: () => this.restartShift(),
      onChartToggle: (open) => {
        this.paused = open;
      },
    });
    this.ui.showTitle();

    // Responsive layout
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.viewW = gameSize.width;
      this.viewH = gameSize.height;
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.resizeHandler);
      this.audio.destroy();
    });

    this.applyLayout();
    this.refreshHudText();
    this.registerWindowGameHandle();
  }

  private initFlashlightTexture(): void {
    const texW = 320;
    const texH = 180;
    if (this.textures.exists('flashlight_mask')) {
      this.flashlightCanvasTex = this.textures.get('flashlight_mask') as Phaser.Textures.CanvasTexture;
    } else {
      this.flashlightCanvasTex = this.textures.createCanvas('flashlight_mask', texW, texH)!;
    }
    this.redrawFlashlight(this.viewW * 0.5, this.viewH * 0.5);
  }

  private redrawFlashlight(px: number, py: number): void {
    const tex = this.flashlightCanvasTex;
    if (!tex) return;
    const cw = tex.width;
    const ch = tex.height;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, cw, ch);

    // Deep power-outage darkness
    ctx.fillStyle = 'rgba(6, 15, 24, 0.93)';
    ctx.fillRect(0, 0, cw, ch);

    // Radial flashlight cone centered at cursor/touch
    const gx = (px / Math.max(1, this.viewW)) * cw;
    const gy = (py / Math.max(1, this.viewH)) * ch;
    const radius = Math.max(cw, ch) * 0.24;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const grad = ctx.createRadialGradient(gx, gy, radius * 0.12, gx, gy, radius);
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.58, 'rgba(0, 0, 0, 0.92)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Warm subtle flashlight rim tint
    const rim = ctx.createRadialGradient(gx, gy, radius * 0.4, gx, gy, radius * 1.05);
    rim.addColorStop(0, 'rgba(255, 244, 196, 0.08)');
    rim.addColorStop(1, 'rgba(255, 244, 196, 0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(gx, gy, radius * 1.05, 0, Math.PI * 2);
    ctx.fill();

    tex.refresh();
  }

  private buildHud(): void {
    this.hudRoot = this.add.container(0, 0).setDepth(60);
    this.hudBarBg = this.add.graphics();
    this.hudRoot.add(this.hudBarBg);

    // Station Switcher: Blood Bank
    this.tabBloodBtn = this.add.container(0, 0);
    this.tabBloodBg = this.add.graphics();
    this.tabBloodLabel = this.add
      .text(0, 0, 'BLOOD BANK', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.tabBloodBtn.add([this.tabBloodBg, this.tabBloodLabel]);
    this.tabBloodBtn.setInteractive(
      new Phaser.Geom.Rectangle(-66, -18, 132, 36),
      Phaser.Geom.Rectangle.Contains
    );
    this.tabBloodBtn.on('pointerdown', () => {
      if (this.screen === 'playing') this.switchStation('blood_bank');
    });

    // Station Switcher: Greenhouse
    this.tabGreenBtn = this.add.container(0, 0);
    this.tabGreenBg = this.add.graphics();
    this.tabGreenLabel = this.add
      .text(0, 0, 'GREENHOUSE', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#11323f',
      })
      .setOrigin(0.5);
    this.tabGreenBtn.add([this.tabGreenBg, this.tabGreenLabel]);
    this.tabGreenBtn.setInteractive(
      new Phaser.Geom.Rectangle(-70, -18, 140, 36),
      Phaser.Geom.Rectangle.Contains
    );
    this.tabGreenBtn.on('pointerdown', () => {
      if (this.screen === 'playing') this.switchStation('greenhouse');
    });

    // Metrics
    const metricStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: FONT_FAMILY,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#11323f',
    };
    this.scoreText = this.add.text(0, 0, 'SCORE 0', metricStyle).setOrigin(0.5);
    this.trustText = this.add
      .text(0, 0, 'TRUST 20', { ...metricStyle, color: '#0e6b5e' })
      .setOrigin(0.5);
    this.livesText = this.add
      .text(0, 0, '♥ ♥ ♥', { ...metricStyle, color: '#d7263d', fontSize: '18px' })
      .setOrigin(0.5);
    this.waveText = this.add
      .text(0, 0, 'WAVE 1', { ...metricStyle, color: '#2b5868' })
      .setOrigin(0.5);

    // Chart Button
    this.chartBtn = this.add.container(0, 0);
    this.chartBtnBg = this.add.graphics();
    const chartLbl = this.add
      .text(0, 0, 'CHART', {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.chartBtn.add([this.chartBtnBg, chartLbl]);
    this.chartBtn.setInteractive(
      new Phaser.Geom.Rectangle(-38, -17, 76, 34),
      Phaser.Geom.Rectangle.Contains
    );
    this.chartBtn.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.audio.playSfx('sfx_click', 0.45);
        this.ui.setChartOpen(!this.ui.isChartOpen());
      }
    });

    // Mute Button
    this.muteBtn = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnLabel = this.add
      .text(0, 0, 'SFX: ON', {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#11323f',
      })
      .setOrigin(0.5);
    this.muteBtn.add([this.muteBtnBg, this.muteBtnLabel]);
    this.muteBtn.setInteractive(
      new Phaser.Geom.Rectangle(-40, -17, 80, 34),
      Phaser.Geom.Rectangle.Contains
    );
    this.muteBtn.on('pointerdown', () => {
      const muted = this.audio.toggleMute();
      this.muteBtnLabel.setText(muted ? 'SFX: OFF' : 'SFX: ON');
    });

    this.hudRoot.add([
      this.tabBloodBtn,
      this.tabGreenBtn,
      this.scoreText,
      this.trustText,
      this.livesText,
      this.waveText,
      this.chartBtn,
      this.muteBtn,
    ]);
  }

  private buildDisasterBanner(): void {
    this.disasterBannerRoot = this.add.container(0, 0).setDepth(50).setVisible(false);
    this.disasterBg = this.add.graphics();
    this.disasterText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.ambulanceSprite = this.add
      .image(-120, 0, 'ambulance')
      .setScale(0.16)
      .setVisible(false);

    this.disasterBannerRoot.add([this.disasterBg, this.ambulanceSprite, this.disasterText]);
  }

  public startShift(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.5);
    this.screen = 'playing';
    this.paused = false;
    this.refreshHudText();
  }

  public restartShift(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.5);

    // Clear existing patients & weeds
    for (let i = 0; i < this.patients.length; i++) {
      this.patients[i]?.container.destroy();
      this.patients[i] = null;
    }
    for (const bag of this.donorBags) {
      bag.container.destroy();
    }
    this.donorBags = [];
    for (const w of this.weeds) {
      w.container.destroy();
    }
    this.weeds = [];

    this.score = 0;
    this.trust = 20;
    this.lives = 3;
    this.wave = 1;
    this.combo = 0;
    this.transfusions = 0;
    this.blooms = 0;
    this.mutants = 0;
    this.elapsedPlayTime = 0;
    this.disaster = 'none';
    this.disasterTimeLeft = 0;
    this.nextDisasterTimer = 24;
    this.disasterCycleIndex = 0;
    this.selectedBagId = null;
    this.patientSpawnTimer = 2.0;
    this.parent1 = 'red';
    this.parent2 = 'white';
    this.unlockedPinkSeed = false;
    this.geneSplicerArmed = false;
    this.currentOrderIndex = 0;
    this.currentOrder = FLOWER_ORDERS[0];
    this.lastHarvested = null;
    this.flashlightImage.setVisible(false);
    this.disasterBannerRoot.setVisible(false);
    this.ui.hideClumpBanner();

    this.screen = 'playing';
    this.paused = false;
    this.switchStation('blood_bank');

    this.initDonorBags();
    this.spawnPatientInSlot(0, false);
    this.spawnPatientInSlot(1, false);
    this.rebuildGreenhouseUI();
    this.applyLayout();
    this.refreshHudText();
  }

  public switchStation(target: StationId): void {
    if (this.station === target) return;
    this.station = target;
    this.selectedBagId = null;
    this.audio.playSfx('sfx_click', 0.4);

    const isBlood = target === 'blood_bank';
    this.labBg.setVisible(isBlood);
    this.bloodBankRoot.setVisible(isBlood);
    this.greenhouseBg.setVisible(!isBlood);
    this.greenhouseRoot.setVisible(!isBlood);

    this.updateBagSelectionVisuals();
    this.refreshHudText();
    this.applyLayout();
  }

  // ==================== BLOOD BANK LOGIC ====================

  private initDonorBags(): void {
    const initialTypes: BloodType[] = ['A', 'B', 'AB', 'O'];
    for (let i = 0; i < 4; i++) {
      this.createDonorBag(i, initialTypes[i]);
    }
  }

  private createDonorBag(slotIndex: number, forcedType?: BloodType): void {
    const type = forcedType ?? this.pickSmartDonorType();
    const genotype = pickRandomGenotype(type);
    const data: DonorBagData = {
      id: this.nextEntityId++,
      slotIndex,
      bloodType: type,
      genotype,
    };

    const container = this.add.container(0, 0);
    const shadow = this.add.ellipse(0, 56, 74, 18, 0x0b2530, 0.22);
    const ring = this.add.graphics();
    // blood_bag.png is 256x512; opaque pouch is y=188..464, label center ~ y=336
    const sprite = this.add.image(0, 0, 'blood_bag').setOrigin(0.5, 0.65);

    const typeText = this.add
      .text(0, -4, type, {
        fontFamily: FONT_FAMILY,
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#b8132a',
      })
      .setOrigin(0.5);

    const genoText = this.add
      .text(0, 17, genotype, {
        fontFamily: FONT_FAMILY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#193b47',
      })
      .setOrigin(0.5);

    const agShort =
      type === 'O' ? 'No Ag' : type === 'AB' ? 'Ag: A & B' : `Ag: ${type}`;
    const agText = this.add
      .text(0, 48, agShort, {
        fontFamily: FONT_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#1b4b5a',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    container.add([shadow, ring, sprite, typeText, genoText, agText]);
    container.setSize(96, 128);
    container.setInteractive({ draggable: true, useHandCursor: true });

    const view: DonorBagView = {
      container,
      shadow,
      ring,
      sprite,
      typeText,
      genoText,
      agText,
      homeX: 0,
      homeY: 0,
      data,
      isDragging: false,
    };

    let dragMoved = false;

    container.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.paused) return;
      dragMoved = false;
      this.audio.playSfx('sfx_pickup', 0.5);
      this.bloodBankRoot.bringToTop(container);
    });

    container.on('dragstart', () => {
      if (this.screen !== 'playing' || this.paused) return;
      view.isDragging = true;
      this.selectedBagId = view.data.id;
      this.updateBagSelectionVisuals();
      container.setScale(1.08);
    });

    container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (this.screen !== 'playing' || this.paused) return;
      if (Phaser.Math.Distance.Between(dragX, dragY, view.homeX, view.homeY) > 10) {
        dragMoved = true;
      }
      container.x = dragX;
      container.y = dragY;
      this.pointerX = dragX;
      this.pointerY = dragY;
      this.highlightHoveredPatient(dragX, dragY);
    });

    container.on('dragend', () => {
      view.isDragging = false;
      this.clearPatientHighlights();

      if (dragMoved) {
        const hitPatient = this.findPatientAt(container.x, container.y);
        if (hitPatient) {
          this.attemptTransfusion(view, hitPatient);
          return;
        }
        // Snap back to counter
        this.audio.playSfx('sfx_drop', 0.4);
        this.tweens.add({
          targets: container,
          x: view.homeX,
          y: view.homeY,
          scale: 1,
          duration: 160,
          ease: 'Back.easeOut',
        });
      } else {
        // Treat as tap/click toggle selection
        container.setPosition(view.homeX, view.homeY);
        if (this.selectedBagId === view.data.id) {
          this.selectedBagId = view.data.id;
        } else {
          this.selectedBagId = view.data.id;
        }
        this.updateBagSelectionVisuals();
      }
    });

    this.donorBags[slotIndex] = view;
    this.bloodBankRoot.add(container);
  }

  private pickSmartDonorType(): BloodType {
    // Ensure at least one active patient's exact or compatible type is represented
    const activeTypes = this.patients
      .filter((p): p is PatientCardView => p !== null)
      .map((p) => p.data.bloodType);

    if (activeTypes.length > 0 && Math.random() < 0.55) {
      const target = activeTypes[Math.floor(Math.random() * activeTypes.length)];
      // 35% chance to offer universal O or exact match
      return Math.random() < 0.35 ? 'O' : target;
    }
    return BLOOD_TYPES[Math.floor(Math.random() * BLOOD_TYPES.length)];
  }

  private updateBagSelectionVisuals(): void {
    for (const bag of this.donorBags) {
      if (!bag) continue;
      const selected = bag.data.id === this.selectedBagId;
      bag.ring.clear();
      if (selected) {
        bag.ring.lineStyle(4, 0x0ea5a4, 0.95);
        bag.ring.strokeRoundedRect(-46, -54, 92, 114, 14);
        if (!bag.isDragging) {
          bag.container.setPosition(bag.homeX, bag.homeY - 12);
          bag.container.setScale(1.06);
        }
      } else if (!bag.isDragging) {
        bag.container.setPosition(bag.homeX, bag.homeY);
        bag.container.setScale(1);
      }
    }
  }

  private spawnPatientInSlot(slotIndex: number, forceTrauma: boolean): void {
    if (this.patients[slotIndex]) return;

    const bloodType = BLOOD_TYPES[Math.floor(Math.random() * BLOOD_TYPES.length)];
    const genotype = pickRandomGenotype(bloodType);
    const isTrauma = forceTrauma || (this.wave >= 2 && Math.random() < 0.22);
    const baseTime = isTrauma ? 20 : Math.max(22, 34 - this.wave * 1.4);
    const rushFactor = this.disaster === 'ambulance_rush' ? 0.82 : 1.0;
    const maxTime = Math.round(baseTime * rushFactor);

    const data: PatientCase = {
      id: this.nextEntityId++,
      slotIndex,
      name: PATIENT_NAMES[Math.floor(Math.random() * PATIENT_NAMES.length)],
      portraitFrame: Math.floor(Math.random() * 4),
      bloodType,
      genotype,
      isTrauma,
      timeRemaining: maxTime,
      maxTime,
    };

    const profile = BLOOD_PROFILES[bloodType];
    const container = this.add.container(0, 0);
    const bg = this.add.graphics();
    const highlight = this.add.graphics();

    const portrait = this.add
      .image(0, 0, 'patients_sheet', data.portraitFrame)
      .setOrigin(0.5, 0.72);

    const nameText = this.add
      .text(0, 0, data.name, {
        fontFamily: FONT_FAMILY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#11323f',
      })
      .setOrigin(0, 0.5);

    const traumaBadge = this.add
      .text(0, 0, isTrauma ? 'URGENT TRAUMA' : 'STABLE INTAKE', {
        fontFamily: FONT_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: isTrauma ? '#ffffff' : '#186a62',
        backgroundColor: isTrauma ? '#d7263d' : '#dff5f1',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0, 0.5);

    const typeBadgeBg = this.add.graphics();
    const typeText = this.add
      .text(0, 0, bloodType, {
        fontFamily: FONT_FAMILY,
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    const genoText = this.add
      .text(0, 0, `Genotype: ${genotype}`, {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#184b5c',
      })
      .setOrigin(0, 0.5);

    const agAbText = this.add
      .text(0, 0, `RBC: ${profile.antigenLabel}\nPlasma: ${profile.antibodyLabel}`, {
        fontFamily: FONT_FAMILY,
        fontSize: '11.5px',
        color: '#345866',
        lineSpacing: 2,
      })
      .setOrigin(0, 0);

    const timerBarBg = this.add.graphics();
    const timerBarFill = this.add.graphics();
    const hitZone = this.add.zone(0, 0, 220, 150).setInteractive({ useHandCursor: true });

    container.add([
      bg,
      highlight,
      portrait,
      nameText,
      traumaBadge,
      typeBadgeBg,
      typeText,
      genoText,
      agAbText,
      timerBarBg,
      timerBarFill,
      hitZone,
    ]);

    const cardView: PatientCardView = {
      container,
      bg,
      highlight,
      portrait,
      nameText,
      traumaBadge,
      typeBadgeBg,
      typeText,
      genoText,
      agAbText,
      timerBarBg,
      timerBarFill,
      hitZone,
      cardW: 260,
      cardH: 156,
      data,
    };

    hitZone.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.paused) return;
      if (this.selectedBagId !== null) {
        const bag = this.donorBags.find((b) => b && b.data.id === this.selectedBagId);
        if (bag) {
          this.attemptTransfusion(bag, cardView);
        }
      } else {
        // Gentle nudge animation if no bag selected
        this.tweens.add({
          targets: container,
          scale: 1.03,
          duration: 80,
          yoyo: true,
        });
      }
    });

    this.patients[slotIndex] = cardView;
    this.bloodBankRoot.add(container);
    this.layoutPatientCard(cardView, slotIndex);

    // Pop-in animation
    container.setScale(0.86);
    container.setAlpha(0);
    this.tweens.add({
      targets: container,
      scale: 1,
      alpha: 1,
      duration: 220,
      ease: 'Back.easeOut',
    });
  }

  private findPatientAt(x: number, y: number): PatientCardView | null {
    for (const p of this.patients) {
      if (!p) continue;
      const halfW = p.cardW * 0.52;
      const halfH = p.cardH * 0.55;
      if (
        x >= p.container.x - halfW &&
        x <= p.container.x + halfW &&
        y >= p.container.y - halfH &&
        y <= p.container.y + halfH
      ) {
        return p;
      }
    }
    return null;
  }

  private highlightHoveredPatient(x: number, y: number): void {
    for (const p of this.patients) {
      if (!p) continue;
      p.highlight.clear();
      const halfW = p.cardW * 0.52;
      const halfH = p.cardH * 0.55;
      const over =
        x >= p.container.x - halfW &&
        x <= p.container.x + halfW &&
        y >= p.container.y - halfH &&
        y <= p.container.y + halfH;
      if (over) {
        p.highlight.lineStyle(4, 0x0ea5a4, 1);
        p.highlight.strokeRoundedRect(-p.cardW / 2 - 2, -p.cardH / 2 - 2, p.cardW + 4, p.cardH + 4, 14);
      }
    }
  }

  private clearPatientHighlights(): void {
    for (const p of this.patients) {
      p?.highlight.clear();
    }
  }

  private attemptTransfusion(bag: DonorBagView, patient: PatientCardView): void {
    const result = checkTransfusion(bag.data.bloodType, patient.data.bloodType);
    const px = patient.container.x;
    const py = patient.container.y;

    this.selectedBagId = null;

    if (result.safe) {
      this.audio.playSfx('sfx_transfuse', 0.7);
      this.combo++;
      this.transfusions++;

      const basePts = patient.data.isTrauma ? 160 : 100;
      const rushBonus = this.disaster === 'ambulance_rush' ? 1.5 : 1.0;
      const comboBonus = Math.min(80, (this.combo - 1) * 15);
      const earnedScore = Math.round((basePts + comboBonus) * rushBonus);
      const earnedTrust = patient.data.isTrauma ? 25 : 15;

      this.addScore(earnedScore);
      this.trust += earnedTrust;

      // Advance wave every 5 safe transfusions
      const nextWave = Math.floor(this.transfusions / 5) + 1;
      if (nextWave > this.wave) {
        this.wave = nextWave;
        this.spawnFloatingText(this.viewW * 0.5, this.viewH * 0.22, `SHIFT WAVE ${this.wave}!`, '#0e6b5e', 24);
      }

      this.spawnBurstParticles(px, py, 0x10b981, 16);
      this.spawnFloatingText(px, py - 24, `+${earnedScore} PTS  +${earnedTrust} TRUST`, '#0b7a68', 18);
      if (bag.data.bloodType === 'O' && patient.data.bloodType !== 'O') {
        this.spawnFloatingText(px, py + 4, 'Universal Donor O (ii)!', '#184b5c', 13);
      } else if (patient.data.bloodType === 'AB' && bag.data.bloodType !== 'AB') {
        this.spawnFloatingText(px, py + 4, 'Universal Recipient AB (IᴬIᴮ)!', '#184b5c', 13);
      }

      // Remove patient & replace donor bag
      const pSlot = patient.data.slotIndex;
      const bSlot = bag.data.slotIndex;
      patient.container.destroy();
      this.patients[pSlot] = null;

      bag.container.destroy();
      this.createDonorBag(bSlot);
      this.layoutDonorBags();

      // Ensure greenhouse UI reflects updated trust
      this.rebuildGreenhouseUI();
      this.refreshHudText();
    } else {
      // INCOMPATIBLE TRANSFUSION -> ANTIBODY CLUMPING (AGGLUTINATION)!
      this.audio.playSfx('sfx_clump', 0.8);
      this.combo = 0;
      this.lives = Math.max(0, this.lives - 1);

      this.cameras.main.shake(260, 0.01);
      this.spawnBurstParticles(px, py, 0xd7263d, 22);
      this.spawnFloatingText(px, py - 20, 'CLUMPING! AGGLUTINATION!', '#c81e37', 19);

      // Flash patient card crimson briefly
      patient.portrait.setTint(0xff4d6d).setTintMode(Phaser.TintModes.FILL);
      this.time.delayedCall(260, () => {
        if (patient.portrait && patient.portrait.active) {
          patient.portrait.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      });

      this.ui.showClumpWarning(
        `ANTIBODY CLUMPING: Donor ${bag.data.bloodType} → Recipient ${patient.data.bloodType}`,
        result.reason
      );

      // Snap bag back to counter
      this.tweens.add({
        targets: bag.container,
        x: bag.homeX,
        y: bag.homeY,
        scale: 1,
        duration: 180,
        ease: 'Back.easeOut',
      });
      this.updateBagSelectionVisuals();
      this.refreshHudText();

      if (this.lives <= 0) {
        this.triggerGameOver('Incompatible transfusions caused critical agglutination.');
      }
    }
  }

  // ==================== GREENHOUSE LOGIC ====================

  private rebuildGreenhouseUI(): void {
    this.ghParentPanel.removeAll(true);
    this.ghBenchPanel.removeAll(true);

    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 780;
    const hudH = compact ? 46 : 54;
    const topOffset = hudH + (this.disaster !== 'none' ? 38 : 10);

    // Active Order Banner
    const orderW = Math.min(w - 28, 720);
    const orderH = compact ? 42 : 52;
    const orderX = w * 0.5;
    const orderY = topOffset + orderH * 0.5;

    this.ghOrderBg.clear();
    this.ghOrderBg.fillStyle(0xf6fcfb, 0.94);
    this.ghOrderBg.lineStyle(2.5, 0x1b6b63, 1);
    this.ghOrderBg.fillRoundedRect(orderX - orderW / 2, orderY - orderH / 2, orderW, orderH, 12);
    this.ghOrderBg.strokeRoundedRect(orderX - orderW / 2, orderY - orderH / 2, orderW, orderH, 12);

    this.ghOrderText
      .setPosition(orderX, orderY - (compact ? 7 : 9))
      .setFontSize(compact ? '13px' : '16px')
      .setText(`ORDER: ${this.currentOrder.label}  (+${this.currentOrder.rewardScore} PTS, +${this.currentOrder.rewardTrust} TRUST)`);
    this.ghOrderSubText
      .setPosition(orderX, orderY + (compact ? 10 : 12))
      .setFontSize(compact ? '11px' : '13px')
      .setText(this.currentOrder.genotypeHint);

    const bodyTop = orderY + orderH * 0.5 + (compact ? 8 : 16);
    const maxPanelH = compact ? 250 : 340;
    const availH = Math.max(180, h - bodyTop - 16);
    const bodyH = Math.min(maxPanelH, availH);
    const leftW = Math.min(w * 0.37, 370);
    const rightW = Math.min(w * 0.56, 560);
    const totalW = leftW + rightW + 16;
    const startX = (w - totalW) * 0.5;

    // ---- LEFT PANEL: SEED BANK & GENE SPLICER ----
    const leftX = startX + leftW * 0.5;
    const panelY = bodyTop + availH * 0.5;

    const leftBg = this.add.graphics();
    leftBg.fillStyle(0xf8fdfc, 0.93);
    leftBg.lineStyle(2.5, 0x205c6b, 1);
    leftBg.fillRoundedRect(-leftW / 2, -bodyH / 2, leftW, bodyH, 14);
    leftBg.strokeRoundedRect(-leftW / 2, -bodyH / 2, leftW, bodyH, 14);
    this.ghParentPanel.setPosition(leftX, panelY);
    this.ghParentPanel.add(leftBg);

    const seedTitle = this.add
      .text(0, -bodyH / 2 + (compact ? 16 : 20), 'PARENT SEED BANK', {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#11323f',
      })
      .setOrigin(0.5);
    this.ghParentPanel.add(seedTitle);

    const varieties: FlowerVariety[] = ['red', 'white', 'pink'];
    const btnGap = 8;
    const seedBtnW = (leftW - 24 - btnGap * 2) / 3;
    const seedBtnH = compact ? Math.min(96, bodyH * 0.44) : Math.min(130, bodyH * 0.44);
    const seedRowY = -bodyH * 0.12;

    varieties.forEach((v, idx) => {
      const meta = FLOWER_META[v];
      const locked = v === 'pink' && !this.unlockedPinkSeed;
      const bx = -leftW / 2 + 12 + seedBtnW * 0.5 + idx * (seedBtnW + btnGap);
      const item = this.add.container(bx, seedRowY);
      const card = this.add.graphics();
      const isP1 = this.parent1 === v;
      const isP2 = this.parent2 === v;

      card.fillStyle(locked ? 0xe5eff0 : 0xffffff, 1);
      card.lineStyle(isP1 || isP2 ? 3 : 2, isP1 || isP2 ? 0x0ea5a4 : 0xa9cfd0, 1);
      card.fillRoundedRect(-seedBtnW / 2, -seedBtnH / 2, seedBtnW, seedBtnH, 10);
      card.strokeRoundedRect(-seedBtnW / 2, -seedBtnH / 2, seedBtnW, seedBtnH, 10);

      const flowerImg = this.add
        .image(0, -10, 'snapdragons_sheet', meta.frame)
        .setScale(compact ? 0.24 : 0.32)
        .setAlpha(locked ? 0.45 : 1);

      const lbl = this.add
        .text(0, seedBtnH / 2 - (compact ? 18 : 22), locked ? 'UNLOCK\n15 TRUST' : `${meta.genotype}\n${v.toUpperCase()}`, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '10.5px' : '12px',
          fontStyle: 'bold',
          color: locked ? '#5e7a86' : '#11323f',
          align: 'center',
        })
        .setOrigin(0.5);

      item.add([card, flowerImg, lbl]);
      item.setInteractive(
        new Phaser.Geom.Rectangle(-seedBtnW / 2, -seedBtnH / 2, seedBtnW, seedBtnH),
        Phaser.Geom.Rectangle.Contains
      );
      item.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.paused) return;
        if (locked) {
          if (this.trust >= 15) {
            this.trust -= 15;
            this.unlockedPinkSeed = true;
            this.audio.playSfx('sfx_bloom', 0.6);
            this.spawnFloatingText(leftX + bx, panelY + seedRowY - 24, 'Pink RW Unlocked!', '#d95380', 16);
            this.refreshHudText();
            this.rebuildGreenhouseUI();
          } else {
            this.audio.playSfx('sfx_clump', 0.35);
            this.spawnFloatingText(leftX + bx, panelY + seedRowY - 24, 'Need 15 Trust!', '#c81e37', 14);
          }
          return;
        }
        this.audio.playSfx('sfx_click', 0.45);
        // Alternate setting Parent 1 and Parent 2 cleanly
        this.parent1 = this.parent2;
        this.parent2 = v;
        this.rebuildGreenhouseUI();
      });

      this.ghParentPanel.add(item);
    });

    // Gene Splicer Button (bottom of left panel)
    const spliceW = leftW - 24;
    const spliceH = compact ? 46 : 56;
    const spliceY = bodyH / 2 - spliceH * 0.5 - 12;
    const spliceBtn = this.add.container(0, spliceY);
    const spliceBg = this.add.graphics();
    const canAffordSplice = this.trust >= 25;

    spliceBg.fillStyle(this.geneSplicerArmed ? 0x7b1fa2 : canAffordSplice ? 0x1b4b5a : 0x8ea6b0, 1);
    spliceBg.lineStyle(2.5, this.geneSplicerArmed ? 0xffd166 : 0x11323f, 1);
    spliceBg.fillRoundedRect(-spliceW / 2, -spliceH / 2, spliceW, spliceH, 10);
    spliceBg.strokeRoundedRect(-spliceW / 2, -spliceH / 2, spliceW, spliceH, 10);

    const spliceLbl = this.add
      .text(
        0,
        0,
        this.geneSplicerArmed
          ? 'GENE SPLICER ARMED! (Codominant)'
          : 'ARM GENE SPLICER (25 TRUST)',
        {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '11.5px' : '13px',
          fontStyle: 'bold',
          color: '#ffffff',
          align: 'center',
        }
      )
      .setOrigin(0.5);

    spliceBtn.add([spliceBg, spliceLbl]);
    spliceBtn.setInteractive(
      new Phaser.Geom.Rectangle(-spliceW / 2, -spliceH / 2, spliceW, spliceH),
      Phaser.Geom.Rectangle.Contains
    );
    spliceBtn.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.paused) return;
      if (this.geneSplicerArmed) {
        this.geneSplicerArmed = false;
        this.trust += 25;
        this.audio.playSfx('sfx_click', 0.4);
      } else if (this.trust >= 25) {
        this.trust -= 25;
        this.geneSplicerArmed = true;
        this.audio.playSfx('sfx_bloom', 0.55);
      } else {
        this.audio.playSfx('sfx_clump', 0.35);
        this.spawnFloatingText(leftX, panelY + spliceY - 24, 'Earn 25 Trust in Blood Bank!', '#c81e37', 14);
        return;
      }
      this.refreshHudText();
      this.rebuildGreenhouseUI();
    });
    this.ghParentPanel.add(spliceBtn);

    // ---- RIGHT PANEL: BREEDING BENCH & PUNNETT SQUARE ----
    const rightX = startX + leftW + 16 + rightW * 0.5;
    this.ghBenchPanel.setPosition(rightX, panelY);

    const rightBg = this.add.graphics();
    rightBg.fillStyle(0xf8fdfc, 0.93);
    rightBg.lineStyle(2.5, 0x205c6b, 1);
    rightBg.fillRoundedRect(-rightW / 2, -bodyH / 2, rightW, bodyH, 14);
    rightBg.strokeRoundedRect(-rightW / 2, -bodyH / 2, rightW, bodyH, 14);
    this.ghBenchPanel.add(rightBg);

    const benchTitle = this.add
      .text(0, -bodyH / 2 + (compact ? 16 : 20), 'BREEDING BENCH & PUNNETT SQUARE', {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#11323f',
      })
      .setOrigin(0.5);
    this.ghBenchPanel.add(benchTitle);

    const previewOutcome = crossSnapdragons(this.parent1, this.parent2, this.geneSplicerArmed);
    const p1Meta = FLOWER_META[this.parent1];
    const p2Meta = FLOWER_META[this.parent2];

    // Parent 1 × Parent 2 display on left half of bench
    const crossX = -rightW * 0.25;
    const crossY = -bodyH * 0.1;
    const pScale = compact ? 0.28 : 0.38;

    const p1Sprite = this.add.image(crossX - 48, crossY, 'snapdragons_sheet', p1Meta.frame).setScale(pScale);
    const timesText = this.add
      .text(crossX, crossY, '×', {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? '22px' : '28px',
        fontStyle: 'bold',
        color: '#1b4b5a',
      })
      .setOrigin(0.5);
    const p2Sprite = this.add.image(crossX + 48, crossY, 'snapdragons_sheet', p2Meta.frame).setScale(pScale);

    const crossFormula = this.add
      .text(crossX, crossY + (compact ? 38 : 50), `${p1Meta.genotype}  ×  ${p2Meta.genotype}`, {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#175466',
      })
      .setOrigin(0.5);

    this.ghBenchPanel.add([p1Sprite, timesText, p2Sprite, crossFormula]);

    // 2x2 Punnett Square on right half of bench
    const punnettX = rightW * 0.19;
    const punnettY = -bodyH * 0.08;
    const cell = compact ? 38 : 48;

    const punnettG = this.add.graphics();
    // Headers (Parent 2 alleles on top, Parent 1 alleles on left)
    for (let i = 0; i < 2; i++) {
      this.ghBenchPanel.add(
        this.add
          .text(punnettX - cell * 0.5 + i * cell, punnettY - cell - 12, p2Meta.alleles[i], {
            fontFamily: FONT_FAMILY,
            fontSize: compact ? '12px' : '14px',
            fontStyle: 'bold',
            color: '#1b4b5a',
          })
          .setOrigin(0.5)
      );
      this.ghBenchPanel.add(
        this.add
          .text(punnettX - cell - 14, punnettY - cell * 0.5 + i * cell, p1Meta.alleles[i], {
            fontFamily: FONT_FAMILY,
            fontSize: compact ? '12px' : '14px',
            fontStyle: 'bold',
            color: '#1b4b5a',
          })
          .setOrigin(0.5)
      );
    }

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const out = previewOutcome.punnett[r * 2 + c];
        const outMeta = FLOWER_META[out.variety];
        const cx = punnettX - cell + c * cell;
        const cy = punnettY - cell + r * cell;
        punnettG.fillStyle(outMeta.accentColor, 0.16);
        punnettG.lineStyle(2, 0x205c6b, 1);
        punnettG.fillRect(cx, cy, cell, cell);
        punnettG.strokeRect(cx, cy, cell, cell);

        this.ghBenchPanel.add(
          this.add
            .text(cx + cell * 0.5, cy + cell * 0.5, out.genotype, {
              fontFamily: FONT_FAMILY,
              fontSize: compact ? '12px' : '14px',
              fontStyle: 'bold',
              color: outMeta.hexColor,
            })
            .setOrigin(0.5)
        );
      }
    }
    this.ghBenchPanel.add(punnettG);

    const ratioText = this.add
      .text(punnettX, punnettY + cell + (compact ? 14 : 18), previewOutcome.summary, {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? '11px' : '12.5px',
        fontStyle: 'bold',
        color: '#2e5d6b',
      })
      .setOrigin(0.5);
    this.ghBenchPanel.add(ratioText);

    // Last harvested indicator (if any)
    if (this.lastHarvested) {
      const hMeta = FLOWER_META[this.lastHarvested];
      const harvTxt = this.add
        .text(crossX, crossY + (compact ? 56 : 72), `Last Bloom: ${hMeta.name} (${hMeta.genotype})`, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '11px' : '12.5px',
          fontStyle: 'bold',
          color: hMeta.hexColor,
        })
        .setOrigin(0.5);
      this.ghBenchPanel.add(harvTxt);
    }

    // CROSS & BLOOM Primary Action Button
    const breedW = Math.min(260, rightW - 36);
    const breedH = compact ? 42 : 50;
    const breedY = bodyH / 2 - breedH * 0.5 - 12;
    const breedBtn = this.add.container(0, breedY);
    const breedBg = this.add.graphics();
    breedBg.fillStyle(0x0f8a77, 1);
    breedBg.lineStyle(2.5, 0x075247, 1);
    breedBg.fillRoundedRect(-breedW / 2, -breedH / 2, breedW, breedH, 10);
    breedBg.strokeRoundedRect(-breedW / 2, -breedH / 2, breedW, breedH, 10);

    const breedLbl = this.add
      .text(0, 0, this.geneSplicerArmed ? 'SPLICE & BLOOM' : 'CROSS & BLOOM', {
        fontFamily: FONT_FAMILY,
        fontSize: compact ? '15px' : '17px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    breedBtn.add([breedBg, breedLbl]);
    breedBtn.setInteractive(
      new Phaser.Geom.Rectangle(-breedW / 2, -breedH / 2, breedW, breedH),
      Phaser.Geom.Rectangle.Contains
    );
    breedBtn.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.paused) return;
      this.performSnapdragonCross(rightX, panelY);
    });
    this.ghBenchPanel.add(breedBtn);
  }

  private performSnapdragonCross(fxX: number, fxY: number): void {
    const outcome = crossSnapdragons(this.parent1, this.parent2, this.geneSplicerArmed);
    const result = outcome.chosen;
    const meta = FLOWER_META[result.variety];

    if (this.geneSplicerArmed) {
      this.geneSplicerArmed = false;
    }

    this.lastHarvested = result.variety;
    this.blooms++;

    if (result.variety === 'pink' && !this.unlockedPinkSeed) {
      this.unlockedPinkSeed = true;
    }
    if (result.variety === 'mutant') {
      this.mutants++;
    }

    this.audio.playSfx('sfx_bloom', 0.72);
    this.spawnBurstParticles(fxX, fxY - 20, meta.accentColor, 20);

    let pts = result.variety === 'mutant' ? 220 : result.variety === 'pink' ? 95 : 55;
    let trustGain = result.variety === 'mutant' ? 20 : 8;

    if (result.variety === this.currentOrder.target) {
      pts += this.currentOrder.rewardScore;
      trustGain += this.currentOrder.rewardTrust;
      this.spawnFloatingText(
        fxX,
        fxY - 46,
        `ORDER COMPLETE! ${meta.name.toUpperCase()} (+${pts})`,
        meta.hexColor,
        19
      );
      this.currentOrderIndex = (this.currentOrderIndex + 1) % FLOWER_ORDERS.length;
      this.currentOrder = FLOWER_ORDERS[this.currentOrderIndex];
    } else {
      this.spawnFloatingText(
        fxX,
        fxY - 40,
        `BLOOMED: ${meta.name} (${result.genotype}) +${pts}`,
        meta.hexColor,
        17
      );
    }

    this.addScore(pts);
    this.trust += trustGain;
    this.refreshHudText();
    this.rebuildGreenhouseUI();
  }

  // ==================== FLASH DISASTERS ====================

  public triggerDisaster(type: DisasterType): void {
    this.disaster = type;
    if (type === 'none') {
      this.disasterTimeLeft = 0;
      this.disasterBannerRoot.setVisible(false);
      this.ambulanceSprite.setVisible(false);
      this.flashlightImage.setVisible(false);
      this.applyLayout();
      return;
    }

    if (type === 'ambulance_rush') {
      this.disasterTimeLeft = 18;
      this.ambulanceX = -80;
      this.ambulanceSprite.setVisible(true);
      this.audio.playSfx('sfx_siren', 0.55);
      // Spawn an immediate urgent trauma patient if a slot is open
      const openIdx = this.patients.findIndex((p) => p === null);
      if (openIdx >= 0) this.spawnPatientInSlot(openIdx, true);
    } else if (type === 'power_outage') {
      this.disasterTimeLeft = 15;
      this.ambulanceSprite.setVisible(false);
      this.audio.playSfx('sfx_click', 0.7);
      this.flashlightImage.setVisible(true);
      this.redrawFlashlight(this.pointerX, this.pointerY);
    } else if (type === 'weed_outbreak') {
      this.disasterTimeLeft = 20;
      this.ambulanceSprite.setVisible(false);
      this.audio.playSfx('sfx_weed', 0.6);
      this.spawnRogueWeeds(3);
    }

    this.disasterBannerRoot.setVisible(true);
    this.updateDisasterBannerText();
    this.refreshHudText();
    this.applyLayout();
  }

  private spawnRogueWeeds(count: number): void {
    const spots = [
      { x: 0.24, y: 0.52 },
      { x: 0.52, y: 0.44 },
      { x: 0.74, y: 0.58 },
      { x: 0.38, y: 0.68 },
    ];
    for (let i = 0; i < count; i++) {
      if (this.weeds.length >= 4) break;
      const spot = spots[i % spots.length];
      const container = this.add.container(spot.x * this.viewW, spot.y * this.viewH);
      const pulse = this.add.circle(0, 0, 44, 0x9b22d6, 0.22);
      const sprite = this.add.image(0, 0, 'rogue_weed').setScale(0.36);

      const tapLbl = this.add
        .text(0, 42, 'TAP WEED!', {
          fontFamily: FONT_FAMILY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: '#7b1fa2',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);

      container.add([pulse, sprite, tapLbl]);
      container.setInteractive(new Phaser.Geom.Circle(0, 0, 52), Phaser.Geom.Circle.Contains);

      const weedView: WeedView = {
        id: this.nextEntityId++,
        container,
        sprite,
        pulse,
        normX: spot.x,
        normY: spot.y,
      };

      container.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.paused) return;
        this.audio.playSfx('sfx_weed', 0.7);
        this.spawnBurstParticles(container.x, container.y, 0x9b22d6, 14);
        this.spawnFloatingText(container.x, container.y - 24, 'WEED CLEARED! +60', '#7b1fa2', 16);
        this.addScore(60);
        this.trust += 5;
        container.destroy();
        this.weeds = this.weeds.filter((w) => w.id !== weedView.id);
        if (this.weeds.length === 0 && this.disaster === 'weed_outbreak') {
          this.triggerDisaster('none');
        }
        this.refreshHudText();
      });

      this.weeds.push(weedView);
      this.ghWeedRoot.add(container);
    }
  }

  private updateDisasterBannerText(): void {
    const secs = Math.ceil(this.disasterTimeLeft);
    if (this.disaster === 'ambulance_rush') {
      this.disasterText.setText(`AMBULANCE RUSH! +50% BONUS — ${secs}s`);
    } else if (this.disaster === 'power_outage') {
      this.disasterText.setText(`POWER OUTAGE — SWEEP FLASHLIGHT TO READ LABELS (${secs}s)`);
    } else if (this.disaster === 'weed_outbreak') {
      this.disasterText.setText(
        `ROGUE WEED MUTATIONS IN GREENHOUSE! (${this.weeds.length} LEFT — ${secs}s)`
      );
    }
  }

  // ==================== UPDATE & SIMULATION ====================

  public update(_time: number, delta: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.screen !== 'playing' || this.paused) return;
    this.elapsedPlayTime += dt;

    // Update patient timers
    for (let i = 0; i < this.patients.length; i++) {
      const p = this.patients[i];
      if (!p) continue;
      p.data.timeRemaining -= dt;
      this.redrawPatientTimerBar(p);

      if (p.data.timeRemaining <= 0) {
        this.audio.playSfx('sfx_clump', 0.65);
        this.combo = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.spawnFloatingText(p.container.x, p.container.y, 'PATIENT TIMED OUT!', '#c81e37', 17);
        p.container.destroy();
        this.patients[i] = null;
        this.refreshHudText();

        if (this.lives <= 0) {
          this.triggerGameOver('An emergency patient waited too long for a compatible pack.');
          return;
        }
      }
    }

    // Spawn new patients
    const activeCount = this.patients.filter((p) => p !== null).length;
    const spawnInterval =
      this.disaster === 'ambulance_rush'
        ? 3.8
        : Math.max(4.5, 8.5 - this.wave * 0.55);

    this.patientSpawnTimer -= dt;
    if (activeCount === 0 || (this.patientSpawnTimer <= 0 && activeCount < 3)) {
      const freeSlot = this.patients.findIndex((p) => p === null);
      if (freeSlot >= 0) {
        this.spawnPatientInSlot(freeSlot, this.disaster === 'ambulance_rush' && Math.random() < 0.45);
        this.patientSpawnTimer = spawnInterval;
      }
    }

    // Disaster scheduling & countdown
    if (this.disaster !== 'none') {
      this.disasterTimeLeft -= dt;
      this.updateDisasterBannerText();

      if (this.disaster === 'ambulance_rush') {
        this.ambulanceX += dt * 130;
        if (this.ambulanceX > this.viewW + 100) this.ambulanceX = -100;
        this.ambulanceSprite.x = this.ambulanceX;
      }

      if (this.disaster === 'power_outage') {
        if (
          Math.abs(this.pointerX - this.lastFlashDrawX) > 2 ||
          Math.abs(this.pointerY - this.lastFlashDrawY) > 2
        ) {
          this.lastFlashDrawX = this.pointerX;
          this.lastFlashDrawY = this.pointerY;
          this.redrawFlashlight(this.pointerX, this.pointerY);
        }
      }

      if (this.disasterTimeLeft <= 0) {
        if (this.disaster === 'weed_outbreak' && this.weeds.length > 0) {
          // Clear remaining weeds at end of event
          for (const w of this.weeds) w.container.destroy();
          this.weeds = [];
        }
        this.triggerDisaster('none');
      }
    } else {
      this.nextDisasterTimer -= dt;
      if (this.nextDisasterTimer <= 0) {
        const order: DisasterType[] = ['ambulance_rush', 'power_outage', 'weed_outbreak'];
        const chosen = order[this.disasterCycleIndex % order.length];
        this.disasterCycleIndex++;
        this.nextDisasterTimer = 26;
        this.triggerDisaster(chosen);
      }
    }
  }

  private addScore(pts: number): void {
    this.score += pts;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveBestScore(this.bestScore);
    }
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    this.paused = true;
    this.flashlightImage.setVisible(false);
    this.ui.showGameOver({
      score: this.score,
      bestScore: this.bestScore,
      transfusions: this.transfusions,
      blooms: this.blooms,
      mutants: this.mutants,
      reason,
    });
  }

  // ==================== VISUAL EFFECTS ====================

  private spawnBurstParticles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 30 + Math.random() * 65;
      const dot = this.add.circle(x, y, 4 + Math.random() * 4, color, 0.95);
      this.fxRoot.add(dot);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 420 + Math.random() * 200,
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    message: string,
    color: string,
    fontSize = 18
  ): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: FONT_FAMILY,
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color,
        stroke: '#ffffff',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.fxRoot.add(txt);
    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  // ==================== RESPONSIVE LAYOUT ====================

  private applyLayout(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 780;
    const hudH = compact ? 46 : 54;

    // Cover backgrounds cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.labBg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
    this.greenhouseBg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Flashlight stretches across viewport
    this.flashlightImage.setDisplaySize(w, h);

    // HUD Bar
    this.hudBarBg.clear();
    this.hudBarBg.fillStyle(0xf6fcfb, 0.96);
    this.hudBarBg.fillRect(0, 0, w, hudH);
    this.hudBarBg.lineStyle(2, 0xbadbd6, 1);
    this.hudBarBg.lineBetween(0, hudH, w, hudH);

    const cy = hudH * 0.5;
    const isBlood = this.station === 'blood_bank';

    // Station tabs on left (inset cleanly from top-left host menu)
    const tabW = compact ? 106 : 130;
    const tabH = compact ? 32 : 36;
    const leftPad = compact ? 16 : 20;

    this.tabBloodBtn.setPosition(leftPad + tabW * 0.5, cy);
    this.tabBloodBg.clear();
    this.tabBloodBg.fillStyle(isBlood ? 0xd7263d : 0xe3f2f0, 1);
    this.tabBloodBg.lineStyle(2, isBlood ? 0x8f1023 : 0x8ab8b4, 1);
    this.tabBloodBg.fillRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
    this.tabBloodBg.strokeRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
    this.tabBloodLabel
      .setFontSize(compact ? '11.5px' : '13.5px')
      .setColor(isBlood ? '#ffffff' : '#163d4a');

    this.tabGreenBtn.setPosition(leftPad + tabW + 8 + tabW * 0.5, cy);
    this.tabGreenBg.clear();
    const weedAlert = this.weeds.length > 0 && isBlood;
    this.tabGreenBg.fillStyle(!isBlood ? 0x0f8a77 : weedAlert ? 0x8e24aa : 0xe3f2f0, 1);
    this.tabGreenBg.lineStyle(2, !isBlood ? 0x075247 : weedAlert ? 0xffd166 : 0x8ab8b4, 1);
    this.tabGreenBg.fillRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
    this.tabGreenBg.strokeRoundedRect(-tabW / 2, -tabH / 2, tabW, tabH, 8);
    this.tabGreenLabel
      .setFontSize(compact ? '11.5px' : '13.5px')
      .setColor(!isBlood || weedAlert ? '#ffffff' : '#163d4a');

    // Right buttons (Chart + Mute)
    const rightBtnW = compact ? 64 : 74;
    const rightBtnH = compact ? 30 : 34;
    this.muteBtn.setPosition(w - 14 - rightBtnW * 0.5, cy);
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0xe3f2f0, 1);
    this.muteBtnBg.lineStyle(2, 0x205c6b, 1);
    this.muteBtnBg.fillRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);
    this.muteBtnBg.strokeRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);
    this.muteBtnLabel.setFontSize(compact ? '11px' : '12.5px');

    this.chartBtn.setPosition(w - 14 - rightBtnW - 8 - rightBtnW * 0.5, cy);
    this.chartBtnBg.clear();
    this.chartBtnBg.fillStyle(0x1b4b5a, 1);
    this.chartBtnBg.lineStyle(2, 0x0f2d38, 1);
    this.chartBtnBg.fillRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);
    this.chartBtnBg.strokeRoundedRect(-rightBtnW / 2, -rightBtnH / 2, rightBtnW, rightBtnH, 8);

    // Center metrics evenly spaced between tabs and right buttons
    const metricsLeft = leftPad + tabW * 2 + 20;
    const metricsRight = w - 14 - rightBtnW * 2 - 20;
    const metricsSpan = Math.max(180, metricsRight - metricsLeft);
    const fontSize = compact ? '12.5px' : '15px';

    this.scoreText.setPosition(metricsLeft + metricsSpan * 0.16, cy).setFontSize(fontSize);
    this.trustText.setPosition(metricsLeft + metricsSpan * 0.44, cy).setFontSize(fontSize);
    this.livesText
      .setPosition(metricsLeft + metricsSpan * 0.7, cy)
      .setFontSize(compact ? '15px' : '18px');
    this.waveText.setPosition(metricsLeft + metricsSpan * 0.9, cy).setFontSize(fontSize);

    // Disaster Banner
    const bannerH = 32;
    this.disasterBannerRoot.setPosition(0, hudH + bannerH * 0.5);
    this.disasterBg.clear();
    const bannerColor =
      this.disaster === 'power_outage'
        ? 0x162936
        : this.disaster === 'weed_outbreak'
        ? 0x7b1fa2
        : 0xc81e37;
    this.disasterBg.fillStyle(bannerColor, 0.95);
    this.disasterBg.fillRect(0, -bannerH / 2, w, bannerH);
    this.disasterText.setPosition(w * 0.5, 0).setFontSize(compact ? '12px' : '14px');

    // Blood Bank Patients & Donor Bags
    for (let i = 0; i < this.patients.length; i++) {
      const p = this.patients[i];
      if (p) this.layoutPatientCard(p, i);
    }
    this.layoutDonorBags();

    // Counter hint
    this.counterHintText
      .setPosition(w * 0.5, h - (compact ? 14 : 18))
      .setFontSize(compact ? '11.5px' : '13.5px');

    // Greenhouse weeds & layout
    for (const weed of this.weeds) {
      weed.container.setPosition(weed.normX * w, weed.normY * h);
    }
    this.rebuildGreenhouseUI();
  }

  private layoutPatientCard(card: PatientCardView, slotIndex: number): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 780;
    const hudH = compact ? 46 : 54;
    const topSafe = hudH + (this.disaster !== 'none' ? 42 : 16);

    const gap = compact ? 10 : 18;
    const cardW = Math.min(310, Math.floor((w - 32 - gap * 2) / 3));
    const cardH = compact ? Math.min(138, h * 0.36) : Math.min(182, h * 0.30);
    card.cardW = cardW;
    card.cardH = cardH;

    const totalW = cardW * 3 + gap * 2;
    const startX = (w - totalW) * 0.5 + cardW * 0.5;
    const cx = startX + slotIndex * (cardW + gap);
    const cy = topSafe + cardH * 0.5 + (compact ? 4 : 12);

    card.container.setPosition(cx, cy);
    card.hitZone.setSize(cardW, cardH);

    // Card background
    card.bg.clear();
    card.bg.fillStyle(0xf9fdfd, 0.96);
    card.bg.lineStyle(card.data.isTrauma ? 3.5 : 2.5, card.data.isTrauma ? 0xd7263d : 0x205c6b, 1);
    card.bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
    card.bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);

    // Portrait on left
    const pScale = compact ? 0.13 : 0.18;
    card.portrait.setPosition(-cardW / 2 + (compact ? 36 : 48), -cardH * 0.02).setScale(pScale);

    // Text column on right of portrait
    const tx = -cardW / 2 + (compact ? 72 : 94);
    card.nameText
      .setPosition(tx, -cardH / 2 + (compact ? 18 : 24))
      .setFontSize(compact ? '13px' : '16px');
    card.traumaBadge
      .setPosition(tx, -cardH / 2 + (compact ? 36 : 45))
      .setFontSize(compact ? '9.5px' : '11px');

    // Blood Type badge top-right
    const badgeW = compact ? 42 : 52;
    const badgeH = compact ? 32 : 40;
    const bx = cardW / 2 - badgeW * 0.5 - 10;
    const by = -cardH / 2 + badgeH * 0.5 + 10;
    card.typeBadgeBg.clear();
    card.typeBadgeBg.fillStyle(0xd7263d, 1);
    card.typeBadgeBg.fillRoundedRect(bx - badgeW / 2, by - badgeH / 2, badgeW, badgeH, 8);
    card.typeText.setPosition(bx, by).setFontSize(compact ? '19px' : '24px');

    // Genotype & Antigen/Antibody details
    card.genoText
      .setPosition(tx, cardH * 0.04)
      .setFontSize(compact ? '11.5px' : '13.5px');
    card.agAbText
      .setPosition(tx, cardH * 0.15)
      .setFontSize(compact ? '10px' : '11.5px');

    this.redrawPatientTimerBar(card);
  }

  private redrawPatientTimerBar(card: PatientCardView): void {
    const barW = card.cardW - 20;
    const barH = 8;
    const bx = -barW / 2;
    const by = card.cardH / 2 - 14;
    const pct = Phaser.Math.Clamp(card.data.timeRemaining / card.data.maxTime, 0, 1);

    card.timerBarBg.clear();
    card.timerBarBg.fillStyle(0xd6e9e6, 1);
    card.timerBarBg.fillRoundedRect(bx, by, barW, barH, 4);

    card.timerBarFill.clear();
    const fillColor = pct > 0.5 ? 0x10b981 : pct > 0.25 ? 0xf59e0b : 0xd7263d;
    card.timerBarFill.fillStyle(fillColor, 1);
    card.timerBarFill.fillRoundedRect(bx, by, Math.max(4, barW * pct), barH, 4);
  }

  private layoutDonorBags(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 780;
    const count = this.donorBags.length;
    if (count === 0) return;

    const spacing = Math.min(compact ? 116 : 164, (w - 40) / count);
    const totalW = spacing * (count - 1);
    const startX = w * 0.5 - totalW * 0.5;
    const counterY = h * (compact ? 0.74 : 0.76);
    const bagSpriteScale = compact ? 0.34 : 0.46;

    for (let i = 0; i < count; i++) {
      const bag = this.donorBags[i];
      if (!bag) continue;
      bag.homeX = startX + i * spacing;
      bag.homeY = counterY;
      bag.sprite.setScale(bagSpriteScale);
      bag.shadow.setPosition(0, compact ? 42 : 58).setScale(compact ? 0.78 : 1);
      bag.typeText
        .setPosition(0, compact ? -4 : -6)
        .setFontSize(compact ? '20px' : '26px');
      bag.genoText
        .setPosition(0, compact ? 12 : 16)
        .setFontSize(compact ? '10px' : '12px');
      bag.agText
        .setPosition(0, compact ? 36 : 48)
        .setFontSize(compact ? '10px' : '11px');

      if (!bag.isDragging) {
        bag.container.setPosition(
          bag.homeX,
          bag.data.id === this.selectedBagId ? bag.homeY - 12 : bag.homeY
        );
      }
    }
  }

  private refreshHudText(): void {
    this.scoreText.setText(`SCORE ${this.score}`);
    this.trustText.setText(`TRUST ${this.trust}`);
    this.livesText.setText('♥ '.repeat(this.lives).trim() || '—');
    this.waveText.setText(`WAVE ${this.wave}`);

    const weedTag = this.weeds.length > 0 ? ` (${this.weeds.length}!)` : '';
    this.tabGreenLabel.setText(`GREENHOUSE${weedTag}`);
  }

  // ==================== WINDOW.GAME HANDLE ====================

  private getSnapshotState(): GameHandleState {
    const selectedBag = this.donorBags.find((b) => b && b.data.id === this.selectedBagId);
    return {
      screen: this.screen,
      station: this.station,
      score: this.score,
      bestScore: this.bestScore,
      trust: this.trust,
      lives: this.lives,
      wave: this.wave,
      transfusions: this.transfusions,
      blooms: this.blooms,
      mutants: this.mutants,
      disaster: this.disaster,
      disasterTimeLeft: Number(this.disasterTimeLeft.toFixed(1)),
      activePatients: this.patients.filter((p) => p !== null).length,
      activeWeeds: this.weeds.length,
      player: {
        x: Math.round(this.pointerX),
        y: Math.round(this.pointerY),
        selectedBagType: selectedBag ? selectedBag.data.bloodType : null,
      },
    };
  }

  private registerWindowGameHandle(): void {
    const self = this;
    window.game = {
      get state(): GameHandleState {
        return self.getSnapshotState();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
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
      switchStation(station: StationId): void {
        self.switchStation(station);
      },
      triggerDisaster(type: DisasterType): void {
        self.triggerDisaster(type);
      },
    };
  }
}

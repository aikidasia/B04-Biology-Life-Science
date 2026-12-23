import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { isCoarsePointer, loadSaveRecord, persistSaveRecord } from '../platform';
import {
  CAUTION_HIGH,
  CAUTION_LOW,
  DAILY_SCHEDULE,
  GLUCOSE_MAX,
  GLUCOSE_MIN,
  GlucoseSimulation,
  TARGET_HIGH,
  TARGET_LOW,
} from '../simulation';
import { GameScreen, GlucoseZone, SaveRecord, SimulationSnapshot } from '../types';

interface FlowParticle {
  t: number; // 0..1 along path
  speed: number;
  path: 'pancreas_liver' | 'pancreas_muscle' | 'liver_blood' | 'blood_muscle';
  color: number;
  size: number;
}

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  pad: number;
  gap: number;
  compact: boolean;
  topBar: RectBox;
  timeline: RectBox;
  graphPanel: RectBox;
  graphInner: RectBox;
  organPanel: RectBox;
  glycogenBox: RectBox;
  insulinBtn: RectBox;
  glucagonBtn: RectBox;
  pauseBtn: RectBox;
  muteBtn: RectBox;
  pancreasPos: { x: number; y: number };
  liverPos: { x: number; y: number };
  musclePos: { x: number; y: number };
  organScale: number;
}

export class DashboardScene extends Phaser.Scene {
  public sim!: GlucoseSimulation;
  public audio!: AudioManager;
  public screen: GameScreen = 'title';
  private saveRecord: SaveRecord = { bestScore: 0, bestTimeInRange: 0, muted: false };

  // Layout & background
  private layout!: LayoutMetrics;
  private bgImage!: Phaser.GameObjects.Image;

  // Dynamic graphics layers
  private panelBgGfx!: Phaser.GameObjects.Graphics;
  private graphGfx!: Phaser.GameObjects.Graphics;
  private organFlowGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private edgeGlowGfx!: Phaser.GameObjects.Graphics;

  // Organ hologram sprites
  private pancreasSprite!: Phaser.GameObjects.Image;
  private liverSprite!: Phaser.GameObjects.Image;
  private muscleSprite!: Phaser.GameObjects.Image;

  // HUD text elements
  private clockText!: Phaser.GameObjects.Text;
  private eventNameText!: Phaser.GameObjects.Text;
  private upcomingText!: Phaser.GameObjects.Text;
  private scoreLabelText!: Phaser.GameObjects.Text;
  private scoreValText!: Phaser.GameObjects.Text;
  private tirLabelText!: Phaser.GameObjects.Text;
  private tirValText!: Phaser.GameObjects.Text;
  private stabilityLabelText!: Phaser.GameObjects.Text;
  private stabilityValText!: Phaser.GameObjects.Text;
  private pauseIconText!: Phaser.GameObjects.Text;
  private muteIconText!: Phaser.GameObjects.Text;

  // Graph panel texts
  private graphTitleText!: Phaser.GameObjects.Text;
  private glucoseReadoutText!: Phaser.GameObjects.Text;
  private glucoseUnitText!: Phaser.GameObjects.Text;
  private zoneBadgeText!: Phaser.GameObjects.Text;
  private bpmText!: Phaser.GameObjects.Text;
  private feedbackBannerText!: Phaser.GameObjects.Text;
  private yAxisLabels: Phaser.GameObjects.Text[] = [];
  private targetBandLabel!: Phaser.GameObjects.Text;

  // Organ & Glycogen texts
  private organHeaderText!: Phaser.GameObjects.Text;
  private pancreasLabel!: Phaser.GameObjects.Text;
  private pancreasStateLabel!: Phaser.GameObjects.Text;
  private liverLabel!: Phaser.GameObjects.Text;
  private liverStateLabel!: Phaser.GameObjects.Text;
  private muscleLabel!: Phaser.GameObjects.Text;
  private muscleStateLabel!: Phaser.GameObjects.Text;
  private glycogenTitleText!: Phaser.GameObjects.Text;
  private glycogenPctText!: Phaser.GameObjects.Text;
  private glycogenWarnText!: Phaser.GameObjects.Text;

  // Valve button texts & interactive zones
  private insulinTitleText!: Phaser.GameObjects.Text;
  private insulinSubText!: Phaser.GameObjects.Text;
  private insulinKeyText!: Phaser.GameObjects.Text;
  private glucagonTitleText!: Phaser.GameObjects.Text;
  private glucagonSubText!: Phaser.GameObjects.Text;
  private glucagonKeyText!: Phaser.GameObjects.Text;

  private insulinZone!: Phaser.GameObjects.Zone;
  private glucagonZone!: Phaser.GameObjects.Zone;
  private pauseZone!: Phaser.GameObjects.Zone;
  private muteZone!: Phaser.GameObjects.Zone;

  // Overlays (Title, Pause, End Summary)
  private titleContainer!: Phaser.GameObjects.Container;
  private titleDimmer!: Phaser.GameObjects.Rectangle;
  private titleCardGfx!: Phaser.GameObjects.Graphics;
  private titleStartZone!: Phaser.GameObjects.Zone;
  private titleBestText!: Phaser.GameObjects.Text;

  private pauseContainer!: Phaser.GameObjects.Container;
  private pauseResumeZone!: Phaser.GameObjects.Zone;
  private pauseRestartZone!: Phaser.GameObjects.Zone;

  private endContainer!: Phaser.GameObjects.Container;
  private endCardGfx!: Phaser.GameObjects.Graphics;
  private endTitleText!: Phaser.GameObjects.Text;
  private endSubtitleText!: Phaser.GameObjects.Text;
  private endScoreVal!: Phaser.GameObjects.Text;
  private endTirVal!: Phaser.GameObjects.Text;
  private endGradeVal!: Phaser.GameObjects.Text;
  private endTakeawayText!: Phaser.GameObjects.Text;
  private endPlayAgainZone!: Phaser.GameObjects.Zone;

  // Input state
  private keyInsulin = false;
  private keyGlucagon = false;
  private ptrInsulin = false;
  private ptrGlucagon = false;
  private padInsulin = false;
  private padGlucagon = false;
  private overrideValves: { insulin: boolean; glucagon: boolean } | null = null;
  private activePointers = new Map<number, 'insulin' | 'glucagon'>();

  // Visual juice & timers
  private animTime = 0;
  private heartbeatPhase = 0;
  private warningPipTimer = 0;
  private particles: FlowParticle[] = [];
  private particleSpawnAccum = 0;
  private eventFlashAlpha = 0;
  private eventFlashColor = 0x38bdf8;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private coarsePointer = false;

  constructor() {
    super({ key: 'DashboardScene' });
  }

  public preload(): void {
    this.load.image('dashboard_bg', 'assets/backgrounds/dashboard_bg.png');
    this.load.image('organ_pancreas', 'assets/sprites/organ_pancreas.png');
    this.load.image('organ_liver', 'assets/sprites/organ_liver.png');
    this.load.image('organ_muscle', 'assets/sprites/organ_muscle.png');
  }

  public init(): void {
    this.screen = 'title';
    this.keyInsulin = false;
    this.keyGlucagon = false;
    this.ptrInsulin = false;
    this.ptrGlucagon = false;
    this.padInsulin = false;
    this.padGlucagon = false;
    this.overrideValves = null;
    this.activePointers.clear();
    this.particles = [];
    this.animTime = 0;
    this.heartbeatPhase = 0;
    this.warningPipTimer = 0;
    this.eventFlashAlpha = 0;
  }

  public create(): void {
    this.coarsePointer = isCoarsePointer();
    this.sim = new GlucoseSimulation();
    this.audio = new AudioManager(this.saveRecord.muted);

    loadSaveRecord().then((rec) => {
      this.saveRecord = rec;
      if (rec.muted && !this.audio.isMuted()) {
        this.audio.toggleMute();
        this.updateMuteLabel();
      }
      this.refreshTitleBestText();
    });

    this.sim.onEventChange = (ev) => {
      this.eventFlashAlpha = 0.45;
      this.eventFlashColor = ev.color;
      this.audio.playEventAlert();
    };

    this.sim.onOutcome = (outcome) => {
      this.handleGameOver(outcome);
    };

    // Background image
    this.bgImage = this.add.image(0, 0, 'dashboard_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Graphics layers
    this.panelBgGfx = this.add.graphics().setDepth(2);
    this.graphGfx = this.add.graphics().setDepth(4);
    this.organFlowGfx = this.add.graphics().setDepth(5);
    this.hudGfx = this.add.graphics().setDepth(7);
    this.edgeGlowGfx = this.add.graphics().setDepth(18);

    // Organ sprites
    this.pancreasSprite = this.add.image(0, 0, 'organ_pancreas').setDepth(6);
    this.liverSprite = this.add.image(0, 0, 'organ_liver').setDepth(6);
    this.muscleSprite = this.add.image(0, 0, 'organ_muscle').setDepth(6);

    // Create HUD texts & interactive zones
    this.createHudElements();
    this.createOverlays();
    this.setupInputs();

    // Initial layout
    this.applyLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.audio.setValveActive(null);
    });

    this.setScreen('title');
  }

  private createHudElements(): void {
    const fontMain = '"Chakra Petch", sans-serif';
    const fontMono = '"Space Mono", monospace';

    // Top bar
    this.clockText = this.add.text(0, 0, '07:00 AM', {
      fontFamily: fontMono,
      fontSize: '20px',
      color: '#e2f1ff',
      fontStyle: 'bold',
    }).setDepth(9);

    this.eventNameText = this.add.text(0, 0, 'RESTING HOMEOSTASIS', {
      fontFamily: fontMain,
      fontSize: '15px',
      color: '#38bdf8',
      fontStyle: 'bold',
    }).setDepth(9);

    this.upcomingText = this.add.text(0, 0, 'NEXT: BREAKFAST in 3s', {
      fontFamily: fontMain,
      fontSize: '13px',
      color: '#94a3b8',
    }).setDepth(9);

    this.scoreLabelText = this.add.text(0, 0, 'SCORE', {
      fontFamily: fontMain,
      fontSize: '11px',
      color: '#7dd3fc',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(9);

    this.scoreValText = this.add.text(0, 0, '0', {
      fontFamily: fontMono,
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(9);

    this.tirLabelText = this.add.text(0, 0, 'IN RANGE', {
      fontFamily: fontMain,
      fontSize: '11px',
      color: '#6ee7b7',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(9);

    this.tirValText = this.add.text(0, 0, '100%', {
      fontFamily: fontMono,
      fontSize: '18px',
      color: '#34d399',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(9);

    this.stabilityLabelText = this.add.text(0, 0, 'STABILITY', {
      fontFamily: fontMain,
      fontSize: '11px',
      color: '#cbd5e1',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(9);

    this.stabilityValText = this.add.text(0, 0, '100%', {
      fontFamily: fontMono,
      fontSize: '16px',
      color: '#34d399',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0).setDepth(9);

    this.pauseIconText = this.add.text(0, 0, 'II', {
      fontFamily: fontMono,
      fontSize: '16px',
      color: '#e2f1ff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.muteIconText = this.add.text(0, 0, 'SFX', {
      fontFamily: fontMono,
      fontSize: '12px',
      color: '#6ee7b7',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(10);

    // Graph panel texts
    this.graphTitleText = this.add.text(0, 0, 'BLOOD GLUCOSE', {
      fontFamily: fontMain,
      fontSize: '13px',
      color: '#7dd3fc',
      fontStyle: 'bold',
    }).setDepth(9);

    this.glucoseReadoutText = this.add.text(0, 0, '102', {
      fontFamily: fontMono,
      fontSize: '34px',
      color: '#34d399',
      fontStyle: 'bold',
    }).setOrigin(1, 0.5).setDepth(9);

    this.glucoseUnitText = this.add.text(0, 0, 'mg/dL →', {
      fontFamily: fontMain,
      fontSize: '13px',
      color: '#94a3b8',
      fontStyle: 'bold',
    }).setOrigin(0, 0.5).setDepth(9);

    this.zoneBadgeText = this.add.text(0, 0, 'OPTIMAL', {
      fontFamily: fontMain,
      fontSize: '12px',
      color: '#10b981',
      fontStyle: 'bold',
    }).setOrigin(0, 0.5).setDepth(9);

    this.bpmText = this.add.text(0, 0, '♥ 72 BPM', {
      fontFamily: fontMono,
      fontSize: '13px',
      color: '#fb7185',
      fontStyle: 'bold',
    }).setOrigin(1, 0.5).setDepth(9);

    this.feedbackBannerText = this.add.text(0, 0, 'HOMEOSTASIS OPTIMAL', {
      fontFamily: fontMain,
      fontSize: '13px',
      color: '#6ee7b7',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(9);

    this.targetBandLabel = this.add.text(0, 0, 'TARGET GREEN BAND (80–130)', {
      fontFamily: fontMain,
      fontSize: '11px',
      color: '#34d399',
      fontStyle: 'bold',
    }).setOrigin(0, 0.5).setAlpha(0.75).setDepth(6);

    const ticks = [220, 160, 130, 105, 80, 70, 40];
    this.yAxisLabels = ticks.map((val) =>
      this.add.text(0, 0, `${val}`, {
        fontFamily: fontMono,
        fontSize: '11px',
        color: val === 130 || val === 80 ? '#6ee7b7' : val === 160 || val === 70 ? '#fbbf24' : '#64748b',
      }).setOrigin(1, 0.5).setDepth(6)
    );

    // Organ panel texts
    this.organHeaderText = this.add.text(0, 0, 'ENDOCRINE FEEDBACK LOOP', {
      fontFamily: fontMain,
      fontSize: '13px',
      color: '#7dd3fc',
      fontStyle: 'bold',
    }).setDepth(9);

    const makeOrganLabel = (txt: string, col: string) =>
      this.add.text(0, 0, txt, {
        fontFamily: fontMain,
        fontSize: '12px',
        color: col,
        fontStyle: 'bold',
      }).setOrigin(0.5, 0).setDepth(9);

    const makeOrganState = () =>
      this.add.text(0, 0, 'IDLE', {
        fontFamily: fontMono,
        fontSize: '10px',
        color: '#94a3b8',
      }).setOrigin(0.5, 0).setDepth(9);

    this.pancreasLabel = makeOrganLabel('PANCREAS', '#38bdf8');
    this.pancreasStateLabel = makeOrganState();
    this.liverLabel = makeOrganLabel('LIVER', '#34d399');
    this.liverStateLabel = makeOrganState();
    this.muscleLabel = makeOrganLabel('MUSCLE', '#818cf8');
    this.muscleStateLabel = makeOrganState();

    // Glycogen tank texts
    this.glycogenTitleText = this.add.text(0, 0, 'LIVER GLYCOGEN STORE', {
      fontFamily: fontMain,
      fontSize: '12px',
      color: '#6ee7b7',
      fontStyle: 'bold',
    }).setDepth(9);

    this.glycogenPctText = this.add.text(0, 0, '52%', {
      fontFamily: fontMono,
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(1, 0).setDepth(9);

    this.glycogenWarnText = this.add.text(0, 0, 'LOW RESERVE!', {
      fontFamily: fontMain,
      fontSize: '11px',
      color: '#fb7185',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(10).setVisible(false);

    // Twin Valve button texts
    this.insulinTitleText = this.add.text(0, 0, 'INSULIN VALVE', {
      fontFamily: fontMain,
      fontSize: '20px',
      color: '#e0f2fe',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.insulinSubText = this.add.text(0, 0, '↓ LOWER GLUCOSE  •  + STORE GLYCOGEN', {
      fontFamily: fontMain,
      fontSize: '12px',
      color: '#7dd3fc',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.insulinKeyText = this.add.text(0, 0, this.coarsePointer ? 'HOLD TO SECRETE' : 'HOLD [A] / [←] OR CLICK', {
      fontFamily: fontMono,
      fontSize: '11px',
      color: '#bae6fd',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.glucagonTitleText = this.add.text(0, 0, 'GLUCAGON VALVE', {
      fontFamily: fontMain,
      fontSize: '20px',
      color: '#fef3c7',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.glucagonSubText = this.add.text(0, 0, '↑ RAISE GLUCOSE  •  − TAP GLYCOGEN', {
      fontFamily: fontMain,
      fontSize: '12px',
      color: '#fcd34d',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.glucagonKeyText = this.add.text(0, 0, this.coarsePointer ? 'HOLD TO SECRETE' : 'HOLD [D] / [→] OR CLICK', {
      fontFamily: fontMono,
      fontSize: '11px',
      color: '#fde68a',
    }).setOrigin(0.5, 0.5).setDepth(10);

    // Interactive Zones
    this.insulinZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);
    this.glucagonZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);
    this.pauseZone = this.add.zone(0, 0, 44, 44).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);
    this.muteZone = this.add.zone(0, 0, 44, 44).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setDepth(12);

    this.insulinZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      this.audio.unlock();
      if (this.screen !== 'playing' || this.sim.paused) return;
      this.activePointers.set(ptr.id, 'insulin');
      this.syncPointerValves();
    });

    this.glucagonZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      this.audio.unlock();
      if (this.screen !== 'playing' || this.sim.paused) return;
      this.activePointers.set(ptr.id, 'glucagon');
      this.syncPointerValves();
    });

    this.pauseZone.on('pointerdown', () => {
      this.audio.unlock();
      if (this.screen === 'playing') {
        this.audio.playUiClick();
        this.togglePause();
      }
    });

    this.muteZone.on('pointerdown', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.saveRecord.muted = muted;
      persistSaveRecord(this.saveRecord);
      this.updateMuteLabel();
      if (!muted) this.audio.playUiClick();
    });
  }

  private createOverlays(): void {
    const fontMain = '"Chakra Petch", sans-serif';
    const fontMono = '"Space Mono", monospace';

    // === TITLE OVERLAY ===
    this.titleContainer = this.add.container(0, 0).setDepth(30);
    this.titleDimmer = this.add.rectangle(0, 0, 100, 100, 0x040914, 0.72).setOrigin(0, 0).setInteractive();
    this.titleCardGfx = this.add.graphics();

    const titleHead = this.add.text(0, 0, 'GLUCOSE THERMOSTAT', {
      fontFamily: fontMain,
      fontSize: '36px',
      color: '#e0f2fe',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('titleHead');

    const titleSub = this.add.text(0, 0, 'ENDOCRINE HOMEOSTASIS  •  NEGATIVE FEEDBACK SIMULATOR', {
      fontFamily: fontMono,
      fontSize: '12px',
      color: '#34d399',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('titleSub');

    const tip1 = this.add.text(0, 0, '●  GREEN BAND (80–130 mg/dL): Keep blood sugar steady for a full 24-hour day.', {
      fontFamily: fontMain,
      fontSize: '15px',
      color: '#d1fae5',
      align: 'center',
    }).setOrigin(0.5, 0.5).setName('tip1');

    const tip2 = this.add.text(0, 0, '●  INSULIN (A / ←): Liver & Muscle absorb glucose and fill Glycogen stores.', {
      fontFamily: fontMain,
      fontSize: '15px',
      color: '#bae6fd',
      align: 'center',
    }).setOrigin(0.5, 0.5).setName('tip2');

    const tip3 = this.add.text(0, 0, '●  GLUCAGON (D / →): Breaks down Liver Glycogen to raise glucose during lows.', {
      fontFamily: fontMain,
      fontSize: '15px',
      color: '#fde68a',
      align: 'center',
    }).setOrigin(0.5, 0.5).setName('tip3');

    const startBtnText = this.add.text(0, 0, 'START 24-HOUR SHIFT', {
      fontFamily: fontMain,
      fontSize: '20px',
      color: '#04121d',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('startBtnText');

    this.titleBestText = this.add.text(0, 0, '', {
      fontFamily: fontMono,
      fontSize: '12px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5).setName('titleBestText');

    this.titleStartZone = this.add.zone(0, 0, 280, 56).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
    this.titleStartZone.on('pointerdown', () => {
      this.audio.unlock();
      this.audio.playUiClick();
      this.startShift();
    });

    this.titleContainer.add([
      this.titleDimmer,
      this.titleCardGfx,
      titleHead,
      titleSub,
      tip1,
      tip2,
      tip3,
      startBtnText,
      this.titleBestText,
      this.titleStartZone,
    ]);

    // === PAUSE OVERLAY ===
    this.pauseContainer = this.add.container(0, 0).setDepth(32).setVisible(false);
    const pauseDimmer = this.add.rectangle(0, 0, 100, 100, 0x040914, 0.72).setOrigin(0, 0).setInteractive().setName('pauseDimmer');
    const pauseCardGfx = this.add.graphics().setName('pauseCardGfx');
    const pauseHead = this.add.text(0, 0, 'SHIFT PAUSED', {
      fontFamily: fontMain,
      fontSize: '30px',
      color: '#e0f2fe',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('pauseHead');

    const resumeTxt = this.add.text(0, 0, 'RESUME', {
      fontFamily: fontMain,
      fontSize: '18px',
      color: '#04121d',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('resumeTxt');

    const restartTxt = this.add.text(0, 0, 'RESTART SHIFT', {
      fontFamily: fontMain,
      fontSize: '16px',
      color: '#e2f1ff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('restartTxt');

    this.pauseResumeZone = this.add.zone(0, 0, 200, 48).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
    this.pauseResumeZone.on('pointerdown', () => {
      this.audio.unlock();
      this.audio.playUiClick();
      this.togglePause(false);
    });

    this.pauseRestartZone = this.add.zone(0, 0, 200, 44).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
    this.pauseRestartZone.on('pointerdown', () => {
      this.audio.unlock();
      this.audio.playUiClick();
      this.startShift();
    });

    this.pauseContainer.add([
      pauseDimmer,
      pauseCardGfx,
      pauseHead,
      resumeTxt,
      restartTxt,
      this.pauseResumeZone,
      this.pauseRestartZone,
    ]);

    // === VICTORY / GAME OVER OVERLAY ===
    this.endContainer = this.add.container(0, 0).setDepth(34).setVisible(false);
    const endDimmer = this.add.rectangle(0, 0, 100, 100, 0x040914, 0.78).setOrigin(0, 0).setInteractive().setName('endDimmer');
    this.endCardGfx = this.add.graphics();

    this.endTitleText = this.add.text(0, 0, '24-HOUR SHIFT COMPLETE!', {
      fontFamily: fontMain,
      fontSize: '32px',
      color: '#34d399',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    this.endSubtitleText = this.add.text(0, 0, 'Endocrine homeostasis maintained through every challenge.', {
      fontFamily: fontMain,
      fontSize: '15px',
      color: '#cbd5e1',
    }).setOrigin(0.5, 0.5);

    const endScoreLbl = this.add.text(0, 0, 'FINAL SCORE', {
      fontFamily: fontMain,
      fontSize: '12px',
      color: '#7dd3fc',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('endScoreLbl');

    this.endScoreVal = this.add.text(0, 0, '0', {
      fontFamily: fontMono,
      fontSize: '26px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    const endTirLbl = this.add.text(0, 0, 'TIME IN RANGE', {
      fontFamily: fontMain,
      fontSize: '12px',
      color: '#6ee7b7',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('endTirLbl');

    this.endTirVal = this.add.text(0, 0, '0%', {
      fontFamily: fontMono,
      fontSize: '26px',
      color: '#34d399',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    const endGradeLbl = this.add.text(0, 0, 'CONTROL GRADE', {
      fontFamily: fontMain,
      fontSize: '12px',
      color: '#fcd34d',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('endGradeLbl');

    this.endGradeVal = this.add.text(0, 0, 'A', {
      fontFamily: fontMono,
      fontSize: '26px',
      color: '#fbbf24',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5);

    this.endTakeawayText = this.add.text(0, 0, '', {
      fontFamily: fontMain,
      fontSize: '14px',
      color: '#e2f1ff',
      align: 'center',
      wordWrap: { width: 520 },
    }).setOrigin(0.5, 0.5);

    const playAgainTxt = this.add.text(0, 0, 'PLAY AGAIN', {
      fontFamily: fontMain,
      fontSize: '20px',
      color: '#04121d',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0.5).setName('playAgainTxt');

    this.endPlayAgainZone = this.add.zone(0, 0, 240, 54).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
    this.endPlayAgainZone.on('pointerdown', () => {
      this.audio.unlock();
      this.audio.playUiClick();
      this.startShift();
    });

    this.endContainer.add([
      endDimmer,
      this.endCardGfx,
      this.endTitleText,
      this.endSubtitleText,
      endScoreLbl,
      this.endScoreVal,
      endTirLbl,
      this.endTirVal,
      endGradeLbl,
      this.endGradeVal,
      this.endTakeawayText,
      playAgainTxt,
      this.endPlayAgainZone,
    ]);
  }

  private setupInputs(): void {
    // Allow multi-touch (up to 2 simultaneous pointers for left/right valves)
    this.input.addPointer(1);

    this.input.on('pointerup', (ptr: Phaser.Input.Pointer) => {
      if (this.activePointers.delete(ptr.id)) {
        this.syncPointerValves();
      }
    });
    this.input.on('pointerupoutside', (ptr: Phaser.Input.Pointer) => {
      if (this.activePointers.delete(ptr.id)) {
        this.syncPointerValves();
      }
    });

    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown', (ev: KeyboardEvent) => {
      this.audio.unlock();
      const code = ev.code;
      if (code === 'KeyA' || code === 'ArrowLeft') {
        this.keyInsulin = true;
      } else if (code === 'KeyD' || code === 'ArrowRight') {
        this.keyGlucagon = true;
      } else if (code === 'Space') {
        ev.preventDefault();
        if (this.screen === 'title') {
          this.audio.playUiClick();
          this.startShift();
        } else if (this.screen === 'playing') {
          this.audio.playUiClick();
          this.togglePause();
        } else if (this.screen === 'gameover') {
          this.audio.playUiClick();
          this.startShift();
        }
      } else if (code === 'Enter') {
        if (this.screen === 'title' || this.screen === 'gameover') {
          this.audio.playUiClick();
          this.startShift();
        }
      } else if (code === 'Escape' && this.screen === 'playing') {
        this.audio.playUiClick();
        this.togglePause();
      } else if (code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.saveRecord.muted = muted;
        persistSaveRecord(this.saveRecord);
        this.updateMuteLabel();
      }
    });

    kb.on('keyup', (ev: KeyboardEvent) => {
      const code = ev.code;
      if (code === 'KeyA' || code === 'ArrowLeft') {
        this.keyInsulin = false;
      } else if (code === 'KeyD' || code === 'ArrowRight') {
        this.keyGlucagon = false;
      }
    });
  }

  private syncPointerValves(): void {
    let ins = false;
    let glu = false;
    for (const v of this.activePointers.values()) {
      if (v === 'insulin') ins = true;
      if (v === 'glucagon') glu = true;
    }
    this.ptrInsulin = ins;
    this.ptrGlucagon = glu;
  }

  private pollGamepad(): void {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let ins = false;
      let glu = false;
      for (const pad of pads) {
        if (!pad) continue;
        // Left shoulder (4), D-pad left (14), X (2), or left stick X < -0.4
        if (pad.buttons[4]?.pressed || pad.buttons[14]?.pressed || pad.buttons[2]?.pressed || (pad.axes[0] ?? 0) < -0.4) {
          ins = true;
        }
        // Right shoulder (5), D-pad right (15), B (1), or left stick X > 0.4
        if (pad.buttons[5]?.pressed || pad.buttons[15]?.pressed || pad.buttons[1]?.pressed || (pad.axes[0] ?? 0) > 0.4) {
          glu = true;
        }
      }
      this.padInsulin = ins;
      this.padGlucagon = glu;
    } catch {
      // ignore
    }
  }

  public setValveOverride(insulin: boolean, glucagon: boolean): void {
    this.overrideValves = { insulin, glucagon };
  }

  public startShift(): void {
    this.sim.reset();
    this.particles = [];
    this.activePointers.clear();
    this.ptrInsulin = false;
    this.ptrGlucagon = false;
    this.overrideValves = null;
    this.eventFlashAlpha = 0;
    this.setScreen('playing');
  }

  public togglePause(forceState?: boolean): void {
    if (this.screen !== 'playing') return;
    this.sim.paused = forceState !== undefined ? forceState : !this.sim.paused;
    this.pauseContainer.setVisible(this.sim.paused);
    if (this.sim.paused) {
      this.audio.setValveActive(null);
      this.activePointers.clear();
      this.ptrInsulin = false;
      this.ptrGlucagon = false;
    }
    this.pauseIconText.setText(this.sim.paused ? '▶' : 'II');
  }

  private setScreen(next: GameScreen): void {
    this.screen = next;
    this.titleContainer.setVisible(next === 'title');
    this.pauseContainer.setVisible(false);
    this.endContainer.setVisible(next === 'gameover');
    if (next !== 'playing') {
      this.audio.setValveActive(null);
    }
    this.pauseIconText.setText('II');
  }

  private handleGameOver(outcome: 'victory' | 'defeat'): void {
    const snap = this.sim.getSnapshot();
    this.audio.playEndFanfare(outcome === 'victory');

    // Update persistent bests
    let changed = false;
    if (snap.score > this.saveRecord.bestScore) {
      this.saveRecord.bestScore = snap.score;
      changed = true;
    }
    if (outcome === 'victory' && snap.timeInRangePct > this.saveRecord.bestTimeInRange) {
      this.saveRecord.bestTimeInRange = snap.timeInRangePct;
      changed = true;
    }
    if (changed) {
      persistSaveRecord(this.saveRecord);
      this.refreshTitleBestText();
    }

    // Grade calculation
    let grade = 'D';
    if (outcome === 'victory') {
      if (snap.timeInRangePct >= 90) grade = 'S';
      else if (snap.timeInRangePct >= 80) grade = 'A';
      else if (snap.timeInRangePct >= 65) grade = 'B';
      else grade = 'C';
    }

    if (outcome === 'victory') {
      this.endTitleText.setText('24-HOUR SHIFT COMPLETE!').setColor('#34d399');
      this.endSubtitleText.setText('Homeostasis maintained across meals, exercise, stress & overnight fasting.');
      this.endTakeawayText.setText(
        'Negative Feedback Mastery: Insulin stored meal glucose as liver glycogen, and Glucagon mobilized that glycogen to fuel soccer practice and overnight fasting.'
      );
    } else {
      const reason = snap.glucose < CAUTION_LOW ? 'Severe Hypoglycemia (< 70 mg/dL)' : 'Severe Hyperglycemia (> 160 mg/dL)';
      this.endTitleText.setText('GLYCEMIC IMBALANCE').setColor('#fb7185');
      this.endSubtitleText.setText(`${reason} persisted too long at ${snap.clockLabel}.`);
      this.endTakeawayText.setText(
        snap.glucose < CAUTION_LOW
          ? 'Tip: Store extra Glycogen during meals with Insulin so Glucagon can lift blood sugar during exercise and overnight fasting.'
          : 'Tip: Pulse Insulin early when breakfast or stress spikes begin — hormone momentum keeps lowering glucose after you release!'
      );
    }

    this.endScoreVal.setText(`${snap.score}`);
    this.endTirVal.setText(`${snap.timeInRangePct}%`);
    this.endGradeVal.setText(grade);
    this.setScreen('gameover');
    this.layoutEndOverlay();
  }

  private refreshTitleBestText(): void {
    if (!this.titleBestText) return;
    if (this.saveRecord.bestScore > 0) {
      this.titleBestText.setText(`BEST SCORE: ${this.saveRecord.bestScore}   •   BEST IN-RANGE: ${this.saveRecord.bestTimeInRange}%`);
    } else {
      this.titleBestText.setText('');
    }
  }

  private updateMuteLabel(): void {
    const muted = this.audio.isMuted();
    this.muteIconText.setText(muted ? 'MUTE' : 'SFX');
    this.muteIconText.setColor(muted ? '#94a3b8' : '#6ee7b7');
  }

  public computeLayout(w: number, h: number): LayoutMetrics {
    const compact = h < 500 || w < 860;
    const pad = Math.round(Phaser.Math.Clamp(Math.min(w, h) * 0.02, 8, 18));
    const gap = compact ? 8 : 12;

    const topBarH = compact ? 52 : 66;
    const bottomBarH = compact ? 74 : 96;

    const topBar: RectBox = { x: pad, y: pad, w: w - pad * 2, h: topBarH };
    const timeline: RectBox = {
      x: topBar.x + 12,
      y: topBar.y + topBar.h - (compact ? 14 : 16),
      w: Math.max(140, topBar.w * (compact ? 0.44 : 0.48)),
      h: compact ? 8 : 10,
    };

    const btnW = compact ? 44 : 46;
    const btnH = compact ? 38 : 42;
    const muteBtn: RectBox = {
      x: topBar.x + topBar.w - btnW - 6,
      y: topBar.y + (topBar.h - btnH) * 0.5,
      w: btnW,
      h: btnH,
    };
    const pauseBtn: RectBox = {
      x: muteBtn.x - btnW - 6,
      y: muteBtn.y,
      w: btnW,
      h: btnH,
    };

    const midY = topBar.y + topBar.h + gap;
    const midH = Math.max(140, h - midY - bottomBarH - gap - pad);

    const graphW = Math.round((w - pad * 2 - gap) * (compact ? 0.62 : 0.64));
    const organW = w - pad * 2 - gap - graphW;

    const graphPanel: RectBox = { x: pad, y: midY, w: graphW, h: midH };
    const graphHeaderH = compact ? 38 : 50;
    const graphFooterH = compact ? 24 : 30;
    const yAxisW = compact ? 34 : 40;
    const graphInner: RectBox = {
      x: graphPanel.x + yAxisW,
      y: graphPanel.y + graphHeaderH,
      w: Math.max(80, graphPanel.w - yAxisW - 14),
      h: Math.max(70, graphPanel.h - graphHeaderH - graphFooterH),
    };

    const organPanel: RectBox = { x: graphPanel.x + graphPanel.w + gap, y: midY, w: organW, h: midH };
    const glycogenH = compact ? 46 : 60;
    const glycogenBox: RectBox = {
      x: organPanel.x + 10,
      y: organPanel.y + organPanel.h - glycogenH - 8,
      w: organPanel.w - 20,
      h: glycogenH,
    };

    // Organ positions inside upper part of organPanel
    const diagTop = organPanel.y + (compact ? 24 : 34);
    const diagBot = glycogenBox.y - 8;
    const diagH = Math.max(70, diagBot - diagTop);
    const diagCx = organPanel.x + organPanel.w * 0.5;

    const pancreasPos = { x: diagCx, y: diagTop + diagH * 0.24 };
    const liverPos = { x: organPanel.x + organPanel.w * 0.27, y: diagTop + diagH * 0.72 };
    const musclePos = { x: organPanel.x + organPanel.w * 0.73, y: diagTop + diagH * 0.72 };

    const targetOrganPx = Phaser.Math.Clamp(Math.min(organPanel.w * 0.26, diagH * 0.38), 36, 76);
    const organScale = targetOrganPx / 256;

    const botY = midY + midH + gap;
    const valveW = Math.round((w - pad * 2 - gap) * 0.5);
    const insulinBtn: RectBox = { x: pad, y: botY, w: valveW, h: bottomBarH };
    const glucagonBtn: RectBox = { x: pad + valveW + gap, y: botY, w: w - pad * 2 - gap - valveW, h: bottomBarH };

    return {
      w,
      h,
      pad,
      gap,
      compact,
      topBar,
      timeline,
      graphPanel,
      graphInner,
      organPanel,
      glycogenBox,
      insulinBtn,
      glucagonBtn,
      pauseBtn,
      muteBtn,
      pancreasPos,
      liverPos,
      musclePos,
      organScale,
    };
  }

  private applyLayout(w: number, h: number): void {
    this.layout = this.computeLayout(w, h);
    const L = this.layout;

    // Cover background proportionally
    this.bgImage.setPosition(w * 0.5, h * 0.5);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setScale(bgScale);

    // Top bar texts
    this.clockText.setFontSize(L.compact ? '16px' : '20px').setPosition(L.topBar.x + 12, L.topBar.y + (L.compact ? 6 : 8));
    this.eventNameText
      .setFontSize(L.compact ? '13px' : '15px')
      .setPosition(L.topBar.x + (L.compact ? 104 : 126), L.topBar.y + (L.compact ? 8 : 10));
    this.upcomingText
      .setFontSize(L.compact ? '11px' : '12px')
      .setPosition(L.timeline.x + L.timeline.w + 10, L.topBar.y + (L.compact ? 8 : 10))
      .setVisible(!L.compact || L.w >= 720);

    // Right stats in top bar
    const statsRight = L.pauseBtn.x - (L.compact ? 10 : 18);
    const statStep = L.compact ? 68 : 92;
    const statY = L.topBar.y + (L.compact ? 6 : 10);

    this.stabilityLabelText.setPosition(statsRight - statStep * 0.5, statY).setFontSize(L.compact ? '10px' : '11px');
    this.stabilityValText.setPosition(statsRight - statStep * 0.5, statY + (L.compact ? 14 : 16)).setFontSize(L.compact ? '14px' : '17px');

    this.tirLabelText.setPosition(statsRight - statStep * 1.5, statY).setFontSize(L.compact ? '10px' : '11px');
    this.tirValText.setPosition(statsRight - statStep * 1.5, statY + (L.compact ? 14 : 16)).setFontSize(L.compact ? '14px' : '18px');

    this.scoreLabelText.setPosition(statsRight - statStep * 2.5, statY).setFontSize(L.compact ? '10px' : '11px');
    this.scoreValText.setPosition(statsRight - statStep * 2.5, statY + (L.compact ? 14 : 16)).setFontSize(L.compact ? '14px' : '18px');

    // Top bar interactive zones
    this.pauseZone.setPosition(L.pauseBtn.x, L.pauseBtn.y).setSize(L.pauseBtn.w, L.pauseBtn.h);
    this.pauseIconText.setPosition(L.pauseBtn.x + L.pauseBtn.w * 0.5, L.pauseBtn.y + L.pauseBtn.h * 0.5);

    this.muteZone.setPosition(L.muteBtn.x, L.muteBtn.y).setSize(L.muteBtn.w, L.muteBtn.h);
    this.muteIconText.setPosition(L.muteBtn.x + L.muteBtn.w * 0.5, L.muteBtn.y + L.muteBtn.h * 0.5);
    this.updateMuteLabel();

    // Graph panel texts
    this.graphTitleText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(L.graphPanel.x + 12, L.graphPanel.y + (L.compact ? 8 : 11));

    const headerMidY = L.graphPanel.y + (L.compact ? 19 : 25);
    this.bpmText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(L.graphPanel.x + L.graphPanel.w - 12, headerMidY);

    const readoutX = L.graphPanel.x + L.graphPanel.w - (L.compact ? 146 : 196);
    this.glucoseReadoutText
      .setFontSize(L.compact ? '24px' : '32px')
      .setPosition(readoutX, headerMidY);
    this.glucoseUnitText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(readoutX + 4, headerMidY + (L.compact ? 2 : 3));

    this.zoneBadgeText
      .setFontSize(L.compact ? '10px' : '12px')
      .setPosition(L.graphPanel.x + (L.compact ? 116 : 148), L.graphPanel.y + (L.compact ? 15 : 19));

    this.feedbackBannerText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(L.graphPanel.x + L.graphPanel.w * 0.5, L.graphPanel.y + L.graphPanel.h - (L.compact ? 12 : 15));

    // Y-axis tick labels
    const ticks = [220, 160, 130, 105, 80, 70, 40];
    ticks.forEach((val, i) => {
      const y = this.glucoseToY(val);
      this.yAxisLabels[i].setPosition(L.graphInner.x - 6, y).setFontSize(L.compact ? '10px' : '11px');
    });
    const bandMidY = (this.glucoseToY(TARGET_HIGH) + this.glucoseToY(TARGET_LOW)) * 0.5;
    this.targetBandLabel.setPosition(L.graphInner.x + 8, bandMidY).setFontSize(L.compact ? '10px' : '11px');

    // Organ sprites & labels
    this.organHeaderText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(L.organPanel.x + 12, L.organPanel.y + (L.compact ? 7 : 11));

    const labelOffset = Math.round(128 * L.organScale) + 2;
    this.pancreasSprite.setPosition(L.pancreasPos.x, L.pancreasPos.y).setScale(L.organScale);
    this.pancreasLabel.setPosition(L.pancreasPos.x, L.pancreasPos.y + labelOffset).setFontSize(L.compact ? '10px' : '12px');
    this.pancreasStateLabel.setPosition(L.pancreasPos.x, L.pancreasPos.y + labelOffset + (L.compact ? 12 : 14));

    this.liverSprite.setPosition(L.liverPos.x, L.liverPos.y).setScale(L.organScale);
    this.liverLabel.setPosition(L.liverPos.x, L.liverPos.y + labelOffset).setFontSize(L.compact ? '10px' : '12px');
    this.liverStateLabel.setPosition(L.liverPos.x, L.liverPos.y + labelOffset + (L.compact ? 12 : 14));

    this.muscleSprite.setPosition(L.musclePos.x, L.musclePos.y).setScale(L.organScale);
    this.muscleLabel.setPosition(L.musclePos.x, L.musclePos.y + labelOffset).setFontSize(L.compact ? '10px' : '12px');
    this.muscleStateLabel.setPosition(L.musclePos.x, L.musclePos.y + labelOffset + (L.compact ? 12 : 14));

    // Glycogen box texts
    this.glycogenTitleText
      .setFontSize(L.compact ? '10px' : '12px')
      .setPosition(L.glycogenBox.x + 8, L.glycogenBox.y + 5);
    this.glycogenPctText
      .setFontSize(L.compact ? '12px' : '14px')
      .setPosition(L.glycogenBox.x + L.glycogenBox.w - 8, L.glycogenBox.y + 4);
    this.glycogenWarnText
      .setPosition(L.glycogenBox.x + L.glycogenBox.w * 0.5, L.glycogenBox.y + L.glycogenBox.h - (L.compact ? 14 : 18));

    // Twin Valve buttons
    this.insulinZone.setPosition(L.insulinBtn.x, L.insulinBtn.y).setSize(L.insulinBtn.w, L.insulinBtn.h);
    this.insulinTitleText
      .setFontSize(L.compact ? '16px' : '20px')
      .setPosition(L.insulinBtn.x + L.insulinBtn.w * 0.5, L.insulinBtn.y + L.insulinBtn.h * 0.28);
    this.insulinSubText
      .setFontSize(L.compact ? '10px' : '12px')
      .setPosition(L.insulinBtn.x + L.insulinBtn.w * 0.5, L.insulinBtn.y + L.insulinBtn.h * 0.55);
    this.insulinKeyText
      .setFontSize(L.compact ? '10px' : '11px')
      .setPosition(L.insulinBtn.x + L.insulinBtn.w * 0.5, L.insulinBtn.y + L.insulinBtn.h * 0.80);

    this.glucagonZone.setPosition(L.glucagonBtn.x, L.glucagonBtn.y).setSize(L.glucagonBtn.w, L.glucagonBtn.h);
    this.glucagonTitleText
      .setFontSize(L.compact ? '16px' : '20px')
      .setPosition(L.glucagonBtn.x + L.glucagonBtn.w * 0.5, L.glucagonBtn.y + L.glucagonBtn.h * 0.28);
    this.glucagonSubText
      .setFontSize(L.compact ? '10px' : '12px')
      .setPosition(L.glucagonBtn.x + L.glucagonBtn.w * 0.5, L.glucagonBtn.y + L.glucagonBtn.h * 0.55);
    this.glucagonKeyText
      .setFontSize(L.compact ? '10px' : '11px')
      .setPosition(L.glucagonBtn.x + L.glucagonBtn.w * 0.5, L.glucagonBtn.y + L.glucagonBtn.h * 0.80);

    // Static panel frames
    this.drawStaticPanels();
    this.layoutTitleOverlay();
    this.layoutPauseOverlay();
    this.layoutEndOverlay();
  }

  private drawStaticPanels(): void {
    const g = this.panelBgGfx;
    const L = this.layout;
    g.clear();

    const drawCard = (box: RectBox, borderCol = 0x1e3a5f, fillAlpha = 0.78) => {
      g.fillStyle(0x071324, fillAlpha);
      g.fillRoundedRect(box.x, box.y, box.w, box.h, 10);
      g.lineStyle(1.5, borderCol, 0.85);
      g.strokeRoundedRect(box.x, box.y, box.w, box.h, 10);
    };

    drawCard(L.topBar, 0x1e3a5f, 0.84);
    drawCard(L.graphPanel, 0x1e3a5f, 0.82);
    drawCard(L.organPanel, 0x1e3a5f, 0.82);

    // Glycogen sub-card
    g.fillStyle(0x05101e, 0.85);
    g.fillRoundedRect(L.glycogenBox.x, L.glycogenBox.y, L.glycogenBox.w, L.glycogenBox.h, 8);
    g.lineStyle(1, 0x1e405a, 0.9);
    g.strokeRoundedRect(L.glycogenBox.x, L.glycogenBox.y, L.glycogenBox.w, L.glycogenBox.h, 8);
  }

  private layoutTitleOverlay(): void {
    const L = this.layout;
    this.titleDimmer.setSize(L.w, L.h);

    const cardW = Math.min(L.w - 32, L.compact ? 640 : 680);
    const cardH = Math.min(L.h - 24, L.compact ? 320 : 390);
    const cx = L.w * 0.5;
    const cy = L.h * 0.5;
    const cardX = cx - cardW * 0.5;
    const cardY = cy - cardH * 0.5;

    const g = this.titleCardGfx;
    g.clear();
    g.fillStyle(0x071526, 0.94);
    g.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
    g.lineStyle(2, 0x38bdf8, 0.85);
    g.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);

    // Glowing start button rectangle
    const btnW = Math.min(290, cardW - 60);
    const btnH = L.compact ? 46 : 54;
    const btnY = cardY + cardH - (L.compact ? 48 : 60);
    g.fillStyle(0x34d399, 1);
    g.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
    g.lineStyle(2, 0xa7f3d0, 0.9);
    g.strokeRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);

    const head = this.titleContainer.getByName('titleHead') as Phaser.GameObjects.Text;
    const sub = this.titleContainer.getByName('titleSub') as Phaser.GameObjects.Text;
    const tip1 = this.titleContainer.getByName('tip1') as Phaser.GameObjects.Text;
    const tip2 = this.titleContainer.getByName('tip2') as Phaser.GameObjects.Text;
    const tip3 = this.titleContainer.getByName('tip3') as Phaser.GameObjects.Text;
    const startTxt = this.titleContainer.getByName('startBtnText') as Phaser.GameObjects.Text;

    head.setFontSize(L.compact ? '26px' : '36px').setPosition(cx, cardY + (L.compact ? 34 : 46));
    sub.setFontSize(L.compact ? '10px' : '12px').setPosition(cx, cardY + (L.compact ? 60 : 78));

    const tipSize = L.compact ? '12px' : '15px';
    const tipStart = cardY + (L.compact ? 98 : 132);
    const tipStep = L.compact ? 34 : 42;
    const wrapW = cardW - 44;
    tip1.setFontSize(tipSize).setWordWrapWidth(wrapW).setPosition(cx, tipStart);
    tip2.setFontSize(tipSize).setWordWrapWidth(wrapW).setPosition(cx, tipStart + tipStep);
    tip3.setFontSize(tipSize).setWordWrapWidth(wrapW).setPosition(cx, tipStart + tipStep * 2);

    startTxt.setFontSize(L.compact ? '17px' : '20px').setPosition(cx, btnY);
    this.titleStartZone.setPosition(cx, btnY).setSize(btnW, btnH);
    this.titleBestText.setPosition(cx, btnY + (L.compact ? 32 : 38));
    this.refreshTitleBestText();
  }

  private layoutPauseOverlay(): void {
    const L = this.layout;
    const dimmer = this.pauseContainer.getByName('pauseDimmer') as Phaser.GameObjects.Rectangle;
    const gfx = this.pauseContainer.getByName('pauseCardGfx') as Phaser.GameObjects.Graphics;
    const head = this.pauseContainer.getByName('pauseHead') as Phaser.GameObjects.Text;
    const resumeTxt = this.pauseContainer.getByName('resumeTxt') as Phaser.GameObjects.Text;
    const restartTxt = this.pauseContainer.getByName('restartTxt') as Phaser.GameObjects.Text;

    dimmer.setSize(L.w, L.h);
    const cx = L.w * 0.5;
    const cy = L.h * 0.5;
    const cw = 320;
    const ch = 220;

    gfx.clear();
    gfx.fillStyle(0x071526, 0.95);
    gfx.fillRoundedRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch, 14);
    gfx.lineStyle(2, 0x38bdf8, 0.85);
    gfx.strokeRoundedRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch, 14);

    // Resume button
    gfx.fillStyle(0x34d399, 1);
    gfx.fillRoundedRect(cx - 105, cy - 10, 210, 46, 8);
    // Restart button
    gfx.fillStyle(0x1e293b, 1);
    gfx.fillRoundedRect(cx - 105, cy + 48, 210, 42, 8);
    gfx.lineStyle(1.5, 0x475569, 1);
    gfx.strokeRoundedRect(cx - 105, cy + 48, 210, 42, 8);

    head.setPosition(cx, cy - 58);
    resumeTxt.setPosition(cx, cy + 13);
    this.pauseResumeZone.setPosition(cx, cy + 13).setSize(210, 46);
    restartTxt.setPosition(cx, cy + 69);
    this.pauseRestartZone.setPosition(cx, cy + 69).setSize(210, 42);
  }

  private layoutEndOverlay(): void {
    const L = this.layout;
    const dimmer = this.endContainer.getByName('endDimmer') as Phaser.GameObjects.Rectangle;
    dimmer.setSize(L.w, L.h);

    const cardW = Math.min(L.w - 32, 620);
    const cardH = Math.min(L.h - 24, L.compact ? 310 : 370);
    const cx = L.w * 0.5;
    const cy = L.h * 0.5;
    const cardX = cx - cardW * 0.5;
    const cardY = cy - cardH * 0.5;

    const borderCol = this.sim?.outcome === 'victory' ? 0x34d399 : 0xfb7185;
    const g = this.endCardGfx;
    g.clear();
    g.fillStyle(0x071526, 0.96);
    g.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
    g.lineStyle(2, borderCol, 0.9);
    g.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);

    // Stat boxes
    const statY = cardY + (L.compact ? 88 : 108);
    const statH = L.compact ? 64 : 76;
    const boxW = (cardW - 60) / 3;
    for (let i = 0; i < 3; i++) {
      const bx = cardX + 20 + i * (boxW + 10);
      g.fillStyle(0x0d2138, 0.9);
      g.fillRoundedRect(bx, statY, boxW, statH, 10);
      g.lineStyle(1, 0x1e3a5f, 1);
      g.strokeRoundedRect(bx, statY, boxW, statH, 10);
    }

    // Play Again button
    const btnW = 240;
    const btnH = L.compact ? 44 : 52;
    const btnY = cardY + cardH - (L.compact ? 38 : 46);
    g.fillStyle(0x38bdf8, 1);
    g.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);
    g.lineStyle(2, 0xbae6fd, 0.9);
    g.strokeRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 10);

    this.endTitleText.setFontSize(L.compact ? '24px' : '32px').setPosition(cx, cardY + (L.compact ? 30 : 40));
    this.endSubtitleText
      .setFontSize(L.compact ? '12px' : '15px')
      .setWordWrapWidth(cardW - 40)
      .setPosition(cx, cardY + (L.compact ? 58 : 74));

    const scoreLbl = this.endContainer.getByName('endScoreLbl') as Phaser.GameObjects.Text;
    const tirLbl = this.endContainer.getByName('endTirLbl') as Phaser.GameObjects.Text;
    const gradeLbl = this.endContainer.getByName('endGradeLbl') as Phaser.GameObjects.Text;
    const playAgainTxt = this.endContainer.getByName('playAgainTxt') as Phaser.GameObjects.Text;

    const c0 = cardX + 20 + boxW * 0.5;
    const c1 = c0 + boxW + 10;
    const c2 = c1 + boxW + 10;

    scoreLbl.setPosition(c0, statY + 18);
    this.endScoreVal.setFontSize(L.compact ? '22px' : '26px').setPosition(c0, statY + statH * 0.65);

    tirLbl.setPosition(c1, statY + 18);
    this.endTirVal.setFontSize(L.compact ? '22px' : '26px').setPosition(c1, statY + statH * 0.65);

    gradeLbl.setPosition(c2, statY + 18);
    this.endGradeVal.setFontSize(L.compact ? '22px' : '26px').setPosition(c2, statY + statH * 0.65);

    this.endTakeawayText
      .setFontSize(L.compact ? '12px' : '14px')
      .setWordWrapWidth(cardW - 48)
      .setPosition(cx, statY + statH + (L.compact ? 40 : 54));

    playAgainTxt.setPosition(cx, btnY);
    this.endPlayAgainZone.setPosition(cx, btnY).setSize(btnW, btnH);
  }

  private glucoseToY(g: number): number {
    const inner = this.layout.graphInner;
    const norm = Phaser.Math.Clamp((g - GLUCOSE_MIN) / (GLUCOSE_MAX - GLUCOSE_MIN), 0, 1);
    return inner.y + inner.h * (1 - norm);
  }

  private zoneColorHex(zone: GlucoseZone): string {
    switch (zone) {
      case 'optimal': return '#34d399';
      case 'hypo_caution':
      case 'hyper_caution': return '#fbbf24';
      case 'hypo_danger':
      case 'hyper_danger': return '#fb7185';
    }
  }

  private zoneColorInt(zone: GlucoseZone): number {
    switch (zone) {
      case 'optimal': return 0x34d399;
      case 'hypo_caution':
      case 'hyper_caution': return 0xfbbf24;
      case 'hypo_danger':
      case 'hyper_danger': return 0xfb7185;
    }
  }

  private zoneLabel(zone: GlucoseZone): string {
    switch (zone) {
      case 'optimal': return 'OPTIMAL';
      case 'hypo_caution': return 'LOW CAUTION';
      case 'hyper_caution': return 'HIGH CAUTION';
      case 'hypo_danger': return 'HYPOGLYCEMIA!';
      case 'hyper_danger': return 'HYPERGLYCEMIA!';
    }
  }

  public stepDeterministic(seconds: number): void {
    const dt = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / dt));
    for (let i = 0; i < steps; i++) {
      this.advanceFrame(dt);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.advanceFrame(dt);
  }

  private advanceFrame(dt: number): void {
    this.animTime += dt;
    this.pollGamepad();

    const isPlaying = this.screen === 'playing' && !this.sim.paused;

    if (isPlaying) {
      const insOpen = this.overrideValves ? this.overrideValves.insulin : (this.keyInsulin || this.ptrInsulin || this.padInsulin);
      const gluOpen = this.overrideValves ? this.overrideValves.glucagon : (this.keyGlucagon || this.ptrGlucagon || this.padGlucagon);
      this.sim.insulinValveOpen = insOpen;
      this.sim.glucagonValveOpen = gluOpen;

      if (insOpen && !gluOpen) this.audio.setValveActive('insulin');
      else if (gluOpen && !insOpen) this.audio.setValveActive('glucagon');
      else if (insOpen && gluOpen) this.audio.setValveActive('insulin');
      else this.audio.setValveActive(null);
    } else {
      this.sim.insulinValveOpen = false;
      this.sim.glucagonValveOpen = false;
    }

    this.sim.step(dt, this.screen === 'playing');
    const snap = this.sim.getSnapshot();

    // Heartbeat & warning pip audio cadence during active play
    const bps = snap.heartBpm / 60;
    const prevBeat = Math.floor(this.heartbeatPhase);
    this.heartbeatPhase += dt * bps;
    const currBeat = Math.floor(this.heartbeatPhase);
    if (isPlaying && currBeat > prevBeat) {
      const intensity = snap.zone === 'optimal' ? 0.15 : snap.zone.includes('danger') ? 1.0 : 0.55;
      if (snap.zone !== 'optimal' || snap.activeEvent.muscleDemand > 0.5) {
        this.audio.playHeartbeat(intensity);
      }
    }

    if (isPlaying && snap.zone !== 'optimal') {
      this.warningPipTimer += dt;
      const interval = snap.zone.includes('danger') ? 0.55 : 1.35;
      if (this.warningPipTimer >= interval) {
        this.warningPipTimer = 0;
        this.audio.playWarningPip(snap.zone.includes('danger'));
      }
    } else {
      this.warningPipTimer = 0;
    }

    if (this.eventFlashAlpha > 0) {
      this.eventFlashAlpha = Math.max(0, this.eventFlashAlpha - dt * 0.9);
    }

    this.updateFlowParticles(dt, snap);
    this.renderGraph(snap);
    this.renderOrganNetwork(snap);
    this.renderHudAndValves(snap);
    this.renderEdgeGlows(snap);
  }

  private updateFlowParticles(dt: number, snap: SimulationSnapshot): void {
    this.particleSpawnAccum += dt;
    if (this.particleSpawnAccum >= 0.08) {
      this.particleSpawnAccum = 0;
      if (snap.insulinLevel > 0.12 && this.particles.length < 48) {
        this.particles.push({
          t: 0,
          speed: 0.7 + snap.insulinLevel * 0.85,
          path: Math.random() < 0.55 ? 'pancreas_liver' : 'pancreas_muscle',
          color: 0x38bdf8,
          size: 3.5,
        });
      }
      if (snap.glucagonLevel > 0.12 && snap.glycogen > 2 && this.particles.length < 48) {
        this.particles.push({
          t: 0,
          speed: 0.7 + snap.glucagonLevel * 0.85,
          path: 'pancreas_liver',
          color: 0xfbbf24,
          size: 3.5,
        });
        this.particles.push({
          t: 0,
          speed: 0.65 + snap.glucagonLevel * 0.75,
          path: 'liver_blood',
          color: 0x34d399,
          size: 3.0,
        });
      }
      if (snap.activeEvent.muscleDemand > 0.4 && this.particles.length < 48) {
        this.particles.push({
          t: 0,
          speed: 0.95,
          path: 'blood_muscle',
          color: 0x818cf8,
          size: 3.0,
        });
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].t += this.particles[i].speed * dt;
      if (this.particles[i].t >= 1) {
        this.particles.splice(i, 1);
      }
    }
  }

  private renderGraph(snap: SimulationSnapshot): void {
    const g = this.graphGfx;
    const L = this.layout;
    const inner = L.graphInner;
    g.clear();

    // Background zones
    const y220 = this.glucoseToY(220);
    const y160 = this.glucoseToY(CAUTION_HIGH);
    const y130 = this.glucoseToY(TARGET_HIGH);
    const y80 = this.glucoseToY(TARGET_LOW);
    const y70 = this.glucoseToY(CAUTION_LOW);
    const y40 = this.glucoseToY(40);

    // Red danger bands
    g.fillStyle(0xf43f5e, 0.13);
    g.fillRect(inner.x, y220, inner.w, y160 - y220);
    g.fillRect(inner.x, y70, inner.w, y40 - y70);

    // Amber caution bands
    g.fillStyle(0xf59e0b, 0.10);
    g.fillRect(inner.x, y160, inner.w, y130 - y160);
    g.fillRect(inner.x, y80, inner.w, y70 - y80);

    // Emerald target green band (80–130)
    g.fillStyle(0x10b981, 0.17);
    g.fillRect(inner.x, y130, inner.w, y80 - y130);

    // Subtle vertical oscilloscope grid lines
    g.lineStyle(1, 0x1e3a5f, 0.35);
    const cols = 8;
    for (let c = 0; c <= cols; c++) {
      const gx = inner.x + (inner.w * c) / cols;
      g.lineBetween(gx, inner.y, gx, inner.y + inner.h);
    }

    // Horizontal threshold lines
    g.lineStyle(1, 0xf43f5e, 0.45);
    g.lineBetween(inner.x, y160, inner.x + inner.w, y160);
    g.lineBetween(inner.x, y70, inner.x + inner.w, y70);

    g.lineStyle(1.5, 0x34d399, 0.7);
    g.lineBetween(inner.x, y130, inner.x + inner.w, y130);
    g.lineBetween(inner.x, y80, inner.x + inner.w, y80);

    // Midline 105
    const y105 = this.glucoseToY(105);
    g.lineStyle(1, 0x34d399, 0.25);
    g.lineBetween(inner.x, y105, inner.x + inner.w, y105);

    // Graph border
    g.lineStyle(1, 0x26486d, 0.8);
    g.strokeRect(inner.x, inner.y, inner.w, inner.h);

    // Blood glucose real-time oscillating wave curve
    const hist = this.sim.history;
    if (hist.length >= 2) {
      const windowSec = 24;
      const latestT = hist[hist.length - 1].timeSec;
      const startT = latestT - windowSec;

      const pts: { x: number; y: number; color: number }[] = [];
      for (const s of hist) {
        const u = (s.timeSec - startT) / windowSec;
        if (u < 0) continue;
        pts.push({
          x: inner.x + u * inner.w,
          y: this.glucoseToY(s.glucose),
          color: this.zoneColorInt(s.zone),
        });
      }

      if (pts.length >= 2) {
        // Outer glow stroke
        for (let i = 1; i < pts.length; i++) {
          g.lineStyle(6, pts[i].color, 0.22);
          g.lineBetween(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
        }
        // Crisp bright core line
        for (let i = 1; i < pts.length; i++) {
          g.lineStyle(2.5, pts[i].color, 0.98);
          g.lineBetween(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y);
        }

        // Leading point with pulsing halo
        const head = pts[pts.length - 1];
        const pulse = 1 + Math.sin(this.animTime * 7) * 0.25;
        g.fillStyle(head.color, 0.28);
        g.fillCircle(head.x, head.y, 11 * pulse);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(head.x, head.y, 4.2);

        // Subtle scanline
        g.lineStyle(1, head.color, 0.35);
        g.lineBetween(head.x, inner.y, head.x, inner.y + inner.h);
      }
    }

    // Mini ECG heartbeat pulse icon next to BPM text
    const beatFrac = this.heartbeatPhase % 1;
    const ecgW = L.compact ? 38 : 48;
    const ecgX = this.bpmText.x - this.bpmText.width - ecgW - 8;
    const ecgY = this.bpmText.y;
    const ecgCol = snap.zone === 'optimal' ? 0x34d399 : snap.zone.includes('danger') ? 0xfb7185 : 0xfbbf24;
    g.lineStyle(1.6, ecgCol, 0.9);
    g.beginPath();
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const px = ecgX + f * ecgW;
      const d = (f - beatFrac + 1) % 1;
      let py = ecgY;
      if (d < 0.08) py = ecgY - Math.sin((d / 0.08) * Math.PI) * 9;
      else if (d < 0.14) py = ecgY + Math.sin(((d - 0.08) / 0.06) * Math.PI) * 4;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();

    // Update graph texts
    const roundedG = Math.round(snap.glucose);
    const zHex = this.zoneColorHex(snap.zone);
    this.glucoseReadoutText.setText(`${roundedG}`).setColor(zHex);

    let arrow = '→';
    if (snap.glucoseVelocity > 4.5) arrow = '↑';
    else if (snap.glucoseVelocity > 1.5) arrow = '↗';
    else if (snap.glucoseVelocity < -4.5) arrow = '↓';
    else if (snap.glucoseVelocity < -1.5) arrow = '↘';
    this.glucoseUnitText.setText(`mg/dL ${arrow}`).setColor(zHex);

    this.zoneBadgeText.setText(this.zoneLabel(snap.zone)).setColor(zHex);
    this.bpmText.setText(`♥ ${snap.heartBpm} BPM`).setColor(snap.zone.includes('danger') ? '#fb7185' : '#94a3b8');

    this.feedbackBannerText
      .setText(snap.feedbackBanner)
      .setColor(snap.zone.includes('danger') ? '#fda4af' : snap.insulinLevel > 0.25 ? '#7dd3fc' : snap.glucagonLevel > 0.25 ? '#fde68a' : '#6ee7b7');
  }

  private renderOrganNetwork(snap: SimulationSnapshot): void {
    const g = this.organFlowGfx;
    const L = this.layout;
    g.clear();

    const p = L.pancreasPos;
    const l = L.liverPos;
    const m = L.musclePos;

    // Vascular pathways
    const insActive = snap.insulinLevel > 0.1;
    const gluActive = snap.glucagonLevel > 0.1 && snap.glycogen > 2;
    const musActive = snap.activeEvent.muscleDemand > 0.4 || insActive;

    // Pancreas -> Liver (anchored at left flank of pancreas so label stays clear)
    const pLeftX = p.x - Math.round(95 * L.organScale);
    const pRightX = p.x + Math.round(95 * L.organScale);
    const pFlankY = p.y + Math.round(45 * L.organScale);

    g.lineStyle(3, gluActive ? 0xfbbf24 : insActive ? 0x38bdf8 : 0x1e3a5f, gluActive || insActive ? 0.75 : 0.5);
    g.lineBetween(pLeftX, pFlankY, l.x + 8, l.y - 16);

    // Pancreas -> Muscle (anchored at right flank of pancreas)
    g.lineStyle(3, insActive ? 0x38bdf8 : 0x1e3a5f, insActive ? 0.75 : 0.45);
    g.lineBetween(pRightX, pFlankY, m.x - 8, m.y - 16);

    // Liver <-> Muscle blood exchange line
    g.lineStyle(2, musActive ? 0x34d399 : 0x1e3a5f, musActive ? 0.55 : 0.35);
    g.lineBetween(l.x + 18, l.y, m.x - 18, m.y);

    // Organ aura halos
    const pulse = 1 + Math.sin(this.animTime * 5.5) * 0.12;
    const baseR = Math.round(115 * L.organScale);

    // Pancreas aura
    if (insActive || gluActive) {
      const col = snap.insulinLevel >= snap.glucagonLevel ? 0x38bdf8 : 0xfbbf24;
      const strength = Math.max(snap.insulinLevel, snap.glucagonLevel);
      g.fillStyle(col, 0.14 + strength * 0.24);
      g.fillCircle(p.x, p.y, baseR * (1.1 + strength * 0.22) * pulse);
      this.pancreasSprite.setScale(L.organScale * (1 + strength * 0.08 * pulse));
    } else {
      this.pancreasSprite.setScale(L.organScale);
    }

    // Liver aura
    const liverActivity = Math.max(snap.insulinLevel, snap.glucagonLevel);
    if (liverActivity > 0.1) {
      const col = snap.insulinLevel >= snap.glucagonLevel ? 0x34d399 : 0xfbbf24;
      g.fillStyle(col, 0.12 + liverActivity * 0.22);
      g.fillCircle(l.x, l.y, baseR * (1.08 + liverActivity * 0.2) * pulse);
      this.liverSprite.setScale(L.organScale * (1 + liverActivity * 0.07 * pulse));
    } else {
      this.liverSprite.setScale(L.organScale);
    }

    // Muscle aura
    const muscleGlow = Math.max(snap.activeEvent.muscleDemand, snap.insulinLevel * 0.8);
    if (muscleGlow > 0.2) {
      const col = snap.activeEvent.muscleDemand > 0.5 ? 0x818cf8 : 0x38bdf8;
      g.fillStyle(col, 0.1 + muscleGlow * 0.22);
      g.fillCircle(m.x, m.y, baseR * (1.08 + muscleGlow * 0.18) * pulse);
      this.muscleSprite.setScale(L.organScale * (1 + muscleGlow * 0.07 * pulse));
    } else {
      this.muscleSprite.setScale(L.organScale);
    }

    // Animated hormone/glucose particles along pathways
    for (const pt of this.particles) {
      let sx = pLeftX;
      let sy = pFlankY;
      let ex = l.x + 8;
      let ey = l.y - 16;
      if (pt.path === 'pancreas_muscle') {
        sx = pRightX;
        sy = pFlankY;
        ex = m.x - 8;
        ey = m.y - 16;
      } else if (pt.path === 'liver_blood') {
        sx = l.x;
        sy = l.y;
        ex = L.organPanel.x + 8;
        ey = l.y - 20;
      } else if (pt.path === 'blood_muscle') {
        sx = l.x + 18;
        sy = l.y;
        ex = m.x - 14;
        ey = m.y;
      }
      const px = Phaser.Math.Linear(sx, ex, pt.t);
      const py = Phaser.Math.Linear(sy, ey, pt.t);
      g.fillStyle(pt.color, 0.35);
      g.fillCircle(px, py, pt.size * 1.9);
      g.fillStyle(0xffffff, 0.95);
      g.fillCircle(px, py, pt.size * 0.85);
    }

    // Organ live state labels
    if (snap.insulinValveOpen || snap.insulinLevel > 0.25) {
      this.pancreasStateLabel.setText('INSULIN').setColor('#38bdf8');
    } else if (snap.glucagonValveOpen || snap.glucagonLevel > 0.25) {
      this.pancreasStateLabel.setText('GLUCAGON').setColor('#fbbf24');
    } else {
      this.pancreasStateLabel.setText('STANDBY').setColor('#64748b');
    }

    if (snap.insulinLevel > 0.22 && snap.insulinLevel >= snap.glucagonLevel) {
      this.liverStateLabel.setText('+STORING').setColor('#34d399');
    } else if (snap.glucagonLevel > 0.22 && snap.glycogen > 2) {
      this.liverStateLabel.setText('−RELEASING').setColor('#fbbf24');
    } else {
      this.liverStateLabel.setText('BALANCED').setColor('#64748b');
    }

    if (snap.activeEvent.muscleDemand > 0.5) {
      this.muscleStateLabel.setText('BURNING').setColor('#a5b4fc');
    } else if (snap.insulinLevel > 0.25) {
      this.muscleStateLabel.setText('UPTAKE').setColor('#38bdf8');
    } else {
      this.muscleStateLabel.setText('RESTING').setColor('#64748b');
    }
  }

  private renderHudAndValves(snap: SimulationSnapshot): void {
    const g = this.hudGfx;
    const L = this.layout;
    g.clear();

    // 1. Top bar texts
    this.clockText.setText(snap.clockLabel);
    this.eventNameText.setText(snap.activeEvent.name.toUpperCase()).setColor(snap.activeEvent.hexColor);
    if (snap.upcomingEvent) {
      this.upcomingText.setText(`NEXT: ${snap.upcomingEvent.shortName} in ${Math.ceil(snap.upcomingInSec)}s`);
    } else {
      this.upcomingText.setText('FINAL STRETCH TO SUNRISE');
    }

    this.scoreValText.setText(`${snap.score}`);
    this.tirValText.setText(`${snap.timeInRangePct}%`).setColor(snap.timeInRangePct >= 75 ? '#34d399' : '#fbbf24');
    this.stabilityValText
      .setText(`${Math.round(snap.stability)}%`)
      .setColor(snap.stability > 60 ? '#34d399' : snap.stability > 30 ? '#fbbf24' : '#fb7185');

    // 2. 24-Hour Timeline Bar
    const tl = L.timeline;
    g.fillStyle(0x0d1e33, 1);
    g.fillRoundedRect(tl.x, tl.y, tl.w, tl.h, 4);
    for (const ev of DAILY_SCHEDULE) {
      const sx = tl.x + (ev.startHour / 24) * tl.w;
      const ew = Math.max(4, ((ev.endHour - ev.startHour) / 24) * tl.w);
      g.fillStyle(ev.color, ev.id === snap.activeEvent.id ? 0.95 : 0.45);
      g.fillRoundedRect(sx, tl.y + 1, ew, tl.h - 2, 2);
    }
    const playheadX = tl.x + Phaser.Math.Clamp(snap.simHourOffset / 24, 0, 1) * tl.w;
    g.fillStyle(0xffffff, 1);
    g.fillRect(playheadX - 1.5, tl.y - 2, 3, tl.h + 4);

    // 3. Pause & Mute button plates
    const drawSmallBtn = (b: RectBox, active: boolean) => {
      g.fillStyle(active ? 0x163252 : 0x0b1c30, 0.95);
      g.fillRoundedRect(b.x, b.y, b.w, b.h, 8);
      g.lineStyle(1.5, active ? 0x38bdf8 : 0x26486d, 0.9);
      g.strokeRoundedRect(b.x, b.y, b.w, b.h, 8);
    };
    drawSmallBtn(L.pauseBtn, snap.paused);
    drawSmallBtn(L.muteBtn, !this.audio.isMuted());

    // 4. Glycogen Store Tank
    const gb = L.glycogenBox;
    const barX = gb.x + 8;
    const barY = gb.y + (L.compact ? 22 : 27);
    const barW = gb.w - 16;
    const barH = L.compact ? 16 : 22;

    g.fillStyle(0x091728, 1);
    g.fillRoundedRect(barX, barY, barW, barH, 6);

    const fillW = Math.max(0, (snap.glycogen / 100) * (barW - 4));
    const glycCol = snap.glycogen < 15 ? 0xfb7185 : snap.glycogen < 35 ? 0xfbbf24 : 0x34d399;
    if (fillW > 2) {
      g.fillStyle(glycCol, 0.9);
      g.fillRoundedRect(barX + 2, barY + 2, fillW, barH - 4, 4);
    }
    g.lineStyle(1.2, snap.lowGlycogenWarning ? 0xfb7185 : 0x26486d, 0.95);
    g.strokeRoundedRect(barX, barY, barW, barH, 6);

    this.glycogenPctText.setText(`${Math.round(snap.glycogen)}%`).setColor(snap.lowGlycogenWarning ? '#fb7185' : '#ffffff');
    const blinkOn = Math.floor(this.animTime * 4) % 2 === 0;
    this.glycogenWarnText.setVisible(snap.lowGlycogenWarning && blinkOn);

    // 5. Twin Hormone Valve Buttons (with live momentum fill bar!)
    this.drawValveButton(
      L.insulinBtn,
      snap.insulinValveOpen,
      snap.insulinLevel,
      0x0ea5e9,
      0x38bdf8,
      0x07243b
    );
    this.drawValveButton(
      L.glucagonBtn,
      snap.glucagonValveOpen,
      snap.glucagonLevel,
      0xd97706,
      0xfbbf24,
      0x2e1e08
    );

    // 6. Blinking warning pips in graph corners when out of optimal range
    if (snap.zone !== 'optimal') {
      const pipCol = this.zoneColorInt(snap.zone);
      const pipBlink = Math.sin(this.animTime * (snap.zone.includes('danger') ? 11 : 5)) > 0;
      if (pipBlink) {
        g.fillStyle(pipCol, 1);
        g.fillCircle(L.graphPanel.x + L.graphPanel.w - 14, L.graphPanel.y + L.graphPanel.h - 14, 5);
        g.fillCircle(L.graphPanel.x + 14, L.graphPanel.y + L.graphPanel.h - 14, 5);
      }
    }
  }

  private drawValveButton(
    box: RectBox,
    open: boolean,
    hormoneLevel: number,
    baseCol: number,
    glowCol: number,
    darkFill: number
  ): void {
    const g = this.hudGfx;
    g.fillStyle(open ? baseCol : darkFill, open ? 0.38 : 0.88);
    g.fillRoundedRect(box.x, box.y, box.w, box.h, 12);

    // Active plasma hormone momentum bar along bottom edge of button
    const momW = Math.max(0, hormoneLevel * (box.w - 16));
    g.fillStyle(0x06101d, 0.9);
    g.fillRoundedRect(box.x + 8, box.y + box.h - 10, box.w - 16, 5, 3);
    if (momW > 2) {
      g.fillStyle(glowCol, 0.95);
      g.fillRoundedRect(box.x + 8, box.y + box.h - 10, momW, 5, 3);
    }

    // Crisp outer border + active glow
    if (open) {
      g.lineStyle(5, glowCol, 0.25);
      g.strokeRoundedRect(box.x - 2, box.y - 2, box.w + 4, box.h + 4, 14);
    }
    g.lineStyle(open ? 2.5 : 1.8, open ? glowCol : baseCol, open ? 1 : 0.78);
    g.strokeRoundedRect(box.x, box.y, box.w, box.h, 12);
  }

  private renderEdgeGlows(snap: SimulationSnapshot): void {
    const g = this.edgeGlowGfx;
    const L = this.layout;
    g.clear();

    // Event transition flash
    if (this.eventFlashAlpha > 0.01) {
      g.lineStyle(6, this.eventFlashColor, this.eventFlashAlpha);
      g.strokeRect(3, 3, L.w - 6, L.h - 6);
    }

    // Zone edge vignette pulse
    if (this.screen !== 'playing') return;
    const zCol = this.zoneColorInt(snap.zone);
    let alpha = 0;
    let thickness = 4;

    if (snap.zone === 'optimal') {
      alpha = 0.08 + Math.sin(this.animTime * 2.2) * 0.04;
      thickness = 3;
    } else if (snap.zone === 'hypo_caution' || snap.zone === 'hyper_caution') {
      alpha = 0.22 + Math.sin(this.animTime * 5.0) * 0.12;
      thickness = 6;
    } else {
      alpha = 0.42 + Math.sin(this.animTime * 10.0) * 0.25;
      thickness = 10;
    }

    g.lineStyle(thickness, zCol, alpha);
    g.strokeRect(thickness * 0.5, thickness * 0.5, L.w - thickness, L.h - thickness);
  }
}

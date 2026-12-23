import Phaser from 'phaser';
import { SoundEngine } from '../audio';
import {
  buildCirculatoryPath,
  CHAMBER_POS,
  CirculatoryPath,
  HEART_CENTER,
  LUNGS_POS,
  MUSCLES_POS,
  WAVES,
  WORLD_H,
  WORLD_W,
  wrappedDelta,
} from '../circuit';
import { loadSaveData, persistSaveData } from '../platform';
import type {
  GameScreen,
  GameStateSnapshot,
  GlucosePickup,
  HeartPhase,
  PlaqueObstacle,
  PlateletObstacle,
  RBCEntity,
  SaveData,
  SpasmHazard,
  ValveDef,
  ValveId,
} from '../types';

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
  lineWidth: number;
}

interface ValveVisual {
  def: ValveDef;
  hitZone: Phaser.GameObjects.Zone;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  stateText: Phaser.GameObjects.Text;
}

const FONT_FAMILY = 'ChakraPetch, sans-serif';
const COLOR_SCARLET = 0xff2a4b;
const COLOR_SCARLET_DEEP = 0x520b1b;
const COLOR_COBALT = 0x1e6bff;
const COLOR_COBALT_DEEP = 0x0b2352;
const COLOR_BG = 0x0d1321;
const COLOR_EMERALD = 0x22ee88;
const COLOR_GOLD = 0xffcc33;

export class GameScene extends Phaser.Scene {
  private soundEngine!: SoundEngine;
  private circuit!: CirculatoryPath;
  private saveData: SaveData = { highScore: 0, bestStreak: 0, muted: false };

  // Core simulation state
  private screen: GameScreen = 'title';
  private paused = false;
  private isCoarsePointer = false;
  private score = 0;
  private o2Delivered = 0;
  private waveIndex = 0;
  private muscleO2 = 85;
  private heartIntegrity = 100;
  private streak = 0;
  private bestRunStreak = 0;
  private perfectPumps = 0;
  private totalPumps = 0;
  private staminaRush = false;
  private staminaRushTimer = 0;
  private staminaRushCooldown = 14;
  private coatTier = 0;

  // Heartbeat rhythm state
  private beatPhase = 0; // [0, 1) per cardiac cycle
  private heartPhase: HeartPhase = 'diastole';
  private lubPlayedThisCycle = false;
  private dubPlayedThisCycle = false;
  private pumpPulseAnim = 0;
  private heartBeatScale = 1;
  private pumpCooldown = 0;
  private pressureFlash = 0;
  private flowAnimOffset = 0;
  private simTime = 0;

  // Valves state: AV open in diastole, Semilunar open in systole
  private valvesOpen: Record<ValveId, boolean> = {
    tricuspid: true,
    pulmonary: false,
    mitral: true,
    aortic: false,
  };

  // Entities
  private nextEntityId = 1;
  private cells: RBCEntity[] = [];
  private plaques: PlaqueObstacle[] = [];
  private platelets: PlateletObstacle[] = [];
  private spasms: SpasmHazard[] = [];
  private glucoses: GlucosePickup[] = [];
  private floatingTexts: FloatingText[] = [];
  private pulseRings: PulseRing[] = [];

  // Timers
  private cellSpawnTimer = 0;
  private plaqueTimer = 7;
  private plateletTimer = 10;
  private spasmTimer = 14;
  private glucoseTimer = 6;
  private backflowCheckTimer = 0;
  private overpressureCheckTimer = 0;

  // World display objects
  private bgImage!: Phaser.GameObjects.Image;
  private schematicGfx!: Phaser.GameObjects.Graphics;
  private dynamicGfx!: Phaser.GameObjects.Graphics;
  private lungsSprite!: Phaser.GameObjects.Image;
  private muscleSprite!: Phaser.GameObjects.Image;
  private valveVisuals: Map<ValveId, ValveVisual> = new Map();
  private worldLabels: Phaser.GameObjects.GameObject[] = [];

  // Screen-space HUD (scrollFactor 0)
  private hudContainer!: Phaser.GameObjects.Container;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudO2Text!: Phaser.GameObjects.Text;
  private hudWaveText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private hudMuscleLabel!: Phaser.GameObjects.Text;
  private hudIntegrityLabel!: Phaser.GameObjects.Text;
  private hudRushBanner!: Phaser.GameObjects.Text;
  private hudPhaseHint!: Phaser.GameObjects.Text;
  private pumpBtnBg!: Phaser.GameObjects.Graphics;
  private pumpBtnText!: Phaser.GameObjects.Text;
  private pumpBtnZone!: Phaser.GameObjects.Zone;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  // Overlays (Title / End)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayBg!: Phaser.GameObjects.Graphics;

  // Gamepad previous button state
  private prevGamepadButtons: boolean[] = [];

  // Layout bounds
  private viewW = WORLD_W;
  private viewH = WORLD_H;

  // Resize listener ref for clean teardown
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('bg_schematic', 'assets/bg_schematic.png');
    this.load.image('rbc_oxy', 'assets/sprites/rbc_oxy.png');
    this.load.image('rbc_deoxy', 'assets/sprites/rbc_deoxy.png');
    this.load.image('lungs_organ', 'assets/sprites/lungs_organ.png');
    this.load.image('muscle_organ', 'assets/sprites/muscle_organ.png');
    this.load.image('plaque_clot', 'assets/sprites/plaque_clot.png');
    this.load.image('platelet', 'assets/sprites/platelet.png');
    this.load.image('glucose_drop', 'assets/sprites/glucose_drop.png');
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.cells = [];
    this.plaques = [];
    this.platelets = [];
    this.spasms = [];
    this.glucoses = [];
    this.floatingTexts = [];
    this.pulseRings = [];
    this.valveVisuals = new Map();
    this.worldLabels = [];
    this.prevGamepadButtons = [];
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
  }

  public create(): void {
    this.soundEngine = new SoundEngine();
    this.circuit = buildCirculatoryPath();
    this.cameras.main.setBackgroundColor(COLOR_BG);

    // Hydrate saved state asynchronously without blocking boot
    loadSaveData().then((data) => {
      this.saveData = data;
      this.soundEngine.setMuted(data.muted);
      this.updateMuteButtonLabel();
    });

    // Background blueprint
    this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, 'bg_schematic').setDepth(0);
    this.bgImage.setDisplaySize(WORLD_W + 240, WORLD_H + 140);
    this.bgImage.setAlpha(0.9);

    // Static + dynamic schematic graphics
    this.schematicGfx = this.add.graphics().setDepth(2);
    this.dynamicGfx = this.add.graphics().setDepth(5);

    // Organ sprites
    this.lungsSprite = this.add
      .image(LUNGS_POS.x, LUNGS_POS.y, 'lungs_organ')
      .setDepth(4)
      .setScale(0.45);
    this.muscleSprite = this.add
      .image(MUSCLES_POS.x, MUSCLES_POS.y, 'muscle_organ')
      .setDepth(4)
      .setScale(0.48);

    this.createWorldLabels();
    this.createValveControls();
    this.createHud();
    this.createOverlay();
    this.bindInputs();

    // Seed attractive live demo cells for the title screen background
    this.resetSimulationState('title');

    // Initial responsive layout + resize subscription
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
    });

    this.registerWindowHandle();
  }

  private createWorldLabels(): void {
    const makeBadge = (
      x: number,
      y: number,
      label: string,
      color: string,
      fontSize = '13px',
      borderColor = 0x2f486d,
    ) => {
      const txt = this.add
        .text(x, y, label, {
          fontFamily: FONT_FAMILY,
          fontSize,
          fontStyle: 'bold',
          color,
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(8);
      const padX = 10;
      const padY = 4;
      const bg = this.add.graphics().setDepth(7);
      bg.fillStyle(0x091120, 0.84);
      bg.fillRoundedRect(
        x - txt.width / 2 - padX,
        y - txt.height / 2 - padY,
        txt.width + padX * 2,
        txt.height + padY * 2,
        6,
      );
      bg.lineStyle(1.2, borderColor, 0.7);
      bg.strokeRoundedRect(
        x - txt.width / 2 - padX,
        y - txt.height / 2 - padY,
        txt.width + padX * 2,
        txt.height + padY * 2,
        6,
      );
      this.worldLabels.push(bg, txt);
    };

    // Organ labels
    makeBadge(LUNGS_POS.x, 78, 'LUNGS  •  PULMONARY LOOP (LOAD O₂)', '#9AD8FF', '13px', 0x3b8cff);
    makeBadge(
      MUSCLES_POS.x,
      622,
      'EXERCISING MUSCLES  •  SYSTEMIC LOOP (DELIVER O₂)',
      '#FF9AAE',
      '13px',
      0xff2a4b,
    );

    // Vessel labels
    makeBadge(126, 368, 'VENA CAVA\n(DEOXY RETURN)', '#7AB4FF', '12px', 0x1e6bff);
    makeBadge(640, 212, 'PULMONARY\nARTERY', '#7AB4FF', '11px', 0x1e6bff);
    makeBadge(956, 206, 'PULMONARY\nVEIN', '#FF8DA1', '11px', 0xff2a4b);
    makeBadge(1152, 466, 'AORTA\n(OXY EXPRESS)', '#FF8DA1', '12px', 0xff2a4b);

    // Heart chamber labels
    const chamberLabel = (x: number, y: number, text: string, color: string) => {
      const t = this.add
        .text(x, y, text, {
          fontFamily: FONT_FAMILY,
          fontSize: '12px',
          fontStyle: 'bold',
          color,
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(6);
      this.worldLabels.push(t);
    };

    chamberLabel(CHAMBER_POS.ra.x, CHAMBER_POS.ra.y - 26, 'RIGHT ATRIUM', '#8EC0FF');
    chamberLabel(CHAMBER_POS.rv.x, CHAMBER_POS.rv.y + 30, 'RIGHT VENTRICLE', '#8EC0FF');
    chamberLabel(CHAMBER_POS.la.x, CHAMBER_POS.la.y - 26, 'LEFT ATRIUM', '#FFA2B2');
    chamberLabel(CHAMBER_POS.lv.x, CHAMBER_POS.lv.y + 30, 'LEFT VENTRICLE', '#FFA2B2');
    chamberLabel(HEART_CENTER.x, HEART_CENTER.y + 6, 'SEPTUM', '#8AA4C8');
    chamberLabel(826, 488, 'THICK MUSCULAR WALL', '#FF6B85');
  }

  private createValveControls(): void {
    for (const def of this.circuit.valves) {
      const lx = def.x + def.labelOffsetX;
      const ly = def.y + def.labelOffsetY;

      const labelBg = this.add.graphics().setDepth(9);
      const keyPrefix = this.isCoarsePointer ? '' : `[${def.keyLabel}] `;
      const labelText = this.add
        .text(lx, ly - 7, `${keyPrefix}${def.shortName}`, {
          fontFamily: FONT_FAMILY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: def.side === 'blue' ? '#BCE0FF' : '#FFC0CB',
        })
        .setOrigin(0.5)
        .setDepth(10);

      const stateText = this.add
        .text(lx, ly + 8, 'OPEN', {
          fontFamily: FONT_FAMILY,
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#22EE88',
        })
        .setOrigin(0.5)
        .setDepth(10);

      // Generous clickable hit area covering valve gate
      const hitZone = this.add
        .zone(def.x, def.y, 76, 76)
        .setInteractive({ useHandCursor: true })
        .setDepth(14);

      hitZone.on('pointerdown', () => {
        this.soundEngine.unlock();
        if (this.screen === 'playing' && !this.paused) {
          this.toggleValve(def.id);
        }
      });

      // Also make the valve label clickable
      const labelHit = this.add
        .zone(lx, ly, 114, 38)
        .setInteractive({ useHandCursor: true })
        .setDepth(14);
      labelHit.on('pointerdown', () => {
        this.soundEngine.unlock();
        if (this.screen === 'playing' && !this.paused) {
          this.toggleValve(def.id);
        }
      });

      this.valveVisuals.set(def.id, {
        def,
        hitZone,
        labelBg,
        labelText,
        stateText,
      });
    }
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.hudGfx = this.add.graphics();
    this.hudContainer.add(this.hudGfx);

    this.hudMuscleLabel = this.add
      .text(0, 0, 'MUSCLE O₂  85%', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FF9AAE',
      })
      .setOrigin(0, 0.5);

    this.hudIntegrityLabel = this.add
      .text(0, 0, 'VESSEL INTEGRITY  100%', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#88C8FF',
      })
      .setOrigin(0, 0.5);

    this.hudWaveText = this.add
      .text(0, 0, 'WAVE 1 • RESTING PULSE', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#E6F1FF',
      })
      .setOrigin(0.5, 0.5);

    this.hudO2Text = this.add
      .text(0, 0, 'O₂ 0 / 10', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#22EE88',
      })
      .setOrigin(0.5, 0.5);

    this.hudScoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: FONT_FAMILY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(1, 0.5);

    this.hudStreakText = this.add
      .text(0, 0, 'STREAK x0', {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FFCC33',
      })
      .setOrigin(1, 0.5);

    this.hudRushBanner = this.add
      .text(0, 0, '⚡ STAMINA RUSH! 2× O₂ & SCORE ⚡', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FFE066',
        backgroundColor: '#3A1124',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.hudPhaseHint = this.add
      .text(0, 0, 'FILL PHASE: OPEN 1 & 3', {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#8EC0FF',
      })
      .setOrigin(0.5, 0.5);

    // Pump button (bottom right of ECG bar)
    this.pumpBtnBg = this.add.graphics();
    this.pumpBtnText = this.add
      .text(0, 0, this.isCoarsePointer ? 'PUMP' : 'PUMP [SPACE]', {
        fontFamily: FONT_FAMILY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#FFFFFF',
      })
      .setOrigin(0.5, 0.5);
    this.pumpBtnZone = this.add.zone(0, 0, 152, 46);

    // Mute button (top right corner)
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#CBE4FF',
      })
      .setOrigin(0.5, 0.5);
    this.muteBtnZone = this.add.zone(0, 0, 74, 34);

    this.hudContainer.add([
      this.hudMuscleLabel,
      this.hudIntegrityLabel,
      this.hudWaveText,
      this.hudO2Text,
      this.hudScoreText,
      this.hudStreakText,
      this.hudRushBanner,
      this.hudPhaseHint,
      this.pumpBtnBg,
      this.pumpBtnText,
      this.pumpBtnZone,
      this.muteBtnBg,
      this.muteBtnText,
      this.muteBtnZone,
    ]);

    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private createOverlay(): void {
    this.overlayContainer = this.add.container(0, 0).setDepth(50);
    this.overlayBg = this.add.graphics();
    this.overlayContainer.add(this.overlayBg);
    this.overlayContainer.setScrollFactor(0, 0, true);
    this.rebuildOverlayContent();
  }

  private rebuildOverlayContent(): void {
    // Keep overlayBg at index 0 and destroy previous dynamic children
    while (this.overlayContainer.length > 1) {
      const child = this.overlayContainer.getAt(1);
      this.overlayContainer.remove(child, true);
    }
    this.overlayBg.clear();

    if (this.screen === 'playing') {
      this.overlayContainer.setVisible(false);
      return;
    }

    this.overlayContainer.setVisible(true);
    const w = this.viewW;
    const h = this.viewH;
    const cx = w / 2;
    const cy = h / 2;
    const compact = h < 480 || w < 700;

    // Subtle dark blueprint backdrop veil so live animated dual-loop still shines through
    this.overlayBg.fillStyle(0x060b16, 0.62);
    this.overlayBg.fillRect(0, 0, w, h);

    const panelW = Math.min(w - 36, compact ? 580 : 620);
    const panelH = Math.min(h - 32, compact ? 320 : 410);
    const px = cx - panelW / 2;
    const py = cy - panelH / 2;

    this.overlayBg.fillStyle(0x0c1628, 0.94);
    this.overlayBg.fillRoundedRect(px, py, panelW, panelH, 16);
    this.overlayBg.lineStyle(2.5, this.screen === 'victory' ? COLOR_EMERALD : COLOR_SCARLET, 0.9);
    this.overlayBg.strokeRoundedRect(px, py, panelW, panelH, 16);

    // Inner accent top bar
    this.overlayBg.fillStyle(COLOR_COBALT, 0.9);
    this.overlayBg.fillRect(px + 20, py + 12, (panelW - 40) / 2 - 4, 4);
    this.overlayBg.fillStyle(COLOR_SCARLET, 0.9);
    this.overlayBg.fillRect(cx + 4, py + 12, (panelW - 40) / 2 - 4, 4);

    if (this.screen === 'title') {
      const title = this.add
        .text(cx, py + (compact ? 46 : 62), 'HEARTBEAT EXPRESS', {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '30px' : '42px',
          fontStyle: 'bold',
          color: '#FFFFFF',
          stroke: '#FF2A4B',
          strokeThickness: 2,
        })
        .setOrigin(0.5);

      const subtitle = this.add
        .text(cx, py + (compact ? 76 : 102), 'CIRCULATORY SYSTEM DUAL-LOOP DISPATCH', {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '13px' : '15px',
          fontStyle: 'bold',
          color: '#8EC0FF',
        })
        .setOrigin(0.5);

      const controlTip = this.isCoarsePointer
        ? '• Tap the 4 Heart Valves to open/close & tap PUMP on the LUB-DUB beat'
        : '• Click Valves (or 1-4 / Q-W-E-R) & press SPACE to PUMP on the LUB-DUB beat';

      const bodyLines = [
        '• Route Blue Deoxygenated RBCs: Right Heart → Lungs (load O₂ → Scarlet!)',
        '• Launch Scarlet RBCs: Left Heart → Exercising Muscles to deliver O₂',
        controlTip,
        '• Clear yellow Plaque, deflect spiky Platelets & grab emerald Glucose!',
      ].join('\n');

      const instructions = this.add
        .text(cx, py + (compact ? 154 : 204), bodyLines, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '13px' : '15px',
          color: '#DCEBFF',
          align: 'left',
          lineSpacing: compact ? 6 : 10,
          wordWrap: { width: panelW - 56 },
        })
        .setOrigin(0.5);

      const btnW = 240;
      const btnH = 52;
      const btnY = py + panelH - (compact ? 48 : 64);

      const btnGfx = this.add.graphics();
      const drawBtn = (hover: boolean) => {
        btnGfx.clear();
        btnGfx.fillStyle(hover ? 0xff4664 : COLOR_SCARLET, 1);
        btnGfx.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
        btnGfx.lineStyle(2, 0xffffff, 0.85);
        btnGfx.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      };
      drawBtn(false);

      const btnTxt = this.add
        .text(cx, btnY, 'START DISPATCH', {
          fontFamily: FONT_FAMILY,
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);

      const btnZone = this.add
        .zone(cx, btnY, btnW, btnH)
        .setInteractive({ useHandCursor: true });
      btnZone.on('pointerover', () => drawBtn(true));
      btnZone.on('pointerout', () => drawBtn(false));
      btnZone.on('pointerdown', () => {
        this.soundEngine.unlock();
        this.startGame();
      });

      this.overlayContainer.add([title, subtitle, instructions, btnGfx, btnTxt, btnZone]);
    } else {
      const isWin = this.screen === 'victory';
      const heading = this.add
        .text(
          cx,
          py + (compact ? 48 : 66),
          isWin ? 'CIRCUIT COMPLETE!' : 'CIRCULATION HALTED',
          {
            fontFamily: FONT_FAMILY,
            fontSize: compact ? '30px' : '38px',
            fontStyle: 'bold',
            color: isWin ? '#22EE88' : '#FF5A73',
          },
        )
        .setOrigin(0.5);

      const reason = isWin
        ? 'Peak Marathon O₂ demand met with zero blood mixing!'
        : this.muscleO2 <= 0
          ? 'Muscle oxygen dropped to 0% (Hypoxia).'
          : 'Excessive pressure damaged vessel integrity.';

      const sub = this.add
        .text(cx, py + (compact ? 82 : 108), reason, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '14px' : '16px',
          color: '#C8DDF7',
        })
        .setOrigin(0.5);

      const accuracy =
        this.totalPumps > 0 ? Math.round((this.perfectPumps / this.totalPumps) * 100) : 100;
      const statsStr = [
        `FINAL SCORE:  ${this.score}    (BEST: ${this.saveData.highScore})`,
        `O₂ DELIVERED:  ${this.o2Delivered}    •    WAVE REACHED:  ${this.waveIndex + 1} / ${WAVES.length}`,
        `BEST STREAK:  x${this.bestRunStreak}    •    PUMP SYNC:  ${accuracy}%`,
      ].join('\n');

      const stats = this.add
        .text(cx, py + (compact ? 156 : 200), statsStr, {
          fontFamily: FONT_FAMILY,
          fontSize: compact ? '14px' : '16px',
          fontStyle: 'bold',
          color: '#FFFFFF',
          align: 'center',
          lineSpacing: compact ? 8 : 12,
        })
        .setOrigin(0.5);

      const btnW = 240;
      const btnH = 52;
      const btnY = py + panelH - (compact ? 48 : 64);

      const btnGfx = this.add.graphics();
      const drawBtn = (hover: boolean) => {
        btnGfx.clear();
        btnGfx.fillStyle(hover ? 0x3b86ff : COLOR_COBALT, 1);
        btnGfx.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
        btnGfx.lineStyle(2, 0xffffff, 0.85);
        btnGfx.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      };
      drawBtn(false);

      const btnTxt = this.add
        .text(cx, btnY, 'DISPATCH AGAIN', {
          fontFamily: FONT_FAMILY,
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#FFFFFF',
        })
        .setOrigin(0.5);

      const btnZone = this.add
        .zone(cx, btnY, btnW, btnH)
        .setInteractive({ useHandCursor: true });
      btnZone.on('pointerover', () => drawBtn(true));
      btnZone.on('pointerout', () => drawBtn(false));
      btnZone.on('pointerdown', () => {
        this.soundEngine.unlock();
        this.startGame();
      });

      this.overlayContainer.add([heading, sub, stats, btnGfx, btnTxt, btnZone]);
    }

    this.overlayContainer.setScrollFactor(0, 0, true);
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      kb.on('keydown', (event: KeyboardEvent) => {
        this.soundEngine.unlock();
        const code = event.code;

        if (this.screen === 'title' && (code === 'Space' || code === 'Enter')) {
          event.preventDefault();
          this.startGame();
          return;
        }
        if ((this.screen === 'gameover' || this.screen === 'victory') && (code === 'Space' || code === 'Enter')) {
          event.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen !== 'playing' || this.paused) return;

        if (code === 'Digit1' || code === 'KeyQ') this.toggleValve('tricuspid');
        else if (code === 'Digit2' || code === 'KeyW') this.toggleValve('pulmonary');
        else if (code === 'Digit3' || code === 'KeyE') this.toggleValve('mitral');
        else if (code === 'Digit4' || code === 'KeyR') this.toggleValve('aortic');
        else if (code === 'Space') {
          event.preventDefault();
          this.triggerPump();
        } else if (code === 'KeyM') {
          this.toggleMute();
        }
      });
    }

    // Exact screen-space pointer handling for overlays and HUD controls across all zoom levels
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.soundEngine.unlock();

      if (this.screen !== 'playing') {
        this.startGame();
        return;
      }

      if (this.paused) return;

      const px = pointer.x;
      const py = pointer.y;

      const pz = this.pumpBtnZone;
      if (
        Math.abs(px - pz.x) <= pz.width / 2 + 8 &&
        Math.abs(py - pz.y) <= pz.height / 2 + 8
      ) {
        this.triggerPump();
        return;
      }

      const mz = this.muteBtnZone;
      if (
        Math.abs(px - mz.x) <= mz.width / 2 + 8 &&
        Math.abs(py - mz.y) <= mz.height / 2 + 8
      ) {
        this.toggleMute();
      }
    });
  }

  private applyLayout(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);

    const compact = this.viewW < 900 || this.viewH < 460;
    const topBarH = compact ? 48 : 54;
    const botBarH = compact ? 58 : 66;
    const availH = Math.max(160, this.viewH - topBarH - botBarH);

    // Schematic active vertical bounds span roughly y = 62..640 (578px tall)
    const schematicW = 1230;
    const schematicH = 584;
    const zoom = Math.min(this.viewW / schematicW, availH / schematicH);

    const cam = this.cameras.main;
    cam.setZoom(zoom);
    // Shift camera center slightly so the schematic centers cleanly in the band between topBarH and botBarH
    const bandCenterScreenY = topBarH + availH / 2;
    const screenOffsetY = (bandCenterScreenY - this.viewH / 2) / zoom;
    cam.centerOn(WORLD_W / 2, 352 - screenOffsetY);

    // Lock scrollFactor(0) HUD and overlay containers to crisp 1:1 screen coordinates (0,0)..(viewW,viewH)
    const invZoom = 1 / zoom;
    const uiOriginX = this.viewW / 2 - (this.viewW / 2) * invZoom;
    const uiOriginY = this.viewH / 2 - (this.viewH / 2) * invZoom;
    this.hudContainer.setPosition(uiOriginX, uiOriginY).setScale(invZoom);
    this.overlayContainer.setPosition(uiOriginX, uiOriginY).setScale(invZoom);

    this.layoutHud();
    if (this.screen !== 'playing') {
      this.rebuildOverlayContent();
    }
  }

  private layoutHud(): void {
    const w = this.viewW;
    const h = this.viewH;
    const compact = w < 900 || h < 460;
    const leftSafe = this.isCoarsePointer || compact ? 52 : 16;
    const rightSafe = 16;
    const topBarH = compact ? 48 : 54;

    // Top HUD positions
    const barW = compact ? Math.min(130, (w - 340) / 2) : 165;
    const muscleX = leftSafe + 6;
    const integX = muscleX + Math.max(115, barW) + (compact ? 18 : 28);

    this.hudMuscleLabel.setFontSize(compact ? '12px' : '13px');
    this.hudMuscleLabel.setPosition(muscleX, 15);

    this.hudIntegrityLabel.setFontSize(compact ? '12px' : '13px');
    this.hudIntegrityLabel.setPosition(integX, 15);

    // Center Wave / O2 readout
    const centerX = w * 0.54;
    this.hudWaveText.setFontSize(compact ? '12px' : '14px');
    this.hudWaveText.setPosition(centerX, 15);
    this.hudO2Text.setFontSize(compact ? '12px' : '14px');
    this.hudO2Text.setPosition(centerX, 34);

    // Mute button top right
    const muteW = 68;
    const muteH = 30;
    const muteX = w - rightSafe - muteW / 2;
    const muteY = topBarH / 2;
    this.muteBtnText.setPosition(muteX, muteY);
    this.muteBtnZone.setPosition(muteX, muteY).setSize(muteW, muteH);

    // Score & Streak left of mute button
    const scoreRight = muteX - muteW / 2 - 14;
    this.hudScoreText.setFontSize(compact ? '13px' : '15px');
    this.hudScoreText.setPosition(scoreRight, 16);
    this.hudStreakText.setFontSize(compact ? '11px' : '13px');
    this.hudStreakText.setPosition(scoreRight, 35);

    // Stamina rush banner just below top bar
    this.hudRushBanner.setPosition(w / 2, topBarH + 18);

    // Bottom ECG bar + Pump button
    const botH = compact ? 52 : 60;
    const botY = h - botH / 2 - 8;
    const pumpW = compact ? 116 : 154;
    const pumpH = compact ? 44 : 46;
    const pumpX = Math.min(w - rightSafe - pumpW / 2, w / 2 + (compact ? 170 : 230));

    this.pumpBtnText.setFontSize(compact ? '14px' : '15px');
    this.pumpBtnText.setPosition(pumpX, botY);
    this.pumpBtnZone.setPosition(pumpX, botY).setSize(pumpW, pumpH);

    const ecgCenterX = pumpX - pumpW / 2 - (compact ? 118 : 158);
    this.hudPhaseHint.setFontSize(compact ? '11px' : '13px');
    this.hudPhaseHint.setPosition(ecgCenterX, botY - 14);
  }

  public startGame(): void {
    this.resetSimulationState('playing');
    this.rebuildOverlayContent();
    this.soundEngine.playWaveUp();
  }

  private clearAllDynamicEntities(): void {
    for (const c of this.cells) {
      c.sprite?.destroy();
      c.shieldRing?.destroy();
    }
    this.cells = [];

    for (const p of this.plaques) {
      p.sprite?.destroy();
      p.ring?.destroy();
    }
    this.plaques = [];

    for (const pl of this.platelets) {
      pl.sprite?.destroy();
    }
    this.platelets = [];

    for (const g of this.glucoses) {
      g.sprite?.destroy();
      g.halo?.destroy();
    }
    this.glucoses = [];

    for (const ft of this.floatingTexts) {
      ft.text.destroy();
    }
    this.floatingTexts = [];

    this.spasms = [];
    this.pulseRings = [];
  }

  private resetSimulationState(targetScreen: GameScreen): void {
    this.clearAllDynamicEntities();

    this.screen = targetScreen;
    this.paused = false;
    this.score = 0;
    this.o2Delivered = 0;
    this.waveIndex = 0;
    this.muscleO2 = 85;
    this.heartIntegrity = 100;
    this.streak = 0;
    this.bestRunStreak = 0;
    this.perfectPumps = 0;
    this.totalPumps = 0;
    this.staminaRush = false;
    this.staminaRushTimer = 0;
    this.staminaRushCooldown = 16;
    this.coatTier = 0;

    this.beatPhase = 0;
    this.heartPhase = 'diastole';
    this.lubPlayedThisCycle = false;
    this.dubPlayedThisCycle = false;
    this.pumpPulseAnim = 0;
    this.pumpCooldown = 0;
    this.pressureFlash = 0;

    this.valvesOpen = {
      tricuspid: true,
      pulmonary: false,
      mitral: true,
      aortic: false,
    };

    this.cellSpawnTimer = 0.6;
    this.plaqueTimer = 7.5;
    this.plateletTimer = 11.0;
    this.spasmTimer = 15.0;
    this.glucoseTimer = 6.5;
    this.backflowCheckTimer = 0;
    this.overpressureCheckTimer = 0;

    // Seed initial RBC couriers around the dual-loop so gameplay starts lively immediately
    const initialPositions = [0.06, 0.16, 0.27, 0.42, 0.56, 0.72, 0.86];
    for (const s of initialPositions) {
      this.spawnRBC(s);
    }

    this.hudContainer.setVisible(targetScreen === 'playing');
  }

  private spawnRBC(s = 0.04): void {
    const sample = this.circuit.sampleAt(s);
    const oxygenated = sample.oxygenated;
    const sprite = this.add
      .image(sample.x, sample.y, oxygenated ? 'rbc_oxy' : 'rbc_deoxy')
      .setDepth(11)
      .setScale(0.13);

    const shieldRing = this.add
      .circle(sample.x, sample.y, 19, 0x000000, 0)
      .setStrokeStyle(2.2, COLOR_GOLD, 0.9)
      .setDepth(12)
      .setVisible(this.coatTier > 0);

    const cell: RBCEntity = {
      id: this.nextEntityId++,
      s,
      speed: 0.058,
      baseSpeed: 0.056 + (this.cells.length % 3) * 0.004,
      oxygenated,
      fatigue: 0,
      boostTimer: 0,
      shielded: this.coatTier > 0,
      queuedAt: null,
      backflowTimer: 0,
      trail: [],
      sprite,
      shieldRing,
    };
    this.cells.push(cell);
  }

  private spawnPlaque(): void {
    if (this.plaques.length >= 3) return;
    // Pick clear vessel segments (Vena Cava, Pulmonary Artery, Pulmonary Vein, or Aorta)
    const candidateS = [0.08, 0.14, 0.37, 0.55, 0.78, 0.85];
    const s = candidateS[Math.floor(Math.random() * candidateS.length)];
    // Avoid overlapping existing plaque
    if (this.plaques.some((p) => Math.abs(wrappedDelta(p.s, s)) < 0.06)) return;

    const pt = this.circuit.sampleAt(s);
    const maxHp = this.waveIndex >= 2 ? 2 : 1;

    const ring = this.add
      .circle(pt.x, pt.y, 26, 0xffcc33, 0.16)
      .setStrokeStyle(2, 0xffcc33, 0.9)
      .setDepth(9);

    const sprite = this.add
      .image(pt.x, pt.y, 'plaque_clot')
      .setScale(0.18)
      .setDepth(12)
      .setInteractive({ useHandCursor: true });

    const plaque: PlaqueObstacle = {
      id: this.nextEntityId++,
      s,
      x: pt.x,
      y: pt.y,
      hp: maxHp,
      maxHp,
      sprite,
      ring,
    };

    sprite.on('pointerdown', () => {
      this.soundEngine.unlock();
      if (this.screen !== 'playing' || this.paused) return;
      this.hitPlaque(plaque);
    });

    this.plaques.push(plaque);
    this.spawnFloatingText(pt.x, pt.y - 26, 'PLAQUE! TAP TO CLEAR', '#FFCC33');
  }

  private hitPlaque(plaque: PlaqueObstacle): void {
    plaque.hp -= 1;
    this.soundEngine.playPlaqueClear();
    this.pulseRings.push({
      x: plaque.x,
      y: plaque.y,
      radius: 14,
      maxRadius: 46,
      color: COLOR_GOLD,
      alpha: 0.9,
      lineWidth: 3,
    });

    if (plaque.hp <= 0) {
      plaque.sprite?.destroy();
      plaque.ring?.destroy();
      this.plaques = this.plaques.filter((p) => p.id !== plaque.id);
      this.score += 40;
      this.spawnFloatingText(plaque.x, plaque.y - 18, '+40 CLEARED!', '#22EE88');
    } else {
      plaque.sprite?.setScale(0.13);
      this.spawnFloatingText(plaque.x, plaque.y - 18, 'TAP AGAIN!', '#FFCC33');
    }
  }

  private spawnPlatelet(): void {
    if (this.platelets.length >= 2) return;
    const candidateS = [0.11, 0.38, 0.56, 0.81];
    const s = candidateS[Math.floor(Math.random() * candidateS.length)];
    const pt = this.circuit.sampleAt(s);

    const sprite = this.add
      .image(pt.x, pt.y, 'platelet')
      .setScale(0.17)
      .setDepth(13)
      .setInteractive({ useHandCursor: true });

    const pl: PlateletObstacle = {
      id: this.nextEntityId++,
      s,
      x: pt.x,
      y: pt.y,
      offsetDist: 0,
      driftPhase: Math.random() * Math.PI * 2,
      deflected: false,
      vx: 0,
      vy: 0,
      alpha: 1,
      sprite,
    };

    sprite.on('pointerdown', () => {
      this.soundEngine.unlock();
      if (this.screen !== 'playing' || this.paused || pl.deflected) return;
      this.deflectPlatelet(pl);
    });

    this.platelets.push(pl);
  }

  private deflectPlatelet(pl: PlateletObstacle): void {
    pl.deflected = true;
    const angle = Math.atan2(pl.y - HEART_CENTER.y, pl.x - HEART_CENTER.x);
    pl.vx = Math.cos(angle) * 340;
    pl.vy = Math.sin(angle) * 340;
    this.score += 35;
    this.soundEngine.playPlateletDeflect();
    this.spawnFloatingText(pl.x, pl.y - 18, '+35 DEFLECTED', '#FFE6A3');
  }

  private spawnSpasm(): void {
    if (this.spasms.length >= 1) return;
    // Arteries (Pulmonary Artery or Aorta) are prone to arterial spasms
    const isAorta = Math.random() < 0.6;
    const sStart = isAorta ? 0.77 : 0.35;
    const sEnd = isAorta ? 0.86 : 0.42;
    this.spasms.push({
      id: this.nextEntityId++,
      sStart,
      sEnd,
      timer: 0,
      warnDuration: 1.8,
      duration: 5.2,
      active: false,
    });
    const mid = this.circuit.sampleAt((sStart + sEnd) / 2);
    this.spawnFloatingText(mid.x, mid.y - 26, 'ARTERIAL SPASM!', '#FF6644');
    this.soundEngine.playPressureWarn();
  }

  private spawnGlucose(): void {
    if (this.glucoses.length >= 2) return;
    const candidateS = [0.09, 0.36, 0.54, 0.82];
    const s = candidateS[Math.floor(Math.random() * candidateS.length)];
    const pt = this.circuit.sampleAt(s);

    const halo = this.add
      .circle(pt.x, pt.y, 22, COLOR_EMERALD, 0.16)
      .setStrokeStyle(2, COLOR_EMERALD, 0.9)
      .setDepth(9);

    const sprite = this.add
      .image(pt.x, pt.y, 'glucose_drop')
      .setScale(0.15)
      .setDepth(13)
      .setInteractive({ useHandCursor: true });

    const pickup: GlucosePickup = {
      id: this.nextEntityId++,
      s,
      x: pt.x,
      y: pt.y,
      life: 11,
      maxLife: 11,
      collected: false,
      sprite,
      halo,
    };

    sprite.on('pointerdown', () => {
      this.soundEngine.unlock();
      if (this.screen !== 'playing' || this.paused) return;
      this.collectGlucose(pickup);
    });

    this.glucoses.push(pickup);
  }

  private collectGlucose(pickup: GlucosePickup): void {
    if (pickup.collected) return;
    pickup.collected = true;
    pickup.sprite?.destroy();
    pickup.halo?.destroy();
    this.glucoses = this.glucoses.filter((g) => g.id !== pickup.id);

    this.score += 60;
    this.heartIntegrity = Math.min(100, this.heartIntegrity + 5);
    for (const c of this.cells) {
      c.boostTimer = Math.max(c.boostTimer, 2.8);
      c.fatigue = Math.max(0, c.fatigue - 0.35);
    }

    this.soundEngine.playGlucosePickup();
    this.pulseRings.push({
      x: pickup.x,
      y: pickup.y,
      radius: 12,
      maxRadius: 56,
      color: COLOR_EMERALD,
      alpha: 0.95,
      lineWidth: 3,
    });
    this.spawnFloatingText(pickup.x, pickup.y - 20, '+60 GLUCOSE BOOST!', '#22EE88');
  }

  public toggleValve(id: ValveId): void {
    this.valvesOpen[id] = !this.valvesOpen[id];
    const open = this.valvesOpen[id];
    this.soundEngine.playValveToggle(open);

    const def = this.circuit.valves.find((v) => v.id === id);
    if (def) {
      this.pulseRings.push({
        x: def.x,
        y: def.y,
        radius: 14,
        maxRadius: 38,
        color: open ? COLOR_EMERALD : COLOR_SCARLET,
        alpha: 0.85,
        lineWidth: 2.5,
      });
    }
  }

  public triggerPump(): void {
    if (this.pumpCooldown > 0) return;
    this.pumpCooldown = 0.22;
    this.totalPumps += 1;
    this.pumpPulseAnim = 1.0;

    // Systole ("LUB") window is around beatPhase 0.42..0.84
    const inSystoleWindow = this.beatPhase >= 0.38 && this.beatPhase <= 0.88;
    const perfectWindow = this.beatPhase >= 0.45 && this.beatPhase <= 0.72;

    const semilunarOpen = this.valvesOpen.pulmonary || this.valvesOpen.aortic;
    const bothSemilunarClosed = !this.valvesOpen.pulmonary && !this.valvesOpen.aortic;
    const avOpenDuringPump = this.valvesOpen.tricuspid || this.valvesOpen.mitral;

    if (bothSemilunarClosed) {
      // Pressure blowout against closed outflow valves!
      this.heartIntegrity = Math.max(0, this.heartIntegrity - 8);
      this.pressureFlash = 1.0;
      this.breakStreak('OUTFLOW CLOSED! PRESSURE SPIKE');
      this.soundEngine.playBlowout();
      this.cameras.main.shake(180, 0.008);
      this.pulseRings.push({
        x: HEART_CENTER.x,
        y: HEART_CENTER.y,
        radius: 30,
        maxRadius: 140,
        color: 0xff4433,
        alpha: 0.9,
        lineWidth: 4,
      });
      return;
    }

    if (inSystoleWindow && semilunarOpen) {
      const isPerfect = perfectWindow && !avOpenDuringPump;
      if (isPerfect) this.perfectPumps += 1;

      const bonus = isPerfect ? 50 : 25;
      this.score += bonus;
      this.soundEngine.playPump(isPerfect);

      // Surge all RBCs forward, extra push for ventricular / arterial cells
      for (const c of this.cells) {
        c.boostTimer = Math.max(c.boostTimer, isPerfect ? 1.5 : 0.95);
      }

      // If AV valves were accidentally left open during systole, minor backflow penalty
      if (avOpenDuringPump) {
        this.muscleO2 = Math.max(0, this.muscleO2 - 3);
        this.spawnFloatingText(
          HEART_CENTER.x,
          HEART_CENTER.y - 80,
          'CLOSE 1 & 3 ON PUMP! (BACKFLOW)',
          '#FFAA44',
        );
      } else {
        this.spawnFloatingText(
          HEART_CENTER.x,
          HEART_CENTER.y - 82,
          isPerfect ? `PERFECT PUMP! +${bonus}` : `GOOD PUMP! +${bonus}`,
          isPerfect ? '#22EE88' : '#88E8FF',
        );
      }

      this.pulseRings.push({
        x: HEART_CENTER.x,
        y: HEART_CENTER.y,
        radius: 26,
        maxRadius: 150,
        color: isPerfect ? COLOR_EMERALD : COLOR_SCARLET,
        alpha: 0.85,
        lineWidth: 3.5,
      });
    } else {
      // Pumped during Diastole (wrong beat phase)
      this.heartIntegrity = Math.max(0, this.heartIntegrity - 4);
      this.pressureFlash = 0.65;
      this.soundEngine.playPressureWarn();
      this.spawnFloatingText(
        HEART_CENTER.x,
        HEART_CENTER.y - 80,
        'OFF-BEAT! PUMP ON SYSTOLE',
        '#FFCC33',
      );
    }
  }

  public toggleMute(): void {
    const muted = this.soundEngine.toggleMute();
    this.saveData.muted = muted;
    persistSaveData(this.saveData);
    this.updateMuteButtonLabel();
  }

  private updateMuteButtonLabel(): void {
    if (this.muteBtnText) {
      this.muteBtnText.setText(this.soundEngine.isMuted() ? 'SFX OFF' : 'SFX ON');
    }
  }

  private breakStreak(reason: string): void {
    if (this.streak > 0) {
      this.streak = 0;
      this.coatTier = 0;
      for (const c of this.cells) {
        c.shielded = false;
        c.shieldRing?.setVisible(false);
      }
    }
    this.spawnFloatingText(HEART_CENTER.x, HEART_CENTER.y - 54, reason, '#FF5A73');
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#060B16',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(25);
    this.floatingTexts.push({ text: txt, vy: -34, life: 1.25, maxLife: 1.25 });
  }

  private pollGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const cur = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.prevGamepadButtons[idx]);
      return cur && !prev;
    };

    if (this.screen !== 'playing') {
      if (pressed(0) || pressed(9)) {
        this.soundEngine.unlock();
        this.startGame();
      }
    } else if (!this.paused) {
      if (pressed(2)) this.toggleValve('tricuspid'); // X
      if (pressed(3)) this.toggleValve('pulmonary'); // Y
      if (pressed(1)) this.toggleValve('mitral'); // B
      if (pressed(5)) this.toggleValve('aortic'); // RB
      if (pressed(0) || pressed(7)) this.triggerPump(); // A or RT
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.pollGamepad();
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.renderSchematic();
    this.renderDynamic();
    this.renderHud();
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    this.flowAnimOffset = (this.flowAnimOffset + dt * 0.45) % 1;
    this.pumpCooldown = Math.max(0, this.pumpCooldown - dt);
    this.pumpPulseAnim = Math.max(0, this.pumpPulseAnim - dt * 2.8);
    this.pressureFlash = Math.max(0, this.pressureFlash - dt * 2.2);

    const wave = WAVES[this.waveIndex];
    const effectiveBpm = wave.bpm + (this.staminaRush ? 14 : 0);
    const beatRate = effectiveBpm / 60;

    // Advance cardiac cycle
    this.beatPhase += dt * beatRate;
    if (this.beatPhase >= 1) {
      this.beatPhase -= 1;
      this.lubPlayedThisCycle = false;
      this.dubPlayedThisCycle = false;
    }

    // Diastole (0.00..0.46) = Fill ventricles (AV valves 1 & 3 open)
    // Systole  (0.46..0.88) = Pump out (Semilunar valves 2 & 4 open)
    const prevPhase = this.heartPhase;
    this.heartPhase = this.beatPhase >= 0.46 && this.beatPhase < 0.88 ? 'systole' : 'diastole';

    if (this.beatPhase >= 0.46 && !this.lubPlayedThisCycle) {
      this.lubPlayedThisCycle = true;
      if (this.screen === 'playing') this.soundEngine.playLub();
    }
    if (this.beatPhase >= 0.82 && !this.dubPlayedThisCycle) {
      this.dubPlayedThisCycle = true;
      if (this.screen === 'playing') this.soundEngine.playDub();
    }

    // Heart rhythmic visual beat scale
    if (this.heartPhase === 'systole') {
      const t = (this.beatPhase - 0.46) / 0.42;
      this.heartBeatScale = 1 + Math.sin(t * Math.PI) * (0.045 + this.pumpPulseAnim * 0.04);
    } else {
      this.heartBeatScale = 1 - Math.sin((this.beatPhase / 0.46) * Math.PI) * 0.015;
    }

    // On title/end screens, auto-toggle valves cleanly so the live demo flows gracefully
    if (this.screen !== 'playing') {
      if (prevPhase !== this.heartPhase) {
        const isFill = this.heartPhase === 'diastole';
        this.valvesOpen.tricuspid = isFill;
        this.valvesOpen.mitral = isFill;
        this.valvesOpen.pulmonary = !isFill;
        this.valvesOpen.aortic = !isFill;
      }
      this.updateCells(dt, true);
      this.updatePulseRings(dt);
      return;
    }

    // --- Active Playing Simulation ---
    // Muscle oxygen drain
    const rushMult = this.staminaRush ? 1.45 : 1.0;
    this.muscleO2 = Math.max(0, this.muscleO2 - wave.muscleDrainPerSec * rushMult * dt);

    // Stamina Rush trigger (either when muscle O2 dips below 44% or periodically)
    if (this.staminaRush) {
      this.staminaRushTimer -= dt;
      if (this.staminaRushTimer <= 0) {
        this.staminaRush = false;
        this.staminaRushCooldown = 18;
      }
    } else {
      this.staminaRushCooldown -= dt;
      if ((this.muscleO2 < 44 && this.staminaRushCooldown < 8) || this.staminaRushCooldown <= 0) {
        this.staminaRush = true;
        this.staminaRushTimer = 8.5;
        this.spawnFloatingText(MUSCLES_POS.x, MUSCLES_POS.y - 44, '⚡ STAMINA RUSH! 2× O₂', '#FFE066');
      }
    }

    // Periodic backflow / wrong-phase check (gentle, clear feedback)
    this.backflowCheckTimer += dt;
    if (this.backflowCheckTimer >= 0.85) {
      this.backflowCheckTimer = 0;
      const semilunarOpenInDiastole =
        this.heartPhase === 'diastole' && (this.valvesOpen.pulmonary || this.valvesOpen.aortic);
      const avOpenInSystole =
        this.heartPhase === 'systole' && (this.valvesOpen.tricuspid || this.valvesOpen.mitral);

      // Only penalize if valves are ALL open simultaneously (mixing/backflow hazard!)
      const allOpen =
        this.valvesOpen.tricuspid &&
        this.valvesOpen.pulmonary &&
        this.valvesOpen.mitral &&
        this.valvesOpen.aortic;
      if (allOpen) {
        this.muscleO2 = Math.max(0, this.muscleO2 - 1.6);
        this.heartIntegrity = Math.max(0, this.heartIntegrity - 1.2);
        this.breakStreak('VALVES ALL OPEN! BACKFLOW!');
        this.soundEngine.playPressureWarn();
      } else if (semilunarOpenInDiastole && avOpenInSystole) {
        this.muscleO2 = Math.max(0, this.muscleO2 - 1.0);
      }
    }

    // Spawn additional RBCs up to wave cap
    this.cellSpawnTimer -= dt;
    if (this.cellSpawnTimer <= 0 && this.cells.length < wave.maxCells) {
      this.cellSpawnTimer = wave.spawnInterval;
      this.spawnRBC(0.03);
    }

    // Spawn obstacles & glucose
    this.plaqueTimer -= dt;
    if (this.plaqueTimer <= 0) {
      this.plaqueTimer = wave.plaqueInterval;
      this.spawnPlaque();
    }

    this.plateletTimer -= dt;
    if (this.plateletTimer <= 0) {
      this.plateletTimer = wave.plateletInterval;
      this.spawnPlatelet();
    }

    this.spasmTimer -= dt;
    if (this.spasmTimer <= 0) {
      this.spasmTimer = wave.spasmInterval;
      this.spawnSpasm();
    }

    this.glucoseTimer -= dt;
    if (this.glucoseTimer <= 0) {
      this.glucoseTimer = wave.glucoseInterval;
      this.spawnGlucose();
    }

    this.updateSpasms(dt);
    this.updatePlatelets(dt);
    this.updateGlucoses(dt);
    this.updateCells(dt, false);
    this.updateFloatingTexts(dt);
    this.updatePulseRings(dt);

    // Check overpressure when too many cells queue behind one closed valve
    this.overpressureCheckTimer += dt;
    if (this.overpressureCheckTimer >= 0.75) {
      this.overpressureCheckTimer = 0;
      const counts: Record<ValveId, number> = {
        tricuspid: 0,
        pulmonary: 0,
        mitral: 0,
        aortic: 0,
      };
      for (const c of this.cells) {
        if (c.queuedAt) counts[c.queuedAt]++;
      }
      for (const v of this.circuit.valves) {
        if (counts[v.id] >= 5) {
          this.heartIntegrity = Math.max(0, this.heartIntegrity - 2.2);
          this.pressureFlash = 0.5;
          this.spawnFloatingText(v.x, v.y - 32, 'OVERPRESSURE!', '#FF6655');
        }
      }
    }

    // Check Wave Advancement & Victory / Game Over
    if (this.o2Delivered >= wave.targetO2) {
      if (this.waveIndex < WAVES.length - 1) {
        this.waveIndex += 1;
        this.muscleO2 = Math.min(100, this.muscleO2 + 18);
        this.heartIntegrity = Math.min(100, this.heartIntegrity + 12);
        this.soundEngine.playWaveUp();
        this.spawnFloatingText(
          HEART_CENTER.x,
          HEART_CENTER.y - 110,
          `WAVE ${this.waveIndex + 1}: ${WAVES[this.waveIndex].name}!`,
          '#22EE88',
        );
      } else {
        this.finishRun('victory');
        return;
      }
    }

    if (this.muscleO2 <= 0 || this.heartIntegrity <= 0) {
      this.finishRun('gameover');
    }
  }

  private updateSpasms(dt: number): void {
    for (const sp of this.spasms) {
      sp.timer += dt;
      sp.active = sp.timer >= sp.warnDuration;
    }
    this.spasms = this.spasms.filter((sp) => sp.timer < sp.duration);
  }

  private updatePlatelets(dt: number): void {
    for (const pl of this.platelets) {
      if (pl.deflected) {
        pl.x += pl.vx * dt;
        pl.y += pl.vy * dt;
        pl.alpha = Math.max(0, pl.alpha - dt * 2.2);
        pl.sprite?.setPosition(pl.x, pl.y).setAlpha(pl.alpha);
      } else {
        pl.driftPhase += dt * 2.6;
        const pt = this.circuit.sampleAt(pl.s);
        const nx = -pt.ty;
        const ny = pt.tx;
        pl.offsetDist = Math.sin(pl.driftPhase) * 16;
        pl.x = pt.x + nx * pl.offsetDist;
        pl.y = pt.y + ny * pl.offsetDist;
        pl.sprite?.setPosition(pl.x, pl.y).setRotation(pl.driftPhase * 0.7);
      }
    }
    for (const pl of this.platelets) {
      if (pl.deflected && pl.alpha <= 0) {
        pl.sprite?.destroy();
      }
    }
    this.platelets = this.platelets.filter((pl) => !(pl.deflected && pl.alpha <= 0));
  }

  private updateGlucoses(dt: number): void {
    for (const g of this.glucoses) {
      g.life -= dt;
      const pulse = 0.145 + Math.sin(this.simTime * 5 + g.id) * 0.015;
      g.sprite?.setScale(pulse).setRotation(Math.sin(this.simTime * 2 + g.id) * 0.2);
      g.halo?.setScale(1 + Math.sin(this.simTime * 4 + g.id) * 0.14);
      if (g.life <= 0) {
        g.sprite?.destroy();
        g.halo?.destroy();
        g.collected = true;
      }
    }
    this.glucoses = this.glucoses.filter((g) => !g.collected);
  }

  private updateCells(dt: number, isDemo: boolean): void {
    for (const cell of this.cells) {
      cell.boostTimer = Math.max(0, cell.boostTimer - dt);
      cell.backflowTimer = Math.max(0, cell.backflowTimer - dt);
      cell.queuedAt = null;

      // Speed modifiers
      let speedMult = 1.0;
      if (cell.boostTimer > 0) speedMult *= 1.55;
      if (cell.fatigue > 0) speedMult *= 1 - cell.fatigue * 0.35;
      if (this.staminaRush && !isDemo) speedMult *= 1.15;

      // Plaque slowdown
      for (const p of this.plaques) {
        if (Math.abs(wrappedDelta(cell.s, p.s)) < 0.025) {
          speedMult *= 0.28;
        }
      }

      // Active arterial spasm contraction
      for (const sp of this.spasms) {
        if (sp.active && cell.s >= sp.sStart && cell.s <= sp.sEnd) {
          if (!cell.shielded) {
            speedMult *= 0.4;
            cell.fatigue = Math.min(0.85, cell.fatigue + dt * 0.45);
          } else {
            speedMult *= 0.85;
          }
        }
      }

      // Erratic platelet disruption
      for (const pl of this.platelets) {
        if (!pl.deflected && Math.abs(wrappedDelta(cell.s, pl.s)) < 0.02) {
          if (!cell.shielded) {
            speedMult *= 0.35;
            cell.fatigue = Math.min(0.9, cell.fatigue + dt * 0.5);
          }
        }
      }

      // Check closed valve gating right ahead of the cell
      let blocked = false;
      for (const v of this.circuit.valves) {
        const distAhead = wrappedDelta(cell.s, v.s);
        if (distAhead > 0 && distAhead < 0.028 && !this.valvesOpen[v.id]) {
          blocked = true;
          cell.queuedAt = v.id;
          break;
        }
      }

      // Keep comfortable spacing behind another queued cell
      if (!blocked) {
        for (const other of this.cells) {
          if (other.id === cell.id) continue;
          const gap = wrappedDelta(cell.s, other.s);
          if (gap > 0 && gap < 0.022 && other.queuedAt !== null) {
            blocked = true;
            cell.queuedAt = other.queuedAt;
            break;
          }
        }
      }

      const prevS = cell.s;
      if (!blocked) {
        cell.speed = cell.baseSpeed * speedMult;
        cell.s = (cell.s + cell.speed * dt) % 1;
      }

      // Auto-collect glucose when RBC passes through it
      if (!isDemo) {
        for (const g of this.glucoses) {
          if (!g.collected && Math.abs(wrappedDelta(cell.s, g.s)) < 0.022) {
            this.collectGlucose(g);
            break;
          }
        }
      }

      // Check Lungs Oxygenation Crossing (Blue -> Scarlet!)
      const crossedLungs =
        wrappedDelta(prevS, this.circuit.sLungsCenter) > 0 &&
        wrappedDelta(cell.s, this.circuit.sLungsCenter) <= 0;
      if (crossedLungs && !cell.oxygenated) {
        cell.oxygenated = true;
        cell.fatigue = Math.max(0, cell.fatigue - 0.5);
        cell.sprite?.setTexture('rbc_oxy');
        if (!isDemo) {
          this.soundEngine.playOxygenLoad();
          this.score += 15;
          this.pulseRings.push({
            x: LUNGS_POS.x,
            y: LUNGS_POS.y,
            radius: 16,
            maxRadius: 68,
            color: COLOR_SCARLET,
            alpha: 0.85,
            lineWidth: 2.5,
          });
          this.spawnFloatingText(LUNGS_POS.x, LUNGS_POS.y - 34, '+O₂ LOADED!', '#FF7A94');
        }
      }

      // Check Exercising Muscles Delivery Crossing (Scarlet -> Blue!)
      const crossedMuscles =
        wrappedDelta(prevS, this.circuit.sMusclesCenter) > 0 &&
        wrappedDelta(cell.s, this.circuit.sMusclesCenter) <= 0;
      if (crossedMuscles && cell.oxygenated) {
        cell.oxygenated = false;
        cell.sprite?.setTexture('rbc_deoxy');
        if (!isDemo) {
          this.onOxygenDelivered(cell);
        }
      }

      // Update sprite transform & glowing trail
      const pt = this.circuit.sampleAt(cell.s);
      const angle = Math.atan2(pt.ty, pt.tx);
      const scale = cell.boostTimer > 0 ? 0.145 : 0.13;
      cell.sprite?.setPosition(pt.x, pt.y).setRotation(angle).setScale(scale);
      cell.shieldRing?.setPosition(pt.x, pt.y).setVisible(cell.shielded);

      cell.trail.push({ x: pt.x, y: pt.y, oxygenated: cell.oxygenated });
      if (cell.trail.length > 10) cell.trail.shift();
    }
  }

  private onOxygenDelivered(cell: RBCEntity): void {
    const mult = this.staminaRush ? 2 : 1;
    const fatigueFactor = cell.fatigue > 0.5 ? 0.7 : 1.0;
    const o2Gain = Math.round(9 * mult * fatigueFactor);
    const pts = Math.round((50 + this.streak * 10) * mult);

    this.o2Delivered += mult;
    this.muscleO2 = Math.min(100, this.muscleO2 + o2Gain);
    this.score += pts;
    this.streak += 1;
    if (this.streak > this.bestRunStreak) this.bestRunStreak = this.streak;

    // Endurance Mastery Streak grants tougher cellular coats at 5, 10, 15
    const newTier = Math.min(3, Math.floor(this.streak / 5));
    if (newTier > this.coatTier) {
      this.coatTier = newTier;
      for (const c of this.cells) {
        c.shielded = true;
        c.shieldRing?.setVisible(true);
      }
      this.spawnFloatingText(
        MUSCLES_POS.x,
        MUSCLES_POS.y - 54,
        `ENDURANCE COAT TIER ${this.coatTier}!`,
        '#FFCC33',
      );
    }

    this.soundEngine.playMuscleDeliver(this.staminaRush);
    this.pulseRings.push({
      x: MUSCLES_POS.x,
      y: MUSCLES_POS.y,
      radius: 18,
      maxRadius: 76,
      color: this.staminaRush ? COLOR_GOLD : COLOR_EMERALD,
      alpha: 0.9,
      lineWidth: 3,
    });
    this.spawnFloatingText(
      MUSCLES_POS.x,
      MUSCLES_POS.y - 30,
      `+${pts} O₂ DELIVERED!`,
      this.staminaRush ? '#FFE066' : '#22EE88',
    );
  }

  private finishRun(result: 'victory' | 'gameover'): void {
    this.screen = result;
    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
    }
    if (this.bestRunStreak > this.saveData.bestStreak) {
      this.saveData.bestStreak = this.bestRunStreak;
    }
    persistSaveData(this.saveData);

    if (result === 'victory') this.soundEngine.playVictory();
    else this.soundEngine.playGameOver();

    this.hudContainer.setVisible(false);
    this.rebuildOverlayContent();
  }

  private updateFloatingTexts(dt: number): void {
    for (const ft of this.floatingTexts) {
      ft.life -= dt;
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.max(0, ft.life / ft.maxLife));
      if (ft.life <= 0) ft.text.destroy();
    }
    this.floatingTexts = this.floatingTexts.filter((ft) => ft.life > 0);
  }

  private updatePulseRings(dt: number): void {
    for (const r of this.pulseRings) {
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5) + dt * 40;
      r.alpha -= dt * 1.9;
    }
    this.pulseRings = this.pulseRings.filter((r) => r.alpha > 0.02);
  }

  private renderSchematic(): void {
    const g = this.schematicGfx;
    g.clear();

    // 1. Draw anatomical 4-chambered Heart housing with rhythmic heartbeat pulse
    const s = this.heartBeatScale;
    const hcX = HEART_CENTER.x;
    const hcY = HEART_CENTER.y;

    // Outer pericardial glow
    const glowColor = this.pressureFlash > 0.1 ? 0xff4433 : 0x264470;
    g.lineStyle(3, glowColor, 0.35 + this.pressureFlash * 0.5);
    g.strokeRoundedRect(hcX - 224 * s, hcY - 128 * s, 448 * s, 256 * s, 54);

    // Right Heart half (Deoxygenated — Cobalt Blue, viewer's LEFT)
    g.fillStyle(COLOR_COBALT_DEEP, 0.72);
    g.fillRoundedRect(hcX - 210 * s, hcY - 116 * s, 204 * s, 232 * s, {
      tl: 44,
      bl: 44,
      tr: 8,
      br: 8,
    });
    g.lineStyle(3.5, COLOR_COBALT, 0.9);
    g.strokeRoundedRect(hcX - 210 * s, hcY - 116 * s, 204 * s, 232 * s, {
      tl: 44,
      bl: 44,
      tr: 8,
      br: 8,
    });

    // Left Heart half (Oxygenated — Bright Scarlet, viewer's RIGHT)
    g.fillStyle(COLOR_SCARLET_DEEP, 0.74);
    g.fillRoundedRect(hcX + 6 * s, hcY - 116 * s, 204 * s, 232 * s, {
      tl: 8,
      bl: 8,
      tr: 44,
      br: 44,
    });
    g.lineStyle(3.5, COLOR_SCARLET, 0.92);
    g.strokeRoundedRect(hcX + 6 * s, hcY - 116 * s, 204 * s, 232 * s, {
      tl: 8,
      bl: 8,
      tr: 44,
      br: 44,
    });

    // Noticeably THICKER MUSCULAR WALL on Left Ventricle (bottom-right chamber!)
    g.lineStyle(11, 0xff2a4b, 0.72);
    g.beginPath();
    g.moveTo(hcX + 14 * s, hcY + 112 * s);
    g.lineTo(hcX + 178 * s, hcY + 112 * s);
    g.arc(hcX + 172 * s, hcY + 76 * s, 36 * s, Math.PI / 2, 0, true);
    g.lineTo(hcX + 208 * s, hcY + 14 * s);
    g.strokePath();

    // Central Septum dividing wall (prevents blood mixing!)
    g.fillStyle(0x1b2c4a, 0.95);
    g.fillRoundedRect(hcX - 7, hcY - 112 * s, 14, 224 * s, 6);
    g.lineStyle(1.5, 0x7da4d4, 0.75);
    g.strokeRoundedRect(hcX - 7, hcY - 112 * s, 14, 224 * s, 6);

    // Subtle horizontal atrium/ventricle divider lines inside chambers
    g.lineStyle(2, COLOR_COBALT, 0.45);
    g.lineBetween(hcX - 204 * s, hcY, hcX - 10, hcY);
    g.lineStyle(2, COLOR_SCARLET, 0.45);
    g.lineBetween(hcX + 10, hcY, hcX + 204 * s, hcY);

    // 2. Draw Dual-Loop Capillary Vessel Rails
    const samples = this.circuit.samples;
    const n = samples.length;

    // Outer glowing vessel wall
    for (let i = 0; i < n; i++) {
      const a = samples[i];
      const b = samples[(i + 1) % n];
      const col = a.oxygenated ? COLOR_SCARLET : COLOR_COBALT;
      g.lineStyle(24, col, 0.22);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
    // Inner dark vessel lumen
    for (let i = 0; i < n; i++) {
      const a = samples[i];
      const b = samples[(i + 1) % n];
      g.lineStyle(16, 0x091224, 0.88);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
    // Crisp glowing center rail
    for (let i = 0; i < n; i++) {
      const a = samples[i];
      const b = samples[(i + 1) % n];
      const col = a.oxygenated ? 0xff4d6a : 0x3b8cff;
      g.lineStyle(2.5, col, 0.78);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }

    // Animated directional flow chevrons along the rails
    const chevronCount = 26;
    for (let k = 0; k < chevronCount; k++) {
      const sPos = (k / chevronCount + this.flowAnimOffset / chevronCount) % 1;
      const pt = this.circuit.sampleAt(sPos);
      const col = pt.oxygenated ? 0xff8da1 : 0x7cb8ff;
      const ang = Math.atan2(pt.ty, pt.tx);
      const size = 6;
      const tipX = pt.x + Math.cos(ang) * size;
      const tipY = pt.y + Math.sin(ang) * size;
      const lX = pt.x + Math.cos(ang + 2.4) * size;
      const lY = pt.y + Math.sin(ang + 2.4) * size;
      const rX = pt.x + Math.cos(ang - 2.4) * size;
      const rY = pt.y + Math.sin(ang - 2.4) * size;
      g.lineStyle(2, col, 0.58);
      g.beginPath();
      g.moveTo(lX, lY);
      g.lineTo(tipX, tipY);
      g.lineTo(rX, rY);
      g.strokePath();
    }
  }

  private renderDynamic(): void {
    const g = this.dynamicGfx;
    g.clear();

    // 1. Render Arterial Spasm Contractions
    for (const sp of this.spasms) {
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (sp.active ? 18 : 9));
      const color = sp.active ? 0xff3b2f : 0xffaa33;
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const s0 = sp.sStart + ((sp.sEnd - sp.sStart) * i) / steps;
        const s1 = sp.sStart + ((sp.sEnd - sp.sStart) * (i + 1)) / steps;
        const p0 = this.circuit.sampleAt(s0);
        const p1 = this.circuit.sampleAt(s1);
        g.lineStyle(sp.active ? 26 - pulse * 8 : 24, color, sp.active ? 0.55 : 0.35);
        g.lineBetween(p0.x, p0.y, p1.x, p1.y);
      }
    }

    // 2. Render RBC pulsing heartbeat comet trails
    for (const cell of this.cells) {
      if (cell.trail.length < 2) continue;
      for (let i = 1; i < cell.trail.length; i++) {
        const a = cell.trail[i - 1];
        const b = cell.trail[i];
        const frac = i / cell.trail.length;
        const col = b.oxygenated ? COLOR_SCARLET : COLOR_COBALT;
        g.lineStyle(frac * (cell.boostTimer > 0 ? 10 : 6), col, frac * 0.52);
        g.lineBetween(a.x, a.y, b.x, b.y);
      }
    }

    // 3. Render expanding pulse rings
    for (const r of this.pulseRings) {
      g.lineStyle(r.lineWidth, r.color, Math.max(0, r.alpha));
      g.strokeCircle(r.x, r.y, r.radius);
    }

    // 4. Render 4 Interactive Heart Valves
    for (const [id, vis] of this.valveVisuals.entries()) {
      const def = vis.def;
      const open = this.valvesOpen[id];
      const shouldBeOpen =
        (this.heartPhase === 'diastole' && def.group === 'av') ||
        (this.heartPhase === 'systole' && def.group === 'semilunar');

      // Subtle phase guidance halo
      if (this.screen === 'playing' && shouldBeOpen && !open) {
        const blink = 0.4 + 0.5 * Math.sin(this.simTime * 10);
        g.lineStyle(3, 0xffe066, blink);
        g.strokeCircle(def.x, def.y, 28 + blink * 5);
      }

      // Valve housing ring
      const baseCol = def.side === 'blue' ? COLOR_COBALT : COLOR_SCARLET;
      g.fillStyle(0x0b1526, 0.92);
      g.fillCircle(def.x, def.y, 22);
      g.lineStyle(3, open ? COLOR_EMERALD : baseCol, 0.95);
      g.strokeCircle(def.x, def.y, 22);

      // Valve leaflets (open along flow vs closed perpendicular to flow)
      const flowAngle = def.angle;
      const perp = flowAngle + Math.PI / 2;
      const flapLen = 15;

      const leftBaseX = def.x + Math.cos(perp) * 16;
      const leftBaseY = def.y + Math.sin(perp) * 16;
      const rightBaseX = def.x - Math.cos(perp) * 16;
      const rightBaseY = def.y - Math.sin(perp) * 16;

      if (open) {
        // Leaflets swung forward along flow
        const tipAngleL = flowAngle - 0.25;
        const tipAngleR = flowAngle + 0.25;
        g.lineStyle(4, COLOR_EMERALD, 1);
        g.lineBetween(
          leftBaseX,
          leftBaseY,
          leftBaseX + Math.cos(tipAngleL) * flapLen,
          leftBaseY + Math.sin(tipAngleL) * flapLen,
        );
        g.lineBetween(
          rightBaseX,
          rightBaseY,
          rightBaseX + Math.cos(tipAngleR) * flapLen,
          rightBaseY + Math.sin(tipAngleR) * flapLen,
        );
      } else {
        // Leaflets sealed tightly across the vessel
        g.lineStyle(4.5, 0xff5a73, 1);
        g.lineBetween(leftBaseX, leftBaseY, rightBaseX, rightBaseY);
      }

      // Update valve badge
      const lx = def.x + def.labelOffsetX;
      const ly = def.y + def.labelOffsetY;
      vis.labelBg.clear();
      vis.labelBg.fillStyle(0x091120, 0.88);
      vis.labelBg.fillRoundedRect(lx - 54, ly - 18, 108, 36, 7);
      vis.labelBg.lineStyle(1.6, open ? COLOR_EMERALD : baseCol, 0.85);
      vis.labelBg.strokeRoundedRect(lx - 54, ly - 18, 108, 36, 7);
      vis.stateText.setText(open ? 'OPEN' : 'CLOSED');
      vis.stateText.setColor(open ? '#22EE88' : '#FF738B');
    }

    // Subtle organ pulse
    const lungScale = 0.45 + Math.sin(this.simTime * 2.2) * 0.012;
    this.lungsSprite.setScale(lungScale);
    const muscleScale = 0.48 + (this.staminaRush ? Math.sin(this.simTime * 9) * 0.018 : 0);
    this.muscleSprite.setScale(muscleScale);
  }

  private renderHud(): void {
    if (this.screen !== 'playing') return;

    const w = this.viewW;
    const h = this.viewH;
    const compact = w < 900 || h < 460;
    const leftSafe = this.isCoarsePointer || compact ? 52 : 16;
    const rightSafe = 16;
    const topBarH = compact ? 48 : 54;
    const g = this.hudGfx;
    g.clear();

    // Top HUD backing bar
    g.fillStyle(0x08101f, 0.86);
    g.fillRect(0, 0, w, topBarH);
    g.lineStyle(1.5, 0x243b60, 0.85);
    g.lineBetween(0, topBarH, w, topBarH);

    // Muscle O2 & Heart Integrity progress bars
    const barW = compact ? Math.min(130, (w - 340) / 2) : 165;
    const barH = 10;
    const barY = 28;
    const muscleX = leftSafe + 6;
    const integX = muscleX + Math.max(115, barW) + (compact ? 18 : 28);

    // Muscle O2 bar
    g.fillStyle(0x1a263e, 1);
    g.fillRoundedRect(muscleX, barY, Math.max(100, barW), barH, 4);
    const mFrac = Phaser.Math.Clamp(this.muscleO2 / 100, 0, 1);
    g.fillStyle(mFrac < 0.3 ? 0xff3b2f : COLOR_SCARLET, 1);
    g.fillRoundedRect(muscleX, barY, Math.max(100, barW) * mFrac, barH, 4);

    // Vessel Integrity bar
    g.fillStyle(0x1a263e, 1);
    g.fillRoundedRect(integX, barY, Math.max(100, barW), barH, 4);
    const iFrac = Phaser.Math.Clamp(this.heartIntegrity / 100, 0, 1);
    g.fillStyle(iFrac < 0.3 ? 0xff8833 : COLOR_COBALT, 1);
    g.fillRoundedRect(integX, barY, Math.max(100, barW) * iFrac, barH, 4);

    // Update top HUD texts
    const wave = WAVES[this.waveIndex];
    this.hudMuscleLabel.setText(`MUSCLE O₂  ${Math.round(this.muscleO2)}%`);
    this.hudIntegrityLabel.setText(`INTEGRITY  ${Math.round(this.heartIntegrity)}%`);
    this.hudWaveText.setText(`W${wave.wave} • ${wave.name}`);
    this.hudO2Text.setText(`O₂ ${this.o2Delivered} / ${wave.targetO2}`);
    this.hudScoreText.setText(`SCORE ${this.score}`);
    this.hudStreakText.setText(
      this.coatTier > 0 ? `STREAK x${this.streak} • COAT T${this.coatTier}` : `STREAK x${this.streak}`,
    );
    this.hudRushBanner.setVisible(this.staminaRush);

    // Mute button
    this.muteBtnBg.clear();
    const mx = this.muteBtnZone.x;
    const my = this.muteBtnZone.y;
    const mw = this.muteBtnZone.width;
    const mh = this.muteBtnZone.height;
    this.muteBtnBg.fillStyle(0x13223a, 0.95);
    this.muteBtnBg.fillRoundedRect(mx - mw / 2, my - mh / 2, mw, mh, 7);
    this.muteBtnBg.lineStyle(1.5, 0x3b6096, 0.9);
    this.muteBtnBg.strokeRoundedRect(mx - mw / 2, my - mh / 2, mw, mh, 7);

    // Bottom ECG / Lub-Dub Rhythm Bar
    const botH = compact ? 52 : 60;
    const botY = h - botH / 2 - 8;
    const pumpW = this.pumpBtnZone.width;
    const pumpH = this.pumpBtnZone.height;
    const pumpX = this.pumpBtnZone.x;

    const ecgW = compact ? 220 : 296;
    const ecgH = compact ? 44 : 46;
    const ecgX = pumpX - pumpW / 2 - ecgW - 14;
    const ecgY = botY - ecgH / 2;

    g.fillStyle(0x091325, 0.92);
    g.fillRoundedRect(ecgX, ecgY, ecgW, ecgH, 9);
    g.lineStyle(1.6, 0x2c4a75, 0.9);
    g.strokeRoundedRect(ecgX, ecgY, ecgW, ecgH, 9);

    // Systole "LUB-DUB PUMP ZONE" highlight inside ECG track
    const trackX = ecgX + 12;
    const trackW = ecgW - 24;
    const trackY = botY + 8;
    g.fillStyle(0x152540, 1);
    g.fillRoundedRect(trackX, trackY - 6, trackW, 12, 5);

    const sysStart = trackX + trackW * 0.45;
    const sysWidth = trackW * 0.3;
    g.fillStyle(COLOR_SCARLET, 0.42);
    g.fillRoundedRect(sysStart, trackY - 6, sysWidth, 12, 4);
    g.lineStyle(1.5, COLOR_SCARLET, 0.9);
    g.strokeRoundedRect(sysStart, trackY - 6, sysWidth, 12, 4);

    // Moving beat cursor
    const cursorX = trackX + trackW * this.beatPhase;
    g.fillStyle(this.heartPhase === 'systole' ? 0xff4d6a : 0x4da3ff, 1);
    g.fillCircle(cursorX, trackY, 7);
    g.lineStyle(2, 0xffffff, 0.95);
    g.strokeCircle(cursorX, trackY, 7);

    // Phase hint text
    const isSystole = this.heartPhase === 'systole';
    this.hudPhaseHint.setText(
      isSystole ? 'LUB-DUB PUMP! OPEN 2 & 4 + PUMP' : 'FILL PHASE: OPEN 1 & 3',
    );
    this.hudPhaseHint.setColor(isSystole ? '#FF8DA1' : '#8EC0FF');
    this.hudPhaseHint.setPosition(ecgX + ecgW / 2, ecgY + 13);

    // Pump button (glows brightly in systole beat window!)
    this.pumpBtnBg.clear();
    const inBeat = this.beatPhase >= 0.44 && this.beatPhase <= 0.78;
    const pFill = inBeat ? 0xff3b5c : 0xa31a34;
    this.pumpBtnBg.fillStyle(pFill, 0.96);
    this.pumpBtnBg.fillRoundedRect(pumpX - pumpW / 2, botY - pumpH / 2, pumpW, pumpH, 9);
    this.pumpBtnBg.lineStyle(inBeat ? 2.5 : 1.5, inBeat ? 0xffffff : 0xff8da1, 0.95);
    this.pumpBtnBg.strokeRoundedRect(pumpX - pumpW / 2, botY - pumpH / 2, pumpW, pumpH, 9);
  }

  public getStateSnapshot(): GameStateSnapshot {
    const wave = WAVES[this.waveIndex];
    return {
      screen: this.screen,
      score: this.score,
      lives: Math.max(0, Math.ceil(this.heartIntegrity / 25)),
      o2Delivered: this.o2Delivered,
      targetO2: wave.targetO2,
      muscleO2: Math.round(this.muscleO2),
      heartIntegrity: Math.round(this.heartIntegrity),
      wave: wave.wave,
      waveName: wave.name,
      bpm: wave.bpm + (this.staminaRush ? 14 : 0),
      streak: this.streak,
      bestStreak: this.bestRunStreak,
      coatTier: this.coatTier,
      staminaRush: this.staminaRush,
      heartPhase: this.heartPhase,
      valves: { ...this.valvesOpen },
      activeCells: this.cells.length,
      plaques: this.plaques.length,
      platelets: this.platelets.length,
      muted: this.soundEngine.isMuted(),
      player: {
        x: HEART_CENTER.x,
        y: HEART_CENTER.y,
        score: this.score,
        streak: this.streak,
      },
    };
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(stepDt);
        }
        scene.renderSchematic();
        scene.renderDynamic();
        scene.renderHud();
      },
      pause(): void {
        scene.paused = true;
      },
      resume(): void {
        scene.paused = false;
      },
      startGame(): void {
        scene.startGame();
      },
      restartGame(): void {
        scene.startGame();
      },
      toggleValve(id: ValveId): void {
        scene.toggleValve(id);
      },
      triggerPump(): void {
        scene.triggerPump();
      },
      toggleMute(): void {
        scene.toggleMute();
      },
    };
  }
}

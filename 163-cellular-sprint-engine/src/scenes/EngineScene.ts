import Phaser from 'phaser';
import { soundManager } from '../audio';
import { isCoarsePointer, persistSaveData, registerAutoSave, vibrateShort } from '../platform';
import {
  ROUND_CONFIGS,
  createInitialState,
  getUpgradeCost,
  purchaseUpgrade,
  setPathwayMode,
  startRoundState,
  stepSimulation,
  triggerLacticOverload,
} from '../simulation';
import { PathwayMode, SaveData, SimulationState, UpgradeLevels } from '../types';
import { BootRegistryData } from './BootScene';

interface FlowParticle {
  route: 'glucose' | 'oxygen' | 'pyruvate_aerobic' | 'pyruvate_anaerobic' | 'atp' | 'lactic';
  t: number;
  speed: number;
  size: number;
  color: number;
  offset: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  topH: number;
  engineY: number;
  engineH: number;
  // Engine node positions
  glucosePos: { x: number; y: number };
  oxygenPos: { x: number; y: number };
  glycolysisPos: { x: number; y: number };
  krebsPos: { x: number; y: number };
  turbinePos: { x: number; y: number };
  fermentPos: { x: number; y: number };
  telemetryX: number;
  telemetryW: number;
  nodeScale: number;
}

export class EngineScene extends Phaser.Scene {
  private simState!: SimulationState;
  private layout!: LayoutMetrics;
  private paused = false;
  private beatPhase = 0;
  private particles: FlowParticle[] = [];
  private particleSpawnAccum = 0;
  private hasSprinterAnim = false;
  private sprinterOrigin = { x: 0.5, y: 0.9922 };
  private sprinterContentHeight = 256;
  private unsubscribeAutoSave: (() => void) | null = null;
  private lastGamepadToggle = false;

  // Visual layers
  private trackTile!: Phaser.GameObjects.TileSprite;
  private trackCrowdOverlay!: Phaser.GameObjects.Graphics;
  private engineBg!: Phaser.GameObjects.Image;
  private pipelineGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private trackHudGfx!: Phaser.GameObjects.Graphics;
  private telemetryGfx!: Phaser.GameObjects.Graphics;

  // Sprites
  private sprinter!: Phaser.GameObjects.Sprite;
  private sprinterAfterimage!: Phaser.GameObjects.Sprite;
  private glucoseValve!: Phaser.GameObjects.Image;
  private oxygenValve!: Phaser.GameObjects.Image;
  private krebsRotor!: Phaser.GameObjects.Image;
  private atpTurbine!: Phaser.GameObjects.Image;
  private fermentChamber!: Phaser.GameObjects.Image;

  // Interactive Engine Controls
  private pathwaySwitchBg!: Phaser.GameObjects.Graphics;
  private pathwaySwitchZone!: Phaser.GameObjects.Zone;
  private pathwayTitleText!: Phaser.GameObjects.Text;
  private pathwaySubText!: Phaser.GameObjects.Text;

  private glucoseMinusBtn!: Phaser.GameObjects.Container;
  private glucosePlusBtn!: Phaser.GameObjects.Container;
  private glucoseSliderZone!: Phaser.GameObjects.Zone;
  private glucoseLabel!: Phaser.GameObjects.Text;
  private glucoseValText!: Phaser.GameObjects.Text;

  private oxygenMinusBtn!: Phaser.GameObjects.Container;
  private oxygenPlusBtn!: Phaser.GameObjects.Container;
  private oxygenSliderZone!: Phaser.GameObjects.Zone;
  private oxygenLabel!: Phaser.GameObjects.Text;
  private oxygenValText!: Phaser.GameObjects.Text;

  // Node labels
  private krebsLabel!: Phaser.GameObjects.Text;
  private turbineLabel!: Phaser.GameObjects.Text;
  private fermentLabel!: Phaser.GameObjects.Text;
  private glycolysisLabel!: Phaser.GameObjects.Text;

  // Top HUD texts & buttons
  private hudRoundText!: Phaser.GameObjects.Text;
  private hudDistText!: Phaser.GameObjects.Text;
  private hudTimeText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudAtpBankText!: Phaser.GameObjects.Text;
  private hudZoneBadge!: Phaser.GameObjects.Text;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerBg!: Phaser.GameObjects.Rectangle;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnLabel!: Phaser.GameObjects.Text;

  // Right-side Telemetry texts
  private staminaLabel!: Phaser.GameObjects.Text;
  private staminaValText!: Phaser.GameObjects.Text;
  private o2Label!: Phaser.GameObjects.Text;
  private o2ValText!: Phaser.GameObjects.Text;
  private lacticLabel!: Phaser.GameObjects.Text;
  private lacticValText!: Phaser.GameObjects.Text;
  private atpRateText!: Phaser.GameObjects.Text;
  private coachTipText!: Phaser.GameObjects.Text;
  private overloadBadgeText!: Phaser.GameObjects.Text;

  // Modal Overlays (Title / Upgrade / Victory / GameOver)
  private overlayContainer!: Phaser.GameObjects.Container;
  private activeOverlayScreen: string = '';

  constructor() {
    super({ key: 'EngineScene' });
  }

  init(): void {
    this.paused = false;
    this.beatPhase = 0;
    this.particles = [];
    this.particleSpawnAccum = 0;
    this.activeOverlayScreen = '';
    this.lastGamepadToggle = false;
  }

  create(): void {
    const bootData = this.registry.get('bootData') as BootRegistryData | undefined;
    const save = bootData?.save ?? {
      schemaVersion: 1,
      highScore: 0,
      best5kTime: null,
      upgrades: { mitochondria: 0, vascular: 0, enzyme: 0 },
      atpCredits: 0,
      round: 1,
    };
    this.hasSprinterAnim = Boolean(bootData?.hasSprinterAnim && this.anims.exists('sprinter_run'));
    if (bootData?.sprinterAnimMeta) {
      this.sprinterOrigin = {
        x: bootData.sprinterAnimMeta.originX,
        y: bootData.sprinterAnimMeta.originY,
      };
      this.sprinterContentHeight = bootData.sprinterAnimMeta.contentHeight;
    }

    this.simState = createInitialState(save.upgrades, save.highScore, save.best5kTime);
    this.simState.atpCredits = save.atpCredits;

    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    this.buildWorldLayers();
    this.buildEngineNodes();
    this.buildTopHud();
    this.buildTelemetryHud();
    this.buildOverlayContainer();
    this.applyLayout();
    this.bindInputs();
    this.registerWindowHandle();

    // Auto-save on tab close / periodic interval
    this.unsubscribeAutoSave = registerAutoSave(() => this.getSaveSnapshot());

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', this.handleShutdown, this);
    this.events.once('destroy', this.handleShutdown, this);

    this.syncOverlay();
  }

  private getSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.simState.highScore, this.simState.score),
      best5kTime: this.simState.best5kTime,
      upgrades: { ...this.simState.upgrades },
      atpCredits: Math.floor(this.simState.atpCredits),
      round: this.simState.round,
    };
  }

  private saveProgress(): void {
    persistSaveData(this.getSaveSnapshot());
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = h < 480 || w < 780;
    const topH = Math.round(Math.max(compact ? 104 : 156, Math.min(h * 0.27, 210)));
    const engineY = topH;
    const engineH = Math.max(220, h - topH);

    const telemetryW = Math.round(Math.max(compact ? 175 : 225, Math.min(w * 0.24, 275)));
    const telemetryX = w - telemetryW - (compact ? 10 : 18);
    const playW = telemetryX - (compact ? 10 : 16);

    const colLeft = Math.round(playW * 0.14);
    const colSwitch = Math.round(playW * 0.41);
    const colMidRight = Math.round(playW * 0.67);
    const colFarRight = Math.round(playW * 0.89);

    const rowTop = engineY + Math.round(engineH * 0.26);
    const rowMid = engineY + Math.round(engineH * 0.50);
    const rowBot = engineY + Math.round(engineH * 0.72);

    const nodeScale = Math.max(0.48, Math.min(1.0, Math.min(playW / 860, engineH / 490)));

    return {
      w,
      h,
      compact,
      topH,
      engineY,
      engineH,
      glucosePos: { x: colLeft, y: rowTop },
      oxygenPos: { x: colLeft, y: rowBot },
      glycolysisPos: { x: colSwitch, y: rowMid },
      krebsPos: { x: colMidRight, y: rowTop },
      turbinePos: { x: colFarRight, y: rowTop },
      fermentPos: { x: colMidRight + Math.round((colFarRight - colMidRight) * 0.45), y: rowBot },
      telemetryX,
      telemetryW,
      nodeScale,
    };
  }

  private buildWorldLayers(): void {
    // Top scrolling neon synthwave stadium track
    this.trackTile = this.add.tileSprite(0, 0, this.layout.w, this.layout.topH, 'track_stadium_bg').setOrigin(0, 0);
    this.trackCrowdOverlay = this.add.graphics().setDepth(2);

    // Sprinter afterimage (for surge trail) + main sprinter
    const runnerTex = this.hasSprinterAnim ? 'sprinter_run__f000' : 'sprinter_runner';
    this.sprinterAfterimage = this.add
      .sprite(0, 0, runnerTex)
      .setOrigin(this.sprinterOrigin.x, this.sprinterOrigin.y)
      .setDepth(4)
      .setAlpha(0)
      .setTint(0xff33cc);

    this.sprinter = this.add
      .sprite(0, 0, runnerTex)
      .setOrigin(this.sprinterOrigin.x, this.sprinterOrigin.y)
      .setDepth(5);
    if (this.hasSprinterAnim) {
      this.sprinter.play('sprinter_run');
      this.sprinterAfterimage.play('sprinter_run');
    }

    this.trackHudGfx = this.add.graphics().setDepth(6);

    // Lower Cellular Engine Room background
    this.engineBg = this.add.image(0, 0, 'cell_engine_bg').setOrigin(0, 0).setDepth(1);
    this.pipelineGfx = this.add.graphics().setDepth(3);
    this.particleGfx = this.add.graphics().setDepth(7);
    this.telemetryGfx = this.add.graphics().setDepth(8);
  }

  private buildEngineNodes(): void {
    // Intake valves
    this.glucoseValve = this.add.image(0, 0, 'valve_control').setDepth(6).setTint(0xffd26a);
    this.oxygenValve = this.add.image(0, 0, 'valve_control').setDepth(6).setTint(0x66f0ff);

    // Reactors & Turbines
    this.krebsRotor = this.add.image(0, 0, 'krebs_rotor').setDepth(6);
    this.atpTurbine = this.add.image(0, 0, 'atp_turbine').setDepth(6);
    this.fermentChamber = this.add.image(0, 0, 'fermentation_chamber').setDepth(6);

    // Interactive Glucose Valve Controls
    this.glucoseLabel = this.add
      .text(0, 0, 'GLUCOSE (C6H12O6)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe28a',
        stroke: '#1b040c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.glucoseValText = this.add
      .text(0, 0, '72%', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1b040c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.glucoseMinusBtn = this.createSmallStepBtn('-', 0xf5b83d, () => this.adjustGlucose(-0.15));
    this.glucosePlusBtn = this.createSmallStepBtn('+', 0xf5b83d, () => this.adjustGlucose(0.15));
    this.glucoseSliderZone = this.add
      .zone(0, 0, 120, 44)
      .setInteractive({ useHandCursor: true })
      .setDepth(11);
    this.glucoseSliderZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => this.setGlucoseFromPointer(ptr));
    this.glucoseSliderZone.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (ptr.isDown) this.setGlucoseFromPointer(ptr);
    });

    // Interactive Oxygen Valve Controls
    this.oxygenLabel = this.add
      .text(0, 0, 'OXYGEN (O2) VALVE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#8cf4ff',
        stroke: '#1b040c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.oxygenValText = this.add
      .text(0, 0, '82%', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1b040c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.oxygenMinusBtn = this.createSmallStepBtn('-', 0x4de6ff, () => this.adjustOxygen(-0.15));
    this.oxygenPlusBtn = this.createSmallStepBtn('+', 0x4de6ff, () => this.adjustOxygen(0.15));
    this.oxygenSliderZone = this.add
      .zone(0, 0, 120, 44)
      .setInteractive({ useHandCursor: true })
      .setDepth(11);
    this.oxygenSliderZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => this.setOxygenFromPointer(ptr));
    this.oxygenSliderZone.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (ptr.isDown) this.setOxygenFromPointer(ptr);
    });

    // Glycolysis Pathway Diverter Switch
    this.pathwaySwitchBg = this.add.graphics().setDepth(9);
    this.glycolysisLabel = this.add
      .text(0, 0, 'GLYCOLYSIS DIVERTER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffd978',
        stroke: '#1b040c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.pathwayTitleText = this.add
      .text(0, 0, 'AEROBIC', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fff4c2',
        stroke: '#1b040c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.pathwaySubText = this.add
      .text(0, 0, '~36 ATP · TAP TO SWITCH', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#9bf7ff',
        stroke: '#1b040c',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.pathwaySwitchZone = this.add
      .zone(0, 0, 150, 86)
      .setInteractive({ useHandCursor: true })
      .setDepth(12);
    this.pathwaySwitchZone.on('pointerdown', () => {
      if (this.simState.screen !== 'playing') return;
      this.togglePathway();
    });

    // Reactor labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffe6a3',
      stroke: '#1b040c',
      strokeThickness: 4,
      align: 'center',
    };
    this.krebsLabel = this.add.text(0, 0, 'KREBS CYCLE', labelStyle).setOrigin(0.5).setDepth(10);
    this.turbineLabel = this.add.text(0, 0, 'ETC TURBINE\n(~36 ATP)', labelStyle).setOrigin(0.5).setDepth(10);
    this.fermentLabel = this.add
      .text(0, 0, 'FERMENTATION\n(2 ATP · +LACTIC)', {
        ...labelStyle,
        color: '#ff96e4',
      })
      .setOrigin(0.5)
      .setDepth(10);
  }

  private createSmallStepBtn(
    symbol: string,
    accentColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const bg = this.add
      .rectangle(0, 0, 44, 44, 0x2a0814, 0.92)
      .setStrokeStyle(2, accentColor);
    const txt = this.add
      .text(0, 0, symbol, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const container = this.add.container(0, 0, [bg, txt]).setDepth(12);
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerdown', () => {
      if (this.simState.screen !== 'playing') return;
      onClick();
      bg.setScale(0.9);
      this.time.delayedCall(90, () => bg.setScale(1));
    });
    return container;
  }

  private buildTopHud(): void {
    const hudStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#fff3d1',
      stroke: '#1a040c',
      strokeThickness: 4,
    };

    this.hudRoundText = this.add.text(0, 0, 'STAGE 1', hudStyle).setDepth(12);
    this.hudDistText = this.add.text(0, 0, '0 / 1500m', hudStyle).setDepth(12);
    this.hudTimeText = this.add.text(0, 0, '0.0s / 38s', hudStyle).setDepth(12);
    this.hudScoreText = this.add.text(0, 0, 'SCORE: 0', hudStyle).setDepth(12);
    this.hudAtpBankText = this.add
      .text(0, 0, 'ATP BANK: 0', { ...hudStyle, color: '#ffd859' })
      .setDepth(12);

    this.hudZoneBadge = this.add
      .text(0, 0, 'AEROBIC CRUISE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7ef9ff',
        stroke: '#16030a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(12);

    // Event banner (zone shifts & lactic overload alerts)
    this.bannerBg = this.add
      .rectangle(0, 0, 420, 32, 0x260512, 0.88)
      .setStrokeStyle(2, 0xf5c542)
      .setDepth(15)
      .setVisible(false);
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffe388',
      })
      .setOrigin(0.5)
      .setDepth(16)
      .setVisible(false);

    // Mute button (top-right safe corner)
    const mBg = this.add
      .rectangle(0, 0, 46, 36, 0x260712, 0.9)
      .setStrokeStyle(2, 0xf5c542)
      .setInteractive({ useHandCursor: true });
    this.muteBtnLabel = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe594',
      })
      .setOrigin(0.5);
    this.muteBtn = this.add.container(0, 0, [mBg, this.muteBtnLabel]).setDepth(18);
    mBg.on('pointerdown', () => {
      soundManager.unlockAndStartBgm();
      const muted = soundManager.toggleMute();
      this.muteBtnLabel.setText(muted ? 'MUTE' : 'SFX');
      this.muteBtnLabel.setColor(muted ? '#ff6b8a' : '#ffe594');
    });
  }

  private buildTelemetryHud(): void {
    const lbl: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffdf8c',
      stroke: '#16030a',
      strokeThickness: 3,
    };
    const val: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#16030a',
      strokeThickness: 3,
    };

    this.staminaLabel = this.add.text(0, 0, 'RUNNER STAMINA', lbl).setDepth(12);
    this.staminaValText = this.add.text(0, 0, '90%', val).setOrigin(1, 0).setDepth(12);

    this.o2Label = this.add.text(0, 0, 'OXYGEN (O2) SUPPLY', { ...lbl, color: '#7ef6ff' }).setDepth(12);
    this.o2ValText = this.add.text(0, 0, '95%', val).setOrigin(1, 0).setDepth(12);

    this.lacticLabel = this.add.text(0, 0, 'LACTIC ACID', { ...lbl, color: '#ff7be2' }).setDepth(12);
    this.lacticValText = this.add.text(0, 0, '0%', val).setOrigin(1, 0).setDepth(12);

    this.atpRateText = this.add
      .text(0, 0, 'ATP OUTPUT: 36/s\nDEMAND: 28/s', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe89c',
        lineSpacing: 4,
      })
      .setDepth(12);

    this.overloadBadgeText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ff52b8',
        stroke: '#16030a',
        strokeThickness: 3,
        wordWrap: { width: 200 },
      })
      .setDepth(12);

    this.coachTipText = this.add
      .text(0, 0, 'Aerobic: ~36 ATP steady.\nSwitch to Anaerobic in sprints!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#f2d9d0',
        wordWrap: { width: 210 },
        lineSpacing: 3,
      })
      .setDepth(12);
  }

  private buildOverlayContainer(): void {
    this.overlayContainer = this.add.container(0, 0).setDepth(50);
  }

  private applyLayout(): void {
    const L = this.layout;

    // Top Stadium Track Strip
    this.trackTile.setPosition(0, 0).setSize(L.w, L.topH);
    const trackTex = this.textures.get('track_stadium_bg').getSourceImage();
    const trackScaleY = L.topH / (trackTex.height || 1024);
    this.trackTile.setTileScale(trackScaleY, trackScaleY);

    // Position Sprinter on the neon track lane
    const targetBodyH = Math.max(46, L.topH * 0.44);
    const runnerScale = targetBodyH / Math.max(120, this.sprinterContentHeight);
    const runnerX = Math.round(L.w * 0.22);
    const runnerY = Math.round(L.topH * 0.91);
    this.sprinter.setPosition(runnerX, runnerY).setScale(runnerScale);
    this.sprinterAfterimage.setPosition(runnerX - 18, runnerY).setScale(runnerScale);

    // Lower Cellular Engine Room Background
    this.engineBg.setPosition(0, L.engineY).setDisplaySize(L.w, L.engineH);

    // Engine Nodes
    const valveScale = 0.34 * L.nodeScale;
    this.glucoseValve.setPosition(L.glucosePos.x, L.glucosePos.y).setScale(valveScale);
    this.oxygenValve.setPosition(L.oxygenPos.x, L.oxygenPos.y).setScale(valveScale);

    const reactorScale = 0.29 * L.nodeScale;
    const turbineScale = 0.34 * L.nodeScale;
    this.krebsRotor.setPosition(L.krebsPos.x, L.krebsPos.y).setScale(reactorScale);
    this.atpTurbine.setPosition(L.turbinePos.x, L.turbinePos.y).setScale(turbineScale);
    this.fermentChamber.setPosition(L.fermentPos.x, L.fermentPos.y).setScale(reactorScale * 1.05);

    const labelFs = L.compact ? '11px' : '13px';
    const valveOffset = Math.round(46 * L.nodeScale + 10);

    // Glucose controls
    this.glucoseLabel.setFontSize(labelFs).setPosition(L.glucosePos.x, L.glucosePos.y - valveOffset);
    this.glucoseValText.setPosition(L.glucosePos.x, L.glucosePos.y + valveOffset * 0.82);
    const btnOffX = Math.round(52 * L.nodeScale + 18);
    this.glucoseMinusBtn.setPosition(L.glucosePos.x - btnOffX, L.glucosePos.y);
    this.glucosePlusBtn.setPosition(L.glucosePos.x + btnOffX, L.glucosePos.y);
    this.glucoseSliderZone.setPosition(L.glucosePos.x, L.glucosePos.y + valveOffset * 0.82).setSize(128, 44);

    // Oxygen controls
    this.oxygenLabel.setFontSize(labelFs).setPosition(L.oxygenPos.x, L.oxygenPos.y - valveOffset);
    this.oxygenValText.setPosition(L.oxygenPos.x, L.oxygenPos.y + valveOffset * 0.82);
    this.oxygenMinusBtn.setPosition(L.oxygenPos.x - btnOffX, L.oxygenPos.y);
    this.oxygenPlusBtn.setPosition(L.oxygenPos.x + btnOffX, L.oxygenPos.y);
    this.oxygenSliderZone.setPosition(L.oxygenPos.x, L.oxygenPos.y + valveOffset * 0.82).setSize(128, 44);

    // Pathway Diverter Switch
    const swW = Math.round(L.compact ? 136 : 164);
    const swH = Math.round(L.compact ? 74 : 88);
    this.glycolysisLabel.setPosition(L.glycolysisPos.x, L.glycolysisPos.y - swH / 2 - 12);
    this.pathwayTitleText
      .setFontSize(L.compact ? '15px' : '18px')
      .setPosition(L.glycolysisPos.x, L.glycolysisPos.y - 10);
    this.pathwaySubText
      .setFontSize(L.compact ? '10px' : '11px')
      .setPosition(L.glycolysisPos.x, L.glycolysisPos.y + 16);
    this.pathwaySwitchZone.setPosition(L.glycolysisPos.x, L.glycolysisPos.y).setSize(swW, swH);

    // Reactor labels
    const rOff = Math.round(68 * L.nodeScale + 10);
    this.krebsLabel.setFontSize(labelFs).setPosition(L.krebsPos.x, L.krebsPos.y + rOff);
    this.turbineLabel.setFontSize(labelFs).setPosition(L.turbinePos.x, L.turbinePos.y + rOff + 6);
    this.fermentLabel.setFontSize(labelFs).setPosition(L.fermentPos.x, L.fermentPos.y + rOff + 4);

    // Top HUD positioning (clear of top-left host menu on mobile)
    const leftSafe = L.compact ? 58 : 18;
    const hudY = 10;
    const hudFs = L.compact ? '13px' : '15px';
    this.hudRoundText.setFontSize(hudFs).setPosition(leftSafe, hudY);
    this.hudDistText.setFontSize(hudFs).setPosition(leftSafe, hudY + (L.compact ? 18 : 22));
    this.hudZoneBadge.setFontSize(L.compact ? '12px' : '14px').setPosition(L.w * 0.5, hudY);

    const rightHudX = L.w - 74;
    this.hudTimeText.setFontSize(hudFs).setOrigin(1, 0).setPosition(rightHudX, hudY);
    this.hudScoreText.setFontSize(hudFs).setOrigin(1, 0).setPosition(rightHudX, hudY + (L.compact ? 18 : 22));
    this.hudAtpBankText
      .setFontSize(hudFs)
      .setOrigin(0.5, 0)
      .setPosition(L.w * 0.5, hudY + (L.compact ? 17 : 21));

    this.muteBtn.setPosition(L.w - 34, hudY + 20);

    // Status Banner (centered over engine room, clear of right telemetry panel)
    const bannerCenterX = Math.round(L.telemetryX * 0.5);
    const bannerW = Math.max(240, Math.min(L.telemetryX - 20, 500));
    this.bannerBg.setPosition(bannerCenterX, L.topH + 20).setSize(bannerW, 28);
    this.bannerText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(bannerCenterX, L.topH + 20);

    // Right Telemetry Panel
    const tx = L.telemetryX + 12;
    const txRight = L.telemetryX + L.telemetryW - 12;
    const ty = L.engineY + (L.compact ? 16 : 24);
    const step = L.compact ? 44 : 60;

    this.staminaLabel.setFontSize(labelFs).setPosition(tx, ty);
    this.staminaValText.setFontSize(labelFs).setPosition(txRight, ty);

    this.o2Label.setFontSize(labelFs).setPosition(tx, ty + step);
    this.o2ValText.setFontSize(labelFs).setPosition(txRight, ty + step);

    this.lacticLabel.setFontSize(labelFs).setPosition(tx, ty + step * 2);
    this.lacticValText.setFontSize(labelFs).setPosition(txRight, ty + step * 2);

    const infoY = ty + step * 3 + 4;
    this.atpRateText.setFontSize(L.compact ? '12px' : '13px').setPosition(tx, infoY);
    this.overloadBadgeText
      .setFontSize(L.compact ? '11px' : '12px')
      .setWordWrapWidth(L.telemetryW - 24)
      .setPosition(tx, infoY + (L.compact ? 54 : 68));
    this.coachTipText
      .setFontSize(L.compact ? '11px' : '12px')
      .setWordWrapWidth(L.telemetryW - 24)
      .setPosition(tx, L.engineY + L.engineH - (L.compact ? 40 : 56));

    // Re-center overlay if visible
    if (this.activeOverlayScreen) {
      const current = this.activeOverlayScreen;
      this.activeOverlayScreen = '';
      this.syncOverlay(current);
    }
  }

  private bindInputs(): void {
    // Unlock audio on first pointer or key interaction
    this.input.on('pointerdown', () => {
      soundManager.unlockAndStartBgm();
    });

    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-SPACE', () => {
      soundManager.unlockAndStartBgm();
      if (this.simState.screen === 'title') {
        this.startNewRace(1);
      } else if (this.simState.screen === 'playing') {
        this.togglePathway();
      } else if (this.simState.screen === 'upgrade') {
        this.startNewRace(this.simState.round + 1);
      } else if (this.simState.screen === 'victory' || this.simState.screen === 'gameover') {
        this.startNewRace(this.simState.screen === 'gameover' ? this.simState.round : 1);
      }
    });

    kb.on('keydown-ENTER', () => {
      soundManager.unlockAndStartBgm();
      if (this.simState.screen === 'title') {
        this.startNewRace(1);
      } else if (this.simState.screen === 'upgrade') {
        this.startNewRace(this.simState.round + 1);
      } else if (this.simState.screen === 'victory' || this.simState.screen === 'gameover') {
        this.startNewRace(this.simState.screen === 'gameover' ? this.simState.round : 1);
      }
    });

    kb.on('keydown-ONE', () => {
      if (this.simState.screen === 'playing') this.switchPathway('aerobic');
    });
    kb.on('keydown-TWO', () => {
      if (this.simState.screen === 'playing') this.switchPathway('anaerobic');
    });
    kb.on('keydown-W', () => {
      if (this.simState.screen === 'playing') this.adjustGlucose(0.15);
    });
    kb.on('keydown-S', () => {
      if (this.simState.screen === 'playing') this.adjustGlucose(-0.15);
    });
    kb.on('keydown-E', () => {
      if (this.simState.screen === 'playing') this.adjustOxygen(0.15);
    });
    kb.on('keydown-D', () => {
      if (this.simState.screen === 'playing') this.adjustOxygen(-0.15);
    });
    kb.on('keydown-UP', () => {
      if (this.simState.screen === 'playing') this.adjustOxygen(0.15);
    });
    kb.on('keydown-DOWN', () => {
      if (this.simState.screen === 'playing') this.adjustOxygen(-0.15);
    });
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.simState.screen !== 'playing') return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const btnPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
    if (btnPressed && !this.lastGamepadToggle) {
      this.togglePathway();
    }
    this.lastGamepadToggle = btnPressed;

    const ly = pad.axes[1] ?? 0;
    const ry = pad.axes[3] ?? 0;
    if (Math.abs(ly) > 0.25) {
      this.simState.glucoseFlow = Phaser.Math.Clamp(this.simState.glucoseFlow - ly * dt * 0.7, 0.1, 1.0);
    }
    if (Math.abs(ry) > 0.25) {
      this.simState.oxygenFlow = Phaser.Math.Clamp(this.simState.oxygenFlow - ry * dt * 0.7, 0.1, 1.0);
    }
  }

  private adjustGlucose(delta: number): void {
    this.simState.glucoseFlow = Phaser.Math.Clamp(
      Math.round((this.simState.glucoseFlow + delta) * 20) / 20,
      0.1,
      1.0
    );
    soundManager.playSfx('valve_click', 0.95 + this.simState.glucoseFlow * 0.2);
    vibrateShort(10);
  }

  private adjustOxygen(delta: number): void {
    this.simState.oxygenFlow = Phaser.Math.Clamp(
      Math.round((this.simState.oxygenFlow + delta) * 20) / 20,
      0.1,
      1.0
    );
    soundManager.playSfx('valve_click', 1.05 + this.simState.oxygenFlow * 0.2);
    vibrateShort(10);
  }

  private setGlucoseFromPointer(ptr: Phaser.Input.Pointer): void {
    if (this.simState.screen !== 'playing') return;
    const left = this.layout.glucosePos.x - 56;
    const pct = Phaser.Math.Clamp((ptr.x - left) / 112, 0.1, 1.0);
    this.simState.glucoseFlow = pct;
  }

  private setOxygenFromPointer(ptr: Phaser.Input.Pointer): void {
    if (this.simState.screen !== 'playing') return;
    const left = this.layout.oxygenPos.x - 56;
    const pct = Phaser.Math.Clamp((ptr.x - left) / 112, 0.1, 1.0);
    this.simState.oxygenFlow = pct;
  }

  private togglePathway(): void {
    const next: PathwayMode = this.simState.pathway === 'aerobic' ? 'anaerobic' : 'aerobic';
    this.switchPathway(next);
  }

  private switchPathway(mode: PathwayMode): void {
    if (setPathwayMode(this.simState, mode)) {
      soundManager.playSfx('valve_click', mode === 'anaerobic' ? 1.25 : 0.9);
      vibrateShort(15);
      this.simState.statusBanner =
        mode === 'aerobic'
          ? 'AEROBIC MODE: KREBS + ETC (~36 ATP · CLEARS LACTIC ACID)'
          : 'ANAEROBIC FERMENTATION: 2 ATP RAPID BURST (+LACTIC ACID!)';
      this.simState.statusBannerTimer = 2.0;
    }
  }

  private startNewRace(roundNum: number): void {
    soundManager.unlockAndStartBgm();
    soundManager.playSfx('valve_click', 1.1);
    startRoundState(this.simState, roundNum);
    this.saveProgress();
    this.syncOverlay();
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        return {
          screen: scene.simState.screen,
          score: scene.simState.score,
          lives: Math.max(0, 3 - scene.simState.overloadCount),
          round: scene.simState.round,
          distance: Math.round(scene.simState.distance),
          targetDistance: scene.simState.targetDistance,
          pathway: scene.simState.pathway,
          glucoseFlow: Number(scene.simState.glucoseFlow.toFixed(2)),
          oxygenFlow: Number(scene.simState.oxygenFlow.toFixed(2)),
          stamina: Math.round(scene.simState.stamina),
          lacticAcid: Math.round(scene.simState.lacticAcid),
          atpCredits: Math.floor(scene.simState.atpCredits),
          overloadCount: scene.simState.overloadCount,
          upgrades: { ...scene.simState.upgrades },
          player: {
            x: Math.round(scene.sprinter?.x ?? 0),
            y: Math.round(scene.sprinter?.y ?? 0),
            speed: Number(scene.simState.runnerSpeed.toFixed(1)),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.advanceFrame(stepDt);
        }
      },
      pause() {
        scene.paused = true;
      },
      resume() {
        scene.paused = false;
      },
      setPathway(mode: PathwayMode) {
        scene.switchPathway(mode);
      },
      setFlows(glucose: number, oxygen: number) {
        scene.simState.glucoseFlow = Phaser.Math.Clamp(glucose, 0.1, 1.0);
        scene.simState.oxygenFlow = Phaser.Math.Clamp(oxygen, 0.1, 1.0);
      },
      triggerOverloadForTest() {
        triggerLacticOverload(scene.simState);
        scene.onOverloadEffects();
      },
    };
  }

  private onOverloadEffects(): void {
    soundManager.playSfx('stumble_alarm');
    soundManager.playSfx('stadium_roar', 1.08);
    vibrateShort(35);
    this.cameras.main.shake(260, 0.008);
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.08);
    this.pollHardwareGamepad(dt);
    this.advanceFrame(dt);
  }

  private advanceFrame(dt: number): void {
    const s = this.simState;
    const bpm = s.surgeActive ? 148 : 128;
    this.beatPhase += dt * (bpm / 60) * Math.PI * 2;

    if (s.screen === 'playing') {
      const ev = stepSimulation(s, dt);
      if (ev.overloadTriggered) {
        this.onOverloadEffects();
      }
      if (ev.surgeStarted) {
        soundManager.playSfx('stadium_roar');
      }
      if (ev.atpBurst) {
        soundManager.playSfx('atp_chime', 0.95 + Math.random() * 0.2);
      }
      if (ev.roundFinished) {
        soundManager.playSfx('round_clear');
        this.saveProgress();
        this.syncOverlay();
      } else if (ev.roundFailed) {
        soundManager.playSfx('stumble_alarm', 0.85);
        this.saveProgress();
        this.syncOverlay();
      }
      soundManager.setBgmIntensity(s.surgeActive);
    } else {
      // Gentle idle animation on title/upgrade screens
      s.runnerSpeed = 28;
      s.atpOutputRate = 24;
      s.crowdExcitement = 0.25 + 0.1 * Math.sin(this.beatPhase * 0.5);
    }

    this.updateTrackAndSprinter(dt);
    this.updateEngineMachinery(dt);
    this.updateParticles(dt);
    this.renderPipelinesAndParticles();
    this.renderHudAndTelemetry();
  }

  private updateTrackAndSprinter(dt: number): void {
    const s = this.simState;
    const L = this.layout;

    // Scroll synthwave track proportionally to runner speed
    this.trackTile.tilePositionX += s.runnerSpeed * dt * 9.5;

    // Animate sprinter motion
    const baseY = Math.round(L.topH * 0.88);
    const strideBob = Math.abs(Math.sin(this.beatPhase * 1.4)) * (s.stumbleTimer > 0 ? 1.5 : 5);
    const runnerTargetX = Math.round(
      L.w * (s.acidBoostTimer > 0 ? 0.34 : s.stumbleTimer > 0 ? 0.16 : s.surgeActive ? 0.28 : 0.22)
    );
    this.sprinter.x += (runnerTargetX - this.sprinter.x) * Math.min(1, dt * 6);
    this.sprinter.y = baseY - strideBob;

    if (this.hasSprinterAnim && this.sprinter.anims) {
      this.sprinter.anims.timeScale = Phaser.Math.Clamp(s.runnerSpeed / 40, 0.45, 2.1);
    }

    if (s.stumbleTimer > 0) {
      this.sprinter.setRotation(-0.28 + Math.sin(this.beatPhase * 4) * 0.16);
      this.sprinter.setTint(0xff5277);
      this.sprinterAfterimage.setAlpha(0);
    } else if (s.acidBoostTimer > 0) {
      this.sprinter.setRotation(0.14);
      this.sprinter.setTint(0xff66f0);
      this.sprinterAfterimage
        .setPosition(this.sprinter.x - 24, this.sprinter.y)
        .setAlpha(0.55)
        .setTint(0xff33cc);
    } else if (s.surgeActive) {
      this.sprinter.setRotation(0.08);
      this.sprinter.clearTint();
      this.sprinterAfterimage
        .setPosition(this.sprinter.x - 16, this.sprinter.y)
        .setAlpha(0.35)
        .setTint(0xffd74a);
    } else {
      this.sprinter.setRotation(0.02);
      this.sprinter.clearTint();
      this.sprinterAfterimage.setAlpha(0);
    }

    // Stadium Grandstands roar & pulsing synthwave flash lights
    this.trackCrowdOverlay.clear();
    const pulse = 0.5 + 0.5 * Math.sin(this.beatPhase);
    if (s.crowdExcitement > 0.35) {
      const intensity = (s.crowdExcitement - 0.35) / 0.65;
      const flashColor = s.acidBoostTimer > 0 ? 0xff44dc : 0xffd754;
      this.trackCrowdOverlay.fillStyle(flashColor, intensity * (0.12 + 0.1 * pulse));
      this.trackCrowdOverlay.fillRect(0, 0, L.w, L.topH * 0.58);

      // Cheering crowd flash sparkles in the grandstands
      const count = Math.floor(8 + intensity * 18);
      for (let i = 0; i < count; i++) {
        const seed = i * 97.3 + Math.floor(this.beatPhase * 2) * 19.1;
        const cx = ((Math.sin(seed) * 0.5 + 0.5) * L.w);
        const cy = L.topH * (0.15 + ((Math.cos(seed * 1.7) * 0.5 + 0.5) * 0.36));
        this.trackCrowdOverlay.fillStyle(i % 2 === 0 ? 0xfff0a8 : 0xff66e0, 0.75 * intensity);
        this.trackCrowdOverlay.fillCircle(cx, cy, 2.2 + pulse * 1.8);
      }
    }

    // Neon synthwave divider line between Track and Cellular Engine Room
    this.trackCrowdOverlay.lineStyle(3, s.surgeActive ? 0xffd84d : 0xd9366a, 0.95);
    this.trackCrowdOverlay.lineBetween(0, L.topH - 1, L.w, L.topH - 1);
  }

  private updateEngineMachinery(dt: number): void {
    const s = this.simState;
    const isAerobic = s.pathway === 'aerobic';
    const pulse = 1 + Math.sin(this.beatPhase) * 0.035;

    // Rotate valves to reflect flow setting
    const targetGluAngle = (s.glucoseFlow - 0.1) * Math.PI * 1.4;
    const targetO2Angle = (s.oxygenFlow - 0.1) * Math.PI * 1.4;
    this.glucoseValve.rotation += (targetGluAngle - this.glucoseValve.rotation) * Math.min(1, dt * 8);
    this.oxygenValve.rotation += (targetO2Angle - this.oxygenValve.rotation) * Math.min(1, dt * 8);

    // Spin Krebs Cycle Rotor & ETC ATP Synthase Turbine
    const aerobicFactor = isAerobic ? Math.max(0.25, s.atpOutputRate / 35) : 0.12;
    this.krebsRotor.rotation += dt * 1.4 * aerobicFactor;
    this.atpTurbine.rotation -= dt * 3.2 * aerobicFactor;

    const baseReactorScale = 0.29 * this.layout.nodeScale;
    const baseTurbineScale = 0.34 * this.layout.nodeScale;
    this.krebsRotor.setScale(baseReactorScale * (isAerobic ? pulse : 0.94));
    this.atpTurbine.setScale(baseTurbineScale * (isAerobic ? pulse : 0.94));
    this.krebsRotor.setAlpha(isAerobic ? 1.0 : 0.52);
    this.atpTurbine.setAlpha(isAerobic ? 1.0 : 0.58);

    // Pulse Fermentation Chamber when Anaerobic mode is active
    const fermentScale = baseReactorScale * 1.05 * (!isAerobic ? 1.03 + Math.sin(this.beatPhase * 2) * 0.05 : 0.94);
    this.fermentChamber.setScale(fermentScale);
    this.fermentChamber.setAlpha(!isAerobic ? 1.0 : 0.52);
    if (!isAerobic && s.lacticAcid > 70) {
      this.fermentChamber.setTint(0xff66cc);
    } else {
      this.fermentChamber.clearTint();
    }
  }

  private updateParticles(dt: number): void {
    const s = this.simState;
    const rate = s.screen === 'playing' ? 18 : 8;
    this.particleSpawnAccum += dt * rate;

    while (this.particleSpawnAccum >= 1) {
      this.particleSpawnAccum -= 1;
      if (this.particles.length < 90) {
        // Glucose particles
        if (Math.random() < s.glucoseFlow) {
          this.particles.push({
            route: 'glucose',
            t: 0,
            speed: 0.45 + s.glucoseFlow * 0.55,
            size: 4.5,
            color: 0xffd24c,
            offset: (Math.random() - 0.5) * 10,
          });
        }
        // Oxygen particles
        if (Math.random() < s.oxygenFlow * (s.oxygenSupply / 100)) {
          this.particles.push({
            route: 'oxygen',
            t: 0,
            speed: 0.5 + s.oxygenFlow * 0.5,
            size: 4,
            color: 0x52f2ff,
            offset: (Math.random() - 0.5) * 10,
          });
        }
        // Pathway-specific pyruvate, ATP & lactic acid
        if (s.pathway === 'aerobic') {
          this.particles.push({
            route: 'pyruvate_aerobic',
            t: 0,
            speed: 0.55 + (s.atpOutputRate / 80) * 0.4,
            size: 4.2,
            color: 0xffa83b,
            offset: (Math.random() - 0.5) * 8,
          });
          if (Math.random() < 0.85) {
            this.particles.push({
              route: 'atp',
              t: 0,
              speed: 0.65 + (s.atpOutputRate / 70) * 0.5,
              size: 5.5,
              color: 0xfff07a,
              offset: (Math.random() - 0.5) * 14,
            });
          }
        } else {
          this.particles.push({
            route: 'pyruvate_anaerobic',
            t: 0,
            speed: 0.85,
            size: 4.5,
            color: 0xff7be2,
            offset: (Math.random() - 0.5) * 8,
          });
          this.particles.push({
            route: 'lactic',
            t: 0,
            speed: 0.65,
            size: 5,
            color: 0xff2eb3,
            offset: (Math.random() - 0.5) * 14,
          });
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.t += p.speed * dt;
      if (p.t >= 1) {
        this.particles.splice(i, 1);
      }
    }
  }

  private sampleRoutePoint(
    route: FlowParticle['route'],
    t: number,
    offset: number
  ): { x: number; y: number } {
    const L = this.layout;
    const lerp = Phaser.Math.Linear;
    if (route === 'glucose') {
      return {
        x: lerp(L.glucosePos.x, L.glycolysisPos.x, t),
        y: lerp(L.glucosePos.y, L.glycolysisPos.y, t) + offset,
      };
    }
    if (route === 'oxygen') {
      // Oxygen flows from O2 valve up toward Krebs & ETC
      if (t < 0.65) {
        const lt = t / 0.65;
        return {
          x: lerp(L.oxygenPos.x, L.krebsPos.x, lt),
          y: lerp(L.oxygenPos.y, L.krebsPos.y, lt) + offset,
        };
      }
      const lt = (t - 0.65) / 0.35;
      return {
        x: lerp(L.krebsPos.x, L.turbinePos.x, lt),
        y: lerp(L.krebsPos.y, L.turbinePos.y, lt) + offset,
      };
    }
    if (route === 'pyruvate_aerobic') {
      if (t < 0.55) {
        const lt = t / 0.55;
        return {
          x: lerp(L.glycolysisPos.x, L.krebsPos.x, lt),
          y: lerp(L.glycolysisPos.y, L.krebsPos.y, lt) + offset,
        };
      }
      const lt = (t - 0.55) / 0.45;
      return {
        x: lerp(L.krebsPos.x, L.turbinePos.x, lt),
        y: lerp(L.krebsPos.y, L.turbinePos.y, lt) + offset,
      };
    }
    if (route === 'pyruvate_anaerobic') {
      return {
        x: lerp(L.glycolysisPos.x, L.fermentPos.x, t),
        y: lerp(L.glycolysisPos.y, L.fermentPos.y, t) + offset,
      };
    }
    if (route === 'atp') {
      return {
        x: lerp(L.turbinePos.x, L.telemetryX, t),
        y: lerp(L.turbinePos.y, L.engineY + 50, t) + offset,
      };
    }
    // lactic acid
    return {
      x: lerp(L.fermentPos.x, L.telemetryX, t),
      y: lerp(L.fermentPos.y, L.engineY + L.engineH * 0.55, t) + offset,
    };
  }

  private renderPipelinesAndParticles(): void {
    const L = this.layout;
    const s = this.simState;
    const isAerobic = s.pathway === 'aerobic';
    const g = this.pipelineGfx;
    g.clear();

    const drawPipe = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: number,
      width: number,
      alpha: number
    ) => {
      // Dark outer casing
      g.lineStyle(width + 6, 0x1a040c, 0.85);
      g.lineBetween(x1, y1, x2, y2);
      // Glowing inner fluid
      g.lineStyle(width, color, alpha);
      g.lineBetween(x1, y1, x2, y2);
    };

    const vascularBonus = s.upgrades.vascular * 2.2;
    const gluW = 6 + s.glucoseFlow * 8;
    const o2W = 6 + s.oxygenFlow * 8 + vascularBonus;

    // Intake pipes
    drawPipe(L.glucosePos.x, L.glucosePos.y, L.glycolysisPos.x, L.glycolysisPos.y, 0xf5bd3d, gluW, 0.78);
    drawPipe(
      L.oxygenPos.x,
      L.oxygenPos.y,
      L.krebsPos.x,
      L.krebsPos.y,
      0x4de6ff,
      o2W,
      isAerobic ? 0.75 : 0.26
    );

    // Aerobic route pipes
    drawPipe(
      L.glycolysisPos.x,
      L.glycolysisPos.y,
      L.krebsPos.x,
      L.krebsPos.y,
      0xffb63b,
      isAerobic ? 12 : 6,
      isAerobic ? 0.85 : 0.25
    );
    drawPipe(
      L.krebsPos.x,
      L.krebsPos.y,
      L.turbinePos.x,
      L.turbinePos.y,
      0xffdf59,
      isAerobic ? 14 : 6,
      isAerobic ? 0.9 : 0.25
    );
    drawPipe(
      L.turbinePos.x,
      L.turbinePos.y,
      L.telemetryX,
      L.engineY + 50,
      0xffe97d,
      isAerobic ? 12 : 5,
      isAerobic ? 0.85 : 0.22
    );

    // Anaerobic fermentation route pipes
    drawPipe(
      L.glycolysisPos.x,
      L.glycolysisPos.y,
      L.fermentPos.x,
      L.fermentPos.y,
      0xff44c8,
      !isAerobic ? 13 : 6,
      !isAerobic ? 0.9 : 0.25
    );
    drawPipe(
      L.fermentPos.x,
      L.fermentPos.y,
      L.telemetryX,
      L.engineY + L.engineH * 0.55,
      0xff2aa6,
      !isAerobic ? 11 : 5,
      !isAerobic ? 0.85 : 0.22
    );

    // Valve mini slider bars beneath each valve
    const drawValveBar = (cx: number, cy: number, val: number, color: number) => {
      const bw = 104;
      const bh = 8;
      g.fillStyle(0x1e050f, 0.9);
      g.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 4);
      g.fillStyle(color, 0.95);
      g.fillRoundedRect(cx - bw / 2 + 1, cy - bh / 2 + 1, (bw - 2) * val, bh - 2, 3);
    };
    const vBarOff = Math.round(46 * L.nodeScale + 26);
    drawValveBar(L.glucosePos.x, L.glucosePos.y + vBarOff, s.glucoseFlow, 0xffd24c);
    drawValveBar(L.oxygenPos.x, L.oxygenPos.y + vBarOff, s.oxygenFlow, 0x52f2ff);

    // Draw Glycolysis Pathway Diverter Switch panel
    const sw = this.pathwaySwitchBg;
    sw.clear();
    const swW = L.compact ? 136 : 164;
    const swH = L.compact ? 74 : 88;
    const swX = L.glycolysisPos.x - swW / 2;
    const swY = L.glycolysisPos.y - swH / 2;
    const accent = isAerobic ? 0xf5c542 : 0xff3ec9;

    sw.fillStyle(isAerobic ? 0x2b0b17 : 0x3b0728, 0.94);
    sw.fillRoundedRect(swX, swY, swW, swH, 12);
    sw.lineStyle(3, accent, 0.98);
    sw.strokeRoundedRect(swX, swY, swW, swH, 12);

    // Update switch texts
    this.pathwayTitleText.setText(isAerobic ? 'AEROBIC' : 'ANAEROBIC');
    this.pathwayTitleText.setColor(isAerobic ? '#fff0a8' : '#ff9ef0');
    const hint = isCoarsePointer() ? 'TAP TO SWITCH' : 'CLICK / SPACE';
    this.pathwaySubText.setText(isAerobic ? `~36 ATP · ${hint}` : `2 ATP BURST · ${hint}`);
    this.pathwaySubText.setColor(isAerobic ? '#8cf4ff' : '#ffb8e6');

    // Render flowing particles
    const pg = this.particleGfx;
    pg.clear();
    for (const p of this.particles) {
      const pt = this.sampleRoutePoint(p.route, p.t, p.offset);
      pg.fillStyle(p.color, 0.35);
      pg.fillCircle(pt.x, pt.y, p.size * 1.7);
      pg.fillStyle(0xffffff, 0.95);
      pg.fillCircle(pt.x, pt.y, p.size * 0.65);
    }
  }

  private renderHudAndTelemetry(): void {
    const L = this.layout;
    const s = this.simState;
    const cfg = ROUND_CONFIGS[Math.max(0, Math.min(ROUND_CONFIGS.length - 1, s.round - 1))];

    // Top HUD values
    this.hudRoundText.setText(`ROUND ${s.round}/3`);
    this.hudDistText.setText(`${Math.floor(s.distance)} / ${s.targetDistance}m`);
    this.hudTimeText.setText(`${s.raceTime.toFixed(1)}s / ${s.parTime}s`);
    this.hudScoreText.setText(`SCORE ${s.score}`);
    this.hudAtpBankText.setText(`ATP CREDITS: ${Math.floor(s.atpCredits)}`);
    this.hudZoneBadge.setText(s.currentZoneLabel);
    this.hudZoneBadge.setColor(
      s.currentZone === 'cruise'
        ? '#7ef9ff'
        : s.currentZone === 'hill'
          ? '#ff8552'
          : '#ffe159'
    );

    // Valve readouts
    this.glucoseValText.setText(`${Math.round(s.glucoseFlow * 100)}%`);
    this.oxygenValText.setText(`${Math.round(s.oxygenFlow * 100)}%`);

    // Race progress bar along bottom edge of top track strip
    const tg = this.trackHudGfx;
    tg.clear();
    const barX = L.compact ? 14 : 24;
    const barW = L.w - barX * 2;
    const barY = L.topH - 12;
    const barH = 8;

    tg.fillStyle(0x16030a, 0.88);
    tg.fillRoundedRect(barX, barY, barW, barH, 4);

    // Draw zone segments on track progress bar
    for (const z of cfg.zones) {
      const zx = barX + z.startPct * barW;
      const zw = (z.endPct - z.startPct) * barW;
      const zCol = z.type === 'cruise' ? 0x2f8799 : z.type === 'hill' ? 0xc44b2d : 0xd69f22;
      tg.fillStyle(zCol, 0.55);
      tg.fillRect(zx, barY + 1, Math.max(2, zw - 1), barH - 2);
    }

    const pct = Phaser.Math.Clamp(s.distance / Math.max(1, s.targetDistance), 0, 1);
    tg.fillStyle(s.acidBoostTimer > 0 ? 0xff44dc : 0xffe066, 0.95);
    tg.fillRoundedRect(barX, barY + 1, Math.max(4, barW * pct), barH - 2, 3);
    tg.fillStyle(0xffffff, 1);
    tg.fillCircle(barX + barW * pct, barY + barH / 2, 5);

    // Event Banner
    if (s.statusBannerTimer > 0 && s.screen === 'playing') {
      this.bannerBg.setVisible(true);
      this.bannerText.setVisible(true).setText(s.statusBanner);
      const isAlert = s.statusBanner.includes('OVERLOAD');
      this.bannerBg.setStrokeStyle(2, isAlert ? 0xff3ec9 : 0xf5c542);
      this.bannerText.setColor(isAlert ? '#ff9ef0' : '#ffe388');
    } else {
      this.bannerBg.setVisible(false);
      this.bannerText.setVisible(false);
    }

    // Right Telemetry Panel background & bars
    const rg = this.telemetryGfx;
    rg.clear();
    const px = L.telemetryX;
    const py = L.engineY + 10;
    const pw = L.telemetryW;
    const ph = L.engineH - 20;

    rg.fillStyle(0x1c050f, 0.88);
    rg.fillRoundedRect(px, py, pw, ph, 12);
    rg.lineStyle(2, s.lacticAcid > 80 ? 0xff3ec9 : 0xdba237, 0.9);
    rg.strokeRoundedRect(px, py, pw, ph, 12);

    const bx = px + 12;
    const bw = pw - 24;
    const bh = L.compact ? 14 : 18;
    const ty = L.engineY + (L.compact ? 16 : 24);
    const step = L.compact ? 46 : 62;

    const drawMeter = (y: number, value: number, fillCol: number, warn = false) => {
      rg.fillStyle(0x300a1a, 0.95);
      rg.fillRoundedRect(bx, y, bw, bh, 5);
      const col = warn && Math.sin(this.beatPhase * 2) > 0 ? 0xff3055 : fillCol;
      rg.fillStyle(col, 0.96);
      rg.fillRoundedRect(bx + 1, y + 1, Math.max(2, (bw - 2) * Phaser.Math.Clamp(value / 100, 0, 1)), bh - 2, 4);
    };

    drawMeter(ty + 18, s.stamina, 0xf5c542, s.stamina < 25);
    drawMeter(ty + step + 18, s.oxygenSupply, 0x4de6ff, s.oxygenSupply < 45);
    drawMeter(ty + step * 2 + 18, s.lacticAcid, 0xff44c8, s.lacticAcid > 78);

    this.staminaValText.setText(`${Math.round(s.stamina)}%`);
    this.o2ValText.setText(`${Math.round(s.oxygenSupply)}%`);
    this.lacticValText.setText(`${Math.round(s.lacticAcid)}%`);

    this.atpRateText.setText(
      `ATP OUTPUT: ${Math.round(s.atpOutputRate)}/s\nDEMAND: ${Math.round(s.atpDemandRate)}/s\nSPEED: ${(s.runnerSpeed * 0.25).toFixed(1)} m/s`
    );

    // Active Overload Penalty/Boost Indicators
    const activeFlags: string[] = [];
    if (s.stumbleTimer > 0) activeFlags.push(`STUMBLE (${s.stumbleTimer.toFixed(1)}s)`);
    if (s.acidBoostTimer > 0) activeFlags.push(`ACID SURGE! (${s.acidBoostTimer.toFixed(1)}s)`);
    if (s.fatigueTimer > 0) activeFlags.push(`FATIGUE (${s.fatigueTimer.toFixed(1)}s)`);
    this.overloadBadgeText.setText(activeFlags.join(' · '));

    if (s.currentZone === 'hill' || s.currentZone === 'sprint' || s.currentZone === 'kick') {
      this.coachTipText.setText(
        s.lacticAcid > 75
          ? 'TIP: High Lactic Acid! Switch to AEROBIC to clear before overload!'
          : 'TIP: High demand zone! Use ANAEROBIC bursts to hold speed.'
      );
    } else {
      this.coachTipText.setText(
        'TIP: Use AEROBIC (~36 ATP) to cruise efficiently & flush lactic acid.'
      );
    }
  }

  private syncOverlay(forceScreen?: string): void {
    const screen = forceScreen ?? this.simState.screen;
    if (screen === this.activeOverlayScreen) return;
    this.activeOverlayScreen = screen;
    this.overlayContainer.removeAll(true);

    if (screen === 'playing') {
      this.overlayContainer.setVisible(false);
      return;
    }

    this.overlayContainer.setVisible(true);
    const L = this.layout;
    const cx = L.w / 2;
    const cy = L.h / 2;

    // Subtle dark vignette over live animated world
    const dim = this.add.rectangle(cx, cy, L.w, L.h, 0x100208, 0.72).setInteractive();
    this.overlayContainer.add(dim);

    if (screen === 'title') {
      this.buildTitleOverlay(cx, cy);
    } else if (screen === 'upgrade') {
      this.buildUpgradeOverlay(cx, cy);
    } else {
      this.buildResultOverlay(cx, cy, screen === 'victory');
    }
  }

  private buildTitleOverlay(cx: number, cy: number): void {
    const L = this.layout;
    const panelW = Math.min(L.w - 32, 660);
    const panelH = Math.min(L.h - 28, L.compact ? 310 : 410);

    const card = this.add
      .rectangle(cx, cy, panelW, panelH, 0x1f0510, 0.94)
      .setStrokeStyle(3, 0xf5c542);
    const innerTrim = this.add
      .rectangle(cx, cy, panelW - 12, panelH - 12, 0x000000, 0)
      .setStrokeStyle(1, 0xff44b8, 0.55);

    const title = this.add
      .text(cx, cy - panelH * 0.31, 'CELLULAR SPRINT ENGINE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '28px' : '40px',
        fontStyle: 'bold',
        color: '#ffe27a',
        stroke: '#2e0516',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(cx, cy - panelH * 0.16, 'METABOLIC ENERGY ROUTING SIM · 5K RACE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '13px' : '16px',
        fontStyle: 'bold',
        color: '#7ef6ff',
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(
        cx,
        cy + (L.compact ? 2 : 8),
        'Fuel your sprinter from starting blocks through a 5K!\n' +
          '• AEROBIC (~36 ATP): High-yield Krebs + ETC turbines when O2 is plentiful.\n' +
          '• ANAEROBIC (2 ATP): Instant sprint bursts in O2 debt—watch Lactic Acid!\n' +
          '• LACTIC OVERLOAD: Triggers Stumble + Acid-Boost Surge + Fatigue all at once.',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: L.compact ? '12px' : '15px',
          color: '#f8e6dc',
          align: 'center',
          lineSpacing: L.compact ? 4 : 7,
          wordWrap: { width: panelW - 44 },
        }
      )
      .setOrigin(0.5);

    const controlHint = isCoarsePointer()
      ? 'TAP valves & diverter switch to route energy'
      : 'CLICK valves & switch · SPACE toggles mode · W/S Glucose · E/D Oxygen';

    const hintTxt = this.add
      .text(cx, cy + panelH * 0.24, controlHint, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '11px' : '13px',
        color: '#ffb7e5',
      })
      .setOrigin(0.5);

    const startBtn = this.createCtaButton(
      cx,
      cy + panelH * 0.37,
      L.compact ? 210 : 240,
      L.compact ? 46 : 54,
      'START RACE',
      0xf5c542,
      () => this.startNewRace(1)
    );

    this.overlayContainer.add([card, innerTrim, title, subtitle, desc, hintTxt, startBtn]);
  }

  private buildUpgradeOverlay(cx: number, cy: number): void {
    const L = this.layout;
    const s = this.simState;
    const panelW = Math.min(L.w - 28, 760);
    const panelH = Math.min(L.h - 24, L.compact ? 335 : 445);

    const card = this.add
      .rectangle(cx, cy, panelW, panelH, 0x1c0510, 0.96)
      .setStrokeStyle(3, 0xf5c542);

    const header = this.add
      .text(cx, cy - panelH * 0.4, `ROUND ${s.round} COMPLETE! · CELL COACH UPGRADE BAY`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '18px' : '24px',
        fontStyle: 'bold',
        color: '#ffe073',
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy - panelH * 0.29,
        `TIME: ${s.raceTime.toFixed(1)}s  |  SCORE: ${s.score}  |  ATP CREDITS: ${Math.floor(s.atpCredits)}`,
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: L.compact ? '13px' : '16px',
          fontStyle: 'bold',
          color: '#7ef6ff',
        }
      )
      .setOrigin(0.5);

    this.overlayContainer.add([card, header, stats]);

    const upgradeDefs: Array<{
      key: keyof UpgradeLevels;
      title: string;
      desc: string;
      accent: number;
    }> = [
      {
        key: 'mitochondria',
        title: 'MITOCHONDRIA\nBOOST',
        desc: '+25% Base ATP\nConversion Speed',
        accent: 0xf5c542,
      },
      {
        key: 'vascular',
        title: 'VASCULAR\nUPGRADE',
        desc: '+25% Wider O2\nPipeline Flow',
        accent: 0x4de6ff,
      },
      {
        key: 'enzyme',
        title: 'ENZYME\nTURBO',
        desc: 'Faster Cramp &\nAcid Recovery',
        accent: 0xff4dc9,
      },
    ];

    const colW = Math.floor((panelW - 48) / 3);
    const cardH = L.compact ? 148 : 196;
    const cardY = cy + (L.compact ? 4 : 6);

    upgradeDefs.forEach((u, idx) => {
      const ux = cx + (idx - 1) * (colW + 10);
      const lvl = s.upgrades[u.key];
      const cost = getUpgradeCost(lvl);
      const canBuy = cost !== null && s.atpCredits >= cost;

      const uBg = this.add
        .rectangle(ux, cardY, colW, cardH, 0x2b0817, 0.95)
        .setStrokeStyle(2, canBuy ? u.accent : 0x6b3a4d);

      const uTitle = this.add
        .text(ux, cardY - cardH * 0.34, u.title, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: L.compact ? '13px' : '16px',
          fontStyle: 'bold',
          color: '#ffffff',
          align: 'center',
        })
        .setOrigin(0.5);

      const uLvl = this.add
        .text(ux, cardY - cardH * 0.08, `LVL ${lvl} / 4`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: L.compact ? '12px' : '14px',
          fontStyle: 'bold',
          color: '#ffe27a',
        })
        .setOrigin(0.5);

      const uDesc = this.add
        .text(ux, cardY + cardH * 0.11, u.desc, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: L.compact ? '11px' : '13px',
          color: '#f0d8d4',
          align: 'center',
        })
        .setOrigin(0.5);

      const btnLabel = cost === null ? 'MAXED' : `BUY · ${cost} ATP`;
      const buyBtn = this.createCtaButton(
        ux,
        cardY + cardH * 0.35,
        colW - 18,
        L.compact ? 36 : 42,
        btnLabel,
        canBuy ? u.accent : 0x5c3645,
        () => {
          if (purchaseUpgrade(this.simState, u.key)) {
            soundManager.playSfx('upgrade');
            vibrateShort(20);
            this.saveProgress();
            this.activeOverlayScreen = '';
            this.syncOverlay('upgrade');
          }
        },
        !canBuy
      );

      this.overlayContainer.add([uBg, uTitle, uLvl, uDesc, buyBtn]);
    });

    const nextBtn = this.createCtaButton(
      cx,
      cy + panelH * 0.38,
      L.compact ? 220 : 260,
      L.compact ? 44 : 50,
      `NEXT ROUND (STAGE ${s.round + 1})`,
      0xf5c542,
      () => this.startNewRace(s.round + 1)
    );
    this.overlayContainer.add(nextBtn);
  }

  private buildResultOverlay(cx: number, cy: number, won: boolean): void {
    const L = this.layout;
    const s = this.simState;
    const panelW = Math.min(L.w - 32, 620);
    const panelH = Math.min(L.h - 28, L.compact ? 300 : 380);

    const card = this.add
      .rectangle(cx, cy, panelW, panelH, 0x1d0510, 0.96)
      .setStrokeStyle(3, won ? 0xf5c542 : 0xff4a78);

    const heading = this.add
      .text(cx, cy - panelH * 0.32, won ? '5K CHAMPIONSHIP CLEARED!' : 'RACE CLOCK EXPIRED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '24px' : '34px',
        fontStyle: 'bold',
        color: won ? '#ffe073' : '#ff7aa0',
      })
      .setOrigin(0.5);

    const summary = this.add
      .text(
        cx,
        cy - panelH * 0.02,
        `STAGE: ${s.roundName}\n` +
          `DISTANCE: ${Math.floor(s.distance)} / ${s.targetDistance}m  |  TIME: ${s.raceTime.toFixed(1)}s\n` +
          `FINAL SCORE: ${s.score}  |  BEST SCORE: ${s.highScore}\n` +
          `LACTIC OVERLOADS: ${s.overloadCount}  |  ATP CREDITS: ${Math.floor(s.atpCredits)}`,
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: L.compact ? '13px' : '16px',
          color: '#f8e6dc',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const primaryLabel = won ? 'PLAY AGAIN (5K)' : 'RETRY STAGE';
    const primaryBtn = this.createCtaButton(
      cx - (won ? 0 : 115),
      cy + panelH * 0.32,
      L.compact ? 190 : 210,
      L.compact ? 46 : 52,
      primaryLabel,
      0xf5c542,
      () => this.startNewRace(won ? 1 : s.round)
    );

    this.overlayContainer.add([card, heading, summary, primaryBtn]);

    if (!won) {
      const upgBtn = this.createCtaButton(
        cx + 115,
        cy + panelH * 0.32,
        L.compact ? 175 : 195,
        L.compact ? 46 : 52,
        'UPGRADE BAY',
        0x4de6ff,
        () => {
          this.simState.screen = 'upgrade';
          this.activeOverlayScreen = '';
          this.syncOverlay('upgrade');
        }
      );
      this.overlayContainer.add(upgBtn);
    }
  }

  private createCtaButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    accentColor: number,
    onClick: () => void,
    disabled = false
  ): Phaser.GameObjects.Container {
    const bg = this.add
      .rectangle(0, 0, w, h, disabled ? 0x2a141d : accentColor, disabled ? 0.85 : 1)
      .setStrokeStyle(2, disabled ? 0x6b4554 : 0xffffff, disabled ? 0.6 : 0.9);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: this.layout.compact ? '13px' : '16px',
        fontStyle: 'bold',
        color: disabled ? '#997a87' : '#1a040c',
      })
      .setOrigin(0.5);

    const container = this.add.container(x, y, [bg, txt]);
    if (!disabled) {
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerover', () => container.setScale(1.03));
      bg.on('pointerout', () => container.setScale(1));
      bg.on('pointerdown', () => {
        container.setScale(0.96);
        onClick();
      });
    }
    return container;
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout = this.computeLayout(gameSize.width, gameSize.height);
    this.applyLayout();
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }
}

import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio';
import { CAMPS, RespiratorySim, START_ALTITUDE, SUMMIT_ALTITUDE, clamp, lerp } from './sim';
import type { CampMilestone, WeatherKind } from './types';

interface FloatingPopup {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: number;
  life: number;
  maxLife: number;
}

interface WeatherFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  topBarH: number;
  leftX: number;
  leftW: number;
  rightX: number;
  rightW: number;
  chamberCx: number;
  chamberCy: number;
  sacRadius: number;
  capY: number;
  diaphragmY: number;
}

const FONT_DISPLAY = 'ChakraPetch, sans-serif';
const FONT_MONO = 'SpaceMono, monospace';

export class ExpeditionScene extends Phaser.Scene {
  public sim!: RespiratorySim;
  public sfx!: SoundEngine;
  private paused = false;

  // Layout
  private L!: LayoutMetrics;
  private isCoarsePointer = false;

  // Background & VFX layers
  private bgImage!: Phaser.GameObjects.Image;
  private bgDim!: Phaser.GameObjects.Rectangle;
  private chamberGfx!: Phaser.GameObjects.Graphics;
  private alveolusSprite!: Phaser.GameObjects.Image;
  private entityGfx!: Phaser.GameObjects.Graphics;
  private weatherGfx!: Phaser.GameObjects.Graphics;
  private vignetteGfx!: Phaser.GameObjects.Graphics;

  // Top Expedition HUD
  private topHudGfx!: Phaser.GameObjects.Graphics;
  private campBadgeSprite!: Phaser.GameObjects.Image;
  private altText!: Phaser.GameObjects.Text;
  private campNameText!: Phaser.GameObjects.Text;
  private mountaineerSprite!: Phaser.GameObjects.Image;
  private campLabelTexts: Phaser.GameObjects.Text[] = [];
  private scoreText!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Rectangle;
  private muteBtnText!: Phaser.GameObjects.Text;
  private weatherPillBg!: Phaser.GameObjects.Graphics;
  private weatherPillText!: Phaser.GameObjects.Text;

  // Left Telemetry Panel
  private leftPanelGfx!: Phaser.GameObjects.Graphics;
  private spo2ValueText!: Phaser.GameObjects.Text;
  private spo2LabelText!: Phaser.GameObjects.Text;
  private co2ValueText!: Phaser.GameObjects.Text;
  private co2LabelText!: Phaser.GameObjects.Text;
  private pressValueText!: Phaser.GameObjects.Text;
  private pressLabelText!: Phaser.GameObjects.Text;
  private gradLabelText!: Phaser.GameObjects.Text;
  private gradValueText!: Phaser.GameObjects.Text;
  private rhythmBadgeText!: Phaser.GameObjects.Text;

  // Center micro-labels
  private airwayLabel!: Phaser.GameObjects.Text;
  private capillaryLabel!: Phaser.GameObjects.Text;
  private diaphragmLabel!: Phaser.GameObjects.Text;
  private footerHintText!: Phaser.GameObjects.Text;

  // Right Control Deck
  private rightPanelGfx!: Phaser.GameObjects.Graphics;
  private diaphBtnZone!: Phaser.GameObjects.Zone;
  private diaphBtnText!: Phaser.GameObjects.Text;
  private diaphSubText!: Phaser.GameObjects.Text;
  private flowMinusZone!: Phaser.GameObjects.Zone;
  private flowPlusZone!: Phaser.GameObjects.Zone;
  private flowTitleText!: Phaser.GameObjects.Text;
  private flowValText!: Phaser.GameObjects.Text;
  private flowMinusText!: Phaser.GameObjects.Text;
  private flowPlusText!: Phaser.GameObjects.Text;
  private valveBtnZone!: Phaser.GameObjects.Zone;
  private valveSprite!: Phaser.GameObjects.Image;
  private valveTitleText!: Phaser.GameObjects.Text;
  private valveStatusText!: Phaser.GameObjects.Text;
  private membraneText!: Phaser.GameObjects.Text;
  private legendO2Text!: Phaser.GameObjects.Text;
  private legendCO2Text!: Phaser.GameObjects.Text;

  // Overlays (Title / Victory / GameOver)
  private titleContainer!: Phaser.GameObjects.Container;
  private endContainer!: Phaser.GameObjects.Container;
  private endTitleText!: Phaser.GameObjects.Text;
  private endSubtitleText!: Phaser.GameObjects.Text;
  private endStatsText!: Phaser.GameObjects.Text;
  private endTipText!: Phaser.GameObjects.Text;
  private endBtnText!: Phaser.GameObjects.Text;
  private endBadgeSprite!: Phaser.GameObjects.Image;

  // Input state
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyUp!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyLeft!: Phaser.Input.Keyboard.Key;
  private keyRight!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyV!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private keyM!: Phaser.Input.Keyboard.Key;
  private keyR!: Phaser.Input.Keyboard.Key;
  private pointerHoldingDiaphragm = false;
  private gamepadPrevValve = false;
  private gamepadPrevPop = false;
  private flowTickCooldown = 0;

  // Dynamic VFX state
  private popups: FloatingPopup[] = [];
  private particles: BurstParticle[] = [];
  private flakes: WeatherFlake[] = [];
  private shakeTimer = 0;
  private shakeMag = 0;
  private valveSpinAngle = 0;

  // Resize listener ref for clean teardown
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ExpeditionScene' });
  }

  public preload(): void {
    this.load.image('himalayan_bg', 'assets/backgrounds/himalayan_bg.png');
    this.load.image('alveolus', 'assets/sprites/alveolus_chamber.png');
    this.load.image('mountaineer', 'assets/sprites/mountaineer.png');
    this.load.image('pressure_valve', 'assets/sprites/pressure_valve.png');
    this.load.image('camp_badge', 'assets/sprites/camp_badge.png');
  }

  public create(): void {
    this.paused = false;
    this.pointerHoldingDiaphragm = false;
    this.popups = [];
    this.particles = [];
    this.flakes = [];
    this.shakeTimer = 0;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    if (!this.sfx) {
      this.sfx = new SoundEngine();
      void this.sfx.preload();
    }

    this.sim = new RespiratorySim(
      {
        onBreathChange: (inhaling) => {
          this.sfx.playBreath(inhaling);
        },
        onBubblePop: (nx, ny, pts) => {
          this.sfx.playBubblePop();
          const pos = this.normAlveolusToScreen(nx, ny);
          this.spawnBurst(pos.x, pos.y, 0xffaa44, 14);
          this.spawnPopup(pos.x, pos.y - 10, `+${pts} CO2 CLEAR`, '#ffbe66');
        },
        onValveActivate: () => {
          this.sfx.playValveHiss();
          this.spawnBurst(this.L.chamberCx, this.L.chamberCy, 0x38f2ff, 18);
          this.spawnPopup(this.L.chamberCx, this.L.chamberCy - this.L.sacRadius * 0.7, 'PRESSURE STABILIZED', '#5cf2ff');
        },
        onCampReached: (camp: CampMilestone) => {
          if (camp.altitude < SUMMIT_ALTITUDE) {
            this.sfx.playCampChime();
            this.spawnPopup(this.L.w * 0.5, this.L.topBarH + 54, `${camp.name.toUpperCase()} REACHED!`, '#ffd166');
          }
        },
        onWeatherStart: (kind: WeatherKind, label: string) => {
          this.sfx.playWeatherAlert();
          if (kind === 'rockslide') {
            this.shakeTimer = 1.1;
            this.shakeMag = 5;
          }
          this.spawnPopup(this.L.w * 0.5, this.L.topBarH + 56, label, '#ff9e3d');
        },
        onVictory: () => {
          this.sfx.playSummitFanfare();
          void saveState('mountain_air_rhythm_highscore', Math.round(this.sim.state.highScore));
          this.showEndOverlay(true);
        },
        onGameOver: () => {
          void saveState('mountain_air_rhythm_highscore', Math.round(this.sim.state.highScore));
          this.showEndOverlay(false);
        },
        onDangerPulse: () => {
          this.sfx.playDangerPulse();
        },
        onRhythmBonus: (streak) => {
          if (streak >= 2) {
            this.spawnPopup(
              this.L.chamberCx,
              this.L.diaphragmY - 18,
              `RHYTHM x${streak}`,
              '#4ef3ff',
            );
          }
        },
      },
      0,
    );

    void loadState<number>('mountain_air_rhythm_highscore', 0).then((best) => {
      if (typeof best === 'number' && best > this.sim.state.highScore) {
        this.sim.state.highScore = best;
      }
    });

    // Seed snow/wind flakes
    for (let i = 0; i < 60; i++) {
      this.flakes.push({
        x: Math.random(),
        y: Math.random(),
        vx: -0.25 - Math.random() * 0.45,
        vy: 0.18 + Math.random() * 0.32,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.25 + Math.random() * 0.55,
      });
    }

    this.buildLayers();
    this.buildTopHud();
    this.buildLeftTelemetry();
    this.buildCenterLabels();
    this.buildRightControls();
    this.buildTitleOverlay();
    this.buildEndOverlay();
    this.bindInputs();

    this.layoutScene(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.syncOverlayVisibility();
  }

  private buildLayers(): void {
    this.bgImage = this.add.image(0, 0, 'himalayan_bg').setDepth(0);
    this.bgDim = this.add.rectangle(0, 0, 100, 100, 0x050e1c, 0.42).setOrigin(0, 0).setDepth(1);
    this.chamberGfx = this.add.graphics().setDepth(4);
    this.alveolusSprite = this.add.image(0, 0, 'alveolus').setDepth(6).setAlpha(0.95);
    this.entityGfx = this.add.graphics().setDepth(8);
    this.weatherGfx = this.add.graphics().setDepth(12);
    this.vignetteGfx = this.add.graphics().setDepth(14);
  }

  private buildTopHud(): void {
    this.topHudGfx = this.add.graphics().setDepth(20);
    this.campBadgeSprite = this.add.image(0, 0, 'camp_badge').setDepth(22);

    this.altText = this.add
      .text(0, 0, '5,364m', {
        fontFamily: FONT_MONO,
        fontSize: '20px',
        color: '#e8f9ff',
        fontStyle: 'bold',
      })
      .setDepth(22);

    this.campNameText = this.add
      .text(0, 0, 'BASE CAMP', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#63e6ff',
        fontStyle: 'bold',
      })
      .setDepth(22);

    this.campLabelTexts = CAMPS.map((c) =>
      this.add
        .text(0, 0, c.shortName, {
          fontFamily: FONT_DISPLAY,
          fontSize: '11px',
          color: '#9ec8dc',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0)
        .setDepth(22),
    );

    this.mountaineerSprite = this.add.image(0, 0, 'mountaineer').setDepth(24);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: FONT_MONO,
        fontSize: '15px',
        color: '#ffd670',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5)
      .setDepth(22);

    this.muteBtnBg = this.add
      .rectangle(0, 0, 44, 36, 0x0d2238, 0.88)
      .setStrokeStyle(1.5, 0x3ec8e8, 0.75)
      .setDepth(22)
      .setInteractive({ useHandCursor: true });

    this.muteBtnText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: '#8cf2ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(23);

    this.muteBtnBg.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      const muted = this.sfx.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
      this.muteBtnText.setColor(muted ? '#ff8b7b' : '#8cf2ff');
    });

    this.weatherPillBg = this.add.graphics().setDepth(20);
    this.weatherPillText = this.add
      .text(0, 0, 'CLEAR SKIES • AMBIENT O2 108 mmHg', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: '#bceeff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(22);
  }

  private buildLeftTelemetry(): void {
    this.leftPanelGfx = this.add.graphics().setDepth(20);

    this.spo2LabelText = this.add
      .text(0, 0, 'BLOOD O2 (SpO2)', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#88d8ee',
        fontStyle: 'bold',
      })
      .setDepth(22);

    this.spo2ValueText = this.add
      .text(0, 0, '95%', {
        fontFamily: FONT_MONO,
        fontSize: '20px',
        color: '#4ef3ff',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setDepth(22);

    this.co2LabelText = this.add
      .text(0, 0, 'CO2 BUILDUP', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#f2be85',
        fontStyle: 'bold',
      })
      .setDepth(22);

    this.co2ValueText = this.add
      .text(0, 0, '14%', {
        fontFamily: FONT_MONO,
        fontSize: '20px',
        color: '#ffaa4f',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setDepth(22);

    this.pressLabelText = this.add
      .text(0, 0, 'LUNG PRESSURE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#9ecae0',
        fontStyle: 'bold',
      })
      .setDepth(22);

    this.pressValueText = this.add
      .text(0, 0, '0.0 mmHg', {
        fontFamily: FONT_MONO,
        fontSize: '14px',
        color: '#e5f8ff',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setDepth(22);

    this.gradLabelText = this.add
      .text(0, 0, 'ALVEOLAR GAS', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#9ecae0',
        fontStyle: 'bold',
      })
      .setDepth(22);

    this.gradValueText = this.add
      .text(0, 0, 'O2 96  CO2 36', {
        fontFamily: FONT_MONO,
        fontSize: '13px',
        color: '#d4f4ff',
      })
      .setDepth(22);

    this.rhythmBadgeText = this.add
      .text(0, 0, 'RHYTHM SYNC x0', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: '#6ff7ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(22);
  }

  private buildCenterLabels(): void {
    this.airwayLabel = this.add
      .text(0, 0, 'BRONCHIOLE AIRWAY', {
        fontFamily: FONT_DISPLAY,
        fontSize: '11px',
        color: '#8ad9ec',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.capillaryLabel = this.add
      .text(0, 0, 'CAPILLARY GAS EXCHANGE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '11px',
        color: '#ff96a8',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.diaphragmLabel = this.add
      .text(0, 0, 'DIAPHRAGM', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#7fefff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.footerHintText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: '#b2dced',
      })
      .setOrigin(0.5)
      .setDepth(22);
  }

  private buildRightControls(): void {
    this.rightPanelGfx = this.add.graphics().setDepth(20);

    // 1. Diaphragm Hold Button
    this.diaphBtnZone = this.add.zone(0, 0, 160, 80).setInteractive({ useHandCursor: true }).setDepth(25);
    this.diaphBtnText = this.add
      .text(0, 0, 'HOLD: INHALE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        color: '#e8fcff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(23);
    this.diaphSubText = this.add
      .text(0, 0, 'CONTRACT DIAPHRAGM', {
        fontFamily: FONT_DISPLAY,
        fontSize: '11px',
        color: '#7ee8ff',
      })
      .setOrigin(0.5)
      .setDepth(23);

    this.diaphBtnZone.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      this.pointerHoldingDiaphragm = true;
      this.sim.setDiaphragm(true);
    });
    this.diaphBtnZone.on('pointerup', () => {
      this.pointerHoldingDiaphragm = false;
      this.sim.setDiaphragm(false);
    });
    this.diaphBtnZone.on('pointerout', () => {
      if (this.pointerHoldingDiaphragm) {
        this.pointerHoldingDiaphragm = false;
        this.sim.setDiaphragm(false);
      }
    });

    // 2. Capillary Blood Flow Control
    this.flowTitleText = this.add
      .text(0, 0, 'CAPILLARY FLOW', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#ff9fae',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.flowValText = this.add
      .text(0, 0, '0.85x', {
        fontFamily: FONT_MONO,
        fontSize: '14px',
        color: '#ffe3e8',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.flowMinusZone = this.add.zone(0, 0, 46, 44).setInteractive({ useHandCursor: true }).setDepth(25);
    this.flowPlusZone = this.add.zone(0, 0, 46, 44).setInteractive({ useHandCursor: true }).setDepth(25);
    this.flowMinusText = this.add
      .text(0, 0, '−', { fontFamily: FONT_DISPLAY, fontSize: '24px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(23);
    this.flowPlusText = this.add
      .text(0, 0, '+', { fontFamily: FONT_DISPLAY, fontSize: '24px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(23);

    this.flowMinusZone.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      this.sim.adjustFlow(-0.12);
      this.sfx.playFlowTick((this.sim.state.capillaryFlow - 0.3) / 1.2);
    });
    this.flowPlusZone.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      this.sim.adjustFlow(0.12);
      this.sfx.playFlowTick((this.sim.state.capillaryFlow - 0.3) / 1.2);
    });

    // 3. Pressure Valve Control
    this.valveBtnZone = this.add.zone(0, 0, 160, 76).setInteractive({ useHandCursor: true }).setDepth(25);
    this.valveSprite = this.add.image(0, 0, 'pressure_valve').setDepth(23);
    this.valveTitleText = this.add
      .text(0, 0, 'PRESSURE VALVE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: '#e6fbff',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5)
      .setDepth(23);
    this.valveStatusText = this.add
      .text(0, 0, 'READY [V]', {
        fontFamily: FONT_MONO,
        fontSize: '12px',
        color: '#5cf2ff',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5)
      .setDepth(23);

    this.valveBtnZone.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      this.sim.triggerPressureValve();
    });

    // 4. Membrane Efficiency & Molecule Legend
    this.membraneText = this.add
      .text(0, 0, 'MEMBRANE AREA: 100%', {
        fontFamily: FONT_MONO,
        fontSize: '11px',
        color: '#8ee8ff',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.legendO2Text = this.add
      .text(0, 0, '● O2  Inhale -> Blood', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#5cf2ff',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0)
      .setDepth(22);

    this.legendCO2Text = this.add
      .text(0, 0, '● CO2  Blood -> Exhale', {
        fontFamily: FONT_DISPLAY,
        fontSize: '12px',
        color: '#ffa94d',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0)
      .setDepth(22);
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(50);

    const scrim = this.add.rectangle(0, 0, 2400, 1600, 0x040b16, 0.64).setInteractive();
    const card = this.add
      .rectangle(0, 0, 560, 390, 0x09192b, 0.94)
      .setStrokeStyle(2, 0x42e0ff, 0.85);

    const badge = this.add.image(0, -138, 'camp_badge').setDisplaySize(74, 74);

    const title = this.add
      .text(0, -72, 'MOUNTAIN AIR RHYTHM', {
        fontFamily: FONT_DISPLAY,
        fontSize: '34px',
        color: '#effcff',
        fontStyle: 'bold',
        stroke: '#041222',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(0, -34, 'Guide your Himalayan climber to 8,848m by balancing breathing & blood flow', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        color: '#8ee6ff',
        align: 'center',
        wordWrap: { width: 500 },
      })
      .setOrigin(0.5);

    const rules = [
      '• HOLD SPACE / DIAPHRAGM to inhale O2, RELEASE to exhale CO2',
      '• TUNE BLOOD FLOW (←/→) so red blood cells absorb O2 along the gradient',
      '• CLICK FOGGY CO2 BUBBLES to clear pockets & toggle PRESSURE VALVE (V) in storms',
    ].join('\n');

    const rulesText = this.add
      .text(0, 38, rules, {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        color: '#d4eef8',
        lineSpacing: 8,
        align: 'left',
        wordWrap: { width: 486 },
      })
      .setOrigin(0.5);

    const startBtn = this.add
      .rectangle(0, 134, 260, 54, 0x0fa3c4, 1)
      .setStrokeStyle(2, 0x8ef7ff, 1)
      .setInteractive({ useHandCursor: true });

    const startText = this.add
      .text(0, 134, 'START EXPEDITION', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        color: '#031521',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    startBtn.on('pointerover', () => startBtn.setFillStyle(0x28c6e8, 1));
    startBtn.on('pointerout', () => startBtn.setFillStyle(0x0fa3c4, 1));
    startBtn.on('pointerdown', () => {
      this.startExpedition();
    });

    this.titleContainer.add([scrim, card, badge, title, subtitle, rulesText, startBtn, startText]);
  }

  private buildEndOverlay(): void {
    this.endContainer = this.add.container(0, 0).setDepth(55).setVisible(false);

    const scrim = this.add.rectangle(0, 0, 2400, 1600, 0x040b16, 0.72).setInteractive();
    const card = this.add
      .rectangle(0, 0, 520, 360, 0x09192b, 0.95)
      .setStrokeStyle(2, 0x42e0ff, 0.85);

    this.endBadgeSprite = this.add.image(0, -124, 'camp_badge').setDisplaySize(70, 70);

    this.endTitleText = this.add
      .text(0, -64, 'SUMMIT REACHED!', {
        fontFamily: FONT_DISPLAY,
        fontSize: '32px',
        color: '#ffd670',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.endSubtitleText = this.add
      .text(0, -28, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        color: '#9ee8ff',
        align: 'center',
        wordWrap: { width: 460 },
      })
      .setOrigin(0.5);

    this.endStatsText = this.add
      .text(0, 32, '', {
        fontFamily: FONT_MONO,
        fontSize: '14px',
        color: '#e5f8ff',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    this.endTipText = this.add
      .text(0, 82, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: '#ffbe70',
        align: 'center',
        wordWrap: { width: 450 },
      })
      .setOrigin(0.5);

    const retryBtn = this.add
      .rectangle(0, 130, 230, 50, 0x0fa3c4, 1)
      .setStrokeStyle(2, 0x8ef7ff, 1)
      .setInteractive({ useHandCursor: true });

    this.endBtnText = this.add
      .text(0, 130, 'PLAY AGAIN', {
        fontFamily: FONT_DISPLAY,
        fontSize: '19px',
        color: '#031521',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    retryBtn.on('pointerover', () => retryBtn.setFillStyle(0x28c6e8, 1));
    retryBtn.on('pointerout', () => retryBtn.setFillStyle(0x0fa3c4, 1));
    retryBtn.on('pointerdown', () => {
      this.restartExpedition();
    });

    this.endContainer.add([
      scrim,
      card,
      this.endBadgeSprite,
      this.endTitleText,
      this.endSubtitleText,
      this.endStatsText,
      this.endTipText,
      retryBtn,
      this.endBtnText,
    ]);
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyUp = kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
      this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyLeft = kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
      this.keyRight = kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
      this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyV = kb.addKey(Phaser.Input.Keyboard.KeyCodes.V);
      this.keyE = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.keyEnter = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyM = kb.addKey(Phaser.Input.Keyboard.KeyCodes.M);
      this.keyR = kb.addKey(Phaser.Input.Keyboard.KeyCodes.R);

      this.keyV.on('down', () => {
        if (this.sim.state.screen === 'playing') {
          this.sfx.unlockAndStartBgm();
          this.sim.triggerPressureValve();
        }
      });
      this.keyE.on('down', () => {
        if (this.sim.state.screen === 'playing') {
          this.sfx.unlockAndStartBgm();
          this.sim.popNearestBubble();
        }
      });
      this.keyM.on('down', () => {
        const muted = this.sfx.toggleMute();
        this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
        this.muteBtnText.setColor(muted ? '#ff8b7b' : '#8cf2ff');
      });
      this.keyR.on('down', () => {
        if (this.sim.state.screen === 'victory' || this.sim.state.screen === 'gameover') {
          this.restartExpedition();
        }
      });
      this.keyEnter.on('down', () => {
        if (this.sim.state.screen === 'title') {
          this.startExpedition();
        } else if (this.sim.state.screen === 'victory' || this.sim.state.screen === 'gameover') {
          this.restartExpedition();
        } else if (this.sim.state.screen === 'playing') {
          this.sim.popNearestBubble();
        }
      });
      this.keySpace.on('down', () => {
        if (this.sim.state.screen === 'title') {
          this.startExpedition();
        }
      });
    }

    // Pointer click/tap anywhere in the alveolar chamber pops trapped CO2 bubbles!
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.sfx.unlockAndStartBgm();
      if (this.sim.state.screen !== 'playing') return;

      // Check trapped CO2 bubbles first
      for (const b of this.sim.state.bubbles) {
        if (b.popped) continue;
        const pos = this.normAlveolusToScreen(b.nx, b.ny);
        const hitR = Math.max(30, b.radius + 14);
        const dx = pointer.x - pos.x;
        const dy = pointer.y - pos.y;
        if (dx * dx + dy * dy <= hitR * hitR) {
          this.sim.popBubbleById(b.id);
          return;
        }
      }
    });
  }

  public startExpedition(): void {
    this.sfx.unlockAndStartBgm();
    this.sim.reset(true);
    this.syncOverlayVisibility();
    this.sfx.playCampChime();
  }

  public restartExpedition(): void {
    this.sfx.unlockAndStartBgm();
    this.sim.reset(true);
    this.syncOverlayVisibility();
    this.sfx.playCampChime();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  private syncOverlayVisibility(): void {
    const scr = this.sim.state.screen;
    this.titleContainer.setVisible(scr === 'title');
    this.endContainer.setVisible(scr === 'victory' || scr === 'gameover');
  }

  private showEndOverlay(victory: boolean): void {
    const s = this.sim.state;
    this.syncOverlayVisibility();
    if (victory) {
      this.endTitleText.setText('SUMMIT REACHED — 8,848m!');
      this.endTitleText.setColor('#ffd670');
      this.endSubtitleText.setText('Masterful respiratory pacing conquered the Himalayan peak!');
      this.endTipText.setText(`High Score: ${Math.round(s.highScore)}`);
      this.endBtnText.setText('CLIMB AGAIN');
    } else {
      this.endTitleText.setText('ALTITUDE SICKNESS');
      this.endTitleText.setColor('#ff6b7a');
      const reasonText =
        s.lossReason === 'hypoxia'
          ? 'Blood O2 saturation (SpO2) dropped critically low.'
          : 'Carbon dioxide (CO2) built up to toxic levels in the blood.';
      this.endSubtitleText.setText(reasonText);
      const tipText =
        s.lossReason === 'hypoxia'
          ? 'Tip: Hold Diaphragm deeply to draw O2 in & keep Blood Flow near the optimal marker.'
          : 'Tip: Release Diaphragm fully to exhale CO2, pop foggy CO2 bubbles, and use the Pressure Valve!';
      this.endTipText.setText(tipText);
      this.endBtnText.setText('TRY AGAIN');
    }

    const mins = Math.floor(s.time / 60);
    const secs = Math.floor(s.time % 60)
      .toString()
      .padStart(2, '0');
    this.endStatsText.setText(
      `ALTITUDE: ${Math.round(s.altitude)}m   •   TIME: ${mins}:${secs}\nSCORE: ${Math.round(s.score)}   •   AVG SpO2: ${Math.round(s.peakSpO2Avg)}%   •   CO2 CLEARED: ${s.bubblesPopped}`,
    );
  }

  private layoutScene(w: number, h: number): void {
    const compact = w < 900 || h < 460;
    const pad = compact ? 10 : 16;
    const topBarH = compact ? 52 : 66;

    const sideW = clamp(Math.round(w * (compact ? 0.24 : 0.215)), compact ? 168 : 210, 265);
    const leftX = pad;
    const rightX = w - pad - sideW;

    const centerLeft = leftX + sideW + pad;
    const centerRight = rightX - pad;
    const centerW = Math.max(180, centerRight - centerLeft);
    const chamberCx = centerLeft + centerW * 0.5;
    const availH = h - topBarH - (compact ? 56 : 74);
    const chamberCy = topBarH + (compact ? 38 : 48) + availH * 0.43;
    const sacRadius = clamp(Math.min(centerW * 0.34, availH * 0.28), 64, 152);
    const capY = chamberCy + sacRadius * 1.06;
    const diaphragmY = Math.min(h - (compact ? 26 : 42), capY + (compact ? 42 : 62));

    this.L = {
      w,
      h,
      compact,
      topBarH,
      leftX,
      leftW: sideW,
      rightX,
      rightW: sideW,
      chamberCx,
      chamberCy,
      sacRadius,
      capY,
      diaphragmY,
    };

    // Background cover fit
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
    this.bgDim.setPosition(0, 0).setSize(w, h);

    // Top HUD positioning
    const badgeSize = compact ? 36 : 46;
    this.campBadgeSprite.setPosition(pad + badgeSize * 0.5 + 4, topBarH * 0.5).setDisplaySize(badgeSize, badgeSize);
    this.altText
      .setPosition(pad + badgeSize + 12, compact ? 8 : 11)
      .setFontSize(compact ? '16px' : '21px');
    this.campNameText
      .setPosition(pad + badgeSize + 12, compact ? 29 : 37)
      .setFontSize(compact ? '11px' : '12px');

    this.muteBtnBg.setPosition(w - pad - 24, topBarH * 0.5).setSize(44, compact ? 34 : 38);
    this.muteBtnText.setPosition(w - pad - 24, topBarH * 0.5);
    this.scoreText
      .setPosition(w - pad - 56, topBarH * 0.5)
      .setFontSize(compact ? '13px' : '16px');

    // Camp labels along top progress rail
    const trackStart = pad + (compact ? 148 : 196);
    const trackEnd = w - pad - (compact ? 156 : 210);
    const trackY = compact ? 22 : 28;
    for (let i = 0; i < CAMPS.length; i++) {
      const t = (CAMPS[i].altitude - START_ALTITUDE) / (SUMMIT_ALTITUDE - START_ALTITUDE);
      const x = trackStart + t * Math.max(80, trackEnd - trackStart);
      this.campLabelTexts[i].setPosition(x, trackY + (compact ? 12 : 15)).setFontSize(compact ? '10px' : '11px');
    }

    // Weather pill
    this.weatherPillText
      .setPosition(w * 0.5, topBarH + (compact ? 16 : 22))
      .setFontSize(compact ? '11px' : '13px');

    // Left Telemetry Panel layout
    const panelTop = topBarH + (compact ? 34 : 44);
    const panelH = h - panelTop - (compact ? 16 : 28);
    const lx = leftX + 12;
    const lRight = leftX + sideW - 12;
    const rowGap = panelH / 4.2;

    this.spo2LabelText.setPosition(lx, panelTop + 12).setFontSize(compact ? '11px' : '12px');
    this.spo2ValueText.setPosition(lRight, panelTop + 6).setFontSize(compact ? '17px' : '21px');

    this.co2LabelText.setPosition(lx, panelTop + 12 + rowGap).setFontSize(compact ? '11px' : '12px');
    this.co2ValueText.setPosition(lRight, panelTop + 6 + rowGap).setFontSize(compact ? '17px' : '21px');

    this.pressLabelText.setPosition(lx, panelTop + 12 + rowGap * 2).setFontSize(compact ? '11px' : '12px');
    this.pressValueText.setPosition(lRight, panelTop + 10 + rowGap * 2).setFontSize(compact ? '12px' : '14px');

    this.gradLabelText.setPosition(lx, panelTop + 10 + rowGap * 3).setFontSize(compact ? '11px' : '12px');
    this.gradValueText.setPosition(lx, panelTop + 28 + rowGap * 3).setFontSize(compact ? '11px' : '13px');

    this.rhythmBadgeText
      .setPosition(leftX + sideW * 0.5, panelTop + panelH - (compact ? 14 : 20))
      .setFontSize(compact ? '11px' : '13px');

    // Right Control Deck layout
    const rCx = rightX + sideW * 0.5;
    const diaphH = compact ? 64 : 84;
    const diaphY = panelTop + diaphH * 0.5 + 8;
    this.diaphBtnZone.setPosition(rCx, diaphY).setSize(sideW - 18, diaphH);
    this.diaphBtnText.setPosition(rCx, diaphY - (compact ? 8 : 11)).setFontSize(compact ? '14px' : '17px');
    this.diaphSubText.setPosition(rCx, diaphY + (compact ? 11 : 14)).setFontSize(compact ? '10px' : '11px');

    const flowTop = panelTop + diaphH + (compact ? 18 : 26);
    const flowH = compact ? 84 : 112;
    this.flowTitleText.setPosition(rCx, flowTop + 6).setFontSize(compact ? '11px' : '12px');
    this.flowValText.setPosition(rCx, flowTop + (compact ? 22 : 26)).setFontSize(compact ? '13px' : '15px');
    const btnY = flowTop + flowH - (compact ? 24 : 30);
    const btnW = Math.max(44, Math.round((sideW - 36) * 0.42));
    this.flowMinusZone.setPosition(rightX + 12 + btnW * 0.5, btnY).setSize(btnW, 40);
    this.flowPlusZone.setPosition(rightX + sideW - 12 - btnW * 0.5, btnY).setSize(btnW, 40);
    this.flowMinusText.setPosition(rightX + 12 + btnW * 0.5, btnY);
    this.flowPlusText.setPosition(rightX + sideW - 12 - btnW * 0.5, btnY);

    const valveTop = flowTop + flowH + (compact ? 12 : 18);
    const valveH = Math.min(compact ? 64 : 82, panelTop + panelH - valveTop - 8);
    const valveCy = valveTop + valveH * 0.5;
    this.valveBtnZone.setPosition(rCx, valveCy).setSize(sideW - 18, Math.max(48, valveH));
    const vIconSize = compact ? 38 : 48;
    this.valveSprite.setPosition(rightX + 14 + vIconSize * 0.5, valveCy).setDisplaySize(vIconSize, vIconSize);
    this.valveTitleText
      .setPosition(rightX + 20 + vIconSize, valveCy - 9)
      .setFontSize(compact ? '11px' : '13px');
    this.valveStatusText
      .setPosition(rightX + 20 + vIconSize, valveCy + 10)
      .setFontSize(compact ? '11px' : '12px');

    // 4. Membrane Efficiency & Molecule Legend (shown when vertical room permits)
    const legendTop = valveTop + valveH + (compact ? 10 : 18);
    const hasLegendRoom = panelTop + panelH - legendTop >= 58;
    this.membraneText
      .setPosition(rCx, legendTop)
      .setFontSize(compact ? '10px' : '11px')
      .setVisible(hasLegendRoom);
    this.legendO2Text
      .setPosition(rightX + 16, legendTop + (compact ? 18 : 24))
      .setFontSize(compact ? '11px' : '12px')
      .setVisible(hasLegendRoom);
    this.legendCO2Text
      .setPosition(rightX + 16, legendTop + (compact ? 36 : 46))
      .setFontSize(compact ? '11px' : '12px')
      .setVisible(hasLegendRoom);

    // Center micro-labels
    this.airwayLabel.setPosition(chamberCx, chamberCy - sacRadius * 1.4);
    this.capillaryLabel.setPosition(chamberCx, capY + (compact ? 20 : 25));
    this.diaphragmLabel.setPosition(chamberCx, diaphragmY + (compact ? 14 : 18));

    const hint = this.isCoarsePointer
      ? 'HOLD DIAPHRAGM to breathe  •  TAP CO2 bubbles  •  TUNE BLOOD FLOW'
      : 'SPACE / ↑ : Hold to Inhale  •  ← / → : Blood Flow  •  V : Pressure Valve  •  CLICK : Pop CO2';
    this.footerHintText
      .setText(hint)
      .setPosition(w * 0.5, h - (compact ? 10 : 14))
      .setFontSize(compact ? '11px' : '13px')
      .setVisible(h > 360);

    // Overlays centered & scaled smoothly for compact screens
    const overlayScale = Math.min(1, (w - 32) / 580, (h - 24) / 410);
    this.titleContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);
    this.endContainer.setPosition(w * 0.5, h * 0.5).setScale(overlayScale);
  }

  private normAlveolusToScreen(nx: number, ny: number): { x: number; y: number } {
    const scale = 0.86 + this.sim.state.lungVolume * 0.28;
    const r = this.L.sacRadius * scale;
    return {
      x: this.L.chamberCx + nx * r,
      y: this.L.chamberCy + ny * r * 0.85,
    };
  }

  private getCapillaryPoint(t: number): { x: number; y: number; nx: number; ny: number } {
    const span = this.L.sacRadius * 1.65;
    const x = lerp(this.L.chamberCx - span, this.L.chamberCx + span, t);
    // Gentle cradle curve wrapping below the alveolus
    const curve = Math.sin(t * Math.PI);
    const y = this.L.capY - curve * (this.L.sacRadius * 0.24);
    return { x, y, nx: 0, ny: 1 };
  }

  private spawnPopup(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        color,
        fontStyle: 'bold',
        stroke: '#040d1a',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(35);
    this.popups.push({ text: txt, vy: -34, life: 1.15, maxLife: 1.15 });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        radius: 2.5 + Math.random() * 3,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  }

  public stepSimulation(dt: number): void {
    this.sim.step(dt);
    this.updateEffects(dt);
    this.renderAll();
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);

    this.pollContinuousInputs(dt);
    this.sim.step(dt);
    this.updateEffects(dt);
    this.renderAll();
  }

  private pollContinuousInputs(dt: number): void {
    if (this.sim.state.screen !== 'playing') return;

    // Keyboard + pointer diaphragm
    let holdDiaphragm = this.pointerHoldingDiaphragm;
    if (this.keySpace?.isDown || this.keyUp?.isDown || this.keyW?.isDown) {
      holdDiaphragm = true;
    }

    // Keyboard capillary flow
    let flowDir = 0;
    if (this.keyLeft?.isDown || this.keyA?.isDown) flowDir -= 1;
    if (this.keyRight?.isDown || this.keyD?.isDown) flowDir += 1;

    // Hardware Gamepad support
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed) holdDiaphragm = true;
      const axisX = pad.axes[0] ?? 0;
      if (axisX < -0.25 || pad.buttons[14]?.pressed) flowDir -= 1;
      if (axisX > 0.25 || pad.buttons[15]?.pressed) flowDir += 1;
      const valvePressed = Boolean(pad.buttons[2]?.pressed || pad.buttons[5]?.pressed);
      if (valvePressed && !this.gamepadPrevValve) {
        this.sim.triggerPressureValve();
      }
      this.gamepadPrevValve = valvePressed;
      const popPressed = Boolean(pad.buttons[1]?.pressed);
      if (popPressed && !this.gamepadPrevPop) {
        this.sim.popNearestBubble();
      }
      this.gamepadPrevPop = popPressed;
    }

    this.sim.setDiaphragm(holdDiaphragm);

    if (flowDir !== 0) {
      this.sim.adjustFlow(flowDir * 0.72 * dt);
      this.flowTickCooldown -= dt;
      if (this.flowTickCooldown <= 0) {
        this.flowTickCooldown = 0.14;
        this.sfx.playFlowTick((this.sim.state.capillaryFlow - 0.3) / 1.2);
      }
    }
  }

  private updateEffects(dt: number): void {
    // Floating popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.text.y += p.vy * dt;
      p.text.setAlpha(clamp(p.life / p.maxLife, 0, 1));
      if (p.life <= 0) {
        p.text.destroy();
        this.popups.splice(i, 1);
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Weather flakes
    const s = this.sim.state;
    const speedMult =
      s.weather === 'blizzard' ? 2.8 : s.weather === 'wind_gust' ? 3.4 : s.weather === 'rockslide' ? 1.8 : 0.45;
    for (const f of this.flakes) {
      f.x += f.vx * speedMult * dt;
      f.y += f.vy * (s.weather === 'wind_gust' ? 0.4 : speedMult * 0.65) * dt;
      if (f.x < -0.05) f.x += 1.1;
      if (f.y > 1.05) {
        f.y = -0.05;
        f.x = Math.random() * 1.1;
      }
    }

    // Valve wheel animation
    if (s.valveActiveTimer > 0) {
      this.valveSpinAngle += dt * 4.5;
    } else {
      this.valveSpinAngle = lerp(this.valveSpinAngle, 0, dt * 3);
    }

    // Subtle rockslide camera tremor
    if (s.weather === 'rockslide' && s.screen === 'playing') {
      this.shakeTimer = Math.max(this.shakeTimer, 0.15);
      this.shakeMag = 2.5 * s.weatherIntensity;
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const ox = (Math.random() - 0.5) * this.shakeMag * 2;
      const oy = (Math.random() - 0.5) * this.shakeMag * 2;
      this.cameras.main.setScroll(ox, oy);
    } else {
      this.cameras.main.setScroll(0, 0);
    }
  }

  private renderAll(): void {
    this.renderTopHud();
    this.renderCenterChamber();
    this.renderEntities();
    this.renderLeftTelemetry();
    this.renderRightControls();
    this.renderWeatherAndVignette();
  }

  private renderTopHud(): void {
    const s = this.sim.state;
    const { w, topBarH, compact } = this.L;
    const pad = compact ? 10 : 16;

    const g = this.topHudGfx;
    g.clear();

    // Header plate
    g.fillStyle(0x071526, 0.86);
    g.fillRect(0, 0, w, topBarH);
    g.lineStyle(1.5, 0x2fb9dc, 0.45);
    g.lineBetween(0, topBarH, w, topBarH);

    // Elevation text
    this.altText.setText(`${Math.round(s.altitude).toLocaleString()}m`);
    this.campNameText.setText(CAMPS[s.campIndex].name.toUpperCase());
    this.scoreText.setText(`SCORE ${Math.round(s.score)}`);

    // Climb progress rail
    const trackStart = pad + (compact ? 148 : 196);
    const trackEnd = w - pad - (compact ? 156 : 210);
    const trackW = Math.max(80, trackEnd - trackStart);
    const trackY = compact ? 22 : 28;
    const prog = this.sim.getAltitudeProgress();

    g.fillStyle(0x132c45, 0.95);
    g.fillRoundedRect(trackStart, trackY - 4, trackW, 8, 4);

    // Cyan progress fill
    g.fillStyle(0x38e8ff, 0.95);
    g.fillRoundedRect(trackStart, trackY - 4, Math.max(6, trackW * prog), 8, 4);

    // Camp milestone markers
    for (let i = 0; i < CAMPS.length; i++) {
      const t = (CAMPS[i].altitude - START_ALTITUDE) / (SUMMIT_ALTITUDE - START_ALTITUDE);
      const mx = trackStart + t * trackW;
      const reached = s.altitude >= CAMPS[i].altitude;
      g.fillStyle(reached ? 0xffd166 : 0x284e6e, 1);
      g.fillCircle(mx, trackY, reached ? 5.5 : 4);
      g.lineStyle(1.5, reached ? 0xfff3c4 : 0x5aa6c9, 1);
      g.strokeCircle(mx, trackY, reached ? 5.5 : 4);
      this.campLabelTexts[i].setColor(reached ? '#ffe082' : '#7ea8bf');
    }

    // Mountaineer sprite climbing along rail
    const climberX = trackStart + prog * trackW;
    const bob = s.screen === 'playing' ? Math.sin(s.time * 7) * 1.5 : 0;
    const mSize = compact ? 24 : 32;
    this.mountaineerSprite
      .setPosition(climberX, trackY - (compact ? 4 : 6) + bob)
      .setDisplaySize(mSize, mSize);

    // Weather Alert Pill
    const wg = this.weatherPillBg;
    wg.clear();
    const isHazard = s.weather !== 'clear';
    const ambientO2 = Math.round(this.sim.getAmbientO2());
    const pillStr = isHazard
      ? `⚠ ${s.weatherLabel} (${Math.ceil(s.weatherTimer)}s)`
      : `CLEAR SKIES  •  AMBIENT O2 ${ambientO2} mmHg`;
    this.weatherPillText.setText(pillStr);
    this.weatherPillText.setColor(isHazard ? '#ffd685' : '#bceeff');

    const pillW = Math.min(w - 40, this.weatherPillText.width + 28);
    const pillH = compact ? 22 : 26;
    const pillY = topBarH + (compact ? 16 : 22);
    wg.fillStyle(isHazard ? 0x4a1d10 : 0x091d33, isHazard ? 0.92 : 0.82);
    wg.fillRoundedRect(w * 0.5 - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, 12);
    wg.lineStyle(1.5, isHazard ? 0xff9e3d : 0x36bfe0, isHazard ? 0.95 : 0.5);
    wg.strokeRoundedRect(w * 0.5 - pillW * 0.5, pillY - pillH * 0.5, pillW, pillH, 12);
  }

  private renderCenterChamber(): void {
    const s = this.sim.state;
    const { chamberCx, chamberCy, sacRadius, capY, diaphragmY } = this.L;
    const g = this.chamberGfx;
    g.clear();

    const expand = 0.86 + s.lungVolume * 0.28;
    const dynR = sacRadius * expand;

    // Outer atmospheric breathing glow halo
    const glowAlpha = 0.12 + (s.spO2 / 100) * 0.14;
    g.fillStyle(s.valveActiveTimer > 0 ? 0x4ef3ff : 0x1ea8c9, glowAlpha);
    g.fillCircle(chamberCx, chamberCy, dynR * 1.18);

    // Bronchiole airflow indicator chevrons above alveolus
    const arrowCount = 3;
    for (let i = 0; i < arrowCount; i++) {
      const phase = ((s.time * 2.2 + i / arrowCount) % 1);
      const inhaling = s.airflow >= -0.02;
      const ay = inhaling
        ? lerp(chamberCy - sacRadius * 1.24, chamberCy - dynR * 0.82, phase)
        : lerp(chamberCy - dynR * 0.82, chamberCy - sacRadius * 1.24, phase);
      const alpha = Math.min(1, Math.abs(s.airflow) * 2.5 + 0.18) * (1 - Math.abs(phase - 0.5) * 1.5);
      g.lineStyle(2.5, inhaling ? 0x4cf2ff : 0xffa64d, clamp(alpha, 0.08, 0.95));
      const dir = inhaling ? 1 : -1;
      g.beginPath();
      g.moveTo(chamberCx - 10, ay - 5 * dir);
      g.lineTo(chamberCx, ay + 4 * dir);
      g.lineTo(chamberCx + 10, ay - 5 * dir);
      g.strokePath();
    }

    // Position & scale the generated Alveolus cutaway sprite
    const targetDisplay = dynR * 2.15;
    this.alveolusSprite.setPosition(chamberCx, chamberCy - dynR * 0.08).setDisplaySize(targetDisplay, targetDisplay);

    // Thin moist alveolar-capillary exchange membrane glow arc
    g.lineStyle(4, s.valveActiveTimer > 0 ? 0x7affff : 0x3ef0ff, 0.45 + s.membraneEfficiency * 0.4);
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = 0.2 + (i / 24) * 0.6;
      const p = this.getCapillaryPoint(t);
      const my = p.y - 18;
      if (i === 0) g.moveTo(p.x, my);
      else g.lineTo(p.x, my);
    }
    g.strokePath();

    // Wrapping Capillary Blood Vessel (sleek translucent crimson tube)
    const tubeRadius = this.L.compact ? 14 : 18;
    // Outer wall
    g.lineStyle(tubeRadius * 2 + 5, 0x451224, 0.92);
    g.beginPath();
    for (let i = 0; i <= 32; i++) {
      const p = this.getCapillaryPoint(i / 32);
      if (i === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.strokePath();

    // Inner plasma lumen
    g.lineStyle(tubeRadius * 2 - 2, 0x7a1c35, 0.82);
    g.beginPath();
    for (let i = 0; i <= 32; i++) {
      const p = this.getCapillaryPoint(i / 32);
      if (i === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.strokePath();

    // Highlight rim
    g.lineStyle(1.5, 0xff758f, 0.45);
    g.beginPath();
    for (let i = 0; i <= 32; i++) {
      const p = this.getCapillaryPoint(i / 32);
      if (i === 0) g.moveTo(p.x, p.y - tubeRadius + 2);
      else g.lineTo(p.x, p.y - tubeRadius + 2);
    }
    g.strokePath();

    // Animated Diaphragm Muscle Arch underneath capillary
    // Contracts downward (flattens) when inhaling, domes upward when relaxed
    const dSpan = sacRadius * 1.45;
    const domeHeight = lerp(24, 2, (s.lungVolume - 0.2) / 0.8);
    const dShift = lerp(-8, 12, (s.lungVolume - 0.2) / 0.8);
    const baseY = diaphragmY + dShift;

    g.lineStyle(12, s.diaphragmContracted ? 0x1bb8d8 : 0x5c3650, 0.45);
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = lerp(chamberCx - dSpan, chamberCx + dSpan, u);
      const y = baseY - Math.sin(u * Math.PI) * domeHeight;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokePath();

    g.lineStyle(5, s.diaphragmContracted ? 0x61f4ff : 0xd9738c, 0.95);
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const x = lerp(chamberCx - dSpan, chamberCx + dSpan, u);
      const y = baseY - Math.sin(u * Math.PI) * domeHeight;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokePath();

    this.diaphragmLabel.setY(baseY + (this.L.compact ? 14 : 18));
    this.diaphragmLabel.setColor(s.diaphragmContracted ? '#75f6ff' : '#f29eb3');
    this.diaphragmLabel.setText(s.diaphragmContracted ? 'DIAPHRAGM CONTRACTED (INHALE)' : 'DIAPHRAGM RELAXED (EXHALE)');
  }

  private renderEntities(): void {
    const s = this.sim.state;
    const g = this.entityGfx;
    g.clear();

    // 1. Red Blood Cells flowing in capillary
    const rbcRx = this.L.compact ? 9 : 11.5;
    const rbcRy = this.L.compact ? 5.5 : 7;
    for (const rbc of s.rbcs) {
      const p = this.getCapillaryPoint(rbc.t);
      const yOff = rbc.laneOffset * (this.L.compact ? 12 : 15);
      // Color interpolates from venous dark crimson (#7d1e38) to bright oxygenated arterial scarlet (#ff3858)
      const r = Math.round(lerp(130, 255, rbc.o2Load));
      const gr = Math.round(lerp(28, 62, rbc.o2Load));
      const b = Math.round(lerp(56, 94, rbc.o2Load));
      const col = (r << 16) | (gr << 8) | b;

      g.fillStyle(col, 0.96);
      g.fillEllipse(p.x, p.y + yOff, rbcRx * 2, rbcRy * 2);
      // Biconcave center dimple
      g.fillStyle(0x3b0a18, 0.45);
      g.fillEllipse(p.x, p.y + yOff, rbcRx * 0.9, rbcRy * 0.8);
      // Subtle cyan rim when highly oxygenated
      if (rbc.o2Load > 0.72) {
        g.lineStyle(1.5, 0x62f4ff, (rbc.o2Load - 0.7) * 2);
        g.strokeEllipse(p.x, p.y + yOff, rbcRx * 2, rbcRy * 2);
      }
    }

    // 2. Crisp O2 (cyan) and CO2 (amber) molecule dots
    for (const m of s.molecules) {
      let sx = 0;
      let sy = 0;
      if (m.zone === 'airway' || m.zone === 'alveolus') {
        const pt = this.normAlveolusToScreen(m.x, m.y);
        sx = pt.x;
        sy = pt.y;
      } else if (m.zone === 'membrane') {
        const topPt = this.normAlveolusToScreen(m.x * 0.7, 0.45);
        const capPt = this.getCapillaryPoint(clamp(0.5 + m.x * 0.35, 0.25, 0.75));
        const u = m.kind === 'o2' ? m.diffT : 1 - m.diffT;
        sx = lerp(topPt.x, capPt.x, u);
        sy = lerp(topPt.y, capPt.y, u);
      } else {
        const capPt = this.getCapillaryPoint(m.capT);
        sx = capPt.x;
        sy = capPt.y + (m.kind === 'o2' ? -4 : 4);
      }

      const isO2 = m.kind === 'o2';
      const coreCol = isO2 ? 0x4ff5ff : 0xff9f38;
      const haloCol = isO2 ? 0x16b8d8 : 0xd96b18;
      const rad = this.L.compact ? m.radius * 0.85 : m.radius;

      g.fillStyle(haloCol, 0.32);
      g.fillCircle(sx, sy, rad * 1.9);
      g.fillStyle(coreCol, 0.96);
      g.fillCircle(sx, sy, rad);
      g.fillStyle(0xffffff, 0.7);
      g.fillCircle(sx - rad * 0.28, sy - rad * 0.28, rad * 0.32);
    }

    // 3. Interactive Trapped Foggy CO2 Bubbles inside the alveolar sac
    for (const b of s.bubbles) {
      if (b.popped) continue;
      const pos = this.normAlveolusToScreen(b.nx, b.ny);
      const pulse = 1 + Math.sin(b.pulsePhase) * 0.08;
      const r = b.radius * pulse * (this.L.compact ? 0.85 : 1);

      // Foggy amber aura
      g.fillStyle(0xff8c2b, 0.24);
      g.fillCircle(pos.x, pos.y, r * 1.35);
      // Bubble body
      g.fillStyle(0x4a240e, 0.78);
      g.fillCircle(pos.x, pos.y, r);
      // Crisp pop ring
      g.lineStyle(2.5, 0xffb347, 0.95);
      g.strokeCircle(pos.x, pos.y, r);
      // Specular highlight
      g.fillStyle(0xffe0a3, 0.65);
      g.fillCircle(pos.x - r * 0.32, pos.y - r * 0.32, r * 0.24);
    }

    // 4. Burst particles
    for (const pt of this.particles) {
      g.fillStyle(pt.color, clamp(pt.life / pt.maxLife, 0, 1));
      g.fillCircle(pt.x, pt.y, pt.radius);
    }
  }

  private renderLeftTelemetry(): void {
    const s = this.sim.state;
    const { leftX, leftW, topBarH, h, compact } = this.L;
    const panelTop = topBarH + (compact ? 34 : 44);
    const panelH = h - panelTop - (compact ? 16 : 28);
    const g = this.leftPanelGfx;
    g.clear();

    // Panel container
    g.fillStyle(0x071626, 0.85);
    g.fillRoundedRect(leftX, panelTop, leftW, panelH, 12);
    g.lineStyle(1.5, 0x2ba9cc, 0.55);
    g.strokeRoundedRect(leftX, panelTop, leftW, panelH, 12);

    const lx = leftX + 12;
    const barW = leftW - 24;
    const rowGap = panelH / 4.2;

    // 1. SpO2 Bar
    const spo2Pct = clamp((s.spO2 - 40) / 60, 0, 1);
    const spo2Col = s.spO2 < 62 ? 0xff4d6a : s.spO2 < 78 ? 0xffb84d : 0x3ef2ff;
    const spo2BarY = panelTop + (compact ? 34 : 38);
    g.fillStyle(0x102940, 1);
    g.fillRoundedRect(lx, spo2BarY, barW, 12, 6);
    g.fillStyle(spo2Col, 0.95);
    g.fillRoundedRect(lx, spo2BarY, Math.max(4, barW * spo2Pct), 12, 6);
    this.spo2ValueText.setText(`${Math.round(s.spO2)}%`);
    this.spo2ValueText.setColor(s.spO2 < 62 ? '#ff6b80' : s.spO2 < 78 ? '#ffc970' : '#4ef3ff');

    // 2. CO2 Toxicity Bar
    const co2Pct = clamp(s.co2Toxicity / 100, 0, 1);
    const co2Col = s.co2Toxicity > 75 ? 0xff4d5a : s.co2Toxicity > 50 ? 0xff9e3d : 0x56d89c;
    const co2BarY = panelTop + (compact ? 34 : 38) + rowGap;
    g.fillStyle(0x102940, 1);
    g.fillRoundedRect(lx, co2BarY, barW, 12, 6);
    g.fillStyle(co2Col, 0.95);
    g.fillRoundedRect(lx, co2BarY, Math.max(4, barW * co2Pct), 12, 6);
    this.co2ValueText.setText(`${Math.round(s.co2Toxicity)}%`);
    this.co2ValueText.setColor(s.co2Toxicity > 75 ? '#ff6b78' : s.co2Toxicity > 50 ? '#ffae52' : '#72f0b5');

    // 3. Bidirectional Lung Pressure Gauge (-9 .. +9 mmHg)
    const pBarY = panelTop + (compact ? 34 : 38) + rowGap * 2;
    const pCenter = lx + barW * 0.5;
    const pNorm = clamp(s.lungPressure / 9, -1, 1);
    g.fillStyle(0x102940, 1);
    g.fillRoundedRect(lx, pBarY, barW, 12, 6);
    g.fillStyle(pNorm < 0 ? 0x3ef2ff : 0xffa447, 0.95);
    if (pNorm < 0) {
      const fw = Math.abs(pNorm) * (barW * 0.5);
      g.fillRoundedRect(pCenter - fw, pBarY, fw, 12, 4);
    } else {
      const fw = pNorm * (barW * 0.5);
      g.fillRoundedRect(pCenter, pBarY, fw, 12, 4);
    }
    g.lineStyle(2, 0xe8f9ff, 0.9);
    g.lineBetween(pCenter, pBarY - 2, pCenter, pBarY + 14);
    const sign = s.lungPressure > 0.05 ? '+' : '';
    this.pressValueText.setText(`${sign}${s.lungPressure.toFixed(1)} mmHg`);

    // 4. Alveolar Partial Pressures + Rhythm Streak
    this.gradValueText.setText(`pO2 ${Math.round(s.alveolarO2)}  •  pCO2 ${Math.round(s.alveolarCO2)}`);
    this.rhythmBadgeText.setText(
      s.rhythmStreak > 0 ? `RHYTHM SYNC x${s.rhythmStreak}` : 'PACE STEADY BREATHS',
    );
    this.rhythmBadgeText.setColor(s.rhythmStreak >= 2 ? '#6ff7ff' : '#85b3c9');
  }

  private renderRightControls(): void {
    const s = this.sim.state;
    const { rightX, rightW, topBarH, h, compact } = this.L;
    const panelTop = topBarH + (compact ? 34 : 44);
    const panelH = h - panelTop - (compact ? 16 : 28);
    const g = this.rightPanelGfx;
    g.clear();

    // Panel container
    g.fillStyle(0x071626, 0.85);
    g.fillRoundedRect(rightX, panelTop, rightW, panelH, 12);
    g.lineStyle(1.5, 0x2ba9cc, 0.55);
    g.strokeRoundedRect(rightX, panelTop, rightW, panelH, 12);

    // 1. Diaphragm Hold Button visual
    const diaphH = compact ? 64 : 84;
    const diaphTop = panelTop + 8;
    const active = s.diaphragmContracted;
    g.fillStyle(active ? 0x1598ba : 0x0d2842, 0.96);
    g.fillRoundedRect(rightX + 9, diaphTop, rightW - 18, diaphH, 10);
    g.lineStyle(2, active ? 0x8ef9ff : 0x3ec6e6, 0.95);
    g.strokeRoundedRect(rightX + 9, diaphTop, rightW - 18, diaphH, 10);
    this.diaphBtnText.setText(active ? 'INHALING...' : 'HOLD: INHALE');
    this.diaphSubText.setText(active ? 'RELEASE TO EXHALE CO2' : 'CONTRACT DIAPHRAGM');

    // 2. Capillary Blood Flow section
    const flowTop = panelTop + diaphH + (compact ? 18 : 26);
    const flowH = compact ? 84 : 112;
    g.fillStyle(0x0b1f33, 0.9);
    g.fillRoundedRect(rightX + 9, flowTop, rightW - 18, flowH, 10);
    g.lineStyle(1.2, 0xc7546f, 0.55);
    g.strokeRoundedRect(rightX + 9, flowTop, rightW - 18, flowH, 10);

    // Flow slider bar with optimal zone marker
    const barX = rightX + 18;
    const barW = rightW - 36;
    const barY = flowTop + (compact ? 42 : 50);
    g.fillStyle(0x1a1526, 1);
    g.fillRoundedRect(barX, barY, barW, 10, 5);

    const optNorm = clamp((s.optimalFlow - 0.3) / 1.2, 0, 1);
    const optStart = clamp(optNorm - 0.11, 0, 0.78);
    g.fillStyle(0x40e89c, 0.4);
    g.fillRoundedRect(barX + optStart * barW, barY - 2, barW * 0.22, 14, 4);

    const curNorm = clamp((s.capillaryFlow - 0.3) / 1.2, 0, 1);
    g.fillStyle(0xff5277, 0.95);
    g.fillRoundedRect(barX, barY, Math.max(4, barW * curNorm), 10, 5);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(barX + barW * curNorm, barY + 5, 6);

    // Minus / Plus button frames
    const btnY = flowTop + flowH - (compact ? 24 : 30);
    const btnW = Math.max(44, Math.round((rightW - 36) * 0.42));
    g.fillStyle(0x15324d, 0.95);
    g.fillRoundedRect(rightX + 12, btnY - 17, btnW, 34, 8);
    g.fillRoundedRect(rightX + rightW - 12 - btnW, btnY - 17, btnW, 34, 8);
    g.lineStyle(1.5, 0xff7b97, 0.7);
    g.strokeRoundedRect(rightX + 12, btnY - 17, btnW, 34, 8);
    g.strokeRoundedRect(rightX + rightW - 12 - btnW, btnY - 17, btnW, 34, 8);

    const flowDiff = Math.abs(s.capillaryFlow - s.optimalFlow);
    const flowTag = flowDiff < 0.14 ? 'OPTIMAL' : s.capillaryFlow > s.optimalFlow ? 'FAST' : 'SLOW';
    this.flowValText.setText(`${s.capillaryFlow.toFixed(2)}x (${flowTag})`);
    this.flowValText.setColor(flowDiff < 0.14 ? '#72f5b8' : '#ffb8c4');

    // 3. Pressure Valve button
    const valveTop = flowTop + flowH + (compact ? 12 : 18);
    const valveH = Math.min(compact ? 64 : 82, panelTop + panelH - valveTop - 8);
    const vActive = s.valveActiveTimer > 0;
    const vReady = s.valveCooldown <= 0 && !vActive;

    g.fillStyle(vActive ? 0x125a70 : vReady ? 0x0d2842 : 0x0a1726, 0.94);
    g.fillRoundedRect(rightX + 9, valveTop, rightW - 18, Math.max(48, valveH), 10);
    g.lineStyle(1.8, vActive ? 0x7affff : vReady ? 0x45d6f5 : 0x3b586e, 0.9);
    g.strokeRoundedRect(rightX + 9, valveTop, rightW - 18, Math.max(48, valveH), 10);

    this.valveSprite.setRotation(this.valveSpinAngle);
    this.valveSprite.setAlpha(vReady || vActive ? 1 : 0.45);
    if (vActive) {
      this.valveStatusText.setText(`ACTIVE ${s.valveActiveTimer.toFixed(1)}s`);
      this.valveStatusText.setColor('#7affff');
    } else if (vReady) {
      this.valveStatusText.setText('READY [V]');
      this.valveStatusText.setColor('#5cf2ff');
    } else {
      this.valveStatusText.setText(`WAIT ${Math.ceil(s.valveCooldown)}s`);
      this.valveStatusText.setColor('#8ca8ba');
    }

    const memPct = Math.round(s.membraneEfficiency * 100);
    this.membraneText.setText(`MEMBRANE AREA: ${memPct}%`);
    this.membraneText.setColor(memPct < 75 ? '#ffae52' : '#8ee8ff');
  }

  private renderWeatherAndVignette(): void {
    const s = this.sim.state;
    const { w, h } = this.L;

    const wg = this.weatherGfx;
    wg.clear();

    // Ambient mountain snow + intensified blizzard/wind streaks
    const flakeAlphaScale =
      s.weather === 'blizzard' ? 1.0 : s.weather === 'wind_gust' ? 0.7 : 0.22;
    for (const f of this.flakes) {
      const fx = f.x * w;
      const fy = f.y * h;
      if (s.weather === 'wind_gust' || s.weather === 'blizzard') {
        wg.lineStyle(f.size * 0.7, 0xdcf8ff, f.alpha * flakeAlphaScale);
        wg.lineBetween(fx, fy, fx + (s.weather === 'wind_gust' ? 32 : 16), fy - (s.weather === 'wind_gust' ? 4 : 10));
      } else {
        wg.fillStyle(0xd4f2ff, f.alpha * flakeAlphaScale);
        wg.fillCircle(fx, fy, f.size);
      }
    }

    // Danger / Hypoxia / Weather edge vignette
    const vg = this.vignetteGfx;
    vg.clear();
    const danger =
      s.screen === 'playing' && (s.spO2 < 65 || s.co2Toxicity > 75)
        ? Math.max((65 - s.spO2) / 25, (s.co2Toxicity - 75) / 25)
        : 0;
    if (danger > 0) {
      const pulse = 0.25 + 0.25 * Math.sin(s.time * 7);
      vg.lineStyle(18, 0xff3b58, clamp(danger * pulse, 0.08, 0.55));
      vg.strokeRect(0, 0, w, h);
    } else if (s.weather === 'thin_air') {
      vg.lineStyle(12, 0x38d8ff, 0.22 * s.weatherIntensity);
      vg.strokeRect(0, 0, w, h);
    }
  }
}

import Phaser from 'phaser';
import { GameAudio } from '../audio';
import { OsmosisSimulation } from '../simulation';
import { GameDebugState, GateState, TonicityState } from '../types';
import { SAFE_VOL_MAX, SAFE_VOL_MIN, WARN_VOL_MAX, WARN_VOL_MIN, WAVES } from '../waves';

interface DockButton {
  id: string;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  titleText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  width: number;
  height: number;
  onPress: () => void;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

export class MembraneScene extends Phaser.Scene {
  public sim!: OsmosisSimulation;
  public audio!: GameAudio;
  public onScoreSaved?: (score: number, wave: number) => void;

  private isTouchDevice = false;
  private isPaused = false;

  // Layout geometry
  private viewW = 1280;
  private viewH = 720;
  private cellCenterX = 640;
  private cellCenterY = 380;
  private baseCellRadius = 155;

  // World display objects
  private bgImage!: Phaser.GameObjects.Image;
  private fluidOverlayGfx!: Phaser.GameObjects.Graphics;
  private cellGfx!: Phaser.GameObjects.Graphics;
  private bilayerGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private vacuoleSprite!: Phaser.GameObjects.Image;
  private bufferIconSprite!: Phaser.GameObjects.Image;
  private gateSprites: Phaser.GameObjects.Sprite[] = [];
  private gateLabels: Phaser.GameObjects.Text[] = [];
  private gateStatusLabels: Phaser.GameObjects.Text[] = [];
  private tearHitZones: { tearId: number; x: number; y: number; r: number }[] = [];

  // HUD elements
  private hudGfx!: Phaser.GameObjects.Graphics;
  private cellBadgeText!: Phaser.GameObjects.Text;
  private waveTitleText!: Phaser.GameObjects.Text;
  private tonicityTitleText!: Phaser.GameObjects.Text;
  private tonicitySubText!: Phaser.GameObjects.Text;
  private gaugeLeftText!: Phaser.GameObjects.Text;
  private gaugeMidText!: Phaser.GameObjects.Text;
  private gaugeRightText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private warningBannerText!: Phaser.GameObjects.Text;
  private hintBannerText!: Phaser.GameObjects.Text;

  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  private pauseBtnContainer!: Phaser.GameObjects.Container;
  private pauseBtnBg!: Phaser.GameObjects.Graphics;
  private pauseBtnText!: Phaser.GameObjects.Text;

  private dockButtons: DockButton[] = [];

  // Overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private titleBgGfx!: Phaser.GameObjects.Graphics;
  private titleHeading!: Phaser.GameObjects.Text;
  private titleSub!: Phaser.GameObjects.Text;
  private titleRule!: Phaser.GameObjects.Text;
  private titleBestText!: Phaser.GameObjects.Text;
  private titlePlayBtn!: Phaser.GameObjects.Container;
  private titlePlayBg!: Phaser.GameObjects.Graphics;
  private titlePlayLabel!: Phaser.GameObjects.Text;

  private modalContainer!: Phaser.GameObjects.Container;
  private modalGfx!: Phaser.GameObjects.Graphics;
  private modalHeading!: Phaser.GameObjects.Text;
  private modalBody!: Phaser.GameObjects.Text;
  private modalStats!: Phaser.GameObjects.Text;
  private modalBtn!: Phaser.GameObjects.Container;
  private modalBtnBg!: Phaser.GameObjects.Graphics;
  private modalBtnLabel!: Phaser.GameObjects.Text;

  // Dynamic visual effects
  private floatingLabels: FloatingLabel[] = [];
  private ripples: RippleEffect[] = [];
  private waveBannerTimer = 0;
  private waveBannerText = '';
  private screenShakeTimer = 0;
  private screenShakeMag = 0;
  private lastGamepadButtons: boolean[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor(
    sim?: OsmosisSimulation,
    audio?: GameAudio,
    onScoreSaved?: (score: number, wave: number) => void
  ) {
    super({ key: 'MembraneScene' });
    if (sim) this.sim = sim;
    if (audio) this.audio = audio;
    if (onScoreSaved) this.onScoreSaved = onScoreSaved;
  }

  public init(data?: { sim?: OsmosisSimulation; audio?: GameAudio; onScoreSaved?: (score: number, wave: number) => void }): void {
    this.isPaused = false;
    this.floatingLabels = [];
    this.ripples = [];
    this.tearHitZones = [];
    this.waveBannerTimer = 0;
    this.screenShakeTimer = 0;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    if (data?.sim) this.sim = data.sim;
    if (data?.audio) this.audio = data.audio;
    if (data?.onScoreSaved) this.onScoreSaved = data.onScoreSaved;

    if (!this.sim) this.sim = new OsmosisSimulation();
    if (!this.audio) this.audio = new GameAudio();
  }

  public preload(): void {
    if (!this.textures.exists('bg_fluid')) {
      this.load.image('bg_fluid', 'assets/backgrounds/fluid_chamber_bg.png');
    }
    if (!this.textures.exists('aquaporin_gate')) {
      this.load.spritesheet('aquaporin_gate', 'assets/sprites/aquaporin_gate_2x1.png', {
        frameWidth: 256,
        frameHeight: 256,
      });
    }
    if (!this.textures.exists('solute_gate')) {
      this.load.spritesheet('solute_gate', 'assets/sprites/solute_gate_2x1.png', {
        frameWidth: 512,
        frameHeight: 512,
      });
    }
    if (!this.textures.exists('vacuole')) {
      this.load.image('vacuole', 'assets/sprites/vacuole_organelle.png');
    }
    if (!this.textures.exists('buffer_pod')) {
      this.load.image('buffer_pod', 'assets/sprites/buffer_capsule.png');
    }
  }

  public create(): void {
    this.audio.preload();

    // 1. Background & World layers
    this.bgImage = this.add.image(0, 0, 'bg_fluid').setOrigin(0.5, 0.5).setDepth(0);
    this.fluidOverlayGfx = this.add.graphics().setDepth(2);
    this.cellGfx = this.add.graphics().setDepth(5);
    this.vacuoleSprite = this.add
      .image(0, 0, 'vacuole')
      .setOrigin(0.5, 0.5)
      .setDepth(7)
      .setVisible(false)
      .setInteractive({ useHandCursor: true });

    this.vacuoleSprite.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.sim.triggerVacuole();
    });

    this.bilayerGfx = this.add.graphics().setDepth(10);
    this.particleGfx = this.add.graphics().setDepth(12);
    this.fxGfx = this.add.graphics().setDepth(18);

    // 2. Four Transmembrane Channel Gates
    this.gateSprites = [];
    this.gateLabels = [];
    this.gateStatusLabels = [];

    for (let i = 0; i < 4; i++) {
      const gate = this.sim.gates[i];
      const texKey = gate.kind === 'aquaporin' ? 'aquaporin_gate' : 'solute_gate';
      const spr = this.add
        .sprite(0, 0, texKey, 0)
        .setOrigin(0.5, 0.5)
        .setDepth(15)
        .setInteractive({ useHandCursor: true });

      spr.on('pointerdown', () => {
        this.audio.unlockAndStartBgm();
        this.sim.toggleGate(i);
      });

      const lbl = this.add
        .text(0, 0, `${gate.label} [${gate.hotkey}]`, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: gate.kind === 'aquaporin' ? '#a8f5ff' : '#ffe39b',
          stroke: '#04121c',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(19);

      const stLbl = this.add
        .text(0, 0, '', {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ffdf6b',
          stroke: '#04121c',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(20);

      this.gateSprites.push(spr);
      this.gateLabels.push(lbl);
      this.gateStatusLabels.push(stLbl);
    }

    // Floating buffer pod decorative sprite (briefly animates when buffer is triggered)
    this.bufferIconSprite = this.add
      .image(0, 0, 'buffer_pod')
      .setOrigin(0.5, 0.5)
      .setDepth(17)
      .setAlpha(0)
      .setScale(0.25);

    // 3. Click on canvas to patch membrane tears
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.sim.screen !== 'playing' || this.isPaused) return;
      for (const tz of this.tearHitZones) {
        const d = Math.hypot(pointer.x - tz.x, pointer.y - tz.y);
        if (d <= tz.r) {
          this.sim.patchTear(tz.tearId);
          return;
        }
      }
    });

    // 4. HUD Layer
    this.createHUD();
    this.createTitleOverlay();
    this.createModalOverlay();

    // 5. Bind Simulation Events
    this.bindSimEvents();

    // 6. Keyboard Controls
    this.bindKeyboard();

    // 7. Responsive Layout
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.sim.removeAllListeners();
    });

    this.layoutScene(this.scale.width, this.scale.height);
    this.syncOverlayVisibility();
  }

  private createHUD(): void {
    this.hudGfx = this.add.graphics().setDepth(30);

    this.cellBadgeText = this.add
      .text(0, 0, 'RED BLOOD CELL', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ff969e',
      })
      .setOrigin(0, 0.5)
      .setDepth(32);

    this.waveTitleText = this.add
      .text(0, 0, 'WAVE 1/6 · Osmotic Equilibrium', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#b8e3f0',
      })
      .setOrigin(0, 0.5)
      .setDepth(32);

    this.tonicityTitleText = this.add
      .text(0, 0, 'ISOTONIC', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#63ffb8',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(32);

    this.tonicitySubText = this.add
      .text(0, 0, 'EXT 0.9% · INT 0.9% · BALANCED', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#d4f3ff',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(32);

    this.gaugeLeftText = this.add
      .text(0, 0, 'CRENATION', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffbe63',
      })
      .setOrigin(0, 0.5)
      .setDepth(32);

    this.gaugeMidText = this.add
      .text(0, 0, 'SAFE ISOTONIC', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#6affbe',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(32);

    this.gaugeRightText = this.add
      .text(0, 0, 'LYSIS', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ff7088',
      })
      .setOrigin(1, 0.5)
      .setDepth(32);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e6fbff',
      })
      .setOrigin(1, 0.5)
      .setDepth(32);

    this.livesText = this.add
      .text(0, 0, 'CELLS ●●●', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ff8da1',
      })
      .setOrigin(1, 0.5)
      .setDepth(32);

    this.warningBannerText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ff5c7a',
        stroke: '#050e17',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(34)
      .setVisible(false);

    this.hintBannerText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#c7f1ff',
        stroke: '#04111b',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(32);

    // Mute & Pause buttons (44x44 tap targets)
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#c9f5ff',
      })
      .setOrigin(0.5, 0.5);
    this.muteBtnContainer = this.add
      .container(0, 0, [this.muteBtnBg, this.muteBtnText])
      .setDepth(35)
      .setSize(44, 44)
      .setInteractive({ useHandCursor: true });
    this.muteBtnContainer.on('pointerdown', () => {
      this.audio.toggleMute();
      this.audio.playSfx('ui_click', { volume: 0.4 });
      this.updateControlButtonStyles();
    });

    this.pauseBtnBg = this.add.graphics();
    this.pauseBtnText = this.add
      .text(0, 0, 'II', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#c9f5ff',
      })
      .setOrigin(0.5, 0.5);
    this.pauseBtnContainer = this.add
      .container(0, 0, [this.pauseBtnBg, this.pauseBtnText])
      .setDepth(35)
      .setSize(44, 44)
      .setInteractive({ useHandCursor: true });
    this.pauseBtnContainer.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('ui_click', { volume: 0.4 });
      if (this.sim.screen === 'playing') {
        this.togglePause();
      }
    });

    // Bottom Dock Action Buttons
    this.dockButtons = [];
    const defs = [
      { id: 'gate_0', title: 'AQP-1', sub: '[1] CLOSED', onPress: () => this.sim.toggleGate(0) },
      { id: 'gate_1', title: 'AQP-2', sub: '[2] CLOSED', onPress: () => this.sim.toggleGate(1) },
      { id: 'gate_2', title: 'ION-1', sub: '[3] CLOSED', onPress: () => this.sim.toggleGate(2) },
      { id: 'gate_3', title: 'ION-2', sub: '[4] CLOSED', onPress: () => this.sim.toggleGate(3) },
      { id: 'buffer', title: 'BUFFER', sub: '[SPC] READY', onPress: () => this.sim.triggerBuffer() },
      { id: 'vacuole', title: 'VACUOLE', sub: '[V] PUMP', onPress: () => this.sim.triggerVacuole() },
    ];

    for (const d of defs) {
      const bg = this.add.graphics();
      const titleText = this.add
        .text(0, -10, d.title, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#e8fbff',
        })
        .setOrigin(0.5, 0.5);
      const subText = this.add
        .text(0, 10, d.sub, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: '#9ad8eb',
        })
        .setOrigin(0.5, 0.5);

      const container = this.add
        .container(0, 0, [bg, titleText, subText])
        .setDepth(35)
        .setSize(104, 48)
        .setInteractive({ useHandCursor: true });

      container.on('pointerdown', () => {
        this.audio.unlockAndStartBgm();
        d.onPress();
      });

      this.dockButtons.push({
        id: d.id,
        container,
        bg,
        titleText,
        subText,
        width: 104,
        height: 48,
        onPress: d.onPress,
      });
    }
  }

  private createTitleOverlay(): void {
    this.titleBgGfx = this.add.graphics();

    this.titleHeading = this.add
      .text(0, -82, 'MEMBRANE GATEKEEPER', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#e8fdff',
        stroke: '#031724',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    this.titleSub = this.add
      .text(0, -38, 'OSMOSIS · DIFFUSION · TONICITY SIM', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        color: '#69f2ff',
      })
      .setOrigin(0.5, 0.5);

    this.titleRule = this.add
      .text(
        0,
        10,
        'Water diffuses toward higher solute. Toggle Aquaporins & Ion Gates,\npatch membrane tears, and keep cell volume in the green Isotonic zone.',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '15px',
          color: '#d4f3fc',
          align: 'center',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5, 0.5);

    this.titleBestText = this.add
      .text(0, 118, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#8de9c8',
      })
      .setOrigin(0.5, 0.5);

    this.titlePlayBg = this.add.graphics();
    this.titlePlayLabel = this.add
      .text(0, 0, 'PLAY', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#031b24',
      })
      .setOrigin(0.5, 0.5);

    this.titlePlayBtn = this.add
      .container(0, 74, [this.titlePlayBg, this.titlePlayLabel])
      .setSize(190, 52)
      .setInteractive({ useHandCursor: true });

    this.titlePlayBtn.on('pointerdown', () => {
      this.startFromTitle();
    });

    this.titleContainer = this.add
      .container(0, 0, [
        this.titleBgGfx,
        this.titleHeading,
        this.titleSub,
        this.titleRule,
        this.titlePlayBtn,
        this.titleBestText,
      ])
      .setDepth(50);
  }

  private createModalOverlay(): void {
    this.modalGfx = this.add.graphics();

    this.modalHeading = this.add
      .text(0, -76, 'PAUSED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#e8fdff',
      })
      .setOrigin(0.5, 0.5);

    this.modalBody = this.add
      .text(0, -18, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        color: '#d2f2fc',
        align: 'center',
        wordWrap: { width: 420 },
      })
      .setOrigin(0.5, 0.5);

    this.modalStats = this.add
      .text(0, 28, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        color: '#7ef7c9',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.modalBtnBg = this.add.graphics();
    this.modalBtnLabel = this.add
      .text(0, 0, 'RESUME', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#031b24',
      })
      .setOrigin(0.5, 0.5);

    this.modalBtn = this.add
      .container(0, 82, [this.modalBtnBg, this.modalBtnLabel])
      .setSize(190, 48)
      .setInteractive({ useHandCursor: true });

    this.modalBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('ui_click', { volume: 0.45 });
      if (this.sim.screen === 'gameover') {
        this.sim.startNewGame();
        this.isPaused = false;
        this.waveBannerText = `WAVE 1 · ${this.sim.waveConfig.title.toUpperCase()}`;
        this.waveBannerTimer = 2.4;
        this.syncOverlayVisibility();
      } else if (this.isPaused) {
        this.togglePause();
      }
    });

    this.modalContainer = this.add
      .container(0, 0, [
        this.modalGfx,
        this.modalHeading,
        this.modalBody,
        this.modalStats,
        this.modalBtn,
      ])
      .setDepth(60)
      .setVisible(false);
  }

  private bindSimEvents(): void {
    this.sim.on('gateToggled', (gate: GateState) => {
      this.audio.playSfx(gate.open ? 'gate_open' : 'gate_close', { volume: 0.55, jitter: 0.06 });
      const pos = this.getGateWorldPos(gate);
      this.ripples.push({
        x: pos.x,
        y: pos.y,
        radius: 10,
        maxRadius: 52,
        color: gate.kind === 'aquaporin' ? 0x45f2ff : 0xffc84d,
        alpha: 0.85,
      });
    });

    this.sim.on('gateJammed', (gate: GateState) => {
      this.audio.playSfx('jam_alarm', { volume: 0.65 });
      const pos = this.getGateWorldPos(gate);
      this.ripples.push({ x: pos.x, y: pos.y, radius: 12, maxRadius: 68, color: 0xffc83d, alpha: 0.95 });
    });

    this.sim.on('gateUnjammed', () => {
      this.audio.playSfx('tear_patch', { volume: 0.55 });
    });

    this.sim.on('gateOverheated', (gate: GateState) => {
      this.audio.playSfx('overheat', { volume: 0.65 });
      const pos = this.getGateWorldPos(gate);
      this.ripples.push({ x: pos.x, y: pos.y, radius: 10, maxRadius: 62, color: 0xff6b3d, alpha: 0.9 });
    });

    this.sim.on('tearOpened', (tear) => {
      this.audio.playSfx('tear_alert', { volume: 0.68 });
      const r = this.getCurrentMembraneRadius();
      this.ripples.push({
        x: this.cellCenterX + Math.cos(tear.angle) * r,
        y: this.cellCenterY + Math.sin(tear.angle) * r,
        radius: 8,
        maxRadius: 72,
        color: 0xff4769,
        alpha: 0.95,
      });
    });

    this.sim.on('tearPatched', (tear) => {
      this.audio.playSfx('tear_patch', { volume: 0.65 });
      const r = this.getCurrentMembraneRadius();
      this.ripples.push({
        x: this.cellCenterX + Math.cos(tear.angle) * r,
        y: this.cellCenterY + Math.sin(tear.angle) * r,
        radius: 10,
        maxRadius: 68,
        color: 0x5effb2,
        alpha: 0.9,
      });
    });

    this.sim.on('vacuolePumped', () => {
      this.audio.playSfx('vacuole_pump', { volume: 0.72 });
      this.ripples.push({
        x: this.cellCenterX,
        y: this.cellCenterY,
        radius: 22,
        maxRadius: this.baseCellRadius * 1.45,
        color: 0x6efbff,
        alpha: 0.92,
      });
    });

    this.sim.on('bufferReleased', () => {
      this.audio.playSfx('buffer_release', { volume: 0.72 });
      this.ripples.push({
        x: this.cellCenterX,
        y: this.cellCenterY,
        radius: this.baseCellRadius * 0.6,
        maxRadius: this.baseCellRadius * 1.9,
        color: 0x52ffad,
        alpha: 0.9,
      });
      this.bufferIconSprite.setPosition(this.cellCenterX, this.cellCenterY).setAlpha(0.95).setScale(0.2);
      this.tweens.add({
        targets: this.bufferIconSprite,
        scale: 0.62,
        alpha: 0,
        duration: 650,
        ease: 'Cubic.easeOut',
      });
    });

    this.sim.on('pressureBlowout', (angle) => {
      this.audio.playSfx('blowout', { volume: 0.78 });
      this.screenShakeTimer = 0.32;
      this.screenShakeMag = 7;
      const r = this.getCurrentMembraneRadius();
      this.ripples.push({
        x: this.cellCenterX + Math.cos(angle) * r,
        y: this.cellCenterY + Math.sin(angle) * r,
        radius: 16,
        maxRadius: 120,
        color: 0xff4f7b,
        alpha: 1,
      });
    });

    this.sim.on('warningPulse', () => {
      this.audio.playSfx('warning_pulse', { volume: 0.42, minGapMs: 700 });
    });

    this.sim.on('waveCleared', (_clearedNum, nextConfig) => {
      this.audio.playSfx('wave_clear', { volume: 0.72 });
      this.waveBannerText = `WAVE ${nextConfig.waveNumber} · ${nextConfig.title.toUpperCase()}`;
      this.waveBannerTimer = 2.8;
      this.onScoreSaved?.(Math.floor(this.sim.score), nextConfig.waveNumber);
    });

    this.sim.on('lifeLost', (reason, livesRemaining) => {
      this.audio.playSfx('cell_fail', { volume: 0.78 });
      this.screenShakeTimer = 0.45;
      this.screenShakeMag = 10;
      const msg = reason === 'lysis' ? 'CELL LYSIS! EMERGENCY RECOVERY' : 'CELL CRENATION! EMERGENCY RECOVERY';
      this.spawnFloatingText(msg, '#ff6884', 0, -0.35);
      this.waveBannerText = `${livesRemaining} CELL${livesRemaining === 1 ? '' : 'S'} REMAINING`;
      this.waveBannerTimer = 2.0;
    });

    this.sim.on('gameOver', (reason, score) => {
      this.audio.playSfx('cell_fail', { volume: 0.85 });
      this.screenShakeTimer = 0.5;
      this.screenShakeMag = 12;
      this.onScoreSaved?.(score, this.sim.waveNumber);
      this.showGameOverModal(reason);
    });

    this.sim.on('floatingText', (text, color, xNorm, yNorm) => {
      this.spawnFloatingText(text, color, xNorm, yNorm);
    });
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-ONE', () => this.handleHotkey(() => this.sim.toggleGate(0)));
    kb.on('keydown-Q', () => this.handleHotkey(() => this.sim.toggleGate(0)));
    kb.on('keydown-TWO', () => this.handleHotkey(() => this.sim.toggleGate(1)));
    kb.on('keydown-W', () => this.handleHotkey(() => this.sim.toggleGate(1)));
    kb.on('keydown-THREE', () => this.handleHotkey(() => this.sim.toggleGate(2)));
    kb.on('keydown-E', () => this.handleHotkey(() => this.sim.toggleGate(2)));
    kb.on('keydown-FOUR', () => this.handleHotkey(() => this.sim.toggleGate(3)));
    kb.on('keydown-R', () => this.handleHotkey(() => this.sim.toggleGate(3)));
    kb.on('keydown-SPACE', () => {
      if (this.sim.screen === 'title') {
        this.startFromTitle();
      } else {
        this.handleHotkey(() => this.sim.triggerBuffer());
      }
    });
    kb.on('keydown-ENTER', () => {
      if (this.sim.screen === 'title') {
        this.startFromTitle();
      } else if (this.sim.screen === 'gameover') {
        this.sim.startNewGame();
        this.syncOverlayVisibility();
      }
    });
    kb.on('keydown-V', () => this.handleHotkey(() => this.sim.triggerVacuole()));
    kb.on('keydown-F', () => this.handleHotkey(() => this.sim.patchNearestTear()));
    kb.on('keydown-P', () => {
      if (this.sim.screen === 'playing') this.togglePause();
    });
    kb.on('keydown-ESC', () => {
      if (this.sim.screen === 'playing') this.togglePause();
    });
    kb.on('keydown-M', () => {
      this.audio.toggleMute();
      this.updateControlButtonStyles();
    });
  }

  private handleHotkey(fn: () => void): void {
    this.audio.unlockAndStartBgm();
    if (this.sim.screen === 'playing' && !this.isPaused) {
      fn();
    }
  }

  public startFromTitle(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('ui_click', { volume: 0.5 });
    this.sim.startNewGame();
    this.isPaused = false;
    this.waveBannerText = `WAVE 1 · ${this.sim.waveConfig.title.toUpperCase()}`;
    this.waveBannerTimer = 2.5;
    this.syncOverlayVisibility();
  }

  public togglePause(): void {
    if (this.sim.screen !== 'playing') return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.modalHeading.setText('SIMULATION PAUSED');
      this.modalBody.setText(
        'Osmosis Reminder:\nWater diffuses across the bilayer toward higher solute concentration.'
      );
      this.modalStats.setText(`WAVE ${this.sim.waveNumber} · SCORE ${Math.floor(this.sim.score)}`);
      this.modalBtnLabel.setText('RESUME');
      this.modalContainer.setVisible(true);
    } else {
      this.modalContainer.setVisible(false);
    }
    this.drawModalPanel();
  }

  private showGameOverModal(reason: 'lysis' | 'crenation'): void {
    this.isPaused = false;
    this.modalHeading.setText(reason === 'lysis' ? 'CELL LYSIS' : 'CELL CRENATION');
    this.modalBody.setText(
      reason === 'lysis'
        ? 'Hypotonic water rushed into the cell until internal pressure burst the phospholipid bilayer!'
        : 'Hypertonic saltwater pulled water out of the cell until the cytoplasm shriveled!'
    );
    this.modalStats.setText(
      `SCORE ${Math.floor(this.sim.score)}  ·  BEST ${this.sim.highScore}  ·  WAVE ${this.sim.waveNumber}`
    );
    this.modalBtnLabel.setText('PLAY AGAIN');
    this.modalContainer.setVisible(true);
    this.drawModalPanel();
  }

  private syncOverlayVisibility(): void {
    const isTitle = this.sim.screen === 'title';
    const isPlaying = this.sim.screen === 'playing';
    this.titleContainer.setVisible(isTitle);
    if (isTitle) {
      this.titleBestText.setText(this.sim.highScore > 0 ? `BEST SCORE: ${this.sim.highScore}` : '');
    }
    if (isPlaying && !this.isPaused) {
      this.modalContainer.setVisible(false);
    }

    const hudVisible = !isTitle;
    this.cellBadgeText.setVisible(hudVisible);
    this.waveTitleText.setVisible(hudVisible);
    this.tonicityTitleText.setVisible(hudVisible);
    this.tonicitySubText.setVisible(hudVisible);
    this.gaugeLeftText.setVisible(hudVisible);
    this.gaugeMidText.setVisible(hudVisible);
    this.gaugeRightText.setVisible(hudVisible);
    this.scoreText.setVisible(hudVisible);
    this.livesText.setVisible(hudVisible);
    this.hintBannerText.setVisible(hudVisible);
    this.muteBtnContainer.setVisible(hudVisible);
    this.pauseBtnContainer.setVisible(hudVisible);
    for (const b of this.dockButtons) {
      b.container.setVisible(hudVisible);
    }
    for (let i = 0; i < 4; i++) {
      this.gateLabels[i].setVisible(hudVisible);
      this.gateStatusLabels[i].setVisible(hudVisible);
    }
  }

  private layoutScene(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);
    const compact = this.viewH < 480 || this.viewW < 760;

    // Cover background proportionally
    this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5);
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgImage.setScale(bgScale);

    // Cell cutaway placement (centered between top HUD and bottom dock)
    const topSafe = compact ? 74 : 106;
    const bottomSafe = compact ? 66 : 86;
    const availH = Math.max(140, this.viewH - topSafe - bottomSafe);
    this.cellCenterX = this.viewW * 0.5;
    this.cellCenterY = topSafe + availH * 0.5;
    this.baseCellRadius = Math.max(72, Math.min(availH * 0.36, this.viewW * 0.21, 168));

    // Top-Left HUD (leave safe margin on left for host menu on mobile)
    const leftPad = compact ? 54 : 22;
    this.cellBadgeText.setFontSize(compact ? '13px' : '16px').setPosition(leftPad, compact ? 18 : 24);
    this.waveTitleText.setFontSize(compact ? '11px' : '13px').setPosition(leftPad, compact ? 36 : 46);

    // Top-Center Tonicity & Volume Gauge
    const cx = this.viewW * 0.5;
    this.tonicityTitleText.setFontSize(compact ? '14px' : '17px').setPosition(cx, compact ? 16 : 22);
    this.tonicitySubText.setFontSize(compact ? '10px' : '12px').setPosition(cx, compact ? 32 : 42);

    const gaugeW = Math.min(compact ? 248 : 310, this.viewW * 0.36);
    const gaugeY = compact ? 52 : 68;
    this.gaugeLeftText
      .setText(compact ? 'CREN.' : 'CRENATION')
      .setFontSize(compact ? '10px' : '11px')
      .setPosition(cx - gaugeW * 0.5, gaugeY + 14);
    this.gaugeMidText
      .setText(compact ? 'ISOTONIC' : 'SAFE ISOTONIC')
      .setFontSize(compact ? '10px' : '11px')
      .setPosition(cx, gaugeY + 14);
    this.gaugeRightText
      .setFontSize(compact ? '10px' : '11px')
      .setPosition(cx + gaugeW * 0.5, gaugeY + 14);

    // Top-Right Score, Lives & Mute/Pause Buttons
    const rightPad = compact ? 14 : 22;
    const btnSize = 44;
    const pauseX = this.viewW - rightPad - btnSize * 0.5;
    const muteX = pauseX - btnSize - 8;
    const btnY = compact ? 26 : 32;

    this.pauseBtnContainer.setPosition(pauseX, btnY);
    this.muteBtnContainer.setPosition(muteX, btnY);

    const scoreRight = muteX - btnSize * 0.5 - 12;
    this.scoreText.setFontSize(compact ? '13px' : '15px').setPosition(scoreRight, compact ? 18 : 24);
    this.livesText.setFontSize(compact ? '11px' : '13px').setPosition(scoreRight, compact ? 36 : 45);

    this.warningBannerText
      .setFontSize(compact ? '14px' : '18px')
      .setPosition(cx, topSafe + (compact ? 10 : 16));
    this.hintBannerText
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(cx, this.viewH - bottomSafe - (compact ? 4 : 12));

    // Bottom Dock Buttons
    const btnCount = this.dockButtons.length;
    const gap = compact ? 6 : 10;
    const maxDockW = this.viewW - 24;
    const btnW = Math.min(compact ? 94 : 114, Math.floor((maxDockW - gap * (btnCount - 1)) / btnCount));
    const btnH = compact ? 44 : 50;
    const totalW = btnCount * btnW + (btnCount - 1) * gap;
    const startX = cx - totalW * 0.5 + btnW * 0.5;
    const dockY = this.viewH - (compact ? 28 : 36);

    for (let i = 0; i < btnCount; i++) {
      const b = this.dockButtons[i];
      b.width = btnW;
      b.height = btnH;
      b.container.setPosition(startX + i * (btnW + gap), dockY);
      b.container.setSize(btnW, btnH);
      b.titleText.setFontSize(compact ? '12px' : '14px').setY(compact ? -8 : -9);
      b.subText.setFontSize(compact ? '9px' : '11px').setY(compact ? 9 : 11);
    }

    // Title Overlay centering
    this.titleContainer.setPosition(this.viewW * 0.5, this.viewH * 0.5);
    const titleScale = compact ? Math.min(1, this.viewH / 410) : 1;
    this.titleContainer.setScale(titleScale);
    this.drawTitlePanel();

    // Modal Overlay centering
    this.modalContainer.setPosition(this.viewW * 0.5, this.viewH * 0.5);
    this.modalContainer.setScale(titleScale);
    this.drawModalPanel();

    this.updateControlButtonStyles();
  }

  private drawTitlePanel(): void {
    const g = this.titleBgGfx;
    g.clear();
    g.fillStyle(0x03111c, 0.84);
    g.fillRoundedRect(-295, -130, 590, 275, 18);
    g.lineStyle(2, 0x3ef0ff, 0.65);
    g.strokeRoundedRect(-295, -130, 590, 275, 18);

    const pb = this.titlePlayBg;
    pb.clear();
    pb.fillStyle(0x4bf5d0, 1);
    pb.fillRoundedRect(-95, -26, 190, 52, 12);
    pb.lineStyle(2, 0xd8fff7, 0.9);
    pb.strokeRoundedRect(-95, -26, 190, 52, 12);
  }

  private drawModalPanel(): void {
    const g = this.modalGfx;
    g.clear();
    g.fillStyle(0x04121e, 0.92);
    g.fillRoundedRect(-255, -124, 510, 248, 16);
    g.lineStyle(2, 0x52e8ff, 0.7);
    g.strokeRoundedRect(-255, -124, 510, 248, 16);

    const b = this.modalBtnBg;
    b.clear();
    b.fillStyle(0x4bf5d0, 1);
    b.fillRoundedRect(-95, -24, 190, 48, 11);
    b.lineStyle(2, 0xd8fff7, 0.9);
    b.strokeRoundedRect(-95, -24, 190, 48, 11);
  }

  private updateControlButtonStyles(): void {
    const muted = this.audio.isMuted();
    this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(muted ? 0x3a1826 : 0x0a293d, 0.88);
    this.muteBtnBg.fillRoundedRect(-22, -22, 44, 44, 9);
    this.muteBtnBg.lineStyle(1.5, muted ? 0xff6b88 : 0x4ee8ff, 0.7);
    this.muteBtnBg.strokeRoundedRect(-22, -22, 44, 44, 9);

    this.pauseBtnBg.clear();
    this.pauseBtnBg.fillStyle(0x0a293d, 0.88);
    this.pauseBtnBg.fillRoundedRect(-22, -22, 44, 44, 9);
    this.pauseBtnBg.lineStyle(1.5, 0x4ee8ff, 0.7);
    this.pauseBtnBg.strokeRoundedRect(-22, -22, 44, 44, 9);
  }

  private spawnFloatingText(msg: string, color: string, xNorm: number, yNorm: number): void {
    const x = this.cellCenterX + xNorm * this.baseCellRadius;
    const y = this.cellCenterY + yNorm * this.baseCellRadius;
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#03101a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(40);

    this.floatingLabels.push({
      text: txt,
      vy: -36,
      life: 1.25,
      maxLife: 1.25,
    });
  }

  private getCurrentMembraneRadius(): number {
    // Volume 50 => 1.0x radius; Volume 0 => 0.64x (crenated); Volume 100 => 1.32x (swollen)
    const volFactor = 0.64 + (this.sim.volume / 100) * 0.68;
    return this.baseCellRadius * volFactor;
  }

  private getMembranePoint(angle: number, radiusOffset = 0): { x: number; y: number } {
    const baseR = this.getCurrentMembraneRadius() + radiusOffset;
    const t = this.sim.simTime;
    const dist = this.sim.distortionIntensity;

    // Paramecium has an elongated oval slipper silhouette; RBC is circular biconcave
    const ovalX = this.sim.cellType === 'paramecium' ? 1.22 : 1.0;
    const ovalY = this.sim.cellType === 'paramecium' ? 0.82 : 1.0;

    // Gentle organic fluid breathing
    let ripple = Math.sin(angle * 6 + t * 2.6) * 2.2 + Math.cos(angle * 4 - t * 1.9) * 1.6;

    // Heavy fluid-pressure warping when volume approaches Lysis or Crenation
    if (this.sim.volume > SAFE_VOL_MAX) {
      // High turgor bulging harmonic waves
      ripple += Math.sin(angle * 8 + t * 9.5) * dist * 11;
    } else if (this.sim.volume < SAFE_VOL_MIN) {
      // Crenation scalloped spiky shriveling
      ripple += Math.abs(Math.sin(angle * 7 + t * 3.5)) * -dist * 16 + Math.cos(angle * 14) * dist * 6;
    }

    if (this.sim.blowoutFlash > 0) {
      ripple += Math.sin(angle * 12 + t * 24) * this.sim.blowoutFlash * 10;
    }

    const r = Math.max(36, baseR + ripple);
    return {
      x: this.cellCenterX + Math.cos(angle) * r * ovalX,
      y: this.cellCenterY + Math.sin(angle) * r * ovalY,
    };
  }

  private getGateWorldPos(gate: GateState): { x: number; y: number } {
    return this.getMembranePoint(gate.angle, 0);
  }

  public stepSimulation(dt: number): void {
    if (!this.fluidOverlayGfx) return;
    if (!this.isPaused) {
      this.sim.step(dt);
    }
    this.updateVisualFX(dt);
    this.renderAll();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.pollGamepad();
    this.stepSimulation(dt);
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number) => pressed[idx] && !this.lastGamepadButtons[idx];

    if (this.sim.screen === 'title') {
      if (justPressed(0) || justPressed(9)) this.startFromTitle();
    } else if (this.sim.screen === 'playing' && !this.isPaused) {
      if (justPressed(2)) this.sim.toggleGate(0); // X -> AQP-1
      if (justPressed(3)) this.sim.toggleGate(1); // Y -> AQP-2
      if (justPressed(0)) this.sim.toggleGate(2); // A -> ION-1
      if (justPressed(1)) this.sim.toggleGate(3); // B -> ION-2
      if (justPressed(4)) this.sim.triggerBuffer(); // LB -> Buffer
      if (justPressed(5)) this.sim.triggerVacuole(); // RB -> Vacuole
      if (justPressed(9)) this.togglePause(); // Start -> Pause
    }
    this.lastGamepadButtons = pressed;
  }

  private updateVisualFX(dt: number): void {
    if (this.waveBannerTimer > 0) {
      this.waveBannerTimer = Math.max(0, this.waveBannerTimer - dt);
    }
    if (this.screenShakeTimer > 0) {
      this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
      const sx = (Math.random() - 0.5) * this.screenShakeMag * 2;
      const sy = (Math.random() - 0.5) * this.screenShakeMag * 2;
      this.cameras.main.setScroll(sx, sy);
    } else {
      this.cameras.main.setScroll(0, 0);
    }

    for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
      const fl = this.floatingLabels[i];
      fl.life -= dt;
      fl.text.y += fl.vy * dt;
      fl.text.setAlpha(Math.max(0, fl.life / fl.maxLife));
      if (fl.life <= 0) {
        fl.text.destroy();
        this.floatingLabels.splice(i, 1);
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 6.5) + 45 * dt;
      rp.alpha -= dt * 1.5;
      if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }
  }

  private renderAll(): void {
    this.renderFluidEnvironment();
    this.renderCellInterior();
    this.renderPhospholipidBilayer();
    this.renderGates();
    this.renderParticles();
    this.renderEffectsAndWarnings();
    if (this.sim.screen !== 'title') {
      this.renderHUD();
    }
  }

  private renderFluidEnvironment(): void {
    const g = this.fluidOverlayGfx;
    g.clear();

    const tonicity: TonicityState = this.sim.getTonicity();
    // Subtle environmental tint based on extracellular salinity
    if (tonicity === 'hypotonic') {
      const strength = Math.min(0.24, Math.abs(this.sim.intSolute - this.sim.extSolute) * 0.25);
      g.fillStyle(0x28c7ff, strength);
      g.fillRect(0, 0, this.viewW, this.viewH);
    } else if (tonicity === 'hypertonic') {
      const strength = Math.min(0.24, Math.abs(this.sim.extSolute - this.sim.intSolute) * 0.25);
      g.fillStyle(0xffa629, strength);
      g.fillRect(0, 0, this.viewW, this.viewH);
    }

    if (this.sim.bufferTimer > 0) {
      g.fillStyle(0x36ff9f, 0.1 * Math.min(1, this.sim.bufferTimer));
      g.fillRect(0, 0, this.viewW, this.viewH);
    }

    // Sweeping Salinity Waves across extracellular chamber
    for (const sw of this.sim.salinityWaves) {
      const wx = sw.x * this.viewW;
      const ww = sw.width * this.viewW;
      const isSalt = sw.deltaSolute > 0;
      const col = isSalt ? 0xffb336 : 0x3ae2ff;
      g.fillStyle(col, 0.12);
      g.fillRect(wx - ww * 0.5, 0, ww, this.viewH);
      g.lineStyle(2, col, 0.38);
      g.beginPath();
      for (let y = 0; y <= this.viewH; y += 28) {
        const waveX = wx + Math.sin(y * 0.025 + this.sim.simTime * 4) * 14;
        if (y === 0) g.moveTo(waveX, y);
        else g.lineTo(waveX, y);
      }
      g.strokePath();
    }
  }

  private renderCellInterior(): void {
    const g = this.cellGfx;
    g.clear();

    const segments = 64;
    const isRBC = this.sim.cellType === 'rbc';
    const baseFill = isRBC ? 0x7d1930 : 0x104c4e;
    const innerGlow = isRBC ? 0xb52b47 : 0x1f7a76;
    const dimpleCol = isRBC ? 0x520f20 : 0x0b383b;

    // Draw paramecium beating cilia fringe around the outer perimeter
    if (!isRBC) {
      g.lineStyle(2, 0x8ef5e4, 0.55);
      const ciliaCount = 56;
      for (let i = 0; i < ciliaCount; i++) {
        const a = (i / ciliaCount) * Math.PI * 2;
        const p0 = this.getMembranePoint(a, 10);
        const beat = Math.sin(this.sim.simTime * 11 + i * 0.65) * 0.32;
        const len = 14;
        const p1x = p0.x + Math.cos(a + beat) * len;
        const p1y = p0.y + Math.sin(a + beat) * len;
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1x, p1y);
        g.strokePath();
      }
    }

    // Outer cytoplasm fill
    g.fillStyle(baseFill, 0.78);
    g.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const pt = this.getMembranePoint(a, -4);
      if (i === 0) g.moveTo(pt.x, pt.y);
      else g.lineTo(pt.x, pt.y);
    }
    g.closePath();
    g.fillPath();

    // Soft inner cytoplasm sheen
    g.fillStyle(innerGlow, 0.35);
    g.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const pt = this.getMembranePoint(a, -22);
      if (i === 0) g.moveTo(pt.x, pt.y);
      else g.lineTo(pt.x, pt.y);
    }
    g.closePath();
    g.fillPath();

    // RBC biconcave central pallor depression OR Paramecium contractile vacuole
    if (isRBC) {
      const dimpleR = this.getCurrentMembraneRadius() * 0.44;
      g.fillStyle(dimpleCol, 0.45);
      g.fillCircle(this.cellCenterX, this.cellCenterY, dimpleR);
      g.lineStyle(2, 0xff7a93, 0.22);
      g.strokeCircle(this.cellCenterX, this.cellCenterY, dimpleR * 1.08);
      this.vacuoleSprite.setVisible(false);
    } else {
      // Freshwater Paramecium Contractile Vacuole
      this.vacuoleSprite.setVisible(true);
      const chargeNorm = this.sim.vacuoleCharge / 100;
      const pumpSquash = 1 - this.sim.vacuolePumpAnim * 0.42;
      const vacScale = (this.baseCellRadius / 256) * (0.45 + chargeNorm * 0.35) * pumpSquash;
      this.vacuoleSprite
        .setPosition(this.cellCenterX, this.cellCenterY)
        .setScale(vacScale)
        .setRotation(this.sim.simTime * 0.35);

      // Vacuole charge ring
      g.lineStyle(3, chargeNorm >= 0.25 ? 0x69f7ff : 0x3b7a85, 0.8);
      g.beginPath();
      g.arc(
        this.cellCenterX,
        this.cellCenterY,
        this.baseCellRadius * 0.36,
        -Math.PI * 0.5,
        -Math.PI * 0.5 + Math.PI * 2 * chargeNorm
      );
      g.strokePath();
    }
  }

  private renderPhospholipidBilayer(): void {
    const g = this.bilayerGfx;
    g.clear();
    this.tearHitZones = [];

    const headCount = 64;
    const headRadius = Math.max(3.2, this.baseCellRadius * 0.032);
    const layerHalfThick = Math.max(7, this.baseCellRadius * 0.068);

    const isRBC = this.sim.cellType === 'rbc';
    const outerHeadCol = isRBC ? 0xff9eb0 : 0x7effdf;
    const innerHeadCol = isRBC ? 0xffc6cf : 0xaefce9;
    const tailCol = isRBC ? 0xd9687c : 0x45c4b0;

    for (let i = 0; i < headCount; i++) {
      const angle = (i / headCount) * Math.PI * 2 - Math.PI;

      // Skip heads where an active Membrane Tear sits
      let inTear = false;
      for (const tear of this.sim.tears) {
        const diff = Math.abs(Phaser.Math.Angle.Wrap(angle - tear.angle));
        if (diff < 0.16) {
          inTear = true;
          break;
        }
      }
      if (inTear) continue;

      // Bobbing hydrophilic phospholipid heads
      const bob = Math.sin(this.sim.simTime * 5.2 + i * 0.85) * 2.2;
      const pOuter = this.getMembranePoint(angle, layerHalfThick + bob);
      const pInner = this.getMembranePoint(angle, -layerHalfThick - bob * 0.8);

      // Hydrophobic fatty-acid tails (pair of slightly wavy lines)
      const perpX = -Math.sin(angle) * 2.1;
      const perpY = Math.cos(angle) * 2.1;
      g.lineStyle(1.4, tailCol, 0.65);
      g.beginPath();
      g.moveTo(pOuter.x + perpX, pOuter.y + perpY);
      g.lineTo(pInner.x + perpX, pInner.y + perpY);
      g.moveTo(pOuter.x - perpX, pOuter.y - perpY);
      g.lineTo(pInner.x - perpX, pInner.y - perpY);
      g.strokePath();

      // Hydrophilic heads
      g.fillStyle(outerHeadCol, 0.94);
      g.fillCircle(pOuter.x, pOuter.y, headRadius);
      g.fillStyle(innerHeadCol, 0.88);
      g.fillCircle(pInner.x, pInner.y, headRadius * 0.92);
    }

    // Render active Membrane Tears with flashing breach markers
    for (const tear of this.sim.tears) {
      const pt = this.getMembranePoint(tear.angle, 0);
      const pulse = 0.5 + 0.5 * Math.sin(tear.pulsePhase * 2);
      const r = 24 + pulse * 8;

      g.fillStyle(0xff335c, 0.25 + pulse * 0.25);
      g.fillCircle(pt.x, pt.y, r);
      g.lineStyle(3, 0xffd147, 0.85 + pulse * 0.15);
      g.strokeCircle(pt.x, pt.y, r);

      // Jagged tear cross
      g.lineStyle(3, 0xff5277, 1);
      g.beginPath();
      g.moveTo(pt.x - 10, pt.y - 10);
      g.lineTo(pt.x + 10, pt.y + 10);
      g.moveTo(pt.x + 10, pt.y - 10);
      g.lineTo(pt.x - 10, pt.y + 10);
      g.strokePath();

      this.tearHitZones.push({ tearId: tear.id, x: pt.x, y: pt.y, r: Math.max(40, r + 14) });
    }
  }

  private renderGates(): void {
    const g = this.fxGfx;
    g.clear();

    const targetGatePx = Math.max(44, Math.min(64, this.baseCellRadius * 0.38));

    for (let i = 0; i < this.sim.gates.length; i++) {
      const gate = this.sim.gates[i];
      const spr = this.gateSprites[i];
      const lbl = this.gateLabels[i];
      const stLbl = this.gateStatusLabels[i];

      const pos = this.getGateWorldPos(gate);
      spr.setPosition(pos.x, pos.y);
      spr.setFrame(gate.open ? 1 : 0);

      // Uniform visual body scaling (aquaporin body=220px, solute body=254px)
      const bodyPx = gate.kind === 'aquaporin' ? 220 : 254;
      const pulse = gate.open ? 1 + Math.sin(this.sim.simTime * 7 + i) * 0.05 : 1;
      spr.setScale((targetGatePx / bodyPx) * pulse);
      spr.setRotation(gate.angle + Math.PI * 0.5);

      // Tint feedback for jam / overheat
      if (gate.overheated) {
        spr.setTint(0xff6b3d).setTintMode(Phaser.TintModes.MULTIPLY);
      } else if (gate.jammed) {
        spr.setTint(0xffdf59).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        spr.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }

      // Flashing marker highlight on damaged / jammed / overheated gates
      if (gate.jammed || gate.overheated) {
        const flash = 0.5 + 0.5 * Math.sin(this.sim.simTime * 16);
        const col = gate.jammed ? 0xffd84d : 0xff5c38;
        g.lineStyle(3.5, col, 0.45 + flash * 0.55);
        g.strokeCircle(pos.x, pos.y, targetGatePx * 0.62 + flash * 6);
      } else if (gate.open) {
        const glowCol = gate.kind === 'aquaporin' ? 0x45f2ff : 0xffc84d;
        g.lineStyle(2.5, glowCol, 0.72);
        g.strokeCircle(pos.x, pos.y, targetGatePx * 0.56);
      }

      // Heat buildup arc around gate
      if (gate.heat > 5) {
        const heatCol = gate.overheated ? 0xff473d : gate.heat > 70 ? 0xff943d : 0xffe066;
        g.lineStyle(3.5, heatCol, 0.9);
        g.beginPath();
        g.arc(
          pos.x,
          pos.y,
          targetGatePx * 0.58,
          -Math.PI * 0.5,
          -Math.PI * 0.5 + (Math.PI * 2 * gate.heat) / 100
        );
        g.strokePath();
      }

      // Gate label offset outward from cell center
      const outX = Math.cos(gate.angle);
      const outY = Math.sin(gate.angle);
      const labelDist = targetGatePx * 0.78 + 10;
      lbl.setPosition(pos.x + outX * labelDist, pos.y + outY * labelDist);

      if (gate.jammed) {
        stLbl
          .setText(this.isTouchDevice ? 'JAMMED · TAP!' : 'JAMMED · CLICK!')
          .setColor('#ffe052')
          .setPosition(pos.x, pos.y - targetGatePx * 0.65)
          .setVisible(this.sim.screen !== 'title');
      } else if (gate.overheated) {
        stLbl
          .setText('OVERHEAT')
          .setColor('#ff7247')
          .setPosition(pos.x, pos.y - targetGatePx * 0.65)
          .setVisible(this.sim.screen !== 'title');
      } else {
        stLbl.setVisible(false);
      }
    }
  }

  private renderParticles(): void {
    const g = this.particleGfx;
    g.clear();

    const rScale = this.getCurrentMembraneRadius();
    const ovalX = this.sim.cellType === 'paramecium' ? 1.22 : 1.0;
    const ovalY = this.sim.cellType === 'paramecium' ? 0.82 : 1.0;

    for (const p of this.sim.particles) {
      const px = this.cellCenterX + p.x * rScale * ovalX;
      const py = this.cellCenterY + p.y * rScale * ovalY;
      if (px < -10 || px > this.viewW + 10 || py < -10 || py > this.viewH + 10) continue;

      const shimmer = 0.72 + 0.28 * Math.sin(p.phase * 2.2);

      if (p.kind === 'water') {
        // Shimmering H2O molecule (cool cyan droplet + bright highlight core)
        g.fillStyle(0x3ce6ff, p.alpha * shimmer * 0.35);
        g.fillCircle(px, py, p.size * 1.7);
        g.fillStyle(0x9cf7ff, p.alpha * shimmer);
        g.fillCircle(px, py, p.size * 0.9);
      } else {
        // NaCl Solute ion (crisp amber-gold diamond crystal)
        const s = p.size * 1.15;
        g.fillStyle(0xffc947, p.alpha * shimmer);
        g.beginPath();
        g.moveTo(px, py - s);
        g.lineTo(px + s, py);
        g.lineTo(px, py + s);
        g.lineTo(px - s, py);
        g.closePath();
        g.fillPath();
        g.fillStyle(0xfff5cc, p.alpha * shimmer * 0.85);
        g.fillCircle(px, py, s * 0.35);
      }
    }
  }

  private renderEffectsAndWarnings(): void {
    const g = this.fxGfx;

    // Expanding ripples
    for (const rp of this.ripples) {
      g.lineStyle(3, rp.color, Math.max(0, rp.alpha));
      g.strokeCircle(rp.x, rp.y, rp.radius);
    }

    // Flashing warning rims on membrane & viewport edges when approaching Lysis or Crenation
    const lysisDanger = this.sim.volume >= WARN_VOL_MAX;
    const crenationDanger = this.sim.volume <= WARN_VOL_MIN;

    if (this.sim.screen === 'playing' && (lysisDanger || crenationDanger)) {
      const pulse = 0.5 + 0.5 * Math.sin(this.sim.simTime * 14);
      const warnCol = lysisDanger ? 0xff3b62 : 0xffaa33;

      // Flashing membrane warning rim
      g.lineStyle(5 + pulse * 4, warnCol, 0.4 + pulse * 0.55);
      g.beginPath();
      const segs = 56;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const pt = this.getMembranePoint(a, 14);
        if (i === 0) g.moveTo(pt.x, pt.y);
        else g.lineTo(pt.x, pt.y);
      }
      g.closePath();
      g.strokePath();

      // Viewport edge alert border
      g.lineStyle(8, warnCol, 0.2 + pulse * 0.3);
      g.strokeRect(4, 4, this.viewW - 8, this.viewH - 8);

      this.warningBannerText
        .setText(lysisDanger ? 'WARNING: LYSIS IMMINENT (CELL SWELLING!)' : 'WARNING: CRENATION IMMINENT (CELL SHRIVELING!)')
        .setColor(lysisDanger ? '#ff5e7e' : '#ffc252')
        .setAlpha(0.6 + pulse * 0.4)
        .setVisible(true);
    } else if (this.waveBannerTimer > 0 && this.sim.screen === 'playing') {
      this.warningBannerText
        .setText(this.waveBannerText)
        .setColor('#72ffd2')
        .setAlpha(Math.min(1, this.waveBannerTimer))
        .setVisible(true);
    } else {
      this.warningBannerText.setVisible(false);
    }
  }

  private renderHUD(): void {
    const g = this.hudGfx;
    g.clear();

    const compact = this.viewH < 480 || this.viewW < 760;
    const cx = this.viewW * 0.5;
    const topBarH = compact ? 68 : 92;

    // Sleek dark-bio top telemetry bar backing
    g.fillStyle(0x03111c, 0.72);
    g.fillRect(0, 0, this.viewW, topBarH);
    g.lineStyle(1.5, 0x2c8ba6, 0.45);
    g.beginPath();
    g.moveTo(0, topBarH);
    g.lineTo(this.viewW, topBarH);
    g.strokePath();

    // Update Top-Left Cell Type & Wave Progress
    const isRBC = this.sim.cellType === 'rbc';
    this.cellBadgeText
      .setText(isRBC ? 'RED BLOOD CELL' : 'FRESHWATER PARAMECIUM')
      .setColor(isRBC ? '#ff94a2' : '#72ffde');
    this.waveTitleText.setText(
      `WAVE ${this.sim.waveNumber}/${WAVES.length} · ${this.sim.waveConfig.title}`
    );

    const leftPad = compact ? 54 : 22;
    const progW = compact ? 130 : 190;
    const progY = compact ? 50 : 62;
    const progFrac = Math.min(1, this.sim.waveTime / this.sim.waveConfig.durationSec);
    g.fillStyle(0x0e2a3b, 0.95);
    g.fillRoundedRect(leftPad, progY, progW, 7, 3);
    g.fillStyle(0x4bf5d0, 0.95);
    g.fillRoundedRect(leftPad, progY, Math.max(4, progW * progFrac), 7, 3);

    // Update Top-Center Tonicity Readout
    const tonicity = this.sim.getTonicity();
    const tonColor =
      tonicity === 'hypotonic' ? '#5ae2ff' : tonicity === 'hypertonic' ? '#ffc44d' : '#63ffb8';
    const flowDir =
      this.sim.getOsmoticGradient() > 0.12
        ? 'H2O -> IN'
        : this.sim.getOsmoticGradient() < -0.12
          ? 'H2O -> OUT'
          : 'BALANCED';

    this.tonicityTitleText.setText(tonicity.toUpperCase()).setColor(tonColor);
    this.tonicitySubText.setText(
      `EXT ${this.sim.extSolute.toFixed(2)}% · INT ${this.sim.intSolute.toFixed(2)}% · ${flowDir}`
    );

    // Cell Volume / Osmotic Balance Gauge
    const gaugeW = Math.min(compact ? 248 : 310, this.viewW * 0.36);
    const gaugeX = cx - gaugeW * 0.5;
    const gaugeY = compact ? 44 : 58;
    const gaugeH = compact ? 10 : 12;

    // Background track
    g.fillStyle(0x091d2b, 0.95);
    g.fillRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 5);

    // Danger zones (left crenation, right lysis) & Safe Isotonic center zone
    const safeStart = gaugeX + (SAFE_VOL_MIN / 100) * gaugeW;
    const safeWidth = ((SAFE_VOL_MAX - SAFE_VOL_MIN) / 100) * gaugeW;
    g.fillStyle(0xffa933, 0.32);
    g.fillRoundedRect(gaugeX, gaugeY, (WARN_VOL_MIN / 100) * gaugeW, gaugeH, 4);
    g.fillStyle(0xff4268, 0.35);
    g.fillRoundedRect(
      gaugeX + (WARN_VOL_MAX / 100) * gaugeW,
      gaugeY,
      ((100 - WARN_VOL_MAX) / 100) * gaugeW,
      gaugeH,
      4
    );
    g.fillStyle(0x42f5aa, 0.42);
    g.fillRect(safeStart, gaugeY, safeWidth, gaugeH);

    g.lineStyle(1.5, 0x69d6f0, 0.55);
    g.strokeRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 5);

    // Volume needle marker
    const needleX = gaugeX + (this.sim.volume / 100) * gaugeW;
    const needleCol =
      this.sim.volume >= SAFE_VOL_MIN && this.sim.volume <= SAFE_VOL_MAX
        ? 0x7effc7
        : this.sim.volume > SAFE_VOL_MAX
          ? 0xff5277
          : 0xffbf47;
    g.fillStyle(needleCol, 1);
    g.fillRoundedRect(needleX - 3, gaugeY - 3, 6, gaugeH + 6, 3);

    // Top-Right Score & Lives
    this.scoreText.setText(`SCORE ${Math.floor(this.sim.score)}`);
    const hearts = '●'.repeat(Math.max(0, this.sim.lives)) + '○'.repeat(Math.max(0, 3 - this.sim.lives));
    this.livesText.setText(`CELLS ${hearts}`);

    // Contextual hint or tear alert above dock
    if (this.sim.tears.length > 0) {
      this.hintBannerText
        .setText(
          this.isTouchDevice
            ? 'MEMBRANE TEAR! Tap the flashing breach to patch it!'
            : 'MEMBRANE TEAR! Click the flashing breach (or press [F]) to patch!'
        )
        .setColor('#ffdf66');
    } else {
      this.hintBannerText.setText(this.sim.waveConfig.hint).setColor('#bdebf7');
    }

    // Update Bottom Dock Buttons
    for (let i = 0; i < this.dockButtons.length; i++) {
      const btn = this.dockButtons[i];
      const bg = btn.bg;
      bg.clear();
      const hw = btn.width * 0.5;
      const hh = btn.height * 0.5;

      if (i < 4) {
        const gate = this.sim.gates[i];
        const isAqp = gate.kind === 'aquaporin';
        let fill = gate.open ? (isAqp ? 0x115870 : 0x6b4710) : 0x071e2e;
        let stroke = gate.open ? (isAqp ? 0x4df5ff : 0xffcc52) : 0x2c6f87;
        let status = gate.open ? 'OPEN' : 'CLOSED';

        if (gate.jammed) {
          fill = 0x5c4209;
          stroke = 0xffe047;
          status = 'JAMMED!';
        } else if (gate.overheated) {
          fill = 0x541812;
          stroke = 0xff623b;
          status = 'HOT!';
        }

        bg.fillStyle(fill, 0.92);
        bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 9);
        bg.lineStyle(2, stroke, 0.9);
        bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 9);

        // Mini heat bar at bottom edge of button
        if (gate.heat > 3) {
          bg.fillStyle(gate.overheated ? 0xff4f3d : 0xffb847, 0.9);
          bg.fillRoundedRect(-hw + 4, hh - 5, ((btn.width - 8) * gate.heat) / 100, 3, 1.5);
        }

        btn.titleText.setColor(isAqp ? '#b3f7ff' : '#ffe6a3');
        btn.subText.setText(this.isTouchDevice ? status : `[${gate.hotkey}] ${status}`);
      } else if (btn.id === 'buffer') {
        const ready = this.sim.bufferCooldown <= 0;
        const active = this.sim.bufferTimer > 0;
        const fill = active ? 0x136348 : ready ? 0x0b3a32 : 0x071a26;
        const stroke = active || ready ? 0x54ffb5 : 0x295966;

        bg.fillStyle(fill, 0.92);
        bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 9);
        bg.lineStyle(2, stroke, 0.9);
        bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 9);

        const label = active
          ? 'ACTIVE'
          : ready
            ? this.isTouchDevice
              ? 'READY'
              : '[SPC] READY'
            : `${Math.ceil(this.sim.bufferCooldown)}s`;
        btn.titleText.setColor(ready || active ? '#8dffcd' : '#6c9aa8');
        btn.subText.setText(label);
      } else if (btn.id === 'vacuole') {
        const isPara = this.sim.cellType === 'paramecium';
        const ready = isPara && this.sim.vacuoleCharge >= 25;
        const fill = ready ? 0x104d5c : 0x071824;
        const stroke = ready ? 0x6bf7ff : 0x224a59;

        bg.fillStyle(fill, isPara ? 0.92 : 0.45);
        bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 9);
        bg.lineStyle(2, stroke, isPara ? 0.9 : 0.35);
        bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 9);

        if (isPara) {
          bg.fillStyle(0x63f5ff, 0.85);
          bg.fillRoundedRect(-hw + 4, hh - 5, ((btn.width - 8) * this.sim.vacuoleCharge) / 100, 3, 1.5);
        }

        btn.titleText.setColor(isPara ? '#a6f9ff' : '#4a6b78');
        btn.subText.setText(
          !isPara
            ? 'RBC N/A'
            : ready
              ? this.isTouchDevice
                ? 'PUMP!'
                : '[V] PUMP!'
              : `${Math.floor(this.sim.vacuoleCharge)}%`
        );
      }
    }
  }

  public getDebugState(): GameDebugState {
    const openAquaporins = this.sim.gates.filter((g) => g.kind === 'aquaporin' && g.open).length;
    const openSoluteGates = this.sim.gates.filter((g) => g.kind === 'solute' && g.open).length;
    return {
      screen: this.isPaused ? 'paused' : this.sim.screen,
      score: Math.floor(this.sim.score),
      highScore: this.sim.highScore,
      lives: this.sim.lives,
      wave: this.sim.waveNumber,
      totalWaves: WAVES.length,
      waveProgress: Number((this.sim.waveTime / this.sim.waveConfig.durationSec).toFixed(3)),
      cellType: this.sim.cellType,
      tonicity: this.sim.getTonicity(),
      volume: Number(this.sim.volume.toFixed(1)),
      extSolute: Number(this.sim.extSolute.toFixed(2)),
      intSolute: Number(this.sim.intSolute.toFixed(2)),
      osmoticGradient: Number(this.sim.getOsmoticGradient().toFixed(2)),
      vacuoleCharge: Number(this.sim.vacuoleCharge.toFixed(1)),
      bufferCooldown: Number(this.sim.bufferCooldown.toFixed(1)),
      activeTears: this.sim.tears.length,
      jammedGates: this.sim.gates.filter((g) => g.jammed).length,
      overheatedGates: this.sim.gates.filter((g) => g.overheated).length,
      failReason: this.sim.failReason,
      player: {
        openAquaporins,
        openSoluteGates,
        muted: this.audio.isMuted(),
      },
    };
  }
}

import Phaser from 'phaser';
import { gameAudio } from '../audio';
import {
  BASE_COLORS,
  BASE_LETTERS,
  COMPLEMENT_MAP,
  FONT_DISPLAY,
  FONT_MONO,
  formatTimeMs,
  NODE_SPACING_X,
  START_TRACK_X,
  TRACKS,
} from '../config';
import { getSave, persistSave } from '../storage';
import { BaseLetter, PowerUpType, RunResult, TrackConfig, TrackNode } from '../types';

interface FloatingPopup {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface NodeVisual {
  container: Phaser.GameObjects.Container;
  tileBg?: Phaser.GameObjects.Rectangle;
  letterText?: Phaser.GameObjects.Text;
  pairedBg?: Phaser.GameObjects.Rectangle;
  pairedText?: Phaser.GameObjects.Text;
  sprite?: Phaser.GameObjects.Sprite;
  tagText?: Phaser.GameObjects.Text;
}

interface ControlButtonUI {
  id: string;
  bg: Phaser.GameObjects.Rectangle;
  mainText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  baseColor: number;
  darkColor: number;
}

export class RaceScene extends Phaser.Scene {
  private track!: TrackConfig;
  private nodes: TrackNode[] = [];
  private nodeVisuals: Map<number, NodeVisual> = new Map();

  // Core simulation state
  private cartWorldX = 120;
  private cartSpeed = 220;
  private cartStunTimer = 0;
  private cartFlashTimer = 0;
  private proofreaderDist = 230;
  private proofreaderLunge = 0;

  private activeNodeIndex = 0;
  private finishWorldX = 4000;

  private score = 0;
  private combo = 0;
  private maxCombo = 0;
  private matchedCount = 0;
  private mismatchCount = 0;
  private stitchesCount = 0;
  private lives = 3;

  private elapsedMs = 0;
  private mitosisRemainingSec = 60;
  private pulseCharge = 0; // 0..100
  private surgeTimer = 0;
  private echoCharges = 0;
  private echoCooldown = 0;

  // Fork collapse dynamic turbulence
  private forkCollapseTimer = 0;
  private nextForkCollapseAt = 16;
  private waveTime = 0;
  private cameraShake = 0;
  private pulseWaveRadius = -1;
  private pulseWaveAlpha = 0;
  private ligaseBeamTimer = 0;
  private ligaseBeamTargetX = 0;
  private ligaseBeamTargetY = 0;

  private isPaused = false;
  private isEnded = false;
  private prevGamepadButtons: boolean[] = [];

  // Visual layers
  private bgTile!: Phaser.GameObjects.TileSprite;
  private midTile!: Phaser.GameObjects.TileSprite;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private nodesLayer!: Phaser.GameObjects.Container;

  private cartSprite!: Phaser.GameObjects.Sprite;
  private echoSprite!: Phaser.GameObjects.Sprite;
  private helicaseSprite!: Phaser.GameObjects.Sprite;
  private proofreaderSprite!: Phaser.GameObjects.Sprite;
  private thrusterEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  // HUD elements
  private hudTopBar!: Phaser.GameObjects.Rectangle;
  private trackLabel!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private mitosisText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private progressBg!: Phaser.GameObjects.Rectangle;
  private progressFill!: Phaser.GameObjects.Rectangle;
  private statusBanner!: Phaser.GameObjects.Text;
  private targetPromptText!: Phaser.GameObjects.Text;
  private laggingLabel!: Phaser.GameObjects.Text;
  private leadingLabel!: Phaser.GameObjects.Text;
  private pauseBtn!: Phaser.GameObjects.Rectangle;
  private pauseBtnText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Rectangle;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Bottom touch/click control dock
  private dockBg!: Phaser.GameObjects.Rectangle;
  private controlButtons: ControlButtonUI[] = [];

  // Overlay for pause / game over
  private overlayGroup!: Phaser.GameObjects.Container;
  private overlayDim!: Phaser.GameObjects.Rectangle;
  private overlayBox!: Phaser.GameObjects.Rectangle;
  private overlayTitle!: Phaser.GameObjects.Text;
  private overlayBody!: Phaser.GameObjects.Text;
  private overlayBtn1!: Phaser.GameObjects.Rectangle;
  private overlayBtn1Text!: Phaser.GameObjects.Text;
  private overlayBtn2!: Phaser.GameObjects.Rectangle;
  private overlayBtn2Text!: Phaser.GameObjects.Text;
  private overlayBtn3!: Phaser.GameObjects.Rectangle;
  private overlayBtn3Text!: Phaser.GameObjects.Text;

  private popups: FloatingPopup[] = [];
  private bannerTimer = 0;

  constructor() {
    super({ key: 'RaceScene' });
  }

  init(data?: { trackId?: number }): void {
    const id = data?.trackId ?? 1;
    this.track = TRACKS[Math.max(0, Math.min(TRACKS.length - 1, id - 1))];

    this.nodes = [];
    this.nodeVisuals = new Map();
    this.popups = [];
    this.controlButtons = [];

    this.cartWorldX = 120;
    this.cartSpeed = this.getTargetBaseSpeed();
    this.cartStunTimer = 0;
    this.cartFlashTimer = 0;
    this.proofreaderDist = 240;
    this.proofreaderLunge = 0;

    this.activeNodeIndex = 0;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.matchedCount = 0;
    this.mismatchCount = 0;
    this.stitchesCount = 0;
    this.lives = 3;

    this.elapsedMs = 0;
    this.mitosisRemainingSec = this.track.mitosisLimitSec;
    this.pulseCharge = 25;
    this.surgeTimer = 0;
    this.echoCharges = 0;
    this.echoCooldown = 0;

    this.forkCollapseTimer = 0;
    this.nextForkCollapseAt = 13;
    this.waveTime = 0;
    this.cameraShake = 0;
    this.pulseWaveRadius = -1;
    this.pulseWaveAlpha = 0;
    this.ligaseBeamTimer = 0;
    this.bannerTimer = 0;

    this.isPaused = false;
    this.isEnded = false;
    this.prevGamepadButtons = [];
  }

  private getTargetBaseSpeed(): number {
    const upg = getSave().upgrades;
    return this.track.baseSpeed * (1 + upg.speedBoost * 0.12);
  }

  private buildTrackNodes(): void {
    // Deterministic seeded PRNG per track so speed-runs are fair and repeatable
    let seed = this.track.id * 9301 + 49297;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const powerups: PowerUpType[] = ['surge', 'echo', 'pulse'];
    let pIdx = 0;

    for (let i = 0; i < this.track.nodeCount; i++) {
      const worldX = START_TRACK_X + i * NODE_SPACING_X;

      // Power-up capsules at steady intervals
      if (i > 3 && i % this.track.powerupInterval === 0 && i < this.track.nodeCount - 2) {
        this.nodes.push({
          index: i,
          worldX,
          kind: 'powerup',
          powerupType: powerups[pIdx % powerups.length],
          resolved: false,
          failed: false,
        });
        pIdx += 1;
        continue;
      }

      // Okazaki fragment gaps on the lagging strand
      if (i > 2 && i % this.track.okazakiInterval === 0) {
        this.nodes.push({
          index: i,
          worldX,
          kind: 'okazaki',
          resolved: false,
          failed: false,
        });
        continue;
      }

      // UV Damage Bursts on Track 2+
      if (i > 4 && this.track.uvChance > 0 && rand() < this.track.uvChance) {
        this.nodes.push({
          index: i,
          worldX,
          kind: 'uv',
          resolved: false,
          failed: false,
        });
        continue;
      }

      // Standard Leading Strand nucleotide tile (A, T, C, G)
      const templateBase = BASE_LETTERS[Math.floor(rand() * 4)];
      this.nodes.push({
        index: i,
        worldX,
        kind: 'base',
        templateBase,
        expectedBase: COMPLEMENT_MAP[templateBase],
        resolved: false,
        failed: false,
      });
    }

    this.finishWorldX = START_TRACK_X + this.track.nodeCount * NODE_SPACING_X + 120;
  }

  create(): void {
    const { width, height } = this.scale;
    this.buildTrackNodes();

    // Parallax cellular backgrounds
    this.bgTile = this.add.tileSprite(0, 0, width, height, 'bio_bg').setOrigin(0, 0);
    this.midTile = this.add
      .tileSprite(0, 0, width, height, 'bio_mid_parallax')
      .setOrigin(0, 0)
      .setAlpha(0.42);

    // Track & strand rails graphics layer
    this.trackGfx = this.add.graphics();
    this.nodesLayer = this.add.container(0, 0);

    // Build visual objects for all track nodes
    this.createNodeVisuals();

    // Thruster particle emitter behind cart
    this.thrusterEmitter = this.add.particles(0, 0, 'glow_dot', {
      speedX: { min: -220, max: -90 },
      speedY: { min: -28, max: 28 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 320,
      tint: [0x1ce8ff, 0x22f58a],
      frequency: 30,
      quantity: 1,
    });

    // Helicase Unzipper ahead of player
    this.helicaseSprite = this.add.sprite(0, 0, 'helicase_unzipper_anim');
    this.helicaseSprite.play('helicase_spin');

    // Proofreader Drone trailing behind player
    this.proofreaderSprite = this.add.sprite(0, 0, 'proofreader_drone');

    // Helper Protein Echo hologram (hidden until active)
    this.echoSprite = this.add
      .sprite(0, 0, 'polymerase_cart')
      .setTint(0x1ce8ff)
      .setAlpha(0)
      .setVisible(false);

    // Player Polymerase Rail-Cart
    this.cartSprite = this.add.sprite(0, 0, 'polymerase_cart_anim');
    this.cartSprite.play('cart_cruise');

    // Laser beams, pulse rings, hit sparks
    this.fxGfx = this.add.graphics();

    // Build HUD & Bottom Control Dock
    this.createHud();
    this.createControlDock();
    this.createOverlay();

    // Bind keyboard inputs
    this.bindKeyboard();

    this.layout(width, height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.unbindKeyboard();
    });

    this.showBanner(`${this.track.name} — UNZIP & MATCH 5' → 3'!`, '#1ce8ff', 2.2);
    this.renderWorld();
    this.publishState();
  }

  private createNodeVisuals(): void {
    for (const node of this.nodes) {
      const container = this.add.container(0, 0);
      const vis: NodeVisual = { container };

      if (node.kind === 'base' && node.templateBase) {
        const info = BASE_COLORS[node.templateBase];
        const tileBg = this.add
          .rectangle(0, 0, 50, 50, info.dark, 0.96)
          .setStrokeStyle(3, info.hex, 1);
        const letterText = this.add
          .text(0, 0, node.templateBase, {
            fontFamily: FONT_DISPLAY,
            fontSize: '26px',
            fontStyle: 'bold',
            color: info.css,
          })
          .setOrigin(0.5);

        // Paired complementary slot (appears directly above when matched)
        const expInfo = BASE_COLORS[node.expectedBase!];
        const pairedBg = this.add
          .rectangle(0, -56, 44, 40, expInfo.dark, 0.95)
          .setStrokeStyle(2, expInfo.hex, 1)
          .setVisible(false);
        const pairedText = this.add
          .text(0, -56, node.expectedBase!, {
            fontFamily: FONT_DISPLAY,
            fontSize: '22px',
            fontStyle: 'bold',
            color: expInfo.css,
          })
          .setOrigin(0.5)
          .setVisible(false);

        container.add([tileBg, letterText, pairedBg, pairedText]);
        vis.tileBg = tileBg;
        vis.letterText = letterText;
        vis.pairedBg = pairedBg;
        vis.pairedText = pairedText;
      } else if (node.kind === 'okazaki') {
        const tileBg = this.add
          .rectangle(0, 0, 86, 42, 0x2c124f, 0.94)
          .setStrokeStyle(3, 0xffb82e, 1);
        const tagText = this.add
          .text(0, 0, 'OKAZAKI\nGAP', {
            fontFamily: FONT_DISPLAY,
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#ffb82e',
            align: 'center',
          })
          .setOrigin(0.5);
        container.add([tileBg, tagText]);
        vis.tileBg = tileBg;
        vis.tagText = tagText;
      } else if (node.kind === 'uv') {
        const sprite = this.add.sprite(0, 0, 'uv_hazard').setScale(0.28);
        const tagText = this.add
          .text(0, -40, 'UV BURST', {
            fontFamily: FONT_MONO,
            fontSize: '11px',
            color: '#ff66e0',
            backgroundColor: '#1b0830cc',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5);
        container.add([sprite, tagText]);
        vis.sprite = sprite;
        vis.tagText = tagText;
      } else if (node.kind === 'powerup' && node.powerupType) {
        const frame = node.powerupType === 'surge' ? 0 : node.powerupType === 'echo' ? 1 : 2;
        const label =
          node.powerupType === 'surge'
            ? 'ATP SURGE'
            : node.powerupType === 'echo'
              ? 'ECHO BOT'
              : 'PULSE CORE';
        const col =
          node.powerupType === 'surge'
            ? '#22f58a'
            : node.powerupType === 'echo'
              ? '#1ce8ff'
              : '#ff66d9';

        const sprite = this.add.sprite(0, 0, 'powerup_orbs', frame).setScale(0.26);
        const tagText = this.add
          .text(0, -38, label, {
            fontFamily: FONT_MONO,
            fontSize: '11px',
            color: col,
            backgroundColor: '#091532cc',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5);
        container.add([sprite, tagText]);
        vis.sprite = sprite;
        vis.tagText = tagText;
      }

      this.nodesLayer.add(container);
      this.nodeVisuals.set(node.index, vis);
    }
  }

  private createHud(): void {
    this.hudTopBar = this.add.rectangle(0, 0, 1280, 56, 0x070d24, 0.88).setOrigin(0, 0);

    this.trackLabel = this.add
      .text(0, 0, `${this.track.name}`, {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#1ce8ff',
      })
      .setOrigin(0, 0.5);

    this.progressBg = this.add
      .rectangle(0, 0, 180, 10, 0x15234a, 1)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1, 0x1ce8ff, 0.55);
    this.progressFill = this.add.rectangle(0, 0, 0, 8, 0x22f58a, 1).setOrigin(0, 0.5);

    this.timerText = this.add
      .text(0, 0, '00:00.00', {
        fontFamily: FONT_MONO,
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.mitosisText = this.add
      .text(0, 0, `MITOSIS: ${this.mitosisRemainingSec.toFixed(1)}s`, {
        fontFamily: FONT_MONO,
        fontSize: '13px',
        color: '#ffb82e',
      })
      .setOrigin(0.5);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(1, 0.5);

    this.comboText = this.add
      .text(0, 0, 'COMBO x0', {
        fontFamily: FONT_MONO,
        fontSize: '12px',
        color: '#22f58a',
      })
      .setOrigin(1, 0.5);

    // Pause & Mute buttons top-right
    this.pauseBtn = this.add
      .rectangle(0, 0, 44, 34, 0x12204a, 0.95)
      .setStrokeStyle(2, 0x1ce8ff, 0.8)
      .setInteractive({ useHandCursor: true });
    this.pauseBtnText = this.add
      .text(0, 0, 'II', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.pauseBtn.on('pointerdown', () => this.togglePause());

    this.muteBtn = this.add
      .rectangle(0, 0, 44, 34, 0x12204a, 0.95)
      .setStrokeStyle(2, 0x1ce8ff, 0.8)
      .setInteractive({ useHandCursor: true });
    this.muteBtnText = this.add
      .text(0, 0, gameAudio.isMuted() ? 'M' : '♪', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.muteBtn.on('pointerdown', () => {
      const muted = gameAudio.toggleMute();
      this.muteBtnText.setText(muted ? 'M' : '♪');
    });

    // Dynamic alert banner & next-node cue
    this.statusBanner = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#1ce8ff',
        backgroundColor: '#07112ccc',
        padding: { x: 14, y: 5 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.targetPromptText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#091532dd',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5);

    this.laggingLabel = this.add
      .text(0, 0, "3' ← 5' LAGGING", {
        fontFamily: FONT_MONO,
        fontSize: '11px',
        color: '#ff7ec4',
        backgroundColor: '#1a0928cc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0, 0.5);

    this.leadingLabel = this.add
      .text(0, 0, "5' → 3' LEADING", {
        fontFamily: FONT_MONO,
        fontSize: '11px',
        color: '#4cf0ff',
        backgroundColor: '#071d36cc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0, 0.5);
  }

  private createControlDock(): void {
    this.dockBg = this.add
      .rectangle(0, 0, 1280, 96, 0x060c22, 0.92)
      .setOrigin(0, 1)
      .setStrokeStyle(2, 0x1ce8ff, 0.35);

    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;

    const specs: Array<{
      id: string;
      main: string;
      sub: string;
      color: number;
      dark: number;
      action: () => void;
    }> = [
      {
        id: 'A',
        main: 'A',
        sub: isCoarse ? 'ADENINE' : 'KEY A / 1',
        color: BASE_COLORS.A.hex,
        dark: BASE_COLORS.A.dark,
        action: () => this.handleBaseInput('A'),
      },
      {
        id: 'T',
        main: 'T',
        sub: isCoarse ? 'THYMINE' : 'KEY S / 2',
        color: BASE_COLORS.T.hex,
        dark: BASE_COLORS.T.dark,
        action: () => this.handleBaseInput('T'),
      },
      {
        id: 'C',
        main: 'C',
        sub: isCoarse ? 'CYTOSINE' : 'KEY D / 3',
        color: BASE_COLORS.C.hex,
        dark: BASE_COLORS.C.dark,
        action: () => this.handleBaseInput('C'),
      },
      {
        id: 'G',
        main: 'G',
        sub: isCoarse ? 'GUANINE' : 'KEY F / 4',
        color: BASE_COLORS.G.hex,
        dark: BASE_COLORS.G.dark,
        action: () => this.handleBaseInput('G'),
      },
      {
        id: 'STITCH',
        main: 'STITCH',
        sub: isCoarse ? 'LIGASE / UV' : 'SPACE',
        color: 0xffb82e,
        dark: 0x3b2609,
        action: () => this.handleStitchInput(),
      },
      {
        id: 'PULSE',
        main: 'PULSE 25%',
        sub: isCoarse ? 'NOVA WAVE' : 'KEY E',
        color: 0xff3ca6,
        dark: 0x380c33,
        action: () => this.handlePulseInput(),
      },
    ];

    for (const sp of specs) {
      const bg = this.add
        .rectangle(0, 0, 120, 62, sp.dark, 0.96)
        .setStrokeStyle(3, sp.color, 0.95)
        .setInteractive({ useHandCursor: true });

      const mainText = this.add
        .text(0, 0, sp.main, {
          fontFamily: FONT_DISPLAY,
          fontSize: '22px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const subText = this.add
        .text(0, 0, sp.sub, {
          fontFamily: FONT_MONO,
          fontSize: '10px',
          color: '#c9e6ff',
        })
        .setOrigin(0.5);

      bg.on('pointerdown', () => {
        gameAudio.unlockAndPlayBgm();
        this.flashButton(bg, sp.color, sp.dark);
        sp.action();
      });

      this.controlButtons.push({
        id: sp.id,
        bg,
        mainText,
        subText,
        baseColor: sp.color,
        darkColor: sp.dark,
      });
    }
  }

  private flashButton(bg: Phaser.GameObjects.Rectangle, bright: number, dark: number): void {
    bg.setFillStyle(bright, 0.65);
    this.time.delayedCall(100, () => {
      if (bg.scene) bg.setFillStyle(dark, 0.96);
    });
  }

  private createOverlay(): void {
    this.overlayGroup = this.add.container(0, 0).setVisible(false).setDepth(50);

    this.overlayDim = this.add.rectangle(0, 0, 1280, 720, 0x040714, 0.78).setInteractive();
    this.overlayBox = this.add
      .rectangle(0, 0, 480, 290, 0x0b1638, 0.97)
      .setStrokeStyle(3, 0x1ce8ff, 0.95);

    this.overlayTitle = this.add
      .text(0, 0, 'PAUSED', {
        fontFamily: FONT_DISPLAY,
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#1ce8ff',
      })
      .setOrigin(0.5);

    this.overlayBody = this.add
      .text(0, 0, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        color: '#cde7ff',
        align: 'center',
      })
      .setOrigin(0.5);

    this.overlayBtn1 = this.add
      .rectangle(0, 0, 180, 44, 0x10a878, 1)
      .setStrokeStyle(2, 0x22f58a, 1)
      .setInteractive({ useHandCursor: true });
    this.overlayBtn1Text = this.add
      .text(0, 0, 'RESUME', {
        fontFamily: FONT_DISPLAY,
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#04121c',
      })
      .setOrigin(0.5);

    this.overlayBtn2 = this.add
      .rectangle(0, 0, 150, 44, 0x16224d, 0.95)
      .setStrokeStyle(2, 0x1ce8ff, 0.9)
      .setInteractive({ useHandCursor: true });
    this.overlayBtn2Text = this.add
      .text(0, 0, 'LAB UPGRADES', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#1ce8ff',
      })
      .setOrigin(0.5);

    this.overlayBtn3 = this.add
      .rectangle(0, 0, 130, 44, 0x26184a, 0.95)
      .setStrokeStyle(2, 0xff3ca6, 0.9)
      .setInteractive({ useHandCursor: true });
    this.overlayBtn3Text = this.add
      .text(0, 0, 'TITLE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ff96d0',
      })
      .setOrigin(0.5);

    this.overlayBtn1.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      if (this.isEnded) {
        this.scene.restart({ trackId: this.track.id });
      } else {
        this.togglePause();
      }
    });

    this.overlayBtn2.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      this.scene.start('LabScene', { returnTrackId: this.track.id });
    });

    this.overlayBtn3.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      this.scene.start('TitleScene', { trackId: this.track.id });
    });

    this.overlayGroup.add([
      this.overlayDim,
      this.overlayBox,
      this.overlayTitle,
      this.overlayBody,
      this.overlayBtn1,
      this.overlayBtn1Text,
      this.overlayBtn2,
      this.overlayBtn2Text,
      this.overlayBtn3,
      this.overlayBtn3Text,
    ]);
  }

  private onKeyDown = (ev: KeyboardEvent): void => {
    if (ev.repeat) return;
    gameAudio.unlockAndPlayBgm();
    const code = ev.code;

    if (code === 'KeyP' || code === 'Escape') {
      if (!this.isEnded) this.togglePause();
      return;
    }
    if (code === 'KeyM') {
      const muted = gameAudio.toggleMute();
      this.muteBtnText.setText(muted ? 'M' : '♪');
      return;
    }

    if (this.isPaused || this.isEnded) return;

    if (code === 'KeyA' || code === 'Digit1') this.pressButtonAndHandle('A');
    else if (code === 'KeyS' || code === 'Digit2') this.pressButtonAndHandle('T');
    else if (code === 'KeyD' || code === 'Digit3') this.pressButtonAndHandle('C');
    else if (code === 'KeyF' || code === 'Digit4') this.pressButtonAndHandle('G');
    else if (code === 'Space' || code === 'Digit5') {
      ev.preventDefault();
      this.pressButtonAndHandle('STITCH');
    } else if (code === 'KeyE' || code === 'KeyQ' || code === 'ShiftLeft' || code === 'ShiftRight') {
      this.pressButtonAndHandle('PULSE');
    }
  };

  private pressButtonAndHandle(id: string): void {
    const btn = this.controlButtons.find((b) => b.id === id);
    if (btn) this.flashButton(btn.bg, btn.baseColor, btn.darkColor);
    if (id === 'A' || id === 'T' || id === 'C' || id === 'G') {
      this.handleBaseInput(id);
    } else if (id === 'STITCH') {
      this.handleStitchInput();
    } else if (id === 'PULSE') {
      this.handlePulseInput();
    }
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', this.onKeyDown);
  }

  private unbindKeyboard(): void {
    window.removeEventListener('keydown', this.onKeyDown);
  }

  public togglePause(): void {
    if (this.isEnded) return;
    this.isPaused = !this.isPaused;
    this.overlayTitle.setText('RACE PAUSED').setColor('#1ce8ff');
    this.overlayBody.setText(
      `Track: ${this.track.name}\nMatch A↔T & C↔G on the 5'→3' Leading Strand\nStitch Okazaki Gaps & Clear UV Bursts with SPACE`,
    );
    this.overlayBtn1Text.setText('RESUME');
    this.overlayGroup.setVisible(this.isPaused);
    this.publishState();
  }

  public handleBaseInput(base: BaseLetter): void {
    if (this.isPaused || this.isEnded) return;
    const node = this.getNextActionableNode();
    if (!node) return;

    // Allow matching when the node is within comfortable sight/action range
    const dist = node.worldX - this.cartWorldX;
    if (dist > 340) {
      this.spawnPopup(this.getCartScreenX() + 40, this.getCartScreenY() - 46, 'TOO FAR!', '#94b8db');
      return;
    }

    if (node.kind !== 'base') {
      // Pressing a nucleotide on an Okazaki gap or UV burst reminds the player to use Ligase/Space
      this.spawnPopup(
        this.getCartScreenX() + 30,
        this.getCartScreenY() - 48,
        node.kind === 'okazaki' ? 'USE LIGASE [SPACE]!' : 'CLEAR UV [SPACE]!',
        '#ffb82e',
      );
      return;
    }

    if (base === node.expectedBase) {
      this.resolveBaseSuccess(node, false);
    } else {
      this.triggerProofreaderPenalty(node, base);
    }
  }

  public handleStitchInput(): void {
    if (this.isPaused || this.isEnded) return;
    const node = this.getNextActionableNode();
    if (!node) return;

    const upg = getSave().upgrades;
    const windowRange = 320 * (1 + upg.ligaseWindow * 0.25);
    const dist = node.worldX - this.cartWorldX;
    if (dist > windowRange) {
      this.spawnPopup(this.getCartScreenX() + 30, this.getCartScreenY() - 46, 'APPROACH GAP!', '#ffb82e');
      return;
    }

    if (node.kind === 'okazaki') {
      node.resolved = true;
      this.stitchesCount += 1;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);

      const bonusPts = 220 + this.combo * 15 + upg.ligaseWindow * 40;
      this.score += bonusPts;
      this.addPulseCharge(16);
      this.cartSpeed = Math.max(this.cartSpeed, this.getTargetBaseSpeed() * 1.28);
      this.proofreaderDist = Math.min(280, this.proofreaderDist + 24);

      // Update Okazaki node visual to welded green
      const vis = this.nodeVisuals.get(node.index);
      if (vis?.tileBg && vis.tagText) {
        vis.tileBg.setFillStyle(0x0b4f32, 0.95).setStrokeStyle(3, 0x22f58a, 1);
        vis.tagText.setText('LIGASE\nWELDED!').setColor('#22f58a');
      }

      this.ligaseBeamTimer = 0.28;
      this.ligaseBeamTargetX = this.worldToScreenX(node.worldX);
      this.ligaseBeamTargetY = this.getStrandY(node.worldX, 'lagging');

      gameAudio.playSfx('ligase_stitch');
      this.spawnPopup(this.ligaseBeamTargetX, this.ligaseBeamTargetY - 26, `STITCHED! +${bonusPts}`, '#22f58a');
      this.advanceActiveNode();
      this.publishState();
      return;
    }

    if (node.kind === 'uv') {
      node.resolved = true;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const pts = 180 + this.combo * 10;
      this.score += pts;
      this.addPulseCharge(14);
      const vis = this.nodeVisuals.get(node.index);
      if (vis) vis.container.setVisible(false);

      this.ligaseBeamTimer = 0.22;
      this.ligaseBeamTargetX = this.worldToScreenX(node.worldX);
      this.ligaseBeamTargetY = this.getStrandY(node.worldX, 'leading');

      gameAudio.playSfx('uv_clear');
      this.spawnPopup(this.ligaseBeamTargetX, this.ligaseBeamTargetY - 30, `UV CLEARED! +${pts}`, '#ff7ae6');
      this.advanceActiveNode();
      this.publishState();
      return;
    }

    this.spawnPopup(
      this.getCartScreenX() + 30,
      this.getCartScreenY() - 48,
      `MATCH ${node.templateBase} → ${node.expectedBase}!`,
      '#1ce8ff',
    );
  }

  public handlePulseInput(): void {
    if (this.isPaused || this.isEnded) return;
    if (this.pulseCharge < 100) {
      this.spawnPopup(
        this.getCartScreenX(),
        this.getCartScreenY() - 56,
        `PULSE ${Math.floor(this.pulseCharge)}%`,
        '#ff66d9',
      );
      return;
    }

    this.pulseCharge = 0;
    this.pulseWaveRadius = 24;
    this.pulseWaveAlpha = 1;
    this.cameraShake = 0.32;
    this.proofreaderDist = Math.min(300, this.proofreaderDist + 110);

    // Clear all UV hazards & auto-complete the next 3 nodes ahead!
    let cleared = 0;
    for (let i = this.activeNodeIndex; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      if (n.resolved) continue;
      if (n.kind === 'uv') {
        n.resolved = true;
        const vis = this.nodeVisuals.get(n.index);
        if (vis) vis.container.setVisible(false);
        this.score += 150;
        cleared += 1;
      } else if (cleared < 3 && n.worldX - this.cartWorldX < 620) {
        if (n.kind === 'base') {
          this.resolveBaseSuccess(n, true);
          cleared += 1;
        } else if (n.kind === 'okazaki') {
          n.resolved = true;
          this.stitchesCount += 1;
          const vis = this.nodeVisuals.get(n.index);
          if (vis?.tileBg && vis.tagText) {
            vis.tileBg.setFillStyle(0x0b4f32, 0.95).setStrokeStyle(3, 0x22f58a, 1);
            vis.tagText.setText('PULSE\nWELDED').setColor('#22f58a');
          }
          this.score += 200;
          cleared += 1;
        }
      }
    }

    this.advanceActiveNode();
    gameAudio.playSfx('pulse_blast');
    this.showBanner('MOLECULAR PULSE NOVA!', '#ff66d9', 1.5);
    this.publishState();
  }

  private resolveBaseSuccess(node: TrackNode, byEcho: boolean): void {
    node.resolved = true;
    node.resolvedByEcho = byEcho;
    this.matchedCount += 1;
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);

    const surgeMult = this.surgeTimer > 0 ? 1.5 : 1.0;
    const pts = Math.round((100 + Math.min(this.combo, 20) * 15) * surgeMult);
    this.score += pts;

    if (!byEcho) {
      this.addPulseCharge(11);
      // Speed surge on every 10-combo milestone!
      if (this.combo > 0 && this.combo % 10 === 0) {
        this.triggerSpeedSurge(3.2);
      }
    }

    this.cartSpeed = Math.max(this.cartSpeed, this.getTargetBaseSpeed() * (1.1 + Math.min(this.combo, 12) * 0.025));
    this.proofreaderDist = Math.min(285, this.proofreaderDist + 14);

    // Reveal paired nucleotide tile on the node
    const vis = this.nodeVisuals.get(node.index);
    if (vis?.pairedBg && vis.pairedText) {
      vis.pairedBg.setVisible(true);
      vis.pairedText.setVisible(true);
    }

    const sx = this.worldToScreenX(node.worldX);
    const sy = this.getStrandY(node.worldX, 'leading');
    const col = BASE_COLORS[node.expectedBase!].css;

    if (byEcho) {
      gameAudio.playSfx('pair_ok', { rate: 1.25 });
      this.spawnPopup(sx, sy - 70, `ECHO ${node.templateBase}-${node.expectedBase} +${pts}`, '#1ce8ff');
    } else if (this.combo >= 5 && this.combo % 5 === 0) {
      gameAudio.playSfx('pair_combo', { rate: 1 + Math.min(this.combo, 15) * 0.02 });
      this.spawnPopup(sx, sy - 74, `${this.combo}x COMBO! +${pts}`, '#22f58a');
    } else {
      gameAudio.playSfx('pair_ok', { rate: 0.96 + Math.min(this.combo, 12) * 0.03 });
      this.spawnPopup(sx, sy - 70, `${node.templateBase}-${node.expectedBase} +${pts}`, col);
    }

    this.advanceActiveNode();
    this.publishState();
  }

  private triggerProofreaderPenalty(node: TrackNode, pressed: BaseLetter): void {
    const upg = getSave().upgrades;
    const resist = 1 - upg.backtrackResist * 0.25;

    this.mismatchCount += 1;
    this.combo = 0;
    this.cartStunTimer = 0.55 * resist;
    this.cartFlashTimer = 0.45;
    this.cameraShake = 0.26;
    this.proofreaderLunge = 1.0;

    // Backtrack knockback along the rail
    const knockback = 125 * resist;
    this.cartWorldX = Math.max(80, this.cartWorldX - knockback);
    this.cartSpeed = this.getTargetBaseSpeed() * 0.35;
    this.proofreaderDist = Math.max(48, this.proofreaderDist - 42 * resist);

    gameAudio.playSfx('mismatch_buzz');
    this.showBanner(
      `PROOFREADER BACKTRACK! ${node.templateBase} PAIRS WITH ${node.expectedBase} (NOT ${pressed})`,
      '#ff5277',
      1.7,
    );
    this.spawnPopup(this.getCartScreenX(), this.getCartScreenY() - 62, 'MISMATCH!', '#ff5277');
    this.publishState();
  }

  private triggerSpeedSurge(durationBase: number): void {
    const upg = getSave().upgrades;
    const dur = durationBase * (1 + upg.pulseCharge * 0.25);
    this.surgeTimer = Math.max(this.surgeTimer, dur);
    gameAudio.playSfx('surge_boost');
    this.showBanner('CELLULAR SPEED SURGE! +50% SCORE', '#22f58a', 1.4);
  }

  private addPulseCharge(amount: number): void {
    const upg = getSave().upgrades;
    const mult = 1 + upg.pulseCharge * 0.25;
    this.pulseCharge = Math.min(100, this.pulseCharge + amount * mult);
  }

  private getNextActionableNode(): TrackNode | null {
    for (let i = this.activeNodeIndex; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      if (!n.resolved && n.kind !== 'powerup') {
        return n;
      }
    }
    return null;
  }

  private advanceActiveNode(): void {
    while (this.activeNodeIndex < this.nodes.length && this.nodes[this.activeNodeIndex].resolved) {
      this.activeNodeIndex += 1;
    }
  }

  private showBanner(msg: string, color: string, durationSec: number): void {
    this.statusBanner.setText(msg).setColor(color).setVisible(true);
    this.bannerTimer = durationSec;
  }

  private spawnPopup(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: FONT_DISPLAY,
        fontSize: '18px',
        fontStyle: 'bold',
        color,
        stroke: '#050b1d',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(30);
    this.popups.push({ text, vy: -52, life: 0.78, maxLife: 0.78 });
  }

  private finishRun(won: boolean, reason: RunResult['reason']): void {
    if (this.isEnded) return;
    this.isEnded = true;

    const save = getSave();
    const upg = save.upgrades;
    const speedBonus = won ? Math.round(this.mitosisRemainingSec * (22 + upg.speedBoost * 8)) : 0;
    const finalScore = this.score + speedBonus;
    const atpEarned = won
      ? Math.round(80 + this.track.id * 45 + this.stitchesCount * (12 + upg.ligaseWindow * 6) + this.maxCombo * 3)
      : Math.max(20, Math.round(this.matchedCount * 3));

    save.atpCredits += atpEarned;
    save.highScore = Math.max(save.highScore, finalScore);

    let isNewBestTime = false;
    if (won) {
      if (this.track.id >= save.unlockedTrack && save.unlockedTrack < TRACKS.length) {
        save.unlockedTrack = this.track.id + 1;
      }
      const prevBest = save.bestTimesMs[this.track.id];
      if (!prevBest || this.elapsedMs < prevBest) {
        save.bestTimesMs[this.track.id] = Math.round(this.elapsedMs);
        isNewBestTime = true;
      }
    }

    void persistSave(save);

    const result: RunResult = {
      trackId: this.track.id,
      won,
      reason,
      score: finalScore,
      elapsedMs: Math.round(this.elapsedMs),
      matchedCount: this.matchedCount,
      mismatchCount: this.mismatchCount,
      stitchesCount: this.stitchesCount,
      maxCombo: this.maxCombo,
      atpEarned,
      isNewBestTime,
    };

    if (won) {
      this.scene.start('MitosisScene', { result });
    } else {
      gameAudio.playSfx('mismatch_buzz', { volume: 0.85 });
      this.overlayTitle
        .setText(reason === 'timeout' ? 'MITOSIS BEGAN!' : 'PROOFREADER INTERCEPT!')
        .setColor('#ff5277');
      this.overlayBody.setText(
        `Replication halted at ${Math.round(this.getProgress() * 100)}%\nScore: ${finalScore}  •  Earned +${atpEarned} ATP Credits\nUpgrade your Polymerase in the Bio-Lab or Retry!`,
      );
      this.overlayBtn1Text.setText('RETRY TRACK');
      this.overlayGroup.setVisible(true);
      this.publishState();
    }
  }

  private getProgress(): number {
    return Phaser.Math.Clamp(
      (this.cartWorldX - 120) / Math.max(1, this.finishWorldX - 120),
      0,
      1,
    );
  }

  private worldToScreenX(worldX: number): number {
    const anchorX = this.scale.width * 0.27;
    return anchorX + (worldX - this.cartWorldX);
  }

  private getCartScreenX(): number {
    return this.scale.width * 0.27;
  }

  private getTrackCenterY(): number {
    const h = this.scale.height;
    const topSafe = 58;
    const dockH = h < 480 ? 78 : 96;
    return topSafe + (h - topSafe - dockH) * 0.54;
  }

  private getStrandY(worldX: number, strand: 'leading' | 'lagging'): number {
    const centerY = this.getTrackCenterY();
    const h = this.scale.height;
    const maxSplit = Math.min(72, h * 0.145);
    const helicaseWorldX = this.cartWorldX + Math.min(420, this.scale.width * 0.44);

    // Smooth unzip transition around Helicase
    const dx = worldX - helicaseWorldX;
    const turbulence = this.forkCollapseTimer > 0 ? 1.55 : 1.0;
    const waveAmp = Math.min(20, h * 0.038) * turbulence;
    const wave = Math.sin(worldX * 0.0085 - this.waveTime * 2.8) * waveAmp;

    if (dx > 0) {
      // Closed twisting double helix ahead of Helicase
      const twist = Math.sin(worldX * 0.017 - this.waveTime * 4.2) * (maxSplit * 0.62);
      return centerY + (strand === 'leading' ? twist : -twist);
    }

    // Unzipped rails behind Helicase
    const openT = Phaser.Math.Clamp(-dx / 150, 0, 1);
    const split = openT * maxSplit;
    return strand === 'leading' ? centerY + split + wave : centerY - split + wave * 0.7;
  }

  private getCartScreenY(): number {
    return this.getStrandY(this.cartWorldX, 'leading');
  }

  public stepSimulation(dt: number): void {
    if (this.isPaused || this.isEnded) return;

    this.waveTime += dt;
    this.elapsedMs += dt * 1000;
    this.mitosisRemainingSec = Math.max(0, this.mitosisRemainingSec - dt);

    if (this.mitosisRemainingSec <= 0) {
      this.finishRun(false, 'timeout');
      return;
    }

    if (this.cartStunTimer > 0) this.cartStunTimer = Math.max(0, this.cartStunTimer - dt);
    if (this.cartFlashTimer > 0) this.cartFlashTimer = Math.max(0, this.cartFlashTimer - dt);
    if (this.surgeTimer > 0) this.surgeTimer = Math.max(0, this.surgeTimer - dt);
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt);
    if (this.proofreaderLunge > 0) this.proofreaderLunge = Math.max(0, this.proofreaderLunge - dt * 2.5);
    if (this.ligaseBeamTimer > 0) this.ligaseBeamTimer = Math.max(0, this.ligaseBeamTimer - dt);

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.statusBanner.setVisible(false);
    }

    // Pulse shockwave animation
    if (this.pulseWaveRadius >= 0) {
      this.pulseWaveRadius += dt * 1250;
      this.pulseWaveAlpha = Math.max(0, 1 - this.pulseWaveRadius / (this.scale.width * 0.95));
      if (this.pulseWaveAlpha <= 0) this.pulseWaveRadius = -1;
    }

    // Unpredictable Fork Collapse events on Tracks 3+
    if (this.track.forkCollapseEnabled) {
      if (this.forkCollapseTimer > 0) {
        this.forkCollapseTimer = Math.max(0, this.forkCollapseTimer - dt);
      } else if (this.elapsedMs / 1000 >= this.nextForkCollapseAt) {
        this.forkCollapseTimer = 4.2;
        this.nextForkCollapseAt = this.elapsedMs / 1000 + 16;
        this.cameraShake = 0.28;
        gameAudio.playSfx('uv_warn');
        this.showBanner('FORK COLLAPSE! RAIL TURBULENCE SURGE!', '#ffb82e', 2.0);
      }
    }

    // Compute desired speed
    const baseSpeed = this.getTargetBaseSpeed();
    const surgeMult = this.surgeTimer > 0 ? 1.48 : 1.0;
    const collapseMult = this.forkCollapseTimer > 0 ? 1.18 : 1.0;
    const targetSpeed = this.cartStunTimer > 0 ? baseSpeed * 0.25 : baseSpeed * surgeMult * collapseMult;
    this.cartSpeed = Phaser.Math.Linear(this.cartSpeed, targetSpeed, Math.min(1, dt * 5));

    // Check next unresolved node ahead
    const nextNode = this.nodes[this.activeNodeIndex];
    let canAdvance = true;

    if (nextNode && !nextNode.resolved) {
      const dist = nextNode.worldX - this.cartWorldX;

      // Auto-collect power-up capsules on touch
      if (nextNode.kind === 'powerup' && dist <= 46) {
        this.collectPowerUp(nextNode);
      } else if (nextNode.kind === 'uv' && dist <= 34) {
        // Collided with uncleared UV damage burst!
        nextNode.resolved = true;
        nextNode.failed = true;
        const vis = this.nodeVisuals.get(nextNode.index);
        if (vis) vis.container.setVisible(false);
        this.combo = 0;
        this.cartStunTimer = 0.7;
        this.cartFlashTimer = 0.5;
        this.cameraShake = 0.35;
        this.proofreaderDist = Math.max(40, this.proofreaderDist - 55);
        gameAudio.playSfx('mismatch_buzz');
        this.showBanner('UV DAMAGE HIT! CLEAR WITH SPACE!', '#ff66e0', 1.6);
        this.advanceActiveNode();
      } else if ((nextNode.kind === 'base' || nextNode.kind === 'okazaki') && dist <= 56) {
        // Hold at the node until matched/stitched while Proofreader creeps closer!
        canAdvance = false;
        this.cartSpeed = 0;
        this.proofreaderDist -= dt * 36;
      }
    }

    // Helper Protein Echo auto-matches upcoming base nodes
    if (this.echoCharges > 0) {
      this.echoCooldown = Math.max(0, this.echoCooldown - dt);
      const actionNode = this.getNextActionableNode();
      if (
        actionNode &&
        actionNode.kind === 'base' &&
        actionNode.worldX - this.cartWorldX < 230 &&
        this.echoCooldown <= 0
      ) {
        this.echoCharges -= 1;
        this.echoCooldown = 0.25;
        this.resolveBaseSuccess(actionNode, true);
      }
    }

    if (canAdvance) {
      this.cartWorldX += this.cartSpeed * dt;
      // Proofreader slowly recovers distance when player is cruising smoothly
      this.proofreaderDist = Math.min(265, this.proofreaderDist + dt * 10);
    }

    // Proofreader catch check
    if (this.proofreaderDist <= 28) {
      this.lives = Math.max(0, this.lives - 1);
      if (this.lives <= 0) {
        this.finishRun(false, 'proofreader');
        return;
      } else {
        this.proofreaderDist = 175;
        this.cartFlashTimer = 0.45;
        this.cameraShake = 0.3;
        gameAudio.playSfx('mismatch_buzz');
        this.showBanner(`PROOFREADER WARNING! (${this.lives} SHIELD LEFT)`, '#ff5277', 1.5);
      }
    }

    // Finish line check!
    if (this.cartWorldX >= this.finishWorldX) {
      this.finishRun(true, 'completed');
      return;
    }

    // Scroll backgrounds proportional to cart speed
    this.bgTile.tilePositionX += this.cartSpeed * dt * 0.16;
    this.midTile.tilePositionX += this.cartSpeed * dt * 0.48;

    // Update floating popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.text.y += p.vy * dt;
      p.text.setAlpha(Math.max(0, p.life / p.maxLife));
      if (p.life <= 0) {
        p.text.destroy();
        this.popups.splice(i, 1);
      }
    }

    this.renderWorld();
    this.updateHudText();
    this.publishState();
  }

  private collectPowerUp(node: TrackNode): void {
    node.resolved = true;
    const vis = this.nodeVisuals.get(node.index);
    if (vis) vis.container.setVisible(false);

    const sx = this.worldToScreenX(node.worldX);
    const sy = this.getStrandY(node.worldX, 'leading');

    if (node.powerupType === 'surge') {
      this.triggerSpeedSurge(4.5);
      this.spawnPopup(sx, sy - 46, 'ATP SPEED SURGE!', '#22f58a');
    } else if (node.powerupType === 'echo') {
      const bonus = getSave().upgrades.pulseCharge > 0 ? 1 : 0;
      this.echoCharges += 4 + bonus;
      gameAudio.playSfx('echo_spawn');
      this.showBanner('HELPER PROTEIN ECHO DEPLOYED!', '#1ce8ff', 1.5);
      this.spawnPopup(sx, sy - 46, `+${4 + bonus} AUTO-MATCHES`, '#1ce8ff');
    } else if (node.powerupType === 'pulse') {
      this.addPulseCharge(50);
      gameAudio.playSfx('pair_combo', { rate: 1.2 });
      this.spawnPopup(sx, sy - 46, '+50% PULSE CHARGE!', '#ff66d9');
    }

    this.advanceActiveNode();
  }

  private renderWorld(): void {
    const { width, height } = this.scale;
    const shakeX = this.cameraShake > 0 ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = this.cameraShake > 0 ? (Math.random() - 0.5) * 10 : 0;

    this.trackGfx.clear();
    this.fxGfx.clear();

    const startWorld = this.cartWorldX - width * 0.35;
    const endWorld = this.cartWorldX + width * 0.85;
    const helicaseWorldX = this.cartWorldX + Math.min(420, width * 0.44);

    // 1. Draw Hydrogen-Bond rungs ahead of Helicase (closed double helix)
    const rungStep = 28;
    const firstRung = Math.ceil(helicaseWorldX / rungStep) * rungStep;
    for (let wx = firstRung; wx < endWorld; wx += rungStep) {
      const sx = this.worldToScreenX(wx) + shakeX;
      const y1 = this.getStrandY(wx, 'leading') + shakeY;
      const y2 = this.getStrandY(wx, 'lagging') + shakeY;
      const col = BASE_COLORS[BASE_LETTERS[Math.abs(Math.floor(wx / rungStep)) % 4]].hex;
      this.trackGfx.lineStyle(3, col, 0.55);
      this.trackGfx.lineBetween(sx, y1, sx, y2);
    }

    // 2. Draw Lagging Strand Rail (Upper — 3' <- 5')
    this.trackGfx.lineStyle(10, 0xff3ca6, 0.16);
    this.strokeStrand(startWorld, endWorld, 'lagging', shakeX, shakeY);
    this.trackGfx.lineStyle(4, 0xff3ca6, 0.88);
    this.strokeStrand(startWorld, endWorld, 'lagging', shakeX, shakeY);

    // 3. Draw Leading Strand Rail (Lower — 5' -> 3')
    this.trackGfx.lineStyle(12, 0x1ce8ff, 0.2);
    this.strokeStrand(startWorld, endWorld, 'leading', shakeX, shakeY);
    this.trackGfx.lineStyle(4, 0x1ce8ff, 0.96);
    this.strokeStrand(startWorld, endWorld, 'leading', shakeX, shakeY);

    // 4. Crisp 5' -> 3' directional chevrons along the Leading Strand behind Helicase
    const arrowStep = 115;
    const firstArrow = Math.floor(startWorld / arrowStep) * arrowStep;
    this.trackGfx.lineStyle(2.5, 0x22f58a, 0.72);
    for (let wx = firstArrow; wx < helicaseWorldX - 30; wx += arrowStep) {
      const sx = this.worldToScreenX(wx) + shakeX;
      const sy = this.getStrandY(wx, 'leading') + 22 + shakeY;
      this.trackGfx.lineBetween(sx - 10, sy - 5, sx + 4, sy);
      this.trackGfx.lineBetween(sx - 10, sy + 5, sx + 4, sy);
    }

    // 5. Finish Line Mitosis Gate
    const finX = this.worldToScreenX(this.finishWorldX) + shakeX;
    if (finX > -80 && finX < width + 80) {
      const topY = this.getTrackCenterY() - 125 + shakeY;
      const botY = this.getTrackCenterY() + 125 + shakeY;
      this.trackGfx.lineStyle(6, 0x22f58a, 0.9);
      this.trackGfx.lineBetween(finX, topY, finX, botY);
      this.trackGfx.lineStyle(16, 0x22f58a, 0.22);
      this.trackGfx.lineBetween(finX, topY, finX, botY);
    }

    // 6. Position visible track nodes & highlight the next active node
    const nextAction = this.getNextActionableNode();
    for (const node of this.nodes) {
      const vis = this.nodeVisuals.get(node.index);
      if (!vis) continue;
      const sx = this.worldToScreenX(node.worldX) + shakeX;
      const inView = sx > -100 && sx < width + 100;
      if (!inView) {
        vis.container.setVisible(false);
        continue;
      }
      if ((node.kind === 'uv' || node.kind === 'powerup') && node.resolved) {
        vis.container.setVisible(false);
        continue;
      }

      const strand = node.kind === 'okazaki' ? 'lagging' : 'leading';
      const sy = this.getStrandY(node.worldX, strand) + shakeY;
      vis.container.setVisible(true).setPosition(sx, sy);

      // Subtle bob for powerups & pulse for active target
      if (node.kind === 'powerup') {
        vis.container.y += Math.sin(this.waveTime * 5 + node.index) * 6;
      }

      if (nextAction && node.index === nextAction.index) {
        const pulse = 1 + Math.sin(this.waveTime * 11) * 0.08;
        vis.container.setScale(pulse);

        // Glowing target lock ring around active node
        const ringCol =
          node.kind === 'base'
            ? BASE_COLORS[node.templateBase!].hex
            : node.kind === 'okazaki'
              ? 0xffb82e
              : 0xff66e0;
        this.fxGfx.lineStyle(3, ringCol, 0.85);
        this.fxGfx.strokeCircle(sx, sy, 36 + Math.sin(this.waveTime * 10) * 4);
      } else {
        vis.container.setScale(1);
      }
    }

    // 7. Position Helicase, Polymerase Cart, Echo, Proofreader
    const compact = height < 480;
    const cartX = this.getCartScreenX() + shakeX;
    const cartY = this.getStrandY(this.cartWorldX, 'leading') + shakeY;
    const cartYNext = this.getStrandY(this.cartWorldX + 24, 'leading') + shakeY;
    const cartAngle = Math.atan2(cartYNext - cartY, 24) * 0.45;

    this.cartSprite
      .setPosition(cartX, cartY - 12)
      .setRotation(cartAngle)
      .setScale(compact ? 0.24 : 0.31);

    if (this.cartFlashTimer > 0) {
      this.cartSprite.setTint(0xff4466).setTintMode(Phaser.TintModes.FILL);
    } else if (this.surgeTimer > 0) {
      this.cartSprite.setTint(0x22f58a).setTintMode(Phaser.TintModes.MULTIPLY);
    } else {
      this.cartSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }

    this.thrusterEmitter.setPosition(cartX - (compact ? 42 : 56), cartY - 8);

    // Helper Protein Echo hologram ahead of cart
    if (this.echoCharges > 0) {
      const echoWorldX = this.cartWorldX + 108;
      const echoX = this.worldToScreenX(echoWorldX) + shakeX;
      const echoY = this.getStrandY(echoWorldX, 'leading') - 14 + shakeY;
      this.echoSprite
        .setVisible(true)
        .setPosition(echoX, echoY)
        .setScale(compact ? 0.36 : 0.46)
        .setAlpha(0.55 + Math.sin(this.waveTime * 12) * 0.15);
    } else {
      this.echoSprite.setVisible(false);
    }

    // Helicase Unzipper at the replication fork
    const heliX = this.worldToScreenX(helicaseWorldX) + shakeX;
    const heliY = this.getTrackCenterY() + shakeY;
    this.helicaseSprite.setPosition(heliX, heliY).setScale(compact ? 0.2 : 0.26);

    // Proofreader Drone chasing from behind
    const prWorldX = this.cartWorldX - this.proofreaderDist + this.proofreaderLunge * 58;
    const prX = this.worldToScreenX(prWorldX) + shakeX;
    const prY = this.getStrandY(prWorldX, 'leading') - 16 + Math.sin(this.waveTime * 7) * 5 + shakeY;
    this.proofreaderSprite.setPosition(prX, prY).setScale(compact ? 0.36 : 0.48);

    // 8. Speed surge lines
    if (this.surgeTimer > 0) {
      this.fxGfx.lineStyle(2, 0x22f58a, 0.45);
      for (let i = 0; i < 8; i++) {
        const ly = 70 + ((i * 73 + this.waveTime * 40) % (height - 170));
        const lx = width - ((this.waveTime * 950 + i * 230) % (width + 180));
        this.fxGfx.lineBetween(lx, ly, lx + 85, ly);
      }
    }

    // 9. Ligase stitch / UV repair beam
    if (this.ligaseBeamTimer > 0) {
      this.fxGfx.lineStyle(8, 0xffb82e, 0.45);
      this.fxGfx.lineBetween(cartX + 28, cartY - 14, this.ligaseBeamTargetX, this.ligaseBeamTargetY);
      this.fxGfx.lineStyle(3, 0xffffff, 0.95);
      this.fxGfx.lineBetween(cartX + 28, cartY - 14, this.ligaseBeamTargetX, this.ligaseBeamTargetY);
    }

    // 10. Expanding Molecular Pulse Nova ring
    if (this.pulseWaveRadius >= 0) {
      this.fxGfx.lineStyle(14, 0xff3ca6, this.pulseWaveAlpha * 0.5);
      this.fxGfx.strokeCircle(cartX, cartY, this.pulseWaveRadius);
      this.fxGfx.lineStyle(4, 0xffffff, this.pulseWaveAlpha);
      this.fxGfx.strokeCircle(cartX, cartY, this.pulseWaveRadius);
    }
  }

  private strokeStrand(
    startWorld: number,
    endWorld: number,
    strand: 'leading' | 'lagging',
    shakeX: number,
    shakeY: number,
  ): void {
    this.trackGfx.beginPath();
    const step = 20;
    let started = false;
    for (let wx = startWorld; wx <= endWorld; wx += step) {
      const sx = this.worldToScreenX(wx) + shakeX;
      const sy = this.getStrandY(wx, strand) + shakeY;
      if (!started) {
        this.trackGfx.moveTo(sx, sy);
        started = true;
      } else {
        this.trackGfx.lineTo(sx, sy);
      }
    }
    this.trackGfx.strokePath();
  }

  private updateHudText(): void {
    const progress = this.getProgress();
    this.progressFill.width = this.progressBg.width * progress;
    this.timerText.setText(formatTimeMs(this.elapsedMs));
    this.mitosisText
      .setText(`MITOSIS: ${this.mitosisRemainingSec.toFixed(1)}s`)
      .setColor(this.mitosisRemainingSec < 12 ? '#ff5277' : '#ffb82e');
    this.scoreText.setText(`SCORE ${this.score}`);
    this.comboText
      .setText(this.echoCharges > 0 ? `COMBO x${this.combo} • ECHO:${this.echoCharges}` : `COMBO x${this.combo}`)
      .setColor(this.combo >= 10 ? '#ffb82e' : '#22f58a');

    // Update Pulse button label & glow state
    const pulseBtn = this.controlButtons.find((b) => b.id === 'PULSE');
    if (pulseBtn) {
      const ready = this.pulseCharge >= 100;
      pulseBtn.mainText.setText(ready ? 'PULSE!' : `${Math.floor(this.pulseCharge)}%`);
      pulseBtn.bg.setStrokeStyle(3, ready ? 0xffffff : 0xff3ca6, ready ? 1 : 0.65);
      pulseBtn.bg.setFillStyle(ready ? 0xb81d79 : 0x380c33, 0.96);
    }

    // Update contextual prompt pill for the next node
    const next = this.getNextActionableNode();
    if (!next) {
      this.targetPromptText.setText('SPRINT TO MITOSIS GATE!').setColor('#22f58a');
    } else if (next.kind === 'base' && next.templateBase) {
      if (this.track.showPairHint) {
        this.targetPromptText
          .setText(`LEADING 5'→3': TEMPLATE ${next.templateBase}  →  PRESS ${next.expectedBase}`)
          .setColor(BASE_COLORS[next.expectedBase!].css);
      } else {
        this.targetPromptText
          .setText(`LEADING 5'→3': MATCH TEMPLATE ${next.templateBase}`)
          .setColor(BASE_COLORS[next.templateBase].css);
      }
    } else if (next.kind === 'okazaki') {
      this.targetPromptText
        .setText("LAGGING 3'←5': OKAZAKI GAP  →  STITCH [SPACE]")
        .setColor('#ffb82e');
    } else if (next.kind === 'uv') {
      this.targetPromptText.setText('HAZARD: UV DAMAGE BURST  →  CLEAR [SPACE]').setColor('#ff66e0');
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const curr = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number) => Boolean(curr[idx] && !this.prevGamepadButtons[idx]);

    if (justPressed(0)) this.pressButtonAndHandle('A');
    if (justPressed(1)) this.pressButtonAndHandle('T');
    if (justPressed(2)) this.pressButtonAndHandle('C');
    if (justPressed(3)) this.pressButtonAndHandle('G');
    if (justPressed(5) || justPressed(7)) this.pressButtonAndHandle('STITCH');
    if (justPressed(4) || justPressed(6)) this.pressButtonAndHandle('PULSE');
    if (justPressed(9)) this.togglePause();

    this.prevGamepadButtons = curr;
  }

  private publishState(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.isEnded ? 'gameover' : 'playing',
      score: this.score,
      lives: this.lives,
      trackId: this.track.id,
      combo: this.combo,
      progress: Number(this.getProgress().toFixed(3)),
      elapsedMs: Math.round(this.elapsedMs),
      mitosisRemainingSec: Number(this.mitosisRemainingSec.toFixed(2)),
      pulseCharge: Math.round(this.pulseCharge),
      atpCredits: getSave().atpCredits,
      player: {
        x: Math.round(this.cartWorldX),
        y: Math.round(this.getCartScreenY()),
        speed: Math.round(this.cartSpeed),
        surgeActive: this.surgeTimer > 0,
        echoCount: this.echoCharges,
      },
    };
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = h < 480 || w < 720;

    this.bgTile.setSize(w, h);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgTile.setTileScale(bgScale, bgScale);
    this.midTile.setSize(w, h);
    this.midTile.setTileScale(bgScale, bgScale);

    // Top HUD bar (safe top-left margin for host play menu)
    const topH = compact ? 48 : 56;
    this.hudTopBar.setPosition(0, 0).setSize(w, topH);

    const leftPad = compact ? 54 : 22;
    this.trackLabel
      .setPosition(leftPad, topH * 0.33)
      .setFontSize(compact ? '12px' : '15px');

    const progW = compact ? Math.min(130, w * 0.2) : Math.min(190, w * 0.22);
    this.progressBg.setPosition(leftPad, topH * 0.72).setSize(progW, 9);
    this.progressFill.setPosition(leftPad, topH * 0.72).setSize(progW * this.getProgress(), 7);

    // Center timer + mitosis countdown
    this.timerText.setPosition(w * 0.5, topH * 0.32).setFontSize(compact ? '14px' : '17px');
    this.mitosisText.setPosition(w * 0.5, topH * 0.72).setFontSize(compact ? '11px' : '13px');

    // Right score + combo + pause/mute buttons
    const rightMargin = 14;
    this.muteBtn.setPosition(w - rightMargin - 22, topH * 0.5).setSize(40, 32);
    this.muteBtnText.setPosition(this.muteBtn.x, this.muteBtn.y);
    this.pauseBtn.setPosition(this.muteBtn.x - 48, topH * 0.5).setSize(40, 32);
    this.pauseBtnText.setPosition(this.pauseBtn.x, this.pauseBtn.y);

    const scoreRightX = this.pauseBtn.x - 32;
    this.scoreText
      .setPosition(scoreRightX, topH * 0.32)
      .setFontSize(compact ? '13px' : '16px');
    this.comboText
      .setPosition(scoreRightX, topH * 0.72)
      .setFontSize(compact ? '11px' : '12px');

    // Status banner & contextual target prompt
    this.statusBanner
      .setPosition(w * 0.5, topH + (compact ? 22 : 30))
      .setFontSize(compact ? '14px' : '18px');

    // Bottom tactile control dock
    const dockH = compact ? 74 : 92;
    this.dockBg.setPosition(0, h).setSize(w, dockH);

    this.targetPromptText
      .setPosition(w * 0.5, h - dockH - (compact ? 16 : 22))
      .setFontSize(compact ? '12px' : '15px');

    const centerY = this.getTrackCenterY();
    const maxSplit = Math.min(72, h * 0.145);
    this.laggingLabel
      .setPosition(14, centerY - maxSplit - (compact ? 22 : 28))
      .setFontSize(compact ? '10px' : '11px');
    this.leadingLabel
      .setPosition(14, centerY + maxSplit + (compact ? 24 : 30))
      .setFontSize(compact ? '10px' : '11px');

    const count = this.controlButtons.length;
    const maxDockW = Math.min(w - 24, 960);
    const gap = compact ? 6 : 12;
    const btnW = Math.floor((maxDockW - gap * (count - 1)) / count);
    const btnH = compact ? 54 : 64;
    const startX = w * 0.5 - maxDockW * 0.5 + btnW * 0.5;
    const btnY = h - dockH * 0.5;

    this.controlButtons.forEach((b, i) => {
      const cx = startX + i * (btnW + gap);
      b.bg.setPosition(cx, btnY).setSize(btnW, btnH);
      b.mainText
        .setPosition(cx, btnY - (compact ? 8 : 10))
        .setFontSize(compact ? (b.id.length > 1 ? '13px' : '20px') : b.id.length > 1 ? '17px' : '24px');
      b.subText
        .setPosition(cx, btnY + (compact ? 14 : 17))
        .setFontSize(compact ? '9px' : '11px');
    });

    // Pause / Game Over overlay sizing
    this.overlayDim.setPosition(w * 0.5, h * 0.5).setSize(w, h);
    const boxW = Math.min(w - 32, 500);
    const boxH = compact ? 230 : 280;
    this.overlayBox.setPosition(w * 0.5, h * 0.5).setSize(boxW, boxH);
    this.overlayTitle.setPosition(w * 0.5, h * 0.5 - boxH * 0.32).setFontSize(compact ? '24px' : '32px');
    this.overlayBody
      .setPosition(w * 0.5, h * 0.5 - boxH * 0.02)
      .setFontSize(compact ? '13px' : '15px')
      .setWordWrapWidth(boxW - 36);

    const obY = h * 0.5 + boxH * 0.31;
    const obH = compact ? 38 : 44;
    const obGap = 10;
    const bw1 = Math.floor((boxW - 40 - obGap * 2) * 0.38);
    const bw2 = Math.floor((boxW - 40 - obGap * 2) * 0.34);
    const bw3 = Math.floor((boxW - 40 - obGap * 2) * 0.28);
    const totalObW = bw1 + bw2 + bw3 + obGap * 2;
    const ox1 = w * 0.5 - totalObW * 0.5 + bw1 * 0.5;
    const ox2 = ox1 + bw1 * 0.5 + obGap + bw2 * 0.5;
    const ox3 = ox2 + bw2 * 0.5 + obGap + bw3 * 0.5;

    this.overlayBtn1.setPosition(ox1, obY).setSize(bw1, obH);
    this.overlayBtn1Text.setPosition(ox1, obY).setFontSize(compact ? '12px' : '15px');
    this.overlayBtn2.setPosition(ox2, obY).setSize(bw2, obH);
    this.overlayBtn2Text.setPosition(ox2, obY).setFontSize(compact ? '12px' : '14px');
    this.overlayBtn3.setPosition(ox3, obY).setSize(bw3, obH);
    this.overlayBtn3Text.setPosition(ox3, obY).setFontSize(compact ? '12px' : '14px');
  }

  update(_time: number, delta: number): void {
    this.pollGamepad();
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }
}

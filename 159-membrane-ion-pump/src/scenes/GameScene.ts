import Phaser from 'phaser';
import { AudioController } from '../audio';
import {
  applyPerk,
  COLORS,
  createDefaultMods,
  getRoundConfig,
  pickThreePerks,
  PUMP_CONSTANTS,
} from '../config';
import {
  DEFAULT_SAVE,
  isCoarsePointer,
  loadRecords,
  registerAutoSave,
  saveRecords,
  vibratePulse,
} from '../platform';
import type {
  GameStateSnapshot,
  PerkDef,
  PlayerMods,
  PumpPhase,
  RoundConfig,
  SaveData,
  ScreenState,
  SurgeType,
} from '../types';

interface AmbientIon {
  sprite: Phaser.GameObjects.Image;
  kind: 'na' | 'k';
  zone: 'extra' | 'intra';
  vx: number;
  vy: number;
  baseScale: number;
  phase: number;
}

interface LeakIon {
  sprite: Phaser.GameObjects.Image;
  kind: 'na' | 'k';
  startX: number;
  startY: number;
  endY: number;
  t: number;
  duration: number;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  isCompact: boolean;
  safeTop: number;
  safeLeft: number;
  safeRight: number;
  safeBottom: number;
  membraneY: number;
  pumpX: number;
  bilayerH: number;
  pumpSize: number;
  leakScale: number;
  naLeakXs: [number, number];
  kLeakXs: [number, number];
}

export class GameScene extends Phaser.Scene {
  // Core state
  private screen: ScreenState = 'title';
  private paused = false;
  private records: SaveData = { ...DEFAULT_SAVE };
  private mods: PlayerMods = createDefaultMods();
  private roundConfig: RoundConfig = getRoundConfig(1);

  private score = 0;
  private round = 1;
  private voltage = -44;
  private effectiveTargetVoltage = -65;
  private atp = 8;
  private atpRegenProgress = 0;
  private phase: PumpPhase = 'E1_BIND_NA';
  private phaseTimer = 0;
  private boundNa = 0;
  private boundK = 0;
  private cyclesCompleted = 0;
  private totalIonsPumped = 0;
  private roundTimer = 22;
  private chargeProgress = 0;
  private overtimeActive = false;
  private shieldActiveSec = 0;

  // Surges & shifting thresholds
  private activeSurge: SurgeType | null = null;
  private surgeCooldown = 7;
  private surgeRemaining = 0;
  private thresholdShiftTimer = 9;
  private thresholdOffsetMv = 0;

  // Rhythm & juice
  private beatClock = 0;
  private dangerLevel = 0;
  private lastGameOverReason = '';
  private simTime = 0;
  private leakSpawnTimer = 0.5;
  private roundClearLockTimer = 0;
  private currentPerks: PerkDef[] = [];

  // Input / gamepad state
  private prevGamepadPump = false;
  private prevGamepadShield = false;
  private prevGamepadStart = false;
  private coarsePointer = false;

  // Audio & cleanup
  private audio!: AudioController;
  private unsubAutoSave: (() => void) | null = null;
  private resizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  // Layout
  private layout!: LayoutMetrics;

  // World display objects
  private bgImage!: Phaser.GameObjects.Image;
  private bilayerTile!: Phaser.GameObjects.TileSprite;
  private membraneGlowGfx!: Phaser.GameObjects.Graphics;
  private leakChannelsNa: Phaser.GameObjects.Image[] = [];
  private leakChannelsK: Phaser.GameObjects.Image[] = [];
  private shieldGfx!: Phaser.GameObjects.Graphics;
  private beatRingGfx!: Phaser.GameObjects.Graphics;
  private pumpSprite!: Phaser.GameObjects.Sprite;
  private pumpPocketGfx!: Phaser.GameObjects.Graphics;
  private pumpHitZone!: Phaser.GameObjects.Zone;
  private actionWaveGfx!: Phaser.GameObjects.Graphics;
  private actionWaveProgress = -1;

  // Dynamic pools
  private ambientIons: AmbientIon[] = [];
  private leakIons: LeakIon[] = [];
  private floatingLabels: FloatingLabel[] = [];
  private boundIonSprites: Phaser.GameObjects.Image[] = [];

  // Zone labels
  private extraLabel!: Phaser.GameObjects.Text;
  private intraLabel!: Phaser.GameObjects.Text;
  private surgeBannerContainer!: Phaser.GameObjects.Container;
  private surgeBannerBg!: Phaser.GameObjects.Graphics;
  private surgeBannerText!: Phaser.GameObjects.Text;

  // HUD objects
  private hudContainer!: Phaser.GameObjects.Container;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private crackleGfx!: Phaser.GameObjects.Graphics;
  private atpTitleText!: Phaser.GameObjects.Text;
  private atpCountText!: Phaser.GameObjects.Text;
  private atpWarnText!: Phaser.GameObjects.Text;
  private roundScoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private chargeLabelText!: Phaser.GameObjects.Text;
  private voltageTitleText!: Phaser.GameObjects.Text;
  private voltageValueText!: Phaser.GameObjects.Text;
  private voltageTargetText!: Phaser.GameObjects.Text;

  // Interactive HUD buttons
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  private actionDockContainer!: Phaser.GameObjects.Container;
  private pumpBtnBg!: Phaser.GameObjects.Graphics;
  private pumpBtnLabel!: Phaser.GameObjects.Text;
  private pumpBtnSub!: Phaser.GameObjects.Text;
  private pumpBtnZone!: Phaser.GameObjects.Zone;

  private shieldBtnBg!: Phaser.GameObjects.Graphics;
  private shieldBtnLabel!: Phaser.GameObjects.Text;
  private shieldBtnSub!: Phaser.GameObjects.Text;
  private shieldBtnZone!: Phaser.GameObjects.Zone;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private perkOverlay!: Phaser.GameObjects.Container;
  private gameOverOverlay!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.mods = createDefaultMods();
    this.round = 1;
    this.roundConfig = getRoundConfig(1);
    this.score = 0;
    this.voltage = this.roundConfig.startVoltage;
    this.effectiveTargetVoltage = this.roundConfig.targetVoltage;
    this.atp = this.mods.maxAtp;
    this.atpRegenProgress = 0;
    this.phase = 'E1_BIND_NA';
    this.phaseTimer = 0;
    this.boundNa = 0;
    this.boundK = 0;
    this.cyclesCompleted = 0;
    this.totalIonsPumped = 0;
    this.roundTimer = this.roundConfig.durationSec;
    this.chargeProgress = 0;
    this.overtimeActive = false;
    this.shieldActiveSec = 0;
    this.activeSurge = null;
    this.surgeCooldown = 7;
    this.surgeRemaining = 0;
    this.thresholdShiftTimer = 9;
    this.thresholdOffsetMv = 0;
    this.beatClock = 0;
    this.dangerLevel = 0;
    this.simTime = 0;
    this.actionWaveProgress = -1;
    this.roundClearLockTimer = 0;
    this.ambientIons = [];
    this.leakIons = [];
    this.floatingLabels = [];
    this.boundIonSprites = [];
    this.leakChannelsNa = [];
    this.leakChannelsK = [];
    this.coarsePointer = isCoarsePointer();
  }

  public create(): void {
    this.cameras.main.setBackgroundColor(COLORS.bgDeep);
    this.audio = new AudioController(this, this.records.muted);

    // Hydrate saved records asynchronously without blocking boot
    loadRecords().then((loaded) => {
      this.records = loaded;
      this.audio?.setMuted(loaded.muted);
      this.refreshMuteButton();
      if (this.screen === 'title') {
        this.rebuildTitleOverlay();
      }
    });

    this.unsubAutoSave = registerAutoSave(() => ({
      ...this.records,
      bestScore: Math.max(this.records.bestScore, this.score),
      bestRound: Math.max(this.records.bestRound, this.round),
      muted: this.audio?.muted ?? false,
    }));

    this.layout = this.computeLayout(this.scale.width, this.scale.height);
    this.buildWorld();
    this.buildHud();
    this.buildOverlays();
    this.bindInputs();
    this.applyLayout();
    this.showScreen('title');

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.sys || !this.sys.isActive()) return;
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
      this.audio?.destroy();
    });

    // Register deterministic window.game handle
    window.game = {
      get state(): GameStateSnapshot {
        return gameSceneRef.getSnapshot();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => {
        this.startNewRun();
      },
      triggerPumpAction: () => {
        this.handlePumpAction();
      },
      triggerShield: () => {
        this.handleShieldAction();
      },
      selectPerk: (index: number) => {
        this.choosePerk(index);
      },
    };
    const gameSceneRef = this;
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const safeW = Math.max(320, w);
    const safeH = Math.max(300, h);
    const isCompact = safeH < 500 || safeW < 880;
    const safeTop = isCompact ? 10 : 16;
    const safeLeft = isCompact ? 54 : 20;
    const safeRight = isCompact ? 12 : 20;
    const safeBottom = isCompact ? 8 : 14;
    const membraneY = Math.round(safeH * (isCompact ? 0.51 : 0.52));
    const pumpX = Math.round(safeW * 0.5);
    const bilayerH = Math.round(Phaser.Math.Clamp(safeH * 0.22, 74, 148));
    const pumpSize = Math.round(Phaser.Math.Clamp(safeH * 0.42, 144, 268));
    const leakScale = pumpSize / 460;

    const innerOff = Math.min(safeW * 0.21, isCompact ? 155 : 245);
    const outerOff = Math.min(safeW * 0.37, isCompact ? 268 : 420);

    return {
      w: safeW,
      h: safeH,
      isCompact,
      safeTop,
      safeLeft,
      safeRight,
      safeBottom,
      membraneY,
      pumpX,
      bilayerH,
      pumpSize,
      leakScale,
      naLeakXs: [pumpX - outerOff, pumpX - innerOff],
      kLeakXs: [pumpX + innerOff, pumpX + outerOff],
    };
  }

  private buildWorld(): void {
    const { w, h, membraneY, pumpX, bilayerH } = this.layout;

    // 1. Background
    this.bgImage = this.add.image(w * 0.5, h * 0.5, 'cytoplasm_bg').setDepth(0);

    // 2. Membrane glow & danger pulse layer
    this.membraneGlowGfx = this.add.graphics().setDepth(3);

    // 3. Phospholipid bilayer (seamless horizontal TileSprite)
    this.bilayerTile = this.add.tileSprite(w * 0.5, membraneY, w, bilayerH, 'phospholipid_tile').setDepth(5);

    // 4. Passive Leak Channels (2 Na+ left, 2 K+ right)
    for (let i = 0; i < 2; i++) {
      const naCh = this.add.image(this.layout.naLeakXs[i], membraneY, 'leak_channel_na').setDepth(7);
      this.leakChannelsNa.push(naCh);
      const kCh = this.add.image(this.layout.kLeakXs[i], membraneY, 'leak_channel_k').setDepth(7);
      this.leakChannelsK.push(kCh);
    }

    // 5. Ion shield energy barriers overlay
    this.shieldGfx = this.add.graphics().setDepth(9);

    // 6. Molecular pulse rhythm ring behind pump
    this.beatRingGfx = this.add.graphics().setDepth(8);

    // 7. Centerpiece Na+/K+ ATPase Pump (origin 0.5, 0.68 centers the protein body across the bilayer)
    this.pumpSprite = this.add
      .sprite(pumpX, membraneY, 'pump_states', 0)
      .setOrigin(0.5, 0.68)
      .setDepth(10);

    this.pumpPocketGfx = this.add.graphics().setDepth(12);

    this.pumpHitZone = this.add
      .zone(pumpX, membraneY, 220, 220)
      .setOrigin(0.5, 0.5)
      .setDepth(15)
      .setInteractive({ useHandCursor: true });

    this.pumpHitZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.handlePumpAction();
      }
    });

    // 8. Action potential wave overlay
    this.actionWaveGfx = this.add.graphics().setDepth(18);

    // 9. Zone labels (Extracellular / Intracellular)
    this.extraLabel = this.add
      .text(pumpX, membraneY - 120, '▲ EXTRACELLULAR SPACE   •   HIGH Na⁺  /  LOW K⁺', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '13px',
        color: '#64ffea',
        stroke: '#040b14',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0.85)
      .setDepth(11);

    this.intraLabel = this.add
      .text(pumpX, membraneY + 120, '▼ INTRACELLULAR CYTOPLASM   •   LOW Na⁺  /  HIGH K⁺', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '13px',
        color: '#ffb703',
        stroke: '#040b14',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0.85)
      .setDepth(11);

    // 10. Surge Warning Banner
    this.surgeBannerContainer = this.add.container(pumpX, membraneY - 150).setDepth(22).setVisible(false);
    this.surgeBannerBg = this.add.graphics();
    this.surgeBannerText = this.add
      .text(0, 0, '⚡ Na⁺ INFLUX SURGE!', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '16px',
        color: '#ffb703',
      })
      .setOrigin(0.5, 0.5);
    this.surgeBannerContainer.add([this.surgeBannerBg, this.surgeBannerText]);

    // 11. Spawn ambient floating Na+ and K+ ions reflecting real biological concentration gradients
    this.spawnAmbientIons();
  }

  private spawnAmbientIons(): void {
    const { w, h, membraneY } = this.layout;
    // High Na+ outside (12), low Na+ inside (5)
    for (let i = 0; i < 12; i++) {
      this.createAmbientIon('na', 'extra', Phaser.Math.Between(40, w - 40), Phaser.Math.Between(75, Math.max(85, membraneY - 75)));
    }
    for (let i = 0; i < 5; i++) {
      this.createAmbientIon('na', 'intra', Phaser.Math.Between(60, w - 60), Phaser.Math.Between(Math.min(h - 90, membraneY + 75), h - 75));
    }
    // Low K+ outside (5), high K+ inside (12)
    for (let i = 0; i < 5; i++) {
      this.createAmbientIon('k', 'extra', Phaser.Math.Between(40, w - 40), Phaser.Math.Between(75, Math.max(85, membraneY - 75)));
    }
    for (let i = 0; i < 12; i++) {
      this.createAmbientIon('k', 'intra', Phaser.Math.Between(60, w - 60), Phaser.Math.Between(Math.min(h - 90, membraneY + 75), h - 75));
    }
  }

  private createAmbientIon(kind: 'na' | 'k', zone: 'extra' | 'intra', x: number, y: number): void {
    const key = kind === 'na' ? 'ion_na' : 'ion_k';
    const baseScale = Phaser.Math.FloatBetween(0.085, 0.125);
    const sprite = this.add.image(x, y, key).setScale(baseScale).setAlpha(0.72).setDepth(4);
    this.ambientIons.push({
      sprite,
      kind,
      zone,
      vx: Phaser.Math.FloatBetween(-22, 22),
      vy: Phaser.Math.FloatBetween(-12, 12),
      baseScale,
      phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
    });
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.hudGfx = this.add.graphics();
    this.crackleGfx = this.add.graphics();

    // Top-Left: ATP Fuel
    this.atpTitleText = this.add.text(0, 0, 'ATP FUEL', {
      fontFamily: 'ChakraPetch',
      fontStyle: 'bold',
      fontSize: '13px',
      color: COLORS.textAmber,
    });
    this.atpCountText = this.add
      .text(0, 0, '8 / 8', {
        fontFamily: 'SpaceMono',
        fontStyle: 'bold',
        fontSize: '16px',
        color: COLORS.textMain,
      })
      .setOrigin(1, 0);
    this.atpWarnText = this.add
      .text(0, 0, 'LOW ATP!', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '12px',
        color: COLORS.textDanger,
      })
      .setVisible(false);

    // Top-Center: Round, Score, Signal Timer
    this.roundScoreText = this.add
      .text(0, 0, 'ROUND 1   •   SCORE 0', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '14px',
        color: COLORS.textMain,
      })
      .setOrigin(0.5, 0);
    this.timerText = this.add
      .text(0, 0, 'NEXT SIGNAL: 22.0s', {
        fontFamily: 'SpaceMono',
        fontStyle: 'bold',
        fontSize: '14px',
        color: COLORS.textTeal,
      })
      .setOrigin(0.5, 0);
    this.chargeLabelText = this.add
      .text(0, 0, 'RECHARGE NEURON TO -65 mV', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '11px',
        color: COLORS.textMuted,
      })
      .setOrigin(0.5, 0);

    // Top-Right: Crackling Membrane Voltage Meter
    this.voltageTitleText = this.add.text(0, 0, 'MEMBRANE VOLTAGE', {
      fontFamily: 'ChakraPetch',
      fontStyle: 'bold',
      fontSize: '12px',
      color: COLORS.textTeal,
    });
    this.voltageValueText = this.add
      .text(0, 0, '-44.0 mV', {
        fontFamily: 'SpaceMono',
        fontStyle: 'bold',
        fontSize: '20px',
        color: COLORS.textMain,
      })
      .setOrigin(1, 0);
    this.voltageTargetText = this.add.text(0, 0, 'TARGET: -65 mV', {
      fontFamily: 'ChakraPetch',
      fontStyle: 'bold',
      fontSize: '12px',
      color: COLORS.textAmber,
    });

    // Mute button (44x44 tap target)
    this.muteBtnContainer = this.add.container(0, 0).setDepth(35);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, '🔊', {
        fontFamily: 'ChakraPetch',
        fontSize: '18px',
        color: COLORS.textMain,
      })
      .setOrigin(0.5, 0.5);
    const muteZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
    muteZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.records.muted = muted;
      saveRecords(this.records);
      this.refreshMuteButton();
      if (!muted) this.audio.playSfx('sfx_click', 0.45);
    });
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteZone]);

    // Bottom Interactive Action Dock
    this.actionDockContainer = this.add.container(0, 0).setDepth(32);
    this.pumpBtnBg = this.add.graphics();
    this.pumpBtnLabel = this.add
      .text(0, -8, 'BIND Na⁺ (0/3)', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '17px',
        color: '#040b14',
      })
      .setOrigin(0.5, 0.5);
    this.pumpBtnSub = this.add
      .text(0, 12, 'SPACE / TAP PUMP', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '11px',
        color: '#040b14',
      })
      .setOrigin(0.5, 0.5);
    this.pumpBtnZone = this.add.zone(0, 0, 240, 54).setInteractive({ useHandCursor: true });
    this.pumpBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.handlePumpAction();
      }
    });

    this.shieldBtnBg = this.add.graphics();
    this.shieldBtnLabel = this.add
      .text(0, -7, 'SHIELD ×1', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '14px',
        color: COLORS.textMain,
      })
      .setOrigin(0.5, 0.5);
    this.shieldBtnSub = this.add
      .text(0, 11, '[E] SEAL LEAKS', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: '11px',
        color: COLORS.textTeal,
      })
      .setOrigin(0.5, 0.5);
    this.shieldBtnZone = this.add.zone(0, 0, 136, 54).setInteractive({ useHandCursor: true });
    this.shieldBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.handleShieldAction();
      }
    });

    this.actionDockContainer.add([
      this.pumpBtnBg,
      this.pumpBtnLabel,
      this.pumpBtnSub,
      this.pumpBtnZone,
      this.shieldBtnBg,
      this.shieldBtnLabel,
      this.shieldBtnSub,
      this.shieldBtnZone,
    ]);

    this.hudContainer.add([
      this.hudGfx,
      this.crackleGfx,
      this.atpTitleText,
      this.atpCountText,
      this.atpWarnText,
      this.roundScoreText,
      this.timerText,
      this.chargeLabelText,
      this.voltageTitleText,
      this.voltageValueText,
      this.voltageTargetText,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
    this.muteBtnContainer.setScrollFactor(0, 0, true);
    this.actionDockContainer.setScrollFactor(0, 0, true);
    this.refreshMuteButton();
  }

  private refreshMuteButton(): void {
    if (!this.muteBtnBg || !this.muteBtnText) return;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(COLORS.panelBg, 0.9);
    this.muteBtnBg.fillRoundedRect(-22, -22, 44, 44, 10);
    this.muteBtnBg.lineStyle(1.5, this.audio.muted ? 0x64748b : COLORS.teal, 0.85);
    this.muteBtnBg.strokeRoundedRect(-22, -22, 44, 44, 10);
    this.muteBtnText.setText(this.audio.muted ? '🔇' : '🔊');
  }

  private buildOverlays(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(50);
    this.perkOverlay = this.add.container(0, 0).setDepth(50);
    this.gameOverOverlay = this.add.container(0, 0).setDepth(50);
    this.rebuildTitleOverlay();
  }

  private rebuildTitleOverlay(): void {
    this.titleOverlay.removeAll(true);
    const { w, h, isCompact } = this.layout;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const backdrop = this.add.rectangle(cx, cy, w, h, 0x040b14, 0.62);

    const cardW = Math.min(w - 32, isCompact ? 560 : 650);
    const cardH = Math.min(h - 24, isCompact ? 320 : 410);

    const panel = this.add.graphics();
    panel.fillStyle(0x061321, 0.92);
    panel.fillRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
    panel.lineStyle(2, COLORS.teal, 0.85);
    panel.strokeRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
    panel.lineStyle(1, COLORS.amber, 0.35);
    panel.strokeRoundedRect(cx - cardW * 0.5 + 6, cy - cardH * 0.5 + 6, cardW - 12, cardH - 12, 12);

    const topY = cy - cardH * 0.5;
    const badge = this.add
      .text(cx, topY + (isCompact ? 22 : 30), 'ACTIVE TRANSPORT  •  ATP HYDROLYSIS', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: isCompact ? '11px' : '13px',
        color: COLORS.textAmber,
        letterSpacing: 2,
      })
      .setOrigin(0.5, 0.5);

    const title = this.add
      .text(cx, topY + (isCompact ? 54 : 74), 'MEMBRANE ION PUMP', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: isCompact ? '32px' : '46px',
        color: COLORS.textTeal,
        stroke: '#031520',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    const subtitle = this.add
      .text(
        cx,
        topY + (isCompact ? 88 : 118),
        'Recharge the neuron to -70 mV before the next nerve signal fires.\nPump 3 Na⁺ out and 2 K⁺ in uphill using limited ATP fuel.',
        {
          fontFamily: 'ChakraPetch',
          fontSize: isCompact ? '13px' : '15px',
          color: COLORS.textMain,
          align: 'center',
          lineSpacing: 4,
          wordWrap: { width: cardW - 44 },
        }
      )
      .setOrigin(0.5, 0.5);

    // Compact 3-step cycle strip
    const stripY = topY + (isCompact ? 150 : 196);
    const stepW = (cardW - 56) / 3;
    const steps = [
      { num: '1', label: 'BIND 3 Na⁺', sub: 'Inside → Pump', color: COLORS.amber, hex: '#ffb703' },
      { num: '2', label: 'SPEND 1 ATP', sub: 'Flip & Eject 3 Na⁺', color: COLORS.amberHot, hex: '#ff8c00' },
      { num: '3', label: 'BIND 2 K⁺', sub: 'Flip & Restore -mV', color: COLORS.teal, hex: '#00f5d4' },
    ];
    const stepItems: Phaser.GameObjects.GameObject[] = [];
    steps.forEach((s, idx) => {
      const sx = cx - stepW + idx * stepW;
      const box = this.add.graphics();
      box.fillStyle(0x091d2e, 0.95);
      box.fillRoundedRect(sx - stepW * 0.46, stripY - (isCompact ? 28 : 34), stepW * 0.92, isCompact ? 56 : 68, 10);
      box.lineStyle(1.5, s.color, 0.8);
      box.strokeRoundedRect(sx - stepW * 0.46, stripY - (isCompact ? 28 : 34), stepW * 0.92, isCompact ? 56 : 68, 10);

      const t1 = this.add
        .text(sx, stripY - (isCompact ? 9 : 11), `${s.num}. ${s.label}`, {
          fontFamily: 'ChakraPetch',
          fontStyle: 'bold',
          fontSize: isCompact ? '12px' : '14px',
          color: s.hex,
        })
        .setOrigin(0.5, 0.5);
      const t2 = this.add
        .text(sx, stripY + (isCompact ? 11 : 14), s.sub, {
          fontFamily: 'ChakraPetch',
          fontSize: isCompact ? '11px' : '12px',
          color: COLORS.textMuted,
        })
        .setOrigin(0.5, 0.5);
      stepItems.push(box, t1, t2);
    });

    // Controls hint + Best Score
    const hintY = topY + (isCompact ? 204 : 264);
    const controlHint = this.coarsePointer
      ? 'Tap the Pump or Action Button to cycle • Tap Shield to block leaks'
      : 'SPACE / Click Pump to cycle • E / SHIFT for Ion Shield • M to Mute';
    const hint = this.add
      .text(cx, hintY, controlHint, {
        fontFamily: 'ChakraPetch',
        fontSize: isCompact ? '11px' : '13px',
        color: COLORS.textMuted,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const bestText = this.add
      .text(
        cx,
        hintY + (isCompact ? 20 : 24),
        this.records.bestScore > 0
          ? `BEST SCORE: ${this.records.bestScore}   •   HIGHEST ROUND: ${this.records.bestRound}`
          : 'WATCH PASSIVE LEAK CHANNELS & ION SURGES!',
        {
          fontFamily: 'SpaceMono',
          fontStyle: 'bold',
          fontSize: isCompact ? '11px' : '12px',
          color: COLORS.textAmber,
        }
      )
      .setOrigin(0.5, 0.5);

    // Primary Start CTA button
    const btnY = cy + cardH * 0.5 - (isCompact ? 38 : 48);
    const btnW = isCompact ? 220 : 260;
    const btnH = isCompact ? 46 : 54;
    const btnBg = this.add.graphics();
    const drawStartBtn = (hovered: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hovered ? COLORS.tealBright : COLORS.teal, 1);
      btnBg.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 12);
      btnBg.lineStyle(2, 0xffffff, hovered ? 0.9 : 0.45);
      btnBg.strokeRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 12);
    };
    drawStartBtn(false);

    const btnLabel = this.add
      .text(cx, btnY, 'START PUMPING', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: isCompact ? '18px' : '21px',
        color: '#040b14',
      })
      .setOrigin(0.5, 0.5);

    const btnZone = this.add.zone(cx, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
    btnZone.on('pointerover', () => drawStartBtn(true));
    btnZone.on('pointerout', () => drawStartBtn(false));
    btnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.6);
      this.startNewRun();
    });

    this.titleOverlay.add([
      backdrop,
      panel,
      badge,
      title,
      subtitle,
      ...stepItems,
      hint,
      bestText,
      btnBg,
      btnLabel,
      btnZone,
    ]);
    this.titleOverlay.setScrollFactor(0, 0, true);
  }

  private rebuildPerkOverlay(): void {
    this.perkOverlay.removeAll(true);
    const { w, h, isCompact } = this.layout;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const backdrop = this.add.rectangle(cx, cy, w, h, 0x040b14, 0.78);

    const headerY = isCompact ? 38 : Math.max(66, cy - 175);
    const header = this.add
      .text(cx, headerY, `NERVE SIGNAL FIRED!  •  ROUND ${this.round} CLEARED`, {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: isCompact ? '22px' : '30px',
        color: COLORS.textTeal,
        stroke: '#031520',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    const sub = this.add
      .text(
        cx,
        headerY + (isCompact ? 26 : 34),
        `Select 1 Molecular Upgrade for Round ${this.round + 1}  (Click or press 1 / 2 / 3)`,
        {
          fontFamily: 'ChakraPetch',
          fontSize: isCompact ? '13px' : '15px',
          color: COLORS.textMain,
        }
      )
      .setOrigin(0.5, 0.5);

    const gap = isCompact ? 12 : 20;
    const maxTotalW = Math.min(w - 32, 900);
    const cardW = Math.floor((maxTotalW - gap * 2) / 3);
    const cardH = isCompact ? Math.min(h - 115, 224) : 258;
    const cardsY = cy + (isCompact ? 26 : 24);

    const elements: Phaser.GameObjects.GameObject[] = [backdrop, header, sub];

    this.currentPerks.forEach((perk, idx) => {
      const cardX = cx + (idx - 1) * (cardW + gap);
      const cardBg = this.add.graphics();
      const drawCard = (hover: boolean) => {
        cardBg.clear();
        cardBg.fillStyle(hover ? 0x0b2538 : 0x071726, 0.96);
        cardBg.fillRoundedRect(cardX - cardW * 0.5, cardsY - cardH * 0.5, cardW, cardH, 14);
        cardBg.lineStyle(hover ? 2.5 : 1.8, perk.accentColor, hover ? 1 : 0.8);
        cardBg.strokeRoundedRect(cardX - cardW * 0.5, cardsY - cardH * 0.5, cardW, cardH, 14);
      };
      drawCard(false);

      const topCard = cardsY - cardH * 0.5;
      const tag = this.add
        .text(cardX, topCard + (isCompact ? 20 : 24), `[${idx + 1}]  ${perk.tag}`, {
          fontFamily: 'SpaceMono',
          fontStyle: 'bold',
          fontSize: isCompact ? '11px' : '12px',
          color: perk.accentHex,
        })
        .setOrigin(0.5, 0.5);

      const iconKey = perk.category === 'atp' ? 'atp_molecule' : perk.category === 'speed' ? 'ion_k' : 'leak_channel_k';
      const icon = this.add
        .image(cardX, topCard + (isCompact ? 56 : 70), iconKey)
        .setScale(isCompact ? 0.16 : 0.21);

      const title = this.add
        .text(cardX, topCard + (isCompact ? 96 : 118), perk.title, {
          fontFamily: 'ChakraPetch',
          fontStyle: 'bold',
          fontSize: isCompact ? '15px' : '18px',
          color: COLORS.textMain,
          align: 'center',
          wordWrap: { width: cardW - 22 },
        })
        .setOrigin(0.5, 0.5);

      const desc = this.add
        .text(cardX, topCard + (isCompact ? 142 : 172), perk.description, {
          fontFamily: 'ChakraPetch',
          fontSize: isCompact ? '12px' : '14px',
          color: COLORS.textMuted,
          align: 'center',
          lineSpacing: 3,
          wordWrap: { width: cardW - 24 },
        })
        .setOrigin(0.5, 0.5);

      const selectPill = this.add
        .text(cardX, cardsY + cardH * 0.5 - (isCompact ? 20 : 24), 'SELECT UPGRADE', {
          fontFamily: 'ChakraPetch',
          fontStyle: 'bold',
          fontSize: isCompact ? '12px' : '13px',
          color: perk.accentHex,
        })
        .setOrigin(0.5, 0.5);

      const zone = this.add.zone(cardX, cardsY, cardW, cardH).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => drawCard(true));
      zone.on('pointerout', () => drawCard(false));
      zone.on('pointerdown', () => {
        this.audio.unlockAndStartBgm();
        this.choosePerk(idx);
      });

      elements.push(cardBg, tag, icon, title, desc, selectPill, zone);
    });

    this.perkOverlay.add(elements);
    this.perkOverlay.setScrollFactor(0, 0, true);
  }

  private rebuildGameOverOverlay(): void {
    this.gameOverOverlay.removeAll(true);
    const { w, h, isCompact } = this.layout;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const backdrop = this.add.rectangle(cx, cy, w, h, 0x040b14, 0.78);
    const cardW = Math.min(w - 32, isCompact ? 480 : 540);
    const cardH = Math.min(h - 28, isCompact ? 290 : 350);

    const panel = this.add.graphics();
    panel.fillStyle(0x130a0c, 0.94);
    panel.fillRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
    panel.lineStyle(2, COLORS.amberHot, 0.9);
    panel.strokeRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);

    const topY = cy - cardH * 0.5;
    const title = this.add
      .text(cx, topY + (isCompact ? 36 : 48), 'MEMBRANE COLLAPSED', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: isCompact ? '28px' : '36px',
        color: COLORS.textDanger,
      })
      .setOrigin(0.5, 0.5);

    const reason = this.add
      .text(cx, topY + (isCompact ? 68 : 88), this.lastGameOverReason || 'ATP depleted — resting gradient lost.', {
        fontFamily: 'ChakraPetch',
        fontSize: isCompact ? '13px' : '15px',
        color: COLORS.textAmber,
        align: 'center',
        wordWrap: { width: cardW - 40 },
      })
      .setOrigin(0.5, 0.5);

    const stats = this.add
      .text(
        cx,
        topY + (isCompact ? 136 : 168),
        `SCORE: ${this.score}   •   BEST: ${this.records.bestScore}\nROUNDS REACHED: ${this.round}   •   PUMP CYCLES: ${this.cyclesCompleted}\nIONS PUMPED UPHILL: ${this.totalIonsPumped}`,
        {
          fontFamily: 'SpaceMono',
          fontStyle: 'bold',
          fontSize: isCompact ? '13px' : '15px',
          color: COLORS.textMain,
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5, 0.5);

    const btnY = cy + cardH * 0.5 - (isCompact ? 42 : 52);
    const btnW = 220;
    const btnH = isCompact ? 46 : 52;
    const btnBg = this.add.graphics();
    const drawRetry = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? COLORS.amber : COLORS.teal, 1);
      btnBg.fillRoundedRect(cx - btnW * 0.5, btnY - btnH * 0.5, btnW, btnH, 12);
    };
    drawRetry(false);

    const btnLabel = this.add
      .text(cx, btnY, 'RETRY MEMBRANE', {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: isCompact ? '17px' : '19px',
        color: '#040b14',
      })
      .setOrigin(0.5, 0.5);

    const btnZone = this.add.zone(cx, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
    btnZone.on('pointerover', () => drawRetry(true));
    btnZone.on('pointerout', () => drawRetry(false));
    btnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.6);
      this.startNewRun();
    });

    this.gameOverOverlay.add([backdrop, panel, title, reason, stats, btnBg, btnLabel, btnZone]);
    this.gameOverOverlay.setScrollFactor(0, 0, true);
  }

  private bindInputs(): void {
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      this.audio.unlockAndStartBgm();
      const code = event.code;

      if (code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.records.muted = muted;
        saveRecords(this.records);
        this.refreshMuteButton();
        return;
      }

      if (this.screen === 'title') {
        if (code === 'Space' || code === 'Enter') {
          event.preventDefault();
          this.audio.playSfx('sfx_click', 0.6);
          this.startNewRun();
        }
        return;
      }

      if (this.screen === 'perk') {
        if (code === 'Digit1') this.choosePerk(0);
        else if (code === 'Digit2') this.choosePerk(1);
        else if (code === 'Digit3') this.choosePerk(2);
        return;
      }

      if (this.screen === 'gameover') {
        if (code === 'Space' || code === 'Enter' || code === 'KeyR') {
          event.preventDefault();
          this.audio.playSfx('sfx_click', 0.6);
          this.startNewRun();
        }
        return;
      }

      // Playing state controls
      if (
        code === 'Space' ||
        code === 'Enter' ||
        code === 'KeyA' ||
        code === 'KeyD' ||
        code === 'KeyW' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ArrowUp' ||
        code === 'Digit1' ||
        code === 'Digit2' ||
        code === 'Digit3'
      ) {
        event.preventDefault();
        this.handlePumpAction();
      } else if (code === 'KeyE' || code === 'ShiftLeft' || code === 'ShiftRight') {
        event.preventDefault();
        this.handleShieldAction();
      }
    });
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    let pumpDown = false;
    let shieldDown = false;
    let startDown = false;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[0]?.pressed) pumpDown = true;
      if (pad.buttons[1]?.pressed || pad.buttons[5]?.pressed) shieldDown = true;
      if (pad.buttons[9]?.pressed) startDown = true;
    }

    if ((pumpDown && !this.prevGamepadPump) || (startDown && !this.prevGamepadStart)) {
      this.audio.unlockAndStartBgm();
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.startNewRun();
      } else if (this.screen === 'playing') {
        this.handlePumpAction();
      } else if (this.screen === 'perk') {
        this.choosePerk(0);
      }
    }
    if (shieldDown && !this.prevGamepadShield && this.screen === 'playing') {
      this.handleShieldAction();
    }

    this.prevGamepadPump = pumpDown;
    this.prevGamepadShield = shieldDown;
    this.prevGamepadStart = startDown;
  }

  private showScreen(next: ScreenState): void {
    this.screen = next;
    this.titleOverlay.setVisible(next === 'title');
    this.perkOverlay.setVisible(next === 'perk');
    this.gameOverOverlay.setVisible(next === 'gameover');
    this.hudContainer.setVisible(next !== 'title');
    this.actionDockContainer.setVisible(next === 'playing');
    if (next !== 'playing') {
      this.surgeBannerContainer.setVisible(false);
    }
  }

  public startNewRun(): void {
    this.mods = createDefaultMods();
    this.score = 0;
    this.round = 1;
    this.cyclesCompleted = 0;
    this.totalIonsPumped = 0;
    this.atp = this.mods.maxAtp;
    this.beginRound(1);
    this.showScreen('playing');
  }

  private beginRound(roundNum: number): void {
    this.round = roundNum;
    this.roundConfig = getRoundConfig(roundNum);
    this.voltage = this.roundConfig.startVoltage;
    this.thresholdOffsetMv = 0;
    this.effectiveTargetVoltage = this.roundConfig.targetVoltage;
    this.roundTimer = this.roundConfig.durationSec;
    this.chargeProgress = 0;
    this.overtimeActive = false;
    this.atpRegenProgress = 0;
    this.atp = Math.min(this.mods.maxAtp, Math.max(this.atp, Math.ceil(this.mods.maxAtp * 0.75)));
    this.phase = 'E1_BIND_NA';
    this.phaseTimer = 0;
    this.boundNa = 0;
    this.boundK = 0;
    this.clearBoundIonSprites();
    this.pumpSprite.setFrame(0);
    this.activeSurge = null;
    this.surgeRemaining = 0;
    this.surgeCooldown = Math.max(4.5, this.roundConfig.surgeIntervalSec * 0.65);
    this.thresholdShiftTimer = 7.5;
    this.shieldActiveSec = this.mods.startShieldSec;
    this.roundClearLockTimer = 0;
    this.surgeBannerContainer.setVisible(false);
    this.spawnFloatingText(
      this.layout.pumpX,
      this.layout.membraneY - this.layout.pumpSize * 0.56,
      `ROUND ${roundNum} — TARGET ${Math.round(this.effectiveTargetVoltage)} mV`,
      COLORS.textTeal,
      18
    );
  }

  private choosePerk(index: number): void {
    if (this.screen !== 'perk') return;
    const perk = this.currentPerks[index];
    if (!perk) return;
    this.audio.playSfx('sfx_click', 0.65);
    const applied = applyPerk(perk.id, this.mods, this.atp);
    this.mods = applied.mods;
    this.atp = applied.atp;
    this.beginRound(this.round + 1);
    this.showScreen('playing');
  }

  private clearBoundIonSprites(): void {
    for (const s of this.boundIonSprites) {
      s.destroy();
    }
    this.boundIonSprites = [];
  }

  private isOnBeatSync(): boolean {
    const beatPos = (this.beatClock % PUMP_CONSTANTS.BEAT_INTERVAL_SEC) / PUMP_CONSTANTS.BEAT_INTERVAL_SEC;
    return beatPos <= PUMP_CONSTANTS.SYNC_WINDOW_RATIO || beatPos >= 1 - PUMP_CONSTANTS.SYNC_WINDOW_RATIO;
  }

  public handlePumpAction(): void {
    if (this.screen !== 'playing' || this.paused || this.roundClearLockTimer > 0) return;

    const synced = this.isOnBeatSync();
    const { pumpX, membraneY, pumpSize } = this.layout;

    if (this.phase === 'E1_BIND_NA') {
      if (this.boundNa < 3) {
        this.boundNa++;
        this.audio.playSfx('sfx_bind_na', 0.6, 0.92 + this.boundNa * 0.12);
        vibratePulse(10);
        this.animateBindIon('na', this.boundNa - 1);
        this.pulsePumpSquash(1.06, 0.95);

        if (synced) {
          this.score += 15;
          this.spawnFloatingText(pumpX + 68, membraneY + 26, 'SYNC +15', COLORS.textAmber, 13);
        }
        if (this.boundNa >= 3) {
          this.phase = 'E1_HYDROLYZE';
        }
      }
      return;
    }

    if (this.phase === 'E1_HYDROLYZE') {
      if (this.atp < 1) {
        // Attempting to hydrolyze with 0 ATP!
        this.audio.playSfx('sfx_crackle', 0.7);
        this.cameras.main.shake(120, 0.008);
        this.spawnFloatingText(pumpX, membraneY - 24, 'NO ATP FUEL!', COLORS.textDanger, 18);
        if (this.voltage > this.effectiveTargetVoltage + 12) {
          this.triggerGameOver('ATP depleted! Active transport stalled and membrane potential collapsed.');
        }
        return;
      }

      // Hydrolyze 1 ATP -> ADP + Pi and flip E1 -> E2!
      this.atp = Math.max(0, this.atp - 1);
      this.audio.playSfx('sfx_atp_snap', 0.78);
      vibratePulse(18);
      this.cameras.main.shake(90, 0.0045);

      // Animate ATP docking burst
      this.animateAtpHydrolysis();
      this.phase = 'FLIPPING_OUT';
      this.phaseTimer = PUMP_CONSTANTS.BASE_FLIP_OUT_SEC / this.mods.flipSpeedMult;

      // Eject 3 Na+ uphill into Extracellular space
      this.ejectBoundIons('na');
      this.totalIonsPumped += 3;
      this.score += synced ? 75 : 50;
      this.spawnFloatingText(
        pumpX,
        membraneY - pumpSize * 0.36,
        synced ? '3 Na⁺ OUT!  ATP SYNC!' : '3 Na⁺ OUT  (1 ATP → ADP+Pᵢ)',
        COLORS.textAmber,
        15
      );
      this.pulsePumpSquash(0.84, 1.15);
      return;
    }

    if (this.phase === 'E2_BIND_K') {
      if (this.boundK < 2) {
        this.boundK++;
        this.audio.playSfx('sfx_bind_k', 0.62, 0.95 + this.boundK * 0.14);
        vibratePulse(10);
        this.animateBindIon('k', this.boundK - 1);
        this.pulsePumpSquash(1.06, 0.95);

        if (this.boundK >= 2) {
          // Auto-flip E2 -> E1 and complete the 3 Na+ / 2 K+ cycle!
          this.phase = 'FLIPPING_IN';
          this.phaseTimer = PUMP_CONSTANTS.BASE_FLIP_IN_SEC / this.mods.flipSpeedMult;
          this.audio.playSfx('sfx_flip', 0.72);
          this.ejectBoundIons('k');
          this.totalIonsPumped += 2;
          this.cyclesCompleted++;

          const syncMult = synced ? PUMP_CONSTANTS.SYNC_BONUS_MULT : 1.0;
          const restoreMv = PUMP_CONSTANTS.BASE_VOLTAGE_RESTORE_MV * this.mods.voltagePowerMult * syncMult;
          this.voltage = Math.max(PUMP_CONSTANTS.MIN_VOLTAGE_MV, this.voltage - restoreMv);
          const cyclePoints = Math.round((synced ? 160 : 120) * (1 + (this.round - 1) * 0.15));
          this.score += cyclePoints;

          this.spawnFloatingText(
            pumpX,
            membraneY + pumpSize * 0.36,
            synced ? `2 K⁺ IN!  -${restoreMv.toFixed(1)} mV SYNC!` : `2 K⁺ IN!  -${restoreMv.toFixed(1)} mV`,
            COLORS.textTeal,
            16
          );
          this.pulsePumpSquash(1.16, 0.86);

          // Update records if new best
          if (this.score > this.records.bestScore) {
            this.records.bestScore = this.score;
          }
          this.records.totalCycles++;
        }
      }
      return;
    }
  }

  public handleShieldAction(): void {
    if (this.screen !== 'playing' || this.paused) return;
    if (this.shieldActiveSec > 0 || this.mods.shieldCharges <= 0) return;

    this.mods.shieldCharges--;
    this.shieldActiveSec = this.mods.shieldDurationSec;
    this.audio.playSfx('sfx_shield', 0.72);
    vibratePulse(16);
    this.spawnFloatingText(
      this.layout.pumpX,
      this.layout.membraneY - this.layout.pumpSize * 0.48,
      `ION SHIELD ACTIVE (${this.mods.shieldDurationSec.toFixed(1)}s)`,
      '#38bdf8',
      17
    );
  }

  private pulsePumpSquash(sx: number, sy: number): void {
    const baseScale = this.layout.pumpSize / 512;
    this.tweens.killTweensOf(this.pumpSprite);
    this.pumpSprite.setScale(baseScale * sx, baseScale * sy);
    this.tweens.add({
      targets: this.pumpSprite,
      scaleX: baseScale,
      scaleY: baseScale,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  private getPocketPosition(kind: 'na' | 'k', slot: number): { x: number; y: number } {
    const { pumpX, membraneY, pumpSize } = this.layout;
    if (kind === 'na') {
      const offsets = [
        { dx: -0.11, dy: 0.12 },
        { dx: 0.0, dy: 0.04 },
        { dx: 0.11, dy: 0.12 },
      ];
      const o = offsets[slot % 3];
      return { x: pumpX + o.dx * pumpSize, y: membraneY + o.dy * pumpSize };
    }
    const offsets = [
      { dx: -0.09, dy: -0.14 },
      { dx: 0.09, dy: -0.14 },
    ];
    const o = offsets[slot % 2];
    return { x: pumpX + o.dx * pumpSize, y: membraneY + o.dy * pumpSize };
  }

  private animateBindIon(kind: 'na' | 'k', slot: number): void {
    const { pumpX, membraneY, pumpSize } = this.layout;
    const startY = kind === 'na' ? membraneY + pumpSize * 0.52 : membraneY - pumpSize * 0.52;
    const startX = pumpX + Phaser.Math.Between(-50, 50);
    const target = this.getPocketPosition(kind, slot);
    const ionScale = (pumpSize / 260) * 0.13;

    const spr = this.add
      .image(startX, startY, kind === 'na' ? 'ion_na' : 'ion_k')
      .setScale(ionScale * 0.7)
      .setDepth(13);
    this.boundIonSprites.push(spr);

    this.tweens.add({
      targets: spr,
      x: target.x,
      y: target.y,
      scale: ionScale,
      duration: 130,
      ease: 'Cubic.easeOut',
    });
  }

  private ejectBoundIons(kind: 'na' | 'k'): void {
    const { pumpX, membraneY, pumpSize } = this.layout;
    const toEject = [...this.boundIonSprites];
    this.boundIonSprites = [];
    const targetY = kind === 'na' ? membraneY - pumpSize * 0.68 : membraneY + pumpSize * 0.68;

    toEject.forEach((spr, idx) => {
      const spreadX = (idx - (toEject.length - 1) * 0.5) * 44;
      this.tweens.add({
        targets: spr,
        x: pumpX + spreadX,
        y: targetY,
        alpha: 0,
        scale: spr.scale * 1.25,
        duration: 340,
        ease: 'Cubic.easeOut',
        onComplete: () => spr.destroy(),
      });
    });
  }

  private animateAtpHydrolysis(): void {
    const { pumpX, membraneY, pumpSize } = this.layout;
    const atpSpr = this.add
      .image(pumpX + pumpSize * 0.34, membraneY + pumpSize * 0.28, 'atp_molecule')
      .setScale((pumpSize / 260) * 0.24)
      .setDepth(14);
    this.tweens.add({
      targets: atpSpr,
      x: pumpX + pumpSize * 0.12,
      y: membraneY + pumpSize * 0.08,
      scale: atpSpr.scale * 1.35,
      alpha: 0,
      angle: 65,
      duration: 280,
      ease: 'Cubic.easeIn',
      onComplete: () => atpSpr.destroy(),
    });
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string, size = 15): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'ChakraPetch',
        fontStyle: 'bold',
        fontSize: `${size}px`,
        color,
        stroke: '#040b14',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(26);
    this.floatingLabels.push({ text: txt, vy: -36, life: 0, maxLife: 0.95 });
  }

  private spawnLeakParticle(kind: 'na' | 'k', fast = false): void {
    const { membraneY, bilayerH, pumpSize } = this.layout;
    const xs = kind === 'na' ? this.layout.naLeakXs : this.layout.kLeakXs;
    const chX = xs[Phaser.Math.Between(0, 1)];
    const span = bilayerH * 0.95;
    // Na+ leaks downhill Extra (top) -> Intra (bottom); K+ leaks downhill Intra (bottom) -> Extra (top)
    const startY = kind === 'na' ? membraneY - span : membraneY + span;
    const endY = kind === 'na' ? membraneY + span : membraneY - span;
    const spr = this.add
      .image(chX + Phaser.Math.FloatBetween(-5, 5), startY, kind === 'na' ? 'ion_na' : 'ion_k')
      .setScale((pumpSize / 260) * 0.115)
      .setDepth(8);

    this.leakIons.push({
      sprite: spr,
      kind,
      startX: spr.x,
      startY,
      endY,
      t: 0,
      duration: fast ? 0.55 : 1.05,
    });
  }

  private triggerRoundClear(): void {
    this.audio.playSfx('sfx_round_clear', 0.8);
    this.actionWaveProgress = 0;
    this.roundClearLockTimer = 0.85;
    const bonus = 250 + this.round * 100;
    this.score += bonus;
    this.records.bestScore = Math.max(this.records.bestScore, this.score);
    this.records.bestRound = Math.max(this.records.bestRound, this.round + 1);
    saveRecords(this.records);
    this.spawnFloatingText(
      this.layout.pumpX,
      this.layout.membraneY - 12,
      `ACTION POTENTIAL FIRED!  +${bonus}`,
      COLORS.textTeal,
      22
    );
  }

  private triggerGameOver(reason: string): void {
    if (this.screen === 'gameover') return;
    this.lastGameOverReason = reason;
    this.audio.playSfx('sfx_gameover', 0.78);
    this.audio.updateDangerCrackle(0);
    this.records.bestScore = Math.max(this.records.bestScore, this.score);
    this.records.bestRound = Math.max(this.records.bestRound, this.round);
    saveRecords(this.records);
    this.rebuildGameOverOverlay();
    this.showScreen('gameover');
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.pollGamepad();
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.renderDynamicVisuals();
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;
    this.beatClock += dt;

    // Gentle bilayer shimmer scroll
    this.bilayerTile.tilePositionX += dt * 10;

    // Animate ambient ions
    this.updateAmbientIons(dt);
    this.updateLeakIons(dt);
    this.updateFloatingLabels(dt);

    // Animate action potential wave if active
    if (this.actionWaveProgress >= 0) {
      this.actionWaveProgress += dt * 1.6;
      if (this.actionWaveProgress > 1.2) {
        this.actionWaveProgress = -1;
      }
    }

    if (this.screen !== 'playing') {
      this.audio.updateDangerCrackle(0);
      // Gentle decorative passive leaks on title screen
      this.leakSpawnTimer -= dt;
      if (this.leakSpawnTimer <= 0) {
        this.leakSpawnTimer = 1.1;
        this.spawnLeakParticle(Math.random() < 0.5 ? 'na' : 'k', false);
      }
      return;
    }

    // Round clear celebration transition
    if (this.roundClearLockTimer > 0) {
      this.roundClearLockTimer -= dt;
      if (this.roundClearLockTimer <= 0) {
        this.currentPerks = pickThreePerks();
        this.rebuildPerkOverlay();
        this.showScreen('perk');
      }
      return;
    }

    // 1. Conformation flip timers
    if (this.phase === 'FLIPPING_OUT') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.pumpSprite.setFrame(1);
        this.boundNa = 0;
        this.boundK = 0;
        this.phase = 'E2_BIND_K';
      }
    } else if (this.phase === 'FLIPPING_IN') {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.pumpSprite.setFrame(0);
        this.boundK = 0;
        this.boundNa = 0;
        this.phase = 'E1_BIND_NA';
      }
    }

    // 2. Metabolic ATP regeneration
    const regenRate = this.roundConfig.atpRegenPerSec * this.mods.atpRegenMult;
    if (this.atp < this.mods.maxAtp) {
      this.atpRegenProgress += regenRate * dt;
      if (this.atpRegenProgress >= 1) {
        const gained = Math.floor(this.atpRegenProgress);
        this.atp = Math.min(this.mods.maxAtp, this.atp + gained);
        this.atpRegenProgress -= gained;
      }
    } else {
      this.atpRegenProgress = 0;
    }

    // 3. Ion Shield countdown
    if (this.shieldActiveSec > 0) {
      this.shieldActiveSec = Math.max(0, this.shieldActiveSec - dt);
    }

    // 4. Ion Surges
    if (this.activeSurge) {
      this.surgeRemaining -= dt;
      if (this.surgeRemaining <= 0) {
        this.activeSurge = null;
        this.surgeCooldown = this.roundConfig.surgeIntervalSec;
        this.surgeBannerContainer.setVisible(false);
      }
    } else {
      this.surgeCooldown -= dt;
      if (this.surgeCooldown <= 0) {
        this.activeSurge = Math.random() < 0.55 ? 'NA_INFLUX' : 'K_EFFLUX';
        this.surgeRemaining = this.roundConfig.surgeDurationSec;
        this.audio.playSfx('sfx_surge', 0.65);
        this.surgeBannerText.setText(
          this.activeSurge === 'NA_INFLUX'
            ? '⚡ Na⁺ INFLUX SURGE — PUMP RAPIDLY!'
            : '⚡ K⁺ EFFLUX SURGE — RESTORE GRADIENT!'
        );
        this.surgeBannerText.setColor(this.activeSurge === 'NA_INFLUX' ? COLORS.textAmber : COLORS.textTeal);
        this.surgeBannerContainer.setVisible(true);
      }
    }

    // 5. Shifting Voltage Thresholds (Round 2+)
    if (this.roundConfig.thresholdShiftEnabled) {
      this.thresholdShiftTimer -= dt;
      if (this.thresholdShiftTimer <= 0) {
        this.thresholdShiftTimer = 8.5;
        this.thresholdOffsetMv = this.thresholdOffsetMv === 0 ? -this.roundConfig.shiftAmountMv : 0;
        this.effectiveTargetVoltage = this.roundConfig.targetVoltage + this.thresholdOffsetMv;
        this.spawnFloatingText(
          this.layout.w - this.layout.safeRight - 110,
          this.layout.safeTop + 82,
          `THRESHOLD SHIFT → ${Math.round(this.effectiveTargetVoltage)} mV`,
          COLORS.textAmber,
          13
        );
      }
    }

    // 6. Passive Leak Channel Voltage Drift (blocked while Ion Shield is active!)
    const shieldMult = this.shieldActiveSec > 0 ? 0.08 : 1.0;
    const baseLeak = this.roundConfig.passiveLeakMvPerSec * this.mods.leakDampingMult;
    const surgeLeak = this.activeSurge ? this.roundConfig.surgeExtraLeakMv : 0;
    const totalDrift = (baseLeak + surgeLeak) * shieldMult;
    this.voltage = Math.min(0, this.voltage + totalDrift * dt);

    // Spawn visual leak particles through leak channels
    this.leakSpawnTimer -= dt;
    if (this.leakSpawnTimer <= 0) {
      if (this.shieldActiveSec <= 0) {
        this.leakSpawnTimer = this.activeSurge ? 0.24 : 0.72;
        if (this.activeSurge === 'NA_INFLUX') {
          this.spawnLeakParticle('na', true);
        } else if (this.activeSurge === 'K_EFFLUX') {
          this.spawnLeakParticle('k', true);
        } else {
          this.spawnLeakParticle(Math.random() < 0.55 ? 'na' : 'k', false);
        }
      } else {
        this.leakSpawnTimer = 0.5;
      }
    }

    // 7. Resting Potential Stability & Round Timer
    const atTarget = this.voltage <= this.effectiveTargetVoltage;
    if (atTarget) {
      this.chargeProgress = Math.min(1, this.chargeProgress + PUMP_CONSTANTS.RESTING_CHARGE_RATE * dt);
      if (this.chargeProgress >= 1) {
        this.triggerRoundClear();
        return;
      }
    } else {
      this.chargeProgress = Math.max(0, this.chargeProgress - PUMP_CONSTANTS.RESTING_DECAY_RATE * dt);
    }

    this.roundTimer -= dt;
    if (this.roundTimer <= 0) {
      if (atTarget) {
        this.triggerRoundClear();
        return;
      } else if (!this.overtimeActive) {
        // Misfire shock: 5s overtime panic window
        this.overtimeActive = true;
        this.roundTimer = 5.0;
        this.atp = Math.max(0, this.atp - 1);
        this.cameras.main.shake(180, 0.01);
        this.audio.playSfx('sfx_surge', 0.8);
        this.spawnFloatingText(
          this.layout.pumpX,
          this.layout.membraneY - 50,
          'SIGNAL MISFIRE! 5s OVERTIME!',
          COLORS.textDanger,
          19
        );
      } else {
        this.triggerGameOver('Nerve signal misfired — membrane failed to reach resting potential in time.');
        return;
      }
    }

    // 8. Collapse Check
    if (this.voltage >= PUMP_CONSTANTS.COLLAPSE_VOLTAGE_MV) {
      this.triggerGameOver('Membrane depolarized to 0 mV! Passive leaks overwhelmed active transport.');
      return;
    }
    if (this.atp <= 0 && this.atpRegenProgress < 0.05 && this.voltage > -14) {
      this.triggerGameOver('ATP fuel exhausted while membrane collapsed!');
      return;
    }

    // 9. Danger Level (Low ATP or High Depolarization)
    const lowAtpFactor = this.atp <= 2 ? (3 - this.atp) / 3 : 0;
    const highVoltFactor = this.voltage > -30 ? Phaser.Math.Clamp((this.voltage + 30) / 28, 0, 1) : 0;
    this.dangerLevel = Math.max(lowAtpFactor, highVoltFactor, this.overtimeActive ? 0.75 : 0);
    this.audio.updateDangerCrackle(this.dangerLevel);
  }

  private updateAmbientIons(dt: number): void {
    const { w, h, membraneY, bilayerH } = this.layout;
    const topMin = 68;
    const topMax = Math.max(topMin + 24, membraneY - bilayerH * 0.65);
    const botMin = Math.min(h - 90, membraneY + bilayerH * 0.65);
    const botMax = Math.max(botMin + 24, h - 78);

    for (const ion of this.ambientIons) {
      ion.phase += dt * 2.2;
      ion.sprite.x += ion.vx * dt;
      ion.sprite.y += (ion.vy + Math.sin(ion.phase) * 8) * dt;

      if (ion.sprite.x < 24) {
        ion.sprite.x = 24;
        ion.vx = Math.abs(ion.vx);
      } else if (ion.sprite.x > w - 24) {
        ion.sprite.x = w - 24;
        ion.vx = -Math.abs(ion.vx);
      }

      const minY = ion.zone === 'extra' ? topMin : botMin;
      const maxY = ion.zone === 'extra' ? topMax : botMax;
      if (ion.sprite.y < minY) {
        ion.sprite.y = minY;
        ion.vy = Math.abs(ion.vy);
      } else if (ion.sprite.y > maxY) {
        ion.sprite.y = maxY;
        ion.vy = -Math.abs(ion.vy);
      }
    }
  }

  private updateLeakIons(dt: number): void {
    for (let i = this.leakIons.length - 1; i >= 0; i--) {
      const li = this.leakIons[i];
      li.t += dt / li.duration;
      if (li.t >= 1) {
        li.sprite.destroy();
        this.leakIons.splice(i, 1);
      } else {
        li.sprite.y = Phaser.Math.Linear(li.startY, li.endY, li.t);
        li.sprite.x = li.startX + Math.sin(li.t * Math.PI * 3) * 3;
        li.sprite.setAlpha(Math.sin(li.t * Math.PI));
      }
    }
  }

  private updateFloatingLabels(dt: number): void {
    for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
      const fl = this.floatingLabels[i];
      fl.life += dt;
      if (fl.life >= fl.maxLife) {
        fl.text.destroy();
        this.floatingLabels.splice(i, 1);
      } else {
        fl.text.y += fl.vy * dt;
        fl.text.setAlpha(1 - fl.life / fl.maxLife);
      }
    }
  }

  private applyLayout(): void {
    const { w, h, membraneY, pumpX, bilayerH, pumpSize, leakScale, isCompact } = this.layout;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Phospholipid bilayer
    const tileScaleY = bilayerH / 410;
    this.bilayerTile
      .setPosition(w * 0.5, membraneY)
      .setSize(w / tileScaleY, 1024)
      .setScale(tileScaleY);

    // Leak channels
    for (let i = 0; i < 2; i++) {
      this.leakChannelsNa[i].setPosition(this.layout.naLeakXs[i], membraneY).setScale(leakScale);
      this.leakChannelsK[i].setPosition(this.layout.kLeakXs[i], membraneY).setScale(leakScale);
    }

    // Pump
    const pumpScale = pumpSize / 512;
    this.pumpSprite.setPosition(pumpX, membraneY).setScale(pumpScale);
    this.pumpHitZone.setPosition(pumpX, membraneY).setSize(pumpSize * 0.9, pumpSize * 0.95);

    // Zone labels
    const extraY = Math.max(isCompact ? 76 : 98, membraneY - bilayerH * 0.72 - 18);
    const intraY = Math.min(h - (isCompact ? 76 : 92), membraneY + bilayerH * 0.72 + 18);
    this.extraLabel.setPosition(pumpX, extraY).setFontSize(isCompact ? '11px' : '13px');
    this.intraLabel.setPosition(pumpX, intraY).setFontSize(isCompact ? '11px' : '13px');
    this.surgeBannerContainer.setPosition(pumpX, extraY + (isCompact ? 20 : 26));

    // Mute button top-right
    this.muteBtnContainer.setPosition(w - this.layout.safeRight - 22, this.layout.safeTop + 22);

    // Action Dock bottom-center
    const dockY = h - this.layout.safeBottom - (isCompact ? 27 : 31);
    this.actionDockContainer.setPosition(pumpX, dockY);

    const pumpBtnW = isCompact ? 210 : 252;
    const shieldBtnW = isCompact ? 124 : 142;
    const btnH = isCompact ? 48 : 54;
    const totalW = pumpBtnW + 14 + shieldBtnW;
    const pumpBtnX = -totalW * 0.5 + pumpBtnW * 0.5;
    const shieldBtnX = totalW * 0.5 - shieldBtnW * 0.5;

    this.pumpBtnLabel.setPosition(pumpBtnX, -7).setFontSize(isCompact ? '15px' : '17px');
    this.pumpBtnSub.setPosition(pumpBtnX, 11).setFontSize(isCompact ? '10px' : '11px');
    this.pumpBtnZone.setPosition(pumpBtnX, 0).setSize(pumpBtnW, btnH);

    this.shieldBtnLabel.setPosition(shieldBtnX, -7).setFontSize(isCompact ? '13px' : '14px');
    this.shieldBtnSub.setPosition(shieldBtnX, 11).setFontSize(isCompact ? '10px' : '11px');
    this.shieldBtnZone.setPosition(shieldBtnX, 0).setSize(shieldBtnW, btnH);

    // Rebuild visible overlays cleanly on resize
    if (this.screen === 'title') this.rebuildTitleOverlay();
    else if (this.screen === 'perk') this.rebuildPerkOverlay();
    else if (this.screen === 'gameover') this.rebuildGameOverOverlay();
  }

  private renderDynamicVisuals(): void {
    const { w, h, membraneY, pumpX, bilayerH, pumpSize, safeTop, safeLeft, safeRight, isCompact } = this.layout;

    // 1. Pulsing amber membrane danger glow + surge tint
    this.membraneGlowGfx.clear();
    if (this.dangerLevel > 0.05 && this.screen === 'playing') {
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (6 + this.dangerLevel * 8));
      const alpha = this.dangerLevel * (0.14 + pulse * 0.22);
      this.membraneGlowGfx.fillStyle(COLORS.amberHot, alpha);
      this.membraneGlowGfx.fillRect(0, membraneY - bilayerH * 0.72, w, bilayerH * 1.44);
      // Edge warning vignette lines
      this.membraneGlowGfx.lineStyle(4, COLORS.amber, alpha * 1.4);
      this.membraneGlowGfx.strokeRect(2, 2, w - 4, h - 4);
    } else if (this.activeSurge && this.screen === 'playing') {
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 10);
      const col = this.activeSurge === 'NA_INFLUX' ? COLORS.amber : COLORS.teal;
      this.membraneGlowGfx.fillStyle(col, 0.08 + pulse * 0.1);
      this.membraneGlowGfx.fillRect(0, membraneY - bilayerH * 0.6, w, bilayerH * 1.2);
    }

    // 2. Ion Shield barriers around leak channels
    this.shieldGfx.clear();
    if (this.shieldActiveSec > 0 && this.screen === 'playing') {
      const pulse = 0.65 + 0.35 * Math.sin(this.simTime * 9);
      const allXs = [...this.layout.naLeakXs, ...this.layout.kLeakXs];
      for (const lx of allXs) {
        this.shieldGfx.fillStyle(0x38bdf8, 0.22 * pulse);
        this.shieldGfx.fillCircle(lx, membraneY, bilayerH * 0.58);
        this.shieldGfx.lineStyle(2.5, COLORS.tealBright, 0.85 * pulse);
        this.shieldGfx.strokeCircle(lx, membraneY, bilayerH * 0.58);
      }
    }

    // 3. Molecular pulse rhythm ring around pump
    this.beatRingGfx.clear();
    if (this.screen === 'playing') {
      const beatFrac = (this.beatClock % PUMP_CONSTANTS.BEAT_INTERVAL_SEC) / PUMP_CONSTANTS.BEAT_INTERVAL_SEC;
      const ringR = pumpSize * (0.64 - beatFrac * 0.24);
      const isSweet = this.isOnBeatSync();
      const ringColor = this.phase === 'E2_BIND_K' ? COLORS.teal : COLORS.amber;
      this.beatRingGfx.lineStyle(isSweet ? 3.5 : 1.5, ringColor, isSweet ? 0.85 : 0.28 + (1 - beatFrac) * 0.25);
      this.beatRingGfx.strokeCircle(pumpX, membraneY, ringR);
    }

    // 4. Pump binding pocket highlights & ATP docking halo
    this.pumpPocketGfx.clear();
    if (this.screen === 'playing') {
      if (this.phase === 'E1_BIND_NA' || this.phase === 'E1_HYDROLYZE') {
        for (let i = 0; i < 3; i++) {
          const pos = this.getPocketPosition('na', i);
          const filled = i < this.boundNa;
          this.pumpPocketGfx.lineStyle(2, COLORS.amber, filled ? 1 : 0.45);
          this.pumpPocketGfx.strokeCircle(pos.x, pos.y, pumpSize * 0.045);
        }
        if (this.phase === 'E1_HYDROLYZE') {
          const pulse = 0.6 + 0.4 * Math.sin(this.simTime * 14);
          this.pumpPocketGfx.lineStyle(3, this.atp >= 1 ? COLORS.amber : COLORS.danger, pulse);
          this.pumpPocketGfx.strokeCircle(pumpX, membraneY, pumpSize * 0.42);
        }
      } else if (this.phase === 'E2_BIND_K') {
        for (let i = 0; i < 2; i++) {
          const pos = this.getPocketPosition('k', i);
          const filled = i < this.boundK;
          this.pumpPocketGfx.lineStyle(2, COLORS.tealBright, filled ? 1 : 0.5);
          this.pumpPocketGfx.strokeCircle(pos.x, pos.y, pumpSize * 0.048);
        }
      }
    }

    // 5. Action potential wave across membrane on round clear
    this.actionWaveGfx.clear();
    if (this.actionWaveProgress >= 0) {
      const waveX = this.actionWaveProgress * w;
      this.actionWaveGfx.fillStyle(COLORS.tealBright, 0.35);
      this.actionWaveGfx.fillRect(waveX - 60, membraneY - bilayerH * 0.85, 120, bilayerH * 1.7);
      this.actionWaveGfx.lineStyle(4, 0xffffff, 0.9);
      this.actionWaveGfx.beginPath();
      this.actionWaveGfx.moveTo(waveX, membraneY - bilayerH * 0.95);
      this.actionWaveGfx.lineTo(waveX + 18, membraneY - bilayerH * 0.25);
      this.actionWaveGfx.lineTo(waveX - 14, membraneY + bilayerH * 0.25);
      this.actionWaveGfx.lineTo(waveX + 8, membraneY + bilayerH * 0.95);
      this.actionWaveGfx.strokePath();
    }

    // 6. Surge banner plate
    if (this.surgeBannerContainer.visible) {
      this.surgeBannerBg.clear();
      const bw = this.surgeBannerText.width + 28;
      const bh = 28;
      const col = this.activeSurge === 'NA_INFLUX' ? COLORS.amber : COLORS.teal;
      this.surgeBannerBg.fillStyle(0x071524, 0.92);
      this.surgeBannerBg.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
      this.surgeBannerBg.lineStyle(1.5, col, 0.9);
      this.surgeBannerBg.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
    }

    // 7. HUD Panels & Crackling Voltage Meter
    if (this.hudContainer.visible) {
      this.drawHudPanels(w, safeTop, safeLeft, safeRight, isCompact);
    }

    // 8. Action Dock Button visuals
    if (this.actionDockContainer.visible) {
      this.drawActionDock(isCompact);
    }
  }

  private drawHudPanels(w: number, safeTop: number, safeLeft: number, safeRight: number, isCompact: boolean): void {
    this.hudGfx.clear();
    this.crackleGfx.clear();

    const panelH = isCompact ? 58 : 70;

    // --- TOP-LEFT: ATP FUEL PANEL ---
    const atpW = isCompact ? 176 : 226;
    const atpX = safeLeft;
    const atpY = safeTop;
    const lowAtp = this.atp <= 2;

    this.hudGfx.fillStyle(COLORS.panelBg, 0.9);
    this.hudGfx.fillRoundedRect(atpX, atpY, atpW, panelH, 10);
    this.hudGfx.lineStyle(1.5, lowAtp ? COLORS.danger : COLORS.amber, lowAtp ? 0.95 : 0.78);
    this.hudGfx.strokeRoundedRect(atpX, atpY, atpW, panelH, 10);

    this.atpTitleText.setPosition(atpX + 10, atpY + 6).setFontSize(isCompact ? '11px' : '12px');
    this.atpCountText
      .setPosition(atpX + atpW - 10, atpY + 4)
      .setFontSize(isCompact ? '14px' : '16px')
      .setText(`${this.atp} / ${this.mods.maxAtp}`)
      .setColor(lowAtp ? COLORS.textDanger : COLORS.textMain);

    // ATP Pip cells
    const pipAreaW = atpW - 20;
    const pips = this.mods.maxAtp;
    const pipGap = 3;
    const pipW = Math.max(4, (pipAreaW - pipGap * (pips - 1)) / pips);
    const pipY = atpY + (isCompact ? 26 : 31);
    const pipH = isCompact ? 12 : 14;
    for (let i = 0; i < pips; i++) {
      const px = atpX + 10 + i * (pipW + pipGap);
      const filled = i < this.atp;
      this.hudGfx.fillStyle(filled ? (lowAtp ? COLORS.danger : COLORS.amber) : 0x16293a, filled ? 0.95 : 0.7);
      this.hudGfx.fillRoundedRect(px, pipY, pipW, pipH, 3);
    }

    // Metabolic regen progress bar
    const regenY = pipY + pipH + 6;
    this.hudGfx.fillStyle(0x102232, 0.9);
    this.hudGfx.fillRoundedRect(atpX + 10, regenY, pipAreaW, 6, 3);
    this.hudGfx.fillStyle(COLORS.teal, 0.9);
    this.hudGfx.fillRoundedRect(atpX + 10, regenY, Math.max(2, pipAreaW * this.atpRegenProgress), 6, 3);

    this.atpWarnText
      .setPosition(atpX + 10, atpY + panelH + 3)
      .setVisible(lowAtp && Math.sin(this.simTime * 14) > -0.2);

    // --- TOP-CENTER: ROUND, SCORE & NERVE SIGNAL COUNTDOWN ---
    const midW = isCompact ? 210 : 254;
    const midX = w * 0.5 - midW * 0.5;
    const midY = safeTop;

    this.hudGfx.fillStyle(COLORS.panelBg, 0.9);
    this.hudGfx.fillRoundedRect(midX, midY, midW, panelH, 10);
    this.hudGfx.lineStyle(1.5, this.overtimeActive ? COLORS.danger : COLORS.teal, 0.78);
    this.hudGfx.strokeRoundedRect(midX, midY, midW, panelH, 10);

    this.roundScoreText
      .setPosition(w * 0.5, midY + 5)
      .setFontSize(isCompact ? '12px' : '13px')
      .setText(`ROUND ${this.round}   •   SCORE ${this.score}`);

    this.timerText
      .setPosition(w * 0.5, midY + (isCompact ? 21 : 24))
      .setFontSize(isCompact ? '12px' : '14px')
      .setText(
        this.overtimeActive
          ? `OVERTIME: ${Math.max(0, this.roundTimer).toFixed(1)}s`
          : `NEXT SIGNAL: ${Math.max(0, this.roundTimer).toFixed(1)}s`
      )
      .setColor(this.overtimeActive ? COLORS.textDanger : COLORS.textTeal);

    // Neuron Recharge Stability Bar
    const chBarW = midW - 24;
    const chBarX = w * 0.5 - chBarW * 0.5;
    const chBarY = midY + (isCompact ? 42 : 48);
    this.hudGfx.fillStyle(0x102232, 0.95);
    this.hudGfx.fillRoundedRect(chBarX, chBarY, chBarW, 8, 4);
    const atTarget = this.voltage <= this.effectiveTargetVoltage;
    if (this.chargeProgress > 0.01) {
      this.hudGfx.fillStyle(atTarget ? COLORS.teal : COLORS.amber, 0.95);
      this.hudGfx.fillRoundedRect(chBarX, chBarY, Math.max(8, chBarW * this.chargeProgress), 8, 4);
    }

    this.chargeLabelText
      .setPosition(w * 0.5, midY + panelH + 3)
      .setText(
        atTarget
          ? `HOLDING RESTING CHARGE (${Math.round(this.chargeProgress * 100)}%)`
          : `PUMP TO REACH ${Math.round(this.effectiveTargetVoltage)} mV`
      )
      .setColor(atTarget ? COLORS.textTeal : COLORS.textMuted);

    // --- TOP-RIGHT: CRACKLING MEMBRANE VOLTAGE METER ---
    const voltW = isCompact ? 190 : 244;
    const voltX = w - safeRight - 52 - voltW; // Leave clean gap for 44x44 mute button
    const voltY = safeTop;
    const voltDanger = this.voltage > -30 || this.dangerLevel > 0.35;

    this.hudGfx.fillStyle(COLORS.panelBg, 0.9);
    this.hudGfx.fillRoundedRect(voltX, voltY, voltW, panelH, 10);
    this.hudGfx.lineStyle(1.5, atTarget ? COLORS.teal : voltDanger ? COLORS.danger : COLORS.amber, 0.85);
    this.hudGfx.strokeRoundedRect(voltX, voltY, voltW, panelH, 10);

    this.voltageTitleText
      .setPosition(voltX + 10, voltY + 6)
      .setFontSize(isCompact ? '10px' : '11px')
      .setText(isCompact ? 'VOLTAGE' : 'MEMBRANE VOLTAGE');

    // Flicker effect when voltage is unstable / low ATP
    const flicker = voltDanger && Math.random() < 0.16 ? 0.55 : 1.0;
    this.voltageValueText
      .setPosition(voltX + voltW - 10, voltY + 3)
      .setFontSize(isCompact ? '16px' : '19px')
      .setAlpha(flicker)
      .setText(`${this.voltage.toFixed(1)} mV`)
      .setColor(atTarget ? COLORS.textTeal : voltDanger ? COLORS.textDanger : COLORS.textAmber);

    // Voltage gauge bar (-85 mV left -> 0 mV right, or 0 mV left -> -85 mV right so filling left-to-right feels like recharging!)
    const barX = voltX + 10;
    const barY = voltY + (isCompact ? 30 : 34);
    const barW = voltW - 20;
    const barH = isCompact ? 10 : 12;
    const normVolt = Phaser.Math.Clamp(-this.voltage / 85, 0, 1);
    const normTarget = Phaser.Math.Clamp(-this.effectiveTargetVoltage / 85, 0, 1);

    this.hudGfx.fillStyle(0x102232, 0.95);
    this.hudGfx.fillRoundedRect(barX, barY, barW, barH, 4);
    this.hudGfx.fillStyle(atTarget ? COLORS.teal : voltDanger ? COLORS.danger : COLORS.amber, 0.95);
    this.hudGfx.fillRoundedRect(barX, barY, Math.max(4, barW * normVolt), barH, 4);

    // Target threshold notch
    const notchX = barX + barW * normTarget;
    this.hudGfx.lineStyle(2.5, 0xffffff, 0.95);
    this.hudGfx.lineBetween(notchX, barY - 3, notchX, barY + barH + 3);

    this.voltageTargetText
      .setPosition(voltX + 10, barY + barH + 3)
      .setFontSize(isCompact ? '10px' : '11px')
      .setText(`TARGET: ${Math.round(this.effectiveTargetVoltage)} mV`)
      .setColor(this.thresholdOffsetMv !== 0 ? COLORS.textAmber : COLORS.textMuted);

    // Crackling lightning arcs on the voltage meter during danger or surges
    if (this.dangerLevel > 0.15 || this.activeSurge) {
      const arcCol = this.dangerLevel > 0.3 ? COLORS.amber : COLORS.tealBright;
      this.crackleGfx.lineStyle(1.5, arcCol, 0.75);
      this.crackleGfx.beginPath();
      const startX = barX;
      const endX = barX + barW * Math.max(0.25, normVolt);
      const segs = 6;
      this.crackleGfx.moveTo(startX, barY + barH * 0.5);
      for (let i = 1; i <= segs; i++) {
        const px = Phaser.Math.Linear(startX, endX, i / segs);
        const py = barY + barH * 0.5 + Phaser.Math.FloatBetween(-7, 7);
        this.crackleGfx.lineTo(px, py);
      }
      this.crackleGfx.strokePath();
    }
  }

  private drawActionDock(isCompact: boolean): void {
    const pumpBtnW = isCompact ? 210 : 252;
    const shieldBtnW = isCompact ? 124 : 142;
    const btnH = isCompact ? 48 : 54;
    const totalW = pumpBtnW + 14 + shieldBtnW;
    const pumpBtnX = -totalW * 0.5 + pumpBtnW * 0.5;
    const shieldBtnX = totalW * 0.5 - shieldBtnW * 0.5;

    // Pump button state styling
    let fillColor = COLORS.amber;
    let label = `BIND Na⁺ (${this.boundNa}/3)`;
    let sub = this.coarsePointer ? 'TAP PUMP OR HERE' : 'SPACE / CLICK PUMP';

    if (this.phase === 'E1_HYDROLYZE') {
      fillColor = this.atp >= 1 ? COLORS.amberHot : COLORS.danger;
      label = this.atp >= 1 ? 'HYDROLYZE 1 ATP!' : 'NO ATP — REGEN...';
      sub = 'FLIP E1 → E2  •  EJECT 3 Na⁺';
    } else if (this.phase === 'FLIPPING_OUT' || this.phase === 'FLIPPING_IN') {
      fillColor = COLORS.tealDim;
      label = 'FLIPPING GATE...';
      sub = 'CONFORMATION SHIFT';
    } else if (this.phase === 'E2_BIND_K') {
      fillColor = COLORS.teal;
      label = `BIND K⁺ (${this.boundK}/2)`;
      sub = 'RELEASE 2 K⁺  •  RESTORE -mV';
    }

    this.pumpBtnBg.clear();
    this.pumpBtnBg.fillStyle(fillColor, 0.96);
    this.pumpBtnBg.fillRoundedRect(pumpBtnX - pumpBtnW * 0.5, -btnH * 0.5, pumpBtnW, btnH, 12);
    this.pumpBtnBg.lineStyle(2, 0xffffff, this.isOnBeatSync() ? 0.9 : 0.35);
    this.pumpBtnBg.strokeRoundedRect(pumpBtnX - pumpBtnW * 0.5, -btnH * 0.5, pumpBtnW, btnH, 12);
    this.pumpBtnLabel.setText(label).setColor(fillColor === COLORS.tealDim ? COLORS.textMain : '#040b14');
    this.pumpBtnSub.setText(sub).setColor(fillColor === COLORS.tealDim ? COLORS.textTeal : '#040b14');

    // Shield button styling
    const shieldReady = this.mods.shieldCharges > 0 && this.shieldActiveSec <= 0;
    this.shieldBtnBg.clear();
    this.shieldBtnBg.fillStyle(
      this.shieldActiveSec > 0 ? 0x0c4a6e : shieldReady ? COLORS.panelBg : 0x0a131c,
      0.95
    );
    this.shieldBtnBg.fillRoundedRect(shieldBtnX - shieldBtnW * 0.5, -btnH * 0.5, shieldBtnW, btnH, 12);
    this.shieldBtnBg.lineStyle(
      1.8,
      this.shieldActiveSec > 0 ? COLORS.tealBright : shieldReady ? 0x38bdf8 : 0x334155,
      0.9
    );
    this.shieldBtnBg.strokeRoundedRect(shieldBtnX - shieldBtnW * 0.5, -btnH * 0.5, shieldBtnW, btnH, 12);

    if (this.shieldActiveSec > 0) {
      this.shieldBtnLabel.setText(`SHIELD ${this.shieldActiveSec.toFixed(1)}s`).setColor('#7dd3fc');
      this.shieldBtnSub.setText('LEAKS SEALED').setColor(COLORS.textTeal);
    } else {
      this.shieldBtnLabel
        .setText(`SHIELD ×${this.mods.shieldCharges}`)
        .setColor(shieldReady ? COLORS.textMain : '#64748b');
      this.shieldBtnSub
        .setText(this.coarsePointer ? 'TAP TO SEAL' : '[E] SEAL LEAKS')
        .setColor(shieldReady ? '#38bdf8' : '#475569');
    }
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.records.bestScore,
      lives: this.atp,
      round: this.round,
      voltage: Math.round(this.voltage * 10) / 10,
      targetVoltage: Math.round(this.effectiveTargetVoltage * 10) / 10,
      atp: this.atp,
      maxAtp: this.mods.maxAtp,
      phase: this.phase,
      boundNa: this.boundNa,
      boundK: this.boundK,
      cyclesCompleted: this.cyclesCompleted,
      roundTimer: Math.round(this.roundTimer * 10) / 10,
      chargeProgress: Math.round(this.chargeProgress * 100) / 100,
      shieldActiveSec: Math.round(this.shieldActiveSec * 10) / 10,
      shieldCharges: this.mods.shieldCharges,
      activeSurge: this.activeSurge,
      dangerLevel: Math.round(this.dangerLevel * 100) / 100,
      muted: this.audio?.muted ?? false,
      player: {
        x: this.layout?.pumpX ?? 0,
        y: this.layout?.membraneY ?? 0,
        phase: this.phase,
        atp: this.atp,
      },
    };
  }
}

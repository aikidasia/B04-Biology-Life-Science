import Phaser from 'phaser';
import { sound } from '../audio';
import { STAGES } from '../levels';
import { EntityKind, LevelEntitySpec, ScreenState, StageConfig } from '../types';

interface ActiveEntity {
  spec: LevelEntitySpec;
  sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;
  worldX: number;
  baseLane: number;
  resolved: boolean;
  missedChecked: boolean;
  pulseHalo?: Phaser.GameObjects.Arc;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

export class GameScene extends Phaser.Scene {
  // Stage & run data
  private stageIndex = 0;
  private stage!: StageConfig;
  private totalScore = 0;
  private stageScore = 0;
  private screenState: ScreenState = 'playing';

  // Core simulation state
  private worldDist = 0;
  private playerLane = 1;
  private playerY = 0;
  private speed = 400;
  private burnDamage = 0;
  private reactionMs = 0;
  private energy = 100;
  private chain = 0;
  private maxChain = 0;
  private blocked = false;
  private blockTimer = 0;
  private pulseWindow = 0;
  private pulseCooldown = 0;
  private shielded = false;
  private adrenalineTime = 0;
  private neurotoxinSlow = 0;
  private invulnTime = 0;
  private simTime = 0;
  private isPaused = false;
  private gameOverReason = '';

  // Visual layers
  private bgFar!: Phaser.GameObjects.TileSprite;
  private bgMid!: Phaser.GameObjects.TileSprite;
  private axonGfx!: Phaser.GameObjects.Graphics;
  private trailGfx!: Phaser.GameObjects.Graphics;
  private playerSprite!: Phaser.GameObjects.Sprite;
  private shieldRing!: Phaser.GameObjects.Arc;
  private blockOverlay!: Phaser.GameObjects.Container;
  private terminalGate!: Phaser.GameObjects.Container;
  private adrenalineBorder!: Phaser.GameObjects.Rectangle;

  // Dynamic gameplay objects
  private entities: ActiveEntity[] = [];
  private trail: TrailPoint[] = [];
  private callouts: FloatingCallout[] = [];
  private shockwaves: { arc: Phaser.GameObjects.Arc; maxR: number; life: number; maxLife: number }[] = [];

  // HUD elements
  private hudContainer!: Phaser.GameObjects.Container;
  private stageLabel!: Phaser.GameObjects.Text;
  private progressFill!: Phaser.GameObjects.Rectangle;
  private progressBarW = 140;
  private burnFill!: Phaser.GameObjects.Rectangle;
  private burnBarW = 190;
  private burnPctText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private energyFill!: Phaser.GameObjects.Rectangle;
  private energyBarW = 140;
  private statusBadgeText!: Phaser.GameObjects.Text;
  private speedText!: Phaser.GameObjects.Text;
  private chainText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private muteBtnText!: Phaser.GameObjects.Text;
  private pulseBtnContainer!: Phaser.GameObjects.Container;
  private pulseBtnBg!: Phaser.GameObjects.Arc;
  private tipBanner!: Phaser.GameObjects.Container;
  private modalContainer!: Phaser.GameObjects.Container;

  // Layout metrics
  private laneYs: [number, number, number] = [220, 360, 500];
  private playerScreenX = 210;

  // Input state
  private pointerStartY: number | null = null;
  private pointerStartX: number | null = null;
  private swipeConsumed = false;
  private gamepadPrevUp = false;
  private gamepadPrevDown = false;
  private gamepadPrevPulse = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: { stageIndex?: number; totalScore?: number }): void {
    this.stageIndex = Phaser.Math.Clamp(data?.stageIndex ?? 0, 0, STAGES.length - 1);
    this.stage = STAGES[this.stageIndex];
    this.totalScore = data?.totalScore ?? 0;
    this.stageScore = 0;
    this.screenState = 'playing';

    this.worldDist = 0;
    this.playerLane = 1;
    this.speed = this.stage.baseSpeed;
    this.burnDamage = 0;
    this.reactionMs = 0;
    this.energy = 100;
    this.chain = 0;
    this.maxChain = 0;
    this.blocked = false;
    this.blockTimer = 0;
    this.pulseWindow = 0;
    this.pulseCooldown = 0;
    this.shielded = false;
    this.adrenalineTime = 0;
    this.neurotoxinSlow = 0;
    this.invulnTime = 0;
    this.simTime = 0;
    this.isPaused = false;
    this.gameOverReason = '';

    this.entities = [];
    this.trail = [];
    this.callouts = [];
    this.shockwaves = [];
    this.pointerStartY = null;
    this.pointerStartX = null;
    this.swipeConsumed = false;
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.computeLayoutMetrics(w, h);
    this.playerY = this.laneYs[this.playerLane];

    // Parallax backgrounds
    this.bgFar = this.add.tileSprite(w / 2, h / 2, w, h, 'neural_bg').setDepth(0);
    this.bgMid = this.add.tileSprite(w / 2, h / 2, w, h, 'neural_mid').setDepth(1).setAlpha(0.68);

    // Axon tracks & lightning trail graphics
    this.axonGfx = this.add.graphics().setDepth(2);
    this.trailGfx = this.add.graphics().setDepth(5);

    // Adrenaline screen border glow
    this.adrenalineBorder = this.add
      .rectangle(w / 2, h / 2, w - 8, h - 8, 0x000000, 0)
      .setStrokeStyle(6, 0xff4fd8, 0.85)
      .setDepth(14)
      .setVisible(false);

    // Spawn stage entities
    this.spawnStageEntities();
    this.buildTerminalGate();

    // Player bio-electric signal spark
    this.playerSprite = this.add
      .sprite(this.playerScreenX, this.playerY, 'spark_player_anim')
      .setDepth(8)
      .setOrigin(0.54, 0.56)
      .setScale(this.getPlayerScale());
    this.playerSprite.play('spark_zip');

    // Myelin Shield insulating halo around player
    this.shieldRing = this.add
      .circle(this.playerScreenX, this.playerY, 44, 0x2ef2ff, 0.14)
      .setStrokeStyle(3, 0x80fbff, 0.95)
      .setDepth(9)
      .setVisible(false);

    // Synaptic Block cage overlay on player
    this.blockOverlay = this.add.container(this.playerScreenX, this.playerY).setDepth(10).setVisible(false);
    const blockHex = this.add.circle(0, 0, 42, 0xb81d4e, 0.28).setStrokeStyle(3, 0xff3d77, 1);
    const blockTxt = this.add
      .text(0, -56, 'SYNAPTIC BLOCK!\nTAP PULSE!', {
        fontFamily: 'ChakraPetch',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ff6b9d',
        align: 'center',
        stroke: '#0a0310',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.blockOverlay.add([blockHex, blockTxt]);

    // HUD & Modal containers
    this.hudContainer = this.add.container(0, 0).setDepth(20);
    this.modalContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
    this.buildHUD(w, h);
    this.showStageTipBanner(w, h);

    // Bind controls
    this.bindInputs();

    // Expose deterministic window.game handle
    this.syncWindowHandle();
    if (window.game) {
      window.game.sim = (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(1 / 60);
        }
        this.syncWindowHandle();
      };
      window.game.pause = () => {
        this.isPaused = true;
      };
      window.game.resume = () => {
        this.isPaused = false;
      };
      window.game.startStage = (idx: number) => {
        this.scene.restart({ stageIndex: idx, totalScore: this.totalScore });
      };
    }

    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  private computeLayoutMetrics(w: number, h: number): void {
    const topSafe = h < 480 ? 78 : 96;
    const bottomSafe = h < 480 ? 54 : 68;
    const usableH = Math.max(180, h - topSafe - bottomSafe);
    const centerY = topSafe + usableH * 0.5;
    const laneGap = Phaser.Math.Clamp(usableH * 0.31, 68, 138);
    this.laneYs = [centerY - laneGap, centerY, centerY + laneGap];
    this.playerScreenX = Phaser.Math.Clamp(w * 0.2, 115, 250);
  }

  private getPlayerScale(): number {
    return this.scale.height < 480 ? 0.24 : 0.32;
  }

  private getEntityScale(kind: EntityKind): number {
    const compact = this.scale.height < 480;
    switch (kind) {
      case 'myelin':
        return compact ? 0.36 : 0.48;
      case 'synapse_gold':
      case 'synapse_inhibitory':
        return compact ? 0.26 : 0.34;
      case 'ion_blockade':
        return compact ? 0.27 : 0.35;
      case 'tempest':
      case 'neurotoxin':
        return compact ? 0.26 : 0.34;
      default:
        return compact ? 0.21 : 0.27;
    }
  }

  private spawnStageEntities(): void {
    for (const spec of this.stage.entities) {
      const y = this.laneYs[spec.lane];
      let sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;
      let pulseHalo: Phaser.GameObjects.Arc | undefined;

      if (spec.kind === 'powerup_atp' || spec.kind === 'powerup_shield' || spec.kind === 'powerup_adrenaline') {
        const frame = spec.kind === 'powerup_atp' ? 0 : spec.kind === 'powerup_shield' ? 1 : 2;
        sprite = this.add.sprite(-999, y, 'powerups_sheet', frame).setDepth(6);
      } else {
        const keyMap: Record<string, string> = {
          myelin: 'myelin_node',
          synapse_gold: 'synapse_gold',
          synapse_inhibitory: 'synapse_inhibitory',
          ion_blockade: 'hazard_ion_blockade',
          tempest: 'hazard_tempest',
          neurotoxin: 'hazard_neurotoxin',
        };
        sprite = this.add.image(-999, y, keyMap[spec.kind]).setDepth(spec.kind === 'myelin' ? 4 : 6);
      }

      sprite.setScale(this.getEntityScale(spec.kind));

      if (spec.kind === 'synapse_gold') {
        pulseHalo = this.add
          .circle(-999, y, 42, 0xffd54f, 0.12)
          .setStrokeStyle(2.5, 0xffe066, 0.85)
          .setDepth(5);
      }

      this.entities.push({
        spec,
        sprite,
        worldX: spec.x,
        baseLane: spec.lane,
        resolved: false,
        missedChecked: false,
        pulseHalo,
      });
    }
  }

  private buildTerminalGate(): void {
    const h = this.scale.height;
    this.terminalGate = this.add.container(-999, h * 0.5).setDepth(7);

    const beam = this.add.rectangle(0, 0, 26, h * 0.72, 0xffd966, 0.25).setStrokeStyle(3, 0xffe680, 0.95);
    const label = this.add
      .text(0, -h * 0.34, this.stageIndex === STAGES.length - 1 ? 'MOTOR NEURON\nPULL HAND AWAY!' : 'SYNAPTIC RELAY\nNEXT NEURON', {
        fontFamily: 'ChakraPetch',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffe680',
        align: 'center',
        stroke: '#040a1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.terminalGate.add([beam, label]);
  }

  private buildHUD(w: number, h: number): void {
    this.hudContainer.removeAll(true);

    const compact = w < 900 || h < 480;
    const topY = compact ? 10 : 14;
    const cardH = compact ? 54 : 64;
    // Leave safe top-left room for host Play menu on mobile/compact screens
    const safeLeft = compact ? 58 : 16;

    // 1. TOP-LEFT: Stage & Reflex Arc Progress
    const leftW = compact ? 186 : 230;
    const leftBg = this.add
      .rectangle(safeLeft + leftW / 2, topY + cardH / 2, leftW, cardH, 0x061229, 0.86)
      .setStrokeStyle(1.5, 0x1fd8ff, 0.75);
    this.stageLabel = this.add
      .text(safeLeft + 10, topY + 7, `${this.stage.code}: ${this.stage.name}`, {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '12px' : '13px',
        fontStyle: 'bold',
        color: '#8ff6ff',
      })
      .setOrigin(0, 0);

    this.progressBarW = leftW - 20;
    const progBg = this.add
      .rectangle(safeLeft + 10, topY + (compact ? 31 : 36), this.progressBarW, 10, 0x0f2747, 1)
      .setOrigin(0, 0.5);
    this.progressFill = this.add
      .rectangle(safeLeft + 10, topY + (compact ? 31 : 36), 4, 10, 0x2ef2ff, 1)
      .setOrigin(0, 0.5);
    const progLeftCap = this.add
      .text(safeLeft + 10, topY + (compact ? 40 : 45), 'HOT STOVE', {
        fontFamily: 'ChakraPetch',
        fontSize: '10px',
        color: '#ffb07c',
      })
      .setOrigin(0, 0);
    const progRightCap = this.add
      .text(safeLeft + 10 + this.progressBarW, topY + (compact ? 40 : 45), 'MOTOR', {
        fontFamily: 'ChakraPetch',
        fontSize: '10px',
        color: '#8ff6ff',
      })
      .setOrigin(1, 0);

    this.hudContainer.add([leftBg, this.stageLabel, progBg, this.progressFill, progLeftCap, progRightCap]);

    // 2. TOP-CENTER: Burn Damage Meter + Millisecond Timer
    const centerW = compact ? 255 : 330;
    const centerX = w / 2;
    const centerBg = this.add
      .rectangle(centerX, topY + cardH / 2, centerW, cardH, 0x0a1026, 0.9)
      .setStrokeStyle(2, 0xff7b3d, 0.85);

    const burnTitle = this.add
      .text(centerX - centerW / 2 + 12, topY + 6, 'BURN DAMAGE', {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '11px' : '12px',
        fontStyle: 'bold',
        color: '#ffb07c',
      })
      .setOrigin(0, 0);

    this.timerText = this.add
      .text(centerX + centerW / 2 - 12, topY + 5, '000 ms', {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '15px' : '18px',
        fontStyle: 'bold',
        color: '#ffe680',
      })
      .setOrigin(1, 0);

    this.burnBarW = centerW - 70;
    const burnBg = this.add
      .rectangle(centerX - centerW / 2 + 12, topY + (compact ? 36 : 42), this.burnBarW, 14, 0x29111b, 1)
      .setStrokeStyle(1, 0xff6b3d, 0.55)
      .setOrigin(0, 0.5);
    this.burnFill = this.add
      .rectangle(centerX - centerW / 2 + 12, topY + (compact ? 36 : 42), 2, 12, 0xff9f38, 1)
      .setOrigin(0, 0.5);
    this.burnPctText = this.add
      .text(centerX + centerW / 2 - 12, topY + (compact ? 36 : 42), '0%', {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '13px' : '14px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(1, 0.5);

    this.hudContainer.add([centerBg, burnTitle, this.timerText, burnBg, this.burnFill, this.burnPctText]);

    // 3. TOP-RIGHT: Impulse Energy + Mute/Restart Buttons
    const btnSize = 44;
    const muteX = w - 16 - btnSize / 2;
    const restartX = muteX - btnSize - 8;
    const btnY = topY + cardH / 2;

    const muteBg = this.add
      .rectangle(muteX, btnY, btnSize, btnSize, 0x071733, 0.88)
      .setStrokeStyle(1.5, 0x1fd8ff, 0.8)
      .setInteractive({ useHandCursor: true });
    this.muteBtnText = this.add
      .text(muteX, btnY, sound.isMuted() ? 'MUTE' : 'SFX', {
        fontFamily: 'ChakraPetch',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#8ff6ff',
      })
      .setOrigin(0.5);
    muteBg.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      const m = sound.toggleMute();
      this.muteBtnText.setText(m ? 'MUTE' : 'SFX');
    });

    const restartBg = this.add
      .rectangle(restartX, btnY, btnSize, btnSize, 0x071733, 0.88)
      .setStrokeStyle(1.5, 0x1fd8ff, 0.8)
      .setInteractive({ useHandCursor: true });
    const restartTxt = this.add
      .text(restartX, btnY, 'R', {
        fontFamily: 'ChakraPetch',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffe680',
      })
      .setOrigin(0.5);
    restartBg.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
    });

    const energyCardW = compact ? 132 : 176;
    const energyRightEdge = restartX - btnSize / 2 - 8;
    const energyLeftEdge = energyRightEdge - energyCardW;
    const energyBg = this.add
      .rectangle(energyLeftEdge + energyCardW / 2, topY + cardH / 2, energyCardW, cardH, 0x061229, 0.86)
      .setStrokeStyle(1.5, 0x1fd8ff, 0.75);
    const energyTitle = this.add
      .text(energyLeftEdge + 10, topY + 7, 'IMPULSE ENERGY', {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '10px' : '12px',
        fontStyle: 'bold',
        color: '#7ef3ff',
      })
      .setOrigin(0, 0);

    this.energyBarW = energyCardW - 20;
    const eBarBg = this.add
      .rectangle(energyLeftEdge + 10, topY + (compact ? 31 : 36), this.energyBarW, 11, 0x0d2642, 1)
      .setOrigin(0, 0.5);
    this.energyFill = this.add
      .rectangle(energyLeftEdge + 10, topY + (compact ? 31 : 36), this.energyBarW, 11, 0x2ef2ff, 1)
      .setOrigin(0, 0.5);
    this.statusBadgeText = this.add
      .text(energyLeftEdge + 10, topY + (compact ? 40 : 45), 'SALTATORY READY', {
        fontFamily: 'ChakraPetch',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ffe680',
      })
      .setOrigin(0, 0);

    this.hudContainer.add([
      muteBg,
      this.muteBtnText,
      restartBg,
      restartTxt,
      energyBg,
      energyTitle,
      eBarBg,
      this.energyFill,
      this.statusBadgeText,
    ]);

    // 4. BOTTOM-CENTER: Speed, Chain & Score strip
    const botY = h - (compact ? 22 : 28);
    const botW = compact ? 340 : 430;
    const botBg = this.add
      .rectangle(w / 2, botY, botW, compact ? 32 : 36, 0x061229, 0.84)
      .setStrokeStyle(1.5, 0x1a6a9c, 0.8);

    this.speedText = this.add
      .text(w / 2 - botW / 2 + 14, botY, '85 m/s', {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#6ff6ff',
      })
      .setOrigin(0, 0.5);

    this.chainText = this.add
      .text(w / 2, botY, 'CHAIN x0', {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffd966',
      })
      .setOrigin(0.5, 0.5);

    this.scoreText = this.add
      .text(w / 2 + botW / 2 - 14, botY, `SCORE ${this.totalScore}`, {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(1, 0.5);

    this.hudContainer.add([botBg, this.speedText, this.chainText, this.scoreText]);

    // 5. BOTTOM-RIGHT: Sleek diegetic PULSE / DASH button (always accessible on touch & mouse)
    const pulseR = compact ? 32 : 36;
    const pulseX = w - 20 - pulseR;
    const pulseY = h - 18 - pulseR;
    this.pulseBtnContainer = this.add.container(pulseX, pulseY);
    this.pulseBtnBg = this.add
      .circle(0, 0, pulseR, 0x0a2e54, 0.88)
      .setStrokeStyle(3, 0x2ef2ff, 0.95)
      .setInteractive({ useHandCursor: true });
    const pulseTxt = this.add
      .text(0, 0, 'PULSE', {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '14px' : '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.pulseBtnBg.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.triggerPulse();
    });
    this.pulseBtnContainer.add([this.pulseBtnBg, pulseTxt]);
    this.hudContainer.add(this.pulseBtnContainer);

    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private showStageTipBanner(w: number, h: number): void {
    const compact = h < 480;
    const bannerY = compact ? 84 : 104;
    const bannerW = Math.min(w - 40, 620);
    this.tipBanner = this.add.container(w / 2, bannerY).setDepth(22);
    const bg = this.add
      .rectangle(0, 0, bannerW, 34, 0x071b38, 0.9)
      .setStrokeStyle(1.5, 0xffd966, 0.85);
    const txt = this.add
      .text(0, 0, this.stage.bioTip, {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '12px' : '14px',
        fontStyle: 'bold',
        color: '#fff2b2',
      })
      .setOrigin(0.5);
    this.tipBanner.add([bg, txt]);
    this.tipBanner.setScrollFactor(0, 0, true);

    this.tweens.add({
      targets: this.tipBanner,
      alpha: 0,
      delay: 3200,
      duration: 600,
      onComplete: () => {
        this.tipBanner?.destroy();
      },
    });
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    kb?.on('keydown-UP', () => this.shiftLane(-1));
    kb?.on('keydown-W', () => this.shiftLane(-1));
    kb?.on('keydown-DOWN', () => this.shiftLane(1));
    kb?.on('keydown-S', () => this.shiftLane(1));
    kb?.on('keydown-SPACE', () => this.handlePrimaryAction());
    kb?.on('keydown-RIGHT', () => this.handlePrimaryAction());
    kb?.on('keydown-D', () => this.handlePrimaryAction());
    kb?.on('keydown-ENTER', () => this.handlePrimaryAction());
    kb?.on('keydown-M', () => {
      const m = sound.toggleMute();
      this.muteBtnText?.setText(m ? 'MUTE' : 'SFX');
    });
    kb?.on('keydown-R', () => {
      this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
    });

    // Touch & pointer controls: swipe up/down or tap lane directly; right-side tap = Pulse
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      sound.unlockAndPlayBgm();
      if (this.screenState !== 'playing') return;

      // Ignore taps on top HUD strip
      if (pointer.y < 76) return;

      // If synaptic block is active, any tap immediately shatters it!
      if (this.blocked) {
        this.triggerPulse();
        return;
      }

      this.pointerStartX = pointer.x;
      this.pointerStartY = pointer.y;
      this.swipeConsumed = false;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || !pointer.isDown || this.pointerStartY === null || this.swipeConsumed) {
        return;
      }
      const dy = pointer.y - this.pointerStartY;
      if (Math.abs(dy) >= 28) {
        this.swipeConsumed = true;
        this.shiftLane(dy < 0 ? -1 : 1);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.pointerStartY === null || this.pointerStartX === null) {
        this.pointerStartX = null;
        this.pointerStartY = null;
        return;
      }
      if (!this.swipeConsumed && pointer.y >= 76) {
        // Quick tap: right 40% pulses, left 60% jumps to tapped lane (or pulses if tapping current lane)
        if (pointer.x >= this.scale.width * 0.6) {
          this.triggerPulse();
        } else {
          const targetLane = this.closestLaneForY(pointer.y);
          if (targetLane !== this.playerLane) {
            this.setLane(targetLane);
          } else {
            this.triggerPulse();
          }
        }
      }
      this.pointerStartX = null;
      this.pointerStartY = null;
      this.swipeConsumed = false;
    });
  }

  private closestLaneForY(y: number): 0 | 1 | 2 {
    let best: 0 | 1 | 2 = 1;
    let bestDist = Infinity;
    for (let i = 0 as 0 | 1 | 2; i <= 2; i = (i + 1) as 0 | 1 | 2) {
      const d = Math.abs(y - this.laneYs[i]);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  private handlePrimaryAction(): void {
    sound.unlockAndPlayBgm();
    if (this.screenState === 'playing') {
      this.triggerPulse();
    } else if (this.screenState === 'stageclear') {
      this.advanceToNextStage();
    } else if (this.screenState === 'gameover') {
      this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
    } else if (this.screenState === 'victory') {
      this.scene.restart({ stageIndex: 0, totalScore: 0 });
    }
  }

  private shiftLane(delta: -1 | 1): void {
    if (this.screenState !== 'playing' || this.isPaused) return;
    const next = Phaser.Math.Clamp(this.playerLane + delta, 0, 2) as 0 | 1 | 2;
    this.setLane(next);
  }

  private setLane(targetLane: 0 | 1 | 2): void {
    if (targetLane === this.playerLane) return;
    this.playerLane = targetLane;
    sound.playSfx('zap', { volume: 0.55, rate: 0.95 + targetLane * 0.08 });
    this.spawnSparkBurst(this.playerScreenX, this.playerY, 0x3bf5ff, 8);
  }

  private triggerPulse(): void {
    if (this.screenState !== 'playing' || this.isPaused) return;

    // 1. Clearing a Synaptic Block requires an extra tap/pulse!
    if (this.blocked) {
      this.blocked = false;
      this.blockTimer = 0;
      this.blockOverlay.setVisible(false);
      this.speed = Math.max(this.speed, this.stage.baseSpeed * 0.95);
      this.invulnTime = 0.45;
      sound.playSfx('blockBreak', { volume: 0.85 });
      this.spawnShockwave(this.playerScreenX, this.playerY, 0x3bf5ff, 78);
      this.spawnSparkBurst(this.playerScreenX, this.playerY, 0x80fbff, 14);
      this.spawnCallout(this.playerScreenX, this.playerY - 34, 'BLOCK CLEARED!', '#6ff6ff');
      return;
    }

    if (this.pulseCooldown > 0) return;

    this.pulseWindow = 0.28;
    this.pulseCooldown = 0.24;
    this.neurotoxinSlow = 0; // Pulsing breaks free from neurotoxin drag!

    sound.playSfx('pulse', { volume: 0.72, jitter: 0.05 });
    this.spawnShockwave(this.playerScreenX, this.playerY, 0x36efff, 66);
    this.spawnSparkBurst(this.playerScreenX, this.playerY, 0x7df8ff, 10);

    // Visual button pop
    if (this.pulseBtnBg) {
      this.pulseBtnBg.setFillStyle(0x2ef2ff, 0.95);
      this.time.delayedCall(120, () => {
        this.pulseBtnBg?.setFillStyle(0x0a2e54, 0.88);
      });
    }

    // Immediately check nearby Gold Synapses or Ion Blockades in front of player
    this.resolvePulseInteractions();
  }

  private resolvePulseInteractions(): void {
    for (const ent of this.entities) {
      if (ent.resolved) continue;
      const dx = ent.worldX - this.worldDist;
      const onLane = Math.round(ent.baseLane) === this.playerLane;
      if (!onLane) continue;

      if (ent.spec.kind === 'synapse_gold' && dx > -55 && dx < 125) {
        this.fireGoldSynapse(ent, true);
      } else if (ent.spec.kind === 'ion_blockade' && dx > -40 && dx < 120) {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        this.speed = Math.min(this.stage.maxSpeed, this.speed + 55);
        this.stageScore += 180;
        sound.playSfx('blockBreak', { volume: 0.8 });
        this.spawnShockwave(this.playerScreenX + dx, this.laneYs[this.playerLane], 0xffb347, 86);
        this.spawnSparkBurst(this.playerScreenX + dx, this.laneYs[this.playerLane], 0xffd966, 16);
        this.spawnCallout(this.playerScreenX + 20, this.playerY - 36, 'ION BREACH! +180', '#ffd966');
      } else if (ent.spec.kind === 'myelin' && dx > -50 && dx < 110) {
        this.hitMyelinNode(ent, true);
      }
    }
  }

  public update(_time: number, delta: number): void {
    this.pollGamepad();
    if (this.isPaused || this.screenState !== 'playing') return;
    this.stepSimulation(Math.min(delta, 50) / 1000);
    this.syncWindowHandle();
  }

  private pollGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    const up = (gp.buttons[12]?.pressed ?? false) || (gp.axes[1] ?? 0) < -0.5;
    const down = (gp.buttons[13]?.pressed ?? false) || (gp.axes[1] ?? 0) > 0.5;
    const pulse = (gp.buttons[0]?.pressed ?? false) || (gp.buttons[1]?.pressed ?? false) || (gp.buttons[7]?.pressed ?? false);

    if (up && !this.gamepadPrevUp) this.shiftLane(-1);
    if (down && !this.gamepadPrevDown) this.shiftLane(1);
    if (pulse && !this.gamepadPrevPulse) this.handlePrimaryAction();

    this.gamepadPrevUp = up;
    this.gamepadPrevDown = down;
    this.gamepadPrevPulse = pulse;
  }

  private stepSimulation(dt: number): void {
    if (this.screenState !== 'playing') return;

    this.simTime += dt;
    this.pulseWindow = Math.max(0, this.pulseWindow - dt);
    this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    this.invulnTime = Math.max(0, this.invulnTime - dt);
    this.neurotoxinSlow = Math.max(0, this.neurotoxinSlow - dt);

    const adrenalineActive = this.adrenalineTime > 0;
    if (adrenalineActive) {
      this.adrenalineTime = Math.max(0, this.adrenalineTime - dt);
    }

    // Reaction time in milliseconds (scaled to realistic spinal reflex ~25-180ms range)
    const msScale = adrenalineActive ? 14 : 24;
    this.reactionMs += dt * msScale;

    // Effective forward speed
    let targetSpeed = this.stage.baseSpeed + this.chain * 28;
    targetSpeed = Math.min(targetSpeed, this.stage.maxSpeed);

    if (this.blocked) {
      this.blockTimer += dt;
      this.speed = Phaser.Math.Linear(this.speed, 45, Math.min(1, dt * 12));
    } else if (this.neurotoxinSlow > 0) {
      this.speed = Phaser.Math.Linear(this.speed, this.stage.baseSpeed * 0.42, Math.min(1, dt * 8));
    } else if (this.pulseWindow > 0) {
      this.speed = Phaser.Math.Linear(this.speed, Math.min(this.stage.maxSpeed + 90, targetSpeed + 95), Math.min(1, dt * 10));
    } else {
      this.speed = Phaser.Math.Linear(this.speed, targetSpeed, Math.min(1, dt * 3.5));
    }

    // Advance along axon
    this.worldDist += this.speed * dt;

    // Smooth vertical lane interpolation
    const targetY = this.laneYs[this.playerLane];
    this.playerY = Phaser.Math.Linear(this.playerY, targetY, Math.min(1, dt * 18));

    // Burn damage rises faster when slow or blocked; slowed by Adrenaline Wave
    const slowFactor = this.blocked ? 2.1 : this.neurotoxinSlow > 0 ? 1.55 : this.speed < this.stage.baseSpeed * 0.9 ? 1.3 : 0.85;
    const adrenalineBurnMult = adrenalineActive ? 0.35 : 1.0;
    this.burnDamage = Math.min(100, this.burnDamage + this.stage.burnRatePerSec * slowFactor * adrenalineBurnMult * dt);

    // Passive energy drain (faster in neurotoxin or while blocked)
    const eDrainMult = this.neurotoxinSlow > 0 ? 2.6 : this.blocked ? 1.8 : 1.0;
    this.energy = Math.max(0, this.energy - this.stage.energyDrainPerSec * eDrainMult * dt);

    // Check entity interactions
    this.updateEntities(dt, adrenalineActive);

    // Update visuals
    this.updateVisuals(dt, adrenalineActive);

    // Check failure conditions
    if (this.burnDamage >= 100) {
      this.triggerGameOver('BURN DAMAGE REACHED 100%! Too slow to pull hand away.');
      return;
    }
    if (this.energy <= 0) {
      this.triggerGameOver('IMPULSE FIZZLED OUT! Action potential lost energy.');
      return;
    }

    // Check stage completion
    if (this.worldDist >= this.stage.length) {
      this.triggerStageComplete();
    }
  }

  private updateEntities(dt: number, adrenalineActive: boolean): void {
    const oscSpeed = adrenalineActive ? 1.1 : 2.6;

    for (const ent of this.entities) {
      const screenX = this.playerScreenX + (ent.worldX - this.worldDist);

      // Oscillating tempest spikes in later stages
      let laneY = this.laneYs[ent.baseLane];
      if (ent.spec.oscillate && !ent.resolved) {
        const wave = Math.sin(this.simTime * oscSpeed + ent.spec.id);
        const offset = wave * ((this.laneYs[1] - this.laneYs[0]) * 0.42);
        laneY += offset;
      }

      const visible = !ent.resolved && screenX > -120 && screenX < this.scale.width + 140;
      ent.sprite.setVisible(visible);
      if (visible) {
        ent.sprite.setPosition(screenX, laneY);
        if (ent.spec.kind === 'tempest') {
          ent.sprite.angle += (adrenalineActive ? 75 : 195) * dt;
        } else if (ent.spec.kind === 'neurotoxin') {
          ent.sprite.angle -= (adrenalineActive ? 25 : 65) * dt;
        } else if (
          ent.spec.kind === 'powerup_atp' ||
          ent.spec.kind === 'powerup_shield' ||
          ent.spec.kind === 'powerup_adrenaline'
        ) {
          ent.sprite.y = laneY + Math.sin(this.simTime * 5 + ent.spec.id) * 6;
        }
      }

      if (ent.pulseHalo) {
        ent.pulseHalo.setVisible(visible);
        if (visible) {
          const s = 1 + Math.sin(this.simTime * 7 + ent.spec.id) * 0.14;
          ent.pulseHalo.setPosition(screenX, laneY).setScale(s);
        }
      }

      if (ent.resolved) continue;

      const dx = ent.worldX - this.worldDist;
      const dy = Math.abs(this.playerY - laneY);
      const hitY = dy < 44;

      // Collision checks
      if (Math.abs(dx) < 42 && hitY) {
        this.handleEntityCollision(ent, screenX, laneY);
      } else if (!ent.missedChecked && dx < -55) {
        ent.missedChecked = true;
        // Missing a myelin node breaks chain and applies a gentle speed/energy penalty
        if (ent.spec.kind === 'myelin' && this.chain > 0) {
          this.chain = Math.max(0, this.chain - 1);
          this.energy = Math.max(0, this.energy - 3.5);
          this.burnDamage = Math.min(100, this.burnDamage + 2.2);
          this.spawnCallout(this.playerScreenX, this.playerY - 40, 'MISSED NODE!', '#ff9f66');
        }
      }
    }
  }

  private handleEntityCollision(ent: ActiveEntity, sx: number, sy: number): void {
    const kind = ent.spec.kind;

    if (kind === 'myelin') {
      this.hitMyelinNode(ent, this.pulseWindow > 0);
      return;
    }

    if (kind === 'synapse_gold') {
      this.fireGoldSynapse(ent, this.pulseWindow > 0);
      return;
    }

    if (kind === 'powerup_atp') {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      this.energy = Math.min(100, this.energy + 38);
      this.speed = Math.min(this.stage.maxSpeed + 60, this.speed + 110);
      this.neurotoxinSlow = 0;
      this.stageScore += 220;
      sound.playSfx('powerup', { volume: 0.8 });
      this.spawnShockwave(sx, sy, 0xffd966, 84);
      this.spawnSparkBurst(sx, sy, 0xffe680, 16);
      this.spawnCallout(sx, sy - 34, 'ATP SURGE! +ENERGY', '#ffe680');
      return;
    }

    if (kind === 'powerup_shield') {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      this.shielded = true;
      this.stageScore += 200;
      sound.playSfx('powerup', { volume: 0.8, rate: 1.08 });
      this.spawnShockwave(sx, sy, 0x4df5ff, 80);
      this.spawnCallout(sx, sy - 34, 'MYELIN SHIELD!', '#7ff8ff');
      return;
    }

    if (kind === 'powerup_adrenaline') {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      this.adrenalineTime = 5.0;
      this.stageScore += 240;
      sound.playSfx('powerup', { volume: 0.85, rate: 1.18 });
      this.spawnShockwave(sx, sy, 0xff5ce1, 140);
      this.spawnCallout(sx, sy - 34, 'ADRENALINE WAVE!', '#ff85ea');
      return;
    }

    // Hazardous collisions
    if (this.invulnTime > 0) return;

    if (kind === 'ion_blockade') {
      if (this.pulseWindow > 0) {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        this.stageScore += 180;
        sound.playSfx('blockBreak', { volume: 0.8 });
        this.spawnShockwave(sx, sy, 0xffb347, 82);
        this.spawnCallout(sx, sy - 36, 'ION BREACH!', '#ffd966');
        return;
      }
      if (this.consumeShield(sx, sy)) {
        ent.resolved = true;
        ent.sprite.setVisible(false);
        return;
      }
      ent.resolved = true;
      ent.sprite.setVisible(false);
      this.applyMistakePenalty('ION BLOCKADE!', 9.5, 16, true);
      return;
    }

    if (kind === 'synapse_inhibitory') {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      if (this.consumeShield(sx, sy)) return;
      this.applyMistakePenalty('INHIBITORY SYNAPSE!', 11, 18, true);
      return;
    }

    if (kind === 'tempest') {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      if (this.consumeShield(sx, sy)) return;
      // Push signal violently off course into an adjacent lane!
      const pushDir = this.playerLane === 0 ? 1 : this.playerLane === 2 ? -1 : Math.random() < 0.5 ? -1 : 1;
      this.playerLane = Phaser.Math.Clamp(this.playerLane + pushDir, 0, 2);
      this.applyMistakePenalty('TEMPEST JOLT!', 7.5, 11, false);
      return;
    }

    if (kind === 'neurotoxin') {
      ent.resolved = true;
      ent.sprite.setVisible(false);
      if (this.pulseWindow > 0) {
        this.stageScore += 140;
        sound.playSfx('pulse', { volume: 0.7 });
        this.spawnCallout(sx, sy - 34, 'TOXIN DASHED!', '#5bffb3');
        return;
      }
      if (this.consumeShield(sx, sy)) return;
      this.neurotoxinSlow = 2.1;
      this.chain = 0;
      this.energy = Math.max(0, this.energy - 10);
      this.burnDamage = Math.min(100, this.burnDamage + 5);
      sound.playSfx('hazard', { volume: 0.75 });
      this.spawnCallout(sx, sy - 36, 'NEUROTOXIN! TAP PULSE!', '#59ff9e');
      this.cameras.main.shake(140, 0.006);
    }
  }

  private hitMyelinNode(ent: ActiveEntity, timedPulse: boolean): void {
    ent.resolved = true;
    ent.sprite.setVisible(false);
    this.chain++;
    this.maxChain = Math.max(this.maxChain, this.chain);
    const boost = timedPulse ? 85 : 42;
    this.speed = Math.min(this.stage.maxSpeed, this.speed + boost);
    this.energy = Math.min(100, this.energy + (timedPulse ? 14 : 8));
    const pts = (timedPulse ? 150 : 90) + this.chain * 20;
    this.stageScore += pts;

    sound.playSfx('zap', { volume: 0.7, rate: 1.05 + Math.min(0.4, this.chain * 0.04) });
    this.spawnSparkBurst(this.playerScreenX, this.playerY, 0x3bf5ff, timedPulse ? 16 : 10);
    if (timedPulse) {
      this.spawnShockwave(this.playerScreenX, this.playerY, 0x3bf5ff, 62);
      this.spawnCallout(this.playerScreenX, this.playerY - 34, `SALTATORY x${this.chain}!`, '#6ff6ff');
    }
  }

  private fireGoldSynapse(ent: ActiveEntity, timedPulse: boolean): void {
    ent.resolved = true;
    ent.sprite.setVisible(false);
    ent.pulseHalo?.setVisible(false);
    this.chain++;
    this.maxChain = Math.max(this.maxChain, this.chain);
    this.energy = Math.min(100, this.energy + (timedPulse ? 30 : 20));
    this.speed = Math.min(this.stage.maxSpeed + 70, this.speed + (timedPulse ? 120 : 75));
    const pts = timedPulse ? 350 : 220;
    this.stageScore += pts;

    sound.playSfx('synapse', { volume: 0.85 });
    this.spawnShockwave(this.playerScreenX + 16, this.playerY, 0xffd966, 118);
    this.spawnSparkBurst(this.playerScreenX + 16, this.playerY, 0xffe885, 22);
    this.spawnCallout(
      this.playerScreenX + 16,
      this.playerY - 40,
      timedPulse ? `EXCITATORY SURGE! +${pts}` : `SYNAPSE FIRED! +${pts}`,
      '#ffe680'
    );
  }

  private consumeShield(sx: number, sy: number): boolean {
    if (!this.shielded) return false;
    this.shielded = false;
    this.invulnTime = 0.55;
    sound.playSfx('blockBreak', { volume: 0.75, rate: 1.25 });
    this.spawnShockwave(sx, sy, 0x7ff8ff, 88);
    this.spawnCallout(sx, sy - 36, 'SHIELD ABSORBED!', '#7ff8ff');
    return true;
  }

  private applyMistakePenalty(label: string, burnAdd: number, energyLoss: number, causeBlock: boolean): void {
    this.chain = 0;
    this.speed = Math.max(140, this.speed * 0.52);
    this.burnDamage = Math.min(100, this.burnDamage + burnAdd);
    this.energy = Math.max(0, this.energy - energyLoss);
    this.invulnTime = 0.5;

    if (causeBlock) {
      this.blocked = true;
      this.blockTimer = 0;
      this.blockOverlay.setVisible(true);
    }

    sound.playSfx('hazard', { volume: 0.85 });
    this.cameras.main.shake(180, 0.009);
    this.playerSprite.setTint(0xff3b6b).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(150, () => {
      if (this.playerSprite && this.playerSprite.active) {
        this.playerSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    });
    this.spawnSparkBurst(this.playerScreenX, this.playerY, 0xff477e, 14);
    this.spawnCallout(this.playerScreenX, this.playerY - 40, label, '#ff6b9d');
  }

  private updateVisuals(dt: number, adrenalineActive: boolean): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Parallax scrolling proportional to conduction speed
    this.bgFar.tilePositionX += this.speed * dt * 0.16;
    this.bgMid.tilePositionX += this.speed * dt * 0.42;

    // Draw glowing cyan neural axon lanes with rushing current dashes
    this.axonGfx.clear();
    const dashOffset = (this.worldDist * 0.9) % 80;
    for (let i = 0; i < 3; i++) {
      const y = this.laneYs[i];
      const active = i === this.playerLane;
      this.axonGfx.lineStyle(active ? 5 : 2.5, active ? 0x2ef2ff : 0x105c94, active ? 0.55 : 0.32);
      this.axonGfx.beginPath();
      this.axonGfx.moveTo(0, y);
      this.axonGfx.lineTo(w, y);
      this.axonGfx.strokePath();

      // Animated electric flow pulses along axons
      this.axonGfx.lineStyle(active ? 2.5 : 1.5, active ? 0x9cfaff : 0x24a5e0, active ? 0.7 : 0.28);
      for (let x = -dashOffset; x < w + 80; x += 80) {
        this.axonGfx.beginPath();
        this.axonGfx.moveTo(x, y);
        this.axonGfx.lineTo(x + 28, y);
        this.axonGfx.strokePath();
      }
    }

    // Update player spark position & lingering lightning trail
    this.playerSprite.setPosition(this.playerScreenX, this.playerY);
    this.shieldRing.setPosition(this.playerScreenX, this.playerY).setVisible(this.shielded);
    if (this.shielded) {
      this.shieldRing.setScale(1 + Math.sin(this.simTime * 8) * 0.06);
    }
    this.blockOverlay.setPosition(this.playerScreenX, this.playerY).setVisible(this.blocked);

    // Adrenaline wave screen pulse
    this.adrenalineBorder.setVisible(adrenalineActive);
    if (adrenalineActive) {
      this.adrenalineBorder.setAlpha(0.35 + Math.sin(this.simTime * 10) * 0.25);
    }

    // Lingering jagged lightning trail behind the spark
    this.trail.push({ x: this.playerScreenX - 10, y: this.playerY, life: 0.32 });
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].x -= this.speed * dt;
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) {
        this.trail.splice(i, 1);
      }
    }

    this.trailGfx.clear();
    if (this.trail.length > 1) {
      for (let i = 1; i < this.trail.length; i++) {
        const p0 = this.trail[i - 1];
        const p1 = this.trail[i];
        const t = Phaser.Math.Clamp(p1.life / 0.32, 0, 1);
        const jitter = (1 - t) * 7 * Math.sin(this.simTime * 45 + i * 2.1);
        this.trailGfx.lineStyle(2 + t * 6, this.pulseWindow > 0 ? 0xffe680 : 0x2ef2ff, t * 0.8);
        this.trailGfx.beginPath();
        this.trailGfx.moveTo(p0.x, p0.y + jitter);
        this.trailGfx.lineTo(p1.x, p1.y);
        this.trailGfx.strokePath();

        this.trailGfx.lineStyle(1 + t * 2.5, 0xffffff, t * 0.9);
        this.trailGfx.beginPath();
        this.trailGfx.moveTo(p0.x, p0.y + jitter * 0.4);
        this.trailGfx.lineTo(p1.x, p1.y);
        this.trailGfx.strokePath();
      }
    }

    // Terminal finish gate position
    const termX = this.playerScreenX + (this.stage.length - this.worldDist);
    this.terminalGate.setPosition(termX, h * 0.5).setVisible(termX < w + 160 && termX > -120);

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const p = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.arc.setScale(0.2 + p * (sw.maxR / 24)).setAlpha(1 - p);
      if (sw.life <= 0) {
        sw.arc.destroy();
        this.shockwaves.splice(i, 1);
      }
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= dt;
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.max(0, c.life / c.maxLife));
      if (c.life <= 0) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }

    // Update HUD readouts
    const prog = Phaser.Math.Clamp(this.worldDist / this.stage.length, 0, 1);
    this.progressFill.width = Math.max(4, this.progressBarW * prog);

    const burnRatio = Phaser.Math.Clamp(this.burnDamage / 100, 0, 1);
    this.burnFill.width = Math.max(2, this.burnBarW * burnRatio);
    this.burnFill.setFillStyle(burnRatio > 0.7 ? 0xff2e4d : burnRatio > 0.4 ? 0xff7b33 : 0xffb347, 1);
    this.burnPctText.setText(`${Math.round(this.burnDamage)}%`);
    this.timerText.setText(`${String(Math.round(this.reactionMs)).padStart(3, '0')} ms`);

    const energyRatio = Phaser.Math.Clamp(this.energy / 100, 0, 1);
    this.energyFill.width = Math.max(2, this.energyBarW * energyRatio);
    this.energyFill.setFillStyle(energyRatio < 0.25 ? 0xff4d6d : 0x2ef2ff, 1);

    if (this.blocked) {
      this.statusBadgeText.setText('BLOCKED! TAP PULSE').setColor('#ff6b9d');
    } else if (adrenalineActive) {
      this.statusBadgeText.setText(`ADRENALINE ${this.adrenalineTime.toFixed(1)}s`).setColor('#ff85ea');
    } else if (this.shielded) {
      this.statusBadgeText.setText('MYELIN SHIELD ON').setColor('#7ff8ff');
    } else if (this.neurotoxinSlow > 0) {
      this.statusBadgeText.setText('TOXIN DRAG! PULSE!').setColor('#59ff9e');
    } else {
      this.statusBadgeText.setText('SALTATORY READY').setColor('#ffe680');
    }

    const conductionMs = Math.round(this.speed * 0.22);
    this.speedText.setText(`${conductionMs} m/s`);
    this.chainText.setText(`CHAIN x${this.chain}`);
    this.scoreText.setText(`SCORE ${this.totalScore + this.stageScore}`);
  }

  private spawnSparkBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.image(x, y, 'pt_spark').setDepth(11).setTint(color).setScale(0.28 + Math.random() * 0.28);
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 190;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * spd * 0.35,
        y: y + Math.sin(ang) * spd * 0.35,
        alpha: 0,
        scale: 0.04,
        duration: 240 + Math.random() * 180,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnShockwave(x: number, y: number, color: number, maxR: number): void {
    const arc = this.add.circle(x, y, 24, color, 0.14).setStrokeStyle(3.5, color, 1).setDepth(10);
    this.shockwaves.push({ arc, maxR, life: 0.36, maxLife: 0.36 });
  }

  private spawnCallout(x: number, y: number, msg: string, color: string): void {
    const text = this.add
      .text(x, y, msg, {
        fontFamily: 'ChakraPetch',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#040a1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(18);
    this.callouts.push({ text, vy: -52, life: 0.78, maxLife: 0.78 });
  }

  private triggerStageComplete(): void {
    const burnBonus = Math.round((100 - this.burnDamage) * 10);
    this.stageScore += burnBonus;
    this.totalScore += this.stageScore;

    const isFinal = this.stageIndex >= STAGES.length - 1;
    this.screenState = isFinal ? 'victory' : 'stageclear';
    sound.playSfx('victory', { volume: 0.85 });
    this.spawnShockwave(this.playerScreenX, this.playerY, 0xffe680, 160);
    this.syncWindowHandle();

    this.showEndModal(
      isFinal ? 'HAND PULLED AWAY!' : `${this.stage.name} COMPLETE!`,
      isFinal
        ? 'Spinal Reflex Arc fired in milliseconds—brain detour bypassed, hand saved!'
        : `Signal relayed cleanly! Next: ${STAGES[this.stageIndex + 1].name}`,
      isFinal ? 'PLAY AGAIN' : 'NEXT NEURON',
      () => {
        if (isFinal) {
          this.scene.restart({ stageIndex: 0, totalScore: 0 });
        } else {
          this.advanceToNextStage();
        }
      },
      0x2ef2ff
    );
  }

  private triggerGameOver(reason: string): void {
    this.screenState = 'gameover';
    this.gameOverReason = reason;
    sound.playSfx('burnAlert', { volume: 0.85 });
    this.cameras.main.shake(260, 0.012);
    this.syncWindowHandle();

    this.showEndModal(
      'REFLEX FAILED!',
      this.gameOverReason,
      'RETRY STAGE',
      () => {
        this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
      },
      0xff4d6d
    );
  }

  private advanceToNextStage(): void {
    const nextIdx = Math.min(STAGES.length - 1, this.stageIndex + 1);
    this.scene.restart({ stageIndex: nextIdx, totalScore: this.totalScore });
  }

  private showEndModal(
    titleStr: string,
    descStr: string,
    btnStr: string,
    onAction: () => void,
    accentColor: number
  ): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480;

    this.modalContainer.removeAll(true).setVisible(true);
    const dim = this.add.rectangle(w / 2, h / 2, w, h, 0x030816, 0.72).setInteractive();

    const cardW = Math.min(w - 36, 480);
    const cardH = compact ? 250 : 300;
    const card = this.add
      .rectangle(w / 2, h / 2, cardW, cardH, 0x07152e, 0.96)
      .setStrokeStyle(2.5, accentColor, 0.95);

    const title = this.add
      .text(w / 2, h / 2 - cardH * 0.34, titleStr, {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '24px' : '30px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#040a1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(w / 2, h / 2 - cardH * 0.14, descStr, {
        fontFamily: 'ChakraPetch',
        fontSize: compact ? '13px' : '15px',
        color: '#cceeff',
        align: 'center',
        wordWrap: { width: cardW - 36 },
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        w / 2,
        h / 2 + cardH * 0.08,
        `REACTION: ${Math.round(this.reactionMs)} ms   •   BURN: ${Math.round(this.burnDamage)}%\nMAX CHAIN: x${this.maxChain}   •   SCORE: ${this.totalScore + (this.screenState === 'gameover' ? this.stageScore : 0)}`,
        {
          fontFamily: 'ChakraPetch',
          fontSize: compact ? '14px' : '16px',
          fontStyle: 'bold',
          color: '#ffe680',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5);

    const btnW = 210;
    const btnH = 48;
    const btnY = h / 2 + cardH * 0.33;
    const btnBg = this.add
      .rectangle(w / 2, btnY, btnW, btnH, 0x0d3666, 1)
      .setStrokeStyle(2.5, accentColor, 1)
      .setInteractive({ useHandCursor: true });
    const btnTxt = this.add
      .text(w / 2, btnY, btnStr, {
        fontFamily: 'ChakraPetch',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    btnBg.on('pointerdown', () => onAction());

    this.modalContainer.add([dim, card, title, desc, stats, btnBg, btnTxt]);
    this.modalContainer.setScrollFactor(0, 0, true);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;
    const h = gameSize.height;
    this.computeLayoutMetrics(w, h);
    this.playerY = this.laneYs[this.playerLane];

    this.bgFar?.setPosition(w / 2, h / 2).setSize(w, h);
    this.bgMid?.setPosition(w / 2, h / 2).setSize(w, h);
    this.adrenalineBorder?.setPosition(w / 2, h / 2).setSize(w - 8, h - 8);
    this.playerSprite?.setScale(this.getPlayerScale());

    for (const ent of this.entities) {
      ent.sprite.setScale(this.getEntityScale(ent.spec.kind));
    }

    this.buildHUD(w, h);
    if (this.modalContainer.visible) {
      // Rebuild modal centered on new viewport
      if (this.screenState === 'gameover') {
        this.showEndModal('REFLEX FAILED!', this.gameOverReason, 'RETRY STAGE', () => {
          this.scene.restart({ stageIndex: this.stageIndex, totalScore: this.totalScore });
        }, 0xff4d6d);
      } else if (this.screenState === 'stageclear' || this.screenState === 'victory') {
        const isFinal = this.screenState === 'victory';
        this.showEndModal(
          isFinal ? 'HAND PULLED AWAY!' : `${this.stage.name} COMPLETE!`,
          isFinal
            ? 'Spinal Reflex Arc fired in milliseconds—brain detour bypassed, hand saved!'
            : `Signal relayed cleanly! Next: ${STAGES[Math.min(STAGES.length - 1, this.stageIndex + 1)].name}`,
          isFinal ? 'PLAY AGAIN' : 'NEXT NEURON',
          () => {
            if (isFinal) this.scene.restart({ stageIndex: 0, totalScore: 0 });
            else this.advanceToNextStage();
          },
          0x2ef2ff
        );
      }
    }
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.screenState,
      score: this.totalScore + this.stageScore,
      lives: this.screenState === 'gameover' ? 0 : 1,
      stage: this.stageIndex,
      stageName: this.stage.name,
      burnDamage: Math.round(this.burnDamage * 10) / 10,
      reactionMs: Math.round(this.reactionMs),
      energy: Math.round(this.energy * 10) / 10,
      speed: Math.round(this.speed),
      chain: this.chain,
      blocked: this.blocked,
      shielded: this.shielded,
      adrenalineTime: Math.round(this.adrenalineTime * 10) / 10,
      player: {
        x: Math.round(this.worldDist),
        y: Math.round(this.playerY),
        lane: this.playerLane,
      },
    };
  }
}

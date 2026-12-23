import Phaser from 'phaser';
import { sound } from '../audio';
import { STAGES } from '../levels';

export class TitleScene extends Phaser.Scene {
  private bgFar!: Phaser.GameObjects.TileSprite;
  private bgMid!: Phaser.GameObjects.TileSprite;
  private axonGfx!: Phaser.GameObjects.Graphics;
  private demoSpark!: Phaser.GameObjects.Sprite;
  private demoVesicles: Phaser.GameObjects.Image[] = [];
  private uiContainer!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;
  private starting = false;
  private scrollPhase = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.scrollPhase = 0;
    this.demoVesicles = [];
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Live animated neural backdrop
    this.bgFar = this.add.tileSprite(w / 2, h / 2, w, h, 'neural_bg').setDepth(0);
    this.bgMid = this.add.tileSprite(w / 2, h / 2, w, h, 'neural_mid').setDepth(1).setAlpha(0.75);
    this.axonGfx = this.add.graphics().setDepth(2);

    // Floating golden vesicles drifting in the live scene
    for (let i = 0; i < 4; i++) {
      const v = this.add
        .image((w / 4) * i + 120, h * (0.28 + (i % 2) * 0.44), 'synapse_gold')
        .setDepth(3)
        .setScale(0.24)
        .setAlpha(0.78);
      this.demoVesicles.push(v);
    }

    // Animated bio-electric signal spark cruising across the central axon
    this.demoSpark = this.add
      .sprite(w * 0.22, h * 0.5, 'spark_player_anim')
      .setDepth(4)
      .setOrigin(0.54, 0.56)
      .setScale(0.32);
    this.demoSpark.play('spark_zip');

    this.uiContainer = this.add.container(0, 0).setDepth(10);
    this.buildUI(w, h);

    // Register global state for playtesting
    if (window.game) {
      window.game.state = {
        screen: 'title',
        score: 0,
        lives: 1,
        stage: 0,
        stageName: STAGES[0].name,
        burnDamage: 0,
        reactionMs: 0,
        energy: 100,
        speed: 0,
        chain: 0,
        blocked: false,
        shielded: false,
        adrenalineTime: 0,
        player: { x: this.demoSpark.x, y: this.demoSpark.y, lane: 1 },
      };
      window.game.sim = (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepDemo(1 / 60);
        }
      };
      window.game.startStage = (stageIndex: number) => {
        this.launchStage(stageIndex);
      };
    }

    // Keyboard quick-start
    this.input.keyboard?.on('keydown-SPACE', () => this.launchStage(0));
    this.input.keyboard?.on('keydown-ENTER', () => this.launchStage(0));
    this.input.keyboard?.on('keydown-M', () => this.handleMuteToggle());

    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  private buildUI(w: number, h: number): void {
    this.uiContainer.removeAll(true);

    const isCompact = w < 900 || h < 480;
    const isTouch =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;

    // Subtle dark readability vignette behind title
    const vignette = this.add
      .rectangle(w / 2, h / 2, w, h, 0x030816, 0.42)
      .setOrigin(0.5);
    this.uiContainer.add(vignette);

    // Top-right Mute Button (>= 44x44)
    const muteBtnW = 92;
    const muteBtnH = 44;
    const muteX = w - 16 - muteBtnW / 2;
    const muteY = 16 + muteBtnH / 2;
    const muteBg = this.add
      .rectangle(muteX, muteY, muteBtnW, muteBtnH, 0x071733, 0.88)
      .setStrokeStyle(2, 0x1fd8ff, 0.8)
      .setInteractive({ useHandCursor: true });
    this.muteLabel = this.add
      .text(muteX, muteY, sound.isMuted() ? 'AUDIO: OFF' : 'AUDIO: ON', {
        fontFamily: 'ChakraPetch',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#8ff6ff',
      })
      .setOrigin(0.5);
    muteBg.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.handleMuteToggle();
    });
    this.uiContainer.add([muteBg, this.muteLabel]);

    // Central title layout
    const centerY = h * 0.48;
    const titleSize = isCompact ? 38 : 60;
    const subSize = isCompact ? 14 : 18;

    const badge = this.add
      .text(w / 2, centerY - (isCompact ? 96 : 140), 'SPINAL REFLEX ARC  •  NERVOUS SYSTEM', {
        fontFamily: 'ChakraPetch',
        fontSize: isCompact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffd966',
        letterSpacing: 2,
        stroke: '#040a1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const title = this.add
      .text(w / 2, centerY - (isCompact ? 58 : 88), 'SYNAPTIC SURGE', {
        fontFamily: 'ChakraPetch',
        fontSize: `${titleSize}px`,
        fontStyle: 'bold',
        color: '#eafcff',
        stroke: '#00a8e8',
        strokeThickness: isCompact ? 5 : 7,
      })
      .setOrigin(0.5);
    title.setShadow(0, 4, '#00385e', 14, true, true);

    const subtitle = this.add
      .text(
        w / 2,
        centerY - (isCompact ? 16 : 26),
        'Race across myelinated axons to pull a hand off a hot stove in milliseconds!',
        {
          fontFamily: 'ChakraPetch',
          fontSize: `${subSize}px`,
          color: '#cdeeff',
          align: 'center',
          wordWrap: { width: Math.min(w - 48, 720) },
          stroke: '#030917',
          strokeThickness: 3,
        }
      )
      .setOrigin(0.5);

    // Primary Start CTA button (large, unmistakable, tactile)
    const btnW = isCompact ? 248 : 290;
    const btnH = isCompact ? 52 : 60;
    const btnY = centerY + (isCompact ? 42 : 52);

    const btnGlow = this.add
      .rectangle(w / 2, btnY, btnW + 10, btnH + 10, 0x00e5ff, 0.22)
      .setOrigin(0.5);
    const btnBg = this.add
      .rectangle(w / 2, btnY, btnW, btnH, 0x0a294d, 0.96)
      .setStrokeStyle(3, 0x2ef2ff, 1)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    const btnText = this.add
      .text(w / 2, btnY, 'INITIATE REFLEX', {
        fontFamily: 'ChakraPetch',
        fontSize: isCompact ? '21px' : '25px',
        fontStyle: 'bold',
        color: '#ffffff',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: btnGlow,
      alpha: { from: 0.16, to: 0.42 },
      scaleX: { from: 1, to: 1.03 },
      scaleY: { from: 1, to: 1.08 },
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    btnBg.on('pointerover', () => {
      btnBg.setFillStyle(0x11457a, 1);
      btnBg.setStrokeStyle(3, 0xffd966, 1);
    });
    btnBg.on('pointerout', () => {
      btnBg.setFillStyle(0x0a294d, 0.96);
      btnBg.setStrokeStyle(3, 0x2ef2ff, 1);
    });
    btnBg.on('pointerdown', () => {
      this.launchStage(0);
    });

    // Concise control hint plate below CTA
    const controlsCopy = isTouch
      ? 'SWIPE UP/DOWN or TAP LANES to switch axons  •  TAP PULSE on Myelin Nodes & Gold Synapses'
      : 'UP / DOWN (or W / S) to leap axons  •  SPACE / CLICK to Pulse Myelin Nodes, Release Gold Synapses & Dash';

    const hintY = btnY + (isCompact ? 56 : 72);
    const hintPlateW = Math.min(w - 32, isCompact ? 680 : 780);
    const hintPlateH = isCompact ? 48 : 54;
    const hintBg = this.add
      .rectangle(w / 2, hintY, hintPlateW, hintPlateH, 0x061229, 0.82)
      .setStrokeStyle(1.5, 0x1a6a9c, 0.85)
      .setOrigin(0.5);
    const hintText = this.add
      .text(w / 2, hintY, controlsCopy, {
        fontFamily: 'ChakraPetch',
        fontSize: isCompact ? '13px' : '15px',
        color: '#b6ebff',
        align: 'center',
        wordWrap: { width: hintPlateW - 24 },
      })
      .setOrigin(0.5);

    // Compact legend strip at bottom
    const legendY = Math.min(h - 26, hintY + (isCompact ? 42 : 52));
    const legendText = this.add
      .text(
        w / 2,
        legendY,
        'CYAN MYELIN: Speed Boost   •   GOLD SYNAPSE: Excitatory Surge   •   CRIMSON / HAZARDS: Dodge or Pulse!',
        {
          fontFamily: 'ChakraPetch',
          fontSize: isCompact ? '12px' : '13px',
          fontStyle: 'bold',
          color: '#ffd966',
          stroke: '#030814',
          strokeThickness: 3,
        }
      )
      .setOrigin(0.5);

    this.uiContainer.add([
      badge,
      title,
      subtitle,
      btnGlow,
      btnBg,
      btnText,
      hintBg,
      hintText,
      legendText,
    ]);
  }

  private handleMuteToggle(): void {
    const muted = sound.toggleMute();
    if (this.muteLabel) {
      this.muteLabel.setText(muted ? 'AUDIO: OFF' : 'AUDIO: ON');
    }
  }

  private launchStage(stageIndex: number): void {
    if (this.starting) return;
    this.starting = true;
    sound.unlockAndPlayBgm();
    sound.playSfx('pulse', { volume: 0.8 });
    this.scene.start('GameScene', { stageIndex, totalScore: 0 });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;
    const h = gameSize.height;
    if (this.bgFar) {
      this.bgFar.setPosition(w / 2, h / 2).setSize(w, h);
    }
    if (this.bgMid) {
      this.bgMid.setPosition(w / 2, h / 2).setSize(w, h);
    }
    this.buildUI(w, h);
  }

  public update(_time: number, delta: number): void {
    this.stepDemo(Math.min(delta, 50) / 1000);
  }

  private stepDemo(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.scrollPhase += dt;

    if (this.bgFar) this.bgFar.tilePositionX += dt * 42;
    if (this.bgMid) this.bgMid.tilePositionX += dt * 95;

    // Draw subtle glowing horizontal axon lines across background
    if (this.axonGfx) {
      this.axonGfx.clear();
      const ys = [h * 0.3, h * 0.5, h * 0.7];
      for (const y of ys) {
        this.axonGfx.lineStyle(2, 0x0ec5ff, 0.22);
        this.axonGfx.beginPath();
        this.axonGfx.moveTo(0, y);
        this.axonGfx.lineTo(w, y);
        this.axonGfx.strokePath();
      }
    }

    if (this.demoSpark) {
      this.demoSpark.x += dt * 210;
      if (this.demoSpark.x > w + 90) this.demoSpark.x = -90;
      this.demoSpark.y = h * 0.5 + Math.sin(this.scrollPhase * 4.2) * 14;
    }

    for (let i = 0; i < this.demoVesicles.length; i++) {
      const v = this.demoVesicles[i];
      v.x -= dt * 55;
      if (v.x < -60) v.x = w + 60;
      v.y += Math.sin(this.scrollPhase * 2.2 + i) * dt * 16;
    }
  }
}

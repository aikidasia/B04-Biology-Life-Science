import Phaser from 'phaser';
import { LabAudio } from '../audio';
import { vibratePulse } from '../platform';
import { AnatomicalRenderer } from '../sim/anatomicalRenderer';
import { BALL_RADIUS, BiomechanicalSim, GOAL_TOP_Y, GOAL_X, GROUND_Y } from '../sim/biomechanics';
import { ChallengeId, SimEvent } from '../types';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class LabScene extends Phaser.Scene {
  public sim!: BiomechanicalSim;
  public audio!: LabAudio;
  public onHudSync?: () => void;

  private bgImage!: Phaser.GameObjects.Image;
  private anatomy!: AnatomicalRenderer;
  private plateLeft!: Phaser.GameObjects.Image;
  private plateRight!: Phaser.GameObjects.Image;
  private ballSprite!: Phaser.GameObjects.Image;
  private goalSprite!: Phaser.GameObjects.Image;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private sparks: SparkParticle[] = [];
  private stageCx = 640;
  private stageCy = 300;
  private stageScale = 1;

  private keysHeld = {
    q: false,
    a: false,
    w: false,
    s: false,
  };
  private prevGamepadBtns = {
    lb: false,
    lt: false,
    rb: false,
    rt: false,
  };
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyDownHandler?: (e: KeyboardEvent) => void;
  private keyUpHandler?: (e: KeyboardEvent) => void;
  private uiSyncAccum = 0;

  constructor() {
    super('LabScene');
  }

  public init(data?: { sim?: BiomechanicalSim; audio?: LabAudio; onHudSync?: () => void }): void {
    if (data?.sim) this.sim = data.sim;
    if (data?.audio) this.audio = data.audio;
    if (data?.onHudSync) this.onHudSync = data.onHudSync;
    if (!this.sim) this.sim = new BiomechanicalSim();
    if (!this.audio) this.audio = new LabAudio();
    this.sparks = [];
    this.keysHeld = { q: false, a: false, w: false, s: false };
    this.uiSyncAccum = 0;
  }

  public preload(): void {
    if (!this.textures.exists('lab_bg')) {
      this.load.image('lab_bg', 'assets/backgrounds/lab_blueprint.png');
    }
    if (!this.textures.exists('barbell_plate')) {
      this.load.image('barbell_plate', 'assets/sprites/barbell_plate.png');
    }
    if (!this.textures.exists('soccer_ball')) {
      this.load.image('soccer_ball', 'assets/sprites/soccer_ball.png');
    }
    if (!this.textures.exists('goal_net')) {
      this.load.image('goal_net', 'assets/sprites/goal_net.png');
    }
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'lab_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Raster props layered with anatomical graphics
    this.plateLeft = this.add.image(0, 0, 'barbell_plate').setDepth(24).setVisible(false);
    this.plateRight = this.add.image(0, 0, 'barbell_plate').setDepth(24).setVisible(false);
    this.goalSprite = this.add.image(0, 0, 'goal_net').setOrigin(0.08, 1.0).setDepth(18).setVisible(false);
    this.ballSprite = this.add.image(0, 0, 'soccer_ball').setDepth(25).setVisible(false);

    this.anatomy = new AnatomicalRenderer(this);
    this.fxGfx = this.add.graphics().setDepth(35);

    this.updateLayout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.updateLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.keyDownHandler = (e: KeyboardEvent) => this.handleKey(e, true);
    this.keyUpHandler = (e: KeyboardEvent) => this.handleKey(e, false);
    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.keyDownHandler) window.removeEventListener('keydown', this.keyDownHandler);
      if (this.keyUpHandler) window.removeEventListener('keyup', this.keyUpHandler);
    });
  }

  private handleKey(e: KeyboardEvent, down: boolean): void {
    if (this.sim.demoMode) return;
    const k = e.key.toLowerCase();
    if (k === 'q' || k === 'a' || k === 'w' || k === 's') {
      if (down) this.audio.unlock();
      if (this.sim.mode !== 'manual') return;
      this.keysHeld[k] = down;
      if (k === 'q') this.sim.setManualInput(0, 'flex', down);
      if (k === 'a') this.sim.setManualInput(0, 'ext', down);
      if (k === 'w') this.sim.setManualInput(1, 'flex', down);
      if (k === 's') this.sim.setManualInput(1, 'ext', down);
    } else if (down && k === '1') {
      this.switchChallenge('weight');
    } else if (down && k === '2') {
      this.switchChallenge('soccer');
    } else if (down && k === '3') {
      this.switchChallenge('ladder');
    } else if (down && k === 'r') {
      this.sim.setupChallenge(this.sim.challenge);
      this.audio.play('ui_click', 0.6);
      this.onHudSync?.();
    } else if (down && k === ' ' && this.sim.mode === 'sequence') {
      e.preventDefault();
      if (this.sim.seqRunning) this.sim.stopSequence();
      else this.sim.startSequence();
      this.audio.play('ui_click', 0.6);
      this.onHudSync?.();
    }
  }

  public switchChallenge(id: ChallengeId): void {
    this.sim.setupChallenge(id);
    this.audio.play('ui_click', 0.65);
    this.onHudSync?.();
  }

  private updateLayout(width: number, height: number): void {
    if (!this.bgImage) return;
    // Cover background cleanly
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Reserve vertical space for top HUD and bottom console so GROUND_Y sits cleanly above the console
    const topReserve = this.sim.demoMode ? 24 : height < 520 ? 48 : 64;
    const bottomReserve = this.sim.demoMode ? 28 : height < 520 ? 168 : 212;
    const availH = Math.max(160, height - topReserve - bottomReserve);
    const availW = Math.max(320, width - 32);

    // Virtual stage spans x: [-380..420] (800px), y: [-200..210] (410px)
    this.stageScale = Math.min(availW / 820, availH / 410, 1.25);
    this.stageCx = this.sim.demoMode ? width * 0.72 : width * 0.5;
    this.stageCy = topReserve + availH * 0.5;
  }

  public stepFixed(dt: number): void {
    this.pollHardwareGamepad();
    this.sim.step(dt);
    this.processEvents(this.sim.drainEvents());
    this.updateSparks(dt);
  }

  private pollHardwareGamepad(): void {
    if (this.sim.demoMode || this.sim.mode !== 'manual') return;
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const pads = navigator.getGamepads();
    const gp = pads && pads[0];
    if (!gp) return;

    const lb = Boolean(gp.buttons[4]?.pressed);
    const lt = Boolean(gp.buttons[6]?.pressed || (gp.buttons[6]?.value ?? 0) > 0.35);
    const rb = Boolean(gp.buttons[5]?.pressed);
    const rt = Boolean(gp.buttons[7]?.pressed || (gp.buttons[7]?.value ?? 0) > 0.35);

    if (lb !== this.prevGamepadBtns.lb) {
      this.prevGamepadBtns.lb = lb;
      this.sim.setManualInput(0, 'flex', lb || this.keysHeld.q);
    }
    if (lt !== this.prevGamepadBtns.lt) {
      this.prevGamepadBtns.lt = lt;
      this.sim.setManualInput(0, 'ext', lt || this.keysHeld.a);
    }
    if (rb !== this.prevGamepadBtns.rb) {
      this.prevGamepadBtns.rb = rb;
      this.sim.setManualInput(1, 'flex', rb || this.keysHeld.w);
    }
    if (rt !== this.prevGamepadBtns.rt) {
      this.prevGamepadBtns.rt = rt;
      this.sim.setManualInput(1, 'ext', rt || this.keysHeld.s);
    }
  }

  private processEvents(events: SimEvent[]): void {
    for (const ev of events) {
      switch (ev.type) {
        case 'joint_snap':
          this.audio.play('joint_snap', 0.9, 250);
          vibratePulse(45);
          this.cameras.main.shake(220, 0.008);
          this.spawnSparks(this.sim.getGeometry().jointX, this.sim.getGeometry().jointY, 0xff2a4b, 18);
          break;
        case 'floppy_drop':
          this.audio.play('strain_warn', 0.85, 350);
          vibratePulse(25);
          break;
        case 'vibration_strain':
          this.audio.play('strain_warn', 0.55, 500);
          break;
        case 'fatigue_warn':
          this.audio.play('strain_warn', 0.45, 900);
          break;
        case 'barbell_clank':
          this.audio.play('barbell_clank', 0.85, 220);
          vibratePulse(20);
          break;
        case 'soccer_kick':
          this.audio.play('soccer_kick', 0.9, 120);
          vibratePulse(20);
          if (ev.x !== undefined && ev.y !== undefined) {
            this.spawnSparks(ev.x, ev.y, 0x38bdf8, 12);
          }
          break;
        case 'goal_scored':
          this.audio.play('success_chime', 0.9, 300);
          vibratePulse(30);
          if (ev.x !== undefined && ev.y !== undefined) {
            this.spawnSparks(ev.x, ev.y, 0x10b981, 24);
          }
          break;
        case 'rung_grab':
          this.audio.play('rung_grab', 0.75, 140);
          if (ev.x !== undefined && ev.y !== undefined) {
            this.spawnSparks(ev.x, ev.y, 0x38bdf8, 8);
          }
          break;
        case 'challenge_complete':
          this.audio.play('success_chime', 0.9, 300);
          vibratePulse(30);
          if (ev.x !== undefined && ev.y !== undefined) {
            this.spawnSparks(ev.x, ev.y, 0x10b981, 24);
          }
          break;
        case 'joint_click':
          this.audio.play('joint_click', 0.55, 160);
          break;
      }
    }
  }

  private spawnSparks(wx: number, wy: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      this.sparks.push({
        x: wx,
        y: wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.updateLayout(this.scale.width, this.scale.height);
    this.stepFixed(dt);

    // Update continuous muscle tension hum
    const totalAct =
      (this.sim.pair0.flexor.activation +
        this.sim.pair0.extensor.activation +
        this.sim.pair1.flexor.activation +
        this.sim.pair1.extensor.activation) *
      0.5;
    const maxStrain = Math.max(this.sim.pair0.vibrationStrain, this.sim.pair1.vibrationStrain);
    this.audio.updateTensionHum(this.sim.demoMode ? 0 : totalAct, maxStrain);

    // Render anatomical schematic bones, muscles, arcs
    this.anatomy.render(this.sim, this.stageCx, this.stageCy, this.stageScale);
    this.syncRasterProps();
    this.renderSparks();

    // Throttle DOM HUD updates to ~20Hz for smooth zero-jank UI
    this.uiSyncAccum += dt;
    if (this.uiSyncAccum >= 0.05) {
      this.uiSyncAccum = 0;
      this.onHudSync?.();
    }
  }

  private syncRasterProps(): void {
    const cx = this.stageCx;
    const cy = this.stageCy;
    const sc = this.stageScale;

    if (this.sim.challenge === 'weight') {
      const g = this.sim.getGeometry();
      const barX = g.tipX;
      const barY = this.sim.weight.barbellDropped ? this.sim.weight.droppedY : g.tipY;
      const sway = this.sim.weight.barbellDropped ? 0 : this.sim.weight.barbellSway;
      const plateOffset = 46;
      const plateScale = (this.sim.weight.weightKg === 20 ? 0.24 : this.sim.weight.weightKg === 45 ? 0.31 : 0.39) * sc;

      const lx = barX - Math.cos(sway) * plateOffset;
      const ly = barY - Math.sin(sway) * plateOffset;
      const rx = barX + Math.cos(sway) * plateOffset;
      const ry = barY + Math.sin(sway) * plateOffset;

      this.plateLeft.setVisible(true).setPosition(cx + lx * sc, cy + ly * sc).setScale(plateScale).setRotation(sway);
      this.plateRight.setVisible(true).setPosition(cx + rx * sc, cy + ry * sc).setScale(plateScale).setRotation(sway);
      this.ballSprite.setVisible(false);
      this.goalSprite.setVisible(false);
    } else if (this.sim.challenge === 'soccer') {
      this.plateLeft.setVisible(false);
      this.plateRight.setVisible(false);

      const ballScale = ((BALL_RADIUS * 2) / 248) * sc;
      this.ballSprite
        .setVisible(true)
        .setPosition(cx + this.sim.soccer.ballX * sc, cy + this.sim.soccer.ballY * sc)
        .setScale(ballScale)
        .setRotation(this.sim.soccer.ballAngle);

      // Goal net (opaque body is 360px tall inside 512px texture, bottom-anchored)
      const goalH = GROUND_Y - GOAL_TOP_Y;
      const goalScale = (goalH / 360) * sc;
      const ripple = this.sim.soccer.netRipple > 0 ? Math.sin(this.sim.time * 42) * this.sim.soccer.netRipple * 0.045 : 0;
      this.goalSprite
        .setVisible(true)
        .setPosition(cx + GOAL_X * sc, cy + GROUND_Y * sc)
        .setScale(goalScale * (1 + ripple), goalScale);
    } else {
      this.plateLeft.setVisible(false);
      this.plateRight.setVisible(false);
      this.ballSprite.setVisible(false);
      this.goalSprite.setVisible(false);
    }
  }

  private renderSparks(): void {
    this.fxGfx.clear();
    if (this.sparks.length === 0) return;
    this.fxGfx.setPosition(this.stageCx, this.stageCy);
    this.fxGfx.setScale(this.stageScale);
    for (const p of this.sparks) {
      const alpha = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(p.x, p.y, p.size * alpha);
    }
  }
}

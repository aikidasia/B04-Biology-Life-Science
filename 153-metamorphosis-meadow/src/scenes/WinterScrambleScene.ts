import Phaser from 'phaser';
import { meadowAudio } from '../audio';
import { SpeciesId } from '../types';

export interface WinterScrambleData {
  speciesId: SpeciesId;
  adultsCompleted: number;
  baseScore: number;
  completedEarly: boolean;
  onFinish: (bonusScore: number, reachedSanctuary: boolean) => void;
}

interface FrostHazard {
  sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
  x: number;
  y: number;
  vx: number;
  vy: number;
  isSunbeam: boolean;
  radius: number;
}

export class WinterScrambleScene extends Phaser.Scene {
  private initData!: WinterScrambleData;
  private bgTile!: Phaser.GameObjects.TileSprite;
  private player!: Phaser.GameObjects.Image;
  private hazards: FrostHazard[] = [];
  private elapsed = 0;
  private readonly duration = 12; // concise, breezy 12-second frost scramble to sanctuary
  private bonusScore = 0;
  private targetY = 360;
  private pointerActive = false;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { W: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key };
  private spawnTimer = 0.6;
  private invulnTimer = 0;
  private finished = false;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'WinterScrambleScene' });
  }

  public init(data: WinterScrambleData): void {
    this.initData = data;
    this.elapsed = 0;
    this.bonusScore = 0;
    this.hazards = [];
    this.spawnTimer = 0.6;
    this.invulnTimer = 0;
    this.finished = false;
    this.pointerActive = false;
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(w / 2, h / 2, w, h, 'frost_scramble').setDepth(0);
    const scaleY = h / 1024;
    this.bgTile.setTileScale(scaleY, scaleY);

    const spriteKey =
      this.initData.speciesId === 'monarch'
        ? 'monarch_adult'
        : this.initData.speciesId === 'dragonfly'
          ? 'dragonfly_adult'
          : this.initData.speciesId === 'grasshopper'
            ? 'grasshopper_adult'
            : 'frog_adult';

    this.targetY = h * 0.52;
    this.player = this.add.image(w * 0.2, this.targetY, spriteKey).setScale(0.32).setDepth(10);
    if (spriteKey === 'monarch_adult') {
      this.player.setRotation(Math.PI / 2);
    }

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      };
    }

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.pointerActive = true;
      this.targetY = p.y;
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.pointerActive) this.targetY = p.y;
    });
    this.input.on('pointerup', () => {
      this.pointerActive = false;
    });

    this.resizeHandler = () => {
      const nw = this.scale.width;
      const nh = this.scale.height;
      this.bgTile.setPosition(nw / 2, nh / 2).setSize(nw, nh);
      const sy = nh / 1024;
      this.bgTile.setTileScale(sy, sy);
      this.player.x = nw * 0.2;
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.finished) return;
    const w = this.scale.width;
    const h = this.scale.height;

    this.elapsed += dt;
    this.bgTile.tilePositionX += 240 * dt;

    let dy = 0;
    if (this.cursors?.up?.isDown || this.wasd?.W?.isDown) dy -= 1;
    if (this.cursors?.down?.isDown || this.wasd?.S?.isDown) dy += 1;

    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (pad && Math.abs(pad.axes[1] ?? 0) > 0.2) {
        dy += pad.axes[1];
        break;
      }
    }

    if (Math.abs(dy) > 0.05) {
      this.targetY = Phaser.Math.Clamp(this.player.y + dy * 340 * dt, 90, h - 80);
    }
    this.player.y = Phaser.Math.Linear(this.player.y, Phaser.Math.Clamp(this.targetY, 90, h - 80), Math.min(1, dt * 10));

    if (this.invulnTimer > 0) {
      this.invulnTimer -= dt;
      this.player.setAlpha(Math.sin(this.time.now * 0.03) > 0 ? 0.5 : 1);
    } else {
      this.player.setAlpha(1);
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.72;
      const isSunbeam = Math.random() < 0.45;
      const y = Phaser.Math.Between(110, Math.max(150, h - 100));
      if (isSunbeam) {
        const orb = this.add.circle(w + 40, y, 20, 0xffe066, 0.85).setDepth(8);
        orb.setStrokeStyle(3, 0xfff8d6, 0.95);
        this.hazards.push({ sprite: orb, x: w + 40, y, vx: -280, vy: 0, isSunbeam: true, radius: 24 });
      } else {
        const frog = this.add.image(w + 50, y, 'curious_frog').setScale(0.28).setFlipX(true).setDepth(9);
        this.hazards.push({
          sprite: frog,
          x: w + 50,
          y,
          vx: -310,
          vy: (Math.random() - 0.5) * 70,
          isSunbeam: false,
          radius: 32,
        });
      }
    }

    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const hz = this.hazards[i];
      hz.x += hz.vx * dt;
      hz.y = Phaser.Math.Clamp(hz.y + hz.vy * dt, 95, h - 85);
      hz.sprite.setPosition(hz.x, hz.y);

      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, hz.x, hz.y) < hz.radius + 26) {
        if (hz.isSunbeam) {
          this.bonusScore += 60;
          meadowAudio.playSfx('nibble', 0.5);
          hz.sprite.destroy();
          this.hazards.splice(i, 1);
          continue;
        } else if (this.invulnTimer <= 0) {
          this.invulnTimer = 0.9;
          meadowAudio.playSfx('frog_leap', 0.45);
        }
      }

      if (hz.x < -80) {
        hz.sprite.destroy();
        this.hazards.splice(i, 1);
      }
    }

    if (this.elapsed >= this.duration) {
      this.finished = true;
      meadowAudio.playSfx('metamorphosis', 0.6);
      this.initData.onFinish(this.bonusScore, true);
    }
  }
}

import Phaser from 'phaser';
import { COLORS } from '../config';
import { labAudio } from '../audio';
import { getCachedRecord } from '../storage';
import { updateGlobalScreen } from '../stateBridge';

interface FloatingSpecimen {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  baseScale: number;
  pulseOffset: number;
}

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private reticleGfx!: Phaser.GameObjects.Graphics;
  private specimens: FloatingSpecimen[] = [];
  private uiContainer!: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnHit!: Phaser.GameObjects.Zone;
  private startBtnText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private descText!: Phaser.GameObjects.Text;
  private bestText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private badgeGfx!: Phaser.GameObjects.Graphics;
  private starting = false;
  private elapsed = 0;

  constructor() {
    super('TitleScene');
  }

  init(): void {
    this.starting = false;
    this.elapsed = 0;
    this.specimens = [];
  }

  create(): void {
    updateGlobalScreen('title');
    this.cameras.main.setBackgroundColor(COLORS.bgDeep);

    this.bg = this.add.image(0, 0, 'microscope_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.reticleGfx = this.add.graphics().setDepth(1);

    // Ambient floating microscopy specimens
    const specs = [
      { key: 'cell_healthy', x: 0.16, y: 0.28, scale: 0.36, vx: 6, vy: 4, rot: 0.08 },
      { key: 'cell_healthy', x: 0.84, y: 0.72, scale: 0.42, vx: -5, vy: -4, rot: -0.06 },
      { key: 'cell_damaged', x: 0.82, y: 0.24, scale: 0.28, vx: -7, vy: 5, rot: 0.12 },
      { key: 'chromatid_healthy', x: 0.22, y: 0.72, scale: 0.38, vx: 8, vy: -6, rot: 0.35 },
      { key: 'centrosome', x: 0.76, y: 0.5, scale: 0.28, vx: -4, vy: 6, rot: 0.5 },
      { key: 'fibroblast', x: 0.15, y: 0.52, scale: 0.34, vx: 9, vy: 3, rot: -0.15 },
    ];
    const w = this.scale.width;
    const h = this.scale.height;
    specs.forEach((s, idx) => {
      const img = this.add
        .image(w * s.x, h * s.y, s.key)
        .setScale(s.scale)
        .setAlpha(s.key.startsWith('cell') ? 0.52 : 0.72)
        .setDepth(2);
      this.specimens.push({
        sprite: img,
        vx: s.vx,
        vy: s.vy,
        rotSpeed: s.rot,
        baseScale: s.scale,
        pulseOffset: idx * 1.1,
      });
    });

    // Center title UI container
    this.uiContainer = this.add.container(0, 0).setDepth(10);
    this.badgeGfx = this.add.graphics();
    this.uiContainer.add(this.badgeGfx);

    this.titleText = this.add
      .text(0, -100, 'CELLULAR INSPECTOR', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '54px',
        fontStyle: '700',
        color: '#eef8ff',
        stroke: '#04121f',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, -48, 'MITOSIS QUALITY CONTROL  •  SCRAPED KNEE REPAIR', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '17px',
        fontStyle: '700',
        color: '#22e8ff',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.descText = this.add
      .text(
        0,
        6,
        'Inspect S/G2 DNA checkpoints, halt mutated cells before tumors form,\nalign sister chromatids on the metaphase equator, and guide clean mitosis.',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '16px',
          color: '#bfd8ea',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5);

    // Start CTA button
    this.startBtnBg = this.add.graphics();
    this.startBtnText = this.add
      .text(0, 96, 'START INSPECTION', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        fontStyle: '700',
        color: '#04121f',
      })
      .setOrigin(0.5);

    this.startBtnHit = this.add
      .zone(0, 96, 284, 58)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.drawStartButton(false);

    this.startBtnHit.on('pointerover', () => this.drawStartButton(true));
    this.startBtnHit.on('pointerout', () => this.drawStartButton(false));
    this.startBtnHit.on('pointerdown', () => this.launchGame());

    const rec = getCachedRecord();
    const recordLine =
      rec.highScore > 0
        ? `HIGH SCORE: ${rec.highScore.toLocaleString()}   •   WOUNDS HEALED: ${rec.wins}`
        : 'TARGET: 100% WOUND HEALING  •  KEEP TUMOR RISK < 100%';

    this.bestText = this.add
      .text(0, 152, recordLine, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: '700',
        color: '#ffd166',
      })
      .setOrigin(0.5);

    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    this.hintText = this.add
      .text(
        0,
        182,
        isCoarse
          ? 'Tap & drag chromatids • Tap kinetochores to attach spindles'
          : 'Drag & click with mouse  •  Shortcuts: [A] Approve  [H] Halt  [Space] Anaphase',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '14px',
          color: '#8fb2c9',
        }
      )
      .setOrigin(0.5);

    this.uiContainer.add([
      this.titleText,
      this.subtitleText,
      this.descText,
      this.startBtnBg,
      this.startBtnText,
      this.startBtnHit,
      this.bestText,
      this.hintText,
    ]);

    // Keyboard start
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        this.launchGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Expose startGame hook on window.game
    if (window.game) {
      window.game.startGame = () => this.launchGame();
    }

    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    });
  }

  private drawStartButton(hover: boolean): void {
    this.startBtnBg.clear();
    const bw = 284;
    const bh = 58;
    const x = -bw / 2;
    const y = 96 - bh / 2;
    this.startBtnBg.fillStyle(hover ? 0x5effb0 : COLORS.emerald, 1);
    this.startBtnBg.fillRoundedRect(x, y, bw, bh, 12);
    this.startBtnBg.lineStyle(2.5, 0xffffff, hover ? 0.95 : 0.6);
    this.startBtnBg.strokeRoundedRect(x, y, bw, bh, 12);
  }

  private layout(w: number, h: number): void {
    // Cover background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Draw subtle microscopy viewport reticle
    this.reticleGfx.clear();
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.44;

    this.reticleGfx.lineStyle(1, COLORS.cyan, 0.08);
    const gridStep = Math.max(40, Math.round(Math.min(w, h) / 14));
    for (let x = cx % gridStep; x < w; x += gridStep) {
      this.reticleGfx.lineBetween(x, 0, x, h);
    }
    for (let y = cy % gridStep; y < h; y += gridStep) {
      this.reticleGfx.lineBetween(0, y, w, y);
    }

    this.reticleGfx.lineStyle(1.5, COLORS.cyan, 0.22);
    this.reticleGfx.strokeCircle(cx, cy, r);
    this.reticleGfx.lineStyle(1, COLORS.magenta, 0.16);
    this.reticleGfx.strokeCircle(cx, cy, r * 0.76);

    // Scale UI container cleanly for small/phone screens
    const compactScale = Math.min(1, w / 760, h / 460);
    this.uiContainer.setPosition(cx, cy);
    this.uiContainer.setScale(Math.max(0.66, compactScale));

    // Draw diegetic microscopy title plate
    this.badgeGfx.clear();
    this.badgeGfx.fillStyle(0x06101f, 0.78);
    this.badgeGfx.fillRoundedRect(-350, -158, 700, 368, 18);
    this.badgeGfx.lineStyle(2, COLORS.cyan, 0.45);
    this.badgeGfx.strokeRoundedRect(-350, -158, 700, 368, 18);
    // Corner reticle brackets
    const b = 18;
    this.badgeGfx.lineStyle(3, COLORS.emerald, 0.9);
    // Top-left
    this.badgeGfx.lineBetween(-350, -158 + b, -350, -158);
    this.badgeGfx.lineBetween(-350, -158, -350 + b, -158);
    // Top-right
    this.badgeGfx.lineBetween(350 - b, -158, 350, -158);
    this.badgeGfx.lineBetween(350, -158, 350, -158 + b);
    // Bottom-left
    this.badgeGfx.lineBetween(-350, 210 - b, -350, 210);
    this.badgeGfx.lineBetween(-350, 210, -350 + b, 210);
    // Bottom-right
    this.badgeGfx.lineBetween(350 - b, 210, 350, 210);
    this.badgeGfx.lineBetween(350, 210, 350, 210 - b);
  }

  private launchGame(): void {
    if (this.starting) return;
    this.starting = true;
    labAudio.unlockAndStartBgm();
    labAudio.playApprove();
    this.scene.start('GameScene');
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    for (const s of this.specimens) {
      s.sprite.x += s.vx * dt;
      s.sprite.y += s.vy * dt;
      s.sprite.rotation += s.rotSpeed * dt;
      const pulse = 1 + Math.sin(this.elapsed * 1.6 + s.pulseOffset) * 0.04;
      s.sprite.setScale(s.baseScale * pulse);
      if (s.sprite.x < -80) s.sprite.x = w + 80;
      if (s.sprite.x > w + 80) s.sprite.x = -80;
      if (s.sprite.y < -80) s.sprite.y = h + 80;
      if (s.sprite.y > h + 80) s.sprite.y = -80;
    }
  }
}

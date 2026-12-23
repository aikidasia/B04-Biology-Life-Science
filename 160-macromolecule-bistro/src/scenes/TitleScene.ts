import Phaser from 'phaser';
import { audio } from '../audio';
import { loadBestScore } from '../platform';

interface FloatingPiece {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  ampY: number;
  speed: number;
  phase: number;
  rotSpeed: number;
}

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private floaters: FloatingPiece[] = [];
  private uiRoot!: Phaser.GameObjects.Container;
  private bestScoreText!: Phaser.GameObjects.Text;
  private bestScore = 0;
  private starting = false;
  private elapsed = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  init(): void {
    this.starting = false;
    this.elapsed = 0;
    this.floaters = [];
  }

  create(): void {
    const { width, height } = this.scale;

    if (window.game) {
      window.game.state.screen = 'title';
      window.game.startShift = () => this.handleStart();
    }

    // Live animated lab counter background
    this.bg = this.add.image(width / 2, height / 2, 'lab_counter').setOrigin(0.5);

    // Floating decorative macromolecules around the edges
    const decoKeys = [
      'monomer_glucose',
      'monomer_amino',
      'monomer_nucleotide',
      'monomer_fatty_acid',
      'monomer_glycerol',
      'water_droplet',
      'beaker_prop',
      'monomer_glucose',
    ];
    const anchors = [
      { rx: 0.1, ry: 0.22 },
      { rx: 0.9, ry: 0.22 },
      { rx: 0.08, ry: 0.56 },
      { rx: 0.92, ry: 0.56 },
      { rx: 0.14, ry: 0.84 },
      { rx: 0.86, ry: 0.84 },
      { rx: 0.22, ry: 0.16 },
      { rx: 0.78, ry: 0.16 },
    ];
    decoKeys.forEach((key, idx) => {
      const a = anchors[idx];
      const sp = this.add
        .image(width * a.rx, height * a.ry, key)
        .setAlpha(0.92);
      this.floaters.push({
        sprite: sp,
        baseX: a.rx,
        baseY: a.ry,
        ampY: 8 + (idx % 3) * 4,
        speed: 1.4 + (idx % 4) * 0.35,
        phase: idx * 0.9,
        rotSpeed: (idx % 2 === 0 ? 1 : -1) * 0.25,
      });
    });

    this.uiRoot = this.add.container(0, 0);
    this.buildUI(width, height);

    loadBestScore().then((best) => {
      this.bestScore = best;
      if (this.bestScoreText && this.bestScoreText.active && best > 0) {
        this.bestScoreText.setText(`BEST SHIFT: ${best.toLocaleString()}`);
      }
    });

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Keyboard start shortcut
    const onKey = () => this.handleStart();
    this.input.keyboard?.on('keydown-SPACE', onKey);
    this.input.keyboard?.on('keydown-ENTER', onKey);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown-SPACE', onKey);
      this.input.keyboard?.off('keydown-ENTER', onKey);
    });

    this.layout(width, height);
  }

  private buildUI(width: number, height: number): void {
    this.uiRoot.removeAll(true);

    const compact = height < 480 || width < 760;
    const cx = width / 2;
    const cy = height / 2;

    // Warm laboratory card backdrop behind title & quick-guide
    const cardW = Math.min(width - 40, compact ? 640 : 720);
    const cardH = Math.min(height - 28, compact ? 330 : 470);

    const shadow = this.add.graphics();
    shadow.fillStyle(0x162436, 0.22);
    shadow.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 26);

    const panel = this.add.graphics();
    panel.fillStyle(0xfffdf7, 0.95);
    panel.lineStyle(5, 0x1b2a3b, 1);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);

    // Top accent bar inside panel
    panel.fillStyle(0x2ec4b6, 1);
    panel.fillRoundedRect(
      cx - cardW / 2 + 12,
      cy - cardH / 2 + 10,
      cardW - 24,
      compact ? 10 : 12,
      6,
    );

    this.uiRoot.add([shadow, panel]);

    // Badge pill
    const badgeY = cy - cardH / 2 + (compact ? 40 : 52);
    const badgeText = this.add
      .text(cx, badgeY, 'CELLULAR NUTRITION LAB', {
        fontFamily: 'VarelaRound',
        fontSize: compact ? '13px' : '15px',
        color: '#0f766e',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.uiRoot.add(badgeText);

    // Main Title
    const titleY = badgeY + (compact ? 32 : 46);
    const title = this.add
      .text(cx, titleY, 'MACROMOLECULE BISTRO', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '34px' : '52px',
        color: '#1b2a3b',
        stroke: '#f5b324',
        strokeThickness: compact ? 5 : 7,
      })
      .setOrigin(0.5);
    this.uiRoot.add(title);

    // Subtitle
    const subY = titleY + (compact ? 28 : 42);
    const subtitle = this.add
      .text(
        cx,
        subY,
        'Snap monomers, remove H₂O to build polymers, or add H₂O to split!',
        {
          fontFamily: 'VarelaRound',
          fontSize: compact ? '13px' : '17px',
          color: '#334155',
          align: 'center',
          wordWrap: { width: cardW - 52 },
        },
      )
      .setOrigin(0.5);
    this.uiRoot.add(subtitle);

    // 3-step visual how-to-play strip
    const stripY = subY + (compact ? 66 : 98);
    const stepW = (cardW - 64) / 3;
    const stepH = compact ? 86 : 122;

    const steps = [
      {
        icon: 'monomer_glucose',
        accent: 0xf5b324,
        title: '1. SNAP MONOMERS',
        desc: 'Drag or tap trays onto the mat',
      },
      {
        icon: 'water_droplet',
        accent: 0x0ea5e9,
        title: '2. -H₂O / +H₂O',
        desc: 'Dehydrate to bond • Hydrolyze to split',
      },
      {
        icon: 'customer_runner',
        accent: 0x22c55e,
        title: '3. SERVE & COMBO',
        desc: 'Match orders & zap rogue radicals!',
      },
    ];

    steps.forEach((step, i) => {
      const sx = cx - cardW / 2 + 24 + i * (stepW + 8) + stepW / 2;
      const box = this.add.graphics();
      box.fillStyle(0xf1f5f9, 1);
      box.lineStyle(2.5, step.accent, 1);
      box.fillRoundedRect(sx - stepW / 2, stripY - stepH / 2, stepW, stepH, 14);
      box.strokeRoundedRect(sx - stepW / 2, stripY - stepH / 2, stepW, stepH, 14);

      const icon = this.add
        .image(sx, stripY - (compact ? 18 : 26), step.icon)
        .setDisplaySize(compact ? 32 : 44, compact ? 32 : 44);

      const stTitle = this.add
        .text(sx, stripY + (compact ? 8 : 12), step.title, {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '13px' : '16px',
          color: '#1b2a3b',
        })
        .setOrigin(0.5);

      const stDesc = this.add
        .text(sx, stripY + (compact ? 26 : 36), step.desc, {
          fontFamily: 'VarelaRound',
          fontSize: compact ? '11px' : '13px',
          color: '#475569',
          align: 'center',
          wordWrap: { width: stepW - 14 },
        })
        .setOrigin(0.5);

      this.uiRoot.add([box, icon, stTitle, stDesc]);
    });

    // Primary Start CTA button
    const btnW = compact ? 220 : 260;
    const btnH = compact ? 46 : 60;
    const btnY = cy + cardH / 2 - (compact ? 50 : 62);

    const btnContainer = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (hovered: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(0x162436, 0.25);
      btnBg.fillRoundedRect(-btnW / 2 + 3, -btnH / 2 + 5, btnW, btnH, 16);
      btnBg.fillStyle(hovered ? 0x16a34a : 0x22c55e, 1);
      btnBg.lineStyle(4, 0x1b2a3b, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    };
    drawBtn(false);

    const btnLabel = this.add
      .text(0, 0, 'START SHIFT', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '24px' : '28px',
        color: '#ffffff',
        stroke: '#1b2a3b',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    btnContainer.add([btnBg, btnLabel]);
    btnContainer.setSize(btnW, btnH);
    btnContainer.setInteractive({ useHandCursor: true });

    btnContainer.on('pointerover', () => {
      drawBtn(true);
      btnContainer.setScale(1.04);
    });
    btnContainer.on('pointerout', () => {
      drawBtn(false);
      btnContainer.setScale(1);
    });
    btnContainer.on('pointerdown', () => {
      this.handleStart();
    });

    this.uiRoot.add(btnContainer);

    // Best score footer
    this.bestScoreText = this.add
      .text(
        cx,
        cy + cardH / 2 - (compact ? 14 : 20),
        this.bestScore > 0 ? `BEST SHIFT: ${this.bestScore.toLocaleString()}` : 'HS Biology • Carbohydrates • Lipids • Proteins • Nucleic Acids',
        {
          fontFamily: 'VarelaRound',
          fontSize: compact ? '11px' : '13px',
          color: '#64748b',
        },
      )
      .setOrigin(0.5);
    this.uiRoot.add(this.bestScoreText);
  }

  private layout(width: number, height: number): void {
    if (!this.bg) return;
    const scaleX = width / this.bg.width;
    const scaleY = height / this.bg.height;
    const cover = Math.max(scaleX, scaleY);
    this.bg.setPosition(width / 2, height / 2).setScale(cover);

    const iconSize = Math.min(width, height) * 0.11;
    this.floaters.forEach((f) => {
      const ratio = f.sprite.width / f.sprite.height;
      const w = ratio >= 1 ? iconSize : iconSize * ratio;
      const h = ratio >= 1 ? iconSize / ratio : iconSize;
      f.sprite.setDisplaySize(w, h);
    });

    this.buildUI(width, height);
  }

  private handleStart(): void {
    if (this.starting) return;
    this.starting = true;
    audio.unlock();
    audio.playClick();
    this.scene.start('GameScene');
  }

  update(_time: number, delta: number): void {
    this.elapsed += delta / 1000;
    const { width, height } = this.scale;
    for (const f of this.floaters) {
      f.sprite.x = width * f.baseX;
      f.sprite.y =
        height * f.baseY + Math.sin(this.elapsed * f.speed + f.phase) * f.ampY;
      f.sprite.rotation = Math.sin(this.elapsed * f.rotSpeed + f.phase) * 0.14;
    }
  }
}

import Phaser from 'phaser';
import { audioManager } from '../audio';
import { SaveData } from '../types';

interface BubbleSpec {
  gfx: Phaser.GameObjects.Arc;
  speed: number;
  wobblePhase: number;
  baseX: number;
}

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private chef!: Phaser.GameObjects.Image;
  private counter!: Phaser.GameObjects.Image;
  private trna!: Phaser.GameObjects.Image;
  private titleGroup!: Phaser.GameObjects.Container;
  private bubbles: BubbleSpec[] = [];
  private starting = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private elapsed = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.bubbles = [];
    this.elapsed = 0;
  }

  public create(): void {
    const { width, height } = this.scale;

    // Live animated bio-kitchen backdrop
    this.bg = this.add.image(width / 2, height / 2, 'cytoplasm_bg');

    // Floating cytoplasm bubbles
    for (let i = 0; i < 16; i++) {
      const bx = Phaser.Math.Between(40, Math.max(80, width - 40));
      const by = Phaser.Math.Between(40, Math.max(80, height - 40));
      const radius = Phaser.Math.Between(6, 18);
      const arc = this.add.circle(bx, by, radius, 0x67e8f9, Phaser.Math.FloatBetween(0.08, 0.22));
      arc.setStrokeStyle(1.5, 0xa5f3fc, 0.35);
      this.bubbles.push({
        gfx: arc,
        speed: Phaser.Math.FloatBetween(14, 34),
        wobblePhase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        baseX: bx,
      });
    }

    // Hero sprites decorating the live kitchen floor
    this.counter = this.add.image(width * 0.5, height * 0.78, 'ribosome_counter');
    this.chef = this.add.image(width * 0.24, height * 0.76, 'chef_ribosome');
    this.trna = this.add.image(width * 0.76, height * 0.68, 'trna_carrier');

    // UI overlay container in-canvas
    this.titleGroup = this.add.container(width / 2, height / 2);
    this.buildTitleUI();

    this.layoutScene(width, height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.input.keyboard?.on('keydown-ENTER', () => this.startShift());
    this.input.keyboard?.on('keydown-SPACE', () => this.startShift());

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.score = 0;
      window.game.state.lives = 3;
    }
  }

  private buildTitleUI(): void {
    this.titleGroup.removeAll(true);
    const { width, height } = this.scale;
    const compact = height < 460 || width < 700;

    // Backing panel (diegetic translucent bio-glass card, compact & clean)
    const panelW = Math.min(width - 36, compact ? 580 : 680);
    const panelH = Math.min(height - 28, compact ? 310 : 390);
    const panel = this.add.graphics();
    panel.fillStyle(0x06232e, 0.84);
    panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
    panel.lineStyle(3.5, 0x22d3ee, 0.85);
    panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
    this.titleGroup.add(panel);

    // Title Banner
    const titleSize = compact ? 32 : 46;
    const title = this.add
      .text(0, -panelH / 2 + (compact ? 36 : 50), 'RIBOSOME CODON KITCHEN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${titleSize}px`,
        color: '#ffe66d',
        stroke: '#041d26',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(0, title.y + (compact ? 28 : 38), 'Transcribe DNA  •  Translate on Ribosome  •  Fold Vital Proteins!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: `${compact ? 13 : 16}px`,
        color: '#a5f3fc',
      })
      .setOrigin(0.5);

    this.titleGroup.add([title, subtitle]);

    // 3-Step Visual How-To-Play Strip
    const steps = [
      { num: '1', title: 'TRANSCRIBE', desc: 'DNA → mRNA\n(A→U, T→A, C↔G)', color: 0xffb703 },
      { num: '2', title: 'CODON WHEEL', desc: 'Start at AUG\nSummon tRNA Beads', color: 0x00d2ff },
      { num: '3', title: 'RELEASE!', desc: 'Stop at UAA/UAG/UGA\nShip Folded Protein', color: 0x52e067 },
    ];

    const stepW = (panelW - 56) / 3;
    const stepH = compact ? 84 : 104;
    const stepY = compact ? -10 : -8;

    steps.forEach((st, idx) => {
      const sx = -panelW / 2 + 28 + stepW * idx + stepW / 2;
      const box = this.add.graphics();
      box.fillStyle(0x0b3545, 0.92);
      box.fillRoundedRect(sx - stepW / 2 + 4, stepY - stepH / 2, stepW - 8, stepH, 14);
      box.lineStyle(2.5, st.color, 0.9);
      box.strokeRoundedRect(sx - stepW / 2 + 4, stepY - stepH / 2, stepW - 8, stepH, 14);

      const badge = this.add.circle(sx - stepW / 2 + 24, stepY - stepH / 2 + 22, 13, st.color);
      const badgeNum = this.add
        .text(badge.x, badge.y, st.num, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: '#042029',
        })
        .setOrigin(0.5);

      const stHead = this.add
        .text(sx + 10, stepY - stepH / 2 + 22, st.title, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: `${compact ? 14 : 16}px`,
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const stDesc = this.add
        .text(sx, stepY + 14, st.desc, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: `${compact ? 11 : 13}px`,
          color: '#d8f8ff',
          align: 'center',
        })
        .setOrigin(0.5);

      this.titleGroup.add([box, badge, badgeNum, stHead, stDesc]);
    });

    // High Score badge if available
    const save = this.registry.get('saveData') as SaveData | undefined;
    const bestScore = save?.highScore ?? 0;
    const bestShift = save?.bestShift ?? 1;
    const recordText = this.add
      .text(
        0,
        stepY + stepH / 2 + (compact ? 16 : 22),
        bestScore > 0
          ? `Best Score: ${bestScore}   •   Highest Shift: ${bestShift}`
          : 'Tap or Click Controls  •  Optional A / U / C / G Keys',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: `${compact ? 11 : 13}px`,
          color: '#fde68a',
        }
      )
      .setOrigin(0.5);
    this.titleGroup.add(recordText);

    // Big Tactile START SHIFT Button
    const btnW = compact ? 220 : 260;
    const btnH = compact ? 52 : 62;
    const btnY = panelH / 2 - (compact ? 42 : 52);

    const btnContainer = this.add.container(0, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (hover: boolean, down: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(0x041d26, 0.8);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 18);
      btnBg.fillStyle(down ? 0x34c759 : hover ? 0x6ee77f : 0x52e067, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + (down ? 3 : 0), btnW, btnH, 18);
      btnBg.lineStyle(3.5, 0xffffff, 0.95);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2 + (down ? 3 : 0), btnW, btnH, 18);
    };
    drawBtn(false, false);

    const btnLabel = this.add
      .text(0, 0, 'START SHIFT', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${compact ? 24 : 28}px`,
        color: '#042a15',
        stroke: '#eafff0',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const btnHit = this.add.zone(0, 0, btnW, btnH).setInteractive({ useHandCursor: true });
    btnHit.on('pointerover', () => drawBtn(true, false));
    btnHit.on('pointerout', () => drawBtn(false, false));
    btnHit.on('pointerdown', () => {
      drawBtn(true, true);
      this.startShift();
    });

    btnContainer.add([btnBg, btnLabel, btnHit]);
    this.titleGroup.add(btnContainer);
  }

  private layoutScene(w: number, h: number): void {
    // Cover-scale background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    const spriteScale = Math.min(w / 1280, h / 720);
    this.counter.setPosition(w * 0.5, h * 0.82).setScale(Math.max(0.32, spriteScale * 0.58));
    this.chef.setPosition(w * 0.14, h * 0.78).setScale(Math.max(0.28, spriteScale * 0.48));
    this.trna.setPosition(w * 0.87, h * 0.74).setScale(Math.max(0.28, spriteScale * 0.56));

    this.titleGroup.setPosition(w / 2, h * 0.47);
    this.buildTitleUI();
  }

  private startShift(): void {
    if (this.starting) return;
    this.starting = true;
    audioManager.unlockAndStartBgm(this);
    audioManager.playSfx(this, 'sfx_order_bell', 0.7);
    this.scene.start('KitchenScene');
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.elapsed += dt;
    const h = this.scale.height;

    for (const b of this.bubbles) {
      b.gfx.y -= b.speed * dt;
      b.gfx.x = b.baseX + Math.sin(this.elapsed * 1.4 + b.wobblePhase) * 10;
      if (b.gfx.y < -24) {
        b.gfx.y = h + 24;
      }
    }

    if (this.chef) {
      this.chef.y = h * 0.78 + Math.sin(this.elapsed * 3.0) * 6;
    }
    if (this.trna) {
      this.trna.y = h * 0.74 + Math.cos(this.elapsed * 2.4) * 8;
      this.trna.rotation = Math.sin(this.elapsed * 1.8) * 0.08;
    }
  }
}

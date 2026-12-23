import Phaser from 'phaser';
import { audio } from '../audio';
import type { RunSummary } from '../types';

export class GameOverScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private uiRoot!: Phaser.GameObjects.Container;
  private summary!: RunSummary;
  private restarting = false;

  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data?: Partial<RunSummary>): void {
    this.restarting = false;
    this.summary = {
      score: 0,
      bestScore: 0,
      ordersServed: 0,
      ordersMissed: 0,
      maxCombo: 0,
      dehydrations: 0,
      hydrolyses: 0,
      roguesCleared: 0,
      waveReached: 1,
      reason: 'shift_complete',
      ...(data ?? {}),
    };
  }

  create(): void {
    const { width, height } = this.scale;
    audio.setRushMode(false);

    if (window.game) {
      window.game.state.screen = 'gameover';
      window.game.state.score = this.summary.score;
      window.game.startShift = () => this.handleRestart();
    }

    this.bg = this.add.image(width / 2, height / 2, 'lab_counter').setOrigin(0.5);
    this.uiRoot = this.add.container(0, 0);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    const onKey = () => this.handleRestart();
    this.input.keyboard?.on('keydown-SPACE', onKey);
    this.input.keyboard?.on('keydown-ENTER', onKey);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown-SPACE', onKey);
      this.input.keyboard?.off('keydown-ENTER', onKey);
    });

    this.layout(width, height);
  }

  private getRank(score: number): { title: string; color: string } {
    if (score >= 2200) return { title: 'MASTER ENZYME CHEF', color: '#8b5cf6' };
    if (score >= 1400) return { title: 'POLYMER PRO', color: '#16a34a' };
    if (score >= 700) return { title: 'CELLULAR NUTRITIONIST', color: '#0284c7' };
    return { title: 'LAB APPRENTICE', color: '#d97706' };
  }

  private buildUI(width: number, height: number): void {
    this.uiRoot.removeAll(true);
    const compact = height < 480 || width < 760;
    const cx = width / 2;
    const cy = height / 2;

    const cardW = Math.min(width - 40, compact ? 600 : 660);
    const cardH = Math.min(height - 28, compact ? 330 : 450);

    const shadow = this.add.graphics();
    shadow.fillStyle(0x162436, 0.25);
    shadow.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 24);

    const panel = this.add.graphics();
    panel.fillStyle(0xfffdf7, 0.96);
    panel.lineStyle(5, 0x1b2a3b, 1);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);

    const headerColor =
      this.summary.reason === 'shift_complete' ? 0x22c55e : 0xf97316;
    panel.fillStyle(headerColor, 1);
    panel.fillRoundedRect(
      cx - cardW / 2 + 12,
      cy - cardH / 2 + 10,
      cardW - 24,
      compact ? 10 : 12,
      6,
    );
    this.uiRoot.add([shadow, panel]);

    const heading =
      this.summary.reason === 'shift_complete'
        ? 'SHIFT COMPLETE!'
        : 'KITCHEN OVERLOAD!';

    const titleY = cy - cardH / 2 + (compact ? 48 : 64);
    const title = this.add
      .text(cx, titleY, heading, {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '34px' : '48px',
        color: '#1b2a3b',
        stroke: this.summary.reason === 'shift_complete' ? '#86efac' : '#fed7aa',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.uiRoot.add(title);

    const rank = this.getRank(this.summary.score);
    const rankText = this.add
      .text(cx, titleY + (compact ? 30 : 42), rank.title, {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '16px' : '20px',
        color: rank.color,
      })
      .setOrigin(0.5);
    this.uiRoot.add(rankText);

    // Score hero box
    const scoreY = titleY + (compact ? 66 : 92);
    const scoreText = this.add
      .text(
        cx,
        scoreY,
        `SCORE: ${this.summary.score.toLocaleString()}   •   BEST: ${this.summary.bestScore.toLocaleString()}`,
        {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '20px' : '26px',
          color: '#1b2a3b',
        },
      )
      .setOrigin(0.5);
    this.uiRoot.add(scoreText);

    // Stats grid (2 rows x 3 cols)
    const stats = [
      { label: 'Orders Served', val: `${this.summary.ordersServed}` },
      { label: 'Max Combo', val: `x${Math.max(1, this.summary.maxCombo)}` },
      { label: 'Dehydrations (-H₂O)', val: `${this.summary.dehydrations}` },
      { label: 'Hydrolyses (+H₂O)', val: `${this.summary.hydrolyses}` },
      { label: 'Rogues Zapped', val: `${this.summary.roguesCleared}` },
      { label: 'Shift Wave', val: `Wave ${this.summary.waveReached}` },
    ];

    const gridTop = scoreY + (compact ? 26 : 38);
    const cellW = (cardW - 64) / 3;
    const cellH = compact ? 44 : 58;

    stats.forEach((st, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const sx = cx - cardW / 2 + 24 + col * (cellW + 8) + cellW / 2;
      const sy = gridTop + row * (cellH + 8) + cellH / 2;

      const box = this.add.graphics();
      box.fillStyle(0xf1f5f9, 1);
      box.lineStyle(2, 0xcbd5e1, 1);
      box.fillRoundedRect(sx - cellW / 2, sy - cellH / 2, cellW, cellH, 10);
      box.strokeRoundedRect(sx - cellW / 2, sy - cellH / 2, cellW, cellH, 10);

      const valText = this.add
        .text(sx, sy - (compact ? 7 : 10), st.val, {
          fontFamily: 'LilitaOne',
          fontSize: compact ? '16px' : '20px',
          color: '#0f172a',
        })
        .setOrigin(0.5);

      const lblText = this.add
        .text(sx, sy + (compact ? 11 : 14), st.label, {
          fontFamily: 'VarelaRound',
          fontSize: compact ? '10px' : '12px',
          color: '#475569',
        })
        .setOrigin(0.5);

      this.uiRoot.add([box, valText, lblText]);
    });

    // Play Again button
    const btnW = compact ? 220 : 260;
    const btnH = compact ? 48 : 56;
    const btnY = cy + cardH / 2 - (compact ? 38 : 50);

    const btn = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (hovered: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(0x162436, 0.25);
      btnBg.fillRoundedRect(-btnW / 2 + 3, -btnH / 2 + 4, btnW, btnH, 14);
      btnBg.fillStyle(hovered ? 0x0284c7 : 0x0ea5e9, 1);
      btnBg.lineStyle(4, 0x1b2a3b, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
    };
    drawBtn(false);

    const btnLbl = this.add
      .text(0, 0, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne',
        fontSize: compact ? '22px' : '26px',
        color: '#ffffff',
        stroke: '#1b2a3b',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    btn.add([btnBg, btnLbl]);
    btn.setSize(btnW, btnH);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => {
      drawBtn(true);
      btn.setScale(1.04);
    });
    btn.on('pointerout', () => {
      drawBtn(false);
      btn.setScale(1);
    });
    btn.on('pointerdown', () => this.handleRestart());

    this.uiRoot.add(btn);
  }

  private layout(width: number, height: number): void {
    if (!this.bg) return;
    const cover = Math.max(width / this.bg.width, height / this.bg.height);
    this.bg.setPosition(width / 2, height / 2).setScale(cover);
    this.buildUI(width, height);
  }

  private handleRestart(): void {
    if (this.restarting) return;
    this.restarting = true;
    audio.unlock();
    audio.playClick();
    this.scene.start('GameScene');
  }
}

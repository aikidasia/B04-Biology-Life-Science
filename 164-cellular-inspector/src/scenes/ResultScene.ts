import Phaser from 'phaser';
import { COLORS } from '../config';
import { RunStats } from '../types';
import { labAudio } from '../audio';
import { updateGlobalScreen } from '../stateBridge';

export class ResultScene extends Phaser.Scene {
  private stats!: RunStats;
  private bg!: Phaser.GameObjects.Image;
  private panelContainer!: Phaser.GameObjects.Container;
  private panelGfx!: Phaser.GameObjects.Graphics;
  private replayBtnGfx!: Phaser.GameObjects.Graphics;
  private replayBtnHit!: Phaser.GameObjects.Zone;
  private starting = false;

  constructor() {
    super('ResultScene');
  }

  init(data?: Partial<RunStats>): void {
    this.starting = false;
    this.stats = {
      won: Boolean(data?.won),
      score: Number.isFinite(data?.score) ? Number(data?.score) : 0,
      highScore: Number.isFinite(data?.highScore) ? Number(data?.highScore) : 0,
      woundHealing: Number.isFinite(data?.woundHealing) ? Number(data?.woundHealing) : 0,
      tumorRisk: Number.isFinite(data?.tumorRisk) ? Number(data?.tumorRisk) : 0,
      healthyDivisions: Number.isFinite(data?.healthyDivisions) ? Number(data?.healthyDivisions) : 0,
      damagedHalted: Number.isFinite(data?.damagedHalted) ? Number(data?.damagedHalted) : 0,
      damagedApproved: Number.isFinite(data?.damagedApproved) ? Number(data?.damagedApproved) : 0,
      perfectMetaphases: Number.isFinite(data?.perfectMetaphases) ? Number(data?.perfectMetaphases) : 0,
      brokenDivisions: Number.isFinite(data?.brokenDivisions) ? Number(data?.brokenDivisions) : 0,
      maxMultiplier: Number.isFinite(data?.maxMultiplier) ? Number(data?.maxMultiplier) : 1,
      waveReached: Number.isFinite(data?.waveReached) ? Number(data?.waveReached) : 1,
      elapsedSec: Number.isFinite(data?.elapsedSec) ? Number(data?.elapsedSec) : 0,
    };
  }

  create(): void {
    updateGlobalScreen('gameover');
    this.cameras.main.setBackgroundColor(COLORS.bgDeep);

    this.bg = this.add.image(0, 0, 'microscope_bg').setOrigin(0.5, 0.5).setDepth(0);

    const accent = this.stats.won ? COLORS.emerald : COLORS.crimson;
    const accentHex = this.stats.won ? '#34ff8a' : '#ff3b5c';

    this.panelContainer = this.add.container(0, 0).setDepth(10);
    this.panelGfx = this.add.graphics();
    this.panelContainer.add(this.panelGfx);

    // Compute grade
    let grade = 'C';
    if (this.stats.won) {
      if (this.stats.tumorRisk <= 15 && this.stats.brokenDivisions === 0) grade = 'S';
      else if (this.stats.tumorRisk <= 40) grade = 'A';
      else grade = 'B';
    } else if (this.stats.woundHealing >= 60) {
      grade = 'C';
    } else {
      grade = 'D';
    }

    const headline = this.stats.won ? 'WOUND 100% HEALED' : 'TUMOR RISK CRITICAL';
    const subline = this.stats.won
      ? 'Clean mitotic repair restored healthy epidermal tissue!'
      : 'Unchecked DNA errors triggered uncontrolled tumor growth.';

    const titleText = this.add
      .text(0, -148, headline, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '40px',
        fontStyle: '700',
        color: accentHex,
        stroke: '#04121f',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const subText = this.add
      .text(0, -104, subline, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        color: '#bfd8ea',
      })
      .setOrigin(0.5);

    const mins = Math.floor(this.stats.elapsedSec / 60);
    const secs = Math.floor(this.stats.elapsedSec % 60);
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

    const leftCol = [
      `FINAL SCORE:  ${this.stats.score.toLocaleString()}`,
      `HIGH SCORE:   ${this.stats.highScore.toLocaleString()}`,
      `WOUND HEALED: ${Math.round(this.stats.woundHealing)}%`,
      `TUMOR RISK:   ${Math.round(this.stats.tumorRisk)}%`,
    ].join('\n');

    const rightCol = [
      `CLEAN DIVISIONS:  ${this.stats.healthyDivisions}`,
      `MUTATIONS HALTED: ${this.stats.damagedHalted}`,
      `PERFECT METAPHASE:${this.stats.perfectMetaphases}`,
      `REPAIR TIME:      ${timeStr}`,
    ].join('\n');

    const leftText = this.add
      .text(-260, -54, leftCol, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: '700',
        color: '#eef8ff',
        lineSpacing: 12,
      })
      .setOrigin(0, 0);

    const rightText = this.add
      .text(10, -54, rightCol, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: '700',
        color: '#22e8ff',
        lineSpacing: 12,
      })
      .setOrigin(0, 0);

    const gradeBadge = this.add
      .text(255, -24, grade, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '64px',
        fontStyle: '700',
        color: '#ffd166',
        stroke: '#04121f',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const gradeLabel = this.add
      .text(255, 28, 'LAB GRADE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: '700',
        color: '#8fb2c9',
      })
      .setOrigin(0.5);

    this.replayBtnGfx = this.add.graphics();
    const replayText = this.add
      .text(0, 124, 'PLAY AGAIN', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        fontStyle: '700',
        color: '#04121f',
      })
      .setOrigin(0.5);

    this.replayBtnHit = this.add
      .zone(0, 124, 240, 54)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.drawReplayBtn(false, accent);
    this.replayBtnHit.on('pointerover', () => this.drawReplayBtn(true, accent));
    this.replayBtnHit.on('pointerout', () => this.drawReplayBtn(false, accent));
    this.replayBtnHit.on('pointerdown', () => this.restartGame());

    this.panelContainer.add([
      titleText,
      subText,
      leftText,
      rightText,
      gradeBadge,
      gradeLabel,
      this.replayBtnGfx,
      replayText,
      this.replayBtnHit,
    ]);

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        this.restartGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    this.layout(this.scale.width, this.scale.height, accent);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height, accent);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    });
  }

  private drawReplayBtn(hover: boolean, accent: number): void {
    this.replayBtnGfx.clear();
    const bw = 240;
    const bh = 54;
    this.replayBtnGfx.fillStyle(hover ? 0xffffff : accent, 1);
    this.replayBtnGfx.fillRoundedRect(-bw / 2, 124 - bh / 2, bw, bh, 12);
    this.replayBtnGfx.lineStyle(2, 0xffffff, 0.85);
    this.replayBtnGfx.strokeRoundedRect(-bw / 2, 124 - bh / 2, bw, bh, 12);
  }

  private layout(w: number, h: number, accent: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    const scale = Math.min(1, w / 740, h / 420);
    this.panelContainer.setPosition(w / 2, h / 2);
    this.panelContainer.setScale(Math.max(0.64, scale));

    this.panelGfx.clear();
    this.panelGfx.fillStyle(0x06101f, 0.88);
    this.panelGfx.fillRoundedRect(-330, -186, 660, 366, 18);
    this.panelGfx.lineStyle(2.5, accent, 0.85);
    this.panelGfx.strokeRoundedRect(-330, -186, 660, 366, 18);
  }

  private restartGame(): void {
    if (this.starting) return;
    this.starting = true;
    labAudio.playApprove();
    this.scene.start('GameScene');
  }
}

import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { FONT_DISPLAY, FONT_MONO, formatTimeMs, TRACKS } from '../config';
import { getSave } from '../storage';
import { RunResult } from '../types';

const MITOSIS_STAGES = [
  { frame: 0, title: 'METAPHASE', sub: 'Replicated sister chromatids align at the metaphase plate!' },
  { frame: 1, title: 'ANAPHASE', sub: 'Spindle fibers separate twin chromosomes to opposite poles!' },
  { frame: 2, title: 'CYTOKINESIS COMPLETE!', sub: 'Two genetically identical daughter cells formed!' },
];

export class MitosisScene extends Phaser.Scene {
  private result!: RunResult;
  private bgTile!: Phaser.GameObjects.TileSprite;
  private cellSprite!: Phaser.GameObjects.Sprite;
  private stageTitle!: Phaser.GameObjects.Text;
  private stageSub!: Phaser.GameObjects.Text;
  private statsPanel!: Phaser.GameObjects.Rectangle;
  private statsText!: Phaser.GameObjects.Text;
  private nextBtn!: Phaser.GameObjects.Rectangle;
  private nextLabel!: Phaser.GameObjects.Text;
  private labBtn!: Phaser.GameObjects.Rectangle;
  private labLabel!: Phaser.GameObjects.Text;
  private replayBtn!: Phaser.GameObjects.Rectangle;
  private replayLabel!: Phaser.GameObjects.Text;
  private stageIdx = 0;
  private stageTimer = 0;
  private emitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];

  constructor() {
    super({ key: 'MitosisScene' });
  }

  init(data?: { result?: RunResult }): void {
    this.stageIdx = 0;
    this.stageTimer = 0;
    this.result = data?.result ?? {
      trackId: 1,
      won: true,
      reason: 'completed',
      score: 1200,
      elapsedMs: 24500,
      matchedCount: 24,
      mismatchCount: 1,
      stitchesCount: 3,
      maxCombo: 12,
      atpEarned: 140,
      isNewBestTime: true,
    };
  }

  create(): void {
    const { width, height } = this.scale;
    this.emitters = [];

    this.bgTile = this.add.tileSprite(0, 0, width, height, 'bio_bg').setOrigin(0, 0);

    // Mitosis cell animation centerpiece
    this.cellSprite = this.add.sprite(width * 0.5, height * 0.34, 'mitosis_cell', 0);

    this.stageTitle = this.add
      .text(width * 0.5, height * 0.1, MITOSIS_STAGES[0].title, {
        fontFamily: FONT_DISPLAY,
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#22f58a',
        stroke: '#061229',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.stageSub = this.add
      .text(width * 0.5, height * 0.16, MITOSIS_STAGES[0].sub, {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        color: '#c7e5ff',
      })
      .setOrigin(0.5);

    // Results summary card
    this.statsPanel = this.add
      .rectangle(width * 0.5, height * 0.64, 560, 128, 0x0a1638, 0.92)
      .setStrokeStyle(2, 0x1ce8ff, 0.85);

    const totalAttempts = this.result.matchedCount + this.result.mismatchCount;
    const accuracy = totalAttempts > 0 ? Math.round((this.result.matchedCount / totalAttempts) * 100) : 100;
    const bestBadge = this.result.isNewBestTime ? '  ★ NEW BEST!' : '';

    this.statsText = this.add
      .text(
        width * 0.5,
        height * 0.64,
        [
          `TRACK ${this.result.trackId} COMPLETE   •   TIME: ${formatTimeMs(this.result.elapsedMs)}${bestBadge}`,
          `SCORE: ${this.result.score}   •   ACCURACY: ${accuracy}%   •   MAX COMBO: ${this.result.maxCombo}x`,
          `OKAZAKI STITCHES: ${this.result.stitchesCount}   •   ATP EARNED: +${this.result.atpEarned} ATP`,
        ].join('\n'),
        {
          fontFamily: FONT_MONO,
          fontSize: '15px',
          color: '#e8f7ff',
          align: 'center',
          lineSpacing: 8,
        },
      )
      .setOrigin(0.5);

    // Action buttons
    const hasNext = this.result.trackId < TRACKS.length;
    this.nextBtn = this.add
      .rectangle(0, 0, 190, 48, 0x10a878, 1)
      .setStrokeStyle(2, 0x22f58a, 1)
      .setInteractive({ useHandCursor: true });
    this.nextLabel = this.add
      .text(0, 0, hasNext ? 'NEXT TRACK' : 'TITLE MENU', {
        fontFamily: FONT_DISPLAY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#04121c',
      })
      .setOrigin(0.5);
    this.nextBtn.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      if (hasNext) {
        this.scene.start('RaceScene', { trackId: this.result.trackId + 1 });
      } else {
        this.scene.start('TitleScene', { trackId: this.result.trackId });
      }
    });

    this.labBtn = this.add
      .rectangle(0, 0, 176, 48, 0x16224d, 0.95)
      .setStrokeStyle(2, 0x1ce8ff, 0.9)
      .setInteractive({ useHandCursor: true });
    this.labLabel = this.add
      .text(0, 0, 'LAB UPGRADES', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#1ce8ff',
      })
      .setOrigin(0.5);
    this.labBtn.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      this.scene.start('LabScene', {
        returnTrackId: Math.min(TRACKS.length, this.result.trackId + 1),
      });
    });

    this.replayBtn = this.add
      .rectangle(0, 0, 148, 48, 0x26184a, 0.95)
      .setStrokeStyle(2, 0xff3ca6, 0.9)
      .setInteractive({ useHandCursor: true });
    this.replayLabel = this.add
      .text(0, 0, 'SPEED RUN', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ff96d0',
      })
      .setOrigin(0.5);
    this.replayBtn.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      this.scene.start('RaceScene', { trackId: this.result.trackId });
    });

    // Celebratory glow particles
    const emitter = this.add.particles(width * 0.5, height * 0.34, 'glow_dot', {
      speed: { min: 40, max: 160 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 900,
      tint: [0x1ce8ff, 0x22f58a, 0xff3ca6, 0xffb82e],
      frequency: 90,
      quantity: 2,
    });
    this.emitters.push(emitter);

    gameAudio.playSfx('mitosis_fanfare');

    this.layout(width, height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    const save = getSave();
    if (window.game) {
      window.game.state = {
        ...window.game.state,
        screen: 'mitosis',
        score: this.result.score,
        trackId: this.result.trackId,
        progress: 1,
        elapsedMs: this.result.elapsedMs,
        atpCredits: save.atpCredits,
      };
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = h < 480 || w < 720;
    this.bgTile.setSize(w, h);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgTile.setTileScale(bgScale, bgScale);

    this.stageTitle.setPosition(w * 0.5, compact ? 30 : 48).setFontSize(compact ? '24px' : '36px');
    this.stageSub
      .setPosition(w * 0.5, compact ? 56 : 86)
      .setFontSize(compact ? '12px' : '16px')
      .setWordWrapWidth(w - 32);

    const cellY = compact ? h * 0.36 : h * 0.35;
    const cellScale = compact ? 0.3 : 0.46;
    this.cellSprite.setPosition(w * 0.5, cellY).setScale(cellScale);
    this.emitters.forEach((em) => em.setPosition(w * 0.5, cellY));

    const panelW = Math.min(w - 32, 620);
    const panelH = compact ? 92 : 122;
    const panelY = compact ? h * 0.66 : h * 0.66;
    this.statsPanel.setPosition(w * 0.5, panelY).setSize(panelW, panelH);
    this.statsText.setPosition(w * 0.5, panelY).setFontSize(compact ? '11px' : '15px');

    const btnY = compact ? h * 0.87 : h * 0.86;
    const btnH = compact ? 42 : 48;
    const gap = compact ? 10 : 16;
    const w1 = compact ? 148 : 186;
    const w2 = compact ? 144 : 176;
    const w3 = compact ? 124 : 150;
    const totalW = w1 + w2 + w3 + gap * 2;
    const x1 = w * 0.5 - totalW * 0.5 + w1 * 0.5;
    const x2 = x1 + w1 * 0.5 + gap + w2 * 0.5;
    const x3 = x2 + w2 * 0.5 + gap + w3 * 0.5;

    this.nextBtn.setPosition(x1, btnY).setSize(w1, btnH);
    this.nextLabel.setPosition(x1, btnY).setFontSize(compact ? '14px' : '17px');
    this.labBtn.setPosition(x2, btnY).setSize(w2, btnH);
    this.labLabel.setPosition(x2, btnY).setFontSize(compact ? '13px' : '16px');
    this.replayBtn.setPosition(x3, btnY).setSize(w3, btnH);
    this.replayLabel.setPosition(x3, btnY).setFontSize(compact ? '13px' : '16px');
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.bgTile.tilePositionX += dt * 42;
    this.stageTimer += dt;

    // Gentle breathing pulse on the dividing cell
    const baseScale = this.scale.height < 480 ? 0.3 : 0.46;
    this.cellSprite.setScale(baseScale * (1 + Math.sin(this.stageTimer * 4) * 0.04));

    if (this.stageIdx < MITOSIS_STAGES.length - 1 && this.stageTimer > 1.35) {
      this.stageTimer = 0;
      this.stageIdx += 1;
      const st = MITOSIS_STAGES[this.stageIdx];
      this.cellSprite.setFrame(st.frame);
      this.stageTitle.setText(st.title);
      this.stageSub.setText(st.sub);
      gameAudio.playSfx('pair_combo', { rate: 1 + this.stageIdx * 0.12 });
    }
  }
}

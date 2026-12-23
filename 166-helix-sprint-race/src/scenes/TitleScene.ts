import Phaser from 'phaser';
import { gameAudio } from '../audio';
import {
  BASE_COLORS,
  BASE_LETTERS,
  FONT_DISPLAY,
  FONT_MONO,
  formatTimeMs,
  TRACKS,
} from '../config';
import { getSave } from '../storage';

export class TitleScene extends Phaser.Scene {
  private selectedTrackId = 1;
  private bgTile!: Phaser.GameObjects.TileSprite;
  private midTile!: Phaser.GameObjects.TileSprite;
  private helixGfx!: Phaser.GameObjects.Graphics;
  private heroCart!: Phaser.GameObjects.Sprite;
  private heroHelicase!: Phaser.GameObjects.Sprite;
  private scrollT = 0;
  private uiRoot!: Phaser.GameObjects.Container;
  private starting = false;
  private trackCards: Array<{
    id: number;
    bg: Phaser.GameObjects.Rectangle;
    title: Phaser.GameObjects.Text;
    sub: Phaser.GameObjects.Text;
    best: Phaser.GameObjects.Text;
  }> = [];
  private muteLabel!: Phaser.GameObjects.Text;
  private startBtnBg!: Phaser.GameObjects.Rectangle;
  private labBtnBg!: Phaser.GameObjects.Rectangle;
  private subtitleText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private titleGlowText!: Phaser.GameObjects.Text;
  private badgeText!: Phaser.GameObjects.Text;
  private statsBarText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private startBtnLabel!: Phaser.GameObjects.Text;
  private labBtnLabel!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Rectangle;
  private keyHintPanel!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'TitleScene' });
  }

  init(data?: { trackId?: number }): void {
    this.starting = false;
    const save = getSave();
    if (data?.trackId && data.trackId >= 1 && data.trackId <= TRACKS.length) {
      this.selectedTrackId = Math.min(data.trackId, save.unlockedTrack);
    } else {
      this.selectedTrackId = Math.min(this.selectedTrackId, save.unlockedTrack);
    }
  }

  create(): void {
    const { width, height } = this.scale;
    this.trackCards = [];

    // Seamless scrolling cellular backgrounds
    this.bgTile = this.add.tileSprite(0, 0, width, height, 'bio_bg').setOrigin(0, 0);
    this.midTile = this.add
      .tileSprite(0, 0, width, height, 'bio_mid_parallax')
      .setOrigin(0, 0)
      .setAlpha(0.55);

    // Live animated neon double helix showcase behind UI
    this.helixGfx = this.add.graphics();

    // Live animated Polymerase cart & Helicase unzipper cruising on the showcase rail
    this.heroCart = this.add.sprite(width * 0.25, height * 0.56, 'polymerase_cart_anim');
    this.heroCart.play('cart_cruise');
    this.heroHelicase = this.add.sprite(width * 0.72, height * 0.56, 'helicase_unzipper_anim');
    this.heroHelicase.play('helicase_spin');

    // UI Container
    this.uiRoot = this.add.container(0, 0);

    // Top-right Mute toggle
    this.muteBtnBg = this.add
      .rectangle(0, 0, 108, 38, 0x0b1433, 0.88)
      .setStrokeStyle(2, 0x1ce8ff, 0.85)
      .setInteractive({ useHandCursor: true });
    this.muteLabel = this.add
      .text(0, 0, gameAudio.isMuted() ? 'SFX: OFF' : 'SFX: ON', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.muteBtnBg.on('pointerdown', () => {
      const muted = gameAudio.toggleMute();
      this.muteLabel.setText(muted ? 'SFX: OFF' : 'SFX: ON');
      if (!muted) gameAudio.playSfx('ui_click');
    });
    this.uiRoot.add([this.muteBtnBg, this.muteLabel]);

    // Badge + Main Title
    this.badgeText = this.add
      .text(0, 0, "DNA ZIPPER REPLICATION RACE  •  5' → 3'", {
        fontFamily: FONT_MONO,
        fontSize: '13px',
        color: '#22f58a',
        backgroundColor: '#091532cc',
        padding: { x: 12, y: 4 },
      })
      .setOrigin(0.5);

    this.titleGlowText = this.add
      .text(0, 0, 'HELIX SPRINT RACE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '52px',
        fontStyle: 'bold',
        color: '#1ce8ff',
      })
      .setOrigin(0.5)
      .setAlpha(0.28);

    this.titleText = this.add
      .text(0, 0, 'HELIX SPRINT RACE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '52px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0d224f',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 0, 'Match A↔T & C↔G on the Leading Strand • Stitch Okazaki Gaps with Ligase', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        color: '#b8dcf8',
      })
      .setOrigin(0.5);

    this.uiRoot.add([this.badgeText, this.titleGlowText, this.titleText, this.subtitleText]);

    // Base pair legend pill bar
    this.keyHintPanel = this.add.container(0, 0);
    const pillW = 92;
    const pillGap = 10;
    const totalPillW = BASE_LETTERS.length * pillW + (BASE_LETTERS.length - 1) * pillGap;
    BASE_LETTERS.forEach((letter, idx) => {
      const info = BASE_COLORS[letter];
      const cx = -totalPillW * 0.5 + pillW * 0.5 + idx * (pillW + pillGap);
      const pill = this.add
        .rectangle(cx, 0, pillW, 32, info.dark, 0.92)
        .setStrokeStyle(2, info.hex, 0.95);
      const txt = this.add
        .text(cx, 0, `${letter}  [${info.keyHint.split(' ')[0]}]`, {
          fontFamily: FONT_DISPLAY,
          fontSize: '14px',
          fontStyle: 'bold',
          color: info.css,
        })
        .setOrigin(0.5);
      this.keyHintPanel.add([pill, txt]);
    });
    this.uiRoot.add(this.keyHintPanel);

    // Track selection cards
    const save = getSave();
    for (const track of TRACKS) {
      const unlocked = track.id <= save.unlockedTrack;
      const bg = this.add
        .rectangle(0, 0, 180, 74, unlocked ? 0x0c183c : 0x0a0f24, unlocked ? 0.9 : 0.72)
        .setStrokeStyle(2, unlocked ? track.accentColor : 0x3b486b, unlocked ? 0.85 : 0.5);

      if (unlocked) {
        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerdown', () => {
          gameAudio.unlockAndPlayBgm();
          gameAudio.playSfx('ui_click');
          this.selectedTrackId = track.id;
          this.refreshTrackCards();
        });
      }

      const title = this.add
        .text(0, 0, unlocked ? track.name : `LOCKED ${track.id}`, {
          fontFamily: FONT_DISPLAY,
          fontSize: '14px',
          fontStyle: 'bold',
          color: unlocked ? '#ffffff' : '#6f7c9e',
        })
        .setOrigin(0.5);

      const sub = this.add
        .text(0, 0, unlocked ? track.subtitle : `Clear Track ${track.id - 1}`, {
          fontFamily: FONT_DISPLAY,
          fontSize: '12px',
          color: unlocked ? '#9fd3f5' : '#566282',
        })
        .setOrigin(0.5);

      const bestMs = save.bestTimesMs[track.id];
      const best = this.add
        .text(0, 0, bestMs ? `BEST ${formatTimeMs(bestMs)}` : `${track.nodeCount} BP`, {
          fontFamily: FONT_MONO,
          fontSize: '11px',
          color: bestMs ? '#22f58a' : '#85a6cc',
        })
        .setOrigin(0.5);

      this.uiRoot.add([bg, title, sub, best]);
      this.trackCards.push({ id: track.id, bg, title, sub, best });
    }

    // Primary Start CTA button
    this.startBtnBg = this.add
      .rectangle(0, 0, 236, 54, 0x10a878, 1)
      .setStrokeStyle(3, 0x22f58a, 1)
      .setInteractive({ useHandCursor: true });
    this.startBtnLabel = this.add
      .text(0, 0, 'START RACE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#04121c',
      })
      .setOrigin(0.5);

    this.startBtnBg.on('pointerover', () => this.startBtnBg.setFillStyle(0x22f58a, 1));
    this.startBtnBg.on('pointerout', () => this.startBtnBg.setFillStyle(0x10a878, 1));
    this.startBtnBg.on('pointerdown', () => this.startRace());

    // Lab Upgrades button
    this.labBtnBg = this.add
      .rectangle(0, 0, 196, 54, 0x16224d, 0.95)
      .setStrokeStyle(2, 0x1ce8ff, 0.95)
      .setInteractive({ useHandCursor: true });
    this.labBtnLabel = this.add
      .text(0, 0, 'LAB UPGRADES', {
        fontFamily: FONT_DISPLAY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#1ce8ff',
      })
      .setOrigin(0.5);

    this.labBtnBg.on('pointerover', () => this.labBtnBg.setFillStyle(0x213570, 1));
    this.labBtnBg.on('pointerout', () => this.labBtnBg.setFillStyle(0x16224d, 0.95));
    this.labBtnBg.on('pointerdown', () => {
      gameAudio.unlockAndPlayBgm();
      gameAudio.playSfx('ui_click');
      this.scene.start('LabScene', { returnTrackId: this.selectedTrackId });
    });

    this.statsBarText = this.add
      .text(0, 0, `ATP CREDITS: ${save.atpCredits}   •   HIGH SCORE: ${save.highScore}`, {
        fontFamily: FONT_MONO,
        fontSize: '13px',
        color: '#ffb82e',
        backgroundColor: '#060c22cc',
        padding: { x: 12, y: 4 },
      })
      .setOrigin(0.5);

    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.hintText = this.add
      .text(
        0,
        0,
        isCoarse
          ? 'Tap A / T / C / G buttons to match base pairs • Tap STITCH on Okazaki gaps'
          : 'Keys: A/S/D/F (or 1-4) for A/T/C/G  •  SPACE: Ligase Stitch  •  E: Molecular Pulse',
        {
          fontFamily: FONT_DISPLAY,
          fontSize: '13px',
          color: '#b8dcf8',
          backgroundColor: '#060c22cc',
          padding: { x: 12, y: 4 },
        },
      )
      .setOrigin(0.5);

    this.uiRoot.add([
      this.startBtnBg,
      this.startBtnLabel,
      this.labBtnBg,
      this.labBtnLabel,
      this.statsBarText,
      this.hintText,
    ]);

    // Keyboard shortcuts to start immediately
    this.input.keyboard?.on('keydown-ENTER', this.startRace, this);
    this.input.keyboard?.on('keydown-SPACE', this.startRace, this);

    this.refreshTrackCards();
    this.layout(width, height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.keyboard?.off('keydown-ENTER', this.startRace, this);
      this.input.keyboard?.off('keydown-SPACE', this.startRace, this);
    });

    this.publishHandleState();
  }

  private publishHandleState(): void {
    if (!window.game) return;
    const save = getSave();
    window.game.state = {
      screen: 'title',
      score: save.highScore,
      lives: 3,
      trackId: this.selectedTrackId,
      combo: 0,
      progress: 0,
      elapsedMs: 0,
      mitosisRemainingSec: TRACKS[this.selectedTrackId - 1].mitosisLimitSec,
      pulseCharge: 0,
      atpCredits: save.atpCredits,
      player: { x: 0, y: 0, speed: 0, surgeActive: false, echoCount: 0 },
    };
  }

  private startRace(): void {
    if (this.starting) return;
    this.starting = true;
    gameAudio.unlockAndPlayBgm();
    gameAudio.playSfx('ui_click');
    this.scene.start('RaceScene', { trackId: this.selectedTrackId });
  }

  private refreshTrackCards(): void {
    const save = getSave();
    for (const card of this.trackCards) {
      const track = TRACKS[card.id - 1];
      const unlocked = card.id <= save.unlockedTrack;
      const selected = card.id === this.selectedTrackId;
      if (!unlocked) {
        card.bg.setFillStyle(0x0a0f24, 0.72);
        card.bg.setStrokeStyle(2, 0x3b486b, 0.45);
      } else if (selected) {
        card.bg.setFillStyle(0x163168, 0.96);
        card.bg.setStrokeStyle(3, track.accentColor, 1);
      } else {
        card.bg.setFillStyle(0x0c183c, 0.88);
        card.bg.setStrokeStyle(2, track.accentColor, 0.55);
      }
    }
    this.publishHandleState();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = h < 480 || w < 720;

    this.bgTile.setSize(w, h);
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgTile.setTileScale(bgScale, bgScale);
    this.midTile.setSize(w, h);
    this.midTile.setTileScale(bgScale, bgScale);

    // Hero sprites scale cleanly
    const cartScale = compact ? 0.24 : 0.34;
    const heliScale = compact ? 0.2 : 0.28;
    this.heroCart.setScale(cartScale);
    this.heroHelicase.setScale(heliScale);

    // Mute button top-right with safe margin
    this.muteBtnBg.setPosition(w - 72, Math.max(28, h * 0.065));
    this.muteLabel.setPosition(this.muteBtnBg.x, this.muteBtnBg.y);

    // Title hierarchy
    const titleY = compact ? h * 0.16 : h * 0.165;
    const titleFont = compact ? '34px' : w < 900 ? '44px' : '54px';
    this.badgeText.setPosition(w * 0.5, titleY - (compact ? 30 : 44));
    this.badgeText.setFontSize(compact ? '11px' : '13px');
    this.titleGlowText.setPosition(w * 0.5, titleY + 2).setFontSize(titleFont);
    this.titleText.setPosition(w * 0.5, titleY).setFontSize(titleFont);

    this.subtitleText
      .setPosition(w * 0.5, titleY + (compact ? 28 : 42))
      .setFontSize(compact ? '13px' : '16px')
      .setWordWrapWidth(w - 40);

    // Key legend pills
    this.keyHintPanel.setPosition(w * 0.5, titleY + (compact ? 58 : 78));
    this.keyHintPanel.setScale(compact ? 0.85 : 1);

    // Track selector cards in a neat horizontal row
    const cardCount = this.trackCards.length;
    const maxRowW = Math.min(w - 32, 820);
    const cardGap = compact ? 8 : 14;
    const cardW = Math.floor((maxRowW - cardGap * (cardCount - 1)) / cardCount);
    const cardH = compact ? 58 : 74;
    const cardsY = compact ? h * 0.57 : h * 0.58;
    const startX = w * 0.5 - maxRowW * 0.5 + cardW * 0.5;

    this.trackCards.forEach((card, i) => {
      const cx = startX + i * (cardW + cardGap);
      card.bg.setPosition(cx, cardsY).setSize(cardW, cardH);
      card.title
        .setPosition(cx, cardsY - (compact ? 15 : 20))
        .setFontSize(compact ? '12px' : '14px');
      card.sub
        .setPosition(cx, cardsY + 1)
        .setFontSize(compact ? '11px' : '12px');
      card.best
        .setPosition(cx, cardsY + (compact ? 17 : 22))
        .setFontSize(compact ? '10px' : '11px');
    });

    // Primary CTA + Lab Upgrades buttons
    const btnY = compact ? h * 0.78 : h * 0.76;
    const btnH = compact ? 46 : 54;
    const startW = compact ? 196 : 236;
    const labW = compact ? 168 : 196;
    const gap = compact ? 14 : 22;
    const totalBtnW = startW + labW + gap;
    const startCx = w * 0.5 - totalBtnW * 0.5 + startW * 0.5;
    const labCx = startCx + startW * 0.5 + gap + labW * 0.5;

    this.startBtnBg.setPosition(startCx, btnY).setSize(startW, btnH);
    this.startBtnLabel.setPosition(startCx, btnY).setFontSize(compact ? '18px' : '22px');

    this.labBtnBg.setPosition(labCx, btnY).setSize(labW, btnH);
    this.labBtnLabel.setPosition(labCx, btnY).setFontSize(compact ? '15px' : '18px');

    // Bottom stats & control hint
    this.statsBarText
      .setPosition(w * 0.5, compact ? h * 0.9 : h * 0.87)
      .setFontSize(compact ? '12px' : '14px');
    this.hintText
      .setPosition(w * 0.5, compact ? h * 0.96 : h * 0.935)
      .setFontSize(compact ? '11px' : '13px')
      .setWordWrapWidth(w - 32);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.scrollT += dt;

    this.bgTile.tilePositionX += dt * 48;
    this.midTile.tilePositionX += dt * 115;

    // Draw live animated neon double helix behind the UI
    const { width, height } = this.scale;
    const centerY = height * 0.43;
    const amp = Math.min(44, height * 0.085);
    const freq = 0.011;
    const phase = this.scrollT * 3.4;

    this.helixGfx.clear();

    // Base pair rungs
    for (let x = 24; x < width; x += 36) {
      const y1 = centerY + Math.sin(x * freq - phase) * amp;
      const y2 = centerY - Math.sin(x * freq - phase) * amp;
      const color = BASE_COLORS[BASE_LETTERS[Math.floor(x / 36) % 4]].hex;
      this.helixGfx.lineStyle(2, color, 0.34);
      this.helixGfx.lineBetween(x, y1, x, y2);
    }

    // Two glowing backbone rails
    this.helixGfx.lineStyle(4, 0x1ce8ff, 0.55);
    this.helixGfx.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const y = centerY + Math.sin(x * freq - phase) * amp;
      if (x === 0) this.helixGfx.moveTo(x, y);
      else this.helixGfx.lineTo(x, y);
    }
    this.helixGfx.strokePath();

    this.helixGfx.lineStyle(4, 0xff3ca6, 0.55);
    this.helixGfx.beginPath();
    for (let x = 0; x <= width; x += 16) {
      const y = centerY - Math.sin(x * freq - phase) * amp;
      if (x === 0) this.helixGfx.moveTo(x, y);
      else this.helixGfx.lineTo(x, y);
    }
    this.helixGfx.strokePath();

    // Animate hero Polymerase cart & Helicase along the showcase helix
    const cartX = width * 0.2;
    const heliX = width * 0.8;
    const cartY = centerY + Math.sin(cartX * freq - phase) * amp;
    const heliY = centerY + Math.sin(heliX * freq - phase) * amp * 0.45;
    this.heroCart.setPosition(cartX, cartY);
    this.heroHelicase.setPosition(heliX, heliY);
  }
}

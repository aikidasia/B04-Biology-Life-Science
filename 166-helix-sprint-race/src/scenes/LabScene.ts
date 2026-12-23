import Phaser from 'phaser';
import { gameAudio } from '../audio';
import { FONT_DISPLAY, FONT_MONO, UPGRADE_DEFS } from '../config';
import { getSave, persistSave } from '../storage';
import { UpgradeId } from '../types';

interface UpgradeCardUI {
  id: UpgradeId;
  bg: Phaser.GameObjects.Rectangle;
  nameText: Phaser.GameObjects.Text;
  descText: Phaser.GameObjects.Text;
  levelText: Phaser.GameObjects.Text;
  buyBtn: Phaser.GameObjects.Rectangle;
  buyLabel: Phaser.GameObjects.Text;
}

export class LabScene extends Phaser.Scene {
  private returnTrackId = 1;
  private bgTile!: Phaser.GameObjects.TileSprite;
  private headerText!: Phaser.GameObjects.Text;
  private creditsText!: Phaser.GameObjects.Text;
  private backBtn!: Phaser.GameObjects.Rectangle;
  private backLabel!: Phaser.GameObjects.Text;
  private raceBtn!: Phaser.GameObjects.Rectangle;
  private raceLabel!: Phaser.GameObjects.Text;
  private cards: UpgradeCardUI[] = [];

  constructor() {
    super({ key: 'LabScene' });
  }

  init(data?: { returnTrackId?: number }): void {
    this.returnTrackId = data?.returnTrackId ?? 1;
  }

  create(): void {
    const { width, height } = this.scale;
    this.cards = [];

    this.bgTile = this.add.tileSprite(0, 0, width, height, 'bio_bg').setOrigin(0, 0);

    this.headerText = this.add
      .text(0, 0, 'BIO-LAB UPGRADES', {
        fontFamily: FONT_DISPLAY,
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#1ce8ff',
        stroke: '#091532',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.creditsText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_MONO,
        fontSize: '18px',
        color: '#ffb82e',
        backgroundColor: '#0b1636dd',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5);

    for (const def of UPGRADE_DEFS) {
      const bg = this.add
        .rectangle(0, 0, 260, 140, 0x0b1638, 0.94)
        .setStrokeStyle(2, def.color, 0.85);

      const nameText = this.add
        .text(0, 0, def.name, {
          fontFamily: FONT_DISPLAY,
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const descText = this.add
        .text(0, 0, def.shortDesc, {
          fontFamily: FONT_DISPLAY,
          fontSize: '13px',
          color: '#a8cbe8',
          align: 'center',
        })
        .setOrigin(0.5);

      const levelText = this.add
        .text(0, 0, '', {
          fontFamily: FONT_MONO,
          fontSize: '13px',
          color: '#22f58a',
        })
        .setOrigin(0.5);

      const buyBtn = this.add
        .rectangle(0, 0, 156, 38, 0x10a878, 1)
        .setStrokeStyle(2, 0x22f58a, 1)
        .setInteractive({ useHandCursor: true });

      const buyLabel = this.add
        .text(0, 0, '', {
          fontFamily: FONT_DISPLAY,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#04121c',
        })
        .setOrigin(0.5);

      buyBtn.on('pointerdown', () => this.purchaseUpgrade(def.id));

      this.cards.push({ id: def.id, bg, nameText, descText, levelText, buyBtn, buyLabel });
    }

    this.backBtn = this.add
      .rectangle(0, 0, 170, 48, 0x16224d, 0.95)
      .setStrokeStyle(2, 0x1ce8ff, 0.9)
      .setInteractive({ useHandCursor: true });
    this.backLabel = this.add
      .text(0, 0, 'TITLE MENU', {
        fontFamily: FONT_DISPLAY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#1ce8ff',
      })
      .setOrigin(0.5);
    this.backBtn.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      this.scene.start('TitleScene', { trackId: this.returnTrackId });
    });

    this.raceBtn = this.add
      .rectangle(0, 0, 190, 48, 0x10a878, 1)
      .setStrokeStyle(2, 0x22f58a, 1)
      .setInteractive({ useHandCursor: true });
    this.raceLabel = this.add
      .text(0, 0, 'LAUNCH RACE', {
        fontFamily: FONT_DISPLAY,
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#04121c',
      })
      .setOrigin(0.5);
    this.raceBtn.on('pointerdown', () => {
      gameAudio.playSfx('ui_click');
      this.scene.start('RaceScene', { trackId: this.returnTrackId });
    });

    this.refreshUI();
    this.layout(width, height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  private purchaseUpgrade(id: UpgradeId): void {
    const save = getSave();
    const def = UPGRADE_DEFS.find((u) => u.id === id);
    if (!def) return;
    const currentLvl = save.upgrades[id];
    if (currentLvl >= def.maxLevel) return;
    const cost = def.costs[currentLvl];
    if (save.atpCredits < cost) {
      gameAudio.playSfx('mismatch_buzz', { volume: 0.4 });
      return;
    }

    save.atpCredits -= cost;
    save.upgrades[id] = currentLvl + 1;
    void persistSave(save);
    gameAudio.playSfx('upgrade_buy');
    this.refreshUI();
  }

  private refreshUI(): void {
    const save = getSave();
    this.creditsText.setText(`ATP CREDITS: ${save.atpCredits}`);

    for (const card of this.cards) {
      const def = UPGRADE_DEFS.find((u) => u.id === card.id)!;
      const lvl = save.upgrades[card.id];
      const pips = '■'.repeat(lvl) + '□'.repeat(def.maxLevel - lvl);
      card.levelText.setText(`LVL ${lvl}/${def.maxLevel}  ${pips}`);

      if (lvl >= def.maxLevel) {
        card.buyBtn.setFillStyle(0x1f2f57, 0.9);
        card.buyBtn.setStrokeStyle(2, 0x5c75a8, 0.7);
        card.buyLabel.setText('MAXED').setColor('#9ab3d9');
      } else {
        const cost = def.costs[lvl];
        const canAfford = save.atpCredits >= cost;
        card.buyBtn.setFillStyle(canAfford ? 0x10a878 : 0x222c4a, 1);
        card.buyBtn.setStrokeStyle(2, canAfford ? 0x22f58a : 0x55648a, 1);
        card.buyLabel.setText(`UPGRADE • ${cost} ATP`).setColor(canAfford ? '#04121c' : '#8091b5');
      }
    }

    if (window.game) {
      window.game.state = {
        ...window.game.state,
        screen: 'lab',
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

    this.headerText.setPosition(w * 0.5, compact ? 34 : 52).setFontSize(compact ? '26px' : '36px');
    this.creditsText
      .setPosition(w * 0.5, compact ? 70 : 102)
      .setFontSize(compact ? '14px' : '18px');

    // 2x2 Grid of upgrade cards
    const cols = 2;
    const gridW = Math.min(w - 32, 740);
    const gapX = compact ? 12 : 20;
    const gapY = compact ? 10 : 18;
    const cardW = Math.floor((gridW - gapX) / cols);
    const cardH = compact ? 104 : 148;
    const gridTop = compact ? 98 : 144;
    const startX = w * 0.5 - gridW * 0.5 + cardW * 0.5;

    this.cards.forEach((card, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = startX + col * (cardW + gapX);
      const cy = gridTop + cardH * 0.5 + row * (cardH + gapY);

      card.bg.setPosition(cx, cy).setSize(cardW, cardH);
      card.nameText
        .setPosition(cx, cy - cardH * 0.32)
        .setFontSize(compact ? '14px' : '17px');
      card.descText
        .setPosition(cx, cy - cardH * 0.08)
        .setFontSize(compact ? '11px' : '13px')
        .setWordWrapWidth(cardW - 20);
      card.levelText
        .setPosition(cx, cy + cardH * 0.12)
        .setFontSize(compact ? '11px' : '13px');
      card.buyBtn
        .setPosition(cx, cy + cardH * 0.34)
        .setSize(Math.min(cardW - 24, 174), compact ? 30 : 36);
      card.buyLabel
        .setPosition(cx, cy + cardH * 0.34)
        .setFontSize(compact ? '12px' : '14px');
    });

    const footerY = Math.min(h - (compact ? 28 : 44), gridTop + cardH * 2 + gapY + (compact ? 38 : 54));
    this.backBtn.setPosition(w * 0.5 - 102, footerY).setSize(166, compact ? 42 : 48);
    this.backLabel.setPosition(this.backBtn.x, footerY);
    this.raceBtn.setPosition(w * 0.5 + 102, footerY).setSize(186, compact ? 42 : 48);
    this.raceLabel.setPosition(this.raceBtn.x, footerY);
  }

  update(_time: number, delta: number): void {
    this.bgTile.tilePositionX += (Math.min(delta, 50) / 1000) * 35;
  }
}

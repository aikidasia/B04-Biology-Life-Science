import Phaser from 'phaser';
import { getDisplayGenotype, getSpriteKey } from '../genetics';
import type { BloomEvent, GameController } from '../gameController';

interface PlotVisual {
  index: number;
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  selectionRing: Phaser.GameObjects.Ellipse;
  glowHalo: Phaser.GameObjects.Ellipse;
  potSprite: Phaser.GameObjects.Image;
  labelBg: Phaser.GameObjects.Rectangle;
  labelText: Phaser.GameObjects.Text;
  mysteryBadge: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  baseY: number;
}

export class GreenhouseScene extends Phaser.Scene {
  private controller!: GameController;
  private bg!: Phaser.GameObjects.Image;
  private tableGraphics!: Phaser.GameObjects.Graphics;
  private plotVisuals: PlotVisual[] = [];
  private botanist!: Phaser.GameObjects.Image;
  private scholar!: Phaser.GameObjects.Image;
  private scholarLabel!: Phaser.GameObjects.Text;
  private dustMotes: Array<{ obj: Phaser.GameObjects.Arc; vx: number; vy: number; phase: number }> = [];
  private goldenFlashRect!: Phaser.GameObjects.Rectangle;

  private botanistTargetX = 0;
  private botanistTargetY = 0;
  private elapsed = 0;

  private boundOnState = () => this.syncFromState();
  private boundOnBloom = (ev: BloomEvent) => this.playBloomVfx(ev);
  private boundOnBotanistMove = (plotIdx: number) => this.moveBotanistToPlot(plotIdx);
  private boundOnResize = () => this.layoutScene();

  constructor() {
    super({ key: 'GreenhouseScene' });
  }

  public setController(ctrl: GameController): void {
    this.controller = ctrl;
  }

  preload(): void {
    this.load.image('conservatory_floor', 'assets/backgrounds/conservatory_floor.png');
    this.load.image('pot_empty', 'assets/sprites/pot_empty.png');
    this.load.image('pea_purple', 'assets/sprites/pea_purple.png');
    this.load.image('pea_white', 'assets/sprites/pea_white.png');
    this.load.image('pea_dwarf_purple', 'assets/sprites/pea_dwarf_purple.png');
    this.load.image('pea_dwarf_white', 'assets/sprites/pea_dwarf_white.png');
    this.load.image('snapdragon_striped', 'assets/sprites/snapdragon_striped.png');
    this.load.image('snapdragon_crimson', 'assets/sprites/snapdragon_crimson.png');
    this.load.image('snapdragon_ivory', 'assets/sprites/snapdragon_ivory.png');
    this.load.image('botanist', 'assets/sprites/botanist.png');
    this.load.image('scholar_npc', 'assets/sprites/scholar_npc.png');
  }

  create(): void {
    this.plotVisuals = [];
    this.dustMotes = [];
    this.elapsed = 0;

    // Soft golden glow texture for particles (check existence across restarts)
    if (!this.textures.exists('sparkle_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffe999, 1);
      g.fillCircle(12, 12, 10);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(12, 12, 5);
      g.generateTexture('sparkle_dot', 24, 24);
      g.destroy();
    }

    // 1. Sunlit Conservatory Floor Background
    this.bg = this.add.image(0, 0, 'conservatory_floor').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Wooden Potting Tables Graphics Layer
    this.tableGraphics = this.add.graphics().setDepth(2);

    // 3. Create 16 Plot Containers (unlocked ones visible, locked ones subtly dimmed)
    for (let i = 0; i < 16; i++) {
      const container = this.add.container(0, 0).setDepth(10 + i);
      const shadow = this.add.ellipse(0, 12, 74, 26, 0x2d1c0e, 0.32);
      const glowHalo = this.add.ellipse(0, 4, 88, 42, 0xf7d56b, 0);
      const selectionRing = this.add.ellipse(0, 10, 84, 34, 0x000000, 0);
      selectionRing.setStrokeStyle(3.5, 0xf5cb5c, 1);
      selectionRing.setVisible(false);

      const potSprite = this.add.image(0, 14, 'pot_empty').setOrigin(0.5, 0.88);

      const labelBg = this.add.rectangle(0, 32, 84, 20, 0x3b2414, 0.86).setStrokeStyle(1.5, 0xd4a44a, 0.9);
      const labelText = this.add
        .text(0, 32, 'Empty', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#fdf6e6',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5);

      const mysteryBadge = this.add
        .text(22, -46, 'T?', {
          fontFamily: 'Spectral, serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#fff6d6',
          backgroundColor: '#a84725',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      const hitZone = this.add.zone(0, -10, 96, 108).setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', () => {
        this.controller?.handlePlotClick(i);
      });
      hitZone.on('pointerover', () => {
        if (this.controller?.screen === 'playing' && !this.controller.activePunnett) {
          this.tweens.add({
            targets: potSprite,
            y: 9,
            duration: 110,
            ease: 'Sine.easeOut',
          });
        }
      });
      hitZone.on('pointerout', () => {
        this.tweens.add({
          targets: potSprite,
          y: 14,
          duration: 120,
          ease: 'Sine.easeOut',
        });
      });

      container.add([shadow, glowHalo, selectionRing, potSprite, labelBg, labelText, mysteryBadge, hitZone]);

      this.plotVisuals.push({
        index: i,
        container,
        shadow,
        selectionRing,
        glowHalo,
        potSprite,
        labelBg,
        labelText,
        mysteryBadge,
        hitZone,
        baseY: 0,
      });
    }

    // 4. Cheerful Abbey Botanist & Visiting Scholar NPC
    this.botanist = this.add.image(0, 0, 'botanist').setOrigin(0.5, 0.85).setDepth(40);
    this.scholar = this.add.image(0, 0, 'scholar_npc').setOrigin(0.5, 0.85).setDepth(40).setVisible(false);
    this.scholarLabel = this.add
      .text(0, 0, 'Scholar Cedric', {
        fontFamily: 'Spectral, serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fdf3e2',
        backgroundColor: '#522938',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(41)
      .setVisible(false);

    // 5. Floating Sunlit Dust Motes
    for (let i = 0; i < 22; i++) {
      const mote = this.add
        .circle(
          Phaser.Math.Between(0, this.scale.width || 1280),
          Phaser.Math.Between(0, this.scale.height || 720),
          Phaser.Math.FloatBetween(1.8, 3.6),
          0xfff3c4,
          Phaser.Math.FloatBetween(0.25, 0.6)
        )
        .setDepth(45);
      this.dustMotes.push({
        obj: mote,
        vx: Phaser.Math.FloatBetween(6, 16),
        vy: Phaser.Math.FloatBetween(-6, 6),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // 6. Golden Screen Flash Overlay
    this.goldenFlashRect = this.add
      .rectangle(0, 0, 100, 100, 0xffe484, 0)
      .setOrigin(0, 0)
      .setDepth(60);

    // Bind events & clean up on shutdown
    this.scale.on('resize', this.boundOnResize);
    if (this.controller) {
      this.controller.on('state', this.boundOnState);
      this.controller.on('bloom', this.boundOnBloom);
      this.controller.on('botanist_move', this.boundOnBotanistMove);
    }

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.boundOnResize);
      if (this.controller) {
        this.controller.off('state', this.boundOnState);
        this.controller.off('bloom', this.boundOnBloom);
        this.controller.off('botanist_move', this.boundOnBotanistMove);
      }
    });

    this.layoutScene();
    this.syncFromState();
  }

  private layoutScene(): void {
    const w = Math.max(320, this.scale.width);
    const h = Math.max(320, this.scale.height);

    // Cover background seamlessly
    const scaleX = w / 2048;
    const scaleY = h / 1024;
    const bgScale = Math.max(scaleX, scaleY);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    this.goldenFlashRect.setSize(w, h);

    // Compute responsive conservatory potting grid inside safe HUD area
    const isNarrow = w < 720;
    const topSafe = isNarrow ? 132 : 96;
    const bottomSafe = isNarrow ? 128 : 94;
    const availW = w - (isNarrow ? 36 : 210);
    const availH = Math.max(180, h - topSafe - bottomSafe);

    const unlockedCount = this.controller ? this.controller.getUnlockedPlotCount() : 8;
    const cols = unlockedCount <= 8 ? 4 : unlockedCount <= 12 ? 4 : 4;
    const rows = Math.ceil(unlockedCount / cols);

    const cellW = Math.min(150, availW / cols);
    const cellH = Math.min(138, availH / Math.max(2, rows));
    const gridW = cols * cellW;
    const gridH = rows * cellH;
    const startX = w * 0.5 - gridW * 0.5 + cellW * 0.5;
    const startY = topSafe + availH * 0.5 - gridH * 0.5 + cellH * 0.5 + 8;

    // Draw warm wooden potting benches beneath the rows
    this.tableGraphics.clear();
    const benchPadX = 24;
    const benchPadY = 18;
    const bx = w * 0.5 - gridW * 0.5 - benchPadX;
    const by = startY - cellH * 0.5 - benchPadY;
    const bw = gridW + benchPadX * 2;
    const bh = gridH + benchPadY * 2;

    // Soft bench drop shadow
    this.tableGraphics.fillStyle(0x28180a, 0.3);
    this.tableGraphics.fillRoundedRect(bx + 6, by + 10, bw, bh, 18);

    // Rich cedar greenhouse bench surface
    this.tableGraphics.fillStyle(0x7d5333, 0.92);
    this.tableGraphics.fillRoundedRect(bx, by, bw, bh, 16);
    this.tableGraphics.lineStyle(4, 0x4b2f1c, 1);
    this.tableGraphics.strokeRoundedRect(bx, by, bw, bh, 16);

    // Inner brass trim
    this.tableGraphics.lineStyle(1.5, 0xd4a44a, 0.55);
    this.tableGraphics.strokeRoundedRect(bx + 7, by + 7, bw - 14, bh - 14, 12);

    // Subtle wooden plank lines
    this.tableGraphics.lineStyle(1, 0x5c3b22, 0.45);
    for (let r = 1; r < rows; r++) {
      const py = by + benchPadY + r * cellH;
      this.tableGraphics.lineBetween(bx + 12, py, bx + bw - 12, py);
    }

    // Position plot visuals
    const potScaleBase = Math.min(cellW, cellH) / 138;
    for (let i = 0; i < this.plotVisuals.length; i++) {
      const pv = this.plotVisuals[i];
      if (i < unlockedCount) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const px = startX + col * cellW;
        const py = startY + row * cellH;
        pv.container.setVisible(true).setPosition(px, py).setScale(Math.max(0.72, Math.min(1.1, potScaleBase)));
        pv.baseY = py;
      } else {
        pv.container.setVisible(false);
      }
    }

    // Position Botanist on left side of bench & Scholar on right side
    const charScale = Math.max(0.36, Math.min(0.62, h / 1150));
    const botX = isNarrow ? Math.max(54, bx - 10) : Math.max(72, bx - 64);
    const botY = startY + gridH * 0.45;
    this.botanist.setScale(charScale);
    if (this.botanistTargetX === 0 && this.botanistTargetY === 0) {
      this.botanist.setPosition(botX, botY);
    }
    this.botanistTargetX = botX;
    this.botanistTargetY = botY;

    const schX = Math.min(w - 68, bx + bw + 66);
    const schY = startY + gridH * 0.42;
    this.scholar.setPosition(schX, schY).setScale(charScale * 0.96);
    this.scholarLabel.setPosition(schX, schY + 18);
  }

  private moveBotanistToPlot(plotIdx: number): void {
    const pv = this.plotVisuals[plotIdx];
    if (!pv || !pv.container.visible) return;
    // Gently lean / hop botanist toward the bench
    this.tweens.add({
      targets: this.botanist,
      y: this.botanistTargetY - 12,
      duration: 130,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  private syncFromState(): void {
    if (!this.controller || this.plotVisuals.length === 0) return;

    this.layoutScene();

    for (let i = 0; i < this.plotVisuals.length; i++) {
      const slot = this.controller.plots[i];
      const pv = this.plotVisuals[i];
      if (!slot || !slot.unlocked) {
        pv.container.setVisible(false);
        continue;
      }
      pv.container.setVisible(true);

      const selIdx = this.controller.selectedPlots.indexOf(i);
      if (selIdx === 0) {
        pv.selectionRing.setVisible(true).setStrokeStyle(4, 0xf5cb5c, 1);
      } else if (selIdx === 1) {
        pv.selectionRing.setVisible(true).setStrokeStyle(4, 0x67c27c, 1);
      } else {
        pv.selectionRing.setVisible(false);
      }

      if (!slot.plant) {
        pv.potSprite.setTexture('pot_empty').setScale(0.27);
        pv.labelText.setText('Empty Pot');
        pv.labelBg.setFillStyle(0x3b2414, 0.72);
        pv.mysteryBadge.setVisible(false);
        pv.glowHalo.setFillStyle(0xf7d56b, 0);
      } else {
        const key = getSpriteKey(slot.plant.genotype);
        const spriteScale = key === 'pea_white' ? 0.46 : 0.44;
        pv.potSprite.setTexture(key).setScale(spriteScale);

        const gText = getDisplayGenotype(slot.plant.genotype);
        pv.labelText.setText(gText);
        pv.labelBg.setFillStyle(slot.plant.genotype.rareMutation ? 0x6b4714 : 0x3b2414, 0.9);
        pv.mysteryBadge.setVisible(Boolean(slot.plant.genotype.mysteryHeight));
        pv.glowHalo.setFillStyle(0xf7d56b, slot.plant.genotype.rareMutation ? 0.28 : 0);
      }
    }

    // Show visiting Scholar Cedric during active Seasonal Festival races
    const showScholar = this.controller.festival.active;
    this.scholar.setVisible(showScholar);
    this.scholarLabel.setVisible(showScholar);

    if (window.game) {
      window.game.state.player = {
        x: Math.round(this.botanist.x),
        y: Math.round(this.botanist.y),
      };
    }
  }

  private playBloomVfx(ev: BloomEvent): void {
    // Golden screen flash on rare mutations / order completion
    if (ev.goldenFlash) {
      this.goldenFlashRect.setAlpha(0.36);
      this.tweens.add({
        targets: this.goldenFlashRect,
        alpha: 0,
        duration: 520,
        ease: 'Cubic.easeOut',
      });
    }

    for (const idx of ev.plotIndices) {
      const pv = this.plotVisuals[idx];
      if (!pv || !pv.container.visible) continue;

      // Soft particle glow around altered pots
      pv.glowHalo.setFillStyle(ev.rare ? 0xffe478 : 0x9be28d, 0.65);
      this.tweens.add({
        targets: pv.glowHalo,
        alpha: 0.18,
        duration: 900,
        ease: 'Sine.easeOut',
      });

      // Pop bounce on newly bloomed pot
      this.tweens.add({
        targets: pv.potSprite,
        scaleY: pv.potSprite.scaleY * 1.18,
        scaleX: pv.potSprite.scaleX * 0.92,
        duration: 150,
        yoyo: true,
        ease: 'Back.easeOut',
      });

      // Shimmering petal/pollen burst particles
      const emitter = this.add.particles(pv.container.x, pv.container.y - 16, 'sparkle_dot', {
        speed: { min: 35, max: 120 },
        angle: { min: 200, max: 340 },
        scale: { start: ev.rare ? 0.75 : 0.5, end: 0 },
        alpha: { start: 0.95, end: 0 },
        tint: ev.rare ? [0xffe478, 0xffb84d, 0xffffff] : [0xfff0a6, 0x9fe095, 0xd8a8f5],
        lifespan: 750,
        quantity: ev.rare ? 16 : 9,
        emitting: false,
      });
      emitter.setDepth(50);
      emitter.explode(ev.rare ? 16 : 9);
      this.time.delayedCall(900, () => emitter.destroy());
    }

    if (ev.popupText && ev.plotIndices.length > 0) {
      const firstPv = this.plotVisuals[ev.plotIndices[0]];
      if (firstPv) {
        const pop = this.add
          .text(firstPv.container.x, firstPv.container.y - 54, ev.popupText, {
            fontFamily: 'Spectral, serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#fff9df',
            stroke: '#4b2d15',
            strokeThickness: 4,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(55);

        this.tweens.add({
          targets: pop,
          y: pop.y - 42,
          alpha: 0,
          duration: 1250,
          ease: 'Cubic.easeOut',
          onComplete: () => pop.destroy(),
        });
      }
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.1, delta / 1000);
    this.elapsed += dt;

    this.controller?.step(dt);

    // Gentle breeze sway on flowering pots
    for (let i = 0; i < this.plotVisuals.length; i++) {
      const pv = this.plotVisuals[i];
      if (!pv.container.visible) continue;
      const slot = this.controller?.plots[i];
      if (slot?.plant) {
        pv.potSprite.rotation = Math.sin(this.elapsed * 2.1 + i * 0.9) * 0.028;
      } else {
        pv.potSprite.rotation = 0;
      }
    }

    // Subtle idle breathing on Botanist and Scholar
    if (this.botanist) {
      this.botanist.rotation = Math.sin(this.elapsed * 1.7) * 0.015;
    }
    if (this.scholar?.visible) {
      this.scholar.rotation = Math.sin(this.elapsed * 2.3 + 1.2) * 0.02;
    }

    // Sunlit dust motes drifting across the conservatory
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    for (const m of this.dustMotes) {
      m.obj.x += m.vx * dt;
      m.obj.y += (m.vy + Math.sin(this.elapsed * 1.4 + m.phase) * 8) * dt;
      if (m.obj.x > w + 10) m.obj.x = -10;
      if (m.obj.y < -10) m.obj.y = h + 10;
      if (m.obj.y > h + 10) m.obj.y = -10;
    }
  }
}

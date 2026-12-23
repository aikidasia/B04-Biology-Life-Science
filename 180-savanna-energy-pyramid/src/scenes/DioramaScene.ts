import Phaser from 'phaser';
import { formatKcalShort } from '../simulation';
import { EnergyReport, SeasonConfig, TierStatus, TrophicAllocation } from '../types';

interface TierRect {
  cx: number;
  topY: number;
  bottomY: number;
  topW: number;
  bottomW: number;
}

interface HeatWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  tier: 1 | 2;
  side: -1 | 1;
}

interface EnergyOrb {
  t: number;
  speed: number;
  tier: 1 | 2; // 1 = grass->zebra, 2 = zebra->lion
  offsetX: number;
  size: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
}

export interface DioramaCallbacks {
  onSimPhaseSound?: (phase: 'drought' | 'transfer1' | 'transfer2') => void;
  onSimComplete?: () => void;
}

export class DioramaScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private gfxBack!: Phaser.GameObjects.Graphics;
  private gfxTiers!: Phaser.GameObjects.Graphics;
  private gfxVfx!: Phaser.GameObjects.Graphics;

  private grassSprites: Phaser.GameObjects.Image[] = [];
  private feedSprites: Phaser.GameObjects.Image[] = [];
  private zebraSprites: Phaser.GameObjects.Image[] = [];
  private lionSprites: Phaser.GameObjects.Image[] = [];

  private tierLabels: {
    t1Title: Phaser.GameObjects.Text;
    t1Kcal: Phaser.GameObjects.Text;
    t2Title: Phaser.GameObjects.Text;
    t2Kcal: Phaser.GameObjects.Text;
    t3Title: Phaser.GameObjects.Text;
    t3Kcal: Phaser.GameObjects.Text;
    heat1L: Phaser.GameObjects.Text;
    heat1R: Phaser.GameObjects.Text;
    heat2L: Phaser.GameObjects.Text;
    heat2R: Phaser.GameObjects.Text;
    arrow1: Phaser.GameObjects.Text;
    arrow2: Phaser.GameObjects.Text;
    sunTag: Phaser.GameObjects.Text;
  } | null = null;

  private tier1Rect: TierRect = { cx: 400, topY: 420, bottomY: 560, topW: 480, bottomW: 580 };
  private tier2Rect: TierRect = { cx: 400, topY: 260, bottomY: 390, topW: 320, bottomW: 420 };
  private tier3Rect: TierRect = { cx: 400, topY: 115, bottomY: 230, topW: 165, bottomW: 255 };

  private heatWisps: HeatWisp[] = [];
  private energyOrbs: EnergyOrb[] = [];
  private dustMotes: DustMote[] = [];

  private currentSeason: SeasonConfig | null = null;
  private currentAlloc: TrophicAllocation = { acres: 120, zebras: 12, lions: 2, feedBales: 0 };
  private currentReport: EnergyReport | null = null;
  private dockVisible = false;

  private elapsed = 0;
  private simActive = false;
  private simElapsed = 0;
  private readonly simDuration = 2.4;
  private simSoundFlags = { drought: false, transfer1: false, transfer2: false };
  private callbacks: DioramaCallbacks = {};

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'DioramaScene' });
  }

  public setCallbacks(cb: DioramaCallbacks): void {
    this.callbacks = cb;
  }

  public preload(): void {
    this.load.image('savanna_bg', 'assets/backgrounds/savanna_bg.png');
    this.load.image('lion', 'assets/sprites/lion.png');
    this.load.image('zebra', 'assets/sprites/zebra.png');
    this.load.image('grass_tuft', 'assets/sprites/grass_tuft.png');
    this.load.image('hay_bale', 'assets/sprites/hay_bale.png');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.elapsed = 0;
    this.simActive = false;
    this.simElapsed = 0;
    this.grassSprites = [];
    this.feedSprites = [];
    this.zebraSprites = [];
    this.lionSprites = [];
    this.heatWisps = [];
    this.energyOrbs = [];
    this.dustMotes = [];

    this.bgImage = this.add.image(0, 0, 'savanna_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.gfxBack = this.add.graphics().setDepth(2);
    this.gfxTiers = this.add.graphics().setDepth(5);
    this.gfxVfx = this.add.graphics().setDepth(20);

    // Pre-allocate sprite pools so allocation changes are instant and GC-free
    for (let i = 0; i < 12; i++) {
      const s = this.add.image(0, 0, 'grass_tuft').setOrigin(0.5, 0.92).setDepth(10).setVisible(false);
      this.grassSprites.push(s);
    }
    for (let i = 0; i < 5; i++) {
      const s = this.add.image(0, 0, 'hay_bale').setOrigin(0.5, 0.92).setDepth(12).setVisible(false);
      this.feedSprites.push(s);
    }
    for (let i = 0; i < 8; i++) {
      const s = this.add.image(0, 0, 'zebra').setOrigin(0.5, 0.92).setDepth(11).setVisible(false);
      this.zebraSprites.push(s);
    }
    for (let i = 0; i < 6; i++) {
      const s = this.add.image(0, 0, 'lion').setOrigin(0.5, 0.92).setDepth(11).setVisible(false);
      this.lionSprites.push(s);
    }

    const titleStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, serif',
      fontSize: '15px',
      color: '#fff4d4',
      stroke: '#2b1608',
      strokeThickness: 4,
    };
    const kcalStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#ffffff',
      stroke: '#1e0e04',
      strokeThickness: 3,
    };
    const heatStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '11px',
      color: '#ffd0a6',
      backgroundColor: 'rgba(110, 32, 12, 0.72)',
      padding: { x: 5, y: 2 },
    };
    const arrowStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#2b1506',
      backgroundColor: '#ffd970',
      padding: { x: 6, y: 2 },
    };

    this.tierLabels = {
      t1Title: this.add.text(0, 0, 'PRODUCERS · SUNLIT GRASS', titleStyle).setOrigin(0.5, 0.5).setDepth(16),
      t1Kcal: this.add.text(0, 0, '120k kcal', kcalStyle).setOrigin(0.5, 0.5).setDepth(17),
      t2Title: this.add.text(0, 0, 'PRIMARY CONSUMERS · ZEBRAS', titleStyle).setOrigin(0.5, 0.5).setDepth(16),
      t2Kcal: this.add.text(0, 0, '12k / 12k kcal', kcalStyle).setOrigin(0.5, 0.5).setDepth(17),
      t3Title: this.add.text(0, 0, 'APEX PREDATORS · LIONS', titleStyle).setOrigin(0.5, 0.5).setDepth(16),
      t3Kcal: this.add.text(0, 0, '1.2k / 2k kcal', kcalStyle).setOrigin(0.5, 0.5).setDepth(17),
      heat1L: this.add.text(0, 0, '-90% HEAT', heatStyle).setOrigin(1, 0.5).setDepth(22),
      heat1R: this.add.text(0, 0, '-90% HEAT', heatStyle).setOrigin(0, 0.5).setDepth(22),
      heat2L: this.add.text(0, 0, '-90% HEAT', heatStyle).setOrigin(1, 0.5).setDepth(22),
      heat2R: this.add.text(0, 0, '-90% HEAT', heatStyle).setOrigin(0, 0.5).setDepth(22),
      arrow1: this.add.text(0, 0, '▲ 10% ENERGY', arrowStyle).setOrigin(0.5, 0.5).setDepth(22),
      arrow2: this.add.text(0, 0, '▲ 10% ENERGY', arrowStyle).setOrigin(0.5, 0.5).setDepth(22),
      sunTag: this.add.text(0, 0, '☀ SOLAR INPUT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#ffe89e',
        stroke: '#3a1d06',
        strokeThickness: 3,
      }).setOrigin(0.5, 0.5).setDepth(16),
    };

    // Seed continuous energy orbs & dust motes
    for (let i = 0; i < 14; i++) {
      this.energyOrbs.push({
        t: (i % 7) / 7,
        speed: 0.42 + (i % 3) * 0.08,
        tier: i < 7 ? 1 : 2,
        offsetX: ((i % 5) - 2) * 14,
        size: 3.2 + (i % 2) * 1.4,
      });
    }
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random() * this.scale.width,
        y: Math.random() * this.scale.height,
        vx: 14 + Math.random() * 22,
        vy: -4 + Math.random() * 8,
        alpha: 0.18 + Math.random() * 0.35,
        size: 1.5 + Math.random() * 2.5,
      });
    }

    this.layoutDiorama(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutDiorama(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  public setDockVisible(visible: boolean): void {
    this.dockVisible = visible;
    if (this.scene?.isActive() && this.bgImage) {
      this.layoutDiorama(this.scale.width, this.scale.height);
    }
  }

  public syncState(season: SeasonConfig, alloc: TrophicAllocation, report: EnergyReport): void {
    this.currentSeason = season;
    this.currentAlloc = { ...alloc };
    this.currentReport = report;
    if (this.scene?.isActive() && this.tierLabels) {
      this.updateEntitiesAndLabels();
    }
  }

  public startSeasonSimulation(): void {
    this.simActive = true;
    this.simElapsed = 0;
    this.simSoundFlags = { drought: false, transfer1: false, transfer2: false };
  }

  public isSimulating(): boolean {
    return this.simActive;
  }

  public stepDeterministic(dtSeconds: number): void {
    this.advanceScene(dtSeconds);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.advanceScene(dt);
  }

  private advanceScene(dt: number): void {
    if (!this.bgImage || !this.gfxTiers) return;
    this.elapsed += dt;

    if (this.simActive) {
      this.simElapsed += dt;

      if (!this.simSoundFlags.drought && this.simElapsed >= 0.08) {
        this.simSoundFlags.drought = true;
        if (this.currentSeason && this.currentSeason.droughtPenalty > 0) {
          this.callbacks.onSimPhaseSound?.('drought');
        }
      }
      if (!this.simSoundFlags.transfer1 && this.simElapsed >= 0.8) {
        this.simSoundFlags.transfer1 = true;
        this.callbacks.onSimPhaseSound?.('transfer1');
      }
      if (!this.simSoundFlags.transfer2 && this.simElapsed >= 1.6) {
        this.simSoundFlags.transfer2 = true;
        this.callbacks.onSimPhaseSound?.('transfer2');
      }
      if (this.simElapsed >= this.simDuration) {
        this.simActive = false;
        this.callbacks.onSimComplete?.();
      }
    }

    this.updateHeatWisps(dt);
    this.updateEnergyOrbs(dt);
    this.updateDustMotes(dt);
    this.animateSprites();
    this.renderDiorama();
  }

  private layoutDiorama(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover background seamlessly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Reserve right dock width when playing so pyramid stays completely clear
    const isShortLandscape = h <= 460;
    const isCompact = w <= 900 || h <= 500;
    const dockReserve = this.dockVisible
      ? Math.min(isShortLandscape ? 356 : isCompact ? 292 : 338, w * 0.45)
      : 0;
    const availW = Math.max(280, w - dockReserve - 20);
    const cx = 12 + availW * 0.5;

    const topSafe = isShortLandscape ? 42 : isCompact ? 50 : 68;
    const bottomSafe = isShortLandscape ? 12 : isCompact ? 38 : 54;
    const availH = Math.max(220, h - topSafe - bottomSafe);

    const maxBaseW = Math.min(availW * 0.80, availH * 1.18, 640);
    const gap = Math.max(18, availH * 0.068);
    const tierH = (availH - gap * 2 - 18) / 3;

    const t3Top = topSafe + 18;
    const t3Bot = t3Top + tierH;
    const t2Top = t3Bot + gap;
    const t2Bot = t2Top + tierH;
    const t1Top = t2Bot + gap;
    const t1Bot = t1Top + tierH;

    this.tier3Rect = { cx, topY: t3Top, bottomY: t3Bot, topW: maxBaseW * 0.36, bottomW: maxBaseW * 0.48 };
    this.tier2Rect = { cx, topY: t2Top, bottomY: t2Bot, topW: maxBaseW * 0.55, bottomW: maxBaseW * 0.71 };
    this.tier1Rect = { cx, topY: t1Top, bottomY: t1Bot, topW: maxBaseW * 0.79, bottomW: maxBaseW * 0.98 };

    if (this.tierLabels) {
      const compactFont = isCompact ? '12px' : '15px';
      const compactKcal = isCompact ? '10.5px' : '12px';
      const compactTag = isCompact ? '9.5px' : '11px';

      this.tierLabels.t1Title.setFontSize(compactFont);
      this.tierLabels.t2Title.setFontSize(compactFont);
      this.tierLabels.t3Title.setFontSize(compactFont);
      this.tierLabels.t1Kcal.setFontSize(compactKcal);
      this.tierLabels.t2Kcal.setFontSize(compactKcal);
      this.tierLabels.t3Kcal.setFontSize(compactKcal);
      this.tierLabels.heat1L.setFontSize(compactTag);
      this.tierLabels.heat1R.setFontSize(compactTag);
      this.tierLabels.heat2L.setFontSize(compactTag);
      this.tierLabels.heat2R.setFontSize(compactTag);
      this.tierLabels.arrow1.setFontSize(compactTag);
      this.tierLabels.arrow2.setFontSize(compactTag);

      this.tierLabels.sunTag.setPosition(cx, topSafe - 2);
      this.tierLabels.t3Title.setPosition(cx, t3Top + 12);
      this.tierLabels.t2Title.setPosition(cx, t2Top + 12);
      this.tierLabels.t1Title.setPosition(cx, t1Top + 12);

      this.tierLabels.t3Kcal.setPosition(cx, t3Bot - 13);
      this.tierLabels.t2Kcal.setPosition(cx, t2Bot - 13);
      this.tierLabels.t1Kcal.setPosition(cx, t1Bot - 13);

      this.tierLabels.arrow2.setPosition(cx, (t2Top + t3Bot) * 0.5);
      this.tierLabels.arrow1.setPosition(cx, (t1Top + t2Bot) * 0.5);

      const showSideTags = availW > 390;
      this.tierLabels.heat1L.setVisible(showSideTags).setPosition(cx - this.tier1Rect.topW * 0.52, t1Top + 16);
      this.tierLabels.heat1R.setVisible(showSideTags).setPosition(cx + this.tier1Rect.topW * 0.52, t1Top + 16);
      this.tierLabels.heat2L.setVisible(showSideTags).setPosition(cx - this.tier2Rect.topW * 0.53, t2Top + 16);
      this.tierLabels.heat2R.setVisible(showSideTags).setPosition(cx + this.tier2Rect.topW * 0.53, t2Top + 16);
    }

    this.updateEntitiesAndLabels();
  }

  private updateEntitiesAndLabels(): void {
    if (!this.tierLabels || !this.currentReport || !this.currentSeason) return;
    const alloc = this.currentAlloc;
    const report = this.currentReport;
    const isDrought = this.currentSeason.droughtPenalty > 0;

    // Grass tufts (1..12 visible based on acres)
    const visibleGrass = Math.min(this.grassSprites.length, Math.max(1, Math.ceil(alloc.acres / 45)));
    const t1H = this.tier1Rect.bottomY - this.tier1Rect.topY;
    const grassScale = Phaser.Math.Clamp((t1H * 0.62) / 256, 0.16, 0.36);
    const grassSpan = this.tier1Rect.topW * 0.76;
    const grassBaseY = this.tier1Rect.bottomY - 24;

    for (let i = 0; i < this.grassSprites.length; i++) {
      const spr = this.grassSprites[i];
      if (i < visibleGrass) {
        const frac = visibleGrass === 1 ? 0.5 : i / (visibleGrass - 1);
        const x = this.tier1Rect.cx - grassSpan * 0.5 + frac * grassSpan;
        spr.setVisible(true).setPosition(x, grassBaseY + (i % 2 === 0 ? 0 : -4)).setScale(grassScale);
        if (isDrought) {
          spr.setTint(0xe8b96b).setTintMode(Phaser.TintModes.MULTIPLY);
        } else {
          spr.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      } else {
        spr.setVisible(false);
      }
    }

    // Emergency feed hay bales on right flank of Tier 1
    const visibleFeed = Math.min(this.feedSprites.length, alloc.feedBales);
    const feedScale = Phaser.Math.Clamp((t1H * 0.44) / 256, 0.14, 0.26);
    for (let i = 0; i < this.feedSprites.length; i++) {
      const spr = this.feedSprites[i];
      if (i < visibleFeed) {
        const x = this.tier1Rect.cx + this.tier1Rect.topW * 0.36 - i * (feedScale * 130);
        spr.setVisible(true).setPosition(x, grassBaseY + 2).setScale(feedScale);
      } else {
        spr.setVisible(false);
      }
    }

    // Zebras (0..8 visible based on zebra herd)
    const visibleZebras = alloc.zebras <= 0 ? 0 : Math.min(this.zebraSprites.length, Math.max(1, Math.ceil(alloc.zebras / 6)));
    const t2H = this.tier2Rect.bottomY - this.tier2Rect.topY;
    const zebraScale = Phaser.Math.Clamp((t2H * 0.62) / 256, 0.17, 0.35);
    const zebraSpan = this.tier2Rect.topW * 0.72;
    const zebraBaseY = this.tier2Rect.bottomY - 24;

    for (let i = 0; i < this.zebraSprites.length; i++) {
      const spr = this.zebraSprites[i];
      if (i < visibleZebras) {
        const frac = visibleZebras === 1 ? 0.5 : i / (visibleZebras - 1);
        const x = this.tier2Rect.cx - zebraSpan * 0.5 + frac * zebraSpan;
        spr.setVisible(true).setPosition(x, zebraBaseY + (i % 2 === 0 ? 0 : -3)).setScale(zebraScale);
        spr.setFlipX(i % 2 === 1);
        if (report.zebraStatus === 'starve') {
          spr.setTint(0xff9e80).setTintMode(Phaser.TintModes.MULTIPLY);
        } else {
          spr.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      } else {
        spr.setVisible(false);
      }
    }

    // Lions (0..6 visible)
    const visibleLions = Math.min(this.lionSprites.length, alloc.lions);
    const t3H = this.tier3Rect.bottomY - this.tier3Rect.topY;
    const lionScale = Phaser.Math.Clamp((t3H * 0.64) / 256, 0.17, 0.34);
    const lionSpan = this.tier3Rect.topW * 0.74;
    const lionBaseY = this.tier3Rect.bottomY - 24;

    for (let i = 0; i < this.lionSprites.length; i++) {
      const spr = this.lionSprites[i];
      if (i < visibleLions) {
        const frac = visibleLions === 1 ? 0.5 : i / (visibleLions - 1);
        const x = this.tier3Rect.cx - lionSpan * 0.5 + frac * lionSpan;
        spr.setVisible(true).setPosition(x, lionBaseY).setScale(lionScale);
        spr.setFlipX(i >= Math.ceil(visibleLions / 2) && visibleLions > 1);
        if (report.lionStatus === 'starve') {
          spr.setTint(0xff8a80).setTintMode(Phaser.TintModes.MULTIPLY);
        } else {
          spr.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      } else {
        spr.setVisible(false);
      }
    }

    // Update kcal bar text
    this.tierLabels.t1Kcal.setText(
      `${formatKcalShort(report.producerTotalKcal)} kcal${report.feedBonusKcal > 0 ? ` (+${formatKcalShort(report.feedBonusKcal)} feed)` : ''}`
    );
    this.tierLabels.t2Kcal.setText(
      `${formatKcalShort(report.zebraAvailableKcal)} / ${formatKcalShort(report.zebraRequiredKcal)} kcal`
    );
    this.tierLabels.t3Kcal.setText(
      `${formatKcalShort(report.lionAvailableKcal)} / ${formatKcalShort(report.lionRequiredKcal)} kcal`
    );
    this.tierLabels.sunTag.setText(
      isDrought
        ? `🔥 DROUGHT · ${report.yieldPerAcre} kcal/acre`
        : `☀ FULL SUN · ${report.yieldPerAcre} kcal/acre`
    );
  }

  private animateSprites(): void {
    const t = this.elapsed;
    // Gentle swaying grass
    for (let i = 0; i < this.grassSprites.length; i++) {
      const s = this.grassSprites[i];
      if (s.visible) {
        s.setRotation(Math.sin(t * 2.1 + i * 0.85) * 0.045);
      }
    }
    // Gentle zebra breathing/grazing bob
    for (let i = 0; i < this.zebraSprites.length; i++) {
      const s = this.zebraSprites[i];
      if (s.visible) {
        const baseY = this.tier2Rect.bottomY - 24 + (i % 2 === 0 ? 0 : -3);
        const shakeX =
          this.simActive && this.simElapsed > 0.85 && this.simElapsed < 1.55 && this.currentReport?.zebraStatus === 'starve'
            ? Math.sin(t * 45) * 4
            : 0;
        s.setY(baseY + Math.sin(t * 2.6 + i * 1.2) * 1.8);
        if (shakeX !== 0) s.setRotation(shakeX * 0.015);
        else s.setRotation(0);
      }
    }
    // Proud lion breathing bob
    for (let i = 0; i < this.lionSprites.length; i++) {
      const s = this.lionSprites[i];
      if (s.visible) {
        const baseY = this.tier3Rect.bottomY - 24;
        const hop =
          this.simActive && this.simElapsed > 1.7 && this.currentReport?.sustained
            ? Math.abs(Math.sin(t * 9 + i)) * -6
            : Math.sin(t * 2.0 + i * 1.4) * 1.5;
        s.setY(baseY + hop);
      }
    }
  }

  private updateHeatWisps(dt: number): void {
    const spawnChance = this.simActive ? 0.55 : 0.25;
    if (this.heatWisps.length < 36 && Math.random() < spawnChance) {
      const tier: 1 | 2 = Math.random() < 0.58 ? 1 : 2;
      const side: -1 | 1 = Math.random() < 0.5 ? -1 : 1;
      const rect = tier === 1 ? this.tier1Rect : this.tier2Rect;
      const edgeX = rect.cx + side * (rect.topW * 0.5 + 4);
      const startY = rect.topY + 12 + Math.random() * ((rect.bottomY - rect.topY) * 0.5);
      this.heatWisps.push({
        x: edgeX,
        y: startY,
        vx: side * (16 + Math.random() * 18),
        vy: -(24 + Math.random() * 26),
        life: 0,
        maxLife: 1.2 + Math.random() * 0.9,
        size: 7 + Math.random() * 8,
        tier,
        side,
      });
    }

    for (let i = this.heatWisps.length - 1; i >= 0; i--) {
      const w = this.heatWisps[i];
      w.life += dt;
      w.x += w.vx * dt + Math.sin(this.elapsed * 5 + i) * 10 * dt;
      w.y += w.vy * dt;
      if (w.life >= w.maxLife) {
        this.heatWisps.splice(i, 1);
      }
    }
  }

  private updateEnergyOrbs(dt: number): void {
    const mult = this.simActive ? 2.4 : 1.0;
    for (const orb of this.energyOrbs) {
      orb.t += orb.speed * mult * dt;
      if (orb.t > 1) orb.t -= 1;
    }
  }

  private updateDustMotes(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const speedMult = this.currentSeason && this.currentSeason.droughtPenalty > 0 ? 2.2 : 1.0;
    for (const m of this.dustMotes) {
      m.x += m.vx * speedMult * dt;
      m.y += m.vy * dt;
      if (m.x > w + 10) m.x = -10;
      if (m.y < -10) m.y = h + 10;
      if (m.y > h + 10) m.y = -10;
    }
  }

  private renderDiorama(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.gfxBack.clear();
    this.gfxTiers.clear();
    this.gfxVfx.clear();

    const isDrought = (this.currentSeason?.droughtPenalty ?? 0) > 0;

    // 1. Atmospheric sun halo & drought haze
    const sunX = this.tier3Rect.cx;
    const sunY = Math.max(40, this.tier3Rect.topY - 26);
    const pulse = 1 + Math.sin(this.elapsed * 2.2) * 0.06;
    this.gfxBack.fillStyle(isDrought ? 0xff7043 : 0xffe082, isDrought ? 0.24 : 0.22);
    this.gfxBack.fillCircle(sunX, sunY, 82 * pulse);
    this.gfxBack.fillStyle(isDrought ? 0xffab40 : 0xfff3c4, 0.28);
    this.gfxBack.fillCircle(sunX, sunY, 44 * pulse);

    if (isDrought) {
      this.gfxBack.fillStyle(0xd86b28, 0.14);
      this.gfxBack.fillRect(0, 0, w, h);
    }

    // Subtle sunlit dust motes
    for (const m of this.dustMotes) {
      this.gfxBack.fillStyle(isDrought ? 0xffcc80 : 0xfff3b0, m.alpha);
      this.gfxBack.fillCircle(m.x, m.y, m.size);
    }

    // 2. Sculpted 3-tier pyramid terraces + glowing kcal bars
    const report = this.currentReport;
    const simBoost1 = this.simActive && this.simElapsed < 0.9 ? 1 : 0;
    const simBoost2 = this.simActive && this.simElapsed >= 0.75 && this.simElapsed < 1.7 ? 1 : 0;
    const simBoost3 = this.simActive && this.simElapsed >= 1.55 ? 1 : 0;

    const pFill = report
      ? Phaser.Math.Clamp(report.producerTotalKcal / Math.max(1, (this.currentSeason?.targetLions ?? 2) * 100000), 0, 1)
      : 0.6;
    const zFill = report ? Phaser.Math.Clamp(report.zebraRatio, 0, 1) : 1;
    const lFill = report ? Phaser.Math.Clamp(report.lionRatio, 0, 1) : 0.6;

    this.drawPyramidTier(this.tier1Rect, 0x3b4d22, 0x2a1b0e, report?.producerStatus ?? 'ok', pFill, simBoost1);
    this.drawPyramidTier(this.tier2Rect, 0x6b451e, 0x361f0e, report?.zebraStatus ?? 'ok', zFill, simBoost2);
    this.drawPyramidTier(this.tier3Rect, 0x7c3e1d, 0x3b1a0c, report?.lionStatus ?? 'ok', lFill, simBoost3);

    // 3. Upward 10% energy transfer conduits & flowing golden orbs
    this.drawTransferConduit(this.tier1Rect, this.tier2Rect, simBoost2 > 0);
    this.drawTransferConduit(this.tier2Rect, this.tier3Rect, simBoost3 > 0);

    for (const orb of this.energyOrbs) {
      const from = orb.tier === 1 ? this.tier1Rect : this.tier2Rect;
      const to = orb.tier === 1 ? this.tier2Rect : this.tier3Rect;
      const y = Phaser.Math.Linear(from.topY + 4, to.bottomY - 4, orb.t);
      const x = from.cx + orb.offsetX * (1 - orb.t * 0.45);
      const alpha = Math.sin(orb.t * Math.PI) * (this.simActive ? 0.95 : 0.72);
      this.gfxVfx.fillStyle(0xffe066, alpha);
      this.gfxVfx.fillCircle(x, y, orb.size * (this.simActive ? 1.35 : 1));
    }

    // 4. Rising 90% metabolic heat-shimmer plumes
    for (const hw of this.heatWisps) {
      const progress = hw.life / hw.maxLife;
      const alpha = Math.sin(progress * Math.PI) * (this.simActive ? 0.55 : 0.38);
      const radius = hw.size * (0.7 + progress * 0.9);
      this.gfxVfx.fillStyle(0xff7b39, alpha);
      this.gfxVfx.fillCircle(hw.x, hw.y, radius);
      this.gfxVfx.fillStyle(0xffd180, alpha * 0.7);
      this.gfxVfx.fillCircle(hw.x, hw.y - radius * 0.25, radius * 0.55);
    }
  }

  private drawPyramidTier(
    rect: TierRect,
    fillColor: number,
    baseColor: number,
    status: TierStatus,
    barFill: number,
    highlight: number
  ): void {
    const tlX = rect.cx - rect.topW * 0.5;
    const trX = rect.cx + rect.topW * 0.5;
    const blX = rect.cx - rect.bottomW * 0.5;
    const brX = rect.cx + rect.bottomW * 0.5;

    // Drop shadow under terrace
    this.gfxTiers.fillStyle(0x1a0c04, 0.42);
    this.gfxTiers.beginPath();
    this.gfxTiers.moveTo(tlX + 6, rect.topY + 8);
    this.gfxTiers.lineTo(trX + 6, rect.topY + 8);
    this.gfxTiers.lineTo(brX + 6, rect.bottomY + 8);
    this.gfxTiers.lineTo(blX + 6, rect.bottomY + 8);
    this.gfxTiers.closePath();
    this.gfxTiers.fillPath();

    // Main warm trapezoid body
    this.gfxTiers.fillStyle(baseColor, 0.86);
    this.gfxTiers.beginPath();
    this.gfxTiers.moveTo(tlX, rect.topY);
    this.gfxTiers.lineTo(trX, rect.topY);
    this.gfxTiers.lineTo(brX, rect.bottomY);
    this.gfxTiers.lineTo(blX, rect.bottomY);
    this.gfxTiers.closePath();
    this.gfxTiers.fillPath();

    // Inner sunlit habitat strip
    const inset = 6;
    this.gfxTiers.fillStyle(fillColor, 0.62);
    this.gfxTiers.beginPath();
    this.gfxTiers.moveTo(tlX + inset, rect.topY + 4);
    this.gfxTiers.lineTo(trX - inset, rect.topY + 4);
    this.gfxTiers.lineTo(brX - inset * 1.4, rect.bottomY - 24);
    this.gfxTiers.lineTo(blX + inset * 1.4, rect.bottomY - 24);
    this.gfxTiers.closePath();
    this.gfxTiers.fillPath();

    // Golden/status border outline
    const borderColor =
      highlight > 0
        ? 0xfff176
        : status === 'starve'
          ? 0xef5350
          : status === 'warn'
            ? 0xffa726
            : 0xe8b045;
    this.gfxTiers.lineStyle(highlight > 0 ? 3.5 : 2.2, borderColor, 0.95);
    this.gfxTiers.beginPath();
    this.gfxTiers.moveTo(tlX, rect.topY);
    this.gfxTiers.lineTo(trX, rect.topY);
    this.gfxTiers.lineTo(brX, rect.bottomY);
    this.gfxTiers.lineTo(blX, rect.bottomY);
    this.gfxTiers.closePath();
    this.gfxTiers.strokePath();

    // Glowing kilocalorie bar along bottom bevel of the tier
    const barW = rect.bottomW * 0.84;
    const barH = 16;
    const barX = rect.cx - barW * 0.5;
    const barY = rect.bottomY - 21;

    this.gfxTiers.fillStyle(0x160a03, 0.88);
    this.gfxTiers.fillRoundedRect(barX, barY, barW, barH, 6);

    const glowColor =
      status === 'starve' ? 0xe53935 : status === 'warn' ? 0xfb8c00 : 0x66bb6a;
    const fillW = Math.max(8, (barW - 4) * Phaser.Math.Clamp(barFill, 0, 1));
    this.gfxTiers.fillStyle(glowColor, 0.92);
    this.gfxTiers.fillRoundedRect(barX + 2, barY + 2, fillW, barH - 4, 4);

    // Gloss highlight on top half of kcal bar
    this.gfxTiers.fillStyle(0xffffff, 0.22);
    this.gfxTiers.fillRoundedRect(barX + 2, barY + 2, fillW, (barH - 4) * 0.45, 3);
  }

  private drawTransferConduit(from: TierRect, to: TierRect, bright: boolean): void {
    const cx = from.cx;
    const y1 = from.topY + 2;
    const y2 = to.bottomY - 2;
    this.gfxVfx.lineStyle(bright ? 5 : 3, bright ? 0xfff59d : 0xffd54f, bright ? 0.9 : 0.55);
    this.gfxVfx.lineBetween(cx, y1, cx, y2);
  }
}

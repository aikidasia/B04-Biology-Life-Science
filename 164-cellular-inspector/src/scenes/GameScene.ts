import Phaser from 'phaser';
import { BALANCE, COLORS, PHASE_ORDER, UPGRADES, WAVES } from '../config';
import { CellPhase, RunStats, UpgradeId, WaveConfig } from '../types';
import { labAudio } from '../audio';
import { getCachedRecord, recordRunOutcome } from '../storage';
import { sharedState, updateGlobalScreen } from '../stateBridge';

interface ChromatidEntity {
  id: number;
  sprite: Phaser.GameObjects.Image;
  damaged: boolean;
  /** Local offset from stage center */
  lx: number;
  ly: number;
  vx: number;
  vy: number;
  slotIndex: number;
  aligned: boolean;
  leftAttached: boolean;
  rightAttached: boolean;
  dragging: boolean;
  /** Daughter halves created during Anaphase */
  leftHalf?: Phaser.GameObjects.Image;
  rightHalf?: Phaser.GameObjects.Image;
  leftTargetX?: number;
  leftTargetY?: number;
  rightTargetX?: number;
  rightTargetY?: number;
  disjunctionError?: boolean;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface ActionButton {
  id: string;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  subLabel: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
  width: number;
  height: number;
  color: number;
  enabled: boolean;
  hovered: boolean;
  onClick: () => void;
}

interface UpgradeCard {
  id: UpgradeId;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  descText: Phaser.GameObjects.Text;
  costText: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
  width: number;
  height: number;
  hovered: boolean;
}

export class GameScene extends Phaser.Scene {
  // Visual layers
  private bg!: Phaser.GameObjects.Image;
  private reticleGfx!: Phaser.GameObjects.Graphics;
  private spindleGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private phaseDialGfx!: Phaser.GameObjects.Graphics;

  // Cell & organelles
  private cellContainer!: Phaser.GameObjects.Container;
  private cellSprite!: Phaser.GameObjects.Image;
  private daughterLeftSprite!: Phaser.GameObjects.Image;
  private daughterRightSprite!: Phaser.GameObjects.Image;
  private leftPole!: Phaser.GameObjects.Image;
  private rightPole!: Phaser.GameObjects.Image;
  private chromatids: ChromatidEntity[] = [];
  private fibroblasts: Phaser.GameObjects.Image[] = [];
  private particles: FloatingParticle[] = [];

  // HUD text elements
  private healLabelText!: Phaser.GameObjects.Text;
  private healPctText!: Phaser.GameObjects.Text;
  private riskLabelText!: Phaser.GameObjects.Text;
  private riskPctText!: Phaser.GameObjects.Text;
  private energyText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private multText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private promptBg!: Phaser.GameObjects.Graphics;
  private promptText!: Phaser.GameObjects.Text;
  private phaseHeaderText!: Phaser.GameObjects.Text;
  private phaseDialLabels: Phaser.GameObjects.Text[] = [];
  private muteBtnGfx!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnHit!: Phaser.GameObjects.Zone;
  private statusBannerText!: Phaser.GameObjects.Text;

  // Action buttons & upgrades
  private actionButtons: ActionButton[] = [];
  private upgradeCards: UpgradeCard[] = [];

  // Layout geometry
  private stageX = 640;
  private stageY = 360;
  private cellRadius = 155;
  private poleOffset = 124;
  private isCompact = false;
  private isCoarsePointer = false;

  // Gameplay state
  private phase: CellPhase = 'interphase';
  private phaseTimer = 0;
  private turnTimer = 0;
  private turnDuration = 28;
  private elapsedSec = 0;
  private cellIndex = 0;
  private currentCellDamaged = false;
  private currentCellSubtleDamage = false;
  private anaphaseErrors = 0;

  private woundHealing = 0;
  private tumorRisk = 0;
  private energy: number = BALANCE.startingEnergy;
  private score = 0;
  private multiplier = 1.0;
  private waveIndex = 0;
  private runEnded = false;

  // Upgrades state
  private upgradeLevels: Record<UpgradeId, number> = {
    fibroblast: 0,
    spindle: 0,
    proliferation: 0,
    scarring: 0,
  };
  private fibroblastTimer = 0;

  // Stats
  private healthyDivisions = 0;
  private damagedHalted = 0;
  private damagedApproved = 0;
  private perfectMetaphases = 0;
  private brokenDivisions = 0;
  private maxMultiplier = 1.0;

  // Interaction state
  private draggingChromatid: ChromatidEntity | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private draggingSpindleFrom: 'left' | 'right' | null = null;
  private pointerWorldX = 0;
  private pointerWorldY = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private scanSweepAngle = 0;

  constructor() {
    super('GameScene');
  }

  init(): void {
    this.phase = 'interphase';
    this.phaseTimer = 0;
    this.turnTimer = 0;
    this.turnDuration = WAVES[0].turnTimeSec;
    this.elapsedSec = 0;
    this.cellIndex = 0;
    this.currentCellDamaged = false;
    this.currentCellSubtleDamage = false;
    this.anaphaseErrors = 0;

    this.woundHealing = 0;
    this.tumorRisk = 0;
    this.energy = BALANCE.startingEnergy;
    this.score = 0;
    this.multiplier = 1.0;
    this.waveIndex = 0;
    this.runEnded = false;

    this.upgradeLevels = {
      fibroblast: 0,
      spindle: 0,
      proliferation: 0,
      scarring: 0,
    };
    this.fibroblastTimer = 0;

    this.healthyDivisions = 0;
    this.damagedHalted = 0;
    this.damagedApproved = 0;
    this.perfectMetaphases = 0;
    this.brokenDivisions = 0;
    this.maxMultiplier = 1.0;

    this.chromatids = [];
    this.fibroblasts = [];
    this.particles = [];
    this.actionButtons = [];
    this.upgradeCards = [];
    this.phaseDialLabels = [];
    this.draggingChromatid = null;
    this.draggingSpindleFrom = null;
    this.shakeTimer = 0;
    this.scanSweepAngle = 0;
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  }

  create(): void {
    updateGlobalScreen('playing');
    this.cameras.main.setBackgroundColor(COLORS.bgDeep);

    this.bg = this.add.image(0, 0, 'microscope_bg').setOrigin(0.5).setDepth(0);
    this.reticleGfx = this.add.graphics().setDepth(1);

    // Cell container (center of microscope stage)
    this.cellContainer = this.add.container(0, 0).setDepth(4);
    this.cellSprite = this.add.image(0, 0, 'cell_healthy').setOrigin(0.5);
    this.daughterLeftSprite = this.add.image(0, 0, 'cell_healthy').setOrigin(0.5).setVisible(false);
    this.daughterRightSprite = this.add.image(0, 0, 'cell_healthy').setOrigin(0.5).setVisible(false);
    this.leftPole = this.add.image(0, 0, 'centrosome').setOrigin(0.5).setVisible(false);
    this.rightPole = this.add.image(0, 0, 'centrosome').setOrigin(0.5).setVisible(false);

    // Equator & spindle cables drawn inside cellContainer right above membrane and below chromatids/poles
    this.spindleGfx = this.add.graphics().setDepth(5);
    this.cellContainer.add([
      this.cellSprite,
      this.daughterLeftSprite,
      this.daughterRightSprite,
      this.spindleGfx,
      this.leftPole,
      this.rightPole,
    ]);

    this.fxGfx = this.add.graphics().setDepth(9);

    // HUD layers
    this.hudGfx = this.add.graphics().setDepth(14);
    this.phaseDialGfx = this.add.graphics().setDepth(15);
    this.promptBg = this.add.graphics().setDepth(15);

    this.createHudElements();
    this.createUpgradeCards();
    this.bindPointerInteractions();
    this.bindKeyboardShortcuts();

    // Register debug/test hooks on window.game
    if (window.game) {
      window.game.approveCell = () => this.handleApprove();
      window.game.haltCell = () => this.handleHalt();
      window.game.autoAlignAndAttach = () => this.debugAlignAndAttachAll();
      window.game.triggerAnaphase = () => this.handleTriggerAnaphase();
      window.game.buyUpgrade = (id: UpgradeId) => this.purchaseUpgrade(id);
    }

    this.layout(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Spawn first skin cell!
    this.spawnNextCell();
    this.syncSharedState();

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.unbindKeyboardShortcuts();
    });
  }

  private createHudElements(): void {
    const font = '"Chakra Petch", sans-serif';
    this.healLabelText = this.add
      .text(0, 0, 'WOUND HEALING', { fontFamily: font, fontSize: '12px', fontStyle: '700', color: '#34ff8a' })
      .setDepth(16);
    this.healPctText = this.add
      .text(0, 0, '0%', { fontFamily: font, fontSize: '13px', fontStyle: '700', color: '#eef8ff' })
      .setOrigin(1, 0)
      .setDepth(16);

    this.riskLabelText = this.add
      .text(0, 0, 'TUMOR RISK', { fontFamily: font, fontSize: '12px', fontStyle: '700', color: '#ff5c7a' })
      .setDepth(16);
    this.riskPctText = this.add
      .text(0, 0, '0%', { fontFamily: font, fontSize: '13px', fontStyle: '700', color: '#eef8ff' })
      .setOrigin(1, 0)
      .setDepth(16);

    this.energyText = this.add
      .text(0, 0, 'ATP 30', { fontFamily: font, fontSize: '16px', fontStyle: '700', color: '#ffd166' })
      .setOrigin(0.5, 0.5)
      .setDepth(16);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', { fontFamily: font, fontSize: '16px', fontStyle: '700', color: '#eef8ff' })
      .setOrigin(0.5, 0.5)
      .setDepth(16);

    this.multText = this.add
      .text(0, 0, 'x1.0', { fontFamily: font, fontSize: '14px', fontStyle: '700', color: '#22e8ff' })
      .setOrigin(0.5, 0.5)
      .setDepth(16);

    this.waveText = this.add
      .text(0, 0, 'STAGE 1/4', { fontFamily: font, fontSize: '13px', fontStyle: '700', color: '#8fb2c9' })
      .setOrigin(0.5, 0.5)
      .setDepth(16);

    this.promptText = this.add
      .text(0, 0, '', {
        fontFamily: font,
        fontSize: '15px',
        fontStyle: '700',
        color: '#eef8ff',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(16);

    this.phaseHeaderText = this.add
      .text(0, 0, 'CELL CYCLE', {
        fontFamily: font,
        fontSize: '12px',
        fontStyle: '700',
        color: '#22e8ff',
      })
      .setOrigin(0.5)
      .setDepth(16);

    this.phaseDialLabels = PHASE_ORDER.map((p) =>
      this.add
        .text(0, 0, p.code, {
          fontFamily: font,
          fontSize: '13px',
          fontStyle: '700',
          color: '#8fb2c9',
        })
        .setOrigin(0.5)
        .setDepth(16)
    );

    this.statusBannerText = this.add
      .text(0, 0, '', {
        fontFamily: font,
        fontSize: '16px',
        fontStyle: '700',
        color: '#34ff8a',
      })
      .setOrigin(0.5)
      .setDepth(16);

    // Mute toggle button (top-right, >=44px tap target)
    this.muteBtnGfx = this.add.graphics().setDepth(16);
    this.muteBtnText = this.add
      .text(0, 0, labAudio.isMuted() ? 'MUTE' : 'SFX', {
        fontFamily: font,
        fontSize: '13px',
        fontStyle: '700',
        color: '#eef8ff',
      })
      .setOrigin(0.5)
      .setDepth(17);
    this.muteBtnHit = this.add
      .zone(0, 0, 52, 44)
      .setOrigin(0.5)
      .setDepth(18)
      .setInteractive({ useHandCursor: true });
    this.muteBtnHit.on('pointerdown', () => {
      const muted = labAudio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
      this.drawMuteBtn();
      sharedState.muted = muted;
    });
  }

  private createUpgradeCards(): void {
    const font = '"Chakra Petch", sans-serif';
    for (const cfg of UPGRADES) {
      const container = this.add.container(0, 0).setDepth(16);
      const bg = this.add.graphics();
      const nameText = this.add.text(0, 0, cfg.name, {
        fontFamily: font,
        fontSize: '13px',
        fontStyle: '700',
        color: '#eef8ff',
      });
      const descText = this.add.text(0, 0, cfg.shortDesc, {
        fontFamily: font,
        fontSize: '11px',
        color: '#9fc2d9',
      });
      const costText = this.add
        .text(0, 0, `${cfg.baseCost} ATP`, {
          fontFamily: font,
          fontSize: '12px',
          fontStyle: '700',
          color: '#ffd166',
        })
        .setOrigin(1, 0);
      const zone = this.add.zone(0, 0, 148, 54).setOrigin(0).setInteractive({ useHandCursor: true });
      container.add([bg, nameText, descText, costText, zone]);

      const card: UpgradeCard = {
        id: cfg.id,
        container,
        bg,
        nameText,
        descText,
        costText,
        zone,
        width: 152,
        height: 54,
        hovered: false,
      };
      zone.on('pointerover', () => {
        card.hovered = true;
        this.redrawUpgradeCards();
      });
      zone.on('pointerout', () => {
        card.hovered = false;
        this.redrawUpgradeCards();
      });
      zone.on('pointerdown', () => {
        labAudio.unlockAndStartBgm();
        this.purchaseUpgrade(cfg.id);
      });
      this.upgradeCards.push(card);
    }
  }

  private getUpgradeCost(id: UpgradeId): number {
    const cfg = UPGRADES.find((u) => u.id === id)!;
    return cfg.baseCost + this.upgradeLevels[id] * cfg.costStep;
  }

  private purchaseUpgrade(id: UpgradeId): boolean {
    if (this.runEnded) return false;
    const cfg = UPGRADES.find((u) => u.id === id);
    if (!cfg) return false;
    const lvl = this.upgradeLevels[id];
    if (cfg.maxLevel > 0 && lvl >= cfg.maxLevel) return false;
    const cost = this.getUpgradeCost(id);
    if (this.energy < cost) {
      labAudio.playWarningAlarm();
      this.spawnToast(this.stageX, this.stageY - this.cellRadius - 12, 'NEED MORE ATP', '#ff5c7a');
      return false;
    }

    this.energy -= cost;
    this.upgradeLevels[id] += 1;
    labAudio.playUpgrade();

    if (id === 'fibroblast') {
      this.syncFibroblastHelpers();
      this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.7, 'FIBROBLAST DEPLOYED!', '#ffd166');
    } else if (id === 'spindle') {
      this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.7, 'SPINDLE LOCK UPGRADED!', '#34ff8a');
      if (this.phase === 'metaphase') {
        this.autoAttachOneSpindle();
      }
    } else if (id === 'proliferation') {
      this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.7, 'RAPID PROLIFERATION +25%!', '#22e8ff');
    } else if (id === 'scarring') {
      this.woundHealing = Math.min(100, this.woundHealing + BALANCE.scarHealAmount);
      this.tumorRisk = Math.min(100, this.tumorRisk + BALANCE.scarTumorRisk);
      this.spawnToast(
        this.stageX,
        this.stageY - this.cellRadius * 0.7,
        `SCAR SEAL: +${BALANCE.scarHealAmount}% HEAL / +${BALANCE.scarTumorRisk}% RISK`,
        '#ffb020'
      );
      this.checkWaveAdvance();
      this.checkEndConditions();
    }

    this.redrawUpgradeCards();
    this.updateHudTexts();
    this.syncSharedState();
    return true;
  }

  private syncFibroblastHelpers(): void {
    const count = this.upgradeLevels.fibroblast;
    while (this.fibroblasts.length < count) {
      const fb = this.add.image(this.stageX, this.stageY, 'fibroblast').setDepth(7).setAlpha(0.92);
      this.fibroblasts.push(fb);
    }
    const fbScale = Math.max(0.22, (this.cellRadius / 155) * 0.34);
    this.fibroblasts.forEach((fb) => fb.setScale(fbScale));
  }

  private rebuildActionButtons(): void {
    for (const b of this.actionButtons) {
      b.container.destroy();
    }
    this.actionButtons = [];

    const specs: Array<{
      id: string;
      label: string;
      sub: string;
      color: number;
      enabled: boolean;
      onClick: () => void;
    }> = [];

    if (this.phase === 'interphase') {
      specs.push({
        id: 'approve',
        label: this.isCoarsePointer ? 'APPROVE' : '[A] APPROVE',
        sub: 'Proceed to Mitosis',
        color: COLORS.emerald,
        enabled: true,
        onClick: () => this.handleApprove(),
      });
      specs.push({
        id: 'halt',
        label: this.isCoarsePointer ? 'HALT / APOPTOSIS' : '[H] HALT CELL',
        sub: 'Clear Damaged DNA',
        color: COLORS.crimson,
        enabled: true,
        onClick: () => this.handleHalt(),
      });
      specs.push({
        id: 'repair',
        label: this.isCoarsePointer ? 'DNA REPAIR' : '[R] DNA REPAIR',
        sub: `${BALANCE.repairEnergyCost} ATP`,
        color: COLORS.cyan,
        enabled: this.currentCellDamaged && this.energy >= BALANCE.repairEnergyCost,
        onClick: () => this.handleRepair(),
      });
    } else if (this.phase === 'metaphase') {
      const { allReady, attached, needed } = this.getMetaphaseReadiness();
      specs.push({
        id: 'anaphase',
        label: this.isCoarsePointer ? 'TRIGGER ANAPHASE' : '[SPACE] TRIGGER ANAPHASE',
        sub: allReady ? 'ALL ALIGNED & ATTACHED' : `CAUTION: ${attached}/${needed} CABLES READY`,
        color: allReady ? COLORS.emerald : COLORS.amber,
        enabled: true,
        onClick: () => this.handleTriggerAnaphase(),
      });
    }

    const font = '"Chakra Petch", sans-serif';
    const w = this.scale.width;
    const h = this.scale.height;
    const btnH = this.isCompact ? 46 : 54;
    const gap = this.isCompact ? 10 : 14;
    const maxTotalW = Math.min(w - 32, 680);
    const count = specs.length;
    const btnW =
      count === 1
        ? Math.min(340, maxTotalW)
        : Math.min(200, Math.floor((maxTotalW - gap * (count - 1)) / Math.max(1, count)));

    const totalW = count * btnW + Math.max(0, count - 1) * gap;
    const startX = this.stageX - totalW / 2;
    const y = h - (this.isCompact ? 34 : 42);

    specs.forEach((s, idx) => {
      const cx = startX + idx * (btnW + gap) + btnW / 2;
      const container = this.add.container(cx, y).setDepth(17);
      const bg = this.add.graphics();
      const label = this.add
        .text(0, -7, s.label, {
          fontFamily: font,
          fontSize: this.isCompact ? '14px' : '16px',
          fontStyle: '700',
          color: s.enabled ? '#04121f' : '#6c879c',
        })
        .setOrigin(0.5);
      const subLabel = this.add
        .text(0, 12, s.sub, {
          fontFamily: font,
          fontSize: '11px',
          fontStyle: '700',
          color: s.enabled ? '#0b2538' : '#536b7d',
        })
        .setOrigin(0.5);
      const zone = this.add.zone(0, 0, btnW, btnH).setOrigin(0.5).setInteractive({ useHandCursor: s.enabled });
      container.add([bg, label, subLabel, zone]);

      const btn: ActionButton = {
        id: s.id,
        container,
        bg,
        label,
        subLabel,
        zone,
        width: btnW,
        height: btnH,
        color: s.color,
        enabled: s.enabled,
        hovered: false,
        onClick: s.onClick,
      };
      this.drawActionButton(btn);

      zone.on('pointerover', () => {
        if (!btn.enabled) return;
        btn.hovered = true;
        this.drawActionButton(btn);
      });
      zone.on('pointerout', () => {
        btn.hovered = false;
        this.drawActionButton(btn);
      });
      zone.on('pointerdown', () => {
        labAudio.unlockAndStartBgm();
        if (btn.enabled) btn.onClick();
      });

      this.actionButtons.push(btn);
    });
  }

  private drawActionButton(btn: ActionButton): void {
    btn.bg.clear();
    const x = -btn.width / 2;
    const y = -btn.height / 2;
    if (!btn.enabled) {
      btn.bg.fillStyle(0x122234, 0.78);
      btn.bg.fillRoundedRect(x, y, btn.width, btn.height, 10);
      btn.bg.lineStyle(1.5, 0x2a455d, 0.7);
      btn.bg.strokeRoundedRect(x, y, btn.width, btn.height, 10);
      return;
    }
    btn.bg.fillStyle(btn.hovered ? 0xffffff : btn.color, btn.hovered ? 0.96 : 0.92);
    btn.bg.fillRoundedRect(x, y, btn.width, btn.height, 10);
    btn.bg.lineStyle(2, 0xffffff, btn.hovered ? 1 : 0.65);
    btn.bg.strokeRoundedRect(x, y, btn.width, btn.height, 10);
  }

  private bindPointerInteractions(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      labAudio.unlockAndStartBgm();
      this.pointerWorldX = pointer.x;
      this.pointerWorldY = pointer.y;
      sharedState.player.x = Math.round(pointer.x);
      sharedState.player.y = Math.round(pointer.y);

      if (this.phase !== 'metaphase' || this.runEnded) return;

      const lx = pointer.x - this.stageX;
      const ly = pointer.y - this.stageY;

      // 1. Check if grabbing left or right green centrosome pole to pull a spindle cable
      const poleHitR = Math.max(34, this.cellRadius * 0.25);
      if (Phaser.Math.Distance.Between(lx, ly, -this.poleOffset, 0) <= poleHitR) {
        this.draggingSpindleFrom = 'left';
        labAudio.playGrab();
        return;
      }
      if (Phaser.Math.Distance.Between(lx, ly, this.poleOffset, 0) <= poleHitR) {
        this.draggingSpindleFrom = 'right';
        labAudio.playGrab();
        return;
      }

      // 2. Check if touching a chromatid (either to drag to equator, or to tap-attach kinetochore!)
      const chromHitR = Math.max(38, this.cellRadius * 0.26);
      let best: ChromatidEntity | null = null;
      let bestDist = chromHitR;
      for (const c of this.chromatids) {
        const d = Phaser.Math.Distance.Between(lx, ly, c.lx, c.ly);
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }

      if (best) {
        if (best.aligned) {
          // Click/tap left or right side of aligned chromatid attaches spindle cable!
          const preferLeft = lx < best.lx;
          if (preferLeft && !best.leftAttached) {
            this.attachSpindle(best, 'left');
          } else if (!preferLeft && !best.rightAttached) {
            this.attachSpindle(best, 'right');
          } else if (!best.leftAttached) {
            this.attachSpindle(best, 'left');
          } else if (!best.rightAttached) {
            this.attachSpindle(best, 'right');
          }
          return;
        }
        // Start dragging unaligned chromatid
        this.draggingChromatid = best;
        best.dragging = true;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.dragMoved = false;
        labAudio.playGrab();
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerWorldX = pointer.x;
      this.pointerWorldY = pointer.y;
      sharedState.player.x = Math.round(pointer.x);
      sharedState.player.y = Math.round(pointer.y);

      if (this.draggingChromatid && this.phase === 'metaphase') {
        if (Phaser.Math.Distance.Between(pointer.x, pointer.y, this.dragStartX, this.dragStartY) > 8) {
          this.dragMoved = true;
        }
        let lx = pointer.x - this.stageX;
        let ly = pointer.y - this.stageY;
        const maxR = this.cellRadius * 0.72;
        const dist = Math.hypot(lx, ly);
        if (dist > maxR) {
          lx = (lx / dist) * maxR;
          ly = (ly / dist) * maxR;
        }
        this.draggingChromatid.lx = lx;
        this.draggingChromatid.ly = ly;

        // Magnetic auto-snap when dragged close to the metaphase equator
        const snapX = this.cellRadius * (0.16 + this.upgradeLevels.spindle * 0.04);
        if (Math.abs(lx) <= snapX) {
          this.snapChromatidToEquator(this.draggingChromatid);
          this.draggingChromatid.dragging = false;
          this.draggingChromatid = null;
        }
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingSpindleFrom && this.phase === 'metaphase') {
        const lx = pointer.x - this.stageX;
        const ly = pointer.y - this.stageY;
        const hitR = Math.max(46, this.cellRadius * 0.32);
        let best: ChromatidEntity | null = null;
        let bestDist = hitR;
        for (const c of this.chromatids) {
          const d = Phaser.Math.Distance.Between(lx, ly, c.lx, c.ly);
          if (d < bestDist) {
            bestDist = d;
            best = c;
          }
        }
        if (best) {
          this.attachSpindle(best, this.draggingSpindleFrom);
        }
        this.draggingSpindleFrom = null;
        return;
      }

      if (this.draggingChromatid) {
        const c = this.draggingChromatid;
        c.dragging = false;
        this.draggingChromatid = null;

        // If player just tapped an unaligned chromatid (didn't drag far), nudge it strongly toward equator!
        const snapX = this.cellRadius * (0.24 + this.upgradeLevels.spindle * 0.05);
        if (!this.dragMoved) {
          c.lx *= 0.25;
          if (Math.abs(c.lx) <= snapX) {
            this.snapChromatidToEquator(c);
          }
        } else if (Math.abs(c.lx) <= snapX) {
          this.snapChromatidToEquator(c);
        }
      }
    });
  }

  private keyHandler: ((ev: KeyboardEvent) => void) | null = null;

  private bindKeyboardShortcuts(): void {
    this.keyHandler = (ev: KeyboardEvent) => {
      if (this.runEnded) return;
      labAudio.unlockAndStartBgm();
      if (ev.code === 'KeyA' && this.phase === 'interphase') {
        this.handleApprove();
      } else if (ev.code === 'KeyH' && this.phase === 'interphase') {
        this.handleHalt();
      } else if (ev.code === 'KeyR' && this.phase === 'interphase') {
        this.handleRepair();
      } else if (ev.code === 'Space' && this.phase === 'metaphase') {
        ev.preventDefault();
        this.handleTriggerAnaphase();
      } else if (ev.code === 'KeyM') {
        const muted = labAudio.toggleMute();
        this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
        this.drawMuteBtn();
      } else if (ev.code === 'Digit1') {
        this.purchaseUpgrade('fibroblast');
      } else if (ev.code === 'Digit2') {
        this.purchaseUpgrade('spindle');
      } else if (ev.code === 'Digit3') {
        this.purchaseUpgrade('proliferation');
      } else if (ev.code === 'Digit4') {
        this.purchaseUpgrade('scarring');
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  private unbindKeyboardShortcuts(): void {
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  }

  private getCurrentWave(): WaveConfig {
    return WAVES[Math.min(this.waveIndex, WAVES.length - 1)];
  }

  private getSlotY(slotIndex: number, total: number): number {
    if (total <= 1) return 0;
    const span = this.cellRadius * 1.05;
    const step = span / (total - 1);
    return -span / 2 + slotIndex * step;
  }

  private spawnNextCell(): void {
    if (this.runEnded) return;
    this.clearChromatids();
    this.cellIndex += 1;
    const wave = this.getCurrentWave();
    this.phase = 'interphase';
    this.phaseTimer = 0;
    this.turnDuration = Math.max(12, wave.turnTimeSec - this.upgradeLevels.proliferation * 1.2);
    this.turnTimer = this.turnDuration;
    this.anaphaseErrors = 0;
    this.draggingChromatid = null;
    this.draggingSpindleFrom = null;

    // Guided first two cells in Stage 1: Cell 1 = Healthy, Cell 2 = Damaged
    if (this.cellIndex === 1) {
      this.currentCellDamaged = false;
      this.currentCellSubtleDamage = false;
    } else if (this.cellIndex === 2) {
      this.currentCellDamaged = true;
      this.currentCellSubtleDamage = false;
    } else {
      this.currentCellDamaged = Math.random() < wave.damageChance;
      this.currentCellSubtleDamage =
        this.currentCellDamaged && Math.random() < wave.subtleDamageChance;
    }

    // Configure cell membrane sprite
    const useDamagedMembrane = this.currentCellDamaged && !this.currentCellSubtleDamage;
    this.cellSprite
      .setTexture(useDamagedMembrane ? 'cell_damaged' : 'cell_healthy')
      .setVisible(true)
      .setAlpha(0.55)
      .setPosition(0, 0)
      .setScale(((this.cellRadius * 2) / 512) * 0.82);
    this.daughterLeftSprite.setVisible(false);
    this.daughterRightSprite.setVisible(false);
    this.leftPole.setVisible(false);
    this.rightPole.setVisible(false);

    // Pop-in tween for incoming cell
    const targetScale = (this.cellRadius * 2) / 512;
    this.tweens.add({
      targets: this.cellSprite,
      alpha: 0.94,
      scaleX: targetScale,
      scaleY: targetScale,
      duration: 210,
      ease: 'Back.easeOut',
    });

    // Spawn chromatids inside the cell
    const count = wave.chromatidCount;
    const damagedIdx = Math.floor(Math.random() * count);
    const chromScale = Math.max(0.24, (this.cellRadius / 155) * 0.34);

    for (let i = 0; i < count; i++) {
      const isChromDamaged =
        this.currentCellDamaged && (!this.currentCellSubtleDamage || i === damagedIdx);
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const dist = this.cellRadius * (0.28 + Math.random() * 0.24);
      const lx = Math.cos(angle) * dist;
      const ly = Math.sin(angle) * dist;

      const sprite = this.add
        .image(lx, ly, isChromDamaged ? 'chromatid_damaged' : 'chromatid_healthy')
        .setOrigin(0.5)
        .setScale(chromScale * 0.85)
        .setAlpha(0.88)
        .setRotation((Math.random() - 0.5) * 0.8);
      this.cellContainer.add(sprite);

      this.chromatids.push({
        id: i,
        sprite,
        damaged: isChromDamaged,
        lx,
        ly,
        vx: (Math.random() - 0.5) * wave.driftSpeed,
        vy: (Math.random() - 0.5) * wave.driftSpeed,
        slotIndex: i,
        aligned: false,
        leftAttached: false,
        rightAttached: false,
        dragging: false,
      });
    }

    labAudio.playScan();
    this.updatePromptText();
    this.rebuildActionButtons();
    this.updateHudTexts();
    this.syncSharedState();
  }

  private clearChromatids(): void {
    for (const c of this.chromatids) {
      c.sprite.destroy();
      c.leftHalf?.destroy();
      c.rightHalf?.destroy();
    }
    this.chromatids = [];
  }

  private handleApprove(): void {
    if (this.phase !== 'interphase' || this.runEnded) return;
    if (this.currentCellDamaged) {
      // Approving damaged DNA spikes tumor risk!
      this.damagedApproved += 1;
      this.tumorRisk = Math.min(100, this.tumorRisk + BALANCE.damagedApprovedTumorSpike);
      this.multiplier = 1.0;
      labAudio.playWarningAlarm();
      this.triggerShake(10, 0.32);
      this.spawnBurst(this.stageX, this.stageY, COLORS.crimson, 20);
      this.spawnToast(
        this.stageX,
        this.stageY - this.cellRadius * 0.65,
        `MUTATED DNA APPROVED! +${BALANCE.damagedApprovedTumorSpike}% TUMOR RISK`,
        '#ff3b5c'
      );
      this.updateHudTexts();
      this.syncSharedState();
      if (this.checkEndConditions()) return;
      // Still enters Prophase -> Metaphase with damaged chromatids!
      this.enterProphase();
    } else {
      labAudio.playApprove();
      this.spawnBurst(this.stageX, this.stageY, COLORS.cyan, 14);
      this.enterProphase();
    }
  }

  private handleHalt(): void {
    if (this.phase !== 'interphase' || this.runEnded) return;
    this.phase = 'apoptosis';
    this.phaseTimer = 0;
    this.rebuildActionButtons();

    if (this.currentCellDamaged) {
      this.damagedHalted += 1;
      const pts = Math.round(BALANCE.haltDamagedRewardScore * this.multiplier);
      this.score += pts;
      this.energy += BALANCE.haltDamagedRewardEnergy;
      this.multiplier = Math.min(BALANCE.maxMultiplier, +(this.multiplier + BALANCE.multiplierStep).toFixed(2));
      this.maxMultiplier = Math.max(this.maxMultiplier, this.multiplier);
      labAudio.playApoptosis();
      this.spawnBurst(this.stageX, this.stageY, COLORS.amber, 24);
      this.spawnToast(
        this.stageX,
        this.stageY - 24,
        `APOPTOSIS CLEAN! +${pts} PTS  +${BALANCE.haltDamagedRewardEnergy} ATP`,
        '#34ff8a'
      );
    } else {
      this.energy = Math.max(0, this.energy - BALANCE.haltHealthyPenaltyEnergy);
      this.multiplier = Math.max(1.0, +(this.multiplier - 0.25).toFixed(2));
      labAudio.playWarningAlarm();
      this.spawnBurst(this.stageX, this.stageY, COLORS.mutedText, 12);
      this.spawnToast(
        this.stageX,
        this.stageY - 24,
        `HEALTHY CELL HALTED! -${BALANCE.haltHealthyPenaltyEnergy} ATP`,
        '#ffb020'
      );
    }

    // Dissolve cell animation
    this.tweens.add({
      targets: [this.cellSprite, ...this.chromatids.map((c) => c.sprite)],
      alpha: 0,
      scaleX: 0.15,
      scaleY: 0.15,
      duration: 420,
      ease: 'Cubic.easeIn',
    });

    this.updatePromptText();
    this.updateHudTexts();
    this.redrawUpgradeCards();
    this.syncSharedState();
  }

  private handleRepair(): void {
    if (this.phase !== 'interphase' || this.runEnded) return;
    if (!this.currentCellDamaged || this.energy < BALANCE.repairEnergyCost) return;

    this.energy -= BALANCE.repairEnergyCost;
    this.currentCellDamaged = false;
    this.currentCellSubtleDamage = false;
    this.cellSprite.setTexture('cell_healthy');
    for (const c of this.chromatids) {
      c.damaged = false;
      c.sprite.setTexture('chromatid_healthy');
    }
    labAudio.playRepair();
    this.spawnBurst(this.stageX, this.stageY, COLORS.cyan, 20);
    this.spawnToast(this.stageX, this.stageY - 24, 'DNA REPAIRED! SAFE FOR MITOSIS', '#22e8ff');
    this.updatePromptText();
    this.rebuildActionButtons();
    this.updateHudTexts();
    this.redrawUpgradeCards();
    this.syncSharedState();
  }

  private enterProphase(): void {
    this.phase = 'prophase';
    this.phaseTimer = 0;
    this.rebuildActionButtons();
    this.updatePromptText();

    // Show centrosomes migrating from center to opposite poles
    const poleScale = Math.max(0.2, (this.cellRadius / 155) * 0.28);
    this.leftPole.setVisible(true).setPosition(0, -14).setScale(poleScale * 0.5).setAlpha(0.2);
    this.rightPole.setVisible(true).setPosition(0, 14).setScale(poleScale * 0.5).setAlpha(0.2);

    this.tweens.add({
      targets: this.leftPole,
      x: -this.poleOffset,
      y: 0,
      scaleX: poleScale,
      scaleY: poleScale,
      alpha: 1,
      duration: 820,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({
      targets: this.rightPole,
      x: this.poleOffset,
      y: 0,
      scaleX: poleScale,
      scaleY: poleScale,
      alpha: 1,
      duration: 820,
      ease: 'Cubic.easeOut',
    });

    // Condense chromatids to full bright scale and scatter them off the center equator
    const chromScale = Math.max(0.26, (this.cellRadius / 155) * 0.38);
    const total = this.chromatids.length;
    this.chromatids.forEach((c, idx) => {
      const side = idx % 2 === 0 ? -1 : 1;
      const targetLx = side * this.cellRadius * (0.34 + Math.random() * 0.22);
      const targetLy = this.getSlotY(idx, total) + (Math.random() - 0.5) * 26;
      c.lx = targetLx;
      c.ly = targetLy;
      this.tweens.add({
        targets: c.sprite,
        x: targetLx,
        y: targetLy,
        scaleX: chromScale,
        scaleY: chromScale,
        alpha: 1,
        rotation: 0,
        duration: 750,
        ease: 'Sine.easeOut',
      });
    });

    this.syncSharedState();
  }

  private enterMetaphase(): void {
    this.phase = 'metaphase';
    this.phaseTimer = 0;
    this.fibroblastTimer = 1.4;
    this.turnTimer = this.turnDuration;

    // Spindle Lock upgrade automatically attaches bonus cables once aligned or on start
    this.updatePromptText();
    this.rebuildActionButtons();
    this.syncSharedState();
  }

  private snapChromatidToEquator(c: ChromatidEntity): void {
    if (c.aligned) return;
    // Choose nearest unoccupied equator slot
    const total = this.chromatids.length;
    const occupied = new Set(this.chromatids.filter((o) => o.aligned).map((o) => o.slotIndex));
    let bestSlot = 0;
    let bestDist = Infinity;
    for (let s = 0; s < total; s++) {
      if (occupied.has(s)) continue;
      const sy = this.getSlotY(s, total);
      const d = Math.abs(c.ly - sy);
      if (d < bestDist) {
        bestDist = d;
        bestSlot = s;
      }
    }
    c.slotIndex = bestSlot;
    c.aligned = true;
    c.lx = 0;
    c.ly = this.getSlotY(bestSlot, total);
    c.vx = 0;
    c.vy = 0;
    c.sprite.setRotation(0);

    labAudio.playEquatorSnap();
    this.spawnBurst(this.stageX + c.lx, this.stageY + c.ly, COLORS.magenta, 12);
    this.tweens.add({
      targets: c.sprite,
      scaleX: c.sprite.scaleX * 1.15,
      scaleY: c.sprite.scaleY * 1.15,
      duration: 110,
      yoyo: true,
    });

    // Spindle Lock upgrade auto-attaches left cable upon alignment if level >= 1 (and right if level >= 3)
    if (this.upgradeLevels.spindle >= 1 && !c.leftAttached) {
      this.attachSpindle(c, 'left');
    }
    if (this.upgradeLevels.spindle >= 3 && !c.rightAttached) {
      this.attachSpindle(c, 'right');
    }

    this.updatePromptText();
    this.rebuildActionButtons();
    this.syncSharedState();
  }

  private attachSpindle(c: ChromatidEntity, side: 'left' | 'right'): void {
    if (side === 'left' && c.leftAttached) return;
    if (side === 'right' && c.rightAttached) return;
    if (side === 'left') c.leftAttached = true;
    else c.rightAttached = true;

    const totalAttached = this.chromatids.reduce(
      (acc, item) => acc + (item.leftAttached ? 1 : 0) + (item.rightAttached ? 1 : 0),
      0
    );
    labAudio.playSpindleAttach(totalAttached);
    this.spawnBurst(
      this.stageX + c.lx + (side === 'left' ? -14 : 14),
      this.stageY + c.ly,
      COLORS.emerald,
      10
    );
    this.updatePromptText();
    this.rebuildActionButtons();
    this.syncSharedState();
  }

  private autoAttachOneSpindle(): void {
    for (const c of this.chromatids) {
      if (!c.aligned) continue;
      if (!c.leftAttached) {
        this.attachSpindle(c, 'left');
        return;
      }
      if (!c.rightAttached) {
        this.attachSpindle(c, 'right');
        return;
      }
    }
  }

  private debugAlignAndAttachAll(): void {
    if (this.phase !== 'metaphase') return;
    for (const c of this.chromatids) {
      if (!c.aligned) this.snapChromatidToEquator(c);
      if (!c.leftAttached) this.attachSpindle(c, 'left');
      if (!c.rightAttached) this.attachSpindle(c, 'right');
    }
  }

  private getMetaphaseReadiness(): { allReady: boolean; aligned: number; attached: number; needed: number } {
    const total = this.chromatids.length;
    let aligned = 0;
    let attached = 0;
    for (const c of this.chromatids) {
      if (c.aligned) aligned++;
      if (c.leftAttached) attached++;
      if (c.rightAttached) attached++;
    }
    const needed = total * 2;
    return {
      allReady: aligned === total && attached === needed,
      aligned,
      attached,
      needed,
    };
  }

  private handleTriggerAnaphase(): void {
    if (this.phase !== 'metaphase' || this.runEnded) return;
    this.phase = 'anaphase';
    this.phaseTimer = 0;
    this.draggingChromatid = null;
    this.draggingSpindleFrom = null;
    this.rebuildActionButtons();

    // Evaluate errors (unaligned or asymmetric spindle attachment -> non-disjunction!)
    let errors = 0;
    const halfScale = Math.max(0.18, (this.cellRadius / 155) * 0.24);
    for (const c of this.chromatids) {
      const clean = c.aligned && c.leftAttached && c.rightAttached && !c.damaged;
      if (!clean) errors += 1;
      c.disjunctionError = !clean;

      // Replace X-chromosome with two V-shaped daughter chromatids
      c.sprite.setVisible(false);
      const leftHalf = this.add
        .image(c.lx - 6, c.ly, 'chromatid_half')
        .setOrigin(0.5)
        .setScale(halfScale)
        .setFlipX(true); // Apex points left toward left pole
      const rightHalf = this.add
        .image(c.lx + 6, c.ly, 'chromatid_half')
        .setOrigin(0.5)
        .setScale(halfScale); // Apex points right toward right pole

      if (c.damaged || !clean) {
        leftHalf.setTint(0xff8844);
        rightHalf.setTint(0xff8844);
      }

      this.cellContainer.add([leftHalf, rightHalf]);
      c.leftHalf = leftHalf;
      c.rightHalf = rightHalf;

      // Destination targets based on spindle attachments
      const yOff = c.ly * 0.55;
      if (clean) {
        c.leftTargetX = -this.poleOffset * 0.84;
        c.leftTargetY = yOff;
        c.rightTargetX = this.poleOffset * 0.84;
        c.rightTargetY = yOff;
      } else {
        // Broken separation / non-disjunction!
        const pullDir =
          c.leftAttached && !c.rightAttached
            ? -1
            : c.rightAttached && !c.leftAttached
            ? 1
            : Math.random() < 0.5
            ? -1
            : 1;
        c.leftTargetX = pullDir * this.poleOffset * 0.78 + (Math.random() - 0.5) * 24;
        c.leftTargetY = yOff - 12;
        c.rightTargetX = pullDir * this.poleOffset * 0.62 + (Math.random() - 0.5) * 28;
        c.rightTargetY = yOff + 14;
      }
    }

    this.anaphaseErrors = errors;
    labAudio.playAnaphasePull();
    if (errors > 0) {
      labAudio.playWarningAlarm();
      this.triggerShake(9, 0.35);
      this.spawnToast(
        this.stageX,
        this.stageY - this.cellRadius * 0.72,
        `NON-DISJUNCTION! ${errors} BROKEN SEPARATION${errors > 1 ? 'S' : ''}`,
        '#ff3b5c'
      );
    }

    this.updatePromptText();
    this.syncSharedState();
  }

  private enterTelophase(): void {
    this.phase = 'telophase';
    this.phaseTimer = 0;
    this.updatePromptText();

    // Elongate parent cell membrane horizontally
    const baseScale = (this.cellRadius * 2) / 512;
    this.tweens.add({
      targets: this.cellSprite,
      scaleX: baseScale * 1.28,
      scaleY: baseScale * 0.82,
      duration: 620,
      ease: 'Sine.easeInOut',
    });
    this.syncSharedState();
  }

  private enterCytokinesis(): void {
    this.phase = 'cytokinesis';
    this.phaseTimer = 0;
    this.updatePromptText();

    const clean = this.anaphaseErrors === 0 && !this.currentCellDamaged;
    const daughterTex = clean ? 'cell_healthy' : 'cell_damaged';
    const dScale = ((this.cellRadius * 2) / 512) * 0.76;

    this.cellSprite.setVisible(false);
    this.daughterLeftSprite
      .setTexture(daughterTex)
      .setVisible(true)
      .setPosition(-this.cellRadius * 0.36, 0)
      .setScale(dScale)
      .setAlpha(0.95);
    this.daughterRightSprite
      .setTexture(daughterTex)
      .setVisible(true)
      .setPosition(this.cellRadius * 0.36, 0)
      .setScale(dScale)
      .setAlpha(0.95);

    this.tweens.add({
      targets: this.daughterLeftSprite,
      x: -this.cellRadius * 0.82,
      alpha: 0.15,
      duration: 860,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({
      targets: this.daughterRightSprite,
      x: this.cellRadius * 0.82,
      alpha: 0.15,
      duration: 860,
      ease: 'Cubic.easeOut',
    });

    // Apply outcome rewards / penalties
    const wave = this.getCurrentWave();
    const prolifBonus = 1 + this.upgradeLevels.proliferation * 0.25;

    if (clean) {
      this.healthyDivisions += 1;
      this.perfectMetaphases += 1;
      const healGain = wave.healPerCell * prolifBonus;
      const pts = Math.round(
        (BALANCE.cleanDivisionBaseScore + BALANCE.perfectBonusScore) * this.multiplier * prolifBonus
      );
      this.woundHealing = Math.min(100, this.woundHealing + healGain);
      this.score += pts;
      this.energy += BALANCE.cleanDivisionRewardEnergy;
      this.multiplier = Math.min(BALANCE.maxMultiplier, +(this.multiplier + BALANCE.multiplierStep).toFixed(2));
      this.maxMultiplier = Math.max(this.maxMultiplier, this.multiplier);

      labAudio.playCytokinesisPop();
      this.spawnBurst(this.stageX - this.cellRadius * 0.6, this.stageY, COLORS.emerald, 16);
      this.spawnBurst(this.stageX + this.cellRadius * 0.6, this.stageY, COLORS.cyan, 16);
      this.spawnToast(
        this.stageX,
        this.stageY - 26,
        `CLEAN MITOSIS! +${Math.round(healGain)}% HEAL  +${pts} PTS`,
        '#34ff8a'
      );
    } else {
      this.brokenDivisions += 1;
      const riskSpike =
        BALANCE.brokenDivisionBaseTumorSpike +
        this.anaphaseErrors * BALANCE.brokenDivisionPerErrorTumorSpike;
      this.tumorRisk = Math.min(100, this.tumorRisk + riskSpike);
      this.multiplier = 1.0;

      labAudio.playWarningAlarm();
      this.triggerShake(11, 0.4);
      this.spawnBurst(this.stageX, this.stageY, COLORS.crimson, 24);
      this.spawnToast(
        this.stageX,
        this.stageY - 26,
        `ANEUPLOID DAUGHTERS! +${riskSpike}% TUMOR RISK`,
        '#ff3b5c'
      );
    }

    this.checkWaveAdvance();
    this.updateHudTexts();
    this.redrawUpgradeCards();
    this.syncSharedState();
    this.checkEndConditions();
  }

  private checkWaveAdvance(): void {
    let targetWave = 0;
    for (let i = 0; i < WAVES.length; i++) {
      if (this.woundHealing >= WAVES[i].minHealing) {
        targetWave = i;
      }
    }
    if (targetWave > this.waveIndex) {
      this.waveIndex = targetWave;
      labAudio.playWaveClear();
      const w = this.getCurrentWave();
      this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.82, w.title, '#22e8ff');
    }
  }

  private checkEndConditions(): boolean {
    if (this.runEnded) return true;
    if (this.woundHealing >= 100) {
      this.finishRun(true);
      return true;
    }
    if (this.tumorRisk >= 100) {
      this.finishRun(false);
      return true;
    }
    return false;
  }

  private finishRun(won: boolean): void {
    if (this.runEnded) return;
    this.runEnded = true;
    if (won) labAudio.playVictory();
    else labAudio.playGameOver();

    void recordRunOutcome(this.score, won, this.elapsedSec).then((rec) => {
      const stats: RunStats = {
        won,
        score: this.score,
        highScore: rec.highScore,
        woundHealing: this.woundHealing,
        tumorRisk: this.tumorRisk,
        healthyDivisions: this.healthyDivisions,
        damagedHalted: this.damagedHalted,
        damagedApproved: this.damagedApproved,
        perfectMetaphases: this.perfectMetaphases,
        brokenDivisions: this.brokenDivisions,
        maxMultiplier: this.maxMultiplier,
        waveReached: this.waveIndex + 1,
        elapsedSec: this.elapsedSec,
      };
      this.time.delayedCall(650, () => {
        if (this.scene && this.scene.isActive('GameScene')) {
          this.scene.start('ResultScene', stats);
        }
      });
    });
  }

  private updatePromptText(): void {
    let msg = '';
    let color = '#eef8ff';
    if (this.phase === 'interphase') {
      if (this.cellIndex === 1) {
        msg = 'S/G2 CHECKPOINT: Intact magenta X-chromatids detected — click APPROVE!';
        color = '#34ff8a';
      } else if (this.cellIndex === 2) {
        msg = 'DNA DAMAGE DETECTED! Broken orange chromatids — click HALT CELL (Apoptosis)!';
        color = '#ff5c7a';
      } else {
        msg = 'S/G2 CHECKPOINT: Inspect chromosomes carefully. APPROVE healthy DNA or HALT damaged cells.';
        color = '#22e8ff';
      }
    } else if (this.phase === 'prophase') {
      msg = 'PROPHASE: Chromosomes condensing • Centrosomes migrating to opposite poles...';
      color = '#22e8ff';
    } else if (this.phase === 'metaphase') {
      const r = this.getMetaphaseReadiness();
      if (r.aligned < this.chromatids.length) {
        msg = this.isCoarsePointer
          ? 'METAPHASE: Drag (or tap) magenta chromosomes onto the center dashed equator.'
          : 'METAPHASE: Drag chromosomes onto the center dashed equator plate.';
        color = '#ff8ff3';
      } else if (r.attached < r.needed) {
        msg = 'SPINDLE ATTACH: Drag from green poles (or tap left/right of each chromosome) to attach cables!';
        color = '#34ff8a';
      } else {
        msg = 'METAPHASE LOCKED! All chromatids aligned & attached — click TRIGGER ANAPHASE!';
        color = '#34ff8a';
      }
    } else if (this.phase === 'anaphase') {
      msg = 'ANAPHASE: Spindle fibers pulling sister chromatids apart to opposite poles!';
      color = '#34ff8a';
    } else if (this.phase === 'telophase') {
      msg = 'TELOPHASE: Nuclear envelopes reforming around daughter chromosomes...';
      color = '#22e8ff';
    } else if (this.phase === 'cytokinesis') {
      msg = 'CYTOKINESIS: Cleavage furrow pinching into two daughter skin cells!';
      color = '#34ff8a';
    } else if (this.phase === 'apoptosis') {
      msg = 'APOPTOSIS: Programmed cell death safely recycling cell debris...';
      color = '#ffb020';
    }
    this.promptText.setText(msg).setColor(color);
    this.drawPromptPlate();
  }

  private drawPromptPlate(): void {
    this.promptBg.clear();
    const w = this.scale.width;
    const padX = 18;
    const bw = Math.min(w - 32, Math.max(360, this.promptText.width + padX * 2));
    const bh = this.isCompact ? 28 : 32;
    const x = this.promptText.x - bw / 2;
    const y = this.promptText.y - bh / 2;
    this.promptBg.fillStyle(0x061224, 0.82);
    this.promptBg.fillRoundedRect(x, y, bw, bh, 8);
    this.promptBg.lineStyle(1.5, COLORS.cyan, 0.35);
    this.promptBg.strokeRoundedRect(x, y, bw, bh, 8);
  }

  private spawnToast(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: this.isCompact ? '14px' : '16px',
        fontStyle: '700',
        color,
        stroke: '#040b16',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(22);
    this.tweens.add({
      targets: t,
      y: y - 44,
      alpha: 0,
      duration: 1250,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  private triggerShake(intensity: number, duration: number): void {
    this.shakeIntensity = intensity;
    this.shakeTimer = duration;
  }

  private updateHudTexts(): void {
    this.healPctText.setText(`${Math.round(this.woundHealing)}%`);
    this.riskPctText.setText(`${Math.round(this.tumorRisk)}%`);
    this.energyText.setText(`ATP ${Math.round(this.energy)}`);
    this.scoreText.setText(`SCORE ${this.score.toLocaleString()}`);
    this.multText.setText(`x${this.multiplier.toFixed(2)}`);
    this.waveText.setText(`STAGE ${this.waveIndex + 1}/4`);
    this.drawTopHudBars();
  }

  private drawTopHudBars(): void {
    const w = this.scale.width;
    const topH = this.isCompact ? 48 : 56;
    this.hudGfx.clear();

    // Top telemetry strip
    this.hudGfx.fillStyle(0x050e1d, 0.88);
    this.hudGfx.fillRect(0, 0, w, topH);
    this.hudGfx.lineStyle(1.5, COLORS.cyan, 0.3);
    this.hudGfx.lineBetween(0, topH, w, topH);

    // Bars geometry
    const leftSafe = this.isCoarsePointer ? 62 : 18;
    const barW = Math.min(200, Math.max(105, Math.floor(w * 0.165)));
    const barH = this.isCompact ? 10 : 12;
    const barY = this.isCompact ? 27 : 31;

    // Wound Healing bar
    const healX = leftSafe;
    this.hudGfx.fillStyle(0x0e2236, 1);
    this.hudGfx.fillRoundedRect(healX, barY, barW, barH, 4);
    const healFill = Math.max(0, Math.min(1, this.woundHealing / 100)) * barW;
    if (healFill > 0) {
      this.hudGfx.fillStyle(COLORS.emerald, 0.95);
      this.hudGfx.fillRoundedRect(healX, barY, healFill, barH, 4);
    }
    this.hudGfx.lineStyle(1, COLORS.emerald, 0.55);
    this.hudGfx.strokeRoundedRect(healX, barY, barW, barH, 4);

    // Tumor Risk bar
    const riskX = healX + barW + (this.isCompact ? 14 : 24);
    this.hudGfx.fillStyle(0x28101a, 1);
    this.hudGfx.fillRoundedRect(riskX, barY, barW, barH, 4);
    const riskFill = Math.max(0, Math.min(1, this.tumorRisk / 100)) * barW;
    if (riskFill > 0) {
      const pulseColor = this.tumorRisk >= 65 ? COLORS.crimson : 0xff6b4a;
      this.hudGfx.fillStyle(pulseColor, 0.95);
      this.hudGfx.fillRoundedRect(riskX, barY, riskFill, barH, 4);
    }
    this.hudGfx.lineStyle(1, COLORS.crimson, 0.55);
    this.hudGfx.strokeRoundedRect(riskX, barY, barW, barH, 4);
  }

  private drawMuteBtn(): void {
    this.muteBtnGfx.clear();
    const cx = this.muteBtnHit.x;
    const cy = this.muteBtnHit.y;
    const bw = 52;
    const bh = 34;
    this.muteBtnGfx.fillStyle(labAudio.isMuted() ? 0x2a1420 : 0x0d2238, 0.92);
    this.muteBtnGfx.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 7);
    this.muteBtnGfx.lineStyle(1.5, labAudio.isMuted() ? COLORS.crimson : COLORS.cyan, 0.65);
    this.muteBtnGfx.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 7);
  }

  private redrawUpgradeCards(): void {
    for (const card of this.upgradeCards) {
      const cfg = UPGRADES.find((u) => u.id === card.id)!;
      const lvl = this.upgradeLevels[card.id];
      const maxed = cfg.maxLevel > 0 && lvl >= cfg.maxLevel;
      const cost = this.getUpgradeCost(card.id);
      const canAfford = !maxed && this.energy >= cost;

      card.bg.clear();
      card.bg.fillStyle(card.hovered && canAfford ? 0x132c46 : 0x071426, 0.88);
      card.bg.fillRoundedRect(0, 0, card.width, card.height, 9);
      card.bg.lineStyle(
        canAfford ? 1.8 : 1,
        canAfford ? cfg.accentColor : 0x233b52,
        canAfford ? 0.9 : 0.6
      );
      card.bg.strokeRoundedRect(0, 0, card.width, card.height, 9);

      const lvlSuffix = cfg.maxLevel > 0 ? ` [${lvl}/${cfg.maxLevel}]` : lvl > 0 ? ` [x${lvl}]` : '';
      card.nameText.setText(cfg.name);
      card.descText.setText(`${cfg.shortDesc}${lvlSuffix}`);
      card.costText
        .setText(maxed ? 'MAX' : `${cost} ATP`)
        .setColor(maxed ? '#34ff8a' : canAfford ? '#ffd166' : '#657d91');
    }
  }

  private drawPhaseDial(): void {
    this.phaseDialGfx.clear();
    const w = this.scale.width;
    const h = this.scale.height;
    const dialW = this.isCompact ? 70 : 92;
    const dialX = this.isCompact ? 10 : 18;
    const topY = this.isCompact ? 86 : 108;
    const bottomY = h - (this.isCompact ? 66 : 90);
    const dialH = Math.max(200, bottomY - topY);

    // Backing panel
    this.phaseDialGfx.fillStyle(0x061224, 0.82);
    this.phaseDialGfx.fillRoundedRect(dialX, topY, dialW, dialH, 12);
    this.phaseDialGfx.lineStyle(1.5, COLORS.cyan, 0.35);
    this.phaseDialGfx.strokeRoundedRect(dialX, topY, dialW, dialH, 12);

    this.phaseHeaderText.setPosition(dialX + dialW / 2, topY + 18);

    const innerTop = topY + (this.isCompact ? 46 : 54);
    const innerH = dialH - (this.isCompact ? 62 : 76);
    const step = innerH / Math.max(1, PHASE_ORDER.length - 1);
    const cx = dialX + dialW / 2;

    // Vertical spine connecting phase nodes
    this.phaseDialGfx.lineStyle(2, COLORS.panelBorder, 0.8);
    this.phaseDialGfx.lineBetween(cx, innerTop, cx, innerTop + innerH);

    PHASE_ORDER.forEach((p, idx) => {
      const ny = innerTop + idx * step;
      const active = this.phase === p.id;
      const nodeR = active ? (this.isCompact ? 14 : 17) : (this.isCompact ? 10 : 13);

      if (active) {
        this.phaseDialGfx.fillStyle(COLORS.cyan, 0.22);
        this.phaseDialGfx.fillCircle(cx, ny, nodeR + 5);
        this.phaseDialGfx.fillStyle(COLORS.emerald, 0.95);
        this.phaseDialGfx.fillCircle(cx, ny, nodeR);
        this.phaseDialGfx.lineStyle(2, 0xffffff, 0.95);
        this.phaseDialGfx.strokeCircle(cx, ny, nodeR);
      } else {
        this.phaseDialGfx.fillStyle(0x0c1e34, 1);
        this.phaseDialGfx.fillCircle(cx, ny, nodeR);
        this.phaseDialGfx.lineStyle(1.5, COLORS.panelBorder, 0.9);
        this.phaseDialGfx.strokeCircle(cx, ny, nodeR);
      }

      const lbl = this.phaseDialLabels[idx];
      lbl
        .setPosition(cx, ny)
        .setColor(active ? '#04121f' : '#8fb2c9')
        .setFontSize(this.isCompact ? '10px' : '11px');
    });

    // Silence unused width warning
    void w;
  }

  private drawMicroscopeReticle(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.reticleGfx.clear();

    // Subtle scientific grid
    const grid = Math.max(38, Math.round(Math.min(w, h) / 14));
    this.reticleGfx.lineStyle(1, COLORS.cyan, 0.06);
    for (let x = this.stageX % grid; x < w; x += grid) {
      this.reticleGfx.lineBetween(x, 0, x, h);
    }
    for (let y = this.stageY % grid; y < h; y += grid) {
      this.reticleGfx.lineBetween(0, y, w, y);
    }

    // Outer optical field-of-view ring
    const ringR = this.cellRadius * 1.18;
    this.reticleGfx.lineStyle(1.5, COLORS.cyan, 0.26);
    this.reticleGfx.strokeCircle(this.stageX, this.stageY, ringR);

    // Tick marks around optical ring
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = Phaser.Math.DegToRad(deg);
      const len = deg % 45 === 0 ? 10 : 5;
      this.reticleGfx.lineStyle(1, COLORS.cyan, deg % 45 === 0 ? 0.45 : 0.2);
      this.reticleGfx.lineBetween(
        this.stageX + Math.cos(rad) * ringR,
        this.stageY + Math.sin(rad) * ringR,
        this.stageX + Math.cos(rad) * (ringR + len),
        this.stageY + Math.sin(rad) * (ringR + len)
      );
    }

    // Cell cycle turn timer arc around the optical ring during interactive phases
    if (this.phase === 'interphase' || this.phase === 'metaphase') {
      const frac = Math.max(0, Math.min(1, this.turnTimer / this.turnDuration));
      const arcColor = frac > 0.35 ? COLORS.cyan : frac > 0.18 ? COLORS.amber : COLORS.crimson;
      this.reticleGfx.lineStyle(3.5, arcColor, 0.85);
      this.reticleGfx.beginPath();
      this.reticleGfx.arc(
        this.stageX,
        this.stageY,
        ringR + 8,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * frac,
        false
      );
      this.reticleGfx.strokePath();
    }
  }

  private drawSpindleFibers(): void {
    this.spindleGfx.clear();

    // Subtle S/G2 radar scan sweep inside the cell during Interphase
    if (this.phase === 'interphase') {
      const sweepX = Math.cos(this.scanSweepAngle) * (this.cellRadius * 0.86);
      const sweepY = Math.sin(this.scanSweepAngle) * (this.cellRadius * 0.86);
      this.spindleGfx.lineStyle(2, COLORS.cyan, 0.32);
      this.spindleGfx.lineBetween(0, 0, sweepX, sweepY);
      return;
    }

    if (this.phase !== 'metaphase' && this.phase !== 'anaphase') return;

    const leftPoleX = -this.poleOffset;
    const rightPoleX = this.poleOffset;
    const poleY = 0;
    const pulse = 0.72 + Math.sin(this.elapsedSec * 9) * 0.22;

    if (this.phase === 'metaphase') {
      // Draw crisp Metaphase Equator Plate (vertical dashed guide) directly above cell membrane
      const topY = -this.cellRadius * 0.8;
      const botY = this.cellRadius * 0.8;
      const dashLen = 10;
      const gapLen = 8;
      this.spindleGfx.lineStyle(2.5, COLORS.cyan, 0.75);
      for (let y = topY; y < botY; y += dashLen + gapLen) {
        this.spindleGfx.lineBetween(0, y, 0, Math.min(botY, y + dashLen));
      }

      // Equator target slot rings
      const total = this.chromatids.length;
      for (let i = 0; i < total; i++) {
        const sy = this.getSlotY(i, total);
        const occupied = this.chromatids.some((c) => c.aligned && c.slotIndex === i);
        this.spindleGfx.lineStyle(2, occupied ? COLORS.emerald : COLORS.magenta, occupied ? 0.85 : 0.65);
        this.spindleGfx.strokeCircle(0, sy, occupied ? 15 : 12);
      }

      for (const c of this.chromatids) {
        const cx = c.lx;
        const cy = c.ly;

        // Kinetochore attach socket rings when chromatid is aligned
        if (c.aligned) {
          if (!c.leftAttached) {
            this.spindleGfx.lineStyle(2.2, COLORS.emerald, pulse);
            this.spindleGfx.strokeCircle(cx - 18, cy, 8);
          }
          if (!c.rightAttached) {
            this.spindleGfx.lineStyle(2.2, COLORS.emerald, pulse);
            this.spindleGfx.strokeCircle(cx + 18, cy, 8);
          }
        }

        // Attached glowing green spindle cables
        if (c.leftAttached) {
          this.drawSpindleCable(leftPoleX, poleY, cx - 10, cy, pulse);
        }
        if (c.rightAttached) {
          this.drawSpindleCable(rightPoleX, poleY, cx + 10, cy, pulse);
        }
      }

      // Live elastic cable while dragging from a pole
      if (this.draggingSpindleFrom) {
        const sx = this.draggingSpindleFrom === 'left' ? leftPoleX : rightPoleX;
        this.drawSpindleCable(
          sx,
          poleY,
          this.pointerWorldX - this.stageX,
          this.pointerWorldY - this.stageY,
          0.95
        );
      }
    } else if (this.phase === 'anaphase') {
      for (const c of this.chromatids) {
        if (c.leftAttached && c.leftHalf) {
          this.drawSpindleCable(leftPoleX, poleY, c.leftHalf.x - 14, c.leftHalf.y, 0.9);
        }
        if (c.rightAttached && c.rightHalf) {
          this.drawSpindleCable(rightPoleX, poleY, c.rightHalf.x + 14, c.rightHalf.y, 0.9);
        }
      }
    }
  }

  private drawSpindleCable(x1: number, y1: number, x2: number, y2: number, alpha: number): void {
    // Outer soft emerald glow
    this.spindleGfx.lineStyle(5.5, COLORS.emerald, alpha * 0.25);
    this.spindleGfx.lineBetween(x1, y1, x2, y2);
    // Crisp bright inner core
    this.spindleGfx.lineStyle(2, 0x9bffc8, alpha * 0.95);
    this.spindleGfx.lineBetween(x1, y1, x2, y2);
    // Kinetochore anchor dot
    this.spindleGfx.fillStyle(COLORS.emerald, alpha);
    this.spindleGfx.fillCircle(x2, y2, 4.5);
  }

  private layout(w: number, h: number): void {
    this.isCompact = w < 920 || h < 500;
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    const topH = this.isCompact ? 48 : 56;
    const leftSafe = this.isCoarsePointer ? 62 : 18;
    const barW = Math.min(200, Math.max(105, Math.floor(w * 0.165)));
    const labelY = this.isCompact ? 8 : 11;

    this.healLabelText.setPosition(leftSafe, labelY);
    this.healPctText.setPosition(leftSafe + barW, labelY);

    const riskX = leftSafe + barW + (this.isCompact ? 14 : 24);
    this.riskLabelText.setPosition(riskX, labelY);
    this.riskPctText.setPosition(riskX + barW, labelY);

    // Right side HUD telemetry
    const rightEdge = w - 14;
    this.muteBtnHit.setPosition(rightEdge - 26, topH / 2);
    this.muteBtnText.setPosition(rightEdge - 26, topH / 2);
    this.drawMuteBtn();

    const telemetryRight = rightEdge - 64;
    const availRight = telemetryRight - (riskX + barW + 12);
    const step = Math.min(120, Math.max(72, Math.floor(availRight / 3.4)));
    this.waveText.setPosition(telemetryRight - step * 0.4, topH / 2);
    this.multText.setPosition(telemetryRight - step * 1.15, topH / 2);
    this.scoreText.setPosition(telemetryRight - step * 2.05, topH / 2);
    this.energyText.setPosition(telemetryRight - step * 3.05, topH / 2);

    // Upgrade cards on the right side
    const upgW = this.isCompact ? 152 : 182;
    const upgH = this.isCompact ? 46 : 56;
    const upgGap = this.isCompact ? 7 : 10;
    const upgX = w - upgW - (this.isCompact ? 10 : 18);
    const totalUpgH = UPGRADES.length * upgH + (UPGRADES.length - 1) * upgGap;
    const upgStartY = Math.max(topH + 46, h / 2 - totalUpgH / 2);

    this.upgradeCards.forEach((card, idx) => {
      card.width = upgW;
      card.height = upgH;
      card.container.setPosition(upgX, upgStartY + idx * (upgH + upgGap));
      card.nameText.setPosition(9, 7).setFontSize(this.isCompact ? '11px' : '13px');
      card.descText.setPosition(9, this.isCompact ? 24 : 30).setFontSize(this.isCompact ? '10px' : '11px');
      card.costText.setPosition(upgW - 9, 7).setFontSize(this.isCompact ? '10px' : '12px');
      card.zone.setSize(upgW, upgH);
    });
    this.redrawUpgradeCards();

    // Compute microscope stage center & radius cleanly between Phase Dial and Upgrade Panel
    const leftBound = (this.isCompact ? 86 : 122);
    const rightBound = upgX - 12;
    const topBound = topH + (this.isCompact ? 42 : 50);
    const bottomBound = h - (this.isCompact ? 64 : 82);

    this.stageX = Math.round((leftBound + rightBound) / 2);
    this.stageY = Math.round((topBound + bottomBound) / 2);
    const availW = Math.max(180, rightBound - leftBound);
    const availH = Math.max(160, bottomBound - topBound);
    this.cellRadius = Math.round(Math.min(availW * 0.34, availH * 0.41, 178));
    this.poleOffset = Math.round(this.cellRadius * 0.8);

    this.cellContainer.setPosition(this.stageX, this.stageY);

    // Rescale active cell & organelles cleanly
    const cellScale = (this.cellRadius * 2) / 512;
    if (this.phase !== 'telophase' && this.phase !== 'apoptosis') {
      this.cellSprite.setScale(cellScale);
    }
    const poleScale = Math.max(0.2, (this.cellRadius / 155) * 0.28);
    if (this.leftPole.visible) {
      this.leftPole.setPosition(-this.poleOffset, 0).setScale(poleScale);
      this.rightPole.setPosition(this.poleOffset, 0).setScale(poleScale);
    }
    this.syncFibroblastHelpers();

    // Prompt banner centered below Top HUD
    this.promptText
      .setPosition(this.stageX, topH + (this.isCompact ? 18 : 22))
      .setFontSize(this.isCompact ? '12px' : '14px');
    this.drawPromptPlate();

    this.statusBannerText.setPosition(this.stageX, bottomBound + 22);

    this.drawTopHudBars();
    this.drawPhaseDial();
    this.rebuildActionButtons();
  }

  private syncSharedState(): void {
    const r = this.getMetaphaseReadiness();
    sharedState.screen = this.runEnded ? 'gameover' : 'playing';
    sharedState.score = this.score;
    sharedState.highScore = Math.max(getCachedRecord().highScore, this.score);
    sharedState.lives = Math.max(0, Math.round(100 - this.tumorRisk));
    sharedState.woundHealing = Math.round(this.woundHealing);
    sharedState.tumorRisk = Math.round(this.tumorRisk);
    sharedState.energy = Math.round(this.energy);
    sharedState.multiplier = this.multiplier;
    sharedState.wave = this.waveIndex + 1;
    sharedState.phase = this.phase;
    sharedState.cellDamaged = this.currentCellDamaged;
    sharedState.alignedCount = r.aligned;
    sharedState.attachedCount = r.attached;
    sharedState.totalChromatids = this.chromatids.length;
    sharedState.muted = labAudio.isMuted();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsedSec += dt;
    this.phaseTimer += dt;
    this.scanSweepAngle += dt * 1.9;

    // Viewport shake
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.cellContainer.setPosition(this.stageX + sx, this.stageY + sy);
    } else {
      this.cellContainer.setPosition(this.stageX, this.stageY);
    }

    // Rotate centrosomes gently
    if (this.leftPole.visible) {
      this.leftPole.rotation += dt * 0.7;
      this.rightPole.rotation -= dt * 0.7;
    }

    // Orbit fibroblast helper cells around the microscope cell
    this.fibroblasts.forEach((fb, idx) => {
      const angle = this.elapsedSec * 0.85 + (idx / Math.max(1, this.fibroblasts.length)) * Math.PI * 2;
      const orbitR = this.cellRadius * 1.07;
      fb.setPosition(
        this.stageX + Math.cos(angle) * orbitR,
        this.stageY + Math.sin(angle) * orbitR
      );
      fb.setRotation(angle + Math.PI / 2);
    });

    if (!this.runEnded) {
      this.updatePhaseLogic(dt);
    }

    this.drawMicroscopeReticle();
    this.drawSpindleFibers();
    this.drawPhaseDial();
    this.updateParticles(dt);
  }

  private updatePhaseLogic(dt: number): void {
    if (this.phase === 'interphase') {
      // Gentle cytoplasmic drift of chromatids
      const maxR = this.cellRadius * 0.56;
      for (const c of this.chromatids) {
        c.lx += c.vx * dt;
        c.ly += c.vy * dt;
        const d = Math.hypot(c.lx, c.ly);
        if (d > maxR) {
          c.vx *= -1;
          c.vy *= -1;
          c.lx = (c.lx / d) * maxR;
          c.ly = (c.ly / d) * maxR;
        }
        c.sprite.setPosition(c.lx, c.ly);
      }
      // Turn timer countdown (graceful in cell 1 & 2)
      if (this.cellIndex > 2) {
        this.turnTimer -= dt;
        if (this.turnTimer <= 0) {
          this.handleApprove();
        }
      }
    } else if (this.phase === 'prophase') {
      if (this.phaseTimer >= 0.88) {
        this.enterMetaphase();
      }
    } else if (this.phase === 'metaphase') {
      const maxR = this.cellRadius * 0.68;
      for (const c of this.chromatids) {
        if (!c.aligned && !c.dragging) {
          c.lx += c.vx * dt;
          c.ly += c.vy * dt;
          const d = Math.hypot(c.lx, c.ly);
          if (d > maxR) {
            c.vx *= -1;
            c.vy *= -1;
            c.lx = (c.lx / d) * maxR;
            c.ly = (c.ly / d) * maxR;
          }
        }
        c.sprite.setPosition(c.lx, c.ly);
      }

      // Fibroblast helper periodically auto-aligns an unaligned chromatid!
      if (this.upgradeLevels.fibroblast > 0) {
        this.fibroblastTimer -= dt;
        if (this.fibroblastTimer <= 0) {
          const unaligned = this.chromatids.find((c) => !c.aligned && !c.dragging);
          if (unaligned) {
            this.snapChromatidToEquator(unaligned);
            this.spawnBurst(this.stageX + unaligned.lx, this.stageY + unaligned.ly, COLORS.gold, 10);
          }
          this.fibroblastTimer = Math.max(0.9, 3.0 - this.upgradeLevels.fibroblast * 0.65);
        }
      }

      // Turn timer countdown during metaphase (skip cell 1 so tutorial isn't rushed)
      if (this.cellIndex > 1) {
        this.turnTimer -= dt;
        if (this.turnTimer <= 0) {
          this.spawnToast(this.stageX, this.stageY - this.cellRadius * 0.72, 'PREMATURE ANAPHASE!', '#ffb020');
          this.handleTriggerAnaphase();
        }
      }
    } else if (this.phase === 'anaphase') {
      const progress = Math.min(1, this.phaseTimer / 0.85);
      const ease = 1 - Math.pow(1 - progress, 3);
      for (const c of this.chromatids) {
        if (c.leftHalf && c.leftTargetX !== undefined && c.leftTargetY !== undefined) {
          c.leftHalf.setPosition(
            Phaser.Math.Linear(c.lx - 6, c.leftTargetX, ease),
            Phaser.Math.Linear(c.ly, c.leftTargetY, ease)
          );
        }
        if (c.rightHalf && c.rightTargetX !== undefined && c.rightTargetY !== undefined) {
          c.rightHalf.setPosition(
            Phaser.Math.Linear(c.lx + 6, c.rightTargetX, ease),
            Phaser.Math.Linear(c.ly, c.rightTargetY, ease)
          );
        }
      }
      if (this.phaseTimer >= 0.9) {
        this.enterTelophase();
      }
    } else if (this.phase === 'telophase') {
      if (this.phaseTimer >= 0.68) {
        this.enterCytokinesis();
      }
    } else if (this.phase === 'cytokinesis') {
      if (this.phaseTimer >= 0.95) {
        this.spawnNextCell();
      }
    } else if (this.phase === 'apoptosis') {
      if (this.phaseTimer >= 0.5) {
        this.spawnNextCell();
      }
    }
  }

  private updateParticles(dt: number): void {
    this.fxGfx.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      const alpha = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(p.x, p.y, p.size * alpha);
    }
  }
}

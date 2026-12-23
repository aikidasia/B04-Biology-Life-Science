import Phaser from 'phaser';
import { audioManager } from '../audio';
import { CodonWheel } from '../components/CodonWheel';
import {
  BASE_COLORS,
  BASE_TEXT_COLORS,
  getAnticodon,
  getRecipesForShift,
  lookupCodon,
  transcribeBase,
  transcribeCodon,
} from '../data/biology';
import { persistSaveData, registerAutoSave, vibrateLight } from '../platform';
import { CodonTicket, DnaBase, ProteinRecipe, RnaBase, SaveData, UpgradeState } from '../types';

interface BubbleSpec {
  gfx: Phaser.GameObjects.Arc;
  speed: number;
  phase: number;
  baseX: number;
}

export class KitchenScene extends Phaser.Scene {
  // Core gameplay state
  private screenState: 'playing' | 'shop' | 'gameover' = 'playing';
  private score = 0;
  private atp = 0;
  private lives = 3;
  private shift = 1;
  private totalProteins = 0;

  private shiftRecipes: ProteinRecipe[] = [];
  private orderIndex = 0;
  private currentRecipe!: ProteinRecipe;
  private orderTimeLeft = 75;
  private orderTimeMax = 75;

  // Stage 1: Transcription state
  private dnaFlat: DnaBase[] = [];
  private transcribedRna: RnaBase[] = [];
  private transcribedTripletsCount = 0;

  // Stage 2: Translation conveyor state
  private conveyorTickets: CodonTicket[] = [];
  private activeTicketIndex = 0;
  private chainBeads: { code: string; color: number }[] = [];
  private nextTicketId = 1;

  // Hazards & Powerups
  private temperature = 37;
  private thermalSpikeActive = false;
  private thermalCooldown = 0;
  private isJammed = false;
  private jamTimer = 0;
  private recycleCharge = 2; // Ready at 2/2
  private proofreaderLeft = 0;

  // Upgrades
  private upgrades: UpgradeState = {
    turboSpinner: 0,
    autoProofreader: 0,
    wideConveyor: 0,
  };

  // Persistence
  private saveData: SaveData = { schemaVersion: 1, highScore: 0, bestShift: 1, totalProteins: 0 };
  private unsubscribeAutoSave?: () => void;

  // Scene display objects
  private bg!: Phaser.GameObjects.Image;
  private heatOverlay!: Phaser.GameObjects.Rectangle;
  private bubbles: BubbleSpec[] = [];
  private elapsed = 0;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private shiftText!: Phaser.GameObjects.Text;
  private orderCountText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private atpText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private timerBarGfx!: Phaser.GameObjects.Graphics;
  private muteBtn!: Phaser.GameObjects.Text;

  // Left Station: Transcription
  private leftContainer!: Phaser.GameObjects.Container;
  private leftBg!: Phaser.GameObjects.Graphics;
  private orderTitleText!: Phaser.GameObjects.Text;
  private orderSubText!: Phaser.GameObjects.Text;
  private proofBadgeText!: Phaser.GameObjects.Text;
  private strandContainer!: Phaser.GameObjects.Container;
  private keyRuleText!: Phaser.GameObjects.Text;
  private baseButtonsContainer!: Phaser.GameObjects.Container;

  // Bottom-Left: Tools & Hazards
  private toolsContainer!: Phaser.GameObjects.Container;
  private toolsBg!: Phaser.GameObjects.Graphics;
  private ventSprite!: Phaser.GameObjects.Image;
  private tempBarGfx!: Phaser.GameObjects.Graphics;
  private tempLabel!: Phaser.GameObjects.Text;
  private recycleSprite!: Phaser.GameObjects.Image;
  private recycleLabel!: Phaser.GameObjects.Text;
  private ventSpinVel = 0.6;

  // Center Station: Ribosome Conveyor & Polypeptide Chain
  private centerContainer!: Phaser.GameObjects.Container;
  private chainContainer!: Phaser.GameObjects.Container;
  private counterSprite!: Phaser.GameObjects.Image;
  private chefSprite!: Phaser.GameObjects.Image;
  private conveyorContainer!: Phaser.GameObjects.Container;
  private actionBtnContainer!: Phaser.GameObjects.Container;
  private actionBtnGfx!: Phaser.GameObjects.Graphics;
  private actionBtnText!: Phaser.GameObjects.Text;
  private actionBtnZone!: Phaser.GameObjects.Zone;

  // Right Station: Codon Wheel
  private rightContainer!: Phaser.GameObjects.Container;
  private rightBg!: Phaser.GameObjects.Graphics;
  private wheelTitleText!: Phaser.GameObjects.Text;
  private wheelReadoutText!: Phaser.GameObjects.Text;
  private codonWheel!: CodonWheel;

  // Floating feedback & Overlays
  private fxLayer!: Phaser.GameObjects.Container;
  private modalOverlay!: Phaser.GameObjects.Container;

  // Layout metrics
  private layoutW = 1280;
  private layoutH = 720;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'KitchenScene' });
  }

  public init(): void {
    this.screenState = 'playing';
    this.score = 0;
    this.atp = 0;
    this.lives = 3;
    this.shift = 1;
    this.totalProteins = 0;
    this.upgrades = { turboSpinner: 0, autoProofreader: 0, wideConveyor: 0 };
    this.bubbles = [];
    this.elapsed = 0;
    this.temperature = 37;
    this.thermalSpikeActive = false;
    this.thermalCooldown = 14;
    this.isJammed = false;
    this.jamTimer = 18;
    this.recycleCharge = 2;
    this.nextTicketId = 1;
    this.ventSpinVel = 0.6;

    const regSave = this.registry.get('saveData') as SaveData | undefined;
    if (regSave) {
      this.saveData = { ...regSave };
    }
  }

  public create(): void {
    const { width, height } = this.scale;
    this.layoutW = width;
    this.layoutH = height;

    // Background + bubbles
    this.bg = this.add.image(width / 2, height / 2, 'cytoplasm_bg').setDepth(0);
    for (let i = 0; i < 14; i++) {
      const bx = Phaser.Math.Between(30, Math.max(60, width - 30));
      const by = Phaser.Math.Between(30, Math.max(60, height - 30));
      const arc = this.add
        .circle(bx, by, Phaser.Math.Between(5, 14), 0x67e8f9, Phaser.Math.FloatBetween(0.06, 0.16))
        .setDepth(1);
      this.bubbles.push({
        gfx: arc,
        speed: Phaser.Math.FloatBetween(12, 28),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        baseX: bx,
      });
    }

    this.heatOverlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0xff5a1f, 0)
      .setDepth(2);

    // Build all scene containers
    this.buildTopHud();
    this.buildLeftStation();
    this.buildToolsDock();
    this.buildCenterStation();
    this.buildRightStation();

    this.fxLayer = this.add.container(0, 0).setDepth(40);
    this.modalOverlay = this.add.container(0, 0).setDepth(60).setVisible(false);

    // Start Shift 1
    this.startShift(1);
    this.layoutScene(width, height);

    // Keyboard shortcuts (A / U / C / G + Space/Enter for release)
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screenState !== 'playing') return;
      const key = ev.key.toUpperCase();
      if (key === 'A' || key === 'U' || key === 'C' || key === 'G') {
        audioManager.unlockAndStartBgm(this);
        if (this.transcribedRna.length < this.dnaFlat.length) {
          this.handleTranscribeInput(key as RnaBase);
        } else {
          this.codonWheel.inputBaseFromKeyboard(key as RnaBase);
        }
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        this.handleCenterActionClick();
      }
    });

    // Resize listener with clean teardown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Auto-save lifecycle
    this.unsubscribeAutoSave = registerAutoSave(() => this.getUpdatedSaveData());

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = undefined;
      }
    });

    this.syncWindowGameState();
  }

  // =========================================================================
  // BUILD UI & STATIONS
  // =========================================================================

  private buildTopHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(25);
    this.hudBg = this.add.graphics();

    const style = {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
      stroke: '#041d26',
      strokeThickness: 4,
    };

    this.shiftText = this.add.text(0, 0, 'SHIFT 1', { ...style, color: '#67e8f9' }).setOrigin(0, 0.5);
    this.orderCountText = this.add.text(0, 0, 'ORDERS 0/3', style).setOrigin(0, 0.5);
    this.scoreText = this.add.text(0, 0, 'SCORE 0', { ...style, color: '#fde68a' }).setOrigin(0, 0.5);
    this.atpText = this.add.text(0, 0, '⚡ 0 ATP', { ...style, color: '#86efac' }).setOrigin(0, 0.5);
    this.livesText = this.add.text(0, 0, '♥♥♥', { ...style, color: '#ff5964', fontSize: '20px' }).setOrigin(0.5, 0.5);
    this.timerBarGfx = this.add.graphics();

    this.muteBtn = this.add
      .text(0, 0, audioManager.isMuted() ? '🔇' : '🔊', {
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    this.muteBtn.on('pointerdown', () => {
      const muted = audioManager.toggleMute(this);
      this.muteBtn.setText(muted ? '🔇' : '🔊');
    });

    this.hudContainer.add([
      this.hudBg,
      this.shiftText,
      this.orderCountText,
      this.scoreText,
      this.atpText,
      this.livesText,
      this.timerBarGfx,
      this.muteBtn,
    ]);
  }

  private buildLeftStation(): void {
    this.leftContainer = this.add.container(0, 0).setDepth(15);
    this.leftBg = this.add.graphics();

    this.orderTitleText = this.add
      .text(0, 0, 'INSULIN-A', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#ffe66d',
        stroke: '#041d26',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    this.orderSubText = this.add
      .text(0, 0, 'Blood Sugar Hormone', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#a5f3fc',
      })
      .setOrigin(0, 0.5);

    this.proofBadgeText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#38bdf8',
      })
      .setOrigin(1, 0.5);

    this.strandContainer = this.add.container(0, 0);

    this.keyRuleText = this.add
      .text(0, 0, 'DNA→mRNA:  A→U  •  T→A  •  C↔G', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#bae6fd',
      })
      .setOrigin(0.5);

    this.baseButtonsContainer = this.add.container(0, 0);

    this.leftContainer.add([
      this.leftBg,
      this.orderTitleText,
      this.orderSubText,
      this.proofBadgeText,
      this.strandContainer,
      this.keyRuleText,
      this.baseButtonsContainer,
    ]);
  }

  private buildToolsDock(): void {
    this.toolsContainer = this.add.container(0, 0).setDepth(16);
    this.toolsBg = this.add.graphics();

    this.ventSprite = this.add
      .image(0, 0, 'cooling_vent')
      .setInteractive({ useHandCursor: true });
    this.ventSprite.on('pointerdown', () => this.handleCoolingVentClick());

    this.tempBarGfx = this.add.graphics();
    this.tempLabel = this.add
      .text(0, 0, '37°C COOL', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#a5f3fc',
      })
      .setOrigin(0, 0.5);

    this.recycleSprite = this.add
      .image(0, 0, 'recycle_enzyme')
      .setInteractive({ useHandCursor: true });
    this.recycleSprite.on('pointerdown', () => this.handleRecycleClick());

    this.recycleLabel = this.add
      .text(0, 0, 'SALVAGE\nREADY!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '12px',
        color: '#86efac',
        align: 'center',
      })
      .setOrigin(0.5);

    this.toolsContainer.add([
      this.toolsBg,
      this.ventSprite,
      this.tempBarGfx,
      this.tempLabel,
      this.recycleSprite,
      this.recycleLabel,
    ]);
  }

  private buildCenterStation(): void {
    this.centerContainer = this.add.container(0, 0).setDepth(12);

    this.chainContainer = this.add.container(0, 0);
    this.counterSprite = this.add
      .image(0, 0, 'ribosome_counter')
      .setInteractive({ useHandCursor: true });
    this.counterSprite.on('pointerdown', () => {
      if (this.isJammed) this.unjamConveyor(false);
    });

    this.chefSprite = this.add.image(0, 0, 'chef_ribosome');
    this.conveyorContainer = this.add.container(0, 0);

    // Center Action Button (Release Protein / Fix Mutation / Unjam / Active Codon Guide)
    this.actionBtnContainer = this.add.container(0, 0);
    this.actionBtnGfx = this.add.graphics();
    this.actionBtnText = this.add
      .text(0, 0, 'Transcribe DNA on Left →', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        stroke: '#041d26',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.actionBtnZone = this.add.zone(0, 0, 260, 52).setInteractive({ useHandCursor: true });
    this.actionBtnZone.on('pointerdown', () => this.handleCenterActionClick());
    this.actionBtnContainer.add([this.actionBtnGfx, this.actionBtnText, this.actionBtnZone]);

    this.centerContainer.add([
      this.chainContainer,
      this.chefSprite,
      this.counterSprite,
      this.conveyorContainer,
      this.actionBtnContainer,
    ]);
  }

  private buildRightStation(): void {
    this.rightContainer = this.add.container(0, 0).setDepth(15);
    this.rightBg = this.add.graphics();

    this.wheelTitleText = this.add
      .text(0, 0, 'CODON WHEEL', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '19px',
        color: '#67e8f9',
        stroke: '#041d26',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.codonWheel = new CodonWheel(this, 0, 0, 125, {
      onSelectTick: (step) => {
        audioManager.unlockAndStartBgm(this);
        audioManager.playSfx(this, 'sfx_wheel_tick', 0.6, 0.9 + step * 0.12);
        vibrateLight(10);
        this.refreshWheelReadout();
      },
      onCodonComplete: (codon) => {
        this.handleWheelCodonSummon(codon);
      },
    });

    this.wheelReadoutText = this.add
      .text(0, 0, 'Tap 1st → 2nd → 3rd Base', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#fde68a',
        align: 'center',
      })
      .setOrigin(0.5);

    this.rightContainer.add([this.rightBg, this.wheelTitleText, this.codonWheel, this.wheelReadoutText]);
  }

  // =========================================================================
  // RESPONSIVE LAYOUT (Desktop 1280x720, Editor 820px, Phone 844x390)
  // =========================================================================

  private layoutScene(w: number, h: number): void {
    this.layoutW = w;
    this.layoutH = h;
    const compact = h < 480 || w < 860;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.heatOverlay.setPosition(w / 2, h / 2).setSize(w, h);

    // 1. Top HUD Bar (clear of top-left host Play menu by starting at x=56)
    const hudH = compact ? 44 : 52;
    this.hudBg.clear();
    this.hudBg.fillStyle(0x041b24, 0.88);
    this.hudBg.fillRect(0, 0, w, hudH);
    this.hudBg.lineStyle(2, 0x22d3ee, 0.5);
    this.hudBg.lineBetween(0, hudH, w, hudH);

    const hudY = hudH / 2;
    const hudFont = compact ? '14px' : '18px';
    this.shiftText.setFontSize(hudFont).setPosition(56, hudY);
    this.orderCountText.setFontSize(hudFont).setPosition(56 + (compact ? 78 : 98), hudY);
    this.scoreText.setFontSize(hudFont).setPosition(w * 0.36, hudY);
    this.atpText.setFontSize(hudFont).setPosition(w * 0.54, hudY);
    this.livesText.setFontSize(compact ? '16px' : '20px').setPosition(w - (compact ? 82 : 104), hudY);
    this.muteBtn.setFontSize(compact ? '17px' : '21px').setPosition(w - 28, hudY);
    this.redrawTimerBar();

    // Workspace bounds below HUD
    const pad = compact ? 8 : 14;
    const topY = hudH + pad;
    const workH = Math.max(240, h - topY - pad);

    const leftW = Math.floor(w * (compact ? 0.30 : 0.295));
    const rightW = Math.floor(w * (compact ? 0.32 : 0.315));
    const centerW = w - leftW - rightW - pad * 4;

    // 2. Left Column: Transcription Prep (top 72%) + Tools Dock (bottom 26%)
    const leftX = pad;
    const toolsH = Math.max(72, Math.floor(workH * 0.26));
    const prepH = workH - toolsH - (compact ? 6 : 10);

    this.leftContainer.setPosition(leftX, topY);
    this.leftBg.clear();
    this.leftBg.fillStyle(0x06232e, 0.88);
    this.leftBg.fillRoundedRect(0, 0, leftW, prepH, 16);
    this.leftBg.lineStyle(2.5, 0x38bdf8, 0.75);
    this.leftBg.strokeRoundedRect(0, 0, leftW, prepH, 16);

    this.orderTitleText
      .setFontSize(compact ? '16px' : '21px')
      .setPosition(12, compact ? 18 : 24);
    this.orderSubText
      .setFontSize(compact ? '10px' : '12px')
      .setPosition(12, compact ? 35 : 44);
    this.proofBadgeText
      .setFontSize(compact ? '10px' : '11px')
      .setPosition(leftW - 10, compact ? 18 : 24);

    this.strandContainer.setPosition(leftW / 2, Math.floor(prepH * 0.43));
    this.keyRuleText
      .setFontSize(compact ? '9px' : '11px')
      .setPosition(leftW / 2, Math.floor(prepH * 0.67));
    this.baseButtonsContainer.setPosition(leftW / 2, Math.floor(prepH * 0.84));
    this.rebuildBaseButtons(leftW, compact);
    this.redrawTranscriptionStrand(leftW, compact);

    // Tools Dock (Bottom-Left)
    this.toolsContainer.setPosition(leftX, topY + prepH + (compact ? 6 : 10));
    this.toolsBg.clear();
    this.toolsBg.fillStyle(0x06232e, 0.88);
    this.toolsBg.fillRoundedRect(0, 0, leftW, toolsH, 16);
    this.toolsBg.lineStyle(2, 0x22d3ee, 0.65);
    this.toolsBg.strokeRoundedRect(0, 0, leftW, toolsH, 16);

    const iconSize = Math.min(toolsH - 14, compact ? 52 : 68);
    this.ventSprite.setPosition(14 + iconSize / 2, toolsH / 2).setDisplaySize(iconSize, iconSize);
    this.tempLabel
      .setFontSize(compact ? '10px' : '11px')
      .setPosition(18 + iconSize, toolsH * 0.32);

    this.recycleSprite
      .setPosition(leftW - 14 - iconSize / 2, toolsH / 2)
      .setDisplaySize(iconSize, iconSize);
    this.recycleLabel
      .setFontSize(compact ? '9px' : '11px')
      .setPosition(leftW - 14 - iconSize / 2, toolsH - 10)
      .setOrigin(0.5, 1);

    this.redrawTempBar(leftW, toolsH, iconSize);

    // 3. Center Column: Polypeptide Chain + Ribosome Counter + Conveyor + Action Button
    const centerX = leftX + leftW + pad + centerW / 2;
    this.centerContainer.setPosition(centerX, topY);

    this.chainContainer.setPosition(0, compact ? 28 : 42);
    const counterScale = Math.min((centerW * 0.84) / 512, (workH * 0.44) / 512);
    const counterY = Math.floor(workH * 0.50);
    this.counterSprite.setPosition(0, counterY).setScale(Math.max(0.28, counterScale));

    const chefScale = Math.max(0.22, counterScale * 0.68);
    this.chefSprite.setPosition(-centerW * 0.34, counterY - 12).setScale(chefScale);

    this.conveyorContainer.setPosition(0, counterY + Math.floor(counterScale * 56));
    this.actionBtnContainer.setPosition(0, workH - (compact ? 30 : 38));

    this.redrawChainBeads(centerW, compact);
    this.redrawConveyorTickets(centerW, compact);
    this.redrawCenterActionButton(centerW, compact);

    // 4. Right Column: Codon Wheel
    const rightX = w - pad - rightW;
    this.rightContainer.setPosition(rightX, topY);
    this.rightBg.clear();
    this.rightBg.fillStyle(0x06232e, 0.88);
    this.rightBg.fillRoundedRect(0, 0, rightW, workH, 16);
    this.rightBg.lineStyle(2.5, 0x38bdf8, 0.75);
    this.rightBg.strokeRoundedRect(0, 0, rightW, workH, 16);

    this.wheelTitleText
      .setFontSize(compact ? '15px' : '19px')
      .setPosition(rightW / 2, compact ? 18 : 24);

    const maxWheelR = Math.min((rightW - 24) / 2, (workH - (compact ? 66 : 86)) / 2);
    this.codonWheel.setPosition(rightW / 2, topY * 0 + workH * 0.51);
    this.codonWheel.setWheelRadius(Math.max(76, Math.floor(maxWheelR)));

    this.wheelReadoutText
      .setFontSize(compact ? '10px' : '12px')
      .setPosition(rightW / 2, workH - (compact ? 16 : 22));

    // Re-layout modal if open
    if (this.modalOverlay.visible) {
      if (this.screenState === 'shop') this.openUpgradeShop();
      else if (this.screenState === 'gameover') this.openGameOverModal();
    }
  }

  private rebuildBaseButtons(leftW: number, compact: boolean): void {
    this.baseButtonsContainer.removeAll(true);
    const bases: RnaBase[] = ['A', 'U', 'C', 'G'];
    const gap = compact ? 6 : 8;
    const btnW = Math.max(42, Math.floor((leftW - 24 - gap * 3) / 4));
    const btnH = compact ? 42 : 50;
    const totalW = btnW * 4 + gap * 3;
    const startX = -totalW / 2 + btnW / 2;

    bases.forEach((base, i) => {
      const bx = startX + i * (btnW + gap);
      const btn = this.add.container(bx, 0);
      const g = this.add.graphics();
      const draw = (down: boolean) => {
        g.clear();
        g.fillStyle(0x041820, 0.85);
        g.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 11);
        g.fillStyle(BASE_COLORS[base], 1);
        g.fillRoundedRect(-btnW / 2, -btnH / 2 + (down ? 2 : 0), btnW, btnH, 11);
        g.lineStyle(2.5, 0xffffff, 0.9);
        g.strokeRoundedRect(-btnW / 2, -btnH / 2 + (down ? 2 : 0), btnW, btnH, 11);
      };
      draw(false);

      const txt = this.add
        .text(0, 0, base, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '20px' : '24px',
          color: BASE_TEXT_COLORS[base],
        })
        .setOrigin(0.5);

      const zone = this.add.zone(0, 0, btnW, btnH).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        draw(true);
        audioManager.unlockAndStartBgm(this);
        this.handleTranscribeInput(base);
        this.time.delayedCall(90, () => {
          if (g.scene) draw(false);
        });
      });

      btn.add([g, txt, zone]);
      this.baseButtonsContainer.add(btn);
    });
  }

  // =========================================================================
  // SHIFT & ORDER FLOW
  // =========================================================================

  private startShift(shiftNum: number): void {
    this.shift = shiftNum;
    this.screenState = 'playing';
    this.modalOverlay.setVisible(false);
    this.shiftRecipes = getRecipesForShift(shiftNum);
    this.orderIndex = 0;
    this.temperature = 37;
    this.thermalSpikeActive = false;
    this.thermalCooldown = Math.max(8, 18 - shiftNum * 2);
    this.isJammed = false;
    this.jamTimer = Math.max(11, 22 - shiftNum * 2);

    this.loadOrder(0);
    this.refreshHud();
    this.spawnFloatingText(
      this.layoutW / 2,
      this.layoutH * 0.28,
      shiftNum === 1
        ? 'SHIFT 1: BIO-KITCHEN OPEN!'
        : shiftNum === 3
        ? 'SHIFT 3: MUTANT & VIP RUSH!'
        : `SHIFT ${shiftNum}: RUSH HOUR!`,
      '#ffe66d',
      24
    );
  }

  private loadOrder(idx: number): void {
    this.orderIndex = idx;
    this.currentRecipe = this.shiftRecipes[idx];
    const extraTime = this.upgrades.wideConveyor * 12;
    this.orderTimeMax = this.currentRecipe.timeLimit + extraTime;
    this.orderTimeLeft = this.orderTimeMax;

    // Flatten DNA bases
    this.dnaFlat = this.currentRecipe.dnaCodons.join('').split('') as DnaBase[];
    this.transcribedRna = [];
    this.transcribedTripletsCount = 0;

    // Reset conveyor & chain
    this.conveyorTickets = [];
    this.activeTicketIndex = 0;
    this.chainBeads = [];
    this.recycleCharge = 2; // Start each order ready to salvage!
    this.proofreaderLeft = this.upgrades.autoProofreader;
    this.codonWheel.resetSelection();

    // Update labels
    this.orderTitleText.setText(this.currentRecipe.name.toUpperCase());
    this.orderTitleText.setColor(this.currentRecipe.isVip ? '#fde047' : '#ffe66d');
    this.orderSubText.setText(this.currentRecipe.subtitle);
    this.orderSubText.setColor(
      this.currentRecipe.mutantIndex !== undefined
        ? '#f472b6'
        : this.currentRecipe.isVip
        ? '#fde047'
        : '#a5f3fc'
    );

    this.refreshAllDisplays();
  }

  // =========================================================================
  // STAGE 1: DNA -> mRNA TRANSCRIPTION
  // =========================================================================

  private handleTranscribeInput(chosenRna: RnaBase): void {
    if (this.screenState !== 'playing') return;
    if (this.transcribedRna.length >= this.dnaFlat.length) {
      this.spawnFloatingText(
        this.leftContainer.x + 110,
        this.leftContainer.y + 90,
        'mRNA Complete! Use Codon Wheel →',
        '#67e8f9',
        14
      );
      return;
    }

    const idx = this.transcribedRna.length;
    const dnaBase = this.dnaFlat[idx];
    const expectedRna = transcribeBase(dnaBase);

    if (chosenRna === expectedRna) {
      this.transcribedRna.push(chosenRna);
      audioManager.playSfx(this, 'sfx_base_click', 0.65, 0.92 + (idx % 3) * 0.1);
      vibrateLight(10);

      // Every 3 bases forms a Codon Ticket on the Ribosome Conveyor!
      if (this.transcribedRna.length % 3 === 0) {
        const tripletIdx = this.transcribedTripletsCount;
        this.transcribedTripletsCount++;
        const rnaCodon = transcribeCodon(this.currentRecipe.dnaCodons[tripletIdx]);
        const isMutated = this.currentRecipe.mutantIndex === tripletIdx;
        const ticket: CodonTicket = {
          id: this.nextTicketId++,
          codon: isMutated ? `${rnaCodon[0]}?${rnaCodon[2]}` : rnaCodon,
          originalCodon: rnaCodon,
          anticodon: getAnticodon(rnaCodon),
          aminoAcid: lookupCodon(rnaCodon),
          isMutated,
          translated: false,
        };
        this.conveyorTickets.push(ticket);
        this.score += 15;
        this.spawnFloatingText(
          this.centerContainer.x,
          this.centerContainer.y + this.layoutH * 0.34,
          isMutated ? `⚠ MUTANT CODON ${ticket.codon}!` : `+${rnaCodon} onto Ribosome!`,
          isMutated ? '#f472b6' : '#86efac',
          16
        );
      }

      this.refreshAllDisplays();
    } else {
      // Wrong transcription base
      audioManager.playSfx(this, 'sfx_mistake', 0.55);
      vibrateLight(25);
      this.cameras.main.shake(100, 0.003);
      this.spawnFloatingText(
        this.leftContainer.x + 110,
        this.leftContainer.y + 110,
        `DNA ${dnaBase} pairs with ${expectedRna}!`,
        '#ff5964',
        15
      );
    }
  }

  // =========================================================================
  // STAGE 2: CODON WHEEL & RIBOSOME TRANSLATION
  // =========================================================================

  private getActiveTicket(): CodonTicket | null {
    if (this.activeTicketIndex < this.conveyorTickets.length) {
      return this.conveyorTickets[this.activeTicketIndex];
    }
    return null;
  }

  private handleWheelCodonSummon(selectedCodon: string): void {
    if (this.screenState !== 'playing') return;
    const active = this.getActiveTicket();
    if (!active) {
      this.spawnFloatingText(
        this.centerContainer.x,
        this.centerContainer.y + 120,
        'Transcribe DNA on the left first!',
        '#fde68a',
        16
      );
      return;
    }

    if (this.isJammed) {
      audioManager.playSfx(this, 'sfx_alert', 0.6);
      this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 120, 'Conveyor Jammed! Tap UNJAM!', '#ffb703', 16);
      return;
    }

    if (active.isMutated) {
      audioManager.playSfx(this, 'sfx_alert', 0.6);
      this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 120, 'Fix Mutation First!', '#f472b6', 16);
      return;
    }

    if (active.aminoAcid.isStop) {
      this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 120, 'Stop Codon! Tap RELEASE PROTEIN!', '#52e067', 16);
      return;
    }

    const chosenAA = lookupCodon(selectedCodon);
    const isCorrect =
      selectedCodon === active.codon ||
      (!chosenAA.isStop && chosenAA.code === active.aminoAcid.code);

    this.launchTrnaDelivery(selectedCodon, chosenAA.code, chosenAA.color, isCorrect, active);
  }

  private launchTrnaDelivery(
    codon: string,
    aaCode: string,
    aaColor: number,
    isCorrect: boolean,
    targetTicket: CodonTicket
  ): void {
    const startX = this.rightContainer.x + 60;
    const startY = this.rightContainer.y + this.layoutH * 0.42;
    const destX = this.centerContainer.x;
    const destY = this.centerContainer.y + this.layoutH * 0.36;

    const carrier = this.add.container(startX, startY).setDepth(35);
    const sprite = this.add.image(0, 0, 'trna_carrier').setDisplaySize(58, 58);
    const bead = this.add.circle(0, -24, 15, aaColor).setStrokeStyle(2.5, 0x041d26);
    const beadTxt = this.add
      .text(0, -24, aaCode, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#ffffff',
        stroke: '#041d26',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    carrier.add([sprite, bead, beadTxt]);
    this.fxLayer.add(carrier);

    const flightMs = Math.max(180, 340 - this.upgrades.turboSpinner * 55);

    this.tweens.add({
      targets: carrier,
      x: destX,
      y: destY,
      duration: flightMs,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (!this.scene.isActive()) {
          carrier.destroy();
          return;
        }
        if (isCorrect) {
          carrier.destroy();
          this.onCorrectBeadLinked(targetTicket);
        } else {
          // Mistake Bounce!
          if (this.proofreaderLeft > 0) {
            this.proofreaderLeft--;
            audioManager.playSfx(this, 'sfx_cool_vent', 0.55, 1.3);
            this.spawnFloatingText(destX, destY - 36, '🛡 Auto-Proofreader Blocked!', '#38bdf8', 16);
            this.refreshAllDisplays();
          } else {
            audioManager.playSfx(this, 'sfx_mistake', 0.7);
            vibrateLight(30);
            this.score = Math.max(0, this.score - 15);
            this.orderTimeLeft = Math.max(1, this.orderTimeLeft - 3);
            this.cameras.main.shake(130, 0.004);
            this.spawnFloatingText(
              destX,
              destY - 36,
              `Bounce! ${codon} (${aaCode}) ≠ ${targetTicket.codon} (${targetTicket.aminoAcid.code})`,
              '#ff5964',
              14
            );
            this.refreshHud();
          }
          // Cartoon bounce-away arc
          this.tweens.add({
            targets: carrier,
            x: destX + Phaser.Math.Between(-90, 90),
            y: destY - 110,
            angle: Phaser.Math.Between(-140, 140),
            alpha: 0,
            duration: 380,
            ease: 'Quad.easeOut',
            onComplete: () => carrier.destroy(),
          });
        }
      },
    });
  }

  private onCorrectBeadLinked(ticket: CodonTicket, bonusPoints = 0): void {
    if (ticket.translated) return;
    ticket.translated = true;
    this.chainBeads.push({ code: ticket.aminoAcid.code, color: ticket.aminoAcid.color });
    this.activeTicketIndex++;
    this.score += 50 + bonusPoints;
    this.recycleCharge = Math.min(2, this.recycleCharge + 1);

    audioManager.playSfx(this, 'sfx_bead_snap', 0.75, 0.95 + this.chainBeads.length * 0.06);
    vibrateLight(14);

    // Chef happy bounce
    this.tweens.add({
      targets: this.chefSprite,
      scaleY: this.chefSprite.scaleY * 1.16,
      duration: 110,
      yoyo: true,
    });

    this.spawnFloatingText(
      this.centerContainer.x,
      this.centerContainer.y + 54,
      `+${ticket.aminoAcid.code} Linked! (${ticket.anticodon})`,
      '#86efac',
      16
    );

    this.refreshAllDisplays();
  }

  private handleCenterActionClick(): void {
    if (this.screenState !== 'playing') return;
    audioManager.unlockAndStartBgm(this);

    if (this.isJammed) {
      this.unjamConveyor(false);
      return;
    }

    const active = this.getActiveTicket();
    if (!active) return;

    if (active.isMutated) {
      this.repairMutantCodon(active, false);
      return;
    }

    if (active.aminoAcid.isStop) {
      this.releaseCompletedProtein();
    }
  }

  private repairMutantCodon(ticket: CodonTicket, viaRecycle: boolean): void {
    if (!ticket.isMutated) return;
    ticket.isMutated = false;
    ticket.codon = ticket.originalCodon ?? ticket.codon;
    const pts = viaRecycle ? 60 : 30;
    this.score += pts;
    audioManager.playSfx(this, 'sfx_recycle', 0.7);
    this.spawnFloatingText(
      this.centerContainer.x,
      this.centerContainer.y + 110,
      `Mutation Repaired → ${ticket.codon}! +${pts}`,
      '#a5f3fc',
      16
    );
    this.refreshAllDisplays();
  }

  private releaseCompletedProtein(): void {
    const timeBonus = Math.round(this.orderTimeLeft * 2);
    const totalScoreGain = this.currentRecipe.rewardScore + timeBonus;
    const atpGain = this.currentRecipe.rewardAtp;

    this.score += totalScoreGain;
    this.atp += atpGain;
    this.totalProteins++;

    audioManager.playSfx(this, 'sfx_order_bell', 0.85);
    vibrateLight(25);
    this.spawnConfetti(this.centerContainer.x, this.centerContainer.y + 90);
    this.spawnFloatingText(
      this.centerContainer.x,
      this.centerContainer.y + 80,
      `★ ${this.currentRecipe.name} FOLDED! +${totalScoreGain} pts  +${atpGain} ATP`,
      '#ffe66d',
      19
    );

    this.saveProgressCheckpoint();

    // Advance to next order or between-shift Upgrade Shop
    if (this.orderIndex + 1 < this.shiftRecipes.length) {
      this.loadOrder(this.orderIndex + 1);
    } else {
      this.openUpgradeShop();
    }
  }

  // =========================================================================
  // HAZARDS & SALVAGE TOOLS
  // =========================================================================

  private handleCoolingVentClick(): void {
    if (this.screenState !== 'playing') return;
    audioManager.unlockAndStartBgm(this);
    audioManager.playSfx(this, 'sfx_cool_vent', 0.75);
    vibrateLight(14);

    this.ventSpinVel = 14;
    const cooled = this.temperature > 48;
    this.temperature = Math.max(37, this.temperature - 38);
    if (this.temperature < 60) {
      this.thermalSpikeActive = false;
    }
    if (cooled) {
      this.score += 20;
      this.spawnFloatingText(
        this.toolsContainer.x + 80,
        this.toolsContainer.y - 10,
        '❄ Cooled Down! +20',
        '#67e8f9',
        15
      );
    }
    this.redrawTempBar(
      Math.floor(this.layoutW * (this.layoutH < 480 ? 0.30 : 0.295)),
      Math.max(72, Math.floor((this.layoutH - 68) * 0.26)),
      56
    );
    this.refreshHud();
  }

  private unjamConveyor(viaRecycle: boolean): void {
    if (!this.isJammed) return;
    this.isJammed = false;
    const bonus = viaRecycle ? 50 : 20;
    this.score += bonus;
    audioManager.playSfx(this, 'sfx_recycle', 0.7);
    this.spawnFloatingText(
      this.centerContainer.x,
      this.centerContainer.y + 110,
      `Conveyor Unjammed! +${bonus}`,
      '#86efac',
      16
    );
    this.refreshAllDisplays();
  }

  private handleRecycleClick(): void {
    if (this.screenState !== 'playing') return;
    audioManager.unlockAndStartBgm(this);
    if (this.recycleCharge < 2) {
      this.spawnFloatingText(
        this.toolsContainer.x + 170,
        this.toolsContainer.y - 10,
        'Link beads to recharge Salvage!',
        '#fde68a',
        13
      );
      return;
    }

    // Priority 1: Clear Jam
    if (this.isJammed) {
      this.recycleCharge = 0;
      this.unjamConveyor(true);
      this.refreshAllDisplays();
      return;
    }

    const active = this.getActiveTicket();
    // Priority 2: Repair Mutant Codon
    if (active && active.isMutated) {
      this.recycleCharge = 0;
      this.repairMutantCodon(active, true);
      this.refreshAllDisplays();
      return;
    }

    // Priority 3: Auto-translate active non-stop codon for +50 bonus!
    if (active && !active.aminoAcid.isStop) {
      this.recycleCharge = 0;
      audioManager.playSfx(this, 'sfx_recycle', 0.8);
      this.onCorrectBeadLinked(active, 50);
      this.spawnFloatingText(
        this.centerContainer.x,
        this.centerContainer.y + 100,
        `♻ Salvage Enzyme Auto-Link! +50`,
        '#86efac',
        16
      );
      this.refreshAllDisplays();
      return;
    }

    // Priority 4: Auto-transcribe 1 triplet if nothing on conveyor yet
    if (this.transcribedRna.length < this.dnaFlat.length) {
      this.recycleCharge = 0;
      audioManager.playSfx(this, 'sfx_recycle', 0.8);
      const rem = Math.min(3, this.dnaFlat.length - this.transcribedRna.length);
      for (let i = 0; i < rem; i++) {
        const nextBase = transcribeBase(this.dnaFlat[this.transcribedRna.length]);
        this.handleTranscribeInput(nextBase);
      }
      this.score += 35;
      this.refreshAllDisplays();
    }
  }

  // =========================================================================
  // RENDERING HELPERS
  // =========================================================================

  private refreshAllDisplays(): void {
    const compact = this.layoutH < 480 || this.layoutW < 860;
    const pad = compact ? 8 : 14;
    const leftW = Math.floor(this.layoutW * (compact ? 0.30 : 0.295));
    const rightW = Math.floor(this.layoutW * (compact ? 0.32 : 0.315));
    const centerW = this.layoutW - leftW - rightW - pad * 4;

    this.refreshHud();
    this.redrawTranscriptionStrand(leftW, compact);
    this.redrawChainBeads(centerW, compact);
    this.redrawConveyorTickets(centerW, compact);
    this.redrawCenterActionButton(centerW, compact);
    this.refreshWheelReadout();

    // Proofreader badge
    this.proofBadgeText.setText(this.proofreaderLeft > 0 ? `🛡×${this.proofreaderLeft}` : '');

    // Recycle Enzyme status
    const ready = this.recycleCharge >= 2;
    this.recycleSprite.setAlpha(ready ? 1 : 0.42);
    this.recycleLabel
      .setText(ready ? 'SALVAGE\nREADY!' : `CHARGE\n${this.recycleCharge}/2`)
      .setColor(ready ? '#86efac' : '#94a3b8');

    // Update Codon Wheel hint (always hint 1st codon of Shift 1 or when Turbo Spinner owned)
    const active = this.getActiveTicket();
    const shouldHint =
      Boolean(active && !active.isMutated && !active.aminoAcid.isStop) &&
      (this.upgrades.turboSpinner > 0 || (this.shift === 1 && this.orderIndex === 0 && this.activeTicketIndex === 0));
    this.codonWheel.setHint(active && !active.isMutated ? active.codon : null, shouldHint);
    this.codonWheel.setEnabled(Boolean(active && !active.isMutated && !active.aminoAcid.isStop && !this.isJammed));

    this.syncWindowGameState();
  }

  private refreshHud(): void {
    this.shiftText.setText(`SHIFT ${this.shift}`);
    this.orderCountText.setText(`ORDERS ${this.orderIndex}/${this.shiftRecipes.length}`);
    this.scoreText.setText(`SCORE ${this.score}`);
    this.atpText.setText(`⚡ ${this.atp} ATP`);
    this.livesText.setText('♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, 3 - this.lives)));
    this.redrawTimerBar();
  }

  private redrawTimerBar(): void {
    this.timerBarGfx.clear();
    const compact = this.layoutH < 480 || this.layoutW < 860;
    const hudH = compact ? 44 : 52;
    const barW = Math.max(70, Math.min(160, this.layoutW * 0.14));
    const barH = compact ? 10 : 12;
    const bx = this.layoutW * 0.72;
    const by = hudH / 2 - barH / 2;

    const pct = Phaser.Math.Clamp(this.orderTimeLeft / Math.max(1, this.orderTimeMax), 0, 1);
    const col = pct > 0.45 ? 0x52e067 : pct > 0.22 ? 0xffb703 : 0xff5964;

    this.timerBarGfx.fillStyle(0x0b3545, 1);
    this.timerBarGfx.fillRoundedRect(bx, by, barW, barH, 6);
    this.timerBarGfx.fillStyle(col, 1);
    this.timerBarGfx.fillRoundedRect(bx + 1, by + 1, Math.max(4, (barW - 2) * pct), barH - 2, 5);
    this.timerBarGfx.lineStyle(1.5, 0xa5f3fc, 0.7);
    this.timerBarGfx.strokeRoundedRect(bx, by, barW, barH, 6);
  }

  private redrawTempBar(leftW: number, toolsH: number, iconSize: number): void {
    this.tempBarGfx.clear();
    const bx = 18 + iconSize;
    const bw = Math.max(40, leftW - iconSize * 2 - 42);
    const bh = 12;
    const by = toolsH * 0.56;
    const pct = Phaser.Math.Clamp((this.temperature - 30) / 70, 0, 1);
    const col = this.temperature >= 68 ? 0xff5964 : this.temperature >= 52 ? 0xffb703 : 0x38bdf8;

    this.tempBarGfx.fillStyle(0x092b38, 1);
    this.tempBarGfx.fillRoundedRect(bx, by, bw, bh, 6);
    this.tempBarGfx.fillStyle(col, 1);
    this.tempBarGfx.fillRoundedRect(bx + 1, by + 1, Math.max(4, (bw - 2) * pct), bh - 2, 5);
    this.tempBarGfx.lineStyle(1.5, 0x67e8f9, 0.65);
    this.tempBarGfx.strokeRoundedRect(bx, by, bw, bh, 6);

    const status = this.temperature >= 68 ? 'SPIKE! TAP FAN' : `${Math.round(this.temperature)}°C`;
    this.tempLabel.setText(status).setColor(this.temperature >= 68 ? '#ff8fa3' : '#a5f3fc');
  }

  private redrawTranscriptionStrand(leftW: number, compact: boolean): void {
    this.strandContainer.removeAll(true);
    const total = this.dnaFlat.length;
    if (total === 0) return;

    // Show a sliding window of up to 9 bases (3 triplets) so long Collagen chains never clip!
    const curIdx = Math.min(this.transcribedRna.length, total - 1);
    const curTriplet = Math.floor(curIdx / 3);
    const totalTriplets = Math.ceil(total / 3);
    const windowTriplets = Math.min(3, totalTriplets);
    const startTriplet = Math.max(0, Math.min(totalTriplets - windowTriplets, curTriplet - 1));
    const startBase = startTriplet * 3;
    const endBase = Math.min(total, startBase + windowTriplets * 3);
    const visibleCount = endBase - startBase;

    const labelMargin = compact ? 34 : 42;
    const availW = Math.max(120, leftW - labelMargin - 16);
    const cellW = Math.min(compact ? 21 : 27, Math.floor(availW / Math.max(1, visibleCount + 0.6)));
    const cellH = compact ? 22 : 28;
    const tripletGap = compact ? 4 : 6;
    const numGaps = Math.floor((visibleCount - 1) / 3);
    const rowW = visibleCount * cellW + numGaps * tripletGap;
    const startX = -leftW / 2 + labelMargin + (availW - rowW) / 2 + cellW / 2;

    // Row labels
    const dnaLbl = this.add
      .text(-leftW / 2 + 10, -cellH / 2 - 3, 'DNA', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '9px' : '10px',
        color: '#f472b6',
      })
      .setOrigin(0, 0.5);

    const rnaLbl = this.add
      .text(-leftW / 2 + 10, cellH / 2 + 3, 'mRNA', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '9px' : '10px',
        color: '#67e8f9',
      })
      .setOrigin(0, 0.5);

    this.strandContainer.add([dnaLbl, rnaLbl]);

    for (let k = 0; k < visibleCount; k++) {
      const globalIdx = startBase + k;
      const gapOffset = Math.floor(k / 3) * tripletGap;
      const cx = startX + k * cellW + gapOffset;
      const dnaB = this.dnaFlat[globalIdx];
      const isCurrent = globalIdx === this.transcribedRna.length;
      const done = globalIdx < this.transcribedRna.length;

      // DNA tile (top)
      const dnaBox = this.add.graphics();
      dnaBox.fillStyle(BASE_COLORS[dnaB], done ? 0.5 : 0.95);
      dnaBox.fillRoundedRect(cx - cellW / 2 + 1, -cellH - 3, cellW - 2, cellH, 6);
      if (isCurrent) {
        dnaBox.lineStyle(2.5, 0xffffff, 1);
        dnaBox.strokeRoundedRect(cx - cellW / 2 + 1, -cellH - 3, cellW - 2, cellH, 6);
      }

      const dnaTxt = this.add
        .text(cx, -cellH / 2 - 3, dnaB, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '15px',
          color: BASE_TEXT_COLORS[dnaB],
        })
        .setOrigin(0.5);

      // mRNA tile (bottom)
      const rnaBox = this.add.graphics();
      if (done) {
        const rb = this.transcribedRna[globalIdx];
        rnaBox.fillStyle(BASE_COLORS[rb], 1);
        rnaBox.fillRoundedRect(cx - cellW / 2 + 1, 3, cellW - 2, cellH, 6);
        const rnaTxt = this.add
          .text(cx, cellH / 2 + 3, rb, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: compact ? '12px' : '15px',
            color: BASE_TEXT_COLORS[rb],
          })
          .setOrigin(0.5);
        this.strandContainer.add([dnaBox, dnaTxt, rnaBox, rnaTxt]);
      } else {
        rnaBox.fillStyle(0x0b3545, 0.9);
        rnaBox.fillRoundedRect(cx - cellW / 2 + 1, 3, cellW - 2, cellH, 6);
        rnaBox.lineStyle(isCurrent ? 2.5 : 1.5, isCurrent ? 0xffe66d : 0x38bdf8, 0.9);
        rnaBox.strokeRoundedRect(cx - cellW / 2 + 1, 3, cellW - 2, cellH, 6);
        const qTxt = this.add
          .text(cx, cellH / 2 + 3, isCurrent ? '?' : '·', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: compact ? '12px' : '14px',
            color: isCurrent ? '#ffe66d' : '#64748b',
          })
          .setOrigin(0.5);
        this.strandContainer.add([dnaBox, dnaTxt, rnaBox, qTxt]);
      }
    }
  }

  private redrawChainBeads(centerW: number, compact: boolean): void {
    this.chainContainer.removeAll(true);
    const trayW = Math.min(centerW - 12, 360);
    const trayH = compact ? 42 : 52;

    const bg = this.add.graphics();
    bg.fillStyle(0x05202a, 0.84);
    bg.fillRoundedRect(-trayW / 2, -trayH / 2, trayW, trayH, 14);
    bg.lineStyle(2, 0x52e067, 0.65);
    bg.strokeRoundedRect(-trayW / 2, -trayH / 2, trayW, trayH, 14);
    this.chainContainer.add(bg);

    if (this.chainBeads.length === 0) {
      const hint = this.add
        .text(0, 0, 'Polypeptide Chain: Start at AUG (Met)', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: '#94a3b8',
        })
        .setOrigin(0.5);
      this.chainContainer.add(hint);
      return;
    }

    const r = compact ? 15 : 19;
    const spacing = Math.min(r * 2.5, (trayW - 28) / Math.max(1, this.chainBeads.length));
    const startX = -((this.chainBeads.length - 1) * spacing) / 2;

    // Connecting peptide bonds
    const lineG = this.add.graphics();
    lineG.lineStyle(4, 0xffe66d, 0.85);
    if (this.chainBeads.length > 1) {
      lineG.lineBetween(startX, 0, startX + (this.chainBeads.length - 1) * spacing, 0);
    }
    this.chainContainer.add(lineG);

    this.chainBeads.forEach((b, i) => {
      const bx = startX + i * spacing;
      const circle = this.add.circle(bx, 0, r, b.color).setStrokeStyle(2.5, 0x041d26);
      const lbl = this.add
        .text(bx, 0, b.code, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '9px' : '11px',
          color: '#ffffff',
          stroke: '#041d26',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      this.chainContainer.add([circle, lbl]);
    });
  }

  private redrawConveyorTickets(centerW: number, compact: boolean): void {
    this.conveyorContainer.removeAll(true);

    // Show active ticket centered in ribosome reading slot + upcoming tickets neatly inside centerW
    const ticketW = compact ? 62 : 76;
    const ticketH = compact ? 34 : 42;
    const gap = compact ? 6 : 8;
    const maxRightSpace = centerW / 2 - ticketW / 2 - 6;
    const extraSlots = Math.max(0, Math.floor(maxRightSpace / (ticketW + gap)));
    const maxVisible = 1 + Math.min(2, extraSlots);

    const startIdx = this.activeTicketIndex;
    for (let k = 0; k < maxVisible; k++) {
      const idx = startIdx + k;
      if (idx >= this.conveyorTickets.length) break;
      const t = this.conveyorTickets[idx];
      const tx = k * (ticketW + gap);
      const isCurrent = k === 0;

      const box = this.add.graphics();
      const borderCol = t.isMutated
        ? 0xf472b6
        : t.aminoAcid.isStop
        ? 0xff5964
        : t.aminoAcid.isStart
        ? 0xffb703
        : 0x38bdf8;

      box.fillStyle(isCurrent ? 0x0b3a4a : 0x06232e, 0.96);
      box.fillRoundedRect(tx - ticketW / 2, -ticketH / 2, ticketW, ticketH, 10);
      box.lineStyle(isCurrent ? 3.5 : 2, borderCol, 1);
      box.strokeRoundedRect(tx - ticketW / 2, -ticketH / 2, ticketW, ticketH, 10);

      const txt = this.add
        .text(tx, -3, t.codon, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '15px' : '18px',
          color: isCurrent ? '#ffffff' : '#bae6fd',
        })
        .setOrigin(0.5);

      const tag = this.add
        .text(
          tx,
          ticketH / 2 - 7,
          t.isMutated ? 'MUTANT!' : t.aminoAcid.isStop ? 'STOP' : t.aminoAcid.isStart ? 'START' : 'mRNA',
          {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '9px',
            color: t.isMutated ? '#f9a8d4' : t.aminoAcid.isStop ? '#fda4af' : '#67e8f9',
          }
        )
        .setOrigin(0.5);

      this.conveyorContainer.add([box, txt, tag]);
    }
  }

  private redrawCenterActionButton(centerW: number, compact: boolean): void {
    const btnW = Math.min(centerW - 18, compact ? 230 : 280);
    const btnH = compact ? 42 : 50;
    const active = this.getActiveTicket();

    let label = 'Transcribe DNA on Left →';
    let bgCol = 0x0b3545;
    let strokeCol = 0x38bdf8;
    let textCol = '#a5f3fc';
    let clickable = false;

    if (this.isJammed) {
      label = '⚠ TAP TO UNJAM!';
      bgCol = 0xd97706;
      strokeCol = 0xfef08a;
      textCol = '#ffffff';
      clickable = true;
    } else if (active && active.isMutated) {
      label = '🧬 FIX MUTATION (+30)';
      bgCol = 0xdb2777;
      strokeCol = 0xfbcfe8;
      textCol = '#ffffff';
      clickable = true;
    } else if (active && active.aminoAcid.isStop) {
      label = '🔔 RELEASE PROTEIN!';
      bgCol = 0x16a34a;
      strokeCol = 0x86efac;
      textCol = '#ffffff';
      clickable = true;
    } else if (active) {
      label = `TRANSLATE [ ${active.codon} ] →`;
      bgCol = 0x0e4459;
      strokeCol = 0xffe66d;
      textCol = '#ffe66d';
      clickable = false;
    }

    this.actionBtnGfx.clear();
    this.actionBtnGfx.fillStyle(bgCol, 0.95);
    this.actionBtnGfx.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
    this.actionBtnGfx.lineStyle(clickable ? 3.5 : 2, strokeCol, 1);
    this.actionBtnGfx.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);

    this.actionBtnText.setText(label).setColor(textCol).setFontSize(compact ? '14px' : '17px');
    this.actionBtnZone.setSize(btnW, btnH);
    this.actionBtnZone.input!.cursor = clickable ? 'pointer' : 'default';
  }

  private refreshWheelReadout(): void {
    const active = this.getActiveTicket();
    const sel = this.codonWheel.getSelectionString();
    if (!active) {
      this.wheelReadoutText.setText('Transcribe DNA to feed mRNA');
    } else if (active.isMutated) {
      this.wheelReadoutText.setText('Repair Mutant Codon First!');
    } else if (active.aminoAcid.isStop) {
      this.wheelReadoutText.setText(`${active.codon} = STOP → Release!`);
    } else {
      this.wheelReadoutText.setText(`Target: ${active.codon}  •  Wheel: ${sel}`);
    }
  }

  // =========================================================================
  // BETWEEN-SHIFT UPGRADE SHOP & GAME OVER MODALS
  // =========================================================================

  private openUpgradeShop(): void {
    this.screenState = 'shop';
    this.modalOverlay.removeAll(true);
    this.modalOverlay.setVisible(true);

    const w = this.layoutW;
    const h = this.layoutH;
    const compact = h < 460 || w < 760;

    const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 0x021218, 0.78).setInteractive();
    const panelW = Math.min(w - 32, compact ? 640 : 740);
    const panelH = Math.min(h - 24, compact ? 330 : 410);
    const px = w / 2;
    const py = h / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x072633, 0.96);
    panel.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);
    panel.lineStyle(3.5, 0x52e067, 0.9);
    panel.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);

    const head = this.add
      .text(px, py - panelH / 2 + (compact ? 26 : 36), `SHIFT ${this.shift} COMPLETE!`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '24px' : '32px',
        color: '#ffe66d',
        stroke: '#041d26',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(px, head.y + (compact ? 24 : 30), `Available Energy: ⚡ ${this.atp} ATP`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '13px' : '16px',
        color: '#86efac',
      })
      .setOrigin(0.5);

    this.modalOverlay.add([dimmer, panel, head, sub]);

    const items: {
      key: keyof UpgradeState;
      title: string;
      desc: string;
      costs: number[];
      color: number;
    }[] = [
      {
        key: 'turboSpinner',
        title: 'Turbo Spinner',
        desc: 'Faster tRNA delivery +\nhighlights target ring',
        costs: [45, 75, 110],
        color: 0x00d2ff,
      },
      {
        key: 'autoProofreader',
        title: 'Auto-Proofreader',
        desc: 'Blocks 1 mistake per\norder with zero penalty',
        costs: [50, 85, 120],
        color: 0xffb703,
      },
      {
        key: 'wideConveyor',
        title: 'Wide Conveyor',
        desc: '+12s order patience &\nslower thermal rise',
        costs: [45, 80, 115],
        color: 0x52e067,
      },
    ];

    const cardW = (panelW - 56) / 3;
    const cardH = compact ? 156 : 196;
    const cardY = py + (compact ? 2 : 6);

    items.forEach((item, idx) => {
      const cx = px - panelW / 2 + 28 + cardW * idx + cardW / 2;
      const lvl = this.upgrades[item.key];
      const maxed = lvl >= item.costs.length;
      const cost = maxed ? 0 : item.costs[lvl];
      const canBuy = !maxed && this.atp >= cost;

      const cardG = this.add.graphics();
      cardG.fillStyle(0x0b3545, 0.95);
      cardG.fillRoundedRect(cx - cardW / 2 + 4, cardY - cardH / 2, cardW - 8, cardH, 14);
      cardG.lineStyle(2.5, item.color, 0.9);
      cardG.strokeRoundedRect(cx - cardW / 2 + 4, cardY - cardH / 2, cardW - 8, cardH, 14);

      const t = this.add
        .text(cx, cardY - cardH / 2 + (compact ? 22 : 28), item.title, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '15px' : '18px',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const lvTxt = this.add
        .text(cx, t.y + (compact ? 20 : 24), `Level ${lvl} / 3`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '11px' : '12px',
          color: '#fde68a',
        })
        .setOrigin(0.5);

      const d = this.add
        .text(cx, lvTxt.y + (compact ? 30 : 38), item.desc, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '11px' : '12px',
          color: '#d8f8ff',
          align: 'center',
        })
        .setOrigin(0.5);

      const bW = cardW - 28;
      const bH = compact ? 36 : 42;
      const bY = cardY + cardH / 2 - (compact ? 26 : 30);
      const buyG = this.add.graphics();
      buyG.fillStyle(maxed ? 0x334155 : canBuy ? item.color : 0x1e293b, 1);
      buyG.fillRoundedRect(cx - bW / 2, bY - bH / 2, bW, bH, 10);

      const buyLbl = this.add
        .text(cx, bY, maxed ? 'MAXED' : `BUY ⚡${cost}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '14px' : '16px',
          color: maxed ? '#94a3b8' : canBuy ? '#042029' : '#64748b',
        })
        .setOrigin(0.5);

      this.modalOverlay.add([cardG, t, lvTxt, d, buyG, buyLbl]);

      if (canBuy) {
        const z = this.add.zone(cx, bY, bW, bH).setInteractive({ useHandCursor: true });
        z.on('pointerdown', () => {
          this.atp -= cost;
          this.upgrades[item.key]++;
          audioManager.playSfx(this, 'sfx_recycle', 0.8);
          this.openUpgradeShop();
        });
        this.modalOverlay.add(z);
      }
    });

    // Next Shift button
    const nextW = compact ? 220 : 260;
    const nextH = compact ? 44 : 52;
    const nextY = py + panelH / 2 - (compact ? 34 : 42);
    const nextG = this.add.graphics();
    nextG.fillStyle(0x52e067, 1);
    nextG.fillRoundedRect(px - nextW / 2, nextY - nextH / 2, nextW, nextH, 14);
    nextG.lineStyle(3, 0xffffff, 0.95);
    nextG.strokeRoundedRect(px - nextW / 2, nextY - nextH / 2, nextW, nextH, 14);

    const nextTxt = this.add
      .text(px, nextY, `START SHIFT ${this.shift + 1} →`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '19px' : '22px',
        color: '#042a15',
      })
      .setOrigin(0.5);

    const nextZone = this.add.zone(px, nextY, nextW, nextH).setInteractive({ useHandCursor: true });
    nextZone.on('pointerdown', () => {
      audioManager.playSfx(this, 'sfx_order_bell', 0.7);
      this.startShift(this.shift + 1);
    });

    this.modalOverlay.add([nextG, nextTxt, nextZone]);
    this.syncWindowGameState();
  }

  private openGameOverModal(): void {
    this.screenState = 'gameover';
    this.saveProgressCheckpoint();
    this.modalOverlay.removeAll(true);
    this.modalOverlay.setVisible(true);

    const w = this.layoutW;
    const h = this.layoutH;
    const compact = h < 460;

    const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 0x021218, 0.82).setInteractive();
    const panelW = Math.min(w - 40, 480);
    const panelH = Math.min(h - 32, compact ? 280 : 340);
    const px = w / 2;
    const py = h / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x07232e, 0.96);
    panel.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);
    panel.lineStyle(3.5, 0xff5964, 0.9);
    panel.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 22);

    const head = this.add
      .text(px, py - panelH / 2 + 42, 'SHIFT ENDED!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '28px' : '36px',
        color: '#ff8fa3',
        stroke: '#041d26',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        px,
        py - 6,
        `Final Score: ${this.score}\nBest Score: ${this.saveData.highScore}\nShift Reached: ${this.shift}   •   Proteins Folded: ${this.totalProteins}`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '13px' : '15px',
          color: '#e0f2fe',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const btnW = 220;
    const btnH = 50;
    const btnY = py + panelH / 2 - 48;
    const btnG = this.add.graphics();
    btnG.fillStyle(0x52e067, 1);
    btnG.fillRoundedRect(px - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);
    btnG.lineStyle(3, 0xffffff, 0.95);
    btnG.strokeRoundedRect(px - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);

    const btnTxt = this.add
      .text(px, btnY, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#042a15',
      })
      .setOrigin(0.5);

    const btnZone = this.add.zone(px, btnY, btnW, btnH).setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => {
      audioManager.playSfx(this, 'sfx_order_bell', 0.7);
      this.scene.restart();
    });

    this.modalOverlay.add([dimmer, panel, head, stats, btnG, btnTxt, btnZone]);
    this.syncWindowGameState();
  }

  // =========================================================================
  // VFX & HELPERS
  // =========================================================================

  private spawnFloatingText(x: number, y: number, msg: string, color: string, size = 16): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${size}px`,
        color,
        stroke: '#041d26',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(50);
    this.fxLayer.add(txt);
    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnConfetti(x: number, y: number): void {
    const colors = [0xffe66d, 0x52e067, 0x00d2ff, 0xff5964, 0xf472b6];
    for (let i = 0; i < 18; i++) {
      const p = this.add.circle(x, y, Phaser.Math.Between(4, 8), colors[i % colors.length]).setDepth(45);
      this.fxLayer.add(p);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(55, 140);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 20,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(450, 750),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private getUpdatedSaveData(): SaveData {
    this.saveData = {
      schemaVersion: 1,
      highScore: Math.max(this.saveData.highScore, this.score),
      bestShift: Math.max(this.saveData.bestShift, this.shift),
      totalProteins: Math.max(this.saveData.totalProteins, this.totalProteins),
    };
    this.registry.set('saveData', this.saveData);
    return this.saveData;
  }

  private saveProgressCheckpoint(): void {
    persistSaveData(this.getUpdatedSaveData());
  }

  public syncWindowGameState(): void {
    if (!window.game) return;
    const active = this.getActiveTicket();
    window.game.state = {
      screen: this.screenState,
      score: this.score,
      lives: this.lives,
      atp: this.atp,
      shift: this.shift,
      ordersCompleted: this.orderIndex,
      ordersTarget: this.shiftRecipes.length,
      activeOrderName: this.currentRecipe?.name ?? '',
      activeCodon: active?.codon ?? '',
      transcribeProgress: this.transcribedRna.length,
      transcribeTotal: this.dnaFlat.length,
      chainLength: this.chainBeads.length,
      temperature: Math.round(this.temperature),
      isJammed: this.isJammed,
      recycleReady: this.recycleCharge >= 2,
      upgrades: { ...this.upgrades },
      player: { x: Math.round(this.chefSprite?.x ?? 0), y: Math.round(this.chefSprite?.y ?? 0) },
    };
  }

  // =========================================================================
  // FIXED-STEP SIMULATION UPDATE
  // =========================================================================

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Ambient bubbles & cooling fan rotation
    for (const b of this.bubbles) {
      b.gfx.y -= b.speed * dt;
      b.gfx.x = b.baseX + Math.sin(this.elapsed * 1.3 + b.phase) * 8;
      if (b.gfx.y < -20) b.gfx.y = this.layoutH + 20;
    }

    this.ventSprite.rotation += this.ventSpinVel * dt;
    this.ventSpinVel = Phaser.Math.Linear(this.ventSpinVel, 0.7, Math.min(1, dt * 2.5));

    if (this.screenState !== 'playing') return;

    // Order Patience Timer
    this.orderTimeLeft -= dt;
    if (this.orderTimeLeft <= 0) {
      this.lives--;
      audioManager.playSfx(this, 'sfx_mistake', 0.8);
      this.cameras.main.shake(220, 0.008);
      if (this.lives <= 0) {
        this.lives = 0;
        this.refreshHud();
        this.openGameOverModal();
        return;
      } else {
        this.spawnFloatingText(
          this.layoutW / 2,
          this.layoutH * 0.35,
          'Recipe Spilled! -1 Heart (Retrying Order)',
          '#ff5964',
          19
        );
        this.loadOrder(this.orderIndex);
        return;
      }
    }

    // Hazards (active from Shift 2+, gentle thermal drift in Shift 1)
    const heatFactor = Math.max(0.45, 1 - this.upgrades.wideConveyor * 0.18);
    if (this.shift >= 2) {
      this.thermalCooldown -= dt;
      if (this.thermalCooldown <= 0 && !this.thermalSpikeActive) {
        this.thermalSpikeActive = true;
        this.thermalCooldown = Math.max(14, 24 - this.shift * 2);
        audioManager.playSfx(this, 'sfx_alert', 0.65);
        this.spawnFloatingText(
          this.toolsContainer.x + 120,
          this.toolsContainer.y - 16,
          '🔥 THERMAL SPIKE! Tap Cooling Fan!',
          '#ff8fa3',
          15
        );
      }

      if (this.thermalSpikeActive) {
        this.temperature = Math.min(100, this.temperature + dt * 5.2 * heatFactor);
      } else {
        this.temperature = Math.min(62, this.temperature + dt * 0.7 * heatFactor);
      }

      if (this.temperature >= 100) {
        this.temperature = 58;
        this.thermalSpikeActive = false;
        this.orderTimeLeft = Math.max(2, this.orderTimeLeft - 8);
        audioManager.playSfx(this, 'sfx_mistake', 0.7);
        this.spawnFloatingText(this.layoutW / 2, this.layoutH * 0.3, 'Overheated! -8s Patience!', '#ff5964', 17);
      }

      // Periodic mRNA Jam if conveyor has active tickets
      if (!this.isJammed && this.getActiveTicket()) {
        this.jamTimer -= dt;
        if (this.jamTimer <= 0) {
          this.isJammed = true;
          this.jamTimer = Math.max(16, 28 - this.shift * 2);
          audioManager.playSfx(this, 'sfx_alert', 0.65);
          this.spawnFloatingText(this.centerContainer.x, this.centerContainer.y + 80, '⚠ mRNA JAM! Tap UNJAM!', '#ffb703', 17);
          this.refreshAllDisplays();
        }
      }
    } else {
      // Gentle warm-up in Shift 1 so player can still test the Cooling Fan
      this.temperature = Math.min(54, this.temperature + dt * 0.4 * heatFactor);
    }

    // Heat vignette glow
    const heatAlpha = this.temperature >= 65 ? ((this.temperature - 65) / 35) * 0.24 : 0;
    this.heatOverlay.setAlpha(heatAlpha);

    // Refresh bars smoothly
    this.redrawTimerBar();
    const compact = this.layoutH < 480 || this.layoutW < 860;
    const leftW = Math.floor(this.layoutW * (compact ? 0.30 : 0.295));
    const toolsH = Math.max(72, Math.floor((this.layoutH - (compact ? 60 : 80)) * 0.26));
    this.redrawTempBar(leftW, toolsH, Math.min(toolsH - 14, compact ? 52 : 68));
    this.syncWindowGameState();
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(Math.min(delta / 1000, 0.1));
  }
}

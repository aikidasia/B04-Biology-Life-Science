import Phaser from 'phaser';
import { SoundEngine } from '../audio';
import { isCoarsePointer, loadSaveData, persistSaveData, triggerHaptic } from '../platform';
import { CAMPAIGN_WAVES, OperonSimulation } from '../simulation';
import { OperonMode } from '../types';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  pad: number;
  topBarH: number;
  chamberRect: Rect;
  statusRect: Rect;
  trackY: number;
  trackX: number;
  trackW: number;
  operatorRect: Rect;
  deckY: number;
  deckH: number;
  btnToggle: Rect;
  btnStd: Rect;
  btnDual: Rect;
  btnOver: Rect;
  btnPause: Rect;
  btnMute: Rect;
}

interface ButtonView {
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  sub: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
}

export class OperonScene extends Phaser.Scene {
  public sim!: OperonSimulation;
  public sfx!: SoundEngine;

  private bgImage!: Phaser.GameObjects.Image;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;

  private layout!: LayoutMetrics;
  private coarsePointer = false;

  // HUD text elements
  private txtGlucoseLabel!: Phaser.GameObjects.Text;
  private txtGlucoseVal!: Phaser.GameObjects.Text;
  private txtLactoseLabel!: Phaser.GameObjects.Text;
  private txtLactoseVal!: Phaser.GameObjects.Text;
  private txtWaveBadge!: Phaser.GameObjects.Text;
  private txtWaveNext!: Phaser.GameObjects.Text;
  private txtScore!: Phaser.GameObjects.Text;
  private txtAtp!: Phaser.GameObjects.Text;
  private txtRaw!: Phaser.GameObjects.Text;
  private txtLactase!: Phaser.GameObjects.Text;
  private txtStatus!: Phaser.GameObjects.Text;
  private txtPauseIcon!: Phaser.GameObjects.Text;
  private txtMuteIcon!: Phaser.GameObjects.Text;

  // Track schematic labels
  private txtSegCap!: Phaser.GameObjects.Text;
  private txtSegP!: Phaser.GameObjects.Text;
  private txtSegO!: Phaser.GameObjects.Text;
  private txtSegZ!: Phaser.GameObjects.Text;
  private txtSegY!: Phaser.GameObjects.Text;
  private txtSegA!: Phaser.GameObjects.Text;
  private txtClampTag!: Phaser.GameObjects.Text;
  private txtChamberLegend!: Phaser.GameObjects.Text;

  // Interactive zones & buttons
  private operatorZone!: Phaser.GameObjects.Zone;
  private pauseZone!: Phaser.GameObjects.Zone;
  private muteZone!: Phaser.GameObjects.Zone;
  private btnToggle!: ButtonView;
  private btnStd!: ButtonView;
  private btnDual!: ButtonView;
  private btnOver!: ButtonView;

  // Overlay UI (Title / Pause / Victory / Game Over)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayTitle!: Phaser.GameObjects.Text;
  private overlaySubtitle!: Phaser.GameObjects.Text;
  private overlayStats!: Phaser.GameObjects.Text;
  private overlayPrimaryBtnBg!: Phaser.GameObjects.Graphics;
  private overlayPrimaryBtnTxt!: Phaser.GameObjects.Text;
  private overlayPrimaryZone!: Phaser.GameObjects.Zone;
  private overlaySecondaryBtnBg!: Phaser.GameObjects.Graphics;
  private overlaySecondaryBtnTxt!: Phaser.GameObjects.Text;
  private overlaySecondaryZone!: Phaser.GameObjects.Zone;
  private lastOverlayScreen = '';

  // Floating delta text pool
  private deltaTexts: Phaser.GameObjects.Text[] = [];

  // Gamepad edge-trigger tracking
  private prevGamepadButtons: boolean[] = [];

  constructor() {
    super({ key: 'OperonScene' });
  }

  public preload(): void {
    if (!this.textures.exists('bg_blueprint')) {
      this.load.image('bg_blueprint', 'assets/bg_blueprint.png');
    }
  }

  public create(): void {
    this.coarsePointer = isCoarsePointer();
    this.lastOverlayScreen = '';
    this.prevGamepadButtons = [];
    this.deltaTexts = [];

    this.sfx = new SoundEngine();
    this.sim = new OperonSimulation({
      onClamp: (open) => {
        this.sfx.playClamp(open);
        triggerHaptic(14);
      },
      onModeSwitch: (mode) => {
        this.sfx.playModeSwitch(mode);
        triggerHaptic(12);
      },
      onLactoseBind: () => this.sfx.playLactoseBind(),
      onTranscribe: (overload) => this.sfx.playTranscribeTick(overload),
      onAlert: (kind) => this.sfx.playAlert(kind),
      onResolution: (victory) => this.sfx.playResolution(victory),
      onScorePersist: (score, efficiency, victory) => {
        loadSaveData().then((prev) => {
          persistSaveData({
            bestScore: Math.max(prev.bestScore, score),
            bestEfficiency: Math.max(prev.bestEfficiency, efficiency),
            shiftsCompleted: prev.shiftsCompleted + (victory ? 1 : 0),
          });
        });
      },
    });

    loadSaveData().then((save) => {
      this.sim.setBestScore(save.bestScore);
    });

    // Background blueprint
    this.bgImage = this.add.image(0, 0, 'bg_blueprint').setOrigin(0.5, 0.5).setAlpha(0.75);

    this.worldGfx = this.add.graphics();
    this.hudGfx = this.add.graphics();

    this.createHudTexts();
    this.createTrackLabels();
    this.createInteractiveControls();
    this.createOverlayUi();
    this.bindKeyboard();

    // Unlock audio on first pointer or key interaction
    this.input.on('pointerdown', () => {
      this.sfx.unlock();
    });

    // Responsive layout
    this.recomputeLayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Notify host touch gamepad if present (we use native direct touch buttons)
    try {
      window.pillowfort?.gamepad?.hide?.();
    } catch {
      // ignore
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene || !this.scene.isActive()) return;
    this.recomputeLayout(gameSize.width, gameSize.height);
  }

  private createHudTexts(): void {
    const mono = { fontFamily: '"Space Mono", monospace', color: '#e2f4ff' };
    const head = { fontFamily: '"Chakra Petch", sans-serif', fontStyle: 'bold', color: '#e2f4ff' };

    this.txtGlucoseLabel = this.add.text(0, 0, 'GLUCOSE', { ...head, fontSize: '12px', color: '#7dd3fc' });
    this.txtGlucoseVal = this.add.text(0, 0, '80%', { ...mono, fontSize: '13px', color: '#e0f2fe' }).setOrigin(1, 0);

    this.txtLactoseLabel = this.add.text(0, 0, 'LACTOSE', { ...head, fontSize: '12px', color: '#fbbf24' });
    this.txtLactoseVal = this.add.text(0, 0, '0%', { ...mono, fontSize: '13px', color: '#fef3c7' }).setOrigin(1, 0);

    this.txtWaveBadge = this.add.text(0, 0, 'WAVE 1/6 • GLUCOSE BASELINE', {
      ...head,
      fontSize: '14px',
      color: '#38bdf8',
    }).setOrigin(0.5, 0);

    this.txtWaveNext = this.add.text(0, 0, 'NEXT: LACTOSE ONLY', {
      ...mono,
      fontSize: '11px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0);

    this.txtScore = this.add.text(0, 0, 'SCORE 0', { ...mono, fontSize: '13px', color: '#f8fafc' }).setOrigin(1, 0);
    this.txtAtp = this.add.text(0, 0, 'ATP 78%', { ...head, fontSize: '12px', color: '#22e5b8' });
    this.txtRaw = this.add.text(0, 0, 'RAW 100%', { ...head, fontSize: '12px', color: '#c084fc' });
    this.txtLactase = this.add.text(0, 0, 'LACTASE 18%', { ...mono, fontSize: '11px', color: '#5eead4' }).setOrigin(1, 0.5);

    this.txtStatus = this.add.text(0, 0, '', {
      ...head,
      fontSize: '14px',
      color: '#22e5b8',
      align: 'center',
    }).setOrigin(0.5, 0.5);

    this.txtPauseIcon = this.add.text(0, 0, 'II', { ...head, fontSize: '15px', color: '#cbd5e1' }).setOrigin(0.5);
    this.txtMuteIcon = this.add.text(0, 0, 'SFX', { ...head, fontSize: '12px', color: '#38bdf8' }).setOrigin(0.5);

    for (let i = 0; i < 10; i++) {
      const t = this.add.text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontStyle: 'bold',
        fontSize: '15px',
        color: '#22e5b8',
        stroke: '#040a12',
        strokeThickness: 3,
      }).setOrigin(0.5).setVisible(false);
      this.deltaTexts.push(t);
    }
  }

  private createTrackLabels(): void {
    const segStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '13px',
      color: '#e2f4ff',
      stroke: '#06111e',
      strokeThickness: 3,
    };
    this.txtSegCap = this.add.text(0, 0, 'CAP', { ...segStyle, color: '#34d399' }).setOrigin(0.5);
    this.txtSegP = this.add.text(0, 0, 'PROMOTER (P)', segStyle).setOrigin(0.5);
    this.txtSegO = this.add.text(0, 0, 'OPERATOR (O)', { ...segStyle, color: '#fbbf24' }).setOrigin(0.5);
    this.txtSegZ = this.add.text(0, 0, 'lacZ', { ...segStyle, color: '#38bdf8' }).setOrigin(0.5);
    this.txtSegY = this.add.text(0, 0, 'lacY', { ...segStyle, color: '#38bdf8' }).setOrigin(0.5);
    this.txtSegA = this.add.text(0, 0, 'lacA', { ...segStyle, color: '#38bdf8' }).setOrigin(0.5);

    this.txtClampTag = this.add.text(0, 0, 'REPRESSOR', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontStyle: 'bold',
      fontSize: '11px',
      color: '#f8fafc',
      stroke: '#040a12',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.txtChamberLegend = this.add.text(0, 0, '● GLUCOSE (PREFERRED)   ◆ LACTOSE KEY (NEEDS LACTASE)', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      color: '#94a3b8',
    }).setOrigin(0, 0.5);
  }

  private makeButton(label: string, sub: string, onClick: () => void): ButtonView {
    const bg = this.add.graphics();
    const txtLabel = this.add.text(0, 0, label, {
      fontFamily: '"Chakra Petch", sans-serif',
      fontStyle: 'bold',
      fontSize: '15px',
      color: '#f8fafc',
    }).setOrigin(0.5, 0.5);
    const txtSub = this.add.text(0, 0, sub, {
      fontFamily: '"Space Mono", monospace',
      fontSize: '11px',
      color: '#94a3b8',
    }).setOrigin(0.5, 0.5);
    const zone = this.add.zone(0, 0, 120, 50).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      this.sfx.unlock();
      onClick();
    });
    return { bg, label: txtLabel, sub: txtSub, zone };
  }

  private createInteractiveControls(): void {
    // Direct tap/click on Operator clamp on the DNA track
    this.operatorZone = this.add.zone(0, 0, 120, 120).setInteractive({ useHandCursor: true });
    this.operatorZone.on('pointerdown', () => {
      this.sfx.unlock();
      if (this.sim.screen === 'playing') {
        this.sim.toggleOperon();
      }
    });

    this.pauseZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
    this.pauseZone.on('pointerdown', () => {
      this.sfx.unlock();
      if (this.sim.screen === 'playing' || this.sim.screen === 'paused') {
        this.sim.togglePause();
      }
    });

    this.muteZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
    this.muteZone.on('pointerdown', () => {
      this.sfx.unlock();
      const muted = this.sfx.toggleMute();
      this.txtMuteIcon.setText(muted ? 'MUTE' : 'SFX');
      this.txtMuteIcon.setColor(muted ? '#64748b' : '#38bdf8');
    });

    const toggleSub = this.coarsePointer ? 'TAP TO SWITCH' : '[SPACE] OR CLICK (O)';
    this.btnToggle = this.makeButton('OPERON: CLAMPED', toggleSub, () => this.sim.toggleOperon());
    this.btnStd = this.makeButton(this.coarsePointer ? 'STANDARD' : '[1] STANDARD', '1x NORMAL', () => this.sim.setMode('standard'));
    this.btnDual = this.makeButton(this.coarsePointer ? 'DUAL HARVEST' : '[2] DUAL HARVEST', '0.5x BOTH SUGARS', () => this.sim.setMode('dual'));
    this.btnOver = this.makeButton(this.coarsePointer ? 'OVERLOAD' : '[3] OVERLOAD', '3x LACTASE', () => this.sim.setMode('overload'));
  }

  private createOverlayUi(): void {
    this.overlayContainer = this.add.container(0, 0).setDepth(100);
    this.overlayGfx = this.add.graphics();

    this.overlayTitle = this.add.text(0, 0, 'OPERON SWITCHBOARD', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontStyle: 'bold',
      fontSize: '42px',
      color: '#e0f7ff',
      stroke: '#030b14',
      strokeThickness: 6,
      align: 'center',
    }).setOrigin(0.5);

    this.overlaySubtitle = this.add.text(0, 0, '', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '17px',
      color: '#bae6fd',
      align: 'center',
      wordWrap: { width: 580 },
    }).setOrigin(0.5);

    this.overlayStats = this.add.text(0, 0, '', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '14px',
      color: '#cbd5e1',
      align: 'center',
      lineSpacing: 6,
    }).setOrigin(0.5);

    this.overlayPrimaryBtnBg = this.add.graphics();
    this.overlayPrimaryBtnTxt = this.add.text(0, 0, 'START SHIFT', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontStyle: 'bold',
      fontSize: '20px',
      color: '#04121d',
    }).setOrigin(0.5);
    this.overlayPrimaryZone = this.add.zone(0, 0, 240, 54).setInteractive({ useHandCursor: true });
    this.overlayPrimaryZone.on('pointerdown', () => {
      this.sfx.unlock();
      this.handleOverlayPrimary();
    });

    this.overlaySecondaryBtnBg = this.add.graphics();
    this.overlaySecondaryBtnTxt = this.add.text(0, 0, 'ENDLESS SHIFT', {
      fontFamily: '"Chakra Petch", sans-serif',
      fontStyle: 'bold',
      fontSize: '16px',
      color: '#38bdf8',
    }).setOrigin(0.5);
    this.overlaySecondaryZone = this.add.zone(0, 0, 200, 46).setInteractive({ useHandCursor: true });
    this.overlaySecondaryZone.on('pointerdown', () => {
      this.sfx.unlock();
      this.handleOverlaySecondary();
    });

    this.overlayContainer.add([
      this.overlayGfx,
      this.overlayTitle,
      this.overlaySubtitle,
      this.overlayStats,
      this.overlayPrimaryBtnBg,
      this.overlayPrimaryBtnTxt,
      this.overlayPrimaryZone,
      this.overlaySecondaryBtnBg,
      this.overlaySecondaryBtnTxt,
      this.overlaySecondaryZone,
    ]);
  }

  private handleOverlayPrimary(): void {
    const s = this.sim.screen;
    if (s === 'title' || s === 'gameover' || s === 'victory') {
      this.sim.startNewShift(false);
    } else if (s === 'paused') {
      this.sim.togglePause();
    }
  }

  private handleOverlaySecondary(): void {
    const s = this.sim.screen;
    if (s === 'victory') {
      this.sim.continueEndless();
    } else if (s === 'paused') {
      this.sim.startNewShift(false);
    }
  }

  private bindKeyboard(): void {
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.sfx.unlock();
      if (this.sim.screen === 'playing') {
        this.sim.toggleOperon();
      } else if (this.sim.screen === 'title' || this.sim.screen === 'gameover' || this.sim.screen === 'victory') {
        this.sim.startNewShift(false);
      } else if (this.sim.screen === 'paused') {
        this.sim.togglePause();
      }
    });

    this.input.keyboard?.on('keydown-ENTER', () => {
      this.sfx.unlock();
      if (this.sim.screen !== 'playing') {
        this.handleOverlayPrimary();
      }
    });

    this.input.keyboard?.on('keydown-ONE', () => {
      this.sfx.unlock();
      this.sim.setMode('standard');
    });
    this.input.keyboard?.on('keydown-TWO', () => {
      this.sfx.unlock();
      this.sim.setMode('dual');
    });
    this.input.keyboard?.on('keydown-THREE', () => {
      this.sfx.unlock();
      this.sim.setMode('overload');
    });
    this.input.keyboard?.on('keydown-P', () => {
      if (this.sim.screen === 'playing' || this.sim.screen === 'paused') {
        this.sim.togglePause();
      }
    });
    this.input.keyboard?.on('keydown-ESC', () => {
      if (this.sim.screen === 'playing' || this.sim.screen === 'paused') {
        this.sim.togglePause();
      }
    });
    this.input.keyboard?.on('keydown-M', () => {
      this.sfx.unlock();
      const muted = this.sfx.toggleMute();
      this.txtMuteIcon.setText(muted ? 'MUTE' : 'SFX');
      this.txtMuteIcon.setColor(muted ? '#64748b' : '#38bdf8');
    });
  }

  private recomputeLayout(w: number, h: number): void {
    const compact = h < 480 || w < 860;
    const pad = compact ? 10 : 18;
    const topBarH = compact ? 58 : 74;
    const deckH = compact ? 52 : 64;
    const deckY = h - pad - deckH;

    // Cover background cleanly
    this.bgImage.setPosition(w / 2, h / 2);
    const scaleX = w / 2048;
    const scaleY = h / 1024;
    this.bgImage.setScale(Math.max(scaleX, scaleY));

    const chamberTop = pad + topBarH + (compact ? 6 : 10);
    const statusH = compact ? 28 : 34;
    const trackAreaH = compact ? 116 : 168;
    const chamberH = Math.max(76, deckY - chamberTop - statusH - trackAreaH - (compact ? 14 : 24));

    const chamberRect: Rect = {
      x: pad,
      y: chamberTop,
      w: w - pad * 2,
      h: chamberH,
    };

    const statusRect: Rect = {
      x: pad,
      y: chamberRect.y + chamberRect.h + (compact ? 6 : 10),
      w: w - pad * 2,
      h: statusH,
    };

    const trackX = pad + (compact ? 14 : 28);
    const trackW = w - trackX * 2;
    const trackY = statusRect.y + statusRect.h + Math.round(trackAreaH * 0.62);

    const operatorX = trackX + trackW * 0.275;
    const operatorRect: Rect = {
      x: operatorX - (compact ? 42 : 56),
      y: trackY - (compact ? 66 : 88),
      w: compact ? 84 : 112,
      h: compact ? 96 : 126,
    };

    // Bottom switchboard deck buttons (4 buttons across)
    const gap = compact ? 8 : 14;
    const totalDeckW = Math.min(w - pad * 2, 1080);
    const deckStartX = (w - totalDeckW) / 2;
    const toggleW = Math.round(totalDeckW * 0.34);
    const modeW = Math.floor((totalDeckW - toggleW - gap * 3) / 3);

    const btnToggle: Rect = { x: deckStartX, y: deckY, w: toggleW, h: deckH };
    const btnStd: Rect = { x: btnToggle.x + toggleW + gap, y: deckY, w: modeW, h: deckH };
    const btnDual: Rect = { x: btnStd.x + modeW + gap, y: deckY, w: modeW, h: deckH };
    const btnOver: Rect = { x: btnDual.x + modeW + gap, y: deckY, w: modeW, h: deckH };

    const iconSize = compact ? 36 : 42;
    const btnPause: Rect = { x: w - pad - iconSize, y: pad + (topBarH - iconSize) / 2, w: iconSize, h: iconSize };
    const btnMute: Rect = { x: btnPause.x - iconSize - 6, y: btnPause.y, w: iconSize, h: iconSize };

    this.layout = {
      w,
      h,
      compact,
      pad,
      topBarH,
      chamberRect,
      statusRect,
      trackY,
      trackX,
      trackW,
      operatorRect,
      deckY,
      deckH,
      btnToggle,
      btnStd,
      btnDual,
      btnOver,
      btnPause,
      btnMute,
    };

    this.positionStaticUi();
    this.lastOverlayScreen = ''; // Force overlay re-layout
  }

  private positionStaticUi(): void {
    const L = this.layout;
    const fontScale = L.compact ? 0.86 : 1;

    // Top HUD positioning
    const leftX = L.pad + (L.compact ? 48 : 14); // Clear top-left Play menu on phones
    const sensorW = Math.min(L.compact ? 175 : 230, L.w * 0.25);
    const row1Y = L.pad + (L.compact ? 8 : 12);
    const row2Y = L.pad + (L.compact ? 31 : 40);

    this.txtGlucoseLabel.setPosition(leftX, row1Y).setFontSize(`${Math.round(12 * fontScale)}px`);
    this.txtGlucoseVal.setPosition(leftX + sensorW, row1Y).setFontSize(`${Math.round(13 * fontScale)}px`);

    this.txtLactoseLabel.setPosition(leftX, row2Y).setFontSize(`${Math.round(12 * fontScale)}px`);
    this.txtLactoseVal.setPosition(leftX + sensorW, row2Y).setFontSize(`${Math.round(13 * fontScale)}px`);

    // Center Wave badge
    this.txtWaveBadge.setPosition(L.w * 0.5, L.pad + (L.compact ? 9 : 14)).setFontSize(`${Math.round(14 * fontScale)}px`);
    this.txtWaveNext.setPosition(L.w * 0.5, L.pad + (L.compact ? 30 : 39)).setFontSize(`${Math.round(11 * fontScale)}px`);

    // Right ATP / Raw / Score
    const rightEnd = L.btnMute.x - (L.compact ? 10 : 16);
    const meterW = Math.min(L.compact ? 155 : 210, L.w * 0.23);
    const meterX = rightEnd - meterW;
    this.txtAtp.setPosition(meterX, row1Y).setFontSize(`${Math.round(12 * fontScale)}px`);
    this.txtScore.setPosition(rightEnd, row1Y).setFontSize(`${Math.round(12 * fontScale)}px`);
    this.txtRaw.setPosition(meterX, row2Y).setFontSize(`${Math.round(12 * fontScale)}px`);

    // Chamber legend & lactase meter label
    this.txtChamberLegend.setPosition(L.chamberRect.x + 12, L.chamberRect.y + 13).setFontSize(`${Math.round(11 * fontScale)}px`);
    this.txtLactase.setPosition(L.chamberRect.x + L.chamberRect.w - 12, L.chamberRect.y + 13).setFontSize(`${Math.round(11 * fontScale)}px`);

    // Status banner
    this.txtStatus.setPosition(L.w / 2, L.statusRect.y + L.statusRect.h / 2).setFontSize(`${Math.round(14 * fontScale)}px`);

    // DNA Track labels
    const labelY = L.trackY + (L.compact ? 25 : 32);
    this.txtSegCap.setPosition(L.trackX + L.trackW * 0.06, labelY).setFontSize(`${Math.round(12 * fontScale)}px`);
    this.txtSegP.setPosition(L.trackX + L.trackW * 0.16, labelY).setFontSize(`${Math.round(12 * fontScale)}px`);
    this.txtSegO.setPosition(L.trackX + L.trackW * 0.275, labelY).setFontSize(`${Math.round(12 * fontScale)}px`);
    this.txtSegZ.setPosition(L.trackX + L.trackW * 0.44, labelY).setFontSize(`${Math.round(13 * fontScale)}px`);
    this.txtSegY.setPosition(L.trackX + L.trackW * 0.65, labelY).setFontSize(`${Math.round(13 * fontScale)}px`);
    this.txtSegA.setPosition(L.trackX + L.trackW * 0.85, labelY).setFontSize(`${Math.round(13 * fontScale)}px`);

    // Interactive hit zones
    this.operatorZone
      .setPosition(L.operatorRect.x + L.operatorRect.w / 2, L.operatorRect.y + L.operatorRect.h / 2)
      .setSize(L.operatorRect.w, L.operatorRect.h);

    this.pauseZone
      .setPosition(L.btnPause.x + L.btnPause.w / 2, L.btnPause.y + L.btnPause.h / 2)
      .setSize(L.btnPause.w, L.btnPause.h);
    this.txtPauseIcon.setPosition(L.btnPause.x + L.btnPause.w / 2, L.btnPause.y + L.btnPause.h / 2);

    this.muteZone
      .setPosition(L.btnMute.x + L.btnMute.w / 2, L.btnMute.y + L.btnMute.h / 2)
      .setSize(L.btnMute.w, L.btnMute.h);
    this.txtMuteIcon.setPosition(L.btnMute.x + L.btnMute.w / 2, L.btnMute.y + L.btnMute.h / 2);

    this.placeButton(this.btnToggle, L.btnToggle, L.compact);
    this.placeButton(this.btnStd, L.btnStd, L.compact);
    this.placeButton(this.btnDual, L.btnDual, L.compact);
    this.placeButton(this.btnOver, L.btnOver, L.compact);
  }

  private placeButton(btn: ButtonView, rect: Rect, compact: boolean): void {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    btn.zone.setPosition(cx, cy).setSize(rect.w, rect.h);
    btn.label.setPosition(cx, cy - (compact ? 7 : 9)).setFontSize(compact ? '13px' : '15px');
    btn.sub.setPosition(cx, cy + (compact ? 11 : 13)).setFontSize(compact ? '10px' : '11px');
  }

  public update(_time: number, delta: number): void {
    this.pollHardwareGamepad();
    this.sim.step(delta / 1000);
    this.renderFrame();
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.prevGamepadButtons[idx]);
      this.prevGamepadButtons[idx] = now;
      return now && !prev;
    };

    if (pressed(0)) {
      this.sfx.unlock();
      if (this.sim.screen === 'playing') this.sim.toggleOperon();
      else this.handleOverlayPrimary();
    }
    if (pressed(2)) this.sim.setMode('standard');
    if (pressed(3)) this.sim.setMode('dual');
    if (pressed(1)) this.sim.setMode('overload');
    if (pressed(9)) this.sim.togglePause();
  }

  private renderFrame(): void {
    this.renderWorld();
    this.renderHud();
    this.renderDeckButtons();
    this.renderOverlay();
  }

  private renderWorld(): void {
    const g = this.worldGfx;
    const L = this.layout;
    g.clear();

    // 1. Upper Metabolic Chamber
    const c = L.chamberRect;
    g.fillStyle(0x091624, 0.72);
    g.fillRoundedRect(c.x, c.y, c.w, c.h, 10);
    g.lineStyle(1.5, this.sim.enzymeDecayFlash > 0 ? 0xf59e0b : 0x1e3a54, 0.9);
    g.strokeRoundedRect(c.x, c.y, c.w, c.h, 10);

    // Subtle horizontal sugar flow guide lanes
    g.lineStyle(1, 0x16314a, 0.45);
    g.lineBetween(c.x + 10, c.y + c.h * 0.48, c.x + c.w - 10, c.y + c.h * 0.48);

    // Draw drifting Lactase Enzyme Orbs
    for (const orb of this.sim.lactaseOrbs) {
      const ox = c.x + orb.x * c.w;
      const oy = c.y + orb.y * c.h;
      const alpha = Math.max(0, 1 - orb.life / orb.maxLife);
      g.fillStyle(0x2dd4bf, alpha * 0.25);
      g.fillCircle(ox, oy, 11);
      g.lineStyle(2, 0x2dd4bf, alpha * 0.9);
      g.strokeCircle(ox, oy, 6);
    }

    // Draw Sugar Molecules (Glucose = ice-blue hexagon, Lactose = amber/magenta double-ring key)
    for (const m of this.sim.sugarMolecules) {
      const mx = c.x + m.x * c.w;
      const my = c.y + m.y * c.h + Math.sin(m.phase) * 4;
      if (mx < c.x + 6 || mx > c.x + c.w - 6) continue;

      if (m.digested) {
        const r = 8 + (1 - m.digestFlash) * 14;
        g.lineStyle(2, 0x22e5b8, m.digestFlash);
        g.strokeCircle(mx, my, r);
        continue;
      }

      if (m.kind === 'glucose') {
        g.fillStyle(0x38bdf8, 0.22);
        g.fillCircle(mx, my, 12);
        this.drawHexagon(g, mx, my, 7.5, 0x7dd3fc, 0x0c4a6e);
      } else {
        // Glowing amber/magenta Lactose Key (two linked rings + key notch)
        g.fillStyle(0xf59e0b, 0.22);
        g.fillCircle(mx, my, 14);
        g.fillStyle(0xf59e0b, 0.85);
        g.fillCircle(mx - 4.5, my, 5);
        g.fillStyle(0xe879f9, 0.85);
        g.fillCircle(mx + 4.5, my, 5);
        g.lineStyle(1.5, 0xfef3c7, 0.9);
        g.strokeCircle(mx - 4.5, my, 5);
        g.strokeCircle(mx + 4.5, my, 5);
      }
    }

    // 2. DNA Rail-Switch Track
    const tx = L.trackX;
    const tw = L.trackW;
    const ty = L.trackY;
    const railGap = L.compact ? 10 : 13;

    // Track ambient backdrop plate
    g.fillStyle(0x071320, 0.65);
    g.fillRoundedRect(tx - 10, ty - (L.compact ? 42 : 52), tw + 20, L.compact ? 84 : 102, 12);

    // Double-strand cyan/teal DNA rails
    g.lineStyle(3, 0x0ea5e9, 0.85);
    g.lineBetween(tx, ty - railGap / 2, tx + tw, ty - railGap / 2);
    g.lineStyle(3, 0x14b8a6, 0.85);
    g.lineBetween(tx, ty + railGap / 2, tx + tw, ty + railGap / 2);

    // Scrolling base-pair rungs along the DNA track
    const rungSpacing = 18;
    const scrollOffset = (this.sim.elapsed * 18) % rungSpacing;
    g.lineStyle(1.5, 0x38bdf8, 0.35);
    for (let rx = tx + scrollOffset; rx < tx + tw; rx += rungSpacing) {
      g.lineBetween(rx, ty - railGap / 2, rx, ty + railGap / 2);
    }

    // Illuminated DNA Gene Segments
    this.drawTrackSegment(g, tx + tw * 0.02, tw * 0.08, ty, railGap, 0x10b981, this.sim.capBound ? 0.65 : 0.16);
    this.drawTrackSegment(g, tx + tw * 0.11, tw * 0.10, ty, railGap, 0x38bdf8, 0.35);
    this.drawTrackSegment(
      g,
      tx + tw * 0.225,
      tw * 0.10,
      ty,
      railGap,
      this.sim.operonOpen ? 0x22e5b8 : 0xf43f5e,
      0.55
    );
    this.drawTrackSegment(g, tx + tw * 0.35, tw * 0.18, ty, railGap, 0x06b6d4, 0.25 + this.sim.geneFlashZ * 0.65);
    this.drawTrackSegment(g, tx + tw * 0.56, tw * 0.18, ty, railGap, 0x06b6d4, 0.25 + this.sim.geneFlashY * 0.65);
    this.drawTrackSegment(g, tx + tw * 0.77, tw * 0.17, ty, railGap, 0x06b6d4, 0.25 + this.sim.geneFlashA * 0.65);

    // 3. CAP-cAMP Activator Dock (left of Promoter)
    const capX = tx + tw * 0.06;
    const capY = this.sim.capBound ? ty - railGap - 13 : ty - railGap - 34;
    g.fillStyle(this.sim.capBound ? 0x10b981 : 0x334155, this.sim.capBound ? 0.9 : 0.45);
    g.fillRoundedRect(capX - 18, capY - 10, 36, 20, 6);
    g.lineStyle(1.5, this.sim.capBound ? 0x6ee7b7 : 0x64748b, 0.9);
    g.strokeRoundedRect(capX - 18, capY - 10, 36, 20, 6);

    // 4. Sliding Geometric Repressor Clamp at Operator (O)
    const opX = tx + tw * 0.275;
    const clampedY = ty - 2;
    const openY = ty - (L.compact ? 42 : 54);
    const clampY = clampedY + (openY - clampedY) * this.sim.clampAnim;
    const clampW = L.compact ? 46 : 56;
    const clampH = L.compact ? 26 : 32;

    // Vertical guide rail for clamp
    g.lineStyle(2, 0x334155, 0.8);
    g.lineBetween(opX, openY - 14, opX, ty - railGap / 2);

    // Clamp body
    const clampFill = this.sim.operonOpen ? 0x0f766e : 0xbe123c;
    const clampStroke = this.sim.operonOpen ? 0x2dd4bf : 0xfb7185;
    g.fillStyle(clampFill, 0.95);
    g.fillRoundedRect(opX - clampW / 2, clampY - clampH / 2, clampW, clampH, 7);
    g.lineStyle(2, clampStroke, 1);
    g.strokeRoundedRect(opX - clampW / 2, clampY - clampH / 2, clampW, clampH, 7);

    // Clamp jaws gripping the DNA rail
    g.fillStyle(clampStroke, 0.9);
    g.fillRect(opX - 14, clampY + clampH / 2 - 2, 7, 7);
    g.fillRect(opX + 7, clampY + clampH / 2 - 2, 7, 7);

    this.txtClampTag
      .setPosition(opX, clampY)
      .setText(this.sim.operonOpen ? 'OPEN' : 'CLAMP');

    // Glowing Lactose Key bound into the Repressor Clamp notch when lactose pulls it off!
    if (this.sim.lactoseBoundToRepressor) {
      const keyX = opX + clampW / 2 + 6;
      const keyY = clampY;
      g.fillStyle(0xf59e0b, 0.32);
      g.fillCircle(keyX, keyY, 15);
      g.fillStyle(0xf59e0b, 1);
      g.fillCircle(keyX - 4, keyY, 5.5);
      g.fillStyle(0xe879f9, 1);
      g.fillCircle(keyX + 4, keyY, 5.5);
      g.lineStyle(1.5, 0xfef3c7, 1);
      g.strokeCircle(keyX - 4, keyY, 5.5);
      g.strokeCircle(keyX + 4, keyY, 5.5);
    }

    // 5. RNA Polymerase Shuttles gliding along the DNA track
    for (const p of this.sim.polymerases) {
      const px = tx + p.x * tw;
      const py = ty;
      const col = p.blocked ? 0xf43f5e : p.overload ? 0xe879f9 : 0x38bdf8;
      g.fillStyle(col, 0.24);
      g.fillCircle(px, py, 16);
      g.fillStyle(col, 0.95);
      g.fillRoundedRect(px - 11, py - 9, 22, 18, 8);
      g.lineStyle(2, 0xffffff, 0.9);
      g.strokeRoundedRect(px - 11, py - 9, 22, 18, 8);

      // Trailing mRNA wave strand when transcribing structural genes
      if (!p.blocked && p.x > 0.34) {
        g.lineStyle(2, p.overload ? 0xf0abfc : 0x5eead4, 0.85);
        g.beginPath();
        for (let s = 0; s <= 16; s += 4) {
          const sx = px - 12 - s;
          const sy = py - 12 - s * 0.7 + Math.sin(this.sim.elapsed * 12 + s * 0.6) * 3;
          if (s === 0) g.moveTo(sx, sy);
          else g.lineTo(sx, sy);
        }
        g.strokePath();
      }
    }

    // 6. Floating feedback deltas
    for (let i = 0; i < this.deltaTexts.length; i++) {
      const txt = this.deltaTexts[i];
      const d = this.sim.floatingDeltas[i];
      if (!d) {
        txt.setVisible(false);
        continue;
      }
      const alpha = Math.max(0, 1 - d.age / d.duration);
      txt
        .setVisible(true)
        .setText(d.text)
        .setColor(d.color)
        .setAlpha(alpha)
        .setPosition(L.w * d.x, L.h * d.y);
    }
  }

  private drawTrackSegment(
    g: Phaser.GameObjects.Graphics,
    x: number,
    w: number,
    y: number,
    railGap: number,
    color: number,
    alpha: number
  ): void {
    g.fillStyle(color, alpha * 0.45);
    g.fillRoundedRect(x, y - railGap - 4, w, railGap * 2 + 8, 5);
    g.lineStyle(1.5, color, Math.min(1, alpha + 0.25));
    g.strokeRoundedRect(x, y - railGap - 4, w, railGap * 2 + 8, 5);
  }

  private drawHexagon(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    stroke: number,
    fill: number
  ): void {
    g.fillStyle(fill, 0.9);
    g.lineStyle(1.8, stroke, 1);
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const vx = cx + Math.cos(a) * r;
      const vy = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(vx, vy);
      else g.lineTo(vx, vy);
    }
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  private renderHud(): void {
    const g = this.hudGfx;
    const L = this.layout;
    g.clear();

    // Top bar backing plate
    g.fillStyle(0x071320, 0.88);
    g.fillRoundedRect(L.pad, L.pad, L.w - L.pad * 2, L.topBarH, 10);
    g.lineStyle(1.5, this.sim.osmoticShockTimer > 0 ? 0xa855f7 : 0x1e3a54, 0.95);
    g.strokeRoundedRect(L.pad, L.pad, L.w - L.pad * 2, L.topBarH, 10);

    // Left: Glucose & Lactose sensor bars (glitch during Osmotic Shock!)
    const leftX = L.pad + (L.compact ? 48 : 14);
    const sensorW = Math.min(L.compact ? 175 : 230, L.w * 0.25);
    const bar1Y = L.pad + (L.compact ? 23 : 29);
    const bar2Y = L.pad + (L.compact ? 46 : 57);
    const barH = L.compact ? 5 : 7;

    const shock = this.sim.osmoticShockTimer > 0;
    const gPct = shock ? ((this.sim.shockGlitchSeed * 37) % 100) / 100 : this.sim.glucoseLevel / 100;
    const lPct = shock ? ((this.sim.shockGlitchSeed * 61 + 29) % 100) / 100 : this.sim.lactoseLevel / 100;

    this.drawGauge(g, leftX, bar1Y, sensorW, barH, gPct, shock ? 0xa855f7 : 0x38bdf8);
    this.drawGauge(g, leftX, bar2Y, sensorW, barH, lPct, shock ? 0xa855f7 : 0xf59e0b);

    if (shock) {
      this.txtGlucoseVal.setText('ERR##%').setColor('#c084fc');
      this.txtLactoseVal.setText('ERR##%').setColor('#c084fc');
    } else {
      this.txtGlucoseVal.setText(`${Math.round(this.sim.glucoseLevel)}%`).setColor('#e0f2fe');
      this.txtLactoseVal.setText(`${Math.round(this.sim.lactoseLevel)}%`).setColor('#fef3c7');
    }

    // Center: Wave progress bar & labels
    const wave = this.sim.getCurrentWave();
    const nextWave = this.sim.getNextWave();
    const waveLabel = this.sim.endlessMode
      ? `WAVE ${wave.index} • ${wave.name}`
      : `WAVE ${wave.index}/${CAMPAIGN_WAVES.length} • ${wave.name}`;
    this.txtWaveBadge.setText(waveLabel);
    this.txtWaveNext.setText(
      !this.sim.endlessMode && wave.index === CAMPAIGN_WAVES.length
        ? 'FINAL WAVE • COMPLETE SHIFT'
        : `NEXT: ${nextWave.shortLabel}`
    );

    const waveBarW = Math.min(L.compact ? 170 : 240, L.w * 0.26);
    const waveBarX = L.w * 0.5 - waveBarW / 2;
    const waveBarY = L.pad + L.topBarH - (L.compact ? 9 : 11);
    this.drawGauge(g, waveBarX, waveBarY, waveBarW, 4, Math.min(1, this.sim.waveTime / wave.duration), 0x38bdf8);

    // Right: ATP Efficiency & Raw Materials bars
    const rightEnd = L.btnMute.x - (L.compact ? 10 : 16);
    const meterW = Math.min(L.compact ? 155 : 210, L.w * 0.23);
    const meterX = rightEnd - meterW;
    const atpColor = this.sim.atp >= 55 ? 0x22e5b8 : this.sim.atp >= 28 ? 0xf59e0b : 0xf43f5e;
    this.drawGauge(g, meterX, bar1Y, meterW, barH, this.sim.atp / 100, atpColor);
    this.drawGauge(g, meterX, bar2Y, meterW, barH, this.sim.rawMaterials / 100, 0xc084fc);

    this.txtAtp.setText(`ATP ${Math.round(this.sim.atp)}%`).setColor(
      this.sim.atp >= 55 ? '#22e5b8' : this.sim.atp >= 28 ? '#fbbf24' : '#fb7185'
    );
    this.txtRaw.setText(`RAW ${Math.round(this.sim.rawMaterials)}%`);
    this.txtScore.setText(`SCORE ${Math.floor(this.sim.score)}`);
    this.txtLactase.setText(`LACTASE POOL: ${Math.round(this.sim.lactasePool)}%`);

    // Pause & Mute buttons
    this.drawIconButton(g, L.btnPause, this.sim.screen === 'paused' ? 0x38bdf8 : 0x1e3a54);
    this.drawIconButton(g, L.btnMute, this.sfx.isMuted() ? 0x334155 : 0x1e3a54);
    this.txtPauseIcon.setText(this.sim.screen === 'paused' ? '▶' : 'II');

    // Status Banner
    const statusColors: Record<string, { border: number; text: string }> = {
      optimal: { border: 0x22e5b8, text: '#22e5b8' },
      caution: { border: 0xf59e0b, text: '#fbbf24' },
      waste: { border: 0xf43f5e, text: '#fb7185' },
      starve: { border: 0xf43f5e, text: '#fb7185' },
      shock: { border: 0xa855f7, text: '#d8b4fe' },
    };
    const st = statusColors[this.sim.statusKind] ?? statusColors.optimal;
    g.fillStyle(0x071320, 0.88);
    g.fillRoundedRect(L.statusRect.x, L.statusRect.y, L.statusRect.w, L.statusRect.h, 8);
    g.lineStyle(1.5, st.border, 0.9);
    g.strokeRoundedRect(L.statusRect.x, L.statusRect.y, L.statusRect.w, L.statusRect.h, 8);
    this.txtStatus.setText(this.sim.statusMessage).setColor(st.text);
  }

  private drawGauge(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    pct: number,
    color: number
  ): void {
    const clamped = Math.max(0, Math.min(1, pct));
    g.fillStyle(0x0f2236, 0.95);
    g.fillRoundedRect(x, y, w, h, h / 2);
    if (clamped > 0.01) {
      g.fillStyle(color, 0.95);
      g.fillRoundedRect(x, y, Math.max(h, w * clamped), h, h / 2);
    }
  }

  private drawIconButton(g: Phaser.GameObjects.Graphics, r: Rect, stroke: number): void {
    g.fillStyle(0x0c1b2c, 0.92);
    g.fillRoundedRect(r.x, r.y, r.w, r.h, 8);
    g.lineStyle(1.5, stroke, 0.95);
    g.strokeRoundedRect(r.x, r.y, r.w, r.h, 8);
  }

  private renderDeckButtons(): void {
    const L = this.layout;
    const open = this.sim.operonOpen;
    this.btnToggle.label.setText(open ? 'OPERON: OPEN (ON)' : 'OPERON: CLAMPED (OFF)');
    this.drawDeckBtn(
      this.btnToggle,
      L.btnToggle,
      true,
      open ? 0x064e3b : 0x4c0519,
      open ? 0x22e5b8 : 0xf43f5e
    );

    const mode: OperonMode = this.sim.mode;
    this.drawDeckBtn(this.btnStd, L.btnStd, mode === 'standard', 0x0c2d48, 0x38bdf8);
    this.drawDeckBtn(this.btnDual, L.btnDual, mode === 'dual', 0x3b2608, 0xf59e0b);
    this.drawDeckBtn(this.btnOver, L.btnOver, mode === 'overload', 0x3b0764, 0xe879f9);
  }

  private drawDeckBtn(
    btn: ButtonView,
    rect: Rect,
    active: boolean,
    activeFill: number,
    accent: number
  ): void {
    btn.bg.clear();
    btn.bg.fillStyle(active ? activeFill : 0x0a1726, active ? 0.96 : 0.85);
    btn.bg.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 10);
    btn.bg.lineStyle(active ? 2.5 : 1.5, active ? accent : 0x1e3a54, 1);
    btn.bg.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 10);
    btn.label.setColor(active ? '#ffffff' : '#94a3b8');
    btn.sub.setColor(active ? '#e2f4ff' : '#64748b');
  }

  private renderOverlay(): void {
    const s = this.sim.screen;
    if (s === 'playing') {
      this.overlayContainer.setVisible(false);
      this.lastOverlayScreen = 'playing';
      return;
    }

    this.overlayContainer.setVisible(true);
    if (this.lastOverlayScreen === s) return;
    this.lastOverlayScreen = s;

    const L = this.layout;
    const cx = L.w / 2;
    const cy = L.h / 2;
    const panelW = Math.min(L.w - 32, 620);
    const panelH = Math.min(L.h - 32, L.compact ? 310 : 380);

    const g = this.overlayGfx;
    g.clear();
    // Subtle dark blueprint backdrop over live animated DNA world
    g.fillStyle(0x040b14, 0.72);
    g.fillRect(0, 0, L.w, L.h);

    // Sleek schematic frame
    g.fillStyle(0x081524, 0.94);
    g.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);
    const accent = s === 'gameover' ? 0xf43f5e : s === 'victory' ? 0x22e5b8 : 0x38bdf8;
    g.lineStyle(2, accent, 0.95);
    g.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);

    this.overlayTitle
      .setPosition(cx, cy - panelH * 0.31)
      .setFontSize(L.compact ? '28px' : '40px');
    this.overlaySubtitle
      .setPosition(cx, cy - panelH * 0.11)
      .setFontSize(L.compact ? '14px' : '17px')
      .setWordWrapWidth(panelW - 48);
    this.overlayStats
      .setPosition(cx, cy + panelH * 0.08)
      .setFontSize(L.compact ? '12px' : '14px')
      .setWordWrapWidth(panelW - 44);

    let primaryLabel = 'START SHIFT';
    let showSecondary = false;
    let secondaryLabel = '';

    if (s === 'title') {
      this.overlayTitle.setText('OPERON SWITCHBOARD').setColor('#e0f7ff');
      this.overlaySubtitle.setText(
        'Keep E. coli energy-efficient: OPEN the lac operon only when Lactose is present and Glucose is absent.'
      );
      this.overlayStats.setText(
        this.coarsePointer
          ? 'TAP Operator or Switch to Clamp/Open\nUse Dual Harvest for mixed diets & Overload for surges'
          : '[SPACE] Clamp / Open Operon\n[1] Standard   •   [2] Dual Harvest   •   [3] Overload'
      );
      primaryLabel = 'START SHIFT';
    } else if (s === 'paused') {
      this.overlayTitle.setText('SHIFT PAUSED').setColor('#38bdf8');
      this.overlaySubtitle.setText(`Wave ${this.sim.getCurrentWave().index}: ${this.sim.getCurrentWave().name}`);
      this.overlayStats.setText(
        `SCORE: ${Math.floor(this.sim.score)}   •   ATP: ${Math.round(this.sim.atp)}%   •   EFFICIENCY: ${this.sim.getEfficiencyPercent()}%`
      );
      primaryLabel = 'RESUME SHIFT';
      showSecondary = true;
      secondaryLabel = 'RESTART';
    } else if (s === 'victory') {
      this.overlayTitle.setText('SHIFT COMPLETE').setColor('#22e5b8');
      this.overlaySubtitle.setText('Colony maintained optimal lac operon gene regulation across all nutrient waves!');
      this.overlayStats.setText(
        `FINAL SCORE: ${Math.floor(this.sim.score)}   •   BEST: ${Math.floor(this.sim.bestScore)}\nEFFICIENCY: ${this.sim.getEfficiencyPercent()}%   •   LACTOSE DIGESTED: ${this.sim.moleculesDigested}`
      );
      primaryLabel = 'REPLAY SHIFT';
      showSecondary = true;
      secondaryLabel = 'ENDLESS SHIFT';
    } else {
      this.overlayTitle.setText('COLONY COLLAPSE').setColor('#fb7185');
      this.overlaySubtitle.setText('ATP reserves depleted. Watch for glucose catabolite spikes and lactose surges.');
      this.overlayStats.setText(
        `WAVE REACHED: ${this.sim.getCurrentWave().index}   •   SCORE: ${Math.floor(this.sim.score)}   •   BEST: ${Math.floor(this.sim.bestScore)}\nEFFICIENCY: ${this.sim.getEfficiencyPercent()}%   •   LACTOSE DIGESTED: ${this.sim.moleculesDigested}`
      );
      primaryLabel = 'RETRY SHIFT';
    }

    // Draw primary & optional secondary buttons
    const btnY = cy + panelH * 0.32;
    const btnW = showSecondary ? Math.min(200, panelW * 0.38) : 230;
    const btnH = L.compact ? 46 : 52;
    const primaryX = showSecondary ? cx - btnW / 2 - 10 : cx;

    this.overlayPrimaryBtnBg.clear();
    this.overlayPrimaryBtnBg.fillStyle(accent, 1);
    this.overlayPrimaryBtnBg.fillRoundedRect(primaryX - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
    this.overlayPrimaryBtnTxt.setText(primaryLabel).setPosition(primaryX, btnY);
    this.overlayPrimaryZone.setPosition(primaryX, btnY).setSize(btnW, btnH);

    if (showSecondary) {
      const secX = cx + btnW / 2 + 10;
      this.overlaySecondaryBtnBg.setVisible(true).clear();
      this.overlaySecondaryBtnBg.fillStyle(0x0c1e33, 1);
      this.overlaySecondaryBtnBg.fillRoundedRect(secX - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      this.overlaySecondaryBtnBg.lineStyle(2, 0x38bdf8, 1);
      this.overlaySecondaryBtnBg.strokeRoundedRect(secX - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      this.overlaySecondaryBtnTxt.setVisible(true).setText(secondaryLabel).setPosition(secX, btnY);
      this.overlaySecondaryZone.setVisible(true).setActive(true).setPosition(secX, btnY).setSize(btnW, btnH);
    } else {
      this.overlaySecondaryBtnBg.setVisible(false);
      this.overlaySecondaryBtnTxt.setVisible(false);
      this.overlaySecondaryZone.setVisible(false).setActive(false);
    }
  }
}

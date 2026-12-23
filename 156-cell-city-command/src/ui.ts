import EventEmitter from 'eventemitter3';
import { CellUIState, UpgradeOption } from './types';

export interface UIEvents {
  start: () => void;
  restart: () => void;
  glycogen: () => void;
  toggleMute: () => void;
  toggleLegend: (open: boolean) => void;
  selectUpgrade: (index: number) => void;
}

export class CellUIController extends EventEmitter<UIEvents> {
  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private upgradeOverlay = document.getElementById('upgrade-overlay')!;
  private legendOverlay = document.getElementById('legend-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;

  private valAtp = document.getElementById('val-atp')!;
  private valGlucose = document.getElementById('val-glucose')!;
  private valOxygen = document.getElementById('val-oxygen')!;
  private valToxins = document.getElementById('val-toxins')!;
  private barHealth = document.getElementById('bar-health')!;
  private valShift = document.getElementById('val-shift')!;
  private valQuota = document.getElementById('val-quota')!;
  private valScore = document.getElementById('val-score')!;

  private alertBanner = document.getElementById('alert-banner')!;
  private tipStrip = document.getElementById('tip-strip')!;
  private glycogenBtn = document.getElementById('glycogen-btn') as HTMLButtonElement;
  private glycogenCd = document.getElementById('glycogen-cd')!;
  private muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
  private legendBtn = document.getElementById('btn-legend') as HTMLButtonElement;

  private upgradeHeading = document.getElementById('upgrade-heading')!;
  private upgradeSub = document.getElementById('upgrade-sub')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;

  private goShift = document.getElementById('go-shift')!;
  private goExported = document.getElementById('go-exported')!;
  private goScore = document.getElementById('go-score')!;
  private goBest = document.getElementById('go-best')!;
  private goReason = document.getElementById('gameover-reason')!;

  private controlsCopy = document.getElementById('controls-copy')!;

  private lastScreen = '';
  private lastUpgradeSig = '';
  private legendOpen = false;

  constructor() {
    super();
    this.bindEvents();
    this.updateDeviceCopy();
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.controlsCopy.textContent =
        'Tap or drag between organelles to route molecules. Tap waste clumps to scrub toxins, tap steaming stations to vent heat, and tap drifting glucose/O₂ motes!';
    }
  }

  private bindEvents(): void {
    const btnStart = document.getElementById('btn-start')!;
    const btnTitleGuide = document.getElementById('btn-title-guide')!;
    const btnCloseLegend = document.getElementById('btn-close-legend')!;
    const btnRestart = document.getElementById('btn-restart')!;

    btnStart.addEventListener('click', () => this.emit('start'));
    btnTitleGuide.addEventListener('click', () => this.setLegendOpen(true));
    this.legendBtn.addEventListener('click', () => this.setLegendOpen(!this.legendOpen));
    btnCloseLegend.addEventListener('click', () => this.setLegendOpen(false));
    btnRestart.addEventListener('click', () => this.emit('restart'));
    this.glycogenBtn.addEventListener('click', () => this.emit('glycogen'));
    this.muteBtn.addEventListener('click', () => this.emit('toggleMute'));

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'KeyG') {
        if (this.lastScreen === 'playing' && !this.legendOpen) {
          e.preventDefault();
          this.emit('glycogen');
        }
      } else if (e.code === 'Escape' && this.legendOpen) {
        this.setLegendOpen(false);
      }
    });
  }

  public setReady(): void {
    const btnStart = document.getElementById('btn-start') as HTMLButtonElement | null;
    if (btnStart) {
      btnStart.disabled = false;
      btnStart.textContent = 'Launch Cell';
    }
  }

  public setLegendOpen(open: boolean): void {
    this.legendOpen = open;
    this.legendOverlay.classList.toggle('hidden', !open);
    this.emit('toggleLegend', open);
  }

  public render(state: CellUIState): void {
    if (state.screen !== this.lastScreen) {
      this.lastScreen = state.screen;
      this.uiLayer.classList.toggle('hud-hidden', state.screen === 'title');
      this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');
      this.upgradeOverlay.classList.toggle('hidden', state.screen !== 'upgrade');
      this.gameoverOverlay.classList.toggle('hidden', state.screen !== 'gameover');
      if (state.screen !== 'playing' && this.legendOpen) {
        this.legendOpen = false;
        this.legendOverlay.classList.add('hidden');
      }
    }

    this.valAtp.textContent = `${Math.floor(state.atp)}`;
    this.valGlucose.textContent = `${Math.floor(state.glucose)}`;
    this.valOxygen.textContent = `${Math.floor(state.oxygen)}`;
    this.valToxins.textContent = `Toxins ${Math.round(state.toxins)}%`;

    const hp = Math.max(0, Math.min(100, state.health));
    this.barHealth.style.width = `${hp}%`;
    this.barHealth.className = 'bar-fill' + (hp < 35 ? ' crit' : hp < 65 ? ' warn' : '');

    this.valShift.textContent = `Shift ${state.shift}`;
    this.valQuota.textContent = `${state.exportedInShift} / ${state.shiftQuota} Proteins`;
    this.valScore.textContent = `${Math.floor(state.score)}`;

    this.muteBtn.textContent = state.muted ? '🔇' : '🔊';

    // Alert banner
    if (state.alertText) {
      this.alertBanner.textContent = state.alertText;
      this.alertBanner.className =
        'visible' + (state.alertType === 'info' ? ' info' : '');
    } else {
      this.alertBanner.className = '';
    }

    // Tip strip
    if (state.tipText && this.tipStrip.textContent !== state.tipText) {
      this.tipStrip.textContent = state.tipText;
    }

    // Glycogen button
    if (state.glycogenCooldown > 0.05) {
      this.glycogenBtn.disabled = true;
      this.glycogenCd.textContent = `${Math.ceil(state.glycogenCooldown)}s`;
    } else {
      this.glycogenBtn.disabled = false;
      this.glycogenCd.textContent = 'READY';
    }

    // Upgrades modal
    if (state.screen === 'upgrade') {
      const sig = `${state.shift}:${Math.floor(state.atp)}:${state.upgrades.map((u) => u.id).join(',')}`;
      if (sig !== this.lastUpgradeSig) {
        this.lastUpgradeSig = sig;
        this.renderUpgrades(state.shift, state.atp, state.upgrades);
      }
    }

    // Game Over stats
    if (state.screen === 'gameover') {
      this.goShift.textContent = `${state.shift}`;
      this.goExported.textContent = `${state.totalExported}`;
      this.goScore.textContent = `${Math.floor(state.score)}`;
      this.goBest.textContent = `${Math.floor(state.bestScore)}`;
      this.goReason.textContent = state.gameOverReason || 'Cell homeostasis collapsed.';
    }
  }

  private renderUpgrades(shift: number, atp: number, upgrades: UpgradeOption[]): void {
    this.upgradeHeading.textContent = `SHIFT ${shift} COMPLETE!`;
    this.upgradeSub.textContent = `Available ATP: ${Math.floor(atp)} — Choose one cellular adaptation for Shift ${shift + 1}.`;
    this.upgradeGrid.innerHTML = '';

    upgrades.forEach((upg, idx) => {
      const canAfford = atp >= upg.atpCost;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `upgrade-card cat-${upg.category}`;
      card.disabled = !canAfford;

      const catLabel =
        upg.category === 'overclock'
          ? 'Organelle Overclock'
          : upg.category === 'pathway'
            ? 'Specialized Pathway'
            : 'Cellular Evolution';

      const costText =
        upg.atpCost > 0
          ? canAfford
            ? `Cost: ${upg.atpCost} ATP`
            : `Needs ${upg.atpCost} ATP (Have ${Math.floor(atp)})`
          : 'Free Adaptation';

      card.innerHTML = `
        <div>
          <span class="upg-badge">${catLabel}</span>
          <div class="upg-title">${upg.title}</div>
          <p class="upg-desc" style="margin-top:6px;">${upg.description}</p>
        </div>
        <div class="upg-cost">${costText}</div>
      `;

      card.addEventListener('click', () => {
        if (canAfford) {
          this.emit('selectUpgrade', idx);
        }
      });

      this.upgradeGrid.appendChild(card);
    });
  }
}

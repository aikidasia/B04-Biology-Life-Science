import {
  TOOL_COSTS,
  UPGRADE_CONFIGS,
  type ActiveEmergency,
  type SavedRecords,
  type ScreenState,
  type ToolType,
  type UpgradeLevels,
} from './types';
import { wetlandAudio } from './audio';

export interface UICallbacks {
  onStartGame: () => void;
  onSelectTool: (tool: ToolType) => void;
  onBuyUpgrade: (key: keyof UpgradeLevels) => void;
  onNextShift: () => void;
  onRestart: () => void;
}

export class WetlandUI {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private bioValue = document.getElementById('bio-value')!;
  private bioBarFill = document.getElementById('bio-bar-fill')!;
  private grantsValue = document.getElementById('grants-value')!;
  private scoreValue = document.getElementById('score-value')!;
  private shiftLabel = document.getElementById('shift-label')!;
  private timerValue = document.getElementById('timer-value')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private controlHint = document.getElementById('control-hint')!;

  private emergencyBanner = document.getElementById('emergency-banner')!;
  private emergencyTitle = document.getElementById('emergency-title')!;
  private emergencyDesc = document.getElementById('emergency-desc')!;

  private modalTitle = document.getElementById('modal-title')!;
  private bestRecordLine = document.getElementById('best-record-line')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private modalUpgrades = document.getElementById('modal-upgrades')!;
  private upgradeModalTitle = document.getElementById('upgrade-modal-title')!;
  private shopGrants = document.getElementById('shop-grants')!;
  private shopBio = document.getElementById('shop-bio')!;
  private shopCleared = document.getElementById('shop-cleared')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;
  private btnNextShift = document.getElementById('btn-next-shift') as HTMLButtonElement;

  private modalEnd = document.getElementById('modal-end')!;
  private endTitle = document.getElementById('end-title')!;
  private endSubtitle = document.getElementById('end-subtitle')!;
  private endCopy = document.getElementById('end-copy')!;
  private endScore = document.getElementById('end-score')!;
  private endBio = document.getElementById('end-bio')!;
  private endBest = document.getElementById('end-best')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private toolButtons: Record<ToolType, HTMLButtonElement>;
  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;
    this.toolButtons = {
      patrol: document.getElementById('tool-patrol') as HTMLButtonElement,
      station: document.getElementById('tool-station') as HTMLButtonElement,
      crew: document.getElementById('tool-crew') as HTMLButtonElement,
      refuge: document.getElementById('tool-refuge') as HTMLButtonElement,
    };

    this.bindEvents();
    this.updateControlCopy();
    this.syncMuteLabel();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      wetlandAudio.unlockAndStartBgm();
      wetlandAudio.playSfx('ui_click');
      this.callbacks.onStartGame();
    });

    this.btnNextShift.addEventListener('click', () => {
      wetlandAudio.playSfx('ui_click');
      this.callbacks.onNextShift();
    });

    this.btnRestart.addEventListener('click', () => {
      wetlandAudio.unlockAndStartBgm();
      wetlandAudio.playSfx('ui_click');
      this.callbacks.onRestart();
    });

    this.btnMute.addEventListener('click', () => {
      wetlandAudio.unlockAndStartBgm();
      wetlandAudio.toggleMute();
      this.syncMuteLabel();
    });

    (Object.keys(this.toolButtons) as ToolType[]).forEach((tool) => {
      this.toolButtons[tool].addEventListener('click', () => {
        wetlandAudio.unlockAndStartBgm();
        wetlandAudio.playSfx('ui_click', { volume: 0.55 });
        this.callbacks.onSelectTool(tool);
      });
    });
  }

  private updateControlCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.controlHint.textContent = 'Tap to patrol & clear · Select a tool & tap highlighted zones';
    } else {
      this.controlHint.textContent = 'WASD / Arrows to patrol · Click patches, boats & debris · Keys 1–4 for tools';
    }
  }

  private syncMuteLabel(): void {
    this.btnMute.textContent = wetlandAudio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  setSavedRecords(records: SavedRecords): void {
    if (records.bestScore > 0) {
      this.bestRecordLine.textContent = `Best Patrol Score: ${records.bestScore} · Highest Shift: ${records.highestShift}`;
    } else {
      this.bestRecordLine.textContent = 'Protect Great Lakes biodiversity above 0% across all 5 shifts!';
    }
  }

  setScreen(screen: ScreenState): void {
    this.modalTitle.classList.toggle('hidden', screen !== 'title');
    this.modalUpgrades.classList.toggle('hidden', screen !== 'upgrades');
    this.modalEnd.classList.toggle('hidden', screen !== 'victory' && screen !== 'gameover');

    const showHud = screen === 'playing';
    this.hudTop.classList.toggle('hidden', !showHud);
    this.hudBottom.classList.toggle('hidden', !showHud);
    if (!showHud) {
      this.emergencyBanner.classList.add('hidden');
    }
  }

  updateHud(params: {
    biodiversity: number;
    grants: number;
    score: number;
    shift: number;
    totalShifts: number;
    timeLeft: number;
    activeTool: ToolType;
    emergency: ActiveEmergency | null;
  }): void {
    const bio = Math.max(0, Math.min(100, Math.round(params.biodiversity)));
    this.bioValue.textContent = `${bio}%`;
    this.bioBarFill.style.width = `${bio}%`;
    if (bio >= 65) {
      this.bioBarFill.style.background = 'linear-gradient(90deg, #2fb86a, #6ef09c)';
      this.bioValue.style.color = '#44d67c';
    } else if (bio >= 35) {
      this.bioBarFill.style.background = 'linear-gradient(90deg, #d4a12a, #f6d55c)';
      this.bioValue.style.color = '#f6c953';
    } else {
      this.bioBarFill.style.background = 'linear-gradient(90deg, #c93b3b, #ff6b6b)';
      this.bioValue.style.color = '#ff6b6b';
    }

    this.grantsValue.textContent = String(Math.floor(params.grants));
    this.scoreValue.textContent = String(Math.floor(params.score));
    this.shiftLabel.textContent = `Shift ${params.shift} / ${params.totalShifts}`;

    const secs = Math.max(0, Math.ceil(params.timeLeft));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    this.timerValue.textContent = `${m}:${s < 10 ? '0' : ''}${s}`;

    (Object.keys(this.toolButtons) as ToolType[]).forEach((tool) => {
      const btn = this.toolButtons[tool];
      btn.classList.toggle('active', params.activeTool === tool);
      const cost = TOOL_COSTS[tool];
      btn.classList.toggle('disabled', cost > 0 && params.grants < cost);
    });

    if (params.emergency) {
      this.emergencyBanner.classList.remove('hidden', 'flood', 'algal', 'birds');
      this.emergencyBanner.classList.add(params.emergency.type);
      const rem = Math.ceil(params.emergency.remaining);
      this.emergencyTitle.textContent = `${params.emergency.title} (${rem}s)`;
      this.emergencyDesc.textContent = params.emergency.desc;
    } else {
      this.emergencyBanner.classList.add('hidden');
    }
  }

  renderUpgradeShop(params: {
    completedShift: number;
    grants: number;
    biodiversity: number;
    patchesCleared: number;
    upgrades: UpgradeLevels;
  }): void {
    this.upgradeModalTitle.textContent = `SHIFT ${params.completedShift} COMPLETE!`;
    this.shopGrants.textContent = String(Math.floor(params.grants));
    this.shopBio.textContent = `${Math.round(params.biodiversity)}%`;
    this.shopCleared.textContent = String(params.patchesCleared);
    this.btnNextShift.textContent = `BEGIN SHIFT ${params.completedShift + 1}`;

    this.upgradeGrid.innerHTML = '';
    for (const cfg of UPGRADE_CONFIGS) {
      const lvl = params.upgrades[cfg.key];
      const maxed = lvl >= cfg.maxLevel;
      const cost = cfg.baseCost + lvl * cfg.costStep;
      const canAfford = !maxed && params.grants >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <div class="upgrade-header">
            <span class="upgrade-title">${cfg.title}</span>
            <span class="upgrade-lvl">Lv ${lvl}/${cfg.maxLevel}</span>
          </div>
          <div class="upgrade-desc">${cfg.desc}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-buy-btn';
      btn.disabled = !canAfford;
      btn.textContent = maxed ? 'MAXED OUT' : `FUND · ${cost} GRANTS`;
      btn.addEventListener('click', () => {
        wetlandAudio.playSfx('upgrade_fanfare', { volume: 0.65 });
        this.callbacks.onBuyUpgrade(cfg.key);
      });

      card.appendChild(btn);
      this.upgradeGrid.appendChild(card);
    }
  }

  showEndScreen(params: {
    victory: boolean;
    score: number;
    biodiversity: number;
    bestScore: number;
    shift: number;
  }): void {
    if (params.victory) {
      this.endTitle.textContent = 'WETLAND PRESERVED!';
      this.endTitle.style.color = '#44d67c';
      this.endSubtitle.textContent = 'Great Lakes Biodiversity Successfully Defended';
      this.endCopy.textContent =
        'Outstanding conservation work, Warden! Your inspection gates, removal crews, and native refuges kept invasive J-curves in check and protected the wetland ecosystem.';
    } else {
      this.endTitle.textContent = 'ECOSYSTEM OVERRUN';
      this.endTitle.style.color = '#ff6b6b';
      this.endSubtitle.textContent = `Wetland Collapsed on Shift ${params.shift}`;
      this.endCopy.textContent =
        'Unchecked invasive populations multiplied exponentially and crowded out native species. Deploy Hull Inspection Stations early and restore Native Refuges to slow the J-curve!';
    }

    this.endScore.textContent = String(Math.floor(params.score));
    this.endBio.textContent = `${Math.round(params.biodiversity)}%`;
    this.endBest.textContent = String(Math.floor(params.bestScore));
    this.setScreen(params.victory ? 'victory' : 'gameover');
  }
}

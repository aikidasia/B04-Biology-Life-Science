import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameAudio } from './audio';
import { SEASONS, UPGRADE_CONFIG } from './config';
import { FarmSimulation } from './simulation';
import { SeasonSummary, ToolType, UpgradeKey } from './types';

export class GameUI {
  private sim: FarmSimulation;
  private audio: GameAudio;
  private highScore = 0;
  private alertTimer: number | null = null;
  private currentAlertText: string | null = null;

  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudSeason = document.getElementById('hud-season')!;
  private hudWeather = document.getElementById('hud-weather')!;
  private hudTimer = document.getElementById('hud-timer')!;
  private hudCoins = document.getElementById('hud-coins')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudDoFill = document.getElementById('hud-do-fill')!;
  private hudDoVal = document.getElementById('hud-do-val')!;
  private tipBanner = document.getElementById('tip-banner')!;

  private modalTitle = document.getElementById('modal-title')!;
  private titleBest = document.getElementById('title-best')!;
  private modalUpgrades = document.getElementById('modal-upgrades')!;
  private modalEnd = document.getElementById('modal-end')!;
  private modalGuide = document.getElementById('modal-guide')!;

  private btnStart = document.getElementById('btn-start')!;
  private btnNextSeason = document.getElementById('btn-next-season')!;
  private btnRestart = document.getElementById('btn-restart')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnHelp = document.getElementById('btn-help')!;
  private btnCloseGuide = document.getElementById('btn-close-guide')!;

  private toolButtons: HTMLButtonElement[] = [];

  constructor(sim: FarmSimulation, audio: GameAudio) {
    this.sim = sim;
    this.audio = audio;
    this.toolButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#tool-dock .tool-btn')
    );

    this.bindEvents();
    void this.hydrateBestScore();
    this.syncAll();
  }

  private async hydrateBestScore(): Promise<void> {
    const saved = await loadState<number>('high_score', 0);
    if (Number.isFinite(saved) && saved > 0) {
      this.highScore = saved;
      this.titleBest.textContent = `Best Stewardship Yield: ${this.highScore}`;
      this.titleBest.style.display = 'block';
    }
  }

  private async recordScore(score: number): Promise<void> {
    if (score > this.highScore) {
      this.highScore = score;
      await saveState('high_score', this.highScore);
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.sim.startNewGame();
    });

    this.btnNextSeason.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.nextSeason();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.sim.startNewGame();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'OFF' : 'SFX';
    });

    this.btnHelp.addEventListener('click', () => {
      this.audio.play('click');
      this.sim.paused = true;
      this.modalGuide.classList.remove('hidden');
    });

    this.btnCloseGuide.addEventListener('click', () => {
      this.audio.play('click');
      this.modalGuide.classList.add('hidden');
      this.sim.paused = false;
    });

    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('click');
        const tool = btn.dataset.tool as ToolType;
        if (tool) this.sim.selectTool(tool);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (this.sim.screen === 'title' && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.play('click');
        this.sim.startNewGame();
        return;
      }

      if (!this.modalGuide.classList.contains('hidden')) {
        if (key === 'escape' || key === 'h' || key === 'enter') {
          this.modalGuide.classList.add('hidden');
          this.sim.paused = false;
        }
        return;
      }

      if (this.sim.screen === 'playing') {
        const toolMap: Record<string, ToolType> = {
          '1': 'clover',
          '2': 'wheat',
          '3': 'marigold',
          '4': 'fertilizer',
          '5': 'irrigate',
          '6': 'harvest',
        };
        if (toolMap[key]) {
          this.audio.unlockAndStartBgm();
          this.audio.play('click');
          this.sim.selectTool(toolMap[key]);
        } else if (key === ' ') {
          e.preventDefault();
          this.sim.harvestAllMature();
        } else if (key === 'h') {
          this.sim.paused = true;
          this.modalGuide.classList.remove('hidden');
        }
      } else if (this.sim.screen === 'upgrades' && key === 'enter') {
        this.audio.play('click');
        this.sim.nextSeason();
      } else if (
        (this.sim.screen === 'gameover' || this.sim.screen === 'victory') &&
        key === 'enter'
      ) {
        this.audio.play('click');
        this.sim.startNewGame();
      }

      if (key === 'm') {
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? 'OFF' : 'SFX';
      }
    });

    // Listen to simulation events
    this.sim.events.on('state_changed', () => this.syncAll());

    this.sim.events.on('planted', () => this.audio.play('plant'));
    this.sim.events.on('irrigated', () => this.audio.play('water'));
    this.sim.events.on('fertilized', () => this.audio.play('fertilize'));
    this.sim.events.on('harvested', () => this.audio.play('harvest'));
    this.sim.events.on('upgrade_bought', () => {
      this.audio.play('upgrade');
      this.renderUpgradeCards();
    });

    this.sim.events.on('alert', ({ message, severity }) => {
      if (severity !== 'info') {
        this.audio.play('alert', 0.02);
      }
      this.showTransientTip(message, severity);
    });

    this.sim.events.on('season_end', (summary) => {
      this.audio.play('upgrade');
      void this.recordScore(this.sim.score);
      this.showUpgradeModal(summary);
    });

    this.sim.events.on('gameover', ({ reason, summary }) => {
      this.audio.play('alert');
      void this.recordScore(this.sim.score);
      this.showEndModal(false, reason, summary);
    });

    this.sim.events.on('victory', ({ totalScore, pondDO }) => {
      this.audio.play('upgrade');
      void this.recordScore(totalScore);
      const summary = `You stewarded the watershed through all ${SEASONS.length} seasons with ${pondDO}% Pond Dissolved Oxygen and ${totalScore} Harvest Yield! By rotating nitrogen-fixing Clover, companion Marigolds, and Wetland Buffers, you proved high-yield farming and thriving aquatic ecosystems go hand in hand.`;
      this.showEndModal(true, 'Master Farm Steward!', summary);
    });
  }

  private showTransientTip(msg: string, severity: 'info' | 'warn' | 'danger'): void {
    this.currentAlertText = msg;
    this.tipBanner.textContent = msg;
    this.tipBanner.style.background =
      severity === 'danger'
        ? 'rgba(148, 35, 25, 0.92)'
        : severity === 'warn'
          ? 'rgba(138, 78, 16, 0.92)'
          : 'rgba(52, 33, 19, 0.86)';

    if (this.alertTimer !== null) {
      window.clearTimeout(this.alertTimer);
    }
    this.alertTimer = window.setTimeout(() => {
      this.currentAlertText = null;
      this.tipBanner.style.background = 'rgba(52, 33, 19, 0.84)';
      this.syncHud();
    }, 3600);
  }

  private showUpgradeModal(summary: SeasonSummary): void {
    document.getElementById('up-title')!.textContent = `${summary.seasonName} Complete!`;
    document.getElementById('up-coins')!.textContent = `$${this.sim.coins}`;
    document.getElementById('up-do')!.textContent = `${summary.pondDO}%`;
    document.getElementById('up-bonus')!.textContent = `+$${summary.pondHealthBonus}`;
    document.getElementById('up-edu')!.textContent = summary.eduNote;
    this.renderUpgradeCards();
  }

  private renderUpgradeCards(): void {
    const grid = document.getElementById('upgrade-grid')!;
    grid.innerHTML = '';
    document.getElementById('up-coins')!.textContent = `$${this.sim.coins}`;

    const keys: UpgradeKey[] = ['soilLab', 'seedVault', 'wetlandBuffer'];
    for (const key of keys) {
      const cfg = UPGRADE_CONFIG[key];
      const lvl = this.sim.upgrades[key];
      const maxed = lvl >= 3;
      const cost = maxed ? 0 : cfg.costs[lvl];
      const desc = maxed ? cfg.descriptions[2] : cfg.descriptions[lvl];

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <div class="upgrade-head">
            <span class="upgrade-name">${cfg.name}</span>
            <span class="upgrade-lvl">Lv ${lvl}/3</span>
          </div>
          <p class="upgrade-desc">${desc}</p>
        </div>
      `;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'buy-btn';
      btn.textContent = maxed ? 'Max Level' : `Unlock · $${cost}`;
      btn.disabled = maxed || this.sim.coins < cost;
      btn.addEventListener('click', () => {
        this.sim.buyUpgrade(key);
      });
      card.appendChild(btn);
      grid.appendChild(card);
    }
  }

  private showEndModal(victory: boolean, title: string, eduText: string): void {
    const endTitle = document.getElementById('end-title')!;
    const endEdu = document.getElementById('end-edu')!;
    endTitle.textContent = title;
    endEdu.textContent = eduText;
    endEdu.className = victory ? 'edu-callout' : 'edu-callout danger';

    document.getElementById('end-seasons')!.textContent =
      `${this.sim.seasonIndex + 1}/${SEASONS.length}`;
    document.getElementById('end-score')!.textContent = `${this.sim.score}`;
    document.getElementById('end-best')!.textContent = `${Math.max(this.highScore, this.sim.score)}`;
  }

  public syncAll(): void {
    const scr = this.sim.screen;
    this.modalTitle.classList.toggle('hidden', scr !== 'title');
    this.modalUpgrades.classList.toggle('hidden', scr !== 'upgrades');
    this.modalEnd.classList.toggle('hidden', scr !== 'gameover' && scr !== 'victory');

    const showHud = scr === 'playing';
    this.hudTop.classList.toggle('hidden', !showHud);
    this.hudBottom.classList.toggle('hidden', !showHud);

    this.btnMute.textContent = this.audio.isMuted() ? 'OFF' : 'SFX';
    this.syncHud();
  }

  public syncHud(): void {
    const season = this.sim.getCurrentSeason();
    this.hudSeason.textContent = `S${season.seasonNumber}/${SEASONS.length}`;
    this.hudWeather.textContent = season.weatherLabel;
    this.hudWeather.className = season.isHazard ? 'weather-tag warn' : 'weather-tag';
    this.hudTimer.textContent = `${Math.ceil(this.sim.getSeasonTimeLeft())}s`;
    this.hudCoins.textContent = `$${this.sim.coins}`;
    this.hudScore.textContent = `${this.sim.score}`;

    const doPct = Math.round(this.sim.pond.dissolvedOxygen);
    this.hudDoVal.textContent = `${doPct}%`;
    this.hudDoFill.style.width = `${doPct}%`;
    this.hudDoFill.className =
      doPct < 35 ? 'meter-fill danger' : doPct < 65 ? 'meter-fill warn' : 'meter-fill';

    if (!this.currentAlertText) {
      this.tipBanner.textContent = season.tip;
    }

    for (const btn of this.toolButtons) {
      btn.classList.toggle('active', btn.dataset.tool === this.sim.selectedTool);
    }
  }
}

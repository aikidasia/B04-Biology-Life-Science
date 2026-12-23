import { soundManager } from './audio';
import { STAGES, UPGRADE_DEFS } from './levels';
import { EcosystemSimulation, StageResult } from './simulation';
import { BiomeId, SaveData } from './types';

export interface UiHandlers {
  onStartGame: () => void;
  onSelectStage: (index: number) => void;
  onToggleSim: () => void;
  onToggleSpeed: () => void;
  onClearLinks: () => void;
  onPlantSeed: () => void;
  onBuyUpgrade: (key: 'ecoDrone' | 'nutrientBooster' | 'seedBank') => void;
  onToggleMute: () => void;
  getSave: () => SaveData;
  getCurrentStageIndex: () => number;
}

export class FieldGuideUI {
  private handlers: UiHandlers;
  private toastTimeout: number | null = null;

  private titleScreen = document.getElementById('title-screen')!;
  private hud = document.getElementById('hud')!;
  private hudBiome = document.getElementById('hud-biome')!;
  private hudStage = document.getElementById('hud-stage')!;
  private hudStabPct = document.getElementById('hud-stability-pct')!;
  private hudStabBar = document.getElementById('hud-stability-bar')!;
  private hudProgPct = document.getElementById('hud-progress-pct')!;
  private hudProgBar = document.getElementById('hud-progress-bar')!;
  private hudScience = document.getElementById('hud-science')!;
  private hudStars = document.getElementById('hud-stars')!;
  private eventBanner = document.getElementById('event-banner')!;
  private btnSimToggle = document.getElementById('btn-sim-toggle')!;
  private btnSpeed = document.getElementById('btn-speed')!;
  private btnSeedBank = document.getElementById('btn-seed-bank') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute')!;

  private modalBiomes = document.getElementById('modal-biomes')!;
  private biomeGrid = document.getElementById('biome-grid')!;
  private modalUpgrades = document.getElementById('modal-upgrades')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;
  private upgradeScienceBal = document.getElementById('upgrade-science-bal')!;

  private modalResult = document.getElementById('modal-result')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultStars = document.getElementById('result-stars')!;
  private resultSummary = document.getElementById('result-summary')!;
  private resStability = document.getElementById('res-stability')!;
  private resScience = document.getElementById('res-science')!;
  private resMutations = document.getElementById('res-mutations')!;
  private btnResNext = document.getElementById('btn-res-next') as HTMLButtonElement;

  constructor(handlers: UiHandlers) {
    this.handlers = handlers;
    this.bindEvents();
  }

  private bindEvents(): void {
    const startAction = () => {
      if (this.titleScreen.classList.contains('hidden')) return;
      soundManager.unlockAndStartBgm();
      soundManager.play('click');
      this.handlers.onStartGame();
    };

    document.getElementById('btn-start')!.addEventListener('click', (e) => {
      e.stopPropagation();
      startAction();
    });
    this.titleScreen.addEventListener('click', startAction);
    window.addEventListener('keydown', (e) => {
      if (!this.titleScreen.classList.contains('hidden') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startAction();
      }
    });

    this.btnSimToggle.addEventListener('click', () => this.handlers.onToggleSim());
    this.btnSpeed.addEventListener('click', () => this.handlers.onToggleSpeed());
    document.getElementById('btn-clear')!.addEventListener('click', () => this.handlers.onClearLinks());
    this.btnSeedBank.addEventListener('click', () => this.handlers.onPlantSeed());
    this.btnMute.addEventListener('click', () => this.handlers.onToggleMute());

    document.getElementById('btn-biomes')!.addEventListener('click', () => {
      soundManager.play('click');
      this.openBiomesModal();
    });
    document.getElementById('btn-close-biomes')!.addEventListener('click', () => {
      soundManager.play('click');
      this.modalBiomes.classList.add('hidden');
    });

    document.getElementById('btn-upgrades')!.addEventListener('click', () => {
      soundManager.play('click');
      this.openUpgradesModal();
    });
    document.getElementById('btn-close-upgrades')!.addEventListener('click', () => {
      soundManager.play('click');
      this.modalUpgrades.classList.add('hidden');
    });

    document.getElementById('btn-res-retry')!.addEventListener('click', () => {
      soundManager.play('click');
      this.modalResult.classList.add('hidden');
      this.handlers.onSelectStage(this.handlers.getCurrentStageIndex());
    });
    document.getElementById('btn-res-upgrades')!.addEventListener('click', () => {
      soundManager.play('click');
      this.openUpgradesModal();
    });
    this.btnResNext.addEventListener('click', () => {
      soundManager.play('click');
      this.modalResult.classList.add('hidden');
      const next = Math.min(STAGES.length - 1, this.handlers.getCurrentStageIndex() + 1);
      this.handlers.onSelectStage(next);
    });

    // Update hint text for coarse touch pointers
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      const hint = document.getElementById('hud-hint');
      if (hint) {
        hint.textContent = 'Tap or drag food → eater to wire energy. Tap a thread to cut it.';
      }
    }
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.hud.classList.add('hidden');
    this.modalBiomes.classList.add('hidden');
    this.modalUpgrades.classList.add('hidden');
    this.modalResult.classList.add('hidden');
  }

  public updateHud(sim: EcosystemSimulation): void {
    const save = this.handlers.getSave();
    this.hudBiome.textContent = sim.stage.biomeLabel;
    this.hudStage.textContent = sim.stage.name;

    this.hudStabPct.textContent = `${sim.stability}%`;
    this.hudStabBar.style.width = `${Math.max(0, Math.min(100, sim.stability))}%`;
    this.hudStabBar.style.background =
      sim.stability < 50
        ? 'linear-gradient(90deg, #b83b2e, #e05e4b)'
        : sim.stability < 75
          ? 'linear-gradient(90deg, #c97a18, #e8a835)'
          : 'linear-gradient(90deg, #3b8c52, #63ba73)';

    const prog = Math.min(100, Math.round((sim.elapsedSec / sim.stage.targetDurationSec) * 100));
    this.hudProgPct.textContent = `${prog}%`;
    this.hudProgBar.style.width = `${prog}%`;

    this.hudScience.textContent = String(save.sciencePoints);
    const totalStars = Object.values(save.stageStars).reduce((a, b) => a + b, 0);
    this.hudStars.textContent = `★ ${totalStars}`;

    this.btnSimToggle.textContent = sim.running ? '⏸ Pause' : '▶ Test Web';
    this.btnSpeed.textContent = `${sim.speedMultiplier}× Speed`;
    this.btnMute.textContent = save.muted ? '🔇' : '🔊';

    const seedsLeft = save.upgrades.seedBank - sim.seedPlantedCount;
    if (save.upgrades.seedBank > 0) {
      this.btnSeedBank.classList.remove('hidden');
      this.btnSeedBank.disabled = seedsLeft <= 0;
      this.btnSeedBank.textContent = `🌱 Plant Seed (${Math.max(0, seedsLeft)})`;
    } else {
      this.btnSeedBank.classList.add('hidden');
    }
  }

  public showToast(text: string, style: 'normal' | 'warn' | 'good' = 'normal'): void {
    this.eventBanner.textContent = text;
    this.eventBanner.classList.remove('hidden', 'warn', 'good');
    if (style !== 'normal') this.eventBanner.classList.add(style);

    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.eventBanner.classList.add('hidden');
    }, 4500);
  }

  public openBiomesModal(): void {
    const save = this.handlers.getSave();
    this.biomeGrid.innerHTML = '';

    const biomes: Array<{ id: BiomeId; title: string; color: string }> = [
      { id: 'grassland', title: '🌾 Grassland', color: '#8f6b24' },
      { id: 'rainforest', title: '🌿 Rainforest', color: '#276e43' },
      { id: 'arctic', title: '❄️ Arctic Tundra', color: '#2c6882' },
    ];

    for (const b of biomes) {
      const col = document.createElement('div');
      col.className = 'biome-column';

      const h = document.createElement('h3');
      h.className = 'biome-col-title';
      h.style.color = b.color;
      h.textContent = b.title;
      col.appendChild(h);

      const stages = STAGES.filter((s) => s.biome === b.id);
      for (const st of stages) {
        const unlocked = st.index <= save.unlockedStageIndex;
        const stars = save.stageStars[st.id] ?? 0;
        const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);

        const btn = document.createElement('button');
        btn.className = 'btn-secondary stage-btn';
        btn.disabled = !unlocked;
        btn.innerHTML = `
          <div class="stage-btn-top">
            <span>${unlocked ? st.name : '🔒 ' + st.name}</span>
            <span style="color:#c98f2b">${starStr}</span>
          </div>
          <div class="stage-btn-sub">${st.subtitle}</div>
        `;
        btn.addEventListener('click', () => {
          soundManager.play('click');
          this.modalBiomes.classList.add('hidden');
          this.handlers.onSelectStage(st.index);
        });
        col.appendChild(btn);
      }
      this.biomeGrid.appendChild(col);
    }

    this.modalBiomes.classList.remove('hidden');
  }

  public openUpgradesModal(): void {
    const save = this.handlers.getSave();
    this.upgradeScienceBal.textContent = `Science: ${save.sciencePoints}`;
    this.upgradeGrid.innerHTML = '';

    for (const def of UPGRADE_DEFS) {
      const lv = save.upgrades[def.key];
      const maxed = lv >= 2;
      const cost = maxed ? 0 : def.costs[lv];

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <h3 class="upgrade-title">${def.name}</h3>
          <div class="upgrade-lv">Level ${lv} / 2</div>
          <p class="upgrade-desc">${def.desc}</p>
        </div>
      `;

      const btn = document.createElement('button');
      btn.className = maxed ? 'btn-secondary' : 'btn-secondary btn-accent';
      btn.disabled = maxed || save.sciencePoints < cost;
      btn.textContent = maxed ? 'Maxed Out' : `Upgrade (${cost} Sci)`;
      btn.addEventListener('click', () => {
        this.handlers.onBuyUpgrade(def.key);
        this.openUpgradesModal();
      });

      card.appendChild(btn);
      this.upgradeGrid.appendChild(card);
    }

    this.modalUpgrades.classList.remove('hidden');
  }

  public showResult(result: StageResult, hasNextUnlocked: boolean): void {
    this.resultTitle.textContent = result.won ? 'Habitat Stabilized!' : 'Food Web Collapsed';
    this.resultStars.textContent = result.won
      ? '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars)
      : '☆☆☆';
    this.resultSummary.textContent = result.reason;
    this.resStability.textContent = `${result.avgStability}%`;
    this.resScience.textContent = `+${result.scienceEarned}`;
    this.resMutations.textContent = String(result.mutationsCount);
    this.btnResNext.classList.toggle('hidden', !result.won || !hasNextUnlocked);
    this.modalResult.classList.remove('hidden');
  }
}

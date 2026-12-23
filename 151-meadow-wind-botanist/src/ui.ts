import { STAGES, TRAIT_CATALOG } from './levels';
import { SaveData, StageConfig, TraitId } from './types';

export interface UICallbacks {
  onStartGame: () => void;
  onAttachTrait: (trait: TraitId) => void;
  onRemoveSlot: (slotIndex: number) => void;
  onLaunchSeed: () => void;
  onResetSeed: () => void;
  onScoutMeadow: () => void;
  onSelectStage: (stageIndex: number) => void;
  onToggleAudio: () => void;
}

export class MeadowUI {
  private titleOverlay: HTMLElement;
  private hudTop: HTMLElement;
  private workshopTray: HTMLElement;
  private toastBanner: HTMLElement;
  private modalOverlay: HTMLElement;
  private modalContent: HTMLElement;

  private hudStageName: HTMLElement;
  private hudBlooms: HTMLElement;
  private hudSprouts: HTMLElement;
  private hudWeather: HTMLElement;
  private hudWindLabel: HTMLElement;
  private btnAudio: HTMLButtonElement;
  private btnLaunch: HTMLButtonElement;
  private slotList: HTMLElement;
  private traitCards: HTMLElement;

  private toastTimer: number | null = null;
  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudTop = document.getElementById('hud-top')!;
    this.workshopTray = document.getElementById('workshop-tray')!;
    this.toastBanner = document.getElementById('toast-banner')!;
    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.modalContent = document.getElementById('modal-content')!;

    this.hudStageName = document.getElementById('hud-stage-name')!;
    this.hudBlooms = document.getElementById('hud-blooms')!;
    this.hudSprouts = document.getElementById('hud-sprouts')!;
    this.hudWeather = document.getElementById('hud-weather')!;
    this.hudWindLabel = document.getElementById('hud-wind-label')!;
    this.btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
    this.btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
    this.slotList = document.getElementById('slot-list')!;
    this.traitCards = document.getElementById('trait-cards')!;

    this.bindStaticButtons();
  }

  private bindStaticButtons(): void {
    const startBtn = document.getElementById('btn-start') as HTMLButtonElement | null;
    if (startBtn) {
      startBtn.disabled = false;
      startBtn.textContent = 'Start Planting';
    }
    const startHandler = (e: Event) => {
      e.stopPropagation();
      this.hideTitle();
      this.callbacks.onStartGame();
    };
    startBtn?.addEventListener('click', startHandler);

    // Allow tapping anywhere on title overlay to start cleanly
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.hideTitle();
        this.callbacks.onStartGame();
      }
    });

    document.getElementById('btn-launch')?.addEventListener('click', () => {
      this.callbacks.onLaunchSeed();
    });
    document.getElementById('btn-reset-seed')?.addEventListener('click', () => {
      this.callbacks.onResetSeed();
    });
    document.getElementById('btn-scout')?.addEventListener('click', () => {
      this.callbacks.onScoutMeadow();
    });
    document.getElementById('btn-stages')?.addEventListener('click', () => {
      this.openStageSelect();
    });
    this.btnAudio.addEventListener('click', () => {
      this.callbacks.onToggleAudio();
    });
  }

  private latestSave: SaveData | null = null;
  private latestStageIndex = 0;

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.style.display = 'none';
    this.workshopTray.style.display = 'none';
    this.hideModal();
  }

  hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.style.display = 'flex';
    this.workshopTray.style.display = 'flex';
  }

  isTitleVisible(): boolean {
    return !this.titleOverlay.classList.contains('hidden');
  }

  isModalVisible(): boolean {
    return !this.modalOverlay.classList.contains('hidden');
  }

  hideModal(): void {
    this.modalOverlay.classList.add('hidden');
  }

  setMutedLabel(muted: boolean): void {
    this.btnAudio.textContent = muted ? 'Sound Off' : 'Sound On';
  }

  setLaunchEnabled(enabled: boolean): void {
    this.btnLaunch.textContent = enabled ? 'Release Seed' : 'In Flight...';
    this.btnLaunch.disabled = !enabled;
    this.btnLaunch.style.opacity = enabled ? '1' : '0.7';
  }

  updateHud(
    stage: StageConfig,
    bloomsFound: number,
    slots: number,
    attachedTraits: TraitId[],
    save: SaveData
  ): void {
    this.latestSave = save;
    this.latestStageIndex = stage.index;

    this.hudStageName.textContent = stage.name;
    this.hudBlooms.textContent = `Blooms ${bloomsFound}/${stage.clearings.length}`;
    this.hudSprouts.textContent = `Slots: ${slots}`;

    this.renderSlots(slots, attachedTraits);
    this.renderTraitCards(stage.index, attachedTraits, save);
  }

  updateWeather(text: string, isGale: boolean): void {
    this.hudWindLabel.textContent = text;
    this.hudWeather.classList.toggle('gale', isGale);
  }

  showToast(message: string, warn = false, durationMs = 2400): void {
    this.toastBanner.textContent = message;
    this.toastBanner.classList.toggle('warn', warn);
    this.toastBanner.classList.add('visible');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastBanner.classList.remove('visible');
      this.toastTimer = null;
    }, durationMs);
  }

  private renderSlots(slots: number, attached: TraitId[]): void {
    this.slotList.innerHTML = '';
    for (let i = 0; i < slots; i++) {
      const traitId = attached[i];
      const slotEl = document.createElement('div');
      slotEl.className = 'seed-slot' + (traitId ? ' filled' : '');
      slotEl.title = traitId ? 'Click to remove trait' : 'Drop or click a trait to attach';

      if (traitId) {
        const meta = TRAIT_CATALOG.find((t) => t.id === traitId);
        if (meta) {
          const img = document.createElement('img');
          img.src = meta.icon;
          img.alt = meta.name;
          slotEl.appendChild(img);
        }
        slotEl.addEventListener('click', () => this.callbacks.onRemoveSlot(i));
      } else {
        const plus = document.createElement('span');
        plus.className = 'slot-plus';
        plus.textContent = '+';
        slotEl.appendChild(plus);
      }

      // HTML5 drag-and-drop target
      slotEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        slotEl.classList.add('drag-over');
      });
      slotEl.addEventListener('dragleave', () => {
        slotEl.classList.remove('drag-over');
      });
      slotEl.addEventListener('drop', (e) => {
        e.preventDefault();
        slotEl.classList.remove('drag-over');
        const dropped = e.dataTransfer?.getData('text/plain') as TraitId | undefined;
        if (dropped) {
          this.callbacks.onAttachTrait(dropped);
        }
      });

      this.slotList.appendChild(slotEl);
    }
  }

  private renderTraitCards(stageIndex: number, attached: TraitId[], save: SaveData): void {
    const maxStageReached = Math.max(stageIndex, save.unlockedStage);
    this.traitCards.innerHTML = '';

    for (const trait of TRAIT_CATALOG) {
      const unlocked = maxStageReached >= trait.unlockStage;
      const isAttached = attached.includes(trait.id);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'trait-card' + (isAttached ? ' active' : '') + (!unlocked ? ' locked' : '');
      card.title = unlocked ? trait.description : `Unlocks in Stage ${trait.unlockStage + 1}`;
      card.draggable = unlocked;

      const img = document.createElement('img');
      img.src = trait.icon;
      img.alt = trait.name;
      card.appendChild(img);

      const meta = document.createElement('div');
      meta.className = 'trait-meta';
      const nameEl = document.createElement('span');
      nameEl.className = 'trait-name';
      nameEl.textContent = trait.name;
      const hintEl = document.createElement('span');
      hintEl.className = 'trait-hint';
      hintEl.textContent = unlocked ? trait.hint : `Stage ${trait.unlockStage + 1}`;
      meta.appendChild(nameEl);
      meta.appendChild(hintEl);
      card.appendChild(meta);

      if (unlocked) {
        card.addEventListener('click', () => this.callbacks.onAttachTrait(trait.id));
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer?.setData('text/plain', trait.id);
        });
      }

      this.traitCards.appendChild(card);
    }
  }

  openStageSelect(): void {
    const save = this.latestSave;
    const unlocked = save ? save.unlockedStage : 0;
    const completed = new Set(save ? save.completedStages : []);

    let gridHtml = '<div class="stage-grid">';
    for (const s of STAGES) {
      const isUnlocked = s.index <= unlocked || completed.has(s.index);
      const isDone = completed.has(s.index);
      const isCurrent = s.index === this.latestStageIndex;
      gridHtml += `
        <button class="btn-botanical stage-btn ${isCurrent ? 'current' : ''}" data-stage="${s.index}" ${!isUnlocked ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
          <strong>${s.name}</strong>
          <span style="font-size:11px;color:#5d4a34;">${isDone ? 'Golden Blooms!' : isUnlocked ? 'Open' : 'Locked'}</span>
        </button>
      `;
    }
    gridHtml += '</div>';

    this.modalContent.innerHTML = `
      <h2 class="modal-title">Island Meadow Map</h2>
      <p class="modal-body">Choose a sunlit meadow clearing to colonize with your custom seed pods.</p>
      ${gridHtml}
      <button class="btn-botanical" id="btn-close-modal">Close</button>
    `;

    this.modalContent.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.stage);
        this.hideModal();
        this.callbacks.onSelectStage(idx);
      });
    });

    this.modalContent.querySelector('#btn-close-modal')?.addEventListener('click', () => {
      this.hideModal();
    });

    this.modalOverlay.classList.remove('hidden');
  }

  showStageComplete(stage: StageConfig, isFinalVictory: boolean, slots: number): void {
    const rewards: string[] = [`Golden Blooms (${stage.clearings.length}/${stage.clearings.length})`];
    if (stage.rewardSprout) {
      rewards.push(`Ancient Sprout! (${slots} Design Slots)`);
    }
    if (stage.rewardCompanion) {
      const nameMap = { rabbit: 'Meadow Rabbit', fox: 'Woodland Fox', deer: 'Spotted Fawn' };
      rewards.push(`Companion: ${nameMap[stage.rewardCompanion]}`);
    }
    if (isFinalVictory) {
      rewards.push('Wildflower Crown Unlocked!');
      rewards.push('Grand Canopy Blooms!');
      rewards.push('Seasonal Critter Feast!');
    }

    const rewardHtml = rewards.map((r) => `<span class="reward-chip">${r}</span>`).join('');
    const nextIdx = stage.index + 1;
    const hasNext = nextIdx < STAGES.length;

    this.modalContent.innerHTML = `
      <h2 class="modal-title">${isFinalVictory ? 'Island Meadow Conquered!' : `${stage.name} Colonized!`}</h2>
      <p class="modal-body">
        ${
          isFinalVictory
            ? 'Grand canopy blooms shimmer across the hillside! The botanist wears the Wildflower Crown as woodland critters gather for a festive seasonal feast.'
            : 'Every sunlit clearing is bursting with golden blooms! Your dispersed seeds escaped the shade and took root.'
        }
      </p>
      <div class="reward-row">${rewardHtml}</div>
      <div class="title-actions">
        ${
          hasNext
            ? `<button class="btn-botanical btn-primary" id="btn-next-stage">Next Meadow</button>`
            : `<button class="btn-botanical btn-gold" id="btn-play-again">Celebrate in Meadow</button>`
        }
        <button class="btn-botanical" id="btn-map-modal">Meadow Map</button>
      </div>
    `;

    this.modalContent.querySelector('#btn-next-stage')?.addEventListener('click', () => {
      this.hideModal();
      this.callbacks.onSelectStage(nextIdx);
    });
    this.modalContent.querySelector('#btn-play-again')?.addEventListener('click', () => {
      this.hideModal();
    });
    this.modalContent.querySelector('#btn-map-modal')?.addEventListener('click', () => {
      this.openStageSelect();
    });

    this.modalOverlay.classList.remove('hidden');
  }
}

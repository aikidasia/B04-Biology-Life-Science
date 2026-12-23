import { BADGES, SPECIES_CONFIGS, SPECIES_ORDER } from './gameData';
import { CreatureRuntime, SeasonName, SpeciesId } from './types';

export interface HudUpdateData {
  season: SeasonName;
  seasonProgress: number;
  score: number;
  activeSpecies: SpeciesId;
  creatures: Record<SpeciesId, CreatureRuntime>;
  magnifyingGlass: boolean;
  unlockedBadges: string[];
  rareSightings: string[];
}

export class MeadowUI {
  private hudLayer = document.getElementById('hud-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private journalOverlay = document.getElementById('journal-overlay')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;

  private seasonEl = document.getElementById('hud-season')!;
  private seasonBarEl = document.getElementById('hud-season-bar')!;
  private scoreEl = document.getElementById('hud-score')!;
  private objTitleEl = document.getElementById('hud-objective-title')!;
  private objSubEl = document.getElementById('hud-objective-sub')!;
  private badgeCountEl = document.getElementById('hud-badge-count')!;
  private dockEl = document.getElementById('creature-dock')!;
  private toastEl = document.getElementById('event-toast')!;
  private magnifyBtn = document.getElementById('btn-magnify')!;
  private journalBtn = document.getElementById('btn-journal')!;
  private muteBtn = document.getElementById('btn-mute')!;
  private muteLabel = document.getElementById('mute-label')!;
  private startBtn = document.getElementById('btn-start')!;
  private closeJournalBtn = document.getElementById('btn-close-journal')!;
  private nextSeasonBtn = document.getElementById('btn-next-season')!;
  private summaryJournalBtn = document.getElementById('btn-summary-journal')!;
  private titleControlsEl = document.getElementById('title-controls')!;

  private toastTimeout: number | null = null;
  private slotEls = new Map<SpeciesId, HTMLButtonElement>();
  private lastHudSnapshot: HudUpdateData | null = null;

  constructor(private callbacks: {
    onStart: () => void;
    onSelectSpecies: (id: SpeciesId) => void;
    onToggleMagnify: () => void;
    onToggleJournal: (open: boolean) => void;
    onToggleMute: () => boolean;
    onNextSeason: () => void;
  }) {
    this.buildCreatureDock();
    this.bindEvents();
    this.updateDeviceControlCopy();
  }

  private updateDeviceControlCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isTouch) {
      this.titleControlsEl.textContent = 'Tap or drag to guide • Tap creatures below to switch • Use Zoom & Journal';
    }
  }

  private buildCreatureDock(): void {
    this.dockEl.innerHTML = '';
    for (const id of SPECIES_ORDER) {
      const cfg = SPECIES_CONFIGS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'creature-slot';
      btn.dataset.species = id;
      btn.innerHTML = `
        <span class="slot-name">${cfg.shortName}</span>
        <span class="slot-stage">${cfg.stages[0].label}</span>
        <span class="slot-dots"></span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onSelectSpecies(id);
      });
      this.dockEl.appendChild(btn);
      this.slotEls.set(id, btn);
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onStart();
    });
    // Allow tapping anywhere on title backdrop on touch/mobile to start smoothly
    this.titleOverlay.addEventListener('click', () => {
      this.callbacks.onStart();
    });

    this.magnifyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onToggleMagnify();
    });

    this.journalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openJournal();
    });

    this.closeJournalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeJournal();
    });

    this.muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const muted = this.callbacks.onToggleMute();
      this.muteLabel.textContent = muted ? 'Muted' : 'SFX';
      this.muteBtn.classList.toggle('active', muted);
    });

    this.nextSeasonBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.callbacks.onNextSeason();
    });

    this.summaryJournalBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openJournal();
    });
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudLayer.classList.add('hidden');
    this.journalOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
  }

  public showHud(): void {
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.journalOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
  }

  public showScrambleHud(title: string, subtitle: string): void {
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.journalOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.seasonEl.textContent = 'First Frost';
    this.seasonBarEl.style.width = '100%';
    this.objTitleEl.textContent = title;
    this.objSubEl.textContent = subtitle;
    this.dockEl.style.visibility = 'hidden';
  }

  public restoreMeadowDock(): void {
    this.dockEl.style.visibility = 'visible';
  }

  public updateHud(data: HudUpdateData): void {
    this.lastHudSnapshot = data;
    this.seasonEl.textContent = data.season;
    const pct = Math.max(0, Math.min(100, Math.round(data.seasonProgress * 100)));
    this.seasonBarEl.style.width = `${pct}%`;
    this.scoreEl.textContent = `${data.score} pts`;
    this.badgeCountEl.textContent = `${data.unlockedBadges.length}/${BADGES.length}`;
    this.magnifyBtn.classList.toggle('active', data.magnifyingGlass);

    const activeCfg = SPECIES_CONFIGS[data.activeSpecies];
    const activeRt = data.creatures[data.activeSpecies];
    const stage = activeCfg.stages[activeRt.stageIndex];

    this.objTitleEl.textContent = `${activeCfg.name} — ${stage.label} (${activeCfg.metamorphosisLabel})`;
    if (stage.foodNeeded && activeRt.foodCollected < stage.foodCount) {
      const foodLabel =
        stage.foodNeeded === 'milkweed'
          ? 'Milkweed Leaves'
          : stage.foodNeeded === 'algae'
            ? 'Aquatic Algae'
            : stage.foodNeeded === 'pond_bug'
              ? 'Pond Bugs'
              : 'Meadow Clovers';
      this.objSubEl.textContent = `Forage ${activeRt.foodCollected}/${stage.foodCount} ${foodLabel}`;
    } else if (stage.shelterNeeded === 'branch') {
      this.objSubEl.textContent = 'Climb a Chrysalis Branch in the Meadow to pupate!';
    } else if (stage.shelterNeeded === 'reeds') {
      this.objSubEl.textContent = 'Climb Pond Reeds along the shore to molt into an Adult!';
    } else if (stage.shelterNeeded === 'shoreline') {
      this.objSubEl.textContent = 'Hop onto the Shoreline to complete lung development!';
    } else {
      this.objSubEl.textContent = stage.instruction;
    }

    for (const id of SPECIES_ORDER) {
      const btn = this.slotEls.get(id);
      if (!btn) continue;
      const cfg = SPECIES_CONFIGS[id];
      const rt = data.creatures[id];
      const st = cfg.stages[rt.stageIndex];
      btn.classList.toggle('selected', id === data.activeSpecies);
      btn.classList.toggle('done', rt.isAdult);
      const stageSpan = btn.querySelector('.slot-stage') as HTMLElement;
      stageSpan.textContent = rt.isAdult ? 'Adult ✓' : st.label;
      const dotsWrap = btn.querySelector('.slot-dots') as HTMLElement;
      if (dotsWrap.childElementCount !== cfg.stages.length) {
        dotsWrap.innerHTML = cfg.stages.map(() => '<span class="slot-dot"></span>').join('');
      }
      const dots = dotsWrap.children;
      for (let i = 0; i < dots.length; i++) {
        dots[i].classList.toggle('filled', i <= rt.stageIndex);
      }
    }
  }

  public showToast(message: string, durationMs = 2600): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('visible');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('visible');
      this.toastTimeout = null;
    }, durationMs);
  }

  public openJournal(): void {
    const data = this.lastHudSnapshot;
    const badgesWrap = document.getElementById('journal-badges')!;
    const entriesWrap = document.getElementById('journal-entries')!;
    const rareWrap = document.getElementById('journal-rare')!;

    const unlocked = new Set(data?.unlockedBadges ?? []);
    badgesWrap.innerHTML = BADGES.map(
      (b) =>
        `<span class="badge-chip ${unlocked.has(b.id) ? 'unlocked' : ''}" title="${b.description}">${unlocked.has(b.id) ? '★ ' : '○ '}${b.name}</span>`
    ).join('');

    entriesWrap.innerHTML = SPECIES_ORDER.map((id) => {
      const cfg = SPECIES_CONFIGS[id];
      const rt = data?.creatures[id];
      const stageIdx = rt ? rt.stageIndex : 0;
      const stage = cfg.stages[stageIdx];
      const chain = cfg.stages.map((s, idx) => (idx <= stageIdx ? `<b>${s.label}</b>` : s.label)).join(' → ');
      return `
        <div class="journal-entry">
          <h4>${cfg.name}</h4>
          <span class="journal-tag">${cfg.metamorphosisLabel}</span>
          <p style="margin-bottom:4px;">${chain}</p>
          <p>${stage.journalNote}</p>
        </div>
      `;
    }).join('');

    const sightings = data?.rareSightings ?? [];
    rareWrap.innerHTML =
      sightings.length > 0
        ? `<strong>Observation Deck Sightings:</strong> ${sightings.join(', ')} (Hidden food shimmer active!)`
        : `<strong>Observation Deck:</strong> Visit the wooden pondside deck to attract rare wandering species!`;

    this.journalOverlay.classList.remove('hidden');
    this.callbacks.onToggleJournal(true);
  }

  public closeJournal(): void {
    this.journalOverlay.classList.add('hidden');
    this.callbacks.onToggleJournal(false);
  }

  public showSummary(opts: {
    eyebrow: string;
    title: string;
    body: string;
    unlockedBadges: string[];
  }): void {
    this.hudLayer.classList.add('hidden');
    this.journalOverlay.classList.add('hidden');
    document.getElementById('summary-eyebrow')!.textContent = opts.eyebrow;
    document.getElementById('summary-title')!.textContent = opts.title;
    document.getElementById('summary-body')!.textContent = opts.body;

    const unlocked = new Set(opts.unlockedBadges);
    document.getElementById('summary-badges')!.innerHTML = BADGES.map(
      (b) =>
        `<span class="badge-chip ${unlocked.has(b.id) ? 'unlocked' : ''}">${unlocked.has(b.id) ? '★ ' : '○ '}${b.name}</span>`
    ).join('');

    this.summaryOverlay.classList.remove('hidden');
  }
}

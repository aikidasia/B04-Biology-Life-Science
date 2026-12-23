import { SPECIES, SPECIES_ORDER } from './config';
import { EcologySnapshot, ScenarioId, SpeciesId } from './types';

export interface UIActions {
  onStartScenario: (scenario: ScenarioId) => void;
  onSelectSpecies: (species: SpeciesId) => void;
  onSetSpeed: (speed: number) => void;
  onToggleMute: () => boolean;
  onOpenScenarios: () => void;
  onContinueObserving: () => void;
}

export class GameUI {
  private selectedTitleScenario: ScenarioId = 'primary';
  private actions: UIActions;

  private titleOverlay = document.getElementById('title-overlay')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;

  private elYear = document.getElementById('hud-year')!;
  private elSoil = document.getElementById('hud-soil')!;
  private elCanopy = document.getElementById('hud-canopy')!;
  private elBio = document.getElementById('hud-bio')!;
  private barSoil = document.getElementById('bar-soil')!;
  private barCanopy = document.getElementById('bar-canopy')!;
  private elStageText = document.getElementById('hud-stage-text')!;
  private elStageDot = document.getElementById('hud-stage-dot')!;
  private elTooltip = document.getElementById('species-tooltip')!;
  private elEventBanner = document.getElementById('event-banner')!;
  private elEventText = document.getElementById('event-banner-text')!;
  private btnMute = document.getElementById('btn-mute')!;

  private speciesBtns: Map<SpeciesId, HTMLButtonElement> = new Map();
  private speedBtns: Map<number, HTMLButtonElement> = new Map();
  private isTouch = false;

  constructor(actions: UIActions) {
    this.actions = actions;
    this.isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.bindEvents();
  }

  private bindEvents(): void {
    // Scenario selector cards on title screen
    const cardPrimary = document.getElementById('card-primary')!;
    const cardSecondary = document.getElementById('card-secondary')!;
    const selectCard = (id: ScenarioId) => {
      this.selectedTitleScenario = id;
      cardPrimary.classList.toggle('selected', id === 'primary');
      cardSecondary.classList.toggle('selected', id === 'secondary');
    };
    cardPrimary.addEventListener('click', () => selectCard('primary'));
    cardSecondary.addEventListener('click', () => selectCard('secondary'));

    // Start CTA
    document.getElementById('btn-start')!.addEventListener('click', () => {
      this.actions.onStartScenario(this.selectedTitleScenario);
    });

    // Switch scenarios button
    document.getElementById('btn-scenario-switch')!.addEventListener('click', () => {
      this.actions.onOpenScenarios();
    });

    // Mute toggle
    this.btnMute.addEventListener('click', () => {
      const muted = this.actions.onToggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
    });

    // Speed buttons
    document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((btn) => {
      const sp = Number(btn.dataset.speed);
      this.speedBtns.set(sp, btn);
      btn.addEventListener('click', () => {
        this.actions.onSetSpeed(sp);
      });
    });

    // Species buttons
    document.querySelectorAll<HTMLButtonElement>('[data-species]').forEach((btn) => {
      const sp = btn.dataset.species as SpeciesId;
      this.speciesBtns.set(sp, btn);
      btn.addEventListener('click', () => {
        this.actions.onSelectSpecies(sp);
      });
    });

    // Summary modal buttons
    document.getElementById('btn-replay')!.addEventListener('click', () => {
      const next: ScenarioId = this.selectedTitleScenario === 'primary' ? 'secondary' : 'primary';
      this.selectedTitleScenario = next;
      selectCard(next);
      this.summaryOverlay.classList.remove('visible');
      this.actions.onStartScenario(next);
    });

    document.getElementById('btn-continue')!.addEventListener('click', () => {
      this.summaryOverlay.classList.remove('visible');
      this.actions.onContinueObserving();
    });
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.summaryOverlay.classList.remove('visible');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.elEventBanner.classList.remove('visible');
  }

  public showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.remove('visible');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
  }

  public showSummary(snap: EcologySnapshot): void {
    document.getElementById('sum-soil')!.textContent = `${snap.avgSoil}%`;
    document.getElementById('sum-canopy')!.textContent = `${snap.canopyCover}%`;
    document.getElementById('sum-bio')!.textContent = `${snap.biodiversity}%`;

    const titleEl = document.getElementById('summary-title')!;
    const noteEl = document.getElementById('summary-note')!;
    const replayBtn = document.getElementById('btn-replay')!;

    if (snap.stage === 'Climax Woodland') {
      titleEl.textContent = 'Climax Woodland Achieved!';
      noteEl.textContent =
        snap.scenario === 'primary'
          ? 'From sterile black lava rock to a towering multi-layered oak woodland! Pioneer lichens weathered basalt into deep soil, paving the way for grasses, shrubs, pines, oaks, and returning wildlife.'
          : 'With intact ash-enriched soil left after the wildfire, secondary succession rebounded dramatically faster into a thriving climax woodland.';
    } else {
      titleEl.textContent = `Year 150: ${snap.stage}`;
      noteEl.textContent =
        'Your island ecosystem evolved across 150 years! Try dispersing pioneer lichens early and introducing shade-tolerant Climax Oaks once soil exceeds 65% to reach a full Climax Woodland.';
    }

    replayBtn.textContent =
      snap.scenario === 'primary' ? 'Play Secondary Succession' : 'Play Primary Succession';
    this.summaryOverlay.classList.add('visible');
  }

  public update(snap: EcologySnapshot, maxSoilOnIsland: number): void {
    this.elYear.textContent = `${snap.year} / ${snap.maxYears}`;
    this.elSoil.textContent = `${snap.avgSoil}%`;
    this.elCanopy.textContent = `${snap.canopyCover}%`;
    this.elBio.textContent = `${snap.biodiversity}%`;
    this.barSoil.style.width = `${snap.avgSoil}%`;
    this.barCanopy.style.width = `${snap.canopyCover}%`;
    this.elStageText.textContent = snap.stage;

    const stageColors: Record<string, string> = {
      'Bare Basalt': '#7e888e',
      'Charred Remnant': '#d4844a',
      'Pioneer Stage': '#8bc46f',
      'Meadow & Shrubs': '#d9c55b',
      'Young Woodland': '#5ea862',
      'Climax Woodland': '#e6b84c',
    };
    this.elStageDot.style.background = stageColors[snap.stage] || '#6db86a';

    // Speed buttons active state
    this.speedBtns.forEach((btn, sp) => {
      btn.classList.toggle('active', snap.speed === sp);
    });

    // Species buttons selection & soil lock state
    for (const sp of SPECIES_ORDER) {
      const btn = this.speciesBtns.get(sp);
      if (!btn) continue;
      const spec = SPECIES[sp];
      btn.classList.toggle('selected', snap.selectedSpecies === sp);
      btn.classList.toggle('locked', maxSoilOnIsland + 0.5 < spec.minSoil);
    }

    // Species tooltip copy
    const activeSpec = SPECIES[snap.selectedSpecies];
    const ready = maxSoilOnIsland + 0.5 >= activeSpec.minSoil;
    const actionVerb = this.isTouch ? 'Tap or drag' : 'Click or drag';
    const statusHtml = ready
      ? `<span class="req-ok">Ready</span>`
      : `<span class="req-warn">Needs ${activeSpec.minSoil}% soil (max now: ${Math.round(maxSoilOnIsland)}%)</span>`;
    this.elTooltip.innerHTML = `<strong>${activeSpec.name}</strong> (${statusHtml}) — ${activeSpec.tooltip} <em>${actionVerb} on the island to disperse.</em>`;

    // Event banner
    if (snap.activeEvent) {
      this.elEventText.textContent = snap.activeEvent;
      this.elEventBanner.classList.add('visible');
      const isDanger =
        snap.activeEvent.includes('Fire') ||
        snap.activeEvent.includes('Beetle') ||
        snap.activeEvent.includes('Ash');
      this.elEventBanner.classList.toggle('danger', isDanger);
      this.elEventBanner.classList.toggle('weather', !isDanger);
    } else {
      this.elEventBanner.classList.remove('visible');
    }
  }
}

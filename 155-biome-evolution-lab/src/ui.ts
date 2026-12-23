import EventEmitter from 'eventemitter3';
import {
  BIOMES,
  BIOME_ORDER,
  SHED_ENERGY_RECOVERY,
  TRAITS,
  TRAIT_MAP,
} from './data';
import type {
  BiomeId,
  GameStateSnapshot,
  ResultPayload,
  TraitId,
} from './types';
import type { AudioManager } from './audio';

export interface UIActions {
  onStartLab: () => void;
  onSelectBiome: (id: BiomeId) => void;
  onToggleTrait: (id: TraitId) => void;
  onLaunchExpedition: () => void;
  onShedTrait: (id: TraitId) => void;
  onAdvanceBiome: () => void;
  onRetryBiome: () => void;
  onToggleMute: () => boolean;
}

export class UIController {
  private readonly root: HTMLElement;
  private readonly bus: EventEmitter;
  private readonly actions: UIActions;
  private readonly audio: AudioManager;

  private state: GameStateSnapshot | null = null;
  private hoveredTrait: TraitId | null = null;
  private budgetWarning = '';
  private budgetWarningTimer: number | null = null;
  private disruptionText: string | null = null;
  private lastResult: ResultPayload | null = null;
  private isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;

  // Persistent DOM sections
  private titleEl!: HTMLDivElement;
  private topBarEl!: HTMLDivElement;
  private labDockEl!: HTMLDivElement;
  private expHudEl!: HTMLDivElement;
  private expBottomEl!: HTMLDivElement;
  private disruptionEl!: HTMLDivElement;
  private resultModalEl!: HTMLDivElement;

  constructor(
    root: HTMLElement,
    bus: EventEmitter,
    actions: UIActions,
    audio: AudioManager
  ) {
    this.root = root;
    this.bus = bus;
    this.actions = actions;
    this.audio = audio;

    this.preloadTraitImages();
    this.buildDom();
    this.bindEvents();
  }

  private preloadTraitImages(): void {
    for (const trait of TRAITS) {
      const img = new Image();
      img.src = trait.spritePath;
    }
  }

  private buildDom(): void {
    this.root.innerHTML = '';

    // 1. Title screen (over live bio-dome)
    this.titleEl = document.createElement('div');
    this.titleEl.id = 'title-screen';
    this.titleEl.innerHTML = `
      <div class="title-hero">
        <div class="title-badge">EVOLUTIONARY BIO-DOME</div>
        <h1 class="title-main">BIOME EVOLUTION LAB</h1>
        <div class="title-sub">Equip traits. Balance metabolic energy. Survive 3 extreme biomes!</div>
      </div>
      <div class="title-footer">
        <button id="btn-start-lab" class="lab-btn lab-btn-primary title-cta" type="button">
          ENTER BIO-DOME LAB
        </button>
        <div id="title-meta" class="title-meta">
          <span class="meta-pill">3 Biomes: Desert • Tundra • Deep Ocean</span>
          <span class="meta-pill" id="title-best-pill">Best Score: 0</span>
        </div>
      </div>
    `;
    this.root.appendChild(this.titleEl);

    const startBtn = this.titleEl.querySelector('#btn-start-lab') as HTMLButtonElement;
    startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.actions.onStartLab();
    });

    // 2. Top bar (Lab mode)
    this.topBarEl = document.createElement('div');
    this.topBarEl.id = 'top-bar';
    this.topBarEl.className = 'hidden';
    this.root.appendChild(this.topBarEl);

    // 3. Expedition top HUD
    this.expHudEl = document.createElement('div');
    this.expHudEl.id = 'expedition-hud';
    this.expHudEl.className = 'hidden';
    this.root.appendChild(this.expHudEl);

    // 4. Disruption Banner
    this.disruptionEl = document.createElement('div');
    this.disruptionEl.id = 'disruption-banner';
    this.disruptionEl.className = 'hidden';
    this.root.appendChild(this.disruptionEl);

    // 5. Bio-Dome Lab Dock (bottom)
    this.labDockEl = document.createElement('div');
    this.labDockEl.id = 'lab-dock';
    this.labDockEl.className = 'hidden pointer-auto';
    this.root.appendChild(this.labDockEl);

    // 6. Expedition Bottom Bar (Emergency Shedding + Controls)
    this.expBottomEl = document.createElement('div');
    this.expBottomEl.id = 'expedition-bottom';
    this.expBottomEl.className = 'hidden';
    this.root.appendChild(this.expBottomEl);

    // 7. Result Modal
    this.resultModalEl = document.createElement('div');
    this.resultModalEl.id = 'result-modal';
    this.resultModalEl.className = 'hidden';
    this.root.appendChild(this.resultModalEl);
  }

  private bindEvents(): void {
    this.bus.on('state:change', (snap: GameStateSnapshot) => {
      const prevPhase = this.state?.phase;
      const prevBiome = this.state?.biomeId;
      const prevTraitsKey = this.state?.equippedTraits.join(',') ?? '';
      this.state = snap;

      if (prevPhase !== snap.phase) {
        if (snap.phase !== 'expedition') {
          this.disruptionText = null;
        }
        if (snap.phase !== 'result') {
          this.lastResult = null;
        }
      }

      this.render(
        prevPhase !== snap.phase ||
          prevBiome !== snap.biomeId ||
          prevTraitsKey !== snap.equippedTraits.join(',')
      );
    });

    this.bus.on('ui:budget_warning', (msg: string) => {
      this.budgetWarning = msg;
      if (this.budgetWarningTimer) window.clearTimeout(this.budgetWarningTimer);
      this.budgetWarningTimer = window.setTimeout(() => {
        this.budgetWarning = '';
        if (this.state?.phase === 'lab') this.renderLabDock();
      }, 2200);
      if (this.state?.phase === 'lab') this.renderLabDock();
    });

    this.bus.on('expedition:disruption', (info: { name: string; desc: string }) => {
      this.disruptionText = `⚠ ${info.name} ${info.desc}`;
      this.renderDisruptionBanner();
    });

    this.bus.on('expedition:disruption_end', () => {
      this.disruptionText = null;
      this.renderDisruptionBanner();
    });

    this.bus.on('expedition:result', (payload: ResultPayload) => {
      this.lastResult = payload;
      this.renderResultModal();
    });
  }

  private render(fullRebuild: boolean): void {
    if (!this.state) return;
    const { phase, highScore, biomesCleared } = this.state;

    this.titleEl.classList.toggle('hidden', phase !== 'title');
    this.topBarEl.classList.toggle('hidden', phase !== 'lab');
    this.labDockEl.classList.toggle('hidden', phase !== 'lab');
    this.expHudEl.classList.toggle('hidden', phase !== 'expedition');
    this.expBottomEl.classList.toggle('hidden', phase !== 'expedition');
    this.resultModalEl.classList.toggle('hidden', phase !== 'result');

    if (phase === 'title') {
      const bestEl = this.titleEl.querySelector('#title-best-pill');
      if (bestEl) {
        bestEl.textContent =
          biomesCleared.length > 0
            ? `Best: ${highScore} • Biomes Cleared: ${biomesCleared.length}/3`
            : `Best Score: ${highScore}`;
      }
      return;
    }

    if (phase === 'lab') {
      if (fullRebuild) {
        this.renderLabTopBar();
        this.renderLabDock();
      }
    } else if (phase === 'expedition') {
      this.renderExpeditionHud();
      this.renderDisruptionBanner();
      if (fullRebuild) {
        this.renderExpeditionBottom();
      }
    } else if (phase === 'result') {
      this.renderResultModal();
    }
  }

  private renderLabTopBar(): void {
    if (!this.state) return;
    const biome = BIOMES[this.state.biomeId];
    const muted = this.audio.isMuted();

    this.topBarEl.innerHTML = `
      <div class="hud-plate pointer-auto biome-header">
        <span class="biome-pill biome-${biome.id}">${biome.name}</span>
        <div class="biome-tabs">
          ${BIOME_ORDER.map((id) => {
            const b = BIOMES[id];
            const active = id === this.state!.biomeId ? 'active' : '';
            const cleared = this.state!.biomesCleared.includes(id) ? 'cleared' : '';
            return `<button type="button" class="biome-tab ${active} ${cleared}" data-biome="${id}">${b.shortName}</button>`;
          }).join('')}
        </div>
        <span style="font-size:12px;font-weight:700;color:#475569;">${biome.forecastTag}</span>
      </div>
      <div class="top-right-controls pointer-auto">
        <div class="score-chip">SCORE: ${this.state.score}</div>
        <button type="button" id="btn-mute-lab" class="lab-btn lab-btn-cream lab-btn-sm" aria-label="Toggle Audio">
          ${muted ? '🔇 Muted' : '🔊 Audio'}
        </button>
      </div>
    `;

    this.topBarEl.querySelectorAll<HTMLButtonElement>('[data-biome]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onSelectBiome(btn.dataset.biome as BiomeId);
      });
    });

    this.topBarEl.querySelector('#btn-mute-lab')?.addEventListener('click', () => {
      this.actions.onToggleMute();
      this.renderLabTopBar();
    });
  }

  private renderLabDock(): void {
    if (!this.state) return;
    const { equippedTraits, budgetUsed, budgetMax, biomeId } = this.state;
    const biome = BIOMES[biomeId];
    const focusTrait = this.hoveredTrait ? TRAIT_MAP[this.hoveredTrait] : null;

    const pipsHtml = Array.from({ length: budgetMax }, (_, idx) => {
      const cls = idx < budgetUsed ? 'budget-pip used' : 'budget-pip';
      return `<span class="${cls}"></span>`;
    }).join('');

    let tooltipHtml = '';
    if (this.budgetWarning) {
      tooltipHtml = `<span class="tooltip-bad">⚡ ${this.budgetWarning}</span>`;
    } else if (focusTrait) {
      tooltipHtml = `
        <span><span class="tooltip-strong">${focusTrait.name} (${focusTrait.cost}⚡):</span> ${focusTrait.summary}</span>
        <span><span class="tooltip-good">✓ ${focusTrait.strengthNote}</span> &nbsp;|&nbsp; <span class="tooltip-bad">✕ ${focusTrait.weaknessNote}</span></span>
      `;
    } else {
      tooltipHtml = `
        <span><span class="tooltip-strong">Forecast (${biome.shortName}):</span> ${biome.forecastHint}</span>
        <span style="color:#94a3b8;">${this.isTouch ? 'Tap' : 'Click'} traits to equip on your creature</span>
      `;
    }

    this.labDockEl.innerHTML = `
      <div class="lab-main-panel">
        <div class="lab-top-strip">
          <div class="budget-wrap">
            <span class="budget-title">⚡ METABOLIC BUDGET: ${budgetUsed}/${budgetMax}</span>
            <div class="budget-pips">${pipsHtml}</div>
          </div>
          <button type="button" id="btn-launch" class="lab-btn lab-btn-amber">
            LAUNCH EXPEDITION →
          </button>
        </div>
        <div class="tooltip-strip">${tooltipHtml}</div>
        <div class="trait-grid">
          ${TRAITS.map((t) => {
            const isEq = equippedTraits.includes(t.id);
            const cantAfford = !isEq && budgetUsed + t.cost > budgetMax;
            return `
              <button
                type="button"
                class="trait-card ${isEq ? 'equipped' : ''} ${cantAfford ? 'cant-afford' : ''}"
                data-trait="${t.id}"
              >
                <span class="trait-kind-badge ${t.kind}">${t.kind === 'behavioral' ? 'BEH' : 'STR'}</span>
                <span class="trait-cost-badge">${t.cost}⚡</span>
                <img class="trait-thumb" src="${t.spritePath}" alt="${t.name}" width="46" height="46" loading="eager" decoding="sync" />
                <span class="trait-name">${t.shortName}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    this.labDockEl.querySelector('#btn-launch')?.addEventListener('click', () => {
      this.actions.onLaunchExpedition();
    });

    this.labDockEl.querySelectorAll<HTMLButtonElement>('[data-trait]').forEach((card) => {
      const id = card.dataset.trait as TraitId;
      card.addEventListener('mouseenter', () => {
        this.hoveredTrait = id;
        this.updateTooltipOnly();
      });
      card.addEventListener('click', () => {
        this.hoveredTrait = id;
        this.actions.onToggleTrait(id);
      });
    });
  }

  private updateTooltipOnly(): void {
    if (!this.state || this.state.phase !== 'lab') return;
    const strip = this.labDockEl.querySelector('.tooltip-strip');
    if (!strip || !this.hoveredTrait) return;
    const t = TRAIT_MAP[this.hoveredTrait];
    strip.innerHTML = `
      <span><span class="tooltip-strong">${t.name} (${t.cost}⚡):</span> ${t.summary}</span>
      <span><span class="tooltip-good">✓ ${t.strengthNote}</span> &nbsp;|&nbsp; <span class="tooltip-bad">✕ ${t.weaknessNote}</span></span>
    `;
  }

  private renderExpeditionHud(): void {
    if (!this.state) return;
    const { vitals, biomeId, score } = this.state;
    const biome = BIOMES[biomeId];
    const tempPct = ((vitals.temperature + 100) / 200) * 100;
    const tempStatus =
      vitals.temperature > 55
        ? 'HOT!'
        : vitals.temperature < -55
          ? 'COLD!'
          : 'OPTIMAL';
    const tempWarn = Math.abs(vitals.temperature) > 65 ? 'meter-warn' : '';
    const hydroWarn = vitals.hydration < 28 ? 'meter-warn' : '';
    const energyWarn = vitals.isSlowed ? 'meter-warn' : '';
    const energyColor = vitals.isSlowed ? '#ef4444' : '#facc15';
    const muted = this.audio.isMuted();

    this.expHudEl.innerHTML = `
      <div class="exp-top-row">
        <div class="meters-grid">
          <div class="meter-box ${tempWarn}">
            <div class="meter-label-row">
              <span>🌡 BODY TEMP</span>
              <span>${tempStatus}</span>
            </div>
            <div class="meter-track temp-track">
              <div class="temp-marker" style="left:${tempPct.toFixed(1)}%"></div>
            </div>
          </div>

          <div class="meter-box ${hydroWarn}">
            <div class="meter-label-row">
              <span>💧 HYDRATION</span>
              <span>${Math.round(vitals.hydration)}%</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill" style="width:${vitals.hydration.toFixed(1)}%;background:#38bdf8;"></div>
            </div>
          </div>

          <div class="meter-box ${energyWarn}">
            <div class="meter-label-row">
              <span>⚡ ENERGY</span>
              <span>${vitals.isSlowed ? 'SLOWED!' : `${Math.round(vitals.energy)}%`}</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill" style="width:${vitals.energy.toFixed(1)}%;background:${energyColor};"></div>
            </div>
          </div>
        </div>

        <div class="progress-box">
          <div class="meter-label-row" style="margin-bottom:2px;">
            <span class="font-display" style="font-size:14px;">${biome.name.toUpperCase()}</span>
            <span>${Math.round(vitals.progress * 100)}% • ${score} PTS</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${(vitals.progress * 100).toFixed(1)}%"></div>
            <span class="disruption-pin" style="left:${Math.round(biome.disruptionAt * 100)}%" title="${biome.disruptionName}">!</span>
          </div>
        </div>

        <button type="button" id="btn-mute-exp" class="lab-btn lab-btn-cream lab-btn-sm pointer-auto" aria-label="Toggle Audio">
          ${muted ? '🔇' : '🔊'}
        </button>
      </div>
    `;

    this.expHudEl.querySelector('#btn-mute-exp')?.addEventListener('click', () => {
      this.actions.onToggleMute();
      this.renderExpeditionHud();
    });
  }

  private renderDisruptionBanner(): void {
    if (!this.disruptionText || this.state?.phase !== 'expedition') {
      this.disruptionEl.classList.add('hidden');
      return;
    }
    this.disruptionEl.classList.remove('hidden');
    this.disruptionEl.textContent = this.disruptionText;
  }

  private renderExpeditionBottom(): void {
    if (!this.state) return;
    const { equippedTraits } = this.state;

    const chipsHtml =
      equippedTraits.length > 0
        ? equippedTraits
            .map((id) => {
              const t = TRAIT_MAP[id];
              return `
                <button type="button" class="shed-chip" data-shed="${t.id}">
                  <img src="${t.spritePath}" alt="${t.shortName}" />
                  <span>${t.shortName}</span>
                  <span class="shed-tag">SHED +${SHED_ENERGY_RECOVERY}⚡</span>
                </button>
              `;
            })
            .join('')
        : `<span style="font-size:12px;color:#cbd5e1;">No traits left to shed</span>`;

    const hint = this.isTouch
      ? 'Drag up/down to grab Energy & Water orbs'
      : 'W/S or ↑/↓ to steer • Click any trait to Emergency Shed';

    this.expBottomEl.innerHTML = `
      <div class="shed-bar pointer-auto">
        <span class="shed-title">EMERGENCY SHED:</span>
        ${chipsHtml}
      </div>
      <div class="controls-hint">${hint}</div>
    `;

    this.expBottomEl.querySelectorAll<HTMLButtonElement>('[data-shed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.actions.onShedTrait(btn.dataset.shed as TraitId);
      });
    });
  }

  private renderResultModal(): void {
    if (!this.lastResult) return;
    const r = this.lastResult;
    const isWin = r.kind !== 'metabolic_crash';

    this.resultModalEl.innerHTML = `
      <div class="result-card">
        <h2 class="result-title ${isWin ? 'win' : 'crash'}">${r.title}</h2>
        <p class="result-body">${r.subtitle}</p>
        <div class="result-notes">
          ${r.notes.map((n) => `<div>• ${n}</div>`).join('')}
          <div style="margin-top:4px;font-weight:700;">
            ${isWin ? `Expedition Bonus: +${r.scoreEarned} PTS • ` : ''}Total Score: ${r.totalScore} PTS
          </div>
        </div>
        <div class="result-actions">
          ${
            r.canAdvance
              ? `<button type="button" id="btn-next-biome" class="lab-btn lab-btn-primary">
                   ${r.kind === 'grand_victory' ? 'PLAY NEXT BIOME →' : 'NEXT BIOME LAB →'}
                 </button>`
              : ''
          }
          <button type="button" id="btn-back-lab" class="lab-btn ${r.canAdvance ? 'lab-btn-cream' : 'lab-btn-amber'}">
            ${r.canAdvance ? 'RE-CUSTOMIZE' : 'BACK TO BIO-DOME LAB'}
          </button>
        </div>
      </div>
    `;

    this.resultModalEl.querySelector('#btn-next-biome')?.addEventListener('click', () => {
      this.actions.onAdvanceBiome();
    });
    this.resultModalEl.querySelector('#btn-back-lab')?.addEventListener('click', () => {
      this.actions.onRetryBiome();
    });
  }
}

import type {
  BarrierType,
  ClimateType,
  MuseumEntry,
  OrganismMode,
  RadicalMutation,
  SimSnapshot,
  ValleySide,
} from '../types';
import { RADICAL_MUTATIONS } from '../sim/evolution';

export interface HudCallbacks {
  onStartGame: () => void;
  onSelectBarrier: (type: BarrierType) => void;
  onBarrierSlider: (strength: number) => void;
  onSelectClimate: (side: ValleySide, climate: ClimateType) => void;
  onToggleOrganism: () => void;
  onToggleSpeed: () => void;
  onTestReconnection: () => void;
  onSelectMutation: (mutationId: string) => void;
  onToggleMute: () => boolean;
}

export class HudController {
  private callbacks: HudCallbacks;

  private titleOverlay: HTMLElement;
  private hudRoot: HTMLElement;
  private btnStart: HTMLButtonElement;

  private millenniaEl: HTMLElement;
  private geneFlowValEl: HTMLElement;
  private geneFlowBarEl: HTMLElement;
  private divergenceValEl: HTMLElement;
  private divergenceBarEl: HTMLElement;

  private badgeBehavioral: HTMLElement;
  private badgeTemporal: HTMLElement;
  private badgeGenetic: HTMLElement;

  private btnOrganism: HTMLButtonElement;
  private btnSpeed: HTMLButtonElement;
  private btnReconnect: HTMLButtonElement;
  private btnArchive: HTMLButtonElement;
  private archiveCountEl: HTMLElement;
  private btnMute: HTMLButtonElement;

  private barrierModeReadout: HTMLElement;
  private barrierButtons: Record<BarrierType, HTMLButtonElement>;
  private sliderBarrier: HTMLInputElement;
  private sliderBarrierVal: HTMLElement;

  private westTraitTag: HTMLElement;
  private eastTraitTag: HTMLElement;
  private climateButtons: HTMLButtonElement[];

  private cladogramCanvas: HTMLCanvasElement;
  private cladogramCtx: CanvasRenderingContext2D | null;
  private cladogramStatus: HTMLElement;

  private eventBanner: HTMLElement;
  private toastTimeout: number | null = null;

  private modalArchive: HTMLElement;
  private archiveGrid: HTMLElement;
  private modalMutation: HTMLElement;
  private speciationSummary: HTMLElement;
  private mutationChoices: HTMLElement;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudRoot = document.getElementById('hud-root')!;
    this.btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;

    this.millenniaEl = document.getElementById('hud-millennia')!;
    this.geneFlowValEl = document.getElementById('hud-geneflow-val')!;
    this.geneFlowBarEl = document.getElementById('hud-geneflow-bar')!;
    this.divergenceValEl = document.getElementById('hud-divergence-val')!;
    this.divergenceBarEl = document.getElementById('hud-divergence-bar')!;

    this.badgeBehavioral = document.getElementById('badge-behavioral')!;
    this.badgeTemporal = document.getElementById('badge-temporal')!;
    this.badgeGenetic = document.getElementById('badge-genetic')!;

    this.btnOrganism = document.getElementById('btn-organism') as HTMLButtonElement;
    this.btnSpeed = document.getElementById('btn-speed') as HTMLButtonElement;
    this.btnReconnect = document.getElementById('btn-reconnect') as HTMLButtonElement;
    this.btnArchive = document.getElementById('btn-archive') as HTMLButtonElement;
    this.archiveCountEl = document.getElementById('archive-count')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.barrierModeReadout = document.getElementById('barrier-mode-readout')!;
    this.barrierButtons = {
      none: document.getElementById('btn-barrier-none') as HTMLButtonElement,
      canyon: document.getElementById('btn-barrier-canyon') as HTMLButtonElement,
      river: document.getElementById('btn-barrier-river') as HTMLButtonElement,
      sympatric: document.getElementById('btn-barrier-sympatric') as HTMLButtonElement,
    };
    this.sliderBarrier = document.getElementById('slider-barrier') as HTMLInputElement;
    this.sliderBarrierVal = document.getElementById('slider-barrier-val')!;

    this.westTraitTag = document.getElementById('west-trait-tag')!;
    this.eastTraitTag = document.getElementById('east-trait-tag')!;
    this.climateButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button[data-side][data-climate]')
    );

    this.cladogramCanvas = document.getElementById('cladogram-canvas') as HTMLCanvasElement;
    this.cladogramCtx = this.cladogramCanvas.getContext('2d');
    this.cladogramStatus = document.getElementById('cladogram-status')!;

    this.eventBanner = document.getElementById('event-banner')!;
    this.modalArchive = document.getElementById('modal-archive')!;
    this.archiveGrid = document.getElementById('archive-grid')!;
    this.modalMutation = document.getElementById('modal-mutation')!;
    this.speciationSummary = document.getElementById('speciation-summary')!;
    this.mutationChoices = document.getElementById('mutation-choices')!;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.callbacks.onStartGame();
    });

    // Also allow tapping anywhere on the title backdrop to start
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.callbacks.onStartGame();
      }
    });

    (['none', 'canyon', 'river', 'sympatric'] as BarrierType[]).forEach((type) => {
      this.barrierButtons[type].addEventListener('click', () => {
        this.callbacks.onSelectBarrier(type);
      });
    });

    this.sliderBarrier.addEventListener('input', () => {
      const val = Number(this.sliderBarrier.value) / 100;
      this.callbacks.onBarrierSlider(val);
    });

    this.climateButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const side = btn.dataset.side as ValleySide;
        const climate = btn.dataset.climate as ClimateType;
        this.callbacks.onSelectClimate(side, climate);
      });
    });

    this.btnOrganism.addEventListener('click', () => {
      this.callbacks.onToggleOrganism();
    });

    this.btnSpeed.addEventListener('click', () => {
      this.callbacks.onToggleSpeed();
    });

    this.btnReconnect.addEventListener('click', () => {
      this.callbacks.onTestReconnection();
    });

    this.btnArchive.addEventListener('click', () => {
      this.modalArchive.classList.remove('hidden');
    });

    document.getElementById('btn-close-archive')!.addEventListener('click', () => {
      this.modalArchive.classList.add('hidden');
    });

    this.modalArchive.addEventListener('click', (e) => {
      if (e.target === this.modalArchive) {
        this.modalArchive.classList.add('hidden');
      }
    });

    document.getElementById('btn-close-mutation')!.addEventListener('click', () => {
      this.modalMutation.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'Audio On';
    });
  }

  public setTitleVisible(visible: boolean): void {
    if (visible) {
      this.titleOverlay.classList.remove('hidden');
      this.hudRoot.classList.add('hidden');
    } else {
      this.titleOverlay.classList.add('hidden');
      this.hudRoot.classList.remove('hidden');
    }
  }

  public showBanner(message: string, tone: 'info' | 'success' | 'warning' = 'info', durationMs = 4200): void {
    this.eventBanner.textContent = message;
    this.eventBanner.className = `event-banner visible ${tone === 'info' ? '' : tone}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.eventBanner.classList.remove('visible');
    }, durationMs);
  }

  public renderArchive(entries: MuseumEntry[]): void {
    this.archiveCountEl.textContent = String(entries.length);
    if (entries.length === 0) {
      this.archiveGrid.innerHTML = `
        <div class="archive-card" style="grid-column: 1 / -1;">
          <div class="species-binomial">No cataloged species yet</div>
          <div class="species-desc">
            Raise a Canyon or River barrier (or activate Song Shift), contrast the West and East climates, wait until Divergence reaches 75%+, then click <strong>Test Reconnection</strong>!
          </div>
        </div>
      `;
      return;
    }

    this.archiveGrid.innerHTML = entries
      .map(
        (e) => `
      <div class="archive-card">
        <div class="species-binomial">${e.westSpeciesName} &amp; ${e.eastSpeciesName}</div>
        <div class="species-meta">${e.millenniaTaken} kyr • ${e.barrierUsed.toUpperCase()} • ${e.dominantIsolation} Isolation</div>
        <div class="species-desc">
          <strong>West:</strong> ${e.westCommonName} (${e.westClimate})<br/>
          <strong>East:</strong> ${e.eastCommonName} (${e.eastClimate})
          ${e.radicalMutationName ? `<br/><strong>Radical Mutation:</strong> ${e.radicalMutationName}` : ''}
          ${e.dominoEffect ? `<br/><strong>Ecosystem Domino:</strong> ${e.dominoEffect}` : ''}
        </div>
      </div>
    `
      )
      .join('');
  }

  public openRadicalMutationModal(entry: MuseumEntry, organism: OrganismMode): void {
    this.speciationSummary.innerHTML = `
      <strong>${entry.westSpeciesName}</strong> (${entry.westCommonName}) and
      <strong>${entry.eastSpeciesName}</strong> (${entry.eastCommonName}) diverged over
      <strong>${entry.millenniaTaken} kyr</strong> via <strong>${entry.dominantIsolation} Isolation</strong>.
      Both have been cataloged in your Museum Archive!
    `;

    const choices: RadicalMutation[] = RADICAL_MUTATIONS.filter((m) => m.organism === organism);
    this.mutationChoices.innerHTML = '';
    choices.forEach((mut) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mutation-card';
      card.innerHTML = `
        <div class="mutation-name">${mut.name}</div>
        <div class="species-desc">${mut.description}</div>
        <div class="mutation-effect">Domino: ${mut.dominoTitle}</div>
      `;
      card.addEventListener('click', () => {
        this.modalMutation.classList.add('hidden');
        this.callbacks.onSelectMutation(mut.id);
      });
      this.mutationChoices.appendChild(card);
    });

    this.modalMutation.classList.remove('hidden');
  }

  public update(snap: SimSnapshot): void {
    this.millenniaEl.textContent = `${Math.floor(snap.millennia)} kyr`;

    const gf = Math.round(snap.geneFlow);
    this.geneFlowValEl.textContent = `${gf}%`;
    this.geneFlowBarEl.style.width = `${gf}%`;

    const div = Math.round(snap.divergence);
    this.divergenceValEl.textContent = `${div}%`;
    this.divergenceBarEl.style.width = `${div}%`;

    this.updateBadge(this.badgeBehavioral, snap.isolation.behavioral);
    this.updateBadge(this.badgeTemporal, snap.isolation.temporal);
    this.updateBadge(this.badgeGenetic, snap.isolation.genetic);

    this.btnOrganism.textContent = snap.organism === 'squirrel' ? 'Squirrels' : 'Cichlids';
    this.btnSpeed.textContent = snap.paused ? 'Paused' : `${snap.timeScale}x`;

    // Reconnection CTA pulse when ready for speciation test
    const ready = !snap.speciated && (snap.divergence >= 75 || snap.isolation.behavioral >= 80 || snap.isolation.temporal >= 80 || snap.isolation.genetic >= 80);
    this.btnReconnect.textContent = snap.reconnecting
      ? 'Testing Contact...'
      : snap.speciated
        ? 'New Valley Split'
        : 'Test Reconnection';
    this.btnReconnect.classList.toggle('ready-pulse', ready);

    // Barrier controls sync
    const modeNames: Record<BarrierType, string> = {
      none: 'Open Valley',
      canyon: 'Tectonic Canyon',
      river: 'River Barrier',
      sympatric: 'Sympatric Song Shift',
    };
    this.barrierModeReadout.textContent = modeNames[snap.barrierType];

    (['none', 'canyon', 'river', 'sympatric'] as BarrierType[]).forEach((t) => {
      const btn = this.barrierButtons[t];
      btn.classList.remove('active', 'river-active', 'alpine-active');
      if (snap.barrierType === t) {
        if (t === 'river') btn.classList.add('river-active');
        else if (t === 'sympatric') btn.classList.add('alpine-active');
        else btn.classList.add('active');
      }
    });

    const pct = Math.round(snap.barrierStrength * 100);
    if (document.activeElement !== this.sliderBarrier) {
      this.sliderBarrier.value = String(pct);
    }
    this.sliderBarrierVal.textContent = `${pct}%`;

    // Climate buttons & trait tags
    this.climateButtons.forEach((btn) => {
      const side = btn.dataset.side as ValleySide;
      const climate = btn.dataset.climate as ClimateType;
      const active = (side === 'west' ? snap.west.climate : snap.east.climate) === climate;
      btn.classList.toggle('active', active && climate !== 'alpine');
      btn.classList.toggle('alpine-active', active && climate === 'alpine');
    });

    this.westTraitTag.textContent = this.formatTraitTag(snap.west.morphAxis, snap.organism);
    this.eastTraitTag.textContent = this.formatTraitTag(snap.east.morphAxis, snap.organism);

    this.cladogramStatus.textContent = snap.speciated
      ? '2 Species'
      : snap.divergence >= 50
        ? 'Diverging'
        : '1 Species';

    this.drawCladogram(snap);
  }

  private formatTraitTag(morphAxis: number, organism: OrganismMode): string {
    if (organism === 'squirrel') {
      if (morphAxis < -0.35) return 'Mesa Tuft-Ear';
      if (morphAxis > 0.35) return 'Alpine Plume-Tail';
      return 'Ancestral Valley';
    } else {
      if (morphAxis < -0.35) return 'Crimson Shallow';
      if (morphAxis > 0.35) return 'Cobalt Deep';
      return 'Ancestral Basin';
    }
  }

  private updateBadge(el: HTMLElement, value: number): void {
    const pct = Math.round(value);
    const pctSpan = el.querySelector('.iso-pct');
    if (pctSpan) pctSpan.textContent = `${pct}%`;
    el.classList.toggle('complete', pct >= 80);
    el.classList.toggle('active', pct >= 35 && pct < 80);
  }

  private drawCladogram(snap: SimSnapshot): void {
    const ctx = this.cladogramCtx;
    if (!ctx) return;
    const w = this.cladogramCanvas.width;
    const h = this.cladogramCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle time gridlines
    ctx.strokeStyle = 'rgba(235, 206, 158, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 55) {
      ctx.beginPath();
      ctx.moveTo(x, 4);
      ctx.lineTo(x, h - 4);
      ctx.stroke();
    }

    const history = snap.lineageHistory;
    if (history.length === 0) return;

    const midY = h * 0.5;
    const maxSpread = h * 0.36;
    const padX = 14;
    const usableW = w - padX * 2;

    // Draw West (upper amber branch) and East (lower teal branch)
    const drawBranch = (dir: -1 | 1, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      history.forEach((pt, idx) => {
        const x = padX + (history.length === 1 ? 0 : (idx / (history.length - 1)) * usableW);
        const spread = (pt.divergence / 100) * maxSpread;
        const y = midY + dir * spread;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // End node dot
      const last = history[history.length - 1];
      const lx = padX + (history.length === 1 ? 0 : usableW);
      const ly = midY + dir * ((last.divergence / 100) * maxSpread);
      ctx.fillStyle = snap.speciated ? '#7ef2b2' : color;
      ctx.beginPath();
      ctx.arc(lx, ly, snap.speciated ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    };

    drawBranch(-1, '#f0a848');
    drawBranch(1, '#58d9c7');

    // Subtle gene-flow rungs when gene flow is active
    if (snap.geneFlow > 25 && !snap.speciated && history.length > 2) {
      ctx.strokeStyle = 'rgba(242, 209, 121, 0.35)';
      ctx.lineWidth = 1;
      for (let i = 1; i < history.length; i += Math.max(1, Math.floor(history.length / 6))) {
        const pt = history[i];
        if (pt.geneFlow < 25) continue;
        const x = padX + (i / (history.length - 1)) * usableW;
        const spread = (pt.divergence / 100) * maxSpread;
        ctx.beginPath();
        ctx.moveTo(x, midY - spread);
        ctx.lineTo(x, midY + spread);
        ctx.stroke();
      }
    }
  }
}

import { ANTIBIOTIC_ORDER, ANTIBIOTICS, STRAINS } from './config';
import type { ClinicSimulation } from './simulation';
import type { AntibioticId, GameStateSnapshot, PatientPlate } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onSelectPlate: (slotIndex: number) => void;
  onApplyDrug: (drugId: AntibioticId) => void;
  onStopDrug: () => void;
  onUvPurge: () => void;
  onToggleMute: () => void;
}

export class HudController {
  private sim: ClinicSimulation;
  private cb: HudCallbacks;

  private titleOverlay: HTMLElement;
  private gameoverOverlay: HTMLElement;
  private gameplayHud: HTMLElement;

  private elShift: HTMLElement;
  private elCured: HTMLElement;
  private elScore: HTMLElement;
  private elOutbreakFill: HTMLElement;
  private elOutbreakPct: HTMLElement;
  private elMuteBtn: HTMLButtonElement;
  private elEventBanner: HTMLElement;
  private elEventTitle: HTMLElement;
  private elEventDetail: HTMLElement;

  private elDishHeader: HTMLElement;
  private elAlertBar: HTMLElement;
  private elTitleBest: HTMLElement;

  private plateCards: HTMLButtonElement[] = [];
  private drugButtons = new Map<AntibioticId, HTMLButtonElement>();
  private elStopBtn: HTMLButtonElement;
  private elUvBtn: HTMLButtonElement;
  private elCourseInfo: HTMLElement;

  private elGoReason: HTMLElement;
  private elGoScore: HTMLElement;
  private elGoBest: HTMLElement;
  private elGoCured: HTMLElement;
  private elGoShift: HTMLElement;
  private elGoCompleted: HTMLElement;
  private elGoAborted: HTMLElement;
  private elGoRotations: HTMLElement;

  private lastScreen: string = '';

  constructor(sim: ClinicSimulation, cb: HudCallbacks) {
    this.sim = sim;
    this.cb = cb;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.gameoverOverlay = document.getElementById('gameover-overlay')!;
    this.gameplayHud = document.getElementById('gameplay-hud')!;

    this.elShift = document.getElementById('hud-shift')!;
    this.elCured = document.getElementById('hud-cured')!;
    this.elScore = document.getElementById('hud-score')!;
    this.elOutbreakFill = document.getElementById('outbreak-fill')!;
    this.elOutbreakPct = document.getElementById('outbreak-pct')!;
    this.elMuteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elEventBanner = document.getElementById('event-banner')!;
    this.elEventTitle = document.getElementById('event-title')!;
    this.elEventDetail = document.getElementById('event-detail')!;

    this.elDishHeader = document.getElementById('dish-header')!;
    this.elAlertBar = document.getElementById('alert-bar')!;
    this.elTitleBest = document.getElementById('title-best')!;

    this.elStopBtn = document.getElementById('btn-stop') as HTMLButtonElement;
    this.elUvBtn = document.getElementById('btn-uv') as HTMLButtonElement;
    this.elCourseInfo = document.getElementById('course-info')!;

    this.elGoReason = document.getElementById('go-reason')!;
    this.elGoScore = document.getElementById('go-score')!;
    this.elGoBest = document.getElementById('go-best')!;
    this.elGoCured = document.getElementById('go-cured')!;
    this.elGoShift = document.getElementById('go-shift')!;
    this.elGoCompleted = document.getElementById('go-completed')!;
    this.elGoAborted = document.getElementById('go-aborted')!;
    this.elGoRotations = document.getElementById('go-rotations')!;

    this.bindStaticControls();
    this.buildWardCards();
    this.buildDrugButtons();
  }

  private bindStaticControls(): void {
    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', () => this.cb.onStart());

    const restartBtn = document.getElementById('btn-restart')!;
    restartBtn.addEventListener('click', () => this.cb.onRestart());

    this.elMuteBtn.addEventListener('click', () => this.cb.onToggleMute());
    this.elStopBtn.addEventListener('click', () => this.cb.onStopDrug());
    this.elUvBtn.addEventListener('click', () => this.cb.onUvPurge());
  }

  private buildWardCards(): void {
    const rail = document.getElementById('ward-rail')!;
    rail.innerHTML = '';
    this.plateCards = [];

    for (let i = 0; i < 3; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ward-card';
      btn.dataset.slot = String(i);
      btn.innerHTML = `
        <div class="wc-top">
          <span class="wc-label">BED ${String.fromCharCode(65 + i)}</span>
          <span class="wc-strain">α</span>
        </div>
        <div class="wc-bars">
          <div class="wc-bar-sens" style="width:70%"></div>
          <div class="wc-bar-res" style="width:15%"></div>
        </div>
        <div class="wc-meta">
          <span class="wc-counts">0G / 0R</span>
          <span class="wc-tag">IDLE</span>
        </div>
        <div class="wc-course-track"><div class="wc-course-fill"></div></div>
      `;
      btn.addEventListener('click', () => this.cb.onSelectPlate(i));
      rail.appendChild(btn);
      this.plateCards.push(btn);
    }
  }

  private buildDrugButtons(): void {
    const container = document.getElementById('drug-list')!;
    container.innerHTML = '';
    this.drugButtons.clear();

    const hotkeys: Record<AntibioticId, string> = {
      penicillin: 'Q',
      macrolide: 'W',
      fluoroquin: 'E',
      broad: 'R',
    };

    for (const id of ANTIBIOTIC_ORDER) {
      const info = ANTIBIOTICS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `drug-btn ${info.broadSpectrum ? 'drug-broad' : ''}`;
      btn.style.setProperty('--accent', info.accentHex);
      btn.innerHTML = `
        <div class="db-top">
          <span class="db-name">${info.name}</span>
          <span class="db-badge">${info.targetLabel}</span>
        </div>
        <div class="db-sub">
          <span class="db-res">Resist: 0%</span>
          <span class="db-key">[${hotkeys[id]}]</span>
        </div>
      `;
      btn.title = info.description;
      btn.addEventListener('click', () => this.cb.onApplyDrug(id));
      container.appendChild(btn);
      this.drugButtons.set(id, btn);
    }
  }

  public setMutedVisual(muted: boolean): void {
    this.elMuteBtn.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
    this.elMuteBtn.classList.toggle('muted', muted);
  }

  public render(snap: GameStateSnapshot): void {
    if (snap.screen !== this.lastScreen) {
      this.lastScreen = snap.screen;
      this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
      this.gameoverOverlay.classList.toggle('hidden', snap.screen !== 'gameover');
      this.gameplayHud.classList.toggle('hidden', snap.screen !== 'playing');
    }

    if (snap.screen === 'title') {
      if (snap.highScore > 0) {
        this.elTitleBest.textContent = `BEST SCORE: ${snap.highScore}`;
        this.elTitleBest.classList.remove('hidden');
      } else {
        this.elTitleBest.classList.add('hidden');
      }
      return;
    }

    if (snap.screen === 'gameover') {
      this.elGoReason.textContent = snap.lockdownReason;
      this.elGoScore.textContent = String(snap.score);
      this.elGoBest.textContent = String(snap.highScore);
      this.elGoCured.textContent = String(snap.curedCount);
      this.elGoShift.textContent = String(snap.shift);
      this.elGoCompleted.textContent = String(snap.stats.coursesCompleted);
      this.elGoAborted.textContent = String(snap.stats.coursesAborted);
      this.elGoRotations.textContent = String(snap.stats.rotationsUsed);
      return;
    }

    // Top telemetry
    this.elShift.textContent = `SHIFT ${snap.shift}`;
    this.elCured.textContent = String(snap.curedCount);
    this.elScore.textContent = String(snap.score);

    const outbreak = Math.min(100, Math.max(0, Math.round(snap.outbreakMeter)));
    this.elOutbreakFill.style.width = `${outbreak}%`;
    this.elOutbreakPct.textContent = `${outbreak}%`;
    this.elOutbreakFill.classList.toggle('danger', outbreak >= 70);
    this.elOutbreakFill.classList.toggle('warn', outbreak >= 40 && outbreak < 70);

    // Clinic event banner
    if (snap.activeEvent.type !== 'none') {
      this.elEventBanner.classList.remove('hidden');
      this.elEventTitle.textContent = `${snap.activeEvent.title} (${Math.ceil(snap.activeEvent.timer)}s)`;
      this.elEventDetail.textContent = snap.activeEvent.detail;
    } else {
      this.elEventBanner.classList.add('hidden');
    }

    // Ward cards
    snap.plates.forEach((plate, idx) => {
      const card = this.plateCards[idx];
      if (!card) return;
      this.updatePlateCard(card, plate, idx === snap.activeSlot);
    });

    // Active plate header & console
    const activePlate = snap.plates[snap.activeSlot];
    if (activePlate) {
      const counts = this.sim.getPlateCounts(activePlate);
      const strain = STRAINS[activePlate.strain];
      this.elDishHeader.innerHTML = `
        <span class="dh-bed">${activePlate.label}</span>
        <span class="dh-sep">·</span>
        <span class="dh-strain" style="color:${strain.accentHex}">${strain.name}</span>
        <span class="dh-sep">·</span>
        <span class="dh-sens">${counts.sensitive} Sensitive</span>
        <span class="dh-res">${counts.resistant + counts.mutating} Resistant</span>
      `;

      // Update course info & Stop button
      if (activePlate.course) {
        const pct = Math.round(activePlate.course.progress * 100);
        const drug = ANTIBIOTICS[activePlate.course.drugId];
        this.elCourseInfo.textContent = `Active: ${drug.shortName} (${pct}%) — Finish 100%!`;
        this.elCourseInfo.className = 'course-info active';
        this.elStopBtn.disabled = false;
        this.elStopBtn.textContent =
          pct >= 10 && pct < 94 ? 'ABORT COURSE (RISK!)' : 'STOP COURSE';
      } else {
        this.elCourseInfo.textContent = activePlate.statusBanner;
        this.elCourseInfo.className = `course-info tone-${activePlate.statusTone}`;
        this.elStopBtn.disabled = true;
        this.elStopBtn.textContent = 'NO ACTIVE COURSE';
      }

      // Update drug buttons
      for (const id of ANTIBIOTIC_ORDER) {
        const btn = this.drugButtons.get(id)!;
        const info = ANTIBIOTICS[id];
        const isShortage =
          snap.activeEvent.type === 'supply_shortage' &&
          snap.activeEvent.affectedDrug === id;
        const isMatched = !info.broadSpectrum && info.targetStrain === activePlate.strain;
        const isRunning = activePlate.course?.drugId === id;
        const resPct = Math.round(activePlate.resistanceByDrug[id] * 100);

        btn.disabled = isShortage || activePlate.curedTimer > 0;
        btn.classList.toggle('matched', isMatched && !isShortage);
        btn.classList.toggle('running', isRunning);
        btn.classList.toggle('shortage', isShortage);

        const badge = btn.querySelector('.db-badge')!;
        if (isShortage) {
          badge.textContent = 'OUT OF STOCK';
        } else if (isRunning) {
          badge.textContent = 'DOSING';
        } else if (isMatched) {
          badge.textContent = `MATCH ${STRAINS[activePlate.strain].code}`;
        } else {
          badge.textContent = info.targetLabel;
        }

        const resEl = btn.querySelector('.db-res')!;
        resEl.textContent = resPct > 0 ? `Resist: ${resPct}%` : 'Resist: 0%';
        resEl.classList.toggle('high-res', resPct >= 40);
      }
    }

    // UV Purge button
    if (snap.uvCooldown > 0) {
      this.elUvBtn.disabled = true;
      this.elUvBtn.textContent = `UV PURGE (${Math.ceil(snap.uvCooldown)}s)`;
    } else {
      this.elUvBtn.disabled = false;
      this.elUvBtn.textContent = 'UV PURGE [SPACE]';
    }

    // Bottom clinical alert bar
    this.elAlertBar.textContent = snap.alertText;
    this.elAlertBar.className = `alert-bar tone-${snap.alertTone}`;
  }

  private updatePlateCard(
    card: HTMLButtonElement,
    plate: PatientPlate,
    isActive: boolean
  ): void {
    const counts = this.sim.getPlateCounts(plate);
    const total = Math.max(1, counts.sensitive + counts.mutating + counts.resistant);
    const sensPct = Math.round((counts.sensitive / total) * 100);
    const resPct = Math.round(((counts.resistant + counts.mutating) / total) * 100);
    const strain = STRAINS[plate.strain];

    card.classList.toggle('active', isActive);
    card.classList.toggle('vip', plate.isVip);
    card.classList.toggle(
      'danger',
      plate.releaseSurgeTimer > 0 ||
        plate.mutationSurgeTimer > 0 ||
        counts.resistant >= 8
    );
    card.classList.toggle('cured', plate.curedTimer > 0);

    card.querySelector('.wc-label')!.textContent = plate.label;
    const strainEl = card.querySelector('.wc-strain') as HTMLElement;
    strainEl.textContent = strain.name;
    strainEl.style.color = strain.accentHex;

    (card.querySelector('.wc-bar-sens') as HTMLElement).style.width = `${
      counts.sensitive === 0 ? 0 : sensPct
    }%`;
    (card.querySelector('.wc-bar-res') as HTMLElement).style.width = `${
      counts.resistant + counts.mutating === 0 ? 0 : resPct
    }%`;

    card.querySelector('.wc-counts')!.textContent =
      `${counts.sensitive}G · ${counts.resistant + counts.mutating}R`;

    const tagEl = card.querySelector('.wc-tag')!;
    if (plate.curedTimer > 0) {
      tagEl.textContent = 'CURED';
    } else if (plate.mutationSurgeTimer > 0) {
      tagEl.textContent = 'SURGE!';
    } else if (plate.releaseSurgeTimer > 0) {
      tagEl.textContent = 'REBOUND!';
    } else if (plate.course) {
      tagEl.textContent = `${Math.round(plate.course.progress * 100)}%`;
    } else {
      tagEl.textContent = 'IDLE';
    }

    const courseFill = card.querySelector('.wc-course-fill') as HTMLElement;
    if (plate.course) {
      courseFill.style.width = `${Math.round(plate.course.progress * 100)}%`;
      courseFill.style.background = ANTIBIOTICS[plate.course.drugId].accentHex;
    } else {
      courseFill.style.width = '0%';
    }
  }
}

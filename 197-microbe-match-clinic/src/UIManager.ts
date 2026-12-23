import { ClinicAudio } from './audio';
import { ClinicEngine } from './ClinicEngine';
import { MicroscopeScene } from './MicroscopeScene';
import { UPGRADE_DEFS } from './pathogens';
import { ClinicEventFeedback, GameStateSnapshot, PatientRecord } from './types';

export class UIManager {
  private engine: ClinicEngine;
  private audio: ClinicAudio;
  private scene: MicroscopeScene;

  private hudShift = document.getElementById('hud-shift')!;
  private hudShiftProg = document.getElementById('hud-shift-prog')!;
  private hudFunds = document.getElementById('hud-funds')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudRepVal = document.getElementById('hud-rep-val')!;
  private hudRepBar = document.getElementById('hud-rep-bar')!;
  private hudResVal = document.getElementById('hud-res-val')!;
  private hudResBar = document.getElementById('hud-res-bar')!;
  private hudQueueCount = document.getElementById('hud-queue-count')!;
  private hudCombo = document.getElementById('hud-combo')!;

  private auditBanner = document.getElementById('audit-banner')!;
  private auditDetail = document.getElementById('audit-detail')!;
  private triageList = document.getElementById('triage-list')!;
  private queueHint = document.getElementById('queue-hint')!;
  private scopeStatusText = document.getElementById('scope-status-text')!;
  private aiScannerPill = document.getElementById('ai-scanner-pill')!;
  private feedbackToast = document.getElementById('feedback-toast')!;

  private stockAb = document.getElementById('stock-ab')!;
  private stockVa = document.getElementById('stock-va')!;
  private stockVb = document.getElementById('stock-vb')!;
  private btnTxAb = document.getElementById('tx-antibiotic') as HTMLButtonElement;
  private btnTxVa = document.getElementById('tx-vaccine-a') as HTMLButtonElement;
  private btnTxVb = document.getElementById('tx-vaccine-b') as HTMLButtonElement;
  private btnTxAv = document.getElementById('tx-antiviral') as HTMLButtonElement;

  private btnRestockAb = document.getElementById('btn-restock-ab') as HTMLButtonElement;
  private btnCentrifuge = document.getElementById('btn-centrifuge') as HTMLButtonElement;
  private centrifugeLabel = document.getElementById('centrifuge-label')!;
  private centrifugeSub = document.getElementById('centrifuge-sub')!;
  private centrifugeBar = document.getElementById('centrifuge-bar')!;

  private btnUpgrades = document.getElementById('btn-upgrades') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private titleOverlay = document.getElementById('title-overlay')!;
  private shiftOverlay = document.getElementById('shift-overlay')!;
  private upgradeOverlay = document.getElementById('upgrade-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;

  private dragGhost = document.getElementById('drag-slide-ghost')!;
  private draggingPatientId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  private toastTimeout: number | null = null;
  private lastQueueSignature = '';

  constructor(engine: ClinicEngine, audio: ClinicAudio, scene: MicroscopeScene) {
    this.engine = engine;
    this.audio = audio;
    this.scene = scene;

    // Device-aware copy
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.queueHint.textContent = 'Tap or drag a slide to inspect under microscope';
    }

    this.bindControls();
    this.bindEngineEvents();
    this.renderState(this.engine.getSnapshot(), this.engine.patients);
  }

  private bindControls(): void {
    const startBtn = document.getElementById('btn-start')!;
    startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.engine.startNewGame();
    });

    // Allow tapping anywhere on title backdrop to start immediately
    this.titleOverlay.addEventListener('click', () => {
      if (this.engine.screen === 'title') {
        this.engine.startNewGame();
      }
    });

    document.getElementById('btn-next-shift')!.addEventListener('click', () => {
      this.engine.startNextShift();
    });

    document.getElementById('btn-restart')!.addEventListener('click', () => {
      this.engine.startNewGame();
    });

    this.btnTxAb.addEventListener('click', () => this.engine.prescribe('antibiotic'));
    this.btnTxVa.addEventListener('click', () => this.engine.prescribe('vaccine_a'));
    this.btnTxVb.addEventListener('click', () => this.engine.prescribe('vaccine_b'));
    this.btnTxAv.addEventListener('click', () => this.engine.prescribe('antiviral'));

    this.btnRestockAb.addEventListener('click', () => this.engine.restockAntibiotics());
    this.btnCentrifuge.addEventListener('click', () => this.engine.startCentrifuge());

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
    });

    this.btnUpgrades.addEventListener('click', () => {
      if (this.engine.screen !== 'playing') return;
      this.audio.uiClick();
      this.engine.paused = true;
      this.renderUpgradeGrid(document.getElementById('drawer-upgrade-grid')!);
      document.getElementById('drawer-funds')!.textContent = `$${this.engine.funds}`;
      this.upgradeOverlay.classList.add('visible');
    });

    document.getElementById('btn-close-upgrades')!.addEventListener('click', () => {
      this.audio.uiClick();
      this.upgradeOverlay.classList.remove('visible');
      this.engine.paused = false;
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.engine.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.engine.startNewGame();
        return;
      }
      if (this.engine.screen === 'shift_summary' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.engine.startNextShift();
        return;
      }
      if (this.engine.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.engine.startNewGame();
        return;
      }
      if (this.engine.screen !== 'playing' || this.engine.paused) return;
      if (e.key === '1') this.engine.prescribe('antibiotic');
      else if (e.key === '2') this.engine.prescribe('vaccine_a');
      else if (e.key === '3') this.engine.prescribe('vaccine_b');
      else if (e.key === '4') this.engine.prescribe('antiviral');
      else if (e.key.toLowerCase() === 'r') this.engine.restockAntibiotics();
      else if (e.key.toLowerCase() === 'c') this.engine.startCentrifuge();
    });

    // Global pointer tracking for drag-and-drop sample slides
    window.addEventListener('pointermove', (e) => {
      if (this.draggingPatientId === null) return;
      const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
      if (dist > 8) {
        this.dragMoved = true;
        this.dragGhost.style.display = 'block';
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        this.scene.setDropHover(this.scene.isPointOverStage(e.clientX, e.clientY));
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (this.draggingPatientId === null) return;
      const pid = this.draggingPatientId;
      const moved = this.dragMoved;
      this.draggingPatientId = null;
      this.dragMoved = false;
      this.dragGhost.style.display = 'none';
      this.scene.setDropHover(false);

      if (!moved || this.scene.isPointOverStage(e.clientX, e.clientY)) {
        this.engine.selectPatient(pid);
      }
    });
  }

  private bindEngineEvents(): void {
    this.engine.on('stateChanged', (snap, patients) => {
      this.renderState(snap, patients);
    });

    this.engine.on('patientLoaded', (patient) => {
      if (!patient) {
        this.scopeStatusText.textContent = 'OPTICAL STAGE • LOAD A PATIENT SLIDE';
        this.aiScannerPill.classList.remove('visible');
        return;
      }
      const cycleHint =
        patient.pathogen.kind === 'virus'
          ? patient.pathogen.cycle === 'lytic'
            ? ' • ACTIVE BURST'
            : ' • DORMANT RING'
          : ' • CELLULAR SAMPLE';
      this.scopeStatusText.textContent = `SLIDE: ${patient.name.toUpperCase()}${cycleHint}`;
      if (this.engine.upgrades.scanner === 0) {
        this.aiScannerPill.classList.remove('visible');
      } else if (this.engine.upgrades.scanner === 1) {
        this.aiScannerPill.textContent = 'AI SCANNER: Analyzing cellular markers...';
        this.aiScannerPill.classList.add('visible');
      }
    });

    this.engine.on('scannerReady', (patient) => {
      this.aiScannerPill.textContent = `AI SCAN: ${patient.pathogen.markerSummary}`;
      this.aiScannerPill.classList.add('visible');
    });

    this.engine.on('feedback', (fb) => {
      this.showFeedback(fb);
    });
  }

  private showFeedback(fb: ClinicEventFeedback): void {
    this.feedbackToast.textContent = fb.text;
    this.feedbackToast.className = `visible ${fb.tone}`;
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.feedbackToast.classList.remove('visible');
    }, 3400);
  }

  private renderState(snap: GameStateSnapshot, patients: PatientRecord[]): void {
    this.hudShift.textContent = String(snap.shift);
    this.hudShiftProg.textContent = `${snap.shiftCured}/${snap.shiftTarget}`;
    this.hudFunds.textContent = `$${snap.funds}`;
    this.hudScore.textContent = String(snap.score);

    this.hudRepVal.textContent = `${snap.reputation}%`;
    this.hudRepBar.style.width = `${snap.reputation}%`;
    const repColor =
      snap.reputation > 60 ? 'var(--emerald)' : snap.reputation > 30 ? 'var(--amber)' : 'var(--crimson)';
    this.hudRepBar.style.background = repColor;
    this.hudRepVal.style.color = repColor;

    this.hudResVal.textContent = `${snap.resistance}%`;
    this.hudResBar.style.width = `${snap.resistance}%`;
    const resColor =
      snap.resistance < 40 ? 'var(--cyan)' : snap.resistance < 70 ? 'var(--amber)' : 'var(--crimson)';
    this.hudResVal.style.color = resColor;
    this.hudResBar.style.background = resColor;

    this.hudQueueCount.textContent = `${snap.queueCount} / ${snap.maxQueue}`;
    this.hudQueueCount.className = snap.queueCount >= 5 ? 'panel-badge danger' : 'panel-badge';
    this.hudCombo.textContent = `Combo x${Math.max(1, snap.combo)}`;

    // Audit banner
    if (snap.auditActive) {
      this.auditBanner.classList.add('visible');
      this.auditDetail.textContent = `Cure ${snap.auditCleanNeeded} patient${
        snap.auditCleanNeeded === 1 ? '' : 's'
      } cleanly to clear audit!`;
    } else {
      this.auditBanner.classList.remove('visible');
    }

    // Highlight upgrade button if player can afford any upgrade
    const canAffordUpgrade = UPGRADE_DEFS.some(
      (u) => snap.upgrades[u.id] < 2 && snap.funds >= u.costs[snap.upgrades[u.id]]
    );
    this.btnUpgrades.classList.toggle('highlight', canAffordUpgrade);

    // Stocks & Treatment buttons
    const hasSlide = snap.activePatientId !== null && snap.screen === 'playing';
    this.stockAb.textContent = String(snap.stocks.antibiotic);
    this.stockAb.classList.toggle('low', snap.stocks.antibiotic <= 1);
    this.stockVa.textContent = String(snap.stocks.vaccine_a);
    this.stockVa.classList.toggle('low', snap.stocks.vaccine_a <= 1);
    this.stockVb.textContent = String(snap.stocks.vaccine_b);
    this.stockVb.classList.toggle('low', snap.stocks.vaccine_b <= 1);

    this.btnTxAb.disabled = !hasSlide || snap.stocks.antibiotic <= 0;
    this.btnTxVa.disabled = !hasSlide || snap.stocks.vaccine_a <= 0;
    this.btnTxVb.disabled = !hasSlide || snap.stocks.vaccine_b <= 0;
    this.btnTxAv.disabled = !hasSlide;

    this.btnRestockAb.disabled = snap.screen !== 'playing' || snap.funds < 15;
    this.btnCentrifuge.disabled = snap.screen !== 'playing' || snap.centrifugeRunning;

    const yieldAmt = snap.upgrades.centrifuge === 0 ? 2 : snap.upgrades.centrifuge === 1 ? 3 : 5;
    this.centrifugeLabel.textContent = snap.centrifugeRunning ? 'Spinning...' : 'Spin Centrifuge';
    this.centrifugeSub.textContent = `+${yieldAmt} △ / +${yieldAmt} ◇`;
    this.centrifugeBar.style.width = `${Math.round(snap.centrifugeProgress * 100)}%`;

    // Render waiting room triage cards efficiently
    this.renderTriageQueue(patients, snap.activePatientId);

    // Overlays
    const hudRoot = document.getElementById('hud-root');
    if (hudRoot) {
      hudRoot.classList.toggle('hidden', snap.screen === 'title');
    }
    this.titleOverlay.classList.toggle('visible', snap.screen === 'title');
    this.shiftOverlay.classList.toggle('visible', snap.screen === 'shift_summary');
    this.gameoverOverlay.classList.toggle('visible', snap.screen === 'gameover');

    if (snap.screen === 'shift_summary') {
      const acc = snap.totalAttempts > 0 ? Math.round((snap.correctAttempts / snap.totalAttempts) * 100) : 100;
      document.getElementById('shift-heading')!.textContent = `Shift ${snap.shift} Cleared!`;
      document.getElementById('sum-cured')!.textContent = String(snap.shiftCured);
      document.getElementById('sum-acc')!.textContent = `${acc}%`;
      document.getElementById('sum-funds')!.textContent = `$${snap.funds}`;
      document.getElementById('sum-res')!.textContent = `${snap.resistance}%`;
      this.renderUpgradeGrid(document.getElementById('shift-upgrade-grid')!);
    }

    if (snap.screen === 'gameover') {
      const acc = snap.totalAttempts > 0 ? Math.round((snap.correctAttempts / snap.totalAttempts) * 100) : 0;
      document.getElementById('go-reason')!.textContent = snap.gameOverReason || 'Clinic Shutdown';
      document.getElementById('go-detail')!.textContent = snap.gameOverDetail || '';
      document.getElementById('go-score')!.textContent = String(snap.score);
      document.getElementById('go-best')!.textContent = String(snap.bestScore);
      document.getElementById('go-cured')!.textContent = String(snap.totalCured);
      document.getElementById('go-acc')!.textContent = `${acc}%`;
    }
  }

  private renderTriageQueue(patients: PatientRecord[], activeId: number | null): void {
    const sig = patients.map((p) => `${p.id}:${p.id === activeId ? 1 : 0}`).join('|');
    if (sig !== this.lastQueueSignature) {
      this.lastQueueSignature = sig;
      this.triageList.innerHTML = '';

      for (const p of patients) {
        const card = document.createElement('div');
        card.className = `patient-card${p.id === activeId ? ' active' : ''}`;
        card.dataset.pid = String(p.id);

        const top = document.createElement('div');
        top.className = 'p-top';

        const nameEl = document.createElement('div');
        nameEl.className = 'p-name';
        nameEl.textContent = p.name;

        const slideChip = document.createElement('div');
        slideChip.className = 'slide-chip';
        slideChip.textContent = p.id === activeId ? 'ON STAGE' : 'SLIDE ↗';

        top.appendChild(nameEl);
        top.appendChild(slideChip);

        const symWrap = document.createElement('div');
        symWrap.className = 'p-symptoms';
        for (const sym of p.symptoms) {
          const tag = document.createElement('span');
          tag.className = 'symptom-tag';
          tag.textContent = sym;
          symWrap.appendChild(tag);
        }

        const track = document.createElement('div');
        track.className = 'patience-track';
        const fill = document.createElement('div');
        fill.className = 'patience-fill';
        fill.id = `pbar-${p.id}`;
        track.appendChild(fill);

        card.appendChild(top);
        card.appendChild(symWrap);
        card.appendChild(track);

        card.addEventListener('pointerdown', (e) => {
          this.audio.unlock();
          this.draggingPatientId = p.id;
          this.dragStartX = e.clientX;
          this.dragStartY = e.clientY;
          this.dragMoved = false;
          this.dragGhost.textContent = `SLIDE: ${p.name}`;
        });

        this.triageList.appendChild(card);
      }
    }

    // Update smooth patience bars without rebuilding DOM
    for (const p of patients) {
      const fill = document.getElementById(`pbar-${p.id}`);
      if (!fill) continue;
      const pct = Math.max(0, Math.min(100, (p.patience / p.maxPatience) * 100));
      fill.style.width = `${pct}%`;
      fill.style.background =
        pct > 50 ? 'var(--emerald)' : pct > 25 ? 'var(--amber)' : 'var(--crimson)';
      const card = fill.closest('.patient-card');
      if (card) {
        card.classList.toggle('urgent', pct <= 25);
      }
    }
  }

  private renderUpgradeGrid(container: HTMLElement): void {
    container.innerHTML = '';
    for (const def of UPGRADE_DEFS) {
      const lv = this.engine.upgrades[def.id];
      const maxed = lv >= 2;
      const cost = maxed ? 0 : def.costs[lv];

      const card = document.createElement('div');
      card.className = 'upgrade-card';

      const top = document.createElement('div');
      const h4 = document.createElement('h4');
      h4.textContent = def.title;
      const lvEl = document.createElement('div');
      lvEl.className = 'upgrade-lv';
      lvEl.textContent = maxed ? 'LEVEL MAX' : `LEVEL ${lv} / 2`;
      const desc = document.createElement('p');
      desc.textContent = def.descriptions[lv];
      top.appendChild(h4);
      top.appendChild(lvEl);
      top.appendChild(desc);

      const btn = document.createElement('button');
      btn.className = 'buy-btn';
      btn.type = 'button';
      btn.textContent = maxed ? 'Installed' : `Upgrade ($${cost})`;
      btn.disabled = maxed || this.engine.funds < cost;
      btn.addEventListener('click', () => {
        if (this.engine.buyUpgrade(def.id)) {
          const drawerFunds = document.getElementById('drawer-funds');
          if (drawerFunds) drawerFunds.textContent = `$${this.engine.funds}`;
          this.renderUpgradeGrid(container);
        }
      });

      card.appendChild(top);
      card.appendChild(btn);
      container.appendChild(card);
    }
  }
}

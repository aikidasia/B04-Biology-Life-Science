import EventEmitter from 'eventemitter3';
import {
  GameStateSnapshot,
  GeneId,
  OrganProtocol,
  ReagentState,
  TelemetryEntry,
} from '../types';
import { UNIVERSAL_GENES } from '../data/protocols';
import { BiotechAudio } from '../audio/BiotechAudio';

interface HudSyncPayload {
  snapshot: GameStateSnapshot;
  protocol: OrganProtocol;
  reagents: ReagentState[];
  telemetry: TelemetryEntry[];
}

interface HudTickPayload {
  reagents: ReagentState[];
  powerSurgeActive: boolean;
  powerSurgeFraction: number;
}

export class StudioHUD {
  private bus: EventEmitter;
  private audio: BiotechAudio;
  private currentReagentIds: string[] = [];

  // DOM references
  private topBar = document.getElementById('top-bar')!;
  private middleRow = document.getElementById('middle-row')!;
  private bottomBar = document.getElementById('bottom-bar')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private resultOverlay = document.getElementById('result-overlay')!;
  private surgeBanner = document.getElementById('surge-banner')!;
  private surgeFill = document.getElementById('surge-fill')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnResynth = document.getElementById('btn-resynth') as HTMLButtonElement;
  private btnCalibrate = document.getElementById('btn-calibrate') as HTMLButtonElement;
  private btnResultPrimary = document.getElementById('btn-result-primary') as HTMLButtonElement;
  private btnResultSecondary = document.getElementById('btn-result-secondary') as HTMLButtonElement;

  private organDot = document.getElementById('organ-dot')!;
  private caseCounter = document.getElementById('case-counter')!;
  private organTitle = document.getElementById('organ-title')!;
  private protocolSteps = document.getElementById('protocol-steps')!;
  private cueInstruction = document.getElementById('cue-instruction')!;
  private stabilityVal = document.getElementById('stability-val')!;
  private stabilityFill = document.getElementById('stability-fill')!;
  private scoreVal = document.getElementById('score-val')!;

  private geneList = document.getElementById('gene-list')!;
  private reagentList = document.getElementById('reagent-list')!;
  private telemetryLog = document.getElementById('telemetry-log')!;

  private resultKicker = document.getElementById('result-kicker')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultDesc = document.getElementById('result-desc')!;
  private resStability = document.getElementById('res-stability')!;
  private resScore = document.getElementById('res-score')!;
  private resOrgans = document.getElementById('res-organs')!;

  private lastScreen: string = 'title';

  constructor(bus: EventEmitter, audio: BiotechAudio) {
    this.bus = bus;
    this.audio = audio;

    this.buildGeneButtons();
    this.bindControls();
    this.bindEvents();
    this.syncMuteIcon();
  }

  private buildGeneButtons(): void {
    this.geneList.innerHTML = '';
    for (const g of UNIVERSAL_GENES) {
      const btn = document.createElement('button');
      btn.className = 'gene-btn';
      btn.dataset.gene = g.id;
      btn.style.setProperty('--gene-color', g.color);
      btn.innerHTML = `
        <div class="gene-info">
          <span class="gene-code">${g.name}</span>
          <span class="gene-role">${g.role}</span>
        </div>
        <span class="gene-pill">OFF</span>
      `;
      btn.addEventListener('click', () => {
        this.bus.emit('ui:toggleGene', g.id as GeneId);
      });
      this.geneList.appendChild(btn);
    }
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.disabled) return;
      this.bus.emit('ui:start');
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteIcon();
    });

    this.btnResynth.addEventListener('click', () => {
      this.bus.emit('ui:resynth');
    });

    this.btnCalibrate.addEventListener('click', () => {
      this.bus.emit('ui:calibrate');
    });

    this.btnResultPrimary.addEventListener('click', () => {
      if (this.lastScreen === 'gameover') {
        this.bus.emit('ui:start');
      } else {
        this.bus.emit('ui:nextOrgan');
      }
    });

    this.btnResultSecondary.addEventListener('click', () => {
      this.bus.emit('ui:start');
    });

    // Keyboard shortcuts (1-4 reagents, R resynth, Space calibrate, M mute)
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space') {
        e.preventDefault();
        this.bus.emit('ui:calibrate');
      } else if (e.code === 'KeyR') {
        this.bus.emit('ui:resynth');
      } else if (e.code === 'KeyM') {
        this.audio.toggleMute();
        this.syncMuteIcon();
      } else if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        const idx = Number(e.code.replace('Digit', '')) - 1;
        const rId = this.currentReagentIds[idx];
        if (rId) this.bus.emit('ui:selectReagent', rId);
      }
    });
  }

  private bindEvents(): void {
    this.bus.on('scene:ready', () => {
      this.btnStart.disabled = false;
      this.btnStart.textContent = 'ENTER STUDIO';
    });

    this.bus.on('hud:sync', (payload: HudSyncPayload) => {
      this.renderSync(payload);
    });

    this.bus.on('hud:tick', (payload: HudTickPayload) => {
      this.renderTick(payload);
    });
  }

  private syncMuteIcon(): void {
    this.btnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  private renderSync({ snapshot, protocol, reagents, telemetry }: HudSyncPayload): void {
    this.lastScreen = snapshot.screen;
    const isPlaying = snapshot.screen === 'playing';
    const isTitle = snapshot.screen === 'title';

    this.titleOverlay.classList.toggle('hud-hidden', !isTitle);
    this.topBar.classList.toggle('hud-hidden', isTitle);
    this.middleRow.classList.toggle('hud-hidden', isTitle);
    this.bottomBar.classList.toggle('hud-hidden', isTitle);

    // Organ badge
    this.organDot.style.background = protocol.accentColor;
    this.organDot.style.color = protocol.accentColor;
    this.caseCounter.textContent = `CASE ${snapshot.caseIndex + 1} / ${snapshot.totalCases}`;
    this.organTitle.textContent = protocol.tissueName;

    // Protocol steps strip
    this.protocolSteps.innerHTML = protocol.steps
      .map((s, i) => {
        const cls =
          i < snapshot.stageIndex
            ? 'p-step done'
            : i === snapshot.stageIndex
            ? 'p-step active'
            : 'p-step';
        const arrow = i < protocol.steps.length - 1 ? '<span class="p-arrow">→</span>' : '';
        return `<span class="${cls}">${s.shortName}</span>${arrow}`;
      })
      .join('');

    const currentStep = protocol.steps[snapshot.stageIndex];
    if (currentStep) {
      this.cueInstruction.innerHTML = currentStep.cueText;
    } else {
      this.cueInstruction.innerHTML = `<strong>MATURE TISSUE READY</strong> — Organ differentiation complete!`;
    }

    // Stability & score
    this.stabilityVal.textContent = `${snapshot.stability}%`;
    this.stabilityFill.style.width = `${snapshot.stability}%`;
    if (snapshot.stability > 60) {
      this.stabilityVal.style.color = '#34f5a8';
      this.stabilityFill.style.background = 'linear-gradient(90deg, #19c9ff, #34f5a8)';
    } else if (snapshot.stability > 30) {
      this.stabilityVal.style.color = '#ffbe3b';
      this.stabilityFill.style.background = 'linear-gradient(90deg, #ff9f43, #ffbe3b)';
    } else {
      this.stabilityVal.style.color = '#ff3b5c';
      this.stabilityFill.style.background = 'linear-gradient(90deg, #ff2e55, #ff6b6b)';
    }
    this.scoreVal.textContent = String(snapshot.score);

    // Gene switches + subtle guided tutorial pulse on Case 1
    const showGuide = isPlaying && snapshot.caseIndex === 0 && snapshot.organsHealed === 0;
    let firstNeededGene: GeneId | null = null;
    if (showGuide && currentStep) {
      for (const g of UNIVERSAL_GENES) {
        if (snapshot.genes[g.id] !== currentStep.requiredGenes[g.id]) {
          firstNeededGene = g.id;
          break;
        }
      }
    }

    const geneBtns = this.geneList.querySelectorAll<HTMLButtonElement>('.gene-btn');
    geneBtns.forEach((btn) => {
      const id = btn.dataset.gene as GeneId;
      const isOn = snapshot.genes[id];
      btn.classList.toggle('is-on', isOn);
      btn.classList.toggle('hint-pulse', firstNeededGene === id);
      const pill = btn.querySelector('.gene-pill');
      if (pill) pill.textContent = isOn ? 'ON' : 'OFF';
    });

    // Reagents dock
    this.currentReagentIds = reagents.map((r) => r.def.id);
    const shouldHintReagent =
      showGuide && currentStep && firstNeededGene === null && !snapshot.selectedReagent
        ? currentStep.requiredReagent
        : null;

    this.reagentList.innerHTML = '';
    reagents.forEach((r, idx) => {
      const btn = document.createElement('button');
      btn.className = 'reagent-btn';
      btn.dataset.reagent = r.def.id;
      btn.style.setProperty('--reagent-color', r.def.color);
      if (snapshot.selectedReagent === r.def.id) btn.classList.add('selected');
      if (r.expired) btn.classList.add('expired');
      if (shouldHintReagent === r.def.id) btn.classList.add('hint-pulse');

      btn.innerHTML = `
        <div class="reagent-top">
          <span class="reagent-swatch"></span>
          <span class="reagent-name">${r.def.label}</span>
          <span class="reagent-key">${idx + 1}</span>
        </div>
        <span class="reagent-sub">${r.expired ? 'EXPIRED' : r.def.sub}</span>
        <div class="reagent-timer-track">
          <div class="reagent-timer-fill" style="width:${Math.round(r.freshness * 100)}%"></div>
        </div>
      `;
      btn.addEventListener('click', () => {
        this.bus.emit('ui:selectReagent', r.def.id);
      });
      this.reagentList.appendChild(btn);
    });

    // Telemetry scrolling log
    this.telemetryLog.innerHTML = telemetry
      .map((entry) => `<div class="log-entry ${entry.kind}">${entry.text}</div>`)
      .join('');

    // Result / Victory / Game Over Modal
    const showModal =
      snapshot.screen === 'case_complete' ||
      snapshot.screen === 'victory' ||
      snapshot.screen === 'gameover';
    this.resultOverlay.classList.toggle('hud-hidden', !showModal);

    if (showModal) {
      this.resStability.textContent = `${snapshot.stability}%`;
      this.resScore.textContent = String(snapshot.score);
      this.resOrgans.textContent = `${snapshot.organsHealed} / ${snapshot.totalCases}`;

      if (snapshot.screen === 'gameover') {
        this.resultKicker.textContent = 'CULTURE COMPROMISED';
        this.resultKicker.style.color = '#ff3b5c';
        this.resultTitle.textContent = 'STABILITY LOST';
        this.resultDesc.textContent =
          'Mismanaged transcription signals, contamination, or power surges collapsed the stem cell colony. Reset the sterile incubator and try again.';
        this.btnResultPrimary.textContent = 'RETRY SHIFT';
        this.btnResultSecondary.classList.add('hud-hidden');
      } else if (snapshot.screen === 'victory') {
        this.resultKicker.textContent = 'ALL 3 ORGANS ENGINEERED';
        this.resultKicker.style.color = '#34f5a8';
        this.resultTitle.textContent = 'STUDIO MASTERED';
        this.resultDesc.textContent =
          'You directed identical pluripotent stem cells into beating cardiac muscle, insulin-making beta cells, and luminous retinal neurons!';
        this.btnResultPrimary.textContent = 'ENDLESS BIO-SHIFT';
        this.btnResultSecondary.classList.remove('hud-hidden');
      } else {
        this.resultKicker.textContent = 'TISSUE TRANSPLANT READY';
        this.resultKicker.style.color = protocol.accentColor;
        this.resultTitle.textContent = `${protocol.organName.replace('DAMAGED ', '')} HEALED`;
        this.resultDesc.textContent = protocol.healedSummary;
        this.btnResultPrimary.textContent = 'NEXT ORGAN';
        this.btnResultSecondary.classList.add('hud-hidden');
      }
    }
  }

  private renderTick({ reagents, powerSurgeActive, powerSurgeFraction }: HudTickPayload): void {
    // Update reagent freshness bars smoothly without recreating DOM
    const btns = this.reagentList.querySelectorAll<HTMLButtonElement>('.reagent-btn');
    btns.forEach((btn, idx) => {
      const r = reagents[idx];
      if (!r) return;
      const fill = btn.querySelector<HTMLElement>('.reagent-timer-fill');
      if (fill) {
        fill.style.width = `${Math.round(r.freshness * 100)}%`;
      }
    });

    // Power surge banner
    this.surgeBanner.classList.toggle('hud-hidden', !powerSurgeActive);
    if (powerSurgeActive) {
      this.surgeFill.style.width = `${Math.round(powerSurgeFraction * 100)}%`;
    }
  }
}

import { LabAudio } from '../audio';
import { BiomechanicalSim } from '../sim/biomechanics';
import { ChallengeId, ControlMode, JointPairState, PairAction } from '../types';

const OBJECTIVES: Record<ChallengeId, string> = {
  weight: 'Curl barbell smoothly into the green zone & hold without snapping.',
  soccer: 'Wind back (Gluteus/Hamstrings), then whip forward (Iliopsoas/Quads) to score!',
  ladder: 'Alternate Reach/Tuck (Triceps/Hams) & Pull/Push (Biceps/Quads) to summit!',
};

const ACTION_CYCLE: PairAction[] = ['off', 'flex', 'ext', 'both'];

export class LabConsole {
  private sim: BiomechanicalSim;
  private audio: LabAudio;
  private onStartGame: () => void;
  private onChallengeChange: (id: ChallengeId) => void;

  private titleScreen = document.getElementById('title-screen')!;
  private topHud = document.getElementById('top-hud')!;
  private controlConsole = document.getElementById('control-console')!;
  private statusBanner = document.getElementById('status-banner')!;
  private objectiveEl = document.getElementById('hud-objective')!;
  private scoreEl = document.getElementById('hud-score-val')!;
  private muteBtn = document.getElementById('btn-mute')!;
  private subControls = document.getElementById('sub-controls')!;
  private manualPanel = document.getElementById('manual-panel')!;
  private seqPanel = document.getElementById('sequence-panel')!;
  private seqStepsEl = document.getElementById('seq-steps')!;
  private seqRunBtn = document.getElementById('btn-seq-run')!;
  private btnModeManual = document.getElementById('btn-mode-manual')!;
  private btnModeSeq = document.getElementById('btn-mode-seq')!;
  private hintEl = document.getElementById('control-hint')!;

  private lastChallenge: ChallengeId | null = null;
  private lastWeightKg = 45;
  private lastMode: ControlMode | null = null;

  constructor(
    sim: BiomechanicalSim,
    audio: LabAudio,
    onStartGame: () => void,
    onChallengeChange: (id: ChallengeId) => void
  ) {
    this.sim = sim;
    this.audio = audio;
    this.onStartGame = onStartGame;
    this.onChallengeChange = onChallengeChange;

    this.bindEvents();
    this.updateHintForPointer();
  }

  private updateHintForPointer(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    this.hintEl.textContent = coarse
      ? 'Hold pads to contract muscles — release to relax'
      : 'Hold pads or keys [Q/A] & [W/S] — release to relax';
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start')!;
    const triggerStart = () => {
      if (!this.sim.demoMode) return;
      this.audio.unlock();
      this.audio.play('ui_click', 0.7);
      this.onStartGame();
    };
    startBtn.addEventListener('click', triggerStart);
    this.titleScreen.addEventListener('pointerdown', (e) => {
      if (e.target === this.titleScreen) triggerStart();
    });

    // Challenge tabs
    document.querySelectorAll<HTMLButtonElement>('.challenge-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        const id = btn.dataset.challenge as ChallengeId;
        if (id) {
          this.onChallengeChange(id);
          this.sync();
        }
      });
    });

    // Reset & Mute
    document.getElementById('btn-reset')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.65);
      this.sim.setupChallenge(this.sim.challenge);
      this.sync();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.muteBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    // Mode toggle
    this.btnModeManual.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.6);
      this.sim.stopSequence();
      this.sim.mode = 'manual';
      this.sync();
    });

    this.btnModeSeq.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.6);
      this.sim.clearInputs();
      this.sim.mode = 'sequence';
      this.rebuildSequenceUI();
      this.sync();
    });

    // Manual muscle hold pads (pointerdown/up/cancel/leave for crisp multi-touch!)
    this.bindMusclePad('pad-0-flex', 0, 'flex');
    this.bindMusclePad('pad-0-ext', 0, 'ext');
    this.bindMusclePad('pad-1-flex', 1, 'flex');
    this.bindMusclePad('pad-1-ext', 1, 'ext');

    // Sequence controls
    this.seqRunBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.65);
      if (this.sim.seqRunning) this.sim.stopSequence();
      else this.sim.startSequence();
      this.sync();
    });

    document.getElementById('btn-seq-preset')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.6);
      this.sim.stopSequence();
      this.sim.sequence = this.sim.getOptimalPreset(this.sim.challenge);
      this.rebuildSequenceUI();
      this.sync();
    });

    document.getElementById('btn-seq-conflict')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.6);
      this.sim.stopSequence();
      this.sim.sequence = this.sim.getConflictPreset();
      this.rebuildSequenceUI();
      this.sync();
    });

    document.getElementById('btn-seq-clear')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.6);
      this.sim.stopSequence();
      this.sim.sequence = [
        { pair0: 'off', pair1: 'off', duration: 0.7 },
        { pair0: 'off', pair1: 'off', duration: 0.7 },
        { pair0: 'off', pair1: 'off', duration: 0.7 },
        { pair0: 'off', pair1: 'off', duration: 0.7 },
      ];
      this.rebuildSequenceUI();
      this.sync();
    });
  }

  private bindMusclePad(id: string, pairIdx: 0 | 1, which: 'flex' | 'ext'): void {
    const el = document.getElementById(id)!;
    const press = (e: PointerEvent) => {
      e.preventDefault();
      this.audio.unlock();
      if (this.sim.mode !== 'manual') return;
      el.setPointerCapture?.(e.pointerId);
      this.sim.setManualInput(pairIdx, which, true);
      el.classList.add('pulling');
    };
    const release = () => {
      this.sim.setManualInput(pairIdx, which, false);
      el.classList.remove('pulling');
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
  }

  public showGameplay(): void {
    this.titleScreen.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.controlConsole.classList.remove('hidden');
    this.rebuildSequenceUI();
    this.sync();
  }

  private rebuildSubControls(): void {
    this.subControls.innerHTML = '';
    if (this.sim.challenge === 'weight') {
      const lbl = document.createElement('span');
      lbl.textContent = 'BARBELL LOAD:';
      this.subControls.appendChild(lbl);

      for (const kg of [20, 45, 80] as const) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `weight-btn${this.sim.weight.weightKg === kg ? ' active' : ''}`;
        b.textContent = `${kg} KG`;
        b.addEventListener('click', () => {
          this.audio.unlock();
          this.sim.setWeightKg(kg);
          this.rebuildSubControls();
        });
        this.subControls.appendChild(b);
      }
    } else if (this.sim.challenge === 'soccer') {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'weight-btn active';
      b.textContent = 'RESET BALL';
      b.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.play('ui_click', 0.6);
        this.sim.resetSoccerBall();
      });
      this.subControls.appendChild(b);
    } else {
      const info = document.createElement('span');
      info.id = 'ladder-sub-info';
      info.textContent = `RUNG ${this.sim.ladder.highestRung + 1} / 6`;
      this.subControls.appendChild(info);
    }
  }

  public rebuildSequenceUI(): void {
    this.seqStepsEl.innerHTML = '';
    const p0Short = this.sim.pair0.label.split(' ')[0];
    const p1Short = this.sim.pair1.label.split(' ')[0];

    this.sim.sequence.forEach((step, idx) => {
      const card = document.createElement('div');
      card.className = 'seq-step';
      card.dataset.step = String(idx);

      const head = document.createElement('div');
      head.className = 'seq-step-head';
      head.innerHTML = `<span>STEP ${idx + 1}</span><span>${step.duration.toFixed(1)}s</span>`;
      card.appendChild(head);

      const shortMuscle = (name: string): string => {
        const map: Record<string, string> = {
          BICEPS: 'BICEPS',
          TRICEPS: 'TRICEPS',
          DELTOID: 'DELTOID',
          LATISSIMUS: 'LATS',
          ILIOPSOAS: 'HIP FLEX',
          GLUTEUS: 'GLUTES',
          QUADRICEPS: 'QUADS',
          HAMSTRINGS: 'HAMS',
        };
        return map[name] ?? name;
      };

      const mkToggle = (which: 'pair0' | 'pair1', labelPrefix: string, pair: JointPairState) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const formatAction = (act: PairAction) => {
          if (act === 'off') return `${labelPrefix}: RELAX`;
          if (act === 'flex') return `${shortMuscle(pair.flexor.name)}: PULL`;
          if (act === 'ext') return `${shortMuscle(pair.extensor.name)}: PULL`;
          return `${labelPrefix}: BOTH!`;
        };
        const applyStyle = () => {
          const act = step[which];
          btn.className = `seq-toggle ${act}`;
          btn.textContent = formatAction(act);
        };
        applyStyle();
        btn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.play('ui_click', 0.55);
          const nextIdx = (ACTION_CYCLE.indexOf(step[which]) + 1) % ACTION_CYCLE.length;
          step[which] = ACTION_CYCLE[nextIdx];
          applyStyle();
        });
        return btn;
      };

      card.appendChild(mkToggle('pair0', p0Short, this.sim.pair0));
      card.appendChild(mkToggle('pair1', p1Short, this.sim.pair1));
      this.seqStepsEl.appendChild(card);
    });
  }

  public sync(): void {
    if (this.sim.demoMode) return;

    // Score & Objective
    this.scoreEl.textContent = String(this.sim.score);
    this.objectiveEl.textContent = OBJECTIVES[this.sim.challenge];

    // Challenge tabs state
    document.querySelectorAll<HTMLButtonElement>('.challenge-tab').forEach((btn) => {
      const id = btn.dataset.challenge as ChallengeId;
      btn.classList.toggle('active', id === this.sim.challenge);
      btn.classList.toggle('done', Boolean(this.sim.completed[id]));
    });

    if (this.lastChallenge !== this.sim.challenge || this.lastWeightKg !== this.sim.weight.weightKg) {
      this.lastChallenge = this.sim.challenge;
      this.lastWeightKg = this.sim.weight.weightKg;
      this.rebuildSubControls();
      this.rebuildSequenceUI();
    }

    if (this.sim.challenge === 'ladder') {
      const el = document.getElementById('ladder-sub-info');
      if (el) el.textContent = `CLIMB ${Math.round((this.sim.ladder.bodyY / 245) * 100)}%`;
    }

    // Mode panels
    if (this.lastMode !== this.sim.mode) {
      this.lastMode = this.sim.mode;
      this.btnModeManual.classList.toggle('active', this.sim.mode === 'manual');
      this.btnModeSeq.classList.toggle('active', this.sim.mode === 'sequence');
      this.manualPanel.classList.toggle('hidden', this.sim.mode !== 'manual');
      this.seqPanel.classList.toggle('hidden', this.sim.mode !== 'sequence');
    }

    // Status Banner
    if (this.sim.banner.timer > 0 && this.sim.banner.text) {
      this.statusBanner.textContent = this.sim.banner.text;
      this.statusBanner.className = `visible ${this.sim.banner.tone}`;
    } else {
      this.statusBanner.className = '';
    }

    // Update Manual Pair Cards
    this.syncPairCard(0, this.sim.pair0);
    this.syncPairCard(1, this.sim.pair1);

    // Update Sequence Run State
    this.seqRunBtn.textContent = this.sim.seqRunning ? 'STOP SEQUENCE' : 'RUN SEQUENCE';
    this.seqRunBtn.classList.toggle('stop', this.sim.seqRunning);
    this.seqStepsEl.querySelectorAll<HTMLElement>('.seq-step').forEach((el, idx) => {
      el.classList.toggle('running', this.sim.seqRunning && this.sim.seqStepIndex === idx);
    });
  }

  private syncPairCard(idx: 0 | 1, pair: JointPairState): void {
    document.getElementById(`pair${idx}-title`)!.textContent = pair.label;
    document.getElementById(`pair${idx}-angle`)!.textContent = `${Math.round((pair.angle * 180) / Math.PI)}°`;

    document.getElementById(`lbl-${idx}-flex`)!.textContent = pair.flexor.name;
    document.getElementById(`sub-${idx}-flex`)!.textContent = pair.flexor.role;
    document.getElementById(`pct-${idx}-flex`)!.textContent = `${Math.round(pair.flexor.activation * 100)}%`;

    document.getElementById(`lbl-${idx}-ext`)!.textContent = pair.extensor.name;
    document.getElementById(`sub-${idx}-ext`)!.textContent = pair.extensor.role;
    document.getElementById(`pct-${idx}-ext`)!.textContent = `${Math.round(pair.extensor.activation * 100)}%`;

    const fillFlex = document.getElementById(`fill-${idx}-flex`)!;
    const fillExt = document.getElementById(`fill-${idx}-ext`)!;
    fillFlex.style.width = `${Math.round(pair.flexor.activation * 100)}%`;
    fillExt.style.width = `${Math.round(pair.extensor.activation * 100)}%`;

    fillFlex.className = `muscle-pad-fill${pair.flexor.fatigue > 0.68 ? ' fatigued' : pair.flexor.loadPulse > 0.15 ? ' overload' : ''}`;
    fillExt.className = `muscle-pad-fill${pair.extensor.fatigue > 0.68 ? ' fatigued' : pair.extensor.loadPulse > 0.15 ? ' overload' : ''}`;

    const maxFat = Math.max(pair.flexor.fatigue, pair.extensor.fatigue);
    const fatBar = document.getElementById(`fat-${idx}-bar`)!;
    fatBar.style.width = `${Math.round(maxFat * 100)}%`;
    fatBar.style.background = maxFat > 0.68 ? '#a855f7' : maxFat > 0.4 ? '#f97316' : '#10b981';
    document.getElementById(`fat-${idx}-pct`)!.textContent = `${Math.round(maxFat * 100)}%`;

    const badge = document.getElementById(`pair${idx}-badge`)!;
    if (pair.snapped) {
      badge.textContent = 'SNAPPED!';
      badge.className = 'pair-badge danger';
    } else if (pair.floppyTimer > 0) {
      badge.textContent = 'FLOPPY DROP';
      badge.className = 'pair-badge danger';
    } else if (pair.vibrationStrain > 0.2) {
      badge.textContent = 'OPPOSING PULL!';
      badge.className = 'pair-badge warn';
    } else if (maxFat > 0.68) {
      badge.textContent = 'FATIGUED';
      badge.className = 'pair-badge fatigue';
    } else if (pair.stress > 0.45) {
      badge.textContent = 'HIGH LOAD';
      badge.className = 'pair-badge warn';
    } else {
      badge.textContent = 'READY';
      badge.className = 'pair-badge';
    }
  }
}

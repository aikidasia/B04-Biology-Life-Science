import { LabAudio } from './audio';
import {
  analyzeMutation,
  BASES,
  CAMPAIGN_CASES,
  computeRank,
  generateEndlessCase,
  getAllCodons,
  LAB_BADGES,
} from './genetics';
import { DEFAULT_SAVE, loadSaveData, registerAutoSave, saveProgress } from './platform';
import { ProteinViewportRenderer } from './proteinRenderer';
import {
  BadgeId,
  Base,
  CaseSample,
  DiffAnalysis,
  GameMode,
  MutationType,
  SaveData,
  ScreenState,
} from './types';

class MutationDetectiveApp {
  private audio = new LabAudio(false);
  private renderer: ProteinViewportRenderer;
  private save: SaveData = { ...DEFAULT_SAVE, badges: [] };

  private screen: ScreenState = 'title';
  private mode: GameMode = 'campaign';
  private paused = false;

  private caseIndex = 0;
  private roundCount = 0;
  private currentCase: CaseSample = CAMPAIGN_CASES[0];
  private analysis: DiffAnalysis;

  private score = 0;
  private lives = 3;
  private streak = 0;
  private bestRunStreak = 0;
  private correctCount = 0;
  private totalAttempts = 0;
  private timeLeft = 90;
  private caseElapsed = 0;
  private answeredCurrent = false;

  private selectedCodon = 2;
  private selectedBase = 6;
  private repairPuzzleActive = false;

  private rafId = 0;
  private lastTimestamp = 0;

  // DOM references
  private canvas: HTMLCanvasElement;
  private wildStripEl: HTMLElement;
  private mutStripEl: HTMLElement;
  private caseCodeEl: HTMLElement;
  private caseTitleEl: HTMLElement;
  private caseCauseEl: HTMLElement;
  private wildLenEl: HTMLElement;
  private mutLenEl: HTMLElement;
  private inspectorReadoutEl: HTMLElement;
  private actionDeckEl: HTMLElement;
  private feedbackBarEl: HTMLElement;
  private feedbackTitleEl: HTMLElement;
  private feedbackDetailEl: HTMLElement;
  private btnNextEl: HTMLButtonElement;
  private sandboxToolsEl: HTMLElement;
  private sbBaseNumEl: HTMLElement;
  private vfStatusEl: HTMLElement;
  private vfChainLenEl: HTMLElement;
  private vfDescEl: HTMLElement;
  private hudProgressLabelEl: HTMLElement;
  private hudProgressEl: HTMLElement;
  private hudScoreEl: HTMLElement;
  private hudStreakEl: HTMLElement;
  private btnMuteEl: HTMLButtonElement;
  private titleOverlayEl: HTMLElement;
  private reportOverlayEl: HTMLElement;
  private codonModalEl: HTMLElement;
  private badgesModalEl: HTMLElement;
  private statusDotEl: HTMLElement;

  constructor() {
    this.canvas = document.getElementById('protein-canvas') as HTMLCanvasElement;
    this.wildStripEl = document.getElementById('wild-strip')!;
    this.mutStripEl = document.getElementById('mut-strip')!;
    this.caseCodeEl = document.getElementById('case-code')!;
    this.caseTitleEl = document.getElementById('case-title')!;
    this.caseCauseEl = document.getElementById('case-cause')!;
    this.wildLenEl = document.getElementById('wild-len')!;
    this.mutLenEl = document.getElementById('mut-len')!;
    this.inspectorReadoutEl = document.getElementById('inspector-readout')!;
    this.actionDeckEl = document.getElementById('action-deck')!;
    this.feedbackBarEl = document.getElementById('feedback-bar')!;
    this.feedbackTitleEl = document.getElementById('feedback-title')!;
    this.feedbackDetailEl = document.getElementById('feedback-detail')!;
    this.btnNextEl = document.getElementById('btn-next') as HTMLButtonElement;
    this.sandboxToolsEl = document.getElementById('sandbox-tools')!;
    this.sbBaseNumEl = document.getElementById('sb-base-num')!;
    this.vfStatusEl = document.getElementById('vf-status')!;
    this.vfChainLenEl = document.getElementById('vf-chain-len')!;
    this.vfDescEl = document.getElementById('vf-desc')!;
    this.hudProgressLabelEl = document.getElementById('hud-progress-label')!;
    this.hudProgressEl = document.getElementById('hud-progress')!;
    this.hudScoreEl = document.getElementById('hud-score')!;
    this.hudStreakEl = document.getElementById('hud-streak')!;
    this.btnMuteEl = document.getElementById('btn-mute') as HTMLButtonElement;
    this.titleOverlayEl = document.getElementById('title-overlay')!;
    this.reportOverlayEl = document.getElementById('report-overlay')!;
    this.codonModalEl = document.getElementById('codon-modal')!;
    this.badgesModalEl = document.getElementById('badges-modal')!;
    this.statusDotEl = document.getElementById('status-dot')!;

    this.renderer = new ProteinViewportRenderer(this.canvas);
    this.analysis = analyzeMutation(this.currentCase.wildDna, this.currentCase.mutDna);

    this.bindEvents();
    this.buildCodonChart();
    this.renderBadgesModal();
    this.loadCase(CAMPAIGN_CASES[0]);
    this.handleResize();
    this.registerGlobalHandle();

    // Non-blocking save hydration
    loadSaveData().then((loaded) => {
      this.save = loaded;
      this.audio.setMuted(loaded.muted);
      this.updateMuteButton();
      this.renderBadgesModal();
    });
    registerAutoSave(() => this.save);

    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private bindEvents(): void {
    const unlockOnce = () => {
      this.audio.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    window.addEventListener('resize', () => this.handleResize());

    // Title screen buttons
    document.getElementById('btn-start-campaign')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.click();
      this.startMode('campaign');
    });
    document.getElementById('btn-start-timetrial')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.click();
      this.startMode('timetrial');
    });
    document.getElementById('btn-start-sandbox')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.click();
      this.startMode('sandbox');
    });

    // Mode tabs
    document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.click();
        const m = btn.dataset.mode as GameMode;
        if (m) this.startMode(m);
      });
    });

    // Diagnosis buttons
    document.querySelectorAll<HTMLButtonElement>('.diag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        const guess = btn.dataset.guess as MutationType;
        if (guess) this.submitDiagnosis(guess);
      });
    });

    // Next case button
    this.btnNextEl.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.click();
      this.advanceCase();
    });

    // Sandbox edit buttons
    document.querySelectorAll<HTMLButtonElement>('[data-swap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        const base = btn.dataset.swap as Base;
        if (base) this.sandboxSwapBase(base);
      });
    });
    document.getElementById('sb-insert')!.addEventListener('click', () => {
      this.audio.unlock();
      this.sandboxInsertBase();
    });
    document.getElementById('sb-delete')!.addEventListener('click', () => {
      this.audio.unlock();
      this.sandboxDeleteBase();
    });
    document.getElementById('sb-uv')!.addEventListener('click', () => {
      this.audio.unlock();
      this.sandboxUvZap();
    });
    document.getElementById('sb-broken')!.addEventListener('click', () => {
      this.audio.unlock();
      this.sandboxLoadRepairPuzzle();
    });
    document.getElementById('sb-reset')!.addEventListener('click', () => {
      this.audio.unlock();
      this.sandboxResetWild();
    });

    // Topbar modals & mute
    document.getElementById('btn-codon-chart')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.click();
      this.toggleModal(this.codonModalEl);
    });
    document.getElementById('btn-close-codon')!.addEventListener('click', () => {
      this.audio.click();
      this.codonModalEl.classList.add('hidden');
    });
    document.getElementById('btn-badges')!.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.click();
      this.renderBadgesModal();
      this.toggleModal(this.badgesModalEl);
    });
    document.getElementById('btn-close-badges')!.addEventListener('click', () => {
      this.audio.click();
      this.badgesModalEl.classList.add('hidden');
    });
    this.btnMuteEl.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.save.muted = muted;
      this.updateMuteButton();
      saveProgress(this.save);
    });

    // Report overlay buttons
    document.getElementById('btn-replay')!.addEventListener('click', () => {
      this.audio.click();
      this.startMode(this.mode === 'sandbox' ? 'campaign' : this.mode);
    });
    document.getElementById('btn-go-timetrial')!.addEventListener('click', () => {
      this.audio.click();
      this.startMode('timetrial');
    });
    document.getElementById('btn-go-sandbox')!.addEventListener('click', () => {
      this.audio.click();
      this.startMode('sandbox');
    });

    // Close modals by clicking backdrop
    [this.codonModalEl, this.badgesModalEl].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.codonModalEl.classList.add('hidden');
        this.badgesModalEl.classList.add('hidden');
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startMode('campaign');
        return;
      }
      if (e.key.toLowerCase() === 'c') {
        this.toggleModal(this.codonModalEl);
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        const muted = this.audio.toggleMute();
        this.save.muted = muted;
        this.updateMuteButton();
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.mode !== 'sandbox') {
        if (!this.answeredCurrent) {
          if (e.key === '1') this.submitDiagnosis('silent');
          else if (e.key === '2') this.submitDiagnosis('missense');
          else if (e.key === '3') this.submitDiagnosis('nonsense');
          else if (e.key === '4') this.submitDiagnosis('frameshift');
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.advanceCase();
        }
      }
    });
  }

  private toggleModal(modal: HTMLElement): void {
    const isHidden = modal.classList.contains('hidden');
    this.codonModalEl.classList.add('hidden');
    this.badgesModalEl.classList.add('hidden');
    if (isHidden) {
      modal.classList.remove('hidden');
      if (modal === this.codonModalEl) this.highlightCodonChartSelection();
    }
  }

  private updateMuteButton(): void {
    this.btnMuteEl.textContent = this.audio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  public startMode(mode: GameMode): void {
    this.mode = mode;
    this.screen = 'playing';
    document.getElementById('app')?.classList.remove('on-title');
    this.titleOverlayEl.classList.add('hidden');
    this.reportOverlayEl.classList.add('hidden');
    this.codonModalEl.classList.add('hidden');
    this.badgesModalEl.classList.add('hidden');

    document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestRunStreak = 0;
    this.correctCount = 0;
    this.totalAttempts = 0;
    this.caseIndex = 0;
    this.roundCount = 1;
    this.timeLeft = 90;
    this.caseElapsed = 0;
    this.answeredCurrent = false;
    this.repairPuzzleActive = false;

    if (mode === 'campaign') {
      this.actionDeckEl.classList.remove('hidden');
      this.sandboxToolsEl.classList.remove('visible');
      this.loadCase(CAMPAIGN_CASES[0]);
    } else if (mode === 'timetrial') {
      this.actionDeckEl.classList.remove('hidden');
      this.sandboxToolsEl.classList.remove('visible');
      this.loadCase(generateEndlessCase(1));
    } else {
      // Sandbox / Repair Lab
      this.actionDeckEl.classList.add('hidden');
      this.feedbackBarEl.classList.remove('visible');
      this.sandboxToolsEl.classList.add('visible');
      this.loadCase({
        id: 'sandbox',
        code: 'LAB-SBX',
        title: 'Interactive DNA Workbench',
        cause: 'Click any base below to swap, insert (+), or delete (-)',
        hint: 'Watch the 3D protein fold & jellyfish glow respond in real time!',
        wildDna: 'ATGAGTTATGGTGTTCAGTGCTTT',
        mutDna: 'ATGAGTTATGGTGTTCAGTGCTTT',
      });
    }

    this.updateHud();
    this.syncGlobalState();
  }

  private loadCase(sample: CaseSample): void {
    this.currentCase = { ...sample };
    this.answeredCurrent = false;
    this.caseElapsed = 0;
    this.feedbackBarEl.classList.remove('visible', 'wrong');

    this.analysis = analyzeMutation(this.currentCase.wildDna, this.currentCase.mutDna, {
      kind: this.currentCase.indelKind,
      position: this.currentCase.indelPosition,
    });

    this.selectedCodon = Math.max(0, this.analysis.firstMutatedCodon);
    this.selectedBase = Math.max(0, this.analysis.firstMutatedBase >= 0 ? this.analysis.firstMutatedBase : 6);

    this.caseCodeEl.textContent = this.currentCase.code;
    this.caseCodeEl.classList.toggle('multi', Boolean(this.currentCase.multiNote));
    this.caseTitleEl.textContent = this.currentCase.title;
    this.caseCauseEl.textContent = this.currentCase.multiNote ?? this.currentCase.cause;

    document.querySelectorAll<HTMLButtonElement>('.diag-btn').forEach((b) => {
      b.disabled = false;
    });

    this.renderSequenceStrips();
    this.updateInspector();
    this.updateViewportFooter();
    this.renderer.setAnalysis(this.analysis, this.selectedCodon);
    this.updateHud();
    this.syncGlobalState();
  }

  private renderSequenceStrips(): void {
    const a = this.analysis;
    this.wildLenEl.textContent = `${a.wildDna.length} nt · ${a.wildCodons.length} codons`;
    this.mutLenEl.textContent = `${a.mutDna.length} nt · ${a.mutCodons.length} codons`;

    // Wild-type strip
    this.wildStripEl.innerHTML = '';
    this.wildStripEl.classList.toggle('nine', a.wildCodons.length >= 9);
    a.wildCodons.forEach((c, idx) => {
      const box = document.createElement('div');
      box.className = `codon-box${idx === this.selectedCodon ? ' selected' : ''}`;
      box.innerHTML = `
        <span class="codon-idx">#${idx + 1}</span>
        <div class="bases-triplet">
          ${c.dna
            .split('')
            .map((b) => `<span class="base-cell">${b}</span>`)
            .join('')}
        </div>
        <span class="aa-pill">${c.aa}</span>
      `;
      box.addEventListener('click', () => this.selectCodon(idx));
      this.wildStripEl.appendChild(box);
    });

    // Mutated strip
    this.mutStripEl.innerHTML = '';
    this.mutStripEl.classList.toggle('nine', a.mutCodons.length >= 9);
    const isSandbox = this.mode === 'sandbox';

    a.mutCodons.forEach((c, idx) => {
      const box = document.createElement('div');
      const statusCls = c.status !== 'normal' ? ` status-${c.status}` : '';
      box.className = `codon-box${statusCls}${idx === this.selectedCodon ? ' selected' : ''}`;

      const idxSpan = document.createElement('span');
      idxSpan.className = 'codon-idx';
      idxSpan.textContent = `#${idx + 1}`;
      box.appendChild(idxSpan);

      const tripletDiv = document.createElement('div');
      tripletDiv.className = 'bases-triplet';

      for (let b = 0; b < c.dna.length; b++) {
        const globalBaseIdx = idx * 3 + b;
        const diffCell = a.mutBaseDiffs[globalBaseIdx];
        const span = document.createElement('span');
        let cls = 'base-cell';
        if (diffCell?.kind === 'sub') cls += ' diff-sub';
        else if (diffCell?.kind === 'ins') cls += ' diff-ins';
        else if (diffCell?.kind === 'shift') cls += ' diff-shift';
        if (isSandbox) {
          cls += ' editable';
          if (globalBaseIdx === this.selectedBase) cls += ' active-base';
        }
        span.className = cls;
        span.textContent = diffCell?.kind === 'ins' ? `+${c.dna[b]}` : c.dna[b];
        if (isSandbox) {
          span.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectedBase = globalBaseIdx;
            this.selectedCodon = idx;
            this.audio.scanCodon(idx);
            this.renderSequenceStrips();
            this.updateInspector();
            this.renderer.setSelectedCodon(idx);
          });
        }
        tripletDiv.appendChild(span);
      }

      box.appendChild(tripletDiv);

      const aaSpan = document.createElement('span');
      aaSpan.className = 'aa-pill';
      aaSpan.textContent = c.aa;
      box.appendChild(aaSpan);

      box.addEventListener('click', () => this.selectCodon(idx));
      this.mutStripEl.appendChild(box);
    });

    this.sbBaseNumEl.textContent = String(this.selectedBase + 1);
  }

  private selectCodon(idx: number): void {
    this.selectedCodon = idx;
    this.selectedBase = Math.min(this.analysis.mutDna.length - 1, idx * 3);
    this.audio.scanCodon(idx);
    this.renderSequenceStrips();
    this.updateInspector();
    this.renderer.setSelectedCodon(idx);
    this.syncGlobalState();
  }

  private updateInspector(): void {
    const idx = this.selectedCodon;
    const wc = this.analysis.wildCodons[idx];
    const mc = this.analysis.mutCodons[idx];
    if (!wc && !mc) return;
    const wStr = wc ? `${wc.dna}/${wc.mrna} (${wc.aa})` : '---';
    const mStr = mc ? `${mc.dna}/${mc.mrna} (${mc.aa})` : '---';
    this.inspectorReadoutEl.textContent = `CODON #${idx + 1}: ${wStr} → ${mStr}`;
  }

  private updateViewportFooter(): void {
    const a = this.analysis;
    const translatedCount = a.mutCodons.filter((c) => c.translated && c.kind !== 'stop').length;
    this.vfChainLenEl.textContent = `${translatedCount} AA · ${a.fluorescence}% GLOW`;

    if (this.mode === 'sandbox' || this.answeredCurrent) {
      this.vfStatusEl.textContent = a.summaryTitle.toUpperCase();
      this.vfDescEl.textContent = a.summaryDetail;
      if (a.impact === 'wildtype' || a.impact === 'silent') {
        this.vfStatusEl.style.color = 'var(--emerald)';
        this.statusDotEl.style.background = 'var(--emerald)';
      } else if (a.impact === 'missense') {
        this.vfStatusEl.style.color = 'var(--amber)';
        this.statusDotEl.style.background = 'var(--amber)';
      } else if (a.impact === 'nonsense') {
        this.vfStatusEl.style.color = 'var(--magenta)';
        this.statusDotEl.style.background = 'var(--magenta)';
      } else {
        this.vfStatusEl.style.color = 'var(--coral)';
        this.statusDotEl.style.background = 'var(--coral)';
      }
    } else {
      this.vfStatusEl.textContent = 'LIVE PROTEIN FOLDING DIAGNOSTIC';
      this.vfStatusEl.style.color = 'var(--cyan)';
      this.vfDescEl.textContent = this.currentCase.hint;
      this.statusDotEl.style.background = 'var(--cyan)';
    }
  }

  private submitDiagnosis(guess: MutationType): void {
    if (this.answeredCurrent || this.mode === 'sandbox') return;
    this.answeredCurrent = true;
    this.totalAttempts++;

    const actual = this.analysis.impact === 'wildtype' ? 'silent' : this.analysis.impact;
    const isCorrect = guess === actual;

    document.querySelectorAll<HTMLButtonElement>('.diag-btn').forEach((b) => {
      b.disabled = true;
    });

    if (isCorrect) {
      this.correctCount++;
      this.streak++;
      this.bestRunStreak = Math.max(this.bestRunStreak, this.streak);
      const speedBonus = Math.max(0, Math.round((15 - this.caseElapsed) * 8));
      const streakBonus = this.streak * 25;
      const gained = 150 + speedBonus + streakBonus;
      this.score += gained;

      if (this.mode === 'timetrial') {
        this.timeLeft = Math.min(120, this.timeLeft + 6);
      }

      this.audio.correct();
      this.feedbackBarEl.classList.remove('wrong');
      this.feedbackTitleEl.textContent = `CONFIRMED: ${actual.toUpperCase()} (+${gained} PTS${
        this.mode === 'timetrial' ? ' · +6s' : ''
      })`;
      this.feedbackDetailEl.textContent = this.analysis.summaryDetail;

      // Badge checks
      this.unlockBadge('first_scan');
      if (this.streak >= 5) this.unlockBadge('streak_5');
      if (actual === 'frameshift') this.unlockBadge('frame_hunter');
      if (this.currentCase.multiNote) this.unlockBadge('multi_master');
    } else {
      this.streak = 0;
      if (this.mode === 'timetrial') {
        this.timeLeft = Math.max(0, this.timeLeft - 5);
      } else {
        this.lives = Math.max(0, this.lives - 1);
      }

      this.audio.wrong();
      this.feedbackBarEl.classList.add('wrong');
      this.feedbackTitleEl.textContent = `MISMATCH — ACTUAL IMPACT: ${actual.toUpperCase()}`;
      this.feedbackDetailEl.textContent = this.analysis.summaryDetail;
    }

    this.feedbackBarEl.classList.add('visible');
    const isLastCampaign =
      this.mode === 'campaign' && this.caseIndex >= CAMPAIGN_CASES.length - 1;
    this.btnNextEl.textContent = isLastCampaign ? 'VIEW LAB REPORT →' : 'NEXT SAMPLE →';

    this.updateViewportFooter();
    this.updateHud();
    this.persistRecords();
    this.syncGlobalState();
  }

  private advanceCase(): void {
    if (this.mode === 'campaign') {
      if (this.caseIndex < CAMPAIGN_CASES.length - 1) {
        this.caseIndex++;
        this.loadCase(CAMPAIGN_CASES[this.caseIndex]);
      } else {
        this.finishRun();
      }
    } else if (this.mode === 'timetrial') {
      if (this.timeLeft <= 0) {
        this.finishRun();
      } else {
        this.roundCount++;
        this.loadCase(generateEndlessCase(this.roundCount));
      }
    }
  }

  private finishRun(): void {
    this.screen = 'gameover';
    const accuracy = this.totalAttempts > 0 ? this.correctCount / this.totalAttempts : 0;
    const rank = computeRank(accuracy, this.score);

    if (rank === 'S') {
      this.unlockBadge('speed_seq');
      this.audio.fanfare();
    } else {
      this.audio.correct();
    }

    this.save.casesCleared += this.correctCount;
    this.persistRecords();

    document.getElementById('report-kicker')!.textContent =
      this.mode === 'timetrial' ? 'TIME TRIAL SEQUENCING COMPLETE' : 'CAMPAIGN DIAGNOSTICS COMPLETE';
    document.getElementById('report-rank')!.textContent = rank;
    document.getElementById('report-heading')!.textContent =
      rank === 'S'
        ? 'CHIEF GENETICIST'
        : rank === 'A'
        ? 'SENIOR MOLECULAR ANALYST'
        : rank === 'B'
        ? 'GENETICS TECHNICIAN'
        : 'LAB INTERN';
    document.getElementById('report-summary')!.textContent = `Score: ${this.score} · Accuracy: ${Math.round(
      accuracy * 100
    )}% (${this.correctCount}/${this.totalAttempts}) · Best Streak: ${this.bestRunStreak}`;

    document.getElementById('app')?.classList.add('on-title');
    this.reportOverlayEl.classList.remove('hidden');
    this.syncGlobalState();
  }

  // Sandbox / Repair Lab methods
  private applySandboxDna(
    nextMut: string,
    indelKind: 'none' | 'insertion' | 'deletion' = 'none',
    indelPos = -1
  ): void {
    this.currentCase.mutDna = nextMut;
    this.currentCase.indelKind = indelKind;
    this.currentCase.indelPosition = indelPos;
    this.analysis = analyzeMutation(this.currentCase.wildDna, nextMut, {
      kind: indelKind,
      position: indelPos,
    });
    this.selectedBase = Math.max(0, Math.min(nextMut.length - 1, this.selectedBase));
    this.selectedCodon = Math.floor(this.selectedBase / 3);
    this.renderSequenceStrips();
    this.updateInspector();
    this.updateViewportFooter();
    this.renderer.setAnalysis(this.analysis, this.selectedCodon);

    if (this.repairPuzzleActive && this.analysis.fluorescence === 100) {
      this.repairPuzzleActive = false;
      this.audio.fanfare();
      this.unlockBadge('chromophore_saver');
      this.vfStatusEl.textContent = 'REPAIR COMPLETE — 100% GFP GLOW RESTORED!';
      this.vfStatusEl.style.color = 'var(--emerald)';
    }
    this.syncGlobalState();
  }

  private sandboxSwapBase(base: Base): void {
    const seq = this.currentCase.mutDna;
    const idx = Math.max(0, Math.min(seq.length - 1, this.selectedBase));
    const next = seq.slice(0, idx) + base + seq.slice(idx + 1);
    this.audio.editBase();
    this.applySandboxDna(next);
  }

  private sandboxInsertBase(): void {
    const seq = this.currentCase.mutDna;
    if (seq.length >= 27) return;
    const idx = Math.max(0, Math.min(seq.length, this.selectedBase));
    const base = BASES[Math.floor(Math.random() * BASES.length)];
    const next = seq.slice(0, idx) + base + seq.slice(idx);
    this.audio.editBase();
    this.applySandboxDna(next, 'insertion', idx);
  }

  private sandboxDeleteBase(): void {
    const seq = this.currentCase.mutDna;
    if (seq.length <= 15) return;
    const idx = Math.max(0, Math.min(seq.length - 1, this.selectedBase));
    const next = seq.slice(0, idx) + seq.slice(idx + 1);
    this.audio.editBase();
    this.applySandboxDna(next, 'deletion', idx);
  }

  private sandboxUvZap(): void {
    this.audio.uvZap();
    this.renderer.triggerZap();
    const generated = generateEndlessCase(Math.floor(Math.random() * 99) + 1);
    this.currentCase.wildDna = generated.wildDna;
    this.repairPuzzleActive = false;
    this.applySandboxDna(
      generated.mutDna,
      generated.indelKind ?? 'none',
      generated.indelPosition ?? -1
    );
  }

  private sandboxLoadRepairPuzzle(): void {
    this.audio.uvZap();
    this.renderer.triggerZap();
    const broken = CAMPAIGN_CASES[Math.floor(Math.random() * 5) + 1];
    this.currentCase.wildDna = broken.wildDna;
    this.currentCase.title = 'REPAIR CHALLENGE: Restore 100% Glow!';
    this.caseTitleEl.textContent = this.currentCase.title;
    this.repairPuzzleActive = true;
    this.applySandboxDna(broken.mutDna, broken.indelKind ?? 'none', broken.indelPosition ?? -1);
  }

  private sandboxResetWild(): void {
    this.audio.click();
    this.repairPuzzleActive = false;
    this.currentCase.title = 'Interactive DNA Workbench';
    this.caseTitleEl.textContent = this.currentCase.title;
    this.applySandboxDna(this.currentCase.wildDna, 'none', -1);
  }

  private unlockBadge(id: BadgeId): void {
    if (!this.save.badges.includes(id)) {
      this.save.badges.push(id);
      this.renderBadgesModal();
      saveProgress(this.save);
    }
  }

  private persistRecords(): void {
    this.save.highScore = Math.max(this.save.highScore, this.score);
    if (this.mode === 'timetrial') {
      this.save.bestTimeTrialScore = Math.max(this.save.bestTimeTrialScore, this.score);
    }
    this.save.bestStreak = Math.max(this.save.bestStreak, this.bestRunStreak);
    saveProgress(this.save);
  }

  private updateHud(): void {
    this.hudScoreEl.textContent = String(this.score);
    this.hudStreakEl.textContent = `${this.streak}x`;

    if (this.mode === 'campaign') {
      this.hudProgressLabelEl.textContent = 'CASE';
      this.hudProgressEl.textContent = `${String(this.caseIndex + 1).padStart(2, '0')}/${CAMPAIGN_CASES.length}`;
      this.hudProgressEl.className = 'stat-val';
    } else if (this.mode === 'timetrial') {
      this.hudProgressLabelEl.textContent = 'TIME';
      this.hudProgressEl.textContent = `${Math.ceil(this.timeLeft)}s`;
      this.hudProgressEl.className =
        this.timeLeft <= 15 ? 'stat-val danger' : this.timeLeft <= 30 ? 'stat-val warn' : 'stat-val';
    } else {
      this.hudProgressLabelEl.textContent = 'MODE';
      this.hudProgressEl.textContent = 'SANDBOX';
      this.hudProgressEl.className = 'stat-val good';
    }
  }

  private buildCodonChart(): void {
    const grid = document.getElementById('codon-chart-grid')!;
    grid.innerHTML = '';
    const all = getAllCodons();
    const groups: Record<string, typeof all> = { T: [], C: [], A: [], G: [] };
    all.forEach((c) => {
      groups[c.dna[0]].push(c);
    });

    ['T', 'C', 'A', 'G'].forEach((first) => {
      const col = document.createElement('div');
      col.className = 'codon-group';
      groups[first].forEach((c) => {
        const row = document.createElement('div');
        row.className = `codon-entry${c.kind === 'start' ? ' is-start' : ''}${
          c.kind === 'stop' ? ' is-stop' : ''
        }`;
        row.dataset.codon = c.dna;
        row.innerHTML = `<span>${c.dna} / ${c.mrna}</span><span>${c.aa}</span>`;
        col.appendChild(row);
      });
      grid.appendChild(col);
    });
  }

  private highlightCodonChartSelection(): void {
    const selectedDna = this.analysis.mutCodons[this.selectedCodon]?.dna ?? '';
    document.querySelectorAll<HTMLElement>('.codon-entry').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.codon === selectedDna);
    });
  }

  private renderBadgesModal(): void {
    const grid = document.getElementById('badges-grid')!;
    grid.innerHTML = '';
    LAB_BADGES.forEach((b) => {
      const unlocked = this.save.badges.includes(b.id);
      const card = document.createElement('div');
      card.className = `badge-card${unlocked ? ' unlocked' : ''}`;
      card.innerHTML = `
        <span class="badge-tier">${b.tier} · ${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
        <span class="badge-name">${b.title}</span>
        <span class="badge-desc">${b.desc}</span>
      `;
      grid.appendChild(card);
    });
  }

  private handleResize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      this.renderer.resize(rect.width, rect.height);
    }
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;
    this.renderer.step(dt);

    if (this.screen === 'playing' && this.mode !== 'sandbox') {
      if (!this.answeredCurrent) {
        this.caseElapsed += dt;
      }
      if (this.mode === 'timetrial') {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        this.hudProgressEl.textContent = `${Math.ceil(this.timeLeft)}s`;
        if (this.timeLeft <= 0) {
          this.finishRun();
        }
      }
    }
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
    this.lastTimestamp = now;
    this.stepSimulation(dt);
    this.renderer.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private syncGlobalState(): void {
    if (!window.game) return;
    window.game.state.screen = this.screen;
    window.game.state.mode = this.mode;
    window.game.state.score = this.score;
    window.game.state.lives = this.lives;
    window.game.state.streak = this.streak;
    window.game.state.caseIndex = this.caseIndex;
    window.game.state.timeLeft = Math.round(this.timeLeft * 10) / 10;
    window.game.state.currentImpact = this.analysis.impact;
    window.game.state.player = { x: this.selectedCodon, y: this.selectedBase, selectedCodon: this.selectedCodon };
  }

  private registerGlobalHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        mode: this.mode,
        score: this.score,
        lives: this.lives,
        streak: this.streak,
        caseIndex: this.caseIndex,
        timeLeft: this.timeLeft,
        currentImpact: this.analysis.impact,
        player: { x: this.selectedCodon, y: this.selectedBase, selectedCodon: this.selectedCodon },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.renderer.render();
        this.syncGlobalState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
        this.lastTimestamp = performance.now();
      },
      startMode: (mode: GameMode) => {
        this.startMode(mode);
      },
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const boot = () => {
    new MutationDetectiveApp();
  };
  if (document.fonts?.ready) {
    document.fonts.ready.then(boot).catch(boot);
  } else {
    boot();
  }
});

import {
  ALL_CONDITION_IDS,
  HW_CONDITIONS,
  MIN_STAMP_SAMPLE,
  TARGET_SAMPLE_SIZE,
} from './genetics';
import {
  CensusStats,
  GenerationResult,
  GenerationScenario,
  HWConditionId,
} from './types';

export interface ClipboardCallbacks {
  onStartGame: () => void;
  onToggleMute: () => void;
  onUseTrap: () => void;
  onUseGelScan: () => void;
  onStampVerdict: (verdict: 'equilibrium' | 'evolving') => void;
  onPickCondition: (cond: HWConditionId) => void;
  onNextGeneration: () => void;
  onReplay: () => void;
}

export class ClipboardUI {
  private cb: ClipboardCallbacks;

  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private titleBestScore = document.getElementById('title-best-score')!;

  private hudTopLeft = document.getElementById('hud-top-left')!;
  private hudGenPill = document.getElementById('hud-gen-pill')!;
  private hudScorePill = document.getElementById('hud-score-pill')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private hudScenarioTitle = document.getElementById('hud-scenario-title')!;
  private hudFieldNoteText = document.getElementById('hud-field-note-text')!;

  private toolDock = document.getElementById('tool-dock')!;
  private btnTrap = document.getElementById('btn-tool-trap') as HTMLButtonElement;
  private trapStatus = document.getElementById('trap-status')!;
  private btnGel = document.getElementById('btn-tool-gel') as HTMLButtonElement;
  private gelStatus = document.getElementById('gel-status')!;

  private clipboard = document.getElementById('census-clipboard')!;
  private clipboardInner = document.querySelector('.clipboard-inner')!;
  private sampleBadge = document.getElementById('clip-sample-badge')!;
  private sampleFill = document.getElementById('clip-sample-fill') as HTMLElement;

  private countAA = document.getElementById('count-AA')!;
  private countAa = document.getElementById('count-Aa')!;
  private countaa = document.getElementById('count-aa')!;
  private obsAA = document.getElementById('obs-AA')!;
  private obsAa = document.getElementById('obs-Aa')!;
  private obsaa = document.getElementById('obs-aa')!;
  private mutantAlertBar = document.getElementById('mutant-alert-bar')!;
  private countMutant = document.getElementById('count-mutant')!;

  private valP = document.getElementById('val-p')!;
  private valQ = document.getElementById('val-q')!;
  private valDp = document.getElementById('val-dp')!;
  private valDg = document.getElementById('val-dg')!;
  private prevPTag = document.getElementById('prev-p-tag')!;

  private punnettSvg = document.getElementById('punnett-svg')!;
  private cmpAATxt = document.getElementById('cmp-AA-txt')!;
  private cmpAaTxt = document.getElementById('cmp-Aa-txt')!;
  private cmpaaTxt = document.getElementById('cmp-aa-txt')!;
  private barExpAA = document.getElementById('bar-exp-AA') as HTMLElement;
  private barObsAA = document.getElementById('bar-obs-AA') as HTMLElement;
  private barExpAa = document.getElementById('bar-exp-Aa') as HTMLElement;
  private barObsAa = document.getElementById('bar-obs-Aa') as HTMLElement;
  private barExpaa = document.getElementById('bar-exp-aa') as HTMLElement;
  private barObsaa = document.getElementById('bar-obs-aa') as HTMLElement;

  private gelPanel = document.getElementById('gel-panel')!;
  private gelReadoutStatus = document.getElementById('gel-readout-status')!;

  private verdictHint = document.getElementById('verdict-hint')!;
  private btnStampEq = document.getElementById('btn-stamp-eq') as HTMLButtonElement;
  private btnStampEv = document.getElementById('btn-stamp-ev') as HTMLButtonElement;
  private censusStamp = document.getElementById('census-stamp')!;
  private censusStampText = document.getElementById('census-stamp-text')!;

  private genToast = document.getElementById('gen-toast')!;
  private genToastBadge = document.getElementById('gen-toast-badge')!;
  private genToastTitle = document.getElementById('gen-toast-title')!;
  private genToastDesc = document.getElementById('gen-toast-desc')!;
  private btnNextGen = document.getElementById('btn-next-gen') as HTMLButtonElement;

  private invModal = document.getElementById('investigation-modal')!;
  private invClueTitle = document.getElementById('inv-clue-title')!;
  private invClueText = document.getElementById('inv-clue-text')!;
  private invClueMetrics = document.getElementById('inv-clue-metrics')!;
  private conditionGrid = document.getElementById('condition-grid')!;

  private reportModal = document.getElementById('report-modal')!;
  private repScore = document.getElementById('rep-score')!;
  private repAccuracy = document.getElementById('rep-accuracy')!;
  private repHighscore = document.getElementById('rep-highscore')!;
  private reportRows = document.getElementById('report-rows')!;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  private pingTimer: number | null = null;

  constructor(callbacks: ClipboardCallbacks) {
    this.cb = callbacks;
    this.bindEvents();
    this.renderPunnettSquare(0.5, 0.5);
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStartGame());
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());
    this.btnTrap.addEventListener('click', () => this.cb.onUseTrap());
    this.btnGel.addEventListener('click', () => this.cb.onUseGelScan());
    this.btnStampEq.addEventListener('click', () => this.cb.onStampVerdict('equilibrium'));
    this.btnStampEv.addEventListener('click', () => this.cb.onStampVerdict('evolving'));
    this.btnNextGen.addEventListener('click', () => this.cb.onNextGeneration());
    this.btnReplay.addEventListener('click', () => this.cb.onReplay());

    // Build the 5 Hardy-Weinberg condition buttons once
    this.conditionGrid.innerHTML = '';
    for (const id of ALL_CONDITION_IDS) {
      const info = HW_CONDITIONS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cond-btn';
      btn.dataset.cond = id;
      btn.innerHTML = `
        <span class="cond-btn-name">${info.name}</span>
        <span class="cond-btn-sub">Breaks: ${info.hwAssumption}</span>
      `;
      btn.addEventListener('click', () => this.cb.onPickCondition(id));
      this.conditionGrid.appendChild(btn);
    }
  }

  public setReadyToStart(highScore: number): void {
    this.btnStart.disabled = false;
    this.titleBestScore.textContent =
      highScore > 0 ? `High Score: ${highScore}` : 'Ready for Field Audit';
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.reportModal.classList.add('hidden');
    this.invModal.classList.add('hidden');
    this.genToast.classList.add('hidden');
    this.hudTopLeft.classList.remove('hud-hidden');
    this.toolDock.classList.remove('hud-hidden');
    this.clipboard.classList.remove('hud-hidden');
  }

  public startGeneration(scenario: GenerationScenario, score: number, prevP: number | null): void {
    this.hudGenPill.textContent = `GEN ${scenario.generation} / 5`;
    this.hudScorePill.textContent = `SCORE ${score}`;
    this.hudScenarioTitle.textContent = scenario.title;
    this.hudFieldNoteText.textContent = scenario.fieldNote;
    this.prevPTag.textContent =
      prevP === null ? 'Gen 1 Baseline' : `Prev p = ${prevP.toFixed(2)}`;

    this.censusStamp.classList.add('hidden');
    this.genToast.classList.add('hidden');
    this.invModal.classList.add('hidden');
    this.gelPanel.classList.remove('scanned', 'has-mutant');
    this.gelReadoutStatus.textContent = 'Standby';
  }

  public updateScore(score: number): void {
    this.hudScorePill.textContent = `SCORE ${score}`;
  }

  public updateToolCooldowns(trapCd: number, gelCd: number, locked: boolean): void {
    if (locked || trapCd > 0) {
      this.btnTrap.disabled = true;
      this.trapStatus.textContent = trapCd > 0 ? `${Math.ceil(trapCd)}s` : 'Wait';
    } else {
      this.btnTrap.disabled = false;
      this.trapStatus.textContent = 'Ready [T]';
    }

    if (locked || gelCd > 0) {
      this.btnGel.disabled = true;
      this.gelStatus.textContent = gelCd > 0 ? `${Math.ceil(gelCd)}s` : 'Wait';
    } else {
      this.btnGel.disabled = false;
      this.gelStatus.textContent = 'Ready [G]';
    }
  }

  public flashGelScan(hasMutant: boolean): void {
    this.gelPanel.classList.add('scanned');
    if (hasMutant) {
      this.gelPanel.classList.add('has-mutant');
      this.gelReadoutStatus.textContent = 'A* BAND FOUND!';
    } else {
      this.gelPanel.classList.remove('has-mutant');
      this.gelReadoutStatus.textContent = 'A / a Verified';
    }
  }

  public updateStats(stats: CensusStats, prevP: number | null, canStamp: boolean): void {
    const pct = Math.min(100, Math.round((stats.total / TARGET_SAMPLE_SIZE) * 100));
    this.sampleBadge.textContent =
      stats.total >= TARGET_SAMPLE_SIZE
        ? `${stats.total} TAGGED`
        : `${stats.total} / ${TARGET_SAMPLE_SIZE}`;
    this.sampleFill.style.width = `${pct}%`;

    this.countAA.textContent = String(stats.counts.AA);
    this.countAa.textContent = String(stats.counts.Aa);
    this.countaa.textContent = String(stats.counts.aa);

    this.obsAA.textContent = `${Math.round(stats.obsAA * 100)}%`;
    this.obsAa.textContent = `${Math.round(stats.obsAa * 100)}%`;
    this.obsaa.textContent = `${Math.round(stats.obsaa * 100)}%`;

    if (stats.counts.mutant > 0) {
      this.mutantAlertBar.classList.remove('hidden');
      this.countMutant.textContent = String(stats.counts.mutant);
    } else {
      this.mutantAlertBar.classList.add('hidden');
    }

    this.valP.textContent = stats.total > 0 ? stats.p.toFixed(2) : '—';
    this.valQ.textContent = stats.total > 0 ? stats.q.toFixed(2) : '—';

    if (stats.total > 0 && prevP !== null) {
      const signed = stats.p - prevP;
      const sign = signed >= 0 ? '+' : '';
      this.valDp.textContent = `${sign}${signed.toFixed(2)}`;
      this.valDp.classList.toggle('alert-val', stats.alleleShift >= 0.14);
    } else {
      this.valDp.textContent = '—';
      this.valDp.classList.remove('alert-val');
    }

    if (stats.total > 0) {
      this.valDg.textContent = `${Math.round(stats.maxGenotypeDiff * 100)}%`;
      this.valDg.classList.toggle('alert-val', stats.maxGenotypeDiff >= 0.11);
    } else {
      this.valDg.textContent = '—';
      this.valDg.classList.remove('alert-val');
    }

    const obsAAPct = Math.round(stats.obsAA * 100);
    const obsAaPct = Math.round(stats.obsAa * 100);
    const obsaaPct = Math.round(stats.obsaa * 100);
    const expAAPct = Math.round(stats.expAA * 100);
    const expAaPct = Math.round(stats.expAa * 100);
    const expaaPct = Math.round(stats.expaa * 100);

    this.cmpAATxt.textContent = `Obs ${obsAAPct}% · p² ${expAAPct}%`;
    this.cmpAaTxt.textContent = `Obs ${obsAaPct}% · 2pq ${expAaPct}%`;
    this.cmpaaTxt.textContent = `Obs ${obsaaPct}% · q² ${expaaPct}%`;

    this.barExpAA.style.width = `${expAAPct}%`;
    this.barObsAA.style.width = `${obsAAPct}%`;
    this.barExpAa.style.width = `${expAaPct}%`;
    this.barObsAa.style.width = `${obsAaPct}%`;
    this.barExpaa.style.width = `${expaaPct}%`;
    this.barObsaa.style.width = `${obsaaPct}%`;

    this.renderPunnettSquare(stats.p, stats.q);

    // Subtle clipboard glow pulse on tally
    if (stats.total > 0) {
      this.clipboardInner.classList.add('glow-ping');
      if (this.pingTimer !== null) window.clearTimeout(this.pingTimer);
      this.pingTimer = window.setTimeout(() => {
        this.clipboardInner.classList.remove('glow-ping');
      }, 180);
    }

    // Enable stamp buttons once enough butterflies are sampled
    const ready = canStamp && stats.total >= MIN_STAMP_SAMPLE;
    this.btnStampEq.disabled = !ready;
    this.btnStampEv.disabled = !ready;
    if (!canStamp) {
      this.verdictHint.textContent = 'Audit stamped for this generation';
    } else if (ready) {
      this.verdictHint.textContent = 'Ready! Stamp Equilibrium or Evolving';
    } else {
      const rem = MIN_STAMP_SAMPLE - stats.total;
      this.verdictHint.textContent = `Sample ${rem} more ${rem === 1 ? 'butterfly' : 'butterflies'} to stamp`;
    }
  }

  private renderPunnettSquare(pRaw: number, qRaw: number): void {
    const p = Math.max(0.12, Math.min(0.88, pRaw));
    const q = 1 - p;
    const pad = 18;
    const size = 104;
    const pw = Math.round(p * size);
    const qw = size - pw;

    const x0 = pad;
    const y0 = pad;
    const x1 = x0 + pw;
    const y1 = y0 + pw;

    this.punnettSvg.innerHTML = `
      <text x="${x0 + pw / 2}" y="12" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#394899">p=${pRaw.toFixed(2)}</text>
      <text x="${x1 + qw / 2}" y="12" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#d47b1c">q=${qRaw.toFixed(2)}</text>
      <text x="8" y="${y0 + pw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#394899">p</text>
      <text x="8" y="${y1 + qw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9.5" font-weight="700" fill="#d47b1c">q</text>

      <rect x="${x0}" y="${y0}" width="${pw}" height="${pw}" fill="rgba(57,72,153,0.82)" stroke="#f8f3e6" stroke-width="1.5"/>
      <rect x="${x1}" y="${y0}" width="${qw}" height="${pw}" fill="rgba(29,138,123,0.78)" stroke="#f8f3e6" stroke-width="1.5"/>
      <rect x="${x0}" y="${y1}" width="${pw}" height="${qw}" fill="rgba(29,138,123,0.78)" stroke="#f8f3e6" stroke-width="1.5"/>
      <rect x="${x1}" y="${y1}" width="${qw}" height="${qw}" fill="rgba(212,123,28,0.85)" stroke="#f8f3e6" stroke-width="1.5"/>

      ${pw >= 26 ? `<text x="${x0 + pw / 2}" y="${y0 + pw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="10" font-weight="700" fill="#fff">p²</text>` : ''}
      ${qw >= 22 && pw >= 22 ? `<text x="${x1 + qw / 2}" y="${y0 + pw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9" font-weight="700" fill="#fff">pq</text>` : ''}
      ${pw >= 22 && qw >= 22 ? `<text x="${x0 + pw / 2}" y="${y1 + qw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="9" font-weight="700" fill="#fff">pq</text>` : ''}
      ${qw >= 24 ? `<text x="${x1 + qw / 2}" y="${y1 + qw / 2 + 3}" text-anchor="middle" font-family="SpaceMono" font-size="10" font-weight="700" fill="#fff">q²</text>` : ''}
    `;
  }

  public showStamp(verdict: 'equilibrium' | 'evolving'): void {
    this.censusStamp.classList.remove('hidden', 'stamp-evolving');
    // Force animation restart
    void this.censusStamp.offsetWidth;
    if (verdict === 'equilibrium') {
      this.censusStampText.textContent = 'EQUILIBRIUM VERIFIED';
    } else {
      this.censusStamp.classList.add('stamp-evolving');
      this.censusStampText.textContent = 'EVOLUTION DETECTED';
    }
  }

  public openInvestigation(
    scenario: GenerationScenario,
    stats: CensusStats,
    prevP: number | null,
  ): void {
    const cond = scenario.brokenCondition
      ? HW_CONDITIONS[scenario.brokenCondition]
      : null;
    this.invClueTitle.textContent = cond ? cond.clueTitle : 'Meadow Evidence';
    this.invClueText.textContent = scenario.cluePrompt;
    const dpText =
      prevP === null
        ? 'Baseline'
        : `Δp = ${(stats.p - prevP >= 0 ? '+' : '')}${(stats.p - prevP).toFixed(2)}`;
    const mutText = stats.counts.mutant > 0 ? ` · Mutant A*: ${stats.counts.mutant}` : '';
    this.invClueMetrics.textContent = `p=${stats.p.toFixed(2)}, q=${stats.q.toFixed(2)} · ${dpText} · Max ΔG=${Math.round(stats.maxGenotypeDiff * 100)}%${mutText}`;
    this.invModal.classList.remove('hidden');
  }

  public closeInvestigation(): void {
    this.invModal.classList.add('hidden');
  }

  public showGenerationToast(
    correct: boolean,
    badge: string,
    title: string,
    description: string,
    isFinalGen: boolean,
  ): void {
    this.genToastBadge.textContent = badge;
    this.genToastBadge.classList.toggle('warn', !correct);
    this.genToastTitle.textContent = title;
    this.genToastDesc.textContent = description;
    this.btnNextGen.textContent = isFinalGen ? 'View Report →' : 'Next Gen →';
    this.genToast.classList.remove('hidden');
  }

  public showFinalReport(
    results: GenerationResult[],
    score: number,
    highScore: number,
  ): void {
    this.genToast.classList.add('hidden');
    this.invModal.classList.add('hidden');

    let correctChecks = 0;
    let totalChecks = 0;
    this.reportRows.innerHTML = '';

    for (const r of results) {
      totalChecks += 1;
      if (r.verdictCorrect) correctChecks += 1;
      if (r.expectedCondition) {
        totalChecks += 1;
        if (r.conditionCorrect) correctChecks += 1;
      }

      const perfect = r.verdictCorrect && (!r.expectedCondition || r.conditionCorrect);
      const row = document.createElement('div');
      row.className = 'rep-row';
      const detail = r.expectedCondition
        ? HW_CONDITIONS[r.expectedCondition].shortName
        : 'Hardy-Weinberg Equilibrium';
      row.innerHTML = `
        <div>
          <strong>Gen ${r.generation}:</strong> ${detail}
          <span style="color:#53615b;font-family:SpaceMono;font-size:11px;margin-left:6px;">p=${r.stats.p.toFixed(2)} q=${r.stats.q.toFixed(2)}</span>
        </div>
        <span class="rep-tag ${perfect ? 'ok' : 'miss'}">${perfect ? `+${r.pointsEarned}` : 'Review'}</span>
      `;
      this.reportRows.appendChild(row);
    }

    const acc = totalChecks > 0 ? Math.round((correctChecks / totalChecks) * 100) : 100;
    this.repScore.textContent = String(score);
    this.repAccuracy.textContent = `${acc}%`;
    this.repHighscore.textContent = String(Math.max(score, highScore));

    this.reportModal.classList.remove('hidden');
  }
}

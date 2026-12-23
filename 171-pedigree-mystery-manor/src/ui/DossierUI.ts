import { getGenotypeOptionsForNode } from '../data/cases';
import {
  GameScreen,
  PedigreeNode,
  PedigreeVariant,
  PlayerNodePin,
  RuntimeGameState,
  TraitCase,
  TransmissionMode,
} from '../types';

export interface DossierCallbacks {
  onStartGame: () => void;
  onToggleMute: () => void;
  onPinGenotype: (nodeId: string, tag: string | null) => void;
  onToggleCarrier: (nodeId: string) => void;
  onUnveilNode: (nodeId: string) => void;
  onSelectMode: (mode: TransmissionMode) => void;
  onSelectProbability: (prob: number) => void;
  onSubmitDeduction: () => void;
  onModalNext: () => void;
}

export class DossierUI {
  private cb: DossierCallbacks;

  private titleOverlay: HTMLElement;
  private hudBar: HTMLElement;
  private workspaceRow: HTMLElement;
  private hudCaseNum: HTMLElement;
  private hudCaseTitle: HTMLElement;
  private hudFilesSeals: HTMLElement;
  private hudScore: HTMLElement;
  private hudReshuffleFill: HTMLElement;
  private btnMute: HTMLButtonElement;
  private btnStart: HTMLButtonElement;

  private inspectorId: HTMLElement;
  private inspectorName: HTMLElement;
  private inspectorMeta: HTMLElement;
  private genotypeTagsEl: HTMLElement;

  private modeButtons: HTMLButtonElement[];
  private probQuestion: HTMLElement;
  private probButtons: HTMLButtonElement[];
  private btnSubmit: HTMLButtonElement;

  private nudgeBanner: HTMLElement;
  private nudgeText: HTMLElement;
  private nudgeTimer: number | null = null;

  private modalOverlay: HTMLElement;
  private modalStamp: HTMLElement;
  private modalBody: HTMLElement;
  private modalStats: HTMLElement;
  private btnModalNext: HTMLButtonElement;

  private currentNodeId: string | null = null;

  constructor(callbacks: DossierCallbacks) {
    this.cb = callbacks;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudBar = document.getElementById('hud-bar')!;
    this.workspaceRow = document.getElementById('workspace-row')!;
    this.hudCaseNum = document.getElementById('hud-case-num')!;
    this.hudCaseTitle = document.getElementById('hud-case-title')!;
    this.hudFilesSeals = document.getElementById('hud-files-seals')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudReshuffleFill = document.getElementById('hud-reshuffle-fill')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;

    this.inspectorId = document.getElementById('inspector-id')!;
    this.inspectorName = document.getElementById('inspector-name')!;
    this.inspectorMeta = document.getElementById('inspector-meta')!;
    this.genotypeTagsEl = document.getElementById('genotype-tags')!;

    this.modeButtons = Array.from(
      document.querySelectorAll('#mode-choices button')
    ) as HTMLButtonElement[];
    this.probQuestion = document.getElementById('prob-question')!;
    this.probButtons = Array.from(
      document.querySelectorAll('#prob-choices button')
    ) as HTMLButtonElement[];
    this.btnSubmit = document.getElementById('btn-submit') as HTMLButtonElement;

    this.nudgeBanner = document.getElementById('nudge-banner')!;
    this.nudgeText = document.getElementById('nudge-text')!;

    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.modalStamp = document.getElementById('modal-stamp')!;
    this.modalBody = document.getElementById('modal-body')!;
    this.modalStats = document.getElementById('modal-stats')!;
    this.btnModalNext = document.getElementById('btn-modal-next') as HTMLButtonElement;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStartGame());
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.cb.onStartGame();
      }
    });

    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());
    const nudgeClose = document.getElementById('btn-nudge-close');
    if (nudgeClose) {
      nudgeClose.addEventListener('click', () => this.hideNudge());
    }

    for (const btn of this.modeButtons) {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode as TransmissionMode;
        if (mode) this.cb.onSelectMode(mode);
      });
    }

    for (const btn of this.probButtons) {
      btn.addEventListener('click', () => {
        const prob = Number(btn.dataset.prob);
        if (Number.isFinite(prob)) this.cb.onSelectProbability(prob);
      });
    }

    this.btnSubmit.addEventListener('click', () => this.cb.onSubmitDeduction());
    this.btnModalNext.addEventListener('click', () => this.cb.onModalNext());
  }

  public syncScreen(screen: GameScreen): void {
    const isTitle = screen === 'title';
    const isPlaying = screen === 'playing';
    const isModal = screen === 'solved' || screen === 'gameover' || screen === 'victory';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.hudBar.classList.toggle('visible', !isTitle);
    this.workspaceRow.classList.toggle('visible', !isTitle);
    this.modalOverlay.classList.toggle('visible', isModal);

    if (isTitle || isModal) {
      this.hideNudge();
    }
    if (!isPlaying && this.nudgeTimer !== null) {
      window.clearTimeout(this.nudgeTimer);
      this.nudgeTimer = null;
    }
  }

  public syncHud(
    state: RuntimeGameState,
    traitCase: TraitCase,
    totalCases: number,
    variant: PedigreeVariant
  ): void {
    this.hudCaseNum.textContent = `Case ${traitCase.roman} / ${totalCases}`;
    this.hudCaseTitle.textContent = traitCase.title;
    this.hudScore.textContent = String(state.score);
    this.btnMute.textContent = state.muted ? 'Muted' : 'Audio';

    // Case file wax seals
    this.hudFilesSeals.innerHTML = '';
    for (let i = 0; i < state.maxLives; i++) {
      const pip = document.createElement('span');
      pip.className = 'seal-pip' + (i >= state.lives ? ' spent' : '');
      this.hudFilesSeals.appendChild(pip);
    }

    this.probQuestion.textContent = variant.targetQuestion;

    // Mode selection buttons
    for (const btn of this.modeButtons) {
      btn.classList.toggle('selected', btn.dataset.mode === state.selectedMode);
    }

    // Probability buttons
    for (const btn of this.probButtons) {
      btn.classList.toggle(
        'selected',
        state.selectedProbability !== null && Number(btn.dataset.prob) === state.selectedProbability
      );
    }

    this.btnSubmit.disabled =
      state.selectedMode === null || state.selectedProbability === null || state.screen !== 'playing';
  }

  public syncReshuffleMeter(ratio: number): void {
    const pct = Math.max(0, Math.min(100, ratio * 100));
    this.hudReshuffleFill.style.width = `${pct.toFixed(1)}%`;
  }

  public syncInspector(
    node: PedigreeNode | null,
    isVeiled: boolean,
    pin: PlayerNodePin | null,
    traitCase: TraitCase
  ): void {
    this.currentNodeId = node ? node.id : null;
    this.genotypeTagsEl.innerHTML = '';

    if (!node) {
      this.inspectorId.textContent = '—';
      this.inspectorName.textContent = 'Select a Portrait';
      this.inspectorMeta.textContent =
        'Tap any framed ancestor on the tree to inspect clues and pin a genotype tag.';
      return;
    }

    const sexLabel = node.sex === 'female' ? 'Female (Circle)' : 'Male (Square)';
    let statusLabel = node.affected ? 'Affected' : 'Unaffected';
    if (node.isTarget && node.hideTargetPhenotype) {
      statusLabel = 'Untested Target';
    } else if (isVeiled) {
      statusLabel = 'Veiled Clue';
    }

    this.inspectorId.textContent = `${node.id} · Gen ${['I', 'II', 'III', 'IV'][node.generation - 1]}`;
    this.inspectorName.textContent = node.name;
    this.inspectorMeta.textContent = `${sexLabel} · ${statusLabel}. ${
      isVeiled ? 'Lifting the velvet shroud reveals this ancestor’s phenotype.' : node.note
    }`;

    if (isVeiled) {
      const unveilBtn = document.createElement('button');
      unveilBtn.type = 'button';
      unveilBtn.className = 'tag-chip unveil-btn';
      unveilBtn.textContent = 'Unveil Portrait';
      unveilBtn.addEventListener('click', () => this.cb.onUnveilNode(node.id));
      this.genotypeTagsEl.appendChild(unveilBtn);
      return;
    }

    const options = getGenotypeOptionsForNode(traitCase, node.sex);
    for (const opt of options) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tag-chip' + (pin?.genotypeTag === opt ? ' active' : '');
      chip.textContent = opt;
      chip.addEventListener('click', () => {
        const next = pin?.genotypeTag === opt ? null : opt;
        this.cb.onPinGenotype(node.id, next);
      });
      this.genotypeTagsEl.appendChild(chip);
    }

    // Carrier marker toggle for unaffected nodes
    if (!node.affected && !(node.isTarget && node.hideTargetPhenotype)) {
      const carrierBtn = document.createElement('button');
      carrierBtn.type = 'button';
      carrierBtn.className = 'tag-chip carrier-btn' + (pin?.markedCarrier ? ' active' : '');
      carrierBtn.textContent = pin?.markedCarrier ? '★ Carrier' : 'Mark Carrier';
      carrierBtn.addEventListener('click', () => this.cb.onToggleCarrier(node.id));
      this.genotypeTagsEl.appendChild(carrierBtn);
    }
  }

  public showNudge(message: string): void {
    this.nudgeText.textContent = message;
    this.nudgeBanner.classList.add('visible');
    if (this.nudgeTimer !== null) {
      window.clearTimeout(this.nudgeTimer);
    }
    this.nudgeTimer = window.setTimeout(() => {
      this.nudgeBanner.classList.remove('visible');
      this.nudgeTimer = null;
    }, 9500);
  }

  public hideNudge(): void {
    this.nudgeBanner.classList.remove('visible');
  }

  public showModal(opts: {
    stamp: string;
    body: string;
    stats: string[];
    buttonLabel: string;
  }): void {
    this.modalStamp.textContent = opts.stamp;
    this.modalBody.textContent = opts.body;
    this.modalStats.innerHTML = opts.stats.map((s) => `<span>${s}</span>`).join('');
    this.btnModalNext.textContent = opts.buttonLabel;
    this.modalOverlay.classList.add('visible');
  }

  public getBoardRightInset(): number {
    if (this.workspaceRow.classList.contains('visible')) {
      const panel = document.getElementById('dossier-panel');
      if (panel) {
        return panel.getBoundingClientRect().width;
      }
    }
    return 0;
  }

  public getBoardTopInset(): number {
    if (this.hudBar.classList.contains('visible')) {
      return this.hudBar.getBoundingClientRect().height;
    }
    return 0;
  }

  public getSelectedNodeId(): string | null {
    return this.currentNodeId;
  }
}

import { SPECIMEN_BY_ID } from '../data/taxonomy';
import type {
  DichotomousNode,
  ExpeditionSummary,
  GameStateSnapshot,
  Specimen,
} from '../types';

export interface UIHandlers {
  onStart: () => void;
  onReplay: () => void;
  onAnswer: (choice: boolean) => void;
  onToggleMute: () => void;
}

export class FieldJournalUI {
  private hudBar: HTMLElement;
  private playfieldLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private summaryOverlay: HTMLElement;

  private hudReputation: HTMLElement;
  private hudCataloged: HTMLElement;
  private hudQuarantine: HTMLElement;
  private hudTimer: HTMLElement;
  private pillTimer: HTMLElement;
  private pillReputation: HTMLElement;
  private btnMute: HTMLButtonElement;

  private paceStatus: HTMLElement;
  private paceSeconds: HTMLElement;
  private paceFill: HTMLElement;
  private lensHint: HTMLElement;

  private ledgerCategory: HTMLElement;
  private ledgerPlate: HTMLElement;
  private breadcrumbTrail: HTMLElement;
  private questionStep: HTMLElement;
  private questionText: HTMLElement;
  private traitTip: HTMLElement;
  private btnYes: HTMLButtonElement;
  private btnNo: HTMLButtonElement;
  private btnYesSub: HTMLElement;
  private btnNoSub: HTMLElement;
  private feedbackBanner: HTMLElement;
  private ledgerStreak: HTMLElement;
  private ledgerScore: HTMLElement;

  private btnStart: HTMLButtonElement;
  private btnReplay: HTMLButtonElement;
  private titleControlNote: HTMLElement;

  private summaryKicker: HTMLElement;
  private summaryTitle: HTMLElement;
  private summaryDesc: HTMLElement;
  private sumScore: HTMLElement;
  private sumCataloged: HTMLElement;
  private sumBest: HTMLElement;
  private summaryCatalogList: HTMLElement;

  constructor(handlers: UIHandlers) {
    this.hudBar = document.getElementById('hud-bar')!;
    this.playfieldLayer = document.getElementById('playfield-layer')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.summaryOverlay = document.getElementById('summary-overlay')!;

    this.hudReputation = document.getElementById('hud-reputation')!;
    this.hudCataloged = document.getElementById('hud-cataloged')!;
    this.hudQuarantine = document.getElementById('hud-quarantine')!;
    this.hudTimer = document.getElementById('hud-timer')!;
    this.pillTimer = document.getElementById('pill-timer')!;
    this.pillReputation = document.getElementById('pill-reputation')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.paceStatus = document.getElementById('pace-status')!;
    this.paceSeconds = document.getElementById('pace-seconds')!;
    this.paceFill = document.getElementById('pace-fill')!;
    this.lensHint = document.getElementById('lens-hint')!;

    this.ledgerCategory = document.getElementById('ledger-category')!;
    this.ledgerPlate = document.getElementById('ledger-plate')!;
    this.breadcrumbTrail = document.getElementById('breadcrumb-trail')!;
    this.questionStep = document.getElementById('question-step')!;
    this.questionText = document.getElementById('question-text')!;
    this.traitTip = document.getElementById('trait-tip')!;
    this.btnYes = document.getElementById('btn-yes') as HTMLButtonElement;
    this.btnNo = document.getElementById('btn-no') as HTMLButtonElement;
    this.btnYesSub = document.getElementById('btn-yes-sub')!;
    this.btnNoSub = document.getElementById('btn-no-sub')!;
    this.feedbackBanner = document.getElementById('feedback-banner')!;
    this.ledgerStreak = document.getElementById('ledger-streak')!;
    this.ledgerScore = document.getElementById('ledger-score')!;

    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
    this.titleControlNote = document.getElementById('title-control-note')!;

    this.summaryKicker = document.getElementById('summary-kicker')!;
    this.summaryTitle = document.getElementById('summary-title')!;
    this.summaryDesc = document.getElementById('summary-desc')!;
    this.sumScore = document.getElementById('sum-score')!;
    this.sumCataloged = document.getElementById('sum-cataloged')!;
    this.sumBest = document.getElementById('sum-best')!;
    this.summaryCatalogList = document.getElementById('summary-catalog-list')!;

    // Device-aware control copy
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.titleControlNote.textContent =
        'Drag magnifying lens over specimen • Tap YES or NO to classify';
      this.lensHint.textContent = 'Drag magnifying glass across specimen to inspect traits';
    }

    this.btnStart.addEventListener('click', () => handlers.onStart());
    this.btnReplay.addEventListener('click', () => handlers.onReplay());
    this.btnYes.addEventListener('click', () => handlers.onAnswer(true));
    this.btnNo.addEventListener('click', () => handlers.onAnswer(false));
    this.btnMute.addEventListener('click', () => handlers.onToggleMute());
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  public showTitle(): void {
    this.titleOverlay.classList.add('visible');
    this.summaryOverlay.classList.remove('visible');
    this.hudBar.classList.remove('visible');
    this.playfieldLayer.classList.remove('visible');
  }

  public showPlaying(): void {
    this.titleOverlay.classList.remove('visible');
    this.summaryOverlay.classList.remove('visible');
    this.hudBar.classList.add('visible');
    this.playfieldLayer.classList.add('visible');
  }

  public showSummary(summary: ExpeditionSummary): void {
    this.titleOverlay.classList.remove('visible');
    this.hudBar.classList.remove('visible');
    this.playfieldLayer.classList.remove('visible');
    this.summaryOverlay.classList.add('visible');

    this.summaryKicker.textContent = summary.victory
      ? 'Expedition Triumphant'
      : 'Expedition Concluded';
    this.summaryTitle.textContent = summary.victory
      ? 'All 12 Species Archived!'
      : 'Museum Deadline Reached';
    this.summaryDesc.textContent = `${summary.reason} Accuracy: ${summary.accuracyPct}% • Final Reputation: ${summary.reputation}.`;

    this.sumScore.textContent = String(summary.score);
    this.sumCataloged.textContent = `${summary.catalogedIds.length}/${summary.totalSpecies}`;
    this.sumBest.textContent = String(summary.highScore);

    this.summaryCatalogList.innerHTML = '';
    if (summary.catalogedIds.length === 0) {
      const empty = document.createElement('span');
      empty.textContent = 'No specimens completed this expedition. Inspect closely under the lens!';
      this.summaryCatalogList.appendChild(empty);
    } else {
      for (const id of summary.catalogedIds) {
        const spec = SPECIMEN_BY_ID[id];
        if (!spec) continue;
        const chip = document.createElement('span');
        chip.className = 'catalog-chip';
        chip.innerHTML = `<strong>${spec.commonName}</strong> <em>(${spec.scientificName})</em>`;
        this.summaryCatalogList.appendChild(chip);
      }
    }
  }

  public updateHud(state: GameStateSnapshot, maxTurnGrace: number): void {
    this.hudReputation.textContent = String(Math.max(0, Math.round(state.reputation)));
    this.hudCataloged.textContent = `${state.catalogedCount}/${state.totalSpecies}`;
    this.hudQuarantine.textContent = String(state.quarantinedCount);

    const secs = Math.max(0, Math.ceil(state.deadlineRemaining));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.hudTimer.textContent = `${mm}:${ss}`;

    this.pillTimer.classList.toggle('panic', state.inPanic || secs <= 25);
    this.pillReputation.classList.toggle('panic', state.reputation <= 30);

    const ratio = Math.max(0, Math.min(1, state.turnGraceRemaining / Math.max(1, maxTurnGrace)));
    this.paceFill.style.width = `${Math.round(ratio * 100)}%`;
    this.paceFill.classList.toggle('danger', state.inPanic);
    this.paceFill.classList.toggle('warn', !state.inPanic && ratio < 0.4);
    this.paceStatus.textContent = state.inPanic ? 'DEADLINE PANIC (-2 PTS)' : 'Inspection Pace';
    this.paceSeconds.textContent = state.inPanic
      ? 'HURRY!'
      : `${Math.ceil(state.turnGraceRemaining)}s`;

    this.ledgerStreak.textContent = `Streak: ${state.streak}`;
    this.ledgerScore.textContent = `Research Pts: ${state.score}`;
  }

  public renderNode(
    node: DichotomousNode,
    plateNumber: number,
    crumbs: string[],
    isReinspection: boolean,
  ): void {
    this.ledgerCategory.textContent = isReinspection
      ? `Re-Inspection — Gate ${node.stepNumber}`
      : `Dichotomous Key — Gate ${node.stepNumber}`;
    this.ledgerPlate.textContent = `PLATE #${String(plateNumber).padStart(2, '0')}`;

    this.breadcrumbTrail.innerHTML = '';
    if (crumbs.length === 0) {
      const startCrumb = document.createElement('span');
      startCrumb.className = 'crumb';
      startCrumb.textContent = 'Unclassified Specimen';
      this.breadcrumbTrail.appendChild(startCrumb);
    } else {
      for (const c of crumbs) {
        const el = document.createElement('span');
        el.className = 'crumb';
        el.textContent = `✓ ${c}`;
        this.breadcrumbTrail.appendChild(el);
      }
    }

    this.questionStep.textContent = `Observable Trait Gate ${node.stepNumber}`;
    this.questionText.textContent = node.question;
    this.traitTip.textContent = node.tip;
    this.btnYesSub.textContent = node.yesLabel;
    this.btnNoSub.textContent = node.noLabel;
  }

  public setButtonsEnabled(enabled: boolean): void {
    this.btnYes.disabled = !enabled;
    this.btnNo.disabled = !enabled;
  }

  public clearFeedback(): void {
    this.feedbackBanner.className = 'feedback-banner';
    this.feedbackBanner.innerHTML = '';
  }

  public showCatalogedBanner(specimen: Specimen, bonusPts: number): void {
    const tagClass = specimen.tag.toLowerCase();
    this.feedbackBanner.className = 'feedback-banner visible success';
    this.feedbackBanner.innerHTML = `
      <div>
        <strong>CATALOGED!</strong> +${bonusPts} Research Pts
        <span class="badge ${tagClass}">${specimen.tag}</span>
      </div>
      <div class="species-binomial">${specimen.commonName} — ${specimen.scientificName}</div>
      <div>${specimen.fieldNote}</div>
    `;
  }

  public showQuarantineBanner(expectedLabel: string, penaltyRep: number): void {
    this.feedbackBanner.className = 'feedback-banner visible quarantine';
    this.feedbackBanner.innerHTML = `
      <div><strong>SPECIMEN QUARANTINED!</strong> (-${penaltyRep} Reputation • Next Turn Rushed)</div>
      <div>Mismatched trait gate — observed trait was <strong>${expectedLabel}</strong>. Returned to Field Tents for re-inspection.</div>
    `;
  }

  public setLensHotspotHint(label: string | null): void {
    if (label) {
      this.lensHint.textContent = `Observed Trait: ${label}`;
    } else {
      const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
      this.lensHint.textContent = isCoarse
        ? 'Drag magnifying glass across specimen to inspect traits'
        : 'Move magnifying lens over specimen to inspect fine traits';
    }
  }
}

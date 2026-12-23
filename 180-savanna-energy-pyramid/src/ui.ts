import { formatKcal, formatKcalShort } from './simulation';
import { EnergyReport, GameScreen, SeasonConfig, TrophicAllocation } from './types';

export interface UIHandlers {
  onStart: () => void;
  onAdjust: (tier: 'acres' | 'zebras' | 'lions' | 'feedBales', delta: number) => void;
  onRunSeason: () => void;
  onRetry: () => void;
  onNextSeason: () => void;
  onToggleMute: () => void;
}

export class UIController {
  private topHud = document.getElementById('top-hud')!;
  private playWorkspace = document.getElementById('play-workspace')!;
  private bottomStrip = document.getElementById('bottom-strip')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private resultOverlay = document.getElementById('result-overlay')!;
  private guideOverlay = document.getElementById('guide-overlay')!;

  private hudSeason = document.getElementById('hud-season')!;
  private hudWeather = document.getElementById('hud-weather')!;
  private hudScore = document.getElementById('hud-score')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnGuide = document.getElementById('btn-guide') as HTMLButtonElement;
  private btnCloseGuide = document.getElementById('btn-close-guide') as HTMLButtonElement;

  private budgetLabel = document.getElementById('budget-label')!;
  private cardLions = document.getElementById('card-lions')!;
  private cardZebras = document.getElementById('card-zebras')!;
  private cardGrass = document.getElementById('card-grass')!;
  private cardFeed = document.getElementById('card-feed')!;

  private valLions = document.getElementById('val-lions')!;
  private needLions = document.getElementById('need-lions')!;
  private availLions = document.getElementById('avail-lions')!;

  private valZebras = document.getElementById('val-zebras')!;
  private needZebras = document.getElementById('need-zebras')!;
  private availZebras = document.getElementById('avail-zebras')!;

  private valGrass = document.getElementById('val-grass')!;
  private yieldGrass = document.getElementById('yield-grass')!;
  private totalGrass = document.getElementById('total-grass')!;

  private valFeed = document.getElementById('val-feed')!;
  private bonusFeed = document.getElementById('bonus-feed')!;

  private mathStrip = document.getElementById('math-strip')!;
  private objectiveText = document.getElementById('objective-text')!;
  private btnRun = document.getElementById('btn-run') as HTMLButtonElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private resTitle = document.getElementById('res-title')!;
  private resStars = document.getElementById('res-stars')!;
  private resBody = document.getElementById('res-body')!;
  private resGrass = document.getElementById('res-grass')!;
  private resZebras = document.getElementById('res-zebras')!;
  private resLions = document.getElementById('res-lions')!;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next') as HTMLButtonElement;

  constructor(handlers: UIHandlers) {
    this.btnStart.addEventListener('click', () => handlers.onStart());
    this.btnRun.addEventListener('click', () => handlers.onRunSeason());
    this.btnRetry.addEventListener('click', () => handlers.onRetry());
    this.btnNext.addEventListener('click', () => handlers.onNextSeason());
    this.btnMute.addEventListener('click', () => handlers.onToggleMute());

    this.btnGuide.addEventListener('click', () => {
      this.guideOverlay.classList.remove('hidden');
    });
    this.btnCloseGuide.addEventListener('click', () => {
      this.guideOverlay.classList.add('hidden');
    });
    this.guideOverlay.addEventListener('click', (e) => {
      if (e.target === this.guideOverlay) {
        this.guideOverlay.classList.add('hidden');
      }
    });

    const stepButtons = document.querySelectorAll<HTMLButtonElement>('.step-btn');
    stepButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tierRaw = btn.dataset.tier;
        const delta = Number(btn.dataset.delta || '0');
        if (tierRaw === 'grass') handlers.onAdjust('acres', delta);
        else if (tierRaw === 'zebras') handlers.onAdjust('zebras', delta);
        else if (tierRaw === 'lions') handlers.onAdjust('lions', delta);
        else if (tierRaw === 'feed') handlers.onAdjust('feedBales', delta);
      });
    });
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Audio';
  }

  public toggleGuide(): void {
    this.guideOverlay.classList.toggle('hidden');
  }

  public render(
    screen: GameScreen,
    season: SeasonConfig,
    alloc: TrophicAllocation,
    report: EnergyReport,
    score: number,
    isLastSeason: boolean
  ): void {
    const isTitle = screen === 'title';
    const isSim = screen === 'simulating';
    const isResult = screen === 'result' || screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topHud.classList.toggle('hidden', isTitle);
    this.playWorkspace.classList.toggle('hidden', isTitle);
    this.bottomStrip.classList.toggle('hidden', isTitle);
    this.resultOverlay.classList.toggle('hidden', !isResult);

    this.hudSeason.textContent = season.name;
    this.hudWeather.textContent = season.droughtLabel;
    this.hudWeather.classList.toggle('drought', season.droughtPenalty > 0);
    this.hudScore.textContent = score.toLocaleString('en-US');

    this.budgetLabel.textContent = `${alloc.acres} / ${season.maxAcres} ac`;
    this.budgetLabel.classList.toggle('over', alloc.acres > season.maxAcres);

    // Lions card
    this.valLions.textContent = `${alloc.lions} / ${season.targetLions} goal`;
    this.needLions.textContent = formatKcalShort(report.lionRequiredKcal);
    this.availLions.textContent = formatKcal(report.lionAvailableKcal);
    this.setCardStatus(this.cardLions, report.lionStatus);

    // Zebras card
    this.valZebras.textContent = `${alloc.zebras}`;
    this.needZebras.textContent = formatKcalShort(report.zebraRequiredKcal);
    this.availZebras.textContent = formatKcal(report.zebraAvailableKcal);
    this.setCardStatus(this.cardZebras, report.zebraStatus);

    // Grass card
    this.valGrass.textContent = `${alloc.acres} ac`;
    this.yieldGrass.textContent = `${report.yieldPerAcre}/ac`;
    this.totalGrass.textContent = formatKcal(report.producerTotalKcal);
    this.setCardStatus(this.cardGrass, report.producerStatus);

    // Feed card
    this.valFeed.textContent = `${alloc.feedBales} / ${season.maxFeedBales}`;
    this.bonusFeed.textContent = `+${formatKcal(report.feedBonusKcal)}`;
    this.cardFeed.classList.toggle('status-ok', alloc.feedBales > 0);

    // Live 10% math chain
    this.mathStrip.textContent = `${formatKcalShort(report.producerTotalKcal)} × 10% → ${formatKcalShort(report.zebraAvailableKcal)} × 10% → ${formatKcalShort(report.lionAvailableKcal)} kcal`;

    this.objectiveText.innerHTML = `<strong>${season.subtitle}:</strong> ${season.tip}`;

    this.btnRun.disabled = isSim;
    this.btnRun.textContent = isSim ? '⏳ SIMULATING...' : '▶ RUN SEASON';

    if (isResult) {
      this.resGrass.textContent = formatKcal(report.producerTotalKcal);
      this.resZebras.textContent = formatKcal(report.zebraAvailableKcal);
      this.resLions.textContent = formatKcal(report.lionAvailableKcal);

      if (report.sustained) {
        this.resTitle.textContent = isLastSeason ? 'Sanctuary Mastered!' : `${season.name} Sustained!`;
        this.resStars.textContent = '★'.repeat(report.stars) + '☆'.repeat(3 - report.stars);
        this.resStars.style.color = '#ffd54f';
        this.resBody.textContent = isLastSeason
          ? `Outstanding Reserve Director! You sustained all ${alloc.lions} apex lions through drought and 90% heat loss (+${report.scoreEarned} pts).`
          : `Pride thrived! ${formatKcal(report.producerTotalKcal)} of grass transferred 10% to ${alloc.zebras} zebras and 1% to ${alloc.lions} lions (+${report.scoreEarned} pts).`;
        this.btnNext.classList.remove('hidden');
        this.btnNext.textContent = isLastSeason ? 'Play Again ↻' : 'Next Season →';
        this.btnRetry.textContent = 'Replay Season';
      } else {
        this.resTitle.textContent = 'Cascading Collapse!';
        this.resStars.textContent = '⚠ TROPHIC DEFICIT';
        this.resStars.style.color = '#ff8a80';
        this.resBody.textContent = report.collapseReason;
        this.btnNext.classList.add('hidden');
        this.btnRetry.textContent = 'Adjust Allocation';
      }
    }
  }

  private setCardStatus(el: HTMLElement, status: 'ok' | 'warn' | 'starve'): void {
    el.classList.remove('status-ok', 'status-warn', 'status-starve');
    el.classList.add(`status-${status}`);
  }
}

export interface UIHooks {
  onStart: () => void;
  onRestart: () => void;
  onChartToggle: (open: boolean) => void;
}

export class UIController {
  private titleOverlay: HTMLElement;
  private chartModal: HTMLElement;
  private gameOverOverlay: HTMLElement;
  private clumpBanner: HTMLElement;
  private clumpTitle: HTMLElement;
  private clumpDetail: HTMLElement;

  private startBtn: HTMLButtonElement;
  private closeChartBtn: HTMLButtonElement;
  private restartBtn: HTMLButtonElement;

  private statScore: HTMLElement;
  private statBest: HTMLElement;
  private statTransfusions: HTMLElement;
  private statBlooms: HTMLElement;
  private gameOverReason: HTMLElement;

  private clumpTimeout: number | null = null;
  private chartOpen = false;
  private hooks: UIHooks;

  constructor(hooks: UIHooks) {
    this.hooks = hooks;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.chartModal = document.getElementById('chart-modal')!;
    this.gameOverOverlay = document.getElementById('gameover-overlay')!;
    this.clumpBanner = document.getElementById('clump-banner')!;
    this.clumpTitle = document.getElementById('clump-title')!;
    this.clumpDetail = document.getElementById('clump-detail')!;

    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.closeChartBtn = document.getElementById('close-chart-btn') as HTMLButtonElement;
    this.restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;

    this.statScore = document.getElementById('stat-score')!;
    this.statBest = document.getElementById('stat-best')!;
    this.statTransfusions = document.getElementById('stat-transfusions')!;
    this.statBlooms = document.getElementById('stat-blooms')!;
    this.gameOverReason = document.getElementById('gameover-reason')!;

    this.startBtn.addEventListener('click', () => {
      this.hideTitle();
      this.hooks.onStart();
    });

    this.closeChartBtn.addEventListener('click', () => {
      this.setChartOpen(false);
    });

    this.restartBtn.addEventListener('click', () => {
      this.hideGameOver();
      this.hooks.onRestart();
    });
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.gameOverOverlay.classList.add('hidden');
    this.setChartOpen(false);
    this.hideClumpBanner();
  }

  public hideTitle(): void {
    this.titleOverlay.classList.add('hidden');
  }

  public isChartOpen(): boolean {
    return this.chartOpen;
  }

  public setChartOpen(open: boolean): void {
    this.chartOpen = open;
    if (open) {
      this.chartModal.classList.remove('hidden');
    } else {
      this.chartModal.classList.add('hidden');
    }
    this.hooks.onChartToggle(open);
  }

  public showClumpWarning(title: string, detail: string, durationMs = 4200): void {
    this.clumpTitle.textContent = title;
    this.clumpDetail.textContent = detail;
    this.clumpBanner.classList.remove('hidden');
    if (this.clumpTimeout !== null) {
      window.clearTimeout(this.clumpTimeout);
    }
    this.clumpTimeout = window.setTimeout(() => {
      this.clumpBanner.classList.add('hidden');
      this.clumpTimeout = null;
    }, durationMs);
  }

  public hideClumpBanner(): void {
    this.clumpBanner.classList.add('hidden');
    if (this.clumpTimeout !== null) {
      window.clearTimeout(this.clumpTimeout);
      this.clumpTimeout = null;
    }
  }

  public showGameOver(stats: {
    score: number;
    bestScore: number;
    transfusions: number;
    blooms: number;
    mutants: number;
    reason: string;
  }): void {
    this.hideClumpBanner();
    this.setChartOpen(false);
    this.statScore.textContent = String(stats.score);
    this.statBest.textContent = String(stats.bestScore);
    this.statTransfusions.textContent = String(stats.transfusions);
    this.statBlooms.textContent = `${stats.blooms} (${stats.mutants} rare)`;
    this.gameOverReason.textContent = stats.reason;
    this.gameOverOverlay.classList.remove('hidden');
  }

  public hideGameOver(): void {
    this.gameOverOverlay.classList.add('hidden');
  }
}
